-- ============================================================================
-- Cardlify hardening — phase 1 (backward compatible with the current frontend)
-- Apply BEFORE the UI rebuild. Phase 2 (public-read cutover) ships with it.
--
-- PREFLIGHT (run first; fix rows if any return results):
--   select lower(email), count(*) from public.profiles group by 1 having count(*) > 1;
--   select project_id, lower(label), count(*) from public.form_fields group by 1,2 having count(*) > 1;
--   select project_id, serial_code, count(*) from public.submissions
--     where serial_code is not null group by 1,2 having count(*) > 1;
-- ============================================================================

begin;

-- ---------------------------------------------------------------- profiles
-- CRITICAL: a user could set their own subscription_tier='elite' (RLS had no
-- column restriction). Block privileged-column changes by non-admins.
create or replace function public.protect_profile_privileges()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if tg_op = 'INSERT' then
    if auth.uid() is not null and not public.has_role(auth.uid(), 'admin') then
      new.subscription_tier := 'free';
      new.elite_expiry_date := null;
      new.elite_trial_started_at := null;
    end if;
    return new;
  end if;
  if auth.uid() is not null and not public.has_role(auth.uid(), 'admin') then
    if new.subscription_tier      is distinct from old.subscription_tier
    or new.elite_expiry_date      is distinct from old.elite_expiry_date
    or new.elite_trial_started_at is distinct from old.elite_trial_started_at
    or new.email                  is distinct from old.email
    or new.user_id                is distinct from old.user_id then
      raise exception 'profile_privileged_column' using errcode = 'insufficient_privilege';
    end if;
  end if;
  return new;
end $$;

drop trigger if exists protect_profile_privileges_trg on public.profiles;
create trigger protect_profile_privileges_trg
  before insert or update on public.profiles
  for each row execute function public.protect_profile_privileges();

-- Signup trigger must be idempotent and trim input.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (user_id, name, email)
  values (new.id,
          coalesce(nullif(btrim(new.raw_user_meta_data->>'name'), ''),
                   split_part(new.email, '@', 1)),
          lower(new.email))
  on conflict (user_id) do nothing;
  return new;
end $$;

create unique index if not exists profiles_email_lower_key
  on public.profiles (lower(email));

-- ---------------------------------------------------------------- projects
alter table public.projects
  add column if not exists slug text,
  add column if not exists updated_at timestamptz not null default now();

update public.projects
set slug = lower(regexp_replace(btrim(project_name), '[^a-zA-Z0-9]+', '-', 'g'))
           || '-' || substr(replace(id::text, '-', ''), 1, 6)
where slug is null;
update public.projects set slug = 'project-' || substr(replace(id::text,'-',''),1,6)
where slug !~ '^[a-z0-9][a-z0-9-]{1,80}$';

create unique index if not exists projects_slug_key on public.projects (slug);
create index if not exists projects_user_created_idx
  on public.projects (user_id, created_at desc);
create index if not exists projects_status_idx on public.projects (status);

alter table public.projects
  drop constraint if exists projects_name_len,
  add constraint projects_name_len
    check (char_length(btrim(project_name)) between 1 and 120),
  drop constraint if exists projects_sender_len,
  add constraint projects_sender_len
    check (email_sender_name is null or char_length(email_sender_name) <= 80);

-- Free plan = 1 project, enforced in the DB (was a disabled button only).
-- Existing over-limit accounts are grandfathered: only new inserts are checked.
create or replace function public.enforce_project_limit()
returns trigger language plpgsql security definer set search_path = public as $$
declare existing integer;
begin
  perform pg_advisory_xact_lock(hashtext('cardlify:projects:' || new.user_id::text));
  if public.get_subscription_tier(new.user_id) = 'elite'
     or public.has_role(new.user_id, 'admin') then
    return new;
  end if;
  select count(*) into existing from public.projects where user_id = new.user_id;
  if existing >= 1 then
    raise exception 'free_project_limit' using errcode = 'check_violation';
  end if;
  return new;
end $$;

drop trigger if exists enforce_project_limit_trg on public.projects;
create trigger enforce_project_limit_trg
  before insert on public.projects
  for each row execute function public.enforce_project_limit();

-- ------------------------------------------------------------------ fields
-- Normalise legacy pixel coordinates (editor assumed an 800x600 canvas), then
-- constrain geometry to percentages so bad rows can never be written again.
update public.fields set
  x_position = least(90, x_position / 800 * 100),
  y_position = least(90, y_position / 600 * 100),
  width      = greatest(1, least(100, width  / 800 * 100)),
  height     = greatest(1, least(100, height / 600 * 100))
where x_position > 100 or y_position > 100 or width > 100 or height > 100;

alter table public.fields
  add column if not exists updated_at timestamptz not null default now(),
  drop constraint if exists fields_geometry,
  add constraint fields_geometry check (
    x_position between 0 and 100 and y_position between 0 and 100
    and width > 0 and width <= 100 and height > 0 and height <= 100
    and x_position + width <= 100.01 and y_position + height <= 100.01),
  drop constraint if exists fields_name_len,
  add constraint fields_name_len check (char_length(btrim(field_name)) between 1 and 80);

create index if not exists fields_project_idx on public.fields (project_id, z_index);

-- ------------------------------------------------------------- form_fields
alter table public.form_fields
  add column if not exists updated_at timestamptz not null default now(),
  drop constraint if exists form_fields_label_len,
  add constraint form_fields_label_len check (char_length(btrim(label)) between 1 and 200),
  drop constraint if exists form_fields_position_nonneg,
  add constraint form_fields_position_nonneg check (position >= 0),
  drop constraint if exists form_fields_options_array,
  add constraint form_fields_options_array check (jsonb_typeof(options) = 'array');

-- Answers were keyed by label, so duplicate labels silently overwrote each other.
create unique index if not exists form_fields_project_label_key
  on public.form_fields (project_id, lower(btrim(label)));

-- ------------------------------------------------------------- submissions
alter table public.submissions
  add column if not exists respondent_email text,
  add column if not exists idempotency_key text,
  add column if not exists email_status text not null default 'pending'
    check (email_status in ('pending','sent','failed','no_email','skipped_limit','disabled')),
  add column if not exists email_attempts integer not null default 0,
  add column if not exists updated_at timestamptz not null default now();

update public.submissions set email_status = 'sent' where email_sent_at is not null;
update public.submissions set respondent_email = lower(btrim(respondent_email))
  where respondent_email is not null;

alter table public.submissions
  drop constraint if exists submissions_name_len,
  add constraint submissions_name_len
    check (char_length(btrim(participant_name)) between 1 and 200),
  drop constraint if exists submissions_answers_object,
  add constraint submissions_answers_object
    check (jsonb_typeof(coalesce(field_values, '{}'::jsonb)) = 'object'
           and pg_column_size(coalesce(field_values, '{}'::jsonb)) <= 65536),
  drop constraint if exists submissions_email_shape,
  add constraint submissions_email_shape
    check (respondent_email is null
           or respondent_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]{2,}$');

create unique index if not exists submissions_project_serial_key
  on public.submissions (project_id, serial_code) where serial_code is not null;
create unique index if not exists submissions_project_idempotency_key
  on public.submissions (project_id, idempotency_key) where idempotency_key is not null;
create index if not exists submissions_project_created_idx
  on public.submissions (project_id, created_at desc);
create index if not exists submissions_email_status_idx
  on public.submissions (email_status) where email_status in ('pending','failed');

-- Cap enforcement with a per-project lock (concurrent submits overshot the cap).
create or replace function public.enforce_submission_window()
returns trigger language plpgsql security definer set search_path = public as $$
declare target public.projects%rowtype; taken integer;
begin
  perform pg_advisory_xact_lock(hashtext('cardlify:submissions:' || new.project_id::text));
  select * into target from public.projects where id = new.project_id;
  if not found then
    raise exception 'project_not_found' using errcode = 'check_violation';
  end if;
  if target.status <> 'active'
     or (target.auto_close_at is not null and target.auto_close_at <= now()) then
    raise exception 'form_closed' using errcode = 'check_violation';
  end if;
  if target.max_submissions is not null then
    select count(*) into taken from public.submissions where project_id = new.project_id;
    if taken >= target.max_submissions then
      raise exception 'form_full' using errcode = 'check_violation';
    end if;
  end if;
  if not target.email_notifications_enabled then
    new.email_status := 'disabled';
  end if;
  return new;
end $$;

-- ----------------------------------------------------------- project_viewers
update public.project_viewers set email = lower(btrim(email));
delete from public.project_viewers a using public.project_viewers b
where a.project_id = b.project_id and a.email = b.email
  and (a.created_at, a.id) > (b.created_at, b.id);
create unique index if not exists project_viewers_project_email_key
  on public.project_viewers (project_id, lower(email));
alter table public.project_viewers
  add column if not exists role text not null default 'viewer'
    check (role in ('viewer','editor')),
  add column if not exists status text not null default 'active'
    check (status in ('invited','active','revoked'));

create or replace function public.is_project_viewer(_project_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.project_viewers v
    where v.project_id = _project_id and v.status <> 'revoked'
      and lower(v.email) = lower(coalesce(auth.jwt() ->> 'email', '')))
$$;

-- ------------------------------------------------------------- misc tables
-- lovely_people was world-writable; require sign-in and bound the input.
drop policy if exists "Anyone can insert lovely people" on public.lovely_people;
drop policy if exists "Signed-in people can add lovely people" on public.lovely_people;
create policy "Signed-in people can add lovely people"
  on public.lovely_people for insert to authenticated with check (true);
alter table public.lovely_people
  drop constraint if exists lovely_people_name_len,
  add constraint lovely_people_name_len check (char_length(btrim("Name")) between 1 and 80);

-- Templates page is public, but SELECT was authenticated-only (anon saw nothing).
drop policy if exists "Anyone can view admin templates" on public.admin_templates;
create policy "Anyone can view admin templates"
  on public.admin_templates for select to anon, authenticated using (true);

-- Summary view: authenticated only (RLS still applies via security_invoker).
revoke all on public.submissions_summary from anon, public;
grant select on public.submissions_summary to authenticated;

-- --------------------------------------------------------------- updated_at
create or replace function public.touch_updated_at()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at := now(); return new; end $$;

do $$
declare t text;
begin
  foreach t in array array['projects','fields','form_fields','submissions'] loop
    execute format('drop trigger if exists touch_updated_at_trg on public.%I', t);
    execute format('create trigger touch_updated_at_trg before update on public.%I
                    for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ------------------------------------------------------------------ storage
update storage.buckets set file_size_limit = 5242880,
  allowed_mime_types = array['image/png','image/jpeg','image/webp']
where id = 'templates';

-- Templates: owner-folder writes only (was: any signed-in user deletes anyone's).
drop policy if exists "Authenticated users can upload templates" on storage.objects;
drop policy if exists "Users can delete their templates" on storage.objects;
drop policy if exists "Owners upload templates" on storage.objects;
drop policy if exists "Owners update templates" on storage.objects;
drop policy if exists "Owners delete templates" on storage.objects;
create policy "Owners upload templates" on storage.objects for insert to authenticated
  with check (bucket_id = 'templates'
              and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Owners update templates" on storage.objects for update to authenticated
  using (bucket_id = 'templates' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'templates' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "Owners delete templates" on storage.objects for delete to authenticated
  using (bucket_id = 'templates' and (storage.foldername(name))[1] = auth.uid()::text);

-- Participant photos and generated cards are CLIENT-SIDE ONLY (product
-- decision 2026-12-27): the browser draws and downloads the card, nothing
-- is uploaded. Close the legacy buckets: no public reads, no uploads.
-- (Existing objects are left for the owner to delete; the app no longer
-- writes or reads them, and new submissions store NULL image URLs.)
update storage.buckets set public = false where id in ('photos','cards');
drop policy if exists "Anyone can upload photos" on storage.objects;
drop policy if exists "Anyone can upload cards" on storage.objects;
drop policy if exists "Anyone can view photos" on storage.objects;
drop policy if exists "Anyone can view cards" on storage.objects;
drop policy if exists "Public upload to active project photos" on storage.objects;
drop policy if exists "Public upload to active project cards" on storage.objects;

-- Enforce it in the database too: a client can never persist an image URL.
create or replace function public.strip_submission_images()
returns trigger language plpgsql as $$
begin
  new.photo_url := null;
  new.generated_card_url := null;
  return new;
end $$;
drop trigger if exists strip_submission_images_trg on public.submissions;
create trigger strip_submission_images_trg
  before insert or update on public.submissions
  for each row execute function public.strip_submission_images();

-- --------------------------------------------------------------------- RPCs
-- Dashboard in one query (was select-all + one count query per project).
create or replace function public.get_my_projects()
returns table (id uuid, project_name text, slug text, project_mode text,
               status text, template_image_url text, created_at timestamptz,
               updated_at timestamptz, submission_count bigint,
               emails_sent bigint, max_submissions integer, auto_close_at timestamptz)
language sql stable security definer set search_path = public as $$
  select p.id, p.project_name, p.slug, p.project_mode, p.status,
         p.template_image_url, p.created_at, p.updated_at,
         count(s.id), count(s.id) filter (where s.email_status = 'sent'),
         p.max_submissions, p.auto_close_at
  from public.projects p
  left join public.submissions s on s.project_id = p.id
  where p.user_id = auth.uid()
  group by p.id
  order by p.updated_at desc
$$;
revoke all on function public.get_my_projects() from public, anon;
grant execute on function public.get_my_projects() to authenticated;

-- One safe public read for /f/:slug (also accepts the legacy UUID).
-- Returns only what a participant needs; owner tier becomes a boolean,
-- fixing the watermark bug (participants could not read the owner's profile).
create or replace function public.get_public_project_page(_identifier text)
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'project', jsonb_build_object(
      'id', p.id, 'slug', p.slug, 'project_name', p.project_name,
      'project_mode', p.project_mode, 'status', p.status,
      'template_image_url', p.template_image_url,
      'form_title', p.form_title, 'form_description', p.form_description,
      'form_header_image_url', p.form_header_image_url,
      'photo_required', p.photo_required,
      'email_notifications_enabled', p.email_notifications_enabled,
      'owner_is_elite', public.get_subscription_tier(p.user_id) = 'elite'),
    'availability', public.get_project_availability(p.id),
    'card_fields', coalesce((select jsonb_agg(to_jsonb(f) order by f.z_index)
                             from public.fields f where f.project_id = p.id), '[]'::jsonb),
    'form_fields', coalesce((select jsonb_agg(to_jsonb(q) order by q.position)
                             from public.form_fields q where q.project_id = p.id), '[]'::jsonb))
  from public.projects p
  where p.slug = _identifier
     or (_identifier ~ '^[0-9a-f-]{36}$' and p.id::text = lower(_identifier))
$$;
revoke all on function public.get_public_project_page(text) from public;
grant execute on function public.get_public_project_page(text) to anon, authenticated;

-- Atomic editor save (was delete-all then insert; a failure wiped the layout).
create or replace function public.save_template_fields(_project_id uuid, _fields jsonb)
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if not exists (select 1 from public.projects
                 where id = _project_id and user_id = auth.uid()) then
    raise exception 'not_project_owner' using errcode = 'insufficient_privilege';
  end if;
  if jsonb_typeof(_fields) <> 'array' or jsonb_array_length(_fields) > 100 then
    raise exception 'invalid_fields' using errcode = 'check_violation';
  end if;
  delete from public.fields where project_id = _project_id;
  insert into public.fields (project_id, field_type, field_name, x_position, y_position,
    width, height, font_size, font_color, font_weight, border_enabled, border_size,
    border_color, background_color, background_opacity, shape, text_align, font_family,
    font_bold, font_italic, rotation, opacity, shadow_enabled, shadow_blur, shadow_color,
    letter_spacing, line_height, z_index)
  select _project_id, f->>'field_type', btrim(f->>'field_name'),
    (f->>'x_position')::numeric, (f->>'y_position')::numeric,
    (f->>'width')::numeric, (f->>'height')::numeric,
    coalesce((f->>'font_size')::int, 16), coalesce(f->>'font_color', '#000000'),
    coalesce((f->>'font_weight')::int, 400),
    coalesce((f->>'border_enabled')::boolean, false),
    coalesce((f->>'border_size')::int, 1), coalesce(f->>'border_color', '#000000'),
    coalesce(f->>'background_color', '#ffffff'),
    coalesce((f->>'background_opacity')::numeric, 0),
    coalesce(f->>'shape', 'rectangle'), coalesce(f->>'text_align', 'left'),
    coalesce(f->>'font_family', 'Inter'),
    coalesce((f->>'font_bold')::boolean, false),
    coalesce((f->>'font_italic')::boolean, false),
    coalesce((f->>'rotation')::numeric, 0), coalesce((f->>'opacity')::numeric, 1),
    coalesce((f->>'shadow_enabled')::boolean, false),
    coalesce((f->>'shadow_blur')::int, 4), coalesce(f->>'shadow_color', '#000000'),
    coalesce((f->>'letter_spacing')::numeric, 0),
    coalesce((f->>'line_height')::numeric, 1.5), coalesce((f->>'z_index')::int, 1)
  from jsonb_array_elements(_fields) f;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.save_template_fields(uuid, jsonb) from public, anon;
grant execute on function public.save_template_fields(uuid, jsonb) to authenticated;

-- Atomic form save: settings + questions in one transaction.
create or replace function public.save_form_definition(
  _project_id uuid, _settings jsonb, _questions jsonb)
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  if not exists (select 1 from public.projects
                 where id = _project_id and user_id = auth.uid()) then
    raise exception 'not_project_owner' using errcode = 'insufficient_privilege';
  end if;
  if jsonb_typeof(_questions) <> 'array' or jsonb_array_length(_questions) > 100 then
    raise exception 'invalid_questions' using errcode = 'check_violation';
  end if;
  update public.projects set
    form_title = nullif(btrim(_settings->>'form_title'), ''),
    form_description = nullif(btrim(_settings->>'form_description'), ''),
    form_header_image_url = nullif(_settings->>'form_header_image_url', ''),
    auto_close_at = nullif(_settings->>'auto_close_at', '')::timestamptz,
    max_submissions = nullif(_settings->>'max_submissions', '')::integer,
    email_notifications_enabled = coalesce((_settings->>'email_notifications_enabled')::boolean, false),
    email_sender_name = nullif(btrim(_settings->>'email_sender_name'), ''),
    photo_required = coalesce((_settings->>'photo_required')::boolean, true)
  where id = _project_id;
  delete from public.form_fields where project_id = _project_id
    and id not in (select (q->>'id')::uuid from jsonb_array_elements(_questions) q
                   where q->>'id' ~ '^[0-9a-f-]{36}$');
  insert into public.form_fields (id, project_id, label, field_type, placeholder,
                                  help_text, required, options, position)
  select coalesce(nullif(q->>'id','')::uuid, gen_random_uuid()), _project_id,
         btrim(q->>'label'), q->>'field_type', nullif(btrim(q->>'placeholder'), ''),
         nullif(btrim(q->>'help_text'), ''), coalesce((q->>'required')::boolean, false),
         coalesce(q->'options', '[]'::jsonb), coalesce((q->>'position')::int, 0)
  from jsonb_array_elements(_questions) q
  on conflict (id) do update set
    label = excluded.label, field_type = excluded.field_type,
    placeholder = excluded.placeholder, help_text = excluded.help_text,
    required = excluded.required, options = excluded.options,
    position = excluded.position
  where public.form_fields.project_id = _project_id;
  get diagnostics n = row_count;
  return n;
end $$;
revoke all on function public.save_form_definition(uuid, jsonb, jsonb) from public, anon;
grant execute on function public.save_form_definition(uuid, jsonb, jsonb) to authenticated;

-- Atomic email claim for the Edge Function: exactly one caller wins,
-- free limit counts emails actually sent, resend = reset status to 'pending'.
create or replace function public.claim_submission_email(_submission_id uuid)
returns jsonb language plpgsql security definer set search_path = public as $$
declare s public.submissions%rowtype; p public.projects%rowtype; sent integer;
begin
  select * into s from public.submissions where id = _submission_id for update;
  if not found then return jsonb_build_object('skipped', 'not_found'); end if;
  if s.email_status = 'sent' then return jsonb_build_object('skipped', 'already_sent'); end if;
  select * into p from public.projects where id = s.project_id;
  if not p.email_notifications_enabled then
    update public.submissions set email_status = 'disabled' where id = s.id;
    return jsonb_build_object('skipped', 'disabled');
  end if;
  if public.get_subscription_tier(p.user_id) <> 'elite' then
    select count(*) into sent from public.submissions
    where project_id = p.id and email_status = 'sent';
    if sent >= 100 then
      update public.submissions set email_status = 'skipped_limit' where id = s.id;
      return jsonb_build_object('skipped', 'free_limit_reached');
    end if;
  end if;
  update public.submissions
  set email_attempts = email_attempts + 1, email_status = 'pending'
  where id = s.id;
  return jsonb_build_object('claimed', true, 'submission_id', s.id,
                            'project_id', p.id, 'attempt', s.email_attempts + 1);
end $$;
revoke all on function public.claim_submission_email(uuid) from public, anon, authenticated;
grant execute on function public.claim_submission_email(uuid) to service_role;

-- Tighten helper-function exposure (tier of any user was anon-readable).
revoke all on function public.get_subscription_tier(uuid) from public, anon;
grant execute on function public.get_subscription_tier(uuid) to authenticated, service_role;
revoke all on function public.is_elite_subscription_valid(uuid) from public, anon;
grant execute on function public.is_elite_subscription_valid(uuid) to authenticated, service_role;

commit;
