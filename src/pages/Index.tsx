import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/lib/auth';
import { Button } from '@/components/ui/button';
import { Marquee, StudioFooter, Wordmark } from '@/components/studio';
import { Reveal } from '@/components/scroll';
import {
  ArrowUpRight,
  BadgeCheck,
  ClipboardList,
  Download,
  Home,
  Layers,
  Link2,
  MailCheck,
  ShieldCheck,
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


const HERO_CHIPS = [
  { icon: Download, title: 'Instant card', body: 'download', className: 'left-[4%] top-[58%] hidden md:flex' },
  { icon: MailCheck, title: 'Email to every', body: 'participant', className: 'left-[27%] top-[74%] hidden lg:flex' },
  { icon: ShieldCheck, title: 'Photos never', body: 'leave the device', className: 'right-[4%] top-[66%] hidden md:flex' },
  { icon: BadgeCheck, title: 'Serial code +', body: 'one-click resend', className: 'right-[24%] top-[84%] hidden lg:flex' },
];

/** Wireframe hemisphere with a glowing horizon — the verse globe, in lime. */
function GlobeHorizon() {
  const meridians = [-420, -300, -180, -60, 60, 180, 300, 420];
  const parallels = [0.18, 0.38, 0.58, 0.78];
  return (
    <svg
      aria-hidden
      viewBox="0 0 1200 520"
      className="pointer-events-none absolute bottom-0 left-1/2 w-[150%] max-w-none -translate-x-1/2 sm:w-[118%]"
      preserveAspectRatio="xMidYMax meet"
    >
      <defs>
        <radialGradient id="globeFill" cx="50%" cy="0%" r="90%">
          <stop offset="0%" stopColor="#c9ff7a" stopOpacity="0.5" />
          <stop offset="38%" stopColor="#4d8f1f" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#0a1a06" stopOpacity="0.92" />
        </radialGradient>
        <clipPath id="globeClip">
          <circle cx="600" cy="560" r="520" />
        </clipPath>
      </defs>
      <circle cx="600" cy="560" r="520" fill="url(#globeFill)" />
      <g clipPath="url(#globeClip)" stroke="#8dff3a" strokeOpacity="0.4" fill="none">
        {meridians.map((dx) => (
          <ellipse key={dx} cx={600 + dx} cy="560" rx={Math.max(40, 520 - Math.abs(dx) * 0.92)} ry="520" />
        ))}
        {parallels.map((t) => (
          <ellipse key={t} cx="600" cy={560 - 520 * t + 130 * t} rx={520 * Math.sqrt(1 - t * t) + 60} ry={64 + t * 60} />
        ))}
        {/* diagonal mesh */}
        {[-600, -400, -200, 0, 200, 400, 600].map((dx) => (
          <line key={`d${dx}`} x1={600 + dx} y1="40" x2={600 + dx + 360} y2="560" strokeOpacity="0.22" />
        ))}
        {[-600, -400, -200, 0, 200, 400, 600].map((dx) => (
          <line key={`e${dx}`} x1={600 + dx} y1="40" x2={600 + dx - 360} y2="560" strokeOpacity="0.22" />
        ))}
      </g>
      <circle cx="600" cy="560" r="520" fill="none" stroke="#b6ff5e" strokeOpacity="0.85" strokeWidth="2.5" />
    </svg>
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
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-black">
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
      <section className="verse-stars relative overflow-hidden">
        <VerseNav />

        <div className="relative z-10 mx-auto max-w-[1400px] px-5 pb-[340px] pt-14 sm:px-8 sm:pb-[400px] lg:pt-20">
          <Reveal variant="up">
            <p className="text-sm text-white/55 sm:ml-[16%]">
              The Google Forms alternative with instant cards + participant email
            </p>
            <h1 className="metal-text mt-5 text-center font-display text-[clamp(3.4rem,11.5vw,10.5rem)] font-medium leading-[0.95] tracking-[-0.04em]">
              More than
              <br />
              a form.
            </h1>
            <p className="mx-auto mt-7 max-w-xl text-center text-base leading-relaxed text-white/60">
              Design one template, share one link. Every participant fills the form,
              downloads their finished personalised card instantly, and gets a branded
              confirmation email with a serial code.
            </p>
          </Reveal>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={start}
              className="glass-chip group flex items-center gap-3 rounded-2xl py-2 pl-6 pr-2 text-sm font-medium text-white transition hover:brightness-125"
            >
              Get Started — free
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-black transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                <ArrowUpRight className="h-4 w-4" />
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/templates')}
              className="rounded-2xl border border-white/15 px-6 py-3.5 text-sm text-white/80 transition hover:border-lime/60 hover:text-white"
            >
              Browse templates
            </button>
          </div>
          <p className="mt-5 text-center text-xs text-white/40">
            100 free cards · participants need no account · photos never leave their device
          </p>
        </div>

        {/* floating glass chips over the globe */}
        {HERO_CHIPS.map((chip) => (
          <div
            key={chip.title}
            className={`glass-chip absolute z-10 items-center gap-3 rounded-2xl px-4 py-3 ${chip.className}`}
          >
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-lime/30 bg-lime/10 text-lime">
              <chip.icon className="h-4 w-4" />
            </span>
            <span className="text-sm leading-tight text-white/90">
              {chip.title}
              <br />
              {chip.body}
            </span>
          </div>
        ))}

        <div className="horizon-glow absolute bottom-[-120px] left-1/2 h-[300px] w-[90%] -translate-x-1/2" aria-hidden />
        <GlobeHorizon />
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-[#050805]" aria-hidden />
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
            <span className="grid h-8 w-8 place-items-center rounded-xl bg-white text-black">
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
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-black transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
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
        <div className="horizon-glow absolute bottom-[-160px] left-1/2 h-[280px] w-[80%] -translate-x-1/2" aria-hidden />
      </section>

      <StudioFooter />
    </div>
  );
}
