import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Marquee, StudioFooter, Wordmark } from '@/components/studio';
import { Reveal } from '@/components/scroll';
import {
  ArrowUpRight,
  ClipboardList,
  Download,
  Home,
  Layers,
  Link2,
  MailCheck,
  Check,
} from 'lucide-react';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const FEATURES = [
  {
    icon: Layers,
    title: 'One template, every card',
    body: 'Upload your artwork once, drop in the photo and text zones, and lock the layout. Every card that comes out is pixel-perfect and on brand.',
    tag: 'Design system',
  },
  {
    icon: Link2,
    title: 'A link does the collecting',
    body: 'Send one link to the group chat. People add their own name, role and photo — Cardlify composes the card instantly, no spreadsheets needed.',
    tag: 'Zero admin',
  },
  {
    icon: ClipboardList,
    title: 'Forms, when you need them',
    body: 'Build a Google-Forms-style questionnaire in the same project — short answers, paragraphs, emails, dates, dropdowns, multiple choice and checkboxes, each with required fields and help text.',
    tag: 'Forms',
  },
  {
    icon: Download,
    title: 'Export like a studio',
    body: 'Every participant downloads their own finished card instantly — photos and cards are made on their device and never stored. You pull every answer, serial code and delivery status into a CSV or PDF report.',
    tag: 'Output',
  },
];

// Product facts only — no invented usage numbers.
const STATS = [
  { value: '1 link', label: 'Collects everyone' },
  { value: '3 modes', label: 'Card, form, or both' },
  { value: '8 types', label: 'Question formats' },
  { value: '100 free', label: 'Cards to start' },
];

const USE_CASES = [
  { rank: 1, name: 'University clubs', count: 'ID cards' },
  { rank: 2, name: 'Esports tournaments', count: 'Player passes' },
  { rank: 3, name: 'Conferences & summits', count: 'Delegate badges' },
  { rank: 4, name: 'Workshops & courses', count: 'Certificates' },
  { rank: 5, name: 'NGOs & communities', count: 'Member cards' },
  { rank: 6, name: 'Events & meetups', count: 'Entry passes' },
];

const ORGANIZER_STEPS = [
  { title: 'Create the project', body: 'Name the project, then choose what it delivers: a card, a form, or both. Card projects take template artwork; form projects do not need any.' },
  { title: 'Compose the layout', body: 'For cards, drag photo and text fields into place and lock the design so nobody can knock it out of alignment later.' },
  { title: 'Or build a form', body: 'Add questions in the form builder — short answer, paragraph, email, number, date, dropdown, multiple choice or checkboxes — and mark the required ones. Your edits are kept as a draft as you type.' },
  { title: 'Share one link', body: 'Copy the submission link into WhatsApp, email or Slack. Participants never need an account, whether they are filling a form or picking up a card.' },
  { title: 'Watch it land', body: 'Cards are composed in the browser the moment they arrive, and answers drop straight into your submission log with a Form response for each one.' },
  { title: 'Export and close', body: 'Participants keep their own cards; you export a CSV of every answer or a PDF report for the archive.' },
];

const PARTICIPANT_STEPS = [
  { title: 'Open the link', body: 'A secure, private page opens in the browser. No sign-up, no password, no app to install.' },
  { title: 'Fill it in', body: 'Type your details, upload a photo if the card needs one, and answer any questions the organiser added. Required fields are marked.' },
  { title: 'Done instantly', body: 'Your personalised card is generated on the spot for you to download — or, for a form, your answers go straight to the organiser.' },
];

const FAQS = [
  { q: 'Do participants need to create an account?', a: 'No. Participants can submit a form or generate their card using the shared link without creating any account.' },
  { q: 'Can I collect form answers without making cards?', a: 'Yes. When you create a project you choose card, form, or both. Form-only projects skip the artwork entirely and just collect answers.' },
  { q: 'What question types can I add?', a: 'Short answer, paragraph, email, number, date, dropdown, multiple choice and checkboxes — each with an optional placeholder, help text and a required toggle. You can reorder questions any time before responses arrive.' },
  { q: 'How do I get the answers out?', a: 'Open the project and export every response to CSV or PDF. Answers, serial codes and email delivery status are stored with the submission. Participant photos and generated cards are made on their device and are never uploaded or stored.' },
  { q: 'What file formats are supported for templates?', a: 'You can upload templates in JPG or PNG format. We recommend high-resolution images for best print quality.' },
  { q: 'Can I generate cards for a large group?', a: 'Yes! You can generate hundreds or even thousands of personalised cards in one project using a single link.' },
  { q: 'Can I edit the design after submissions start?', a: 'You can edit the layout before submissions begin. Once data starts coming in, the layout is locked to ensure consistency across all cards.' },
  { q: 'What photo size should participants upload?', a: 'Participants can upload JPG or PNG photos up to 5MB. Our system automatically handles resizing and cropping to fit your design.' },
  { q: 'Where are participant photos and cards stored?', a: 'Nowhere. The card is generated in the participant\'s browser from their photo and downloaded straight to their device. Cardlify stores only the answers, serial code and delivery status — so there is no photo database to leak.' },
  { q: 'Is any design skill required?', a: 'Not at all. The platform is built for non-designers. Just drag, drop, and you are ready to go.' },
  { q: 'Is my data secure?', a: 'Yes. Each project is private. Public links only allow submissions and do not expose other participants data.' },
  { q: 'Can I use this for event passes?', a: 'Absolutely. It is built for ID cards, event badges, certificates, gym memberships and more.' },
  { q: 'What if a participant makes a mistake?', a: 'As an organiser you have full control to delete or regenerate any specific card from your dashboard.' },
  { q: 'Is there a free plan?', a: 'Yes. The free plan includes 1 project per user with 100 card generations.' },
  { q: 'Do I need Photoshop?', a: 'No external software is needed. Everything happens in your browser.' },
];


/** Product scene: form in → finished card out → confirmation email. */
function HeroScene() {
  return (
    <div className="relative mx-auto w-full max-w-[560px]" aria-hidden>
      <div className="absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-lime/25 blur-[110px]" />

      {/* back card */}
      <div
        className="floaty-slow absolute left-2 top-10 w-[62%] rounded-[1.4rem] border border-white/15 bg-gradient-to-br from-[#1c2b14] to-[#0c1408] p-5 shadow-2xl [--tilt:-9deg]"
        style={{ transform: 'rotate(-9deg)' }}
      >
        <p className="mono-label text-[8px] text-lime/80">Certificate of participation</p>
        <div className="mt-4 h-2.5 w-3/4 rounded-full bg-white/25" />
        <div className="mt-2.5 h-2.5 w-1/2 rounded-full bg-white/15" />
        <div className="mt-6 flex items-center justify-between">
          <span className="h-8 w-8 rounded-full border border-lime/40 bg-lime/15" />
          <span className="mono-label text-[8px] text-white/35">CL-2026-0481</span>
        </div>
      </div>

      {/* main ID card */}
      <div
        className="floaty relative z-10 ml-auto w-[74%] overflow-hidden rounded-[1.6rem] border border-lime/30 bg-gradient-to-br from-[#243a16] via-[#14240d] to-[#0a1206] p-6 shadow-[0_50px_100px_-40px_rgba(140,255,60,0.45)] [--tilt:3deg]"
        style={{ transform: 'rotate(3deg)' }}
      >
        <div className="card-sheen pointer-events-none absolute inset-0" />
        <div className="relative flex items-start justify-between">
          <div>
            <p className="mono-label text-[8px] text-lime">Hult Prize · OnCampus</p>
            <p className="mt-1 text-[10px] text-white/45">Delegate pass 2026</p>
          </div>
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-lime font-display text-sm font-bold text-black">
            C
          </span>
        </div>

        <div className="relative mt-6 flex items-center gap-4">
          <div className="grid h-20 w-16 shrink-0 place-items-center overflow-hidden rounded-2xl border border-white/20 bg-gradient-to-b from-lime/40 to-lime/5">
            <span className="font-display text-xl font-semibold text-white">AR</span>
          </div>
          <div className="min-w-0">
            <p className="truncate font-display text-[22px] leading-tight tracking-tight text-white">
              Ayesha Rahman
            </p>
            <p className="mt-1 text-xs text-lime">Delegate · Team Vertex</p>
            <p className="mt-2 font-mono text-[11px] tracking-[0.22em] text-white/45">HP26 · 0481</p>
          </div>
        </div>

        <div className="relative mt-6 flex items-end justify-between border-t border-white/10 pt-4">
          <div className="flex gap-1">
            {[3, 1, 2, 1, 4, 1, 2, 3, 1, 2].map((w, i) => (
              <span key={i} className="h-7 bg-white/[0.05]" style={{ width: `${w * 2}px` }} />
            ))}
          </div>
          <span className="mono-label rounded-full bg-lime px-2.5 py-1 text-[8px] font-semibold text-black">
            Ready
          </span>
        </div>
      </div>

      {/* mini form */}
      <div className="glass-chip floaty-slow absolute -bottom-8 left-0 z-20 w-[58%] rounded-3xl p-5 [--tilt:-2deg]" style={{ transform: 'rotate(-2deg)' }}>
        <p className="mono-label text-[8px] text-white/45">Registration form</p>
        {[
          ['Full name', 'Ayesha Rahman'],
          ['Email', 'ayesha@uni.edu'],
          ['Team', 'Vertex'],
        ].map(([label, value]) => (
          <div key={label} className="mt-3">
            <p className="text-[10px] text-white/40">{label}</p>
            <p className="mt-1 rounded-xl border border-white/12 bg-black/35 px-3 py-2 text-xs text-white/90">
              {value}
            </p>
          </div>
        ))}
        <p className="mt-4 flex items-center gap-2 text-[11px] font-medium text-lime">
          <Check className="h-3.5 w-3.5" /> Submitted · card generated
        </p>
      </div>

      {/* email toast */}
      <div className="glass-chip floaty absolute -top-6 right-0 z-20 flex items-center gap-3 rounded-2xl px-4 py-3 [--tilt:2deg]" style={{ transform: 'rotate(2deg)' }}>
        <span className="grid h-9 w-9 place-items-center rounded-full bg-lime text-black">
          <MailCheck className="h-4 w-4" />
        </span>
        <span className="text-xs leading-tight text-white/90">
          Confirmation email sent
          <br />
          <span className="text-white/45">Serial HP26-0481 · just now</span>
        </span>
      </div>

      {/* download chip */}
      <div className="glass-chip absolute -bottom-4 right-2 z-20 flex items-center gap-2.5 rounded-full py-2 pl-3 pr-4">
        <span className="grid h-7 w-7 place-items-center rounded-full border border-lime/30 bg-lime/10 text-lime">
          <Download className="h-3.5 w-3.5" />
        </span>
        <span className="text-xs text-white/90">Card downloaded · on-device</span>
      </div>
    </div>
  );
}

function VerseNav() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const links = [
    { label: 'Home', path: '/', icon: Home },
    { label: 'Templates', path: '/templates' },
    { label: 'Pricing', path: '/pricing' },
    { label: 'FAQ', path: '#faq' },
  ];
  return (
    <header className="relative z-20 mx-auto flex h-20 max-w-[1400px] items-center justify-between px-5 sm:px-8">
      <Link to="/" aria-label="Cardlify home">
        <Wordmark className="text-white" />
      </Link>
      <nav className="hidden items-center gap-8 text-sm text-white/70 lg:flex" aria-label="Primary">
        {links.map((link) =>
          link.path.startsWith('#') ? (
            <a key={link.label} href={link.path} className="transition hover:text-white">
              {link.label}
            </a>
          ) : (
            <Link key={link.label} to={link.path} className="flex items-center gap-1.5 transition hover:text-white">
              {link.icon && <link.icon className="h-3.5 w-3.5" />}
              {link.label}
            </Link>
          ),
        )}
      </nav>
      <div className="flex items-center gap-3">
        <Link
          to={user ? '/dashboard' : '/auth'}
          className="hidden px-2 text-sm text-white/75 transition hover:text-white sm:block"
        >
          {user ? 'Dashboard' : 'Login'}
        </Link>
        <button
          type="button"
          onClick={() => navigate(user ? '/dashboard' : '/auth')}
          className="glass-chip flex items-center gap-3 rounded-2xl py-2 pl-5 pr-2 text-sm font-medium text-white transition hover:brightness-125"
        >
          {user ? 'Open studio' : 'Sign Up'}
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#0e1a09] text-black">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </button>
      </div>
    </header>
  );
}

export default function Index() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const start = () => navigate(user ? '/dashboard' : '/auth');

  return (
    <div className="verse-bg min-h-screen overflow-x-hidden text-white">
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden">
        <div className="verse-grid absolute inset-0" aria-hidden />
        <div className="absolute -top-40 right-[-10%] h-[480px] w-[640px] rounded-full bg-lime/15 blur-[130px]" aria-hidden />
        <VerseNav />

        <div className="relative z-10 mx-auto grid max-w-[1400px] items-center gap-16 px-5 pb-24 pt-10 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:pb-32 lg:pt-16">
          <Reveal variant="up">
            <span className="glass-chip inline-flex items-center gap-2.5 rounded-full px-4 py-2 text-xs text-white/80">
              <span className="h-1.5 w-1.5 rounded-full bg-lime shadow-[0_0_12px_2px_rgba(170,255,60,0.8)]" />
              The Google Forms alternative — with cards + email
            </span>

            <h1 className="metal-text mt-7 font-display text-[clamp(3.6rem,8.5vw,7.6rem)] font-medium leading-[0.94] tracking-[-0.04em]">
              More than
              <br />
              a form.
            </h1>

            <p className="mt-7 max-w-lg text-base leading-relaxed text-white/60 sm:text-lg">
              Design one template, share one link. Every participant fills your form,
              <span className="text-white"> downloads their finished personalised card instantly</span>,
              and gets a <span className="text-white">branded confirmation email</span> with a serial code.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={start}
                className="group flex items-center gap-3 rounded-2xl bg-lime py-2 pl-6 pr-2 text-sm font-semibold text-black shadow-[0_20px_50px_-18px_rgba(170,255,60,0.8)] transition hover:brightness-110"
              >
                Get Started — free
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-black text-lime transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/templates')}
                className="glass-chip rounded-2xl px-6 py-3.5 text-sm font-medium text-white transition hover:brightness-125"
              >
                Browse templates
              </button>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 border-t border-white/10 pt-7">
              {[
                ['100', 'free cards'],
                ['1 link', 'collects everyone'],
                ['0', 'photos stored'],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-display text-2xl tracking-tight text-white">{value}</p>
                  <p className="mono-label mt-1 text-[9px] text-white/40">{label}</p>
                </div>
              ))}
              <p className="ml-auto hidden max-w-[180px] text-xs leading-relaxed text-white/40 xl:block">
                Participants need no account. Cards are made on their device.
              </p>
            </div>
          </Reveal>

          <Reveal variant="scale" delay={140} className="pb-10 pt-6 lg:pb-0">
            <HeroScene />
          </Reveal>
        </div>
      </section>

      <Marquee
        items={[
          'ID cards',
          'Event passes',
          'Certificates',
          'RSVP forms',
          'Registration forms',
          'Membership badges',
          'Confirmation emails',
          'Serial codes',
        ]}
      />

      {/* ---------- Stats ---------- */}
      <section className="mx-auto max-w-[1400px] px-5 sm:px-8">
        <div className="grid grid-cols-2 gap-4 py-14 sm:grid-cols-4">
          {STATS.map((stat, i) => (
            <Reveal key={stat.label} delay={i * 90} className="glass-card rounded-3xl px-6 py-7">
              <p className="metal-text font-display text-3xl tracking-tight sm:text-4xl">{stat.value}</p>
              <p className="mono-label mt-2 text-white/40">{stat.label}</p>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="mx-auto max-w-[1400px] px-5 py-16 sm:px-8 lg:py-24">
        <Reveal className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="mono-label text-lime">Capabilities</p>
            <h2 className="mt-4 max-w-xl font-display text-4xl tracking-tight sm:text-5xl">
              Forms collect answers.
              <br />
              <span className="metal-text">Cardlify finishes the job.</span>
            </h2>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-white/50">
            The form, the finished card and the confirmation email — one link,
            zero spreadsheets, zero photo storage.
          </p>
        </Reveal>

        <div className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {FEATURES.map((feature, i) => (
            <Reveal
              as="article"
              key={feature.title}
              delay={i * 110}
              className="glass-card group relative overflow-hidden rounded-[1.75rem] p-7 transition hover:border-lime/40 sm:p-8"
            >
              <div className="flex items-start justify-between">
                <div className="grid h-12 w-12 place-items-center rounded-2xl border border-lime/25 bg-lime/10 text-lime">
                  <feature.icon className="h-5 w-5" />
                </div>
                <span className="mono-label text-[10px] text-white/25">0{i + 1}</span>
              </div>
              <p className="mono-label mt-8 text-[10px] text-lime/70">{feature.tag}</p>
              <h3 className="mt-3 font-display text-xl tracking-tight">{feature.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/55">{feature.body}</p>
            </Reveal>
          ))}
        </div>

        {/* email strip */}
        <Reveal className="glass-card mt-4 flex flex-col items-start justify-between gap-6 rounded-[1.75rem] p-7 sm:p-9 lg:flex-row lg:items-center">
          <div className="flex items-start gap-5">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-lime text-black">
              <MailCheck className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-xl tracking-tight">Every participant gets the email</h3>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/55">
                A branded confirmation with their serial code lands in their inbox the moment
                they submit. You watch delivery per response — sent, pending, failed — and
                resend the missed ones in one click.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={start}
            className="glass-chip flex shrink-0 items-center gap-3 rounded-2xl py-2 pl-5 pr-2 text-sm font-medium text-white transition hover:brightness-125"
          >
            Try it free
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-[#0e1a09] text-black">
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </button>
        </Reveal>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="border-y border-white/10 bg-black/25">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.8fr_1.2fr] lg:py-28">
          <Reveal variant="up" className="lg:sticky lg:top-28 lg:self-start">
            <p className="mono-label text-lime">How it works</p>
            <h2 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
              Two paths,
              <br />
              one <span className="metal-text">calm</span> process.
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/50">
              Organisers build the system once. Participants just fill in the blanks,
              download their card, and check their inbox. No training, no design software.
            </p>
            <Button
              variant="outline"
              className="mt-8 border-white/20 bg-transparent text-white hover:bg-white/10 hover:text-white"
              onClick={() => navigate('/templates')}
            >
              See starter templates
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </Reveal>

          <Reveal variant="up" delay={120}>
            <Tabs defaultValue="organizers">
              <TabsList className="glass-card h-auto w-full justify-start gap-1 rounded-full p-1.5 sm:w-auto">
                <TabsTrigger
                  value="organizers"
                  className="rounded-full px-5 py-2.5 text-sm text-white/60 data-[state=active]:bg-lime data-[state=active]:text-black data-[state=active]:shadow-none"
                >
                  For organisers
                </TabsTrigger>
                <TabsTrigger
                  value="participants"
                  className="rounded-full px-5 py-2.5 text-sm text-white/60 data-[state=active]:bg-lime data-[state=active]:text-black data-[state=active]:shadow-none"
                >
                  For participants
                </TabsTrigger>
              </TabsList>

              {[
                { value: 'organizers', steps: ORGANIZER_STEPS },
                { value: 'participants', steps: PARTICIPANT_STEPS },
              ].map(({ value, steps }) => (
                <TabsContent key={value} value={value} className="mt-8 space-y-0">
                  {steps.map((step, i) => (
                    <div
                      key={step.title}
                      className="grid grid-cols-[auto_1fr] gap-5 border-b border-white/10 py-6 sm:gap-8"
                    >
                      <span className="mono-label pt-1 text-lime/60">0{i + 1}</span>
                      <div>
                        <h3 className="font-display text-lg tracking-tight">{step.title}</h3>
                        <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/50">{step.body}</p>
                      </div>
                    </div>
                  ))}
                </TabsContent>
              ))}
            </Tabs>
          </Reveal>
        </div>
      </section>

      {/* ---------- Use cases ---------- */}
      <section className="mx-auto max-w-[1400px] px-5 py-20 sm:px-8 lg:py-28">
        <Reveal className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <p className="mono-label text-lime">Use cases</p>
            <h2 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
              One template,
              <br />
              every <span className="metal-text">batch</span>.
            </h2>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/50">
              Clubs, tournaments, conferences and classrooms — anywhere the same design
              needs a hundred different names on it.
            </p>
            <Link
              to="/lovelypeoples"
              className="mono-label mt-8 inline-flex items-center gap-2 text-white/50 transition hover:text-lime"
            >
              Meet lovely people <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="glass-card rounded-[1.75rem] p-2 sm:p-4">
            {USE_CASES.map((person, i) => (
              <div
                key={person.name}
                className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-5 last:border-0"
              >
                <div className="flex min-w-0 items-center gap-4">
                  <span className={`mono-label w-7 shrink-0 text-[10px] ${i < 3 ? 'text-lime' : 'text-white/25'}`}>
                    {String(person.rank).padStart(2, '0')}
                  </span>
                  <span className="truncate font-display text-base tracking-tight sm:text-lg">{person.name}</span>
                  {i === 0 && (
                    <span className="hidden rounded-full bg-lime px-2 py-1 text-[9px] font-medium uppercase tracking-wider text-black sm:inline">
                      Top
                    </span>
                  )}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="font-display text-base tabular-nums sm:text-lg">{person.count}</span>
                  <span className="mono-label text-[9px] text-white/30">cards</span>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      {/* ---------- FAQ ---------- */}
      <section id="faq" className="border-t border-white/10 bg-black/25">
        <div className="mx-auto grid max-w-[1400px] gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[0.7fr_1.3fr] lg:py-28">
          <Reveal variant="up" className="lg:sticky lg:top-28 lg:self-start">
            <p className="mono-label text-lime">Questions</p>
            <h2 className="mt-4 font-display text-4xl tracking-tight sm:text-5xl">
              Good to <span className="metal-text">know.</span>
            </h2>
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/50">
              Templates, privacy, email delivery and exports — everything lives here.
            </p>
            <a
              href="https://www.instagram.com/cardlify26"
              target="_blank"
              rel="noreferrer"
              className="mono-label mt-8 inline-flex items-center gap-2 text-white/50 transition hover:text-lime"
            >
              Ask us on Instagram <ArrowUpRight className="h-3.5 w-3.5" />
            </a>
          </Reveal>

          <Reveal variant="up" delay={120}>
            <Accordion type="single" collapsible className="w-full">
              {FAQS.map((faq, i) => (
                <AccordionItem key={faq.q} value={`item-${i}`} className="border-b border-white/10">
                  <AccordionTrigger className="gap-6 py-5 text-left text-white hover:no-underline [&>svg]:h-4 [&>svg]:w-4 [&>svg]:shrink-0">
                    <span className="flex gap-4 text-[15px] font-medium tracking-tight text-white/85">
                      <span className="mono-label hidden pt-1 text-[10px] text-lime/50 sm:block">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      {faq.q}
                    </span>
                  </AccordionTrigger>
                  <AccordionContent className="pb-5 pl-0 text-sm leading-relaxed text-white/50 sm:pl-11">
                    {faq.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </Reveal>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="relative overflow-hidden">
        <div className="verse-stars mx-auto max-w-[1400px] px-5 py-24 text-center sm:px-8 lg:py-32">
          <Reveal variant="scale">
            <p className="mono-label text-lime">No credit card · 100 free cards</p>
            <h2 className="metal-text mx-auto mt-6 max-w-4xl font-display text-[clamp(2.6rem,7vw,5.8rem)] font-medium leading-[0.98] tracking-[-0.035em]">
              Your next 500 cards are one link away.
            </h2>
            <p className="mx-auto mt-6 max-w-lg text-sm leading-relaxed text-white/55">
              Set the template up once, add a form if you need one, then send the link.
              Cards download instantly and confirmation emails land while you get on with the event.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={start}
                className="glass-chip group flex items-center gap-3 rounded-2xl py-2 pl-6 pr-2 text-sm font-medium text-white transition hover:brightness-125"
              >
                Create your first project
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#0e1a09] text-black transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </button>
              <Link
                to="/pricing"
                className="rounded-2xl border border-white/15 px-6 py-3.5 text-sm text-white/80 transition hover:border-lime/60 hover:text-white"
              >
                See pricing
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap justify-center gap-x-6 gap-y-2">
              {['Cards, forms or both', 'Email to every participant', 'Photos never stored'].map((item) => (
                <span key={item} className="flex items-center gap-2 text-xs text-white/45">
                  <Check className="h-3.5 w-3.5 text-lime" /> {item}
                </span>
              ))}
            </div>
            <p className="mono-label mt-14 text-[9px] text-white/25">
              cardlify.site · more than a form
            </p>
          </Reveal>
        </div>
        <div className="absolute bottom-[-180px] left-1/2 h-[300px] w-[70%] -translate-x-1/2 rounded-full bg-lime/20 blur-[110px]" aria-hidden />
      </section>

      <StudioFooter />
    </div>
  );
}
