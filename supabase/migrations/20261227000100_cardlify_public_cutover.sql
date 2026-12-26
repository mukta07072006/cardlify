-- ============================================================================
-- Cardlify phase 2 — public-read cutover.
-- DO NOT apply until the rebuilt frontend is live: it must read the public
-- page via get_public_project_page(slug) and submit via submit_response().
-- After this, anonymous callers can no longer enumerate projects/fields or
-- insert raw submission rows, and participant photos/cards stop being public.
-- ============================================================================

begin;

-- Public reads go through the RPC only (safe columns, one project at a time).
drop policy if exists "Public can view active projects" on public.projects;
drop policy if exists "Public can view fields for active projects" on public.fields;
drop policy if exists "Public can view form fields for active projects" on public.form_fields;

-- Server-side submission: validates answers against the real questions,
-- generates the serial, honours idempotency, caps enforced by trigger+lock.
create or replace function public.submit_response(
  _identifier text,            -- slug or legacy UUID
  _participant_name text,
  _answers jsonb,              -- keyed by form_field id (new) — label snapshot kept
  _respondent_email text default null,
  _photo_url text default null,
  _generated_card_url text default null,
  _idempotency_key text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare
  p public.projects%rowtype;
  existing public.submissions%rowtype;
  q record; answer jsonb; code text; new_id uuid;
begin
  select * into p from public.projects
  where slug = _identifier
     or (_identifier ~ '^[0-9a-f-]{36}$' and id::text = lower(_identifier));
  if not found then
    raise exception 'project_not_found' using errcode = 'no_data_found';
  end if;

  if _idempotency_key is not null then
    select * into existing from public.submissions
    where project_id = p.id and idempotency_key = _idempotency_key;
    if found then
      return jsonb_build_object('id', existing.id, 'serial_code', existing.serial_code,
                                'duplicate', true);
    end if;
  end if;

  if jsonb_typeof(coalesce(_answers, '{}'::jsonb)) <> 'object'
     or pg_column_size(coalesce(_answers, '{}'::jsonb)) > 65536 then
    raise exception 'invalid_answers' using errcode = 'check_violation';
  end if;

  -- Every required question answered; choice answers must be real options.
  for q in select * from public.form_fields where project_id = p.id loop
    answer := _answers -> q.id::text;
    if q.required and (answer is null or answer = '""'::jsonb or answer = '[]'::jsonb) then
      raise exception 'missing_required_answer:%', q.label using errcode = 'check_violation';
    end if;
    if q.field_type in ('dropdown','radio') and answer is not null
       and jsonb_typeof(answer) = 'string'
       and not (q.options @> jsonb_build_array(answer #>> '{}')) then
      raise exception 'invalid_option:%', q.label using errcode = 'check_violation';
    end if;
  end loop;

  -- Server-generated serial, unique per project (retry on the rare collision).
  loop
    code := upper(substr(regexp_replace(p.project_name, '[^a-zA-Z]', '', 'g'), 1, 3))
            || '-' || upper(substr(md5(random()::text || clock_timestamp()::text), 1, 6));
    begin
      insert into public.submissions (project_id, participant_name, respondent_email,
        photo_url, generated_card_url, field_values, serial_code, idempotency_key,
        email_status)
      values (p.id, btrim(_participant_name),
        nullif(lower(btrim(coalesce(_respondent_email, ''))), ''),
        _photo_url, _generated_card_url, coalesce(_answers, '{}'::jsonb),
        case when p.email_notifications_enabled then code end,
        _idempotency_key,
        case when not p.email_notifications_enabled then 'disabled'
             when nullif(btrim(coalesce(_respondent_email, '')), '') is null then 'no_email'
             else 'pending' end)
      returning id into new_id;
      exit;
    exception when unique_violation then
      -- idempotency race: return the winner; serial race: loop and retry
      select * into existing from public.submissions
      where project_id = p.id and _idempotency_key is not null
        and idempotency_key = _idempotency_key;
      if found then
        return jsonb_build_object('id', existing.id,
                                  'serial_code', existing.serial_code, 'duplicate', true);
      end if;
    end;
  end loop;

  return jsonb_build_object('id', new_id,
    'serial_code', case when p.email_notifications_enabled then code end,
    'duplicate', false);
end $$;
revoke all on function public.submit_response(text,text,jsonb,text,text,text,text) from public;
grant execute on function public.submit_response(text,text,jsonb,text,text,text,text)
  to anon, authenticated;

-- Raw anonymous inserts are closed; submit_response is the only public write.
drop policy if exists "Anyone can insert submissions for active projects"
  on public.submissions;

-- Participant photos and generated cards become private; the app serves them
-- with short-lived signed URLs to the owner/viewers (and the participant's
-- own download happens from the canvas blob, not the bucket).
update storage.buckets set public = false where id in ('photos','cards');
drop policy if exists "Anyone can view photos" on storage.objects;
drop policy if exists "Anyone can view cards" on storage.objects;
drop policy if exists "Owners view participant files" on storage.objects;
create policy "Owners view participant files" on storage.objects
  for select to authenticated
  using (bucket_id in ('photos','cards')
    and (storage.foldername(name))[1] ~ '^[0-9a-f-]{36}$'
    and exists (select 1 from public.projects p
                where p.id::text = (storage.foldername(name))[1]
                  and (p.user_id = auth.uid() or public.is_project_viewer(p.id))));

commit;
