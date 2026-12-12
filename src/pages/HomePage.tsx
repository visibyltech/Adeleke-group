import React from 'react';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, BriefcaseBusiness, Building2,
  Calculator, FileCheck2, GraduationCap, HeartHandshake, Landmark, ShieldCheck,
  Stethoscope, Users, Wallet,
} from 'lucide-react';
import { AppRoute } from '../components/Navbar';
import { ServiceEnquiryForm } from '../components/ServiceWorkflowForms';
import {
  ADELEKE_CO_SERVICES,
  ADVANCE_MC_TRAINING_TRACKS,
  FOUNDATION_NINE_OBJECTIVES,
} from '../types/domain';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

const divisions = [
  {
    number: '01',
    eyebrow: 'Professional practice',
    title: 'Adeleke Oluwakemi E & Co',
    description: 'Independent audit, tax, accounting and business advisory services for organisations that need clarity, compliance and sound financial management.',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1200&q=85',
    alt: 'Professionals reviewing financial documents at a meeting',
    route: 'adeleke-co' as AppRoute,
    link: 'Explore professional services',
    tags: ['Audit & assurance', 'Tax compliance', 'Accounting', 'Business advisory'],
  },
  {
    number: '02',
    eyebrow: 'Learning & business support',
    title: 'Advance Management Consultancy Professional',
    description: 'Practical professional training, business development support and workspace services that help people and organisations move forward.',
    image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=1200&q=85',
    alt: 'Bright modern professional workspace',
    route: 'advance-consultancy' as AppRoute,
    link: 'Explore training & workspace',
    tags: ['Professional training', 'Business support', 'Meeting rooms', 'Virtual office'],
  },
  {
    number: '03',
    eyebrow: 'Humanitarian foundation',
    title: 'Kemi Adeleke Streams of Mercy Foundation',
    description: 'A non-profit initiative demonstrating compassion through welfare support, education, healthcare outreach and empowerment programmes.',
    image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=1200&q=85',
    alt: 'Volunteers supporting a community outreach initiative',
    route: 'foundation' as AppRoute,
    link: 'Discover the foundation',
    tags: ['Community welfare', 'Education', 'Health outreach', 'Empowerment'],
  },
];

const pillars = [
  { icon: ShieldCheck, title: 'Audit & assurance', description: 'Statutory, forensic, internal control and sector-focused audit services.' },
  { icon: Calculator, title: 'Tax & accounting', description: 'Tax compliance, bookkeeping, payroll and financial reporting support.' },
  { icon: BriefcaseBusiness, title: 'Business advisory', description: 'Business plans, financial projections, restructuring and advisory.' },
  { icon: GraduationCap, title: 'Training & development', description: 'Professional learning, accounting software and financial literacy.' },
  { icon: Building2, title: 'Workspace services', description: 'Meeting and training rooms, virtual office and business address support.' },
  { icon: HeartHandshake, title: 'Community impact', description: 'Welfare, scholarships, health outreach and empowerment initiatives.' },
];

export function HomePage({ onNavigate }: HomePageProps) {
  const navigate = (route: AppRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="overflow-hidden bg-white text-slate-900">
      {/* HERO */}
      <section className="relative isolate min-h-[650px] bg-[#071a31] text-white lg:min-h-[690px]">
        <div className="absolute inset-0 -z-20">
          <img
            src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2200&q=90"
            alt=""
            className="h-full w-full object-cover object-center opacity-30"
          />
        </div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06172c] via-[#09213c]/95 to-[#09213c]/65" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#06172c]/70 via-transparent to-[#06172c]/15" />
        <div className="mx-auto grid min-h-[650px] max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:min-h-[690px] lg:grid-cols-12 lg:gap-8 lg:px-10">
          <div className="lg:col-span-8">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-300 backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-amber-400" />
              Professional services · Business growth · Community impact
            </div>
            <h1 className="max-w-4xl font-serif text-5xl font-semibold leading-[1.08] tracking-tight sm:text-6xl lg:text-[4.6rem]">
              Clarity for business.<br />
              <span className="text-amber-300">Opportunity for people.</span>
            </h1>
            <p className="mt-7 max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">
              From audit, tax and financial management to professional training, workspace support and humanitarian outreach, discover the services and initiatives brought together across our three organisations.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate('adeleke-co')}
                className="inline-flex items-center justify-center gap-3 rounded-full bg-amber-400 px-7 py-4 text-sm font-bold text-[#071a31] shadow-lg shadow-amber-950/20 transition hover:-translate-y-0.5 hover:bg-amber-300"
              >
                Explore our services <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => navigate('foundation')}
                className="inline-flex items-center justify-center gap-3 rounded-full border border-white/35 bg-white/5 px-7 py-4 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
              >
                Support the foundation <HeartHandshake className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-xs font-medium text-slate-300">
              <span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-amber-300" /> Clear service pathways</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-amber-300" /> Dedicated organisational portals</span>
              <span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-amber-300" /> People-centred approach</span>
            </div>
          </div>
          <div className="hidden lg:col-span-4 lg:block">
            <div className="ml-auto max-w-sm rounded-[2rem] border border-white/20 bg-white/10 p-5 shadow-2xl shadow-black/20 backdrop-blur-xl">
              <p className="px-2 pb-4 text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">One destination. Three areas of focus.</p>
              {divisions.map((division) => (
                <button
                  key={division.number}
                  type="button"
                  onClick={() => navigate(division.route)}
                  className="group mb-2 flex w-full items-center gap-3 rounded-2xl border border-white/10 bg-[#071a31]/65 p-4 text-left transition hover:border-amber-300/60 hover:bg-[#102b4a]"
                >
                  <span className="font-serif text-2xl text-amber-300">{division.number}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-slate-400">{division.eyebrow}</span>
                    <span className="mt-1 block text-sm font-semibold leading-snug text-white">{division.title}</span>
                  </span>
                  <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-400 transition group-hover:text-amber-300" />
                </button>
              ))}
              <p className="px-2 pt-3 text-xs leading-5 text-slate-300">Choose an organisation to see its dedicated services, information and ways to get involved.</p>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-amber-300/70 to-transparent" />
      </section>

      {/* INTRO / WHAT WE DO */}
      <section className="bg-[#f7f8fa] py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a7792c]">What brings us together</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-[#102b4a] sm:text-5xl">Three organisations.<br />A shared commitment to progress.</h2>
          </div>
          <div className="lg:col-span-7 lg:pt-3">
            <p className="text-lg leading-8 text-slate-600">Adeleke Group brings together complementary work across professional financial services, management development and charitable service. Each organisation has a distinct purpose and dedicated area on this website, so visitors can quickly find the right support.</p>
            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              <div className="border-l-2 border-amber-500 pl-4"><p className="font-serif text-2xl text-[#102b4a]">01</p><p className="mt-1 text-sm font-semibold text-slate-800">Professional guidance</p></div>
              <div className="border-l-2 border-amber-500 pl-4"><p className="font-serif text-2xl text-[#102b4a]">02</p><p className="mt-1 text-sm font-semibold text-slate-800">Learning & opportunity</p></div>
              <div className="border-l-2 border-amber-500 pl-4"><p className="font-serif text-2xl text-[#102b4a]">03</p><p className="mt-1 text-sm font-semibold text-slate-800">Compassion in action</p></div>
            </div>
          </div>
        </div>
      </section>

      {/* DIVISION CARDS */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-11 flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a7792c]">Explore our organisations</p>
              <h2 className="mt-3 font-serif text-4xl text-[#102b4a] sm:text-5xl">Find the support you need</h2>
              <p className="mt-4 text-base leading-7 text-slate-600">Choose a division to explore its services, submit an enquiry or take the next step.</p>
            </div>
            <span className="text-xs font-semibold uppercase tracking-widest text-slate-400">Three dedicated destinations</span>
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            {divisions.map((division) => (
              <article key={division.number} className="group flex h-full flex-col overflow-hidden rounded-[1.6rem] border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10">
                <div className="relative h-56 overflow-hidden">
                  <img src={division.image} alt={division.alt} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#071a31]/80 via-transparent to-transparent" />
                  <span className="absolute bottom-5 left-6 rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur">{division.eyebrow}</span>
                  <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white text-sm font-bold text-[#102b4a]">{division.number}</span>
                </div>
                <div className="flex flex-1 flex-col p-7">
                  <h3 className="font-serif text-2xl leading-snug text-[#102b4a]">{division.title}</h3>
                  <p className="mt-4 flex-1 text-sm leading-7 text-slate-600">{division.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {division.tags.map((tag) => <span key={tag} className="rounded-full bg-[#f1f4f7] px-3 py-1.5 text-[10px] font-semibold text-slate-600">{tag}</span>)}
                  </div>
                  <button type="button" onClick={() => navigate(division.route)} className="mt-7 inline-flex items-center justify-between border-t border-slate-100 pt-5 text-left text-sm font-bold text-[#102b4a] transition group-hover:text-[#a7792c]">
                    {division.link}<ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* SERVICES OVERVIEW */}
      <section className="bg-[#f7f8fa] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a7792c]">How we can help</p>
            <h2 className="mt-3 font-serif text-4xl text-[#102b4a] sm:text-5xl">Practical services. Clear next steps.</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">Explore the main areas of support available across the professional practice, consultancy and foundation.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map((pillar) => {
              const Icon = pillar.icon;
              return <div key={pillar.title} className="rounded-2xl border border-slate-200 bg-white p-6 transition hover:border-amber-400 hover:shadow-lg hover:shadow-slate-900/5">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#102b4a] text-amber-300"><Icon className="h-5 w-5" /></span>
                <h3 className="mt-5 font-serif text-xl text-[#102b4a]">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{pillar.description}</p>
              </div>;
            })}
          </div>
          <div className="mt-8 text-center">
            <button type="button" onClick={() => navigate('adeleke-co')} className="inline-flex items-center gap-2 rounded-full bg-[#102b4a] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#173b62]">View all professional services <ArrowRight className="h-4 w-4" /></button>
          </div>
        </div>
      </section>

      {/* FOUNDATION FEATURE */}
      <section className="relative overflow-hidden bg-[#102b4a] py-20 text-white sm:py-24">
        <div className="absolute inset-y-0 right-0 hidden w-1/2 lg:block">
          <img src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=1500&q=85" alt="Community support and volunteering" loading="lazy" className="h-full w-full object-cover opacity-35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#102b4a] via-[#102b4a]/75 to-[#102b4a]/20" />
        </div>
        <div className="relative mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-7">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">Kemi Adeleke Streams of Mercy Foundation</p>
            <h2 className="mt-4 max-w-2xl font-serif text-4xl leading-tight sm:text-5xl">Compassion that reaches people where it matters.</h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-slate-200">The foundation exists to demonstrate God's mercy through giving, outreach and empowerment—supporting vulnerable people and strengthening communities through practical care.</p>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {FOUNDATION_NINE_OBJECTIVES.slice(0, 4).map((objective) => <div key={objective.number} className="flex gap-3 rounded-xl border border-white/15 bg-white/5 p-4 backdrop-blur"><span className="font-serif text-xl text-amber-300">0{objective.number}</span><span className="text-sm leading-6 text-slate-100">{objective.title}</span></div>)}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={() => navigate('foundation')} className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-6 py-3.5 text-sm font-bold text-[#102b4a] transition hover:bg-amber-300">Visit the foundation <ArrowRight className="h-4 w-4" /></button>
              <button type="button" onClick={() => navigate('foundation')} className="inline-flex items-center gap-2 rounded-full border border-white/30 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">Donate or volunteer <HeartHandshake className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </section>

      {/* TRAINING FEATURE */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">
          <div className="overflow-hidden rounded-[1.7rem] shadow-xl shadow-slate-900/10">
            <img src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1400&q=85" alt="Professional development workshop" loading="lazy" className="h-[360px] w-full object-cover sm:h-[430px]" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a7792c]">Advance Management Consultancy Professional</p>
            <h2 className="mt-4 font-serif text-4xl leading-tight text-[#102b4a] sm:text-5xl">Build skills. Strengthen organisations.</h2>
            <p className="mt-5 text-base leading-8 text-slate-600">Access professional development in accounting software, tax reform, audit and financial reporting, entrepreneurship and financial literacy.</p>
            <div className="mt-7 space-y-3">
              {ADVANCE_MC_TRAINING_TRACKS.slice(0, 4).map((track) => <div key={track.code} className="flex items-center gap-3 border-b border-slate-100 pb-3"><BookOpen className="h-4 w-4 text-[#a7792c]" /><span className="text-sm font-medium text-slate-700">{track.title}</span></div>)}
            </div>
            <button type="button" onClick={() => navigate('advance-consultancy')} className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#102b4a] px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-[#173b62]">Explore training & workspace <ArrowRight className="h-4 w-4" /></button>
          </div>
        </div>
      </section>

      {/* CLIENT JOURNEY */}
      <section className="bg-[#f7f8fa] py-20 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a7792c]">A simple way to get started</p>
            <h2 className="mt-3 font-serif text-4xl text-[#102b4a] sm:text-5xl">From first enquiry to next steps</h2>
            <p className="mt-4 text-base leading-7 text-slate-600">Choose the organisation that fits your needs. Our online tools help you make an enquiry, request a booking or access your client account.</p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            <div className="rounded-2xl bg-white p-7 shadow-sm"><span className="font-serif text-3xl text-amber-600">01</span><h3 className="mt-4 font-serif text-xl text-[#102b4a]">Choose a service</h3><p className="mt-2 text-sm leading-6 text-slate-600">Explore the relevant organisation and select the support or programme you need.</p></div>
            <div className="rounded-2xl bg-white p-7 shadow-sm"><span className="font-serif text-3xl text-amber-600">02</span><h3 className="mt-4 font-serif text-xl text-[#102b4a]">Send a request</h3><p className="mt-2 text-sm leading-6 text-slate-600">Submit an enquiry, request a consultation, register for training or express interest.</p></div>
            <div className="rounded-2xl bg-white p-7 shadow-sm"><span className="font-serif text-3xl text-amber-600">03</span><h3 className="mt-4 font-serif text-xl text-[#102b4a]">Stay connected</h3><p className="mt-2 text-sm leading-6 text-slate-600">Use the client portal to follow eligible service requests, documents and invoices.</p></div>
          </div>
          <div className="mt-8 text-center"><button type="button" onClick={() => navigate('client-portal')} className="inline-flex items-center gap-2 rounded-full border border-[#102b4a] px-6 py-3.5 text-sm font-semibold text-[#102b4a] transition hover:bg-[#102b4a] hover:text-white">Access client portal <ArrowUpRight className="h-4 w-4" /></button></div>
        </div>
      </section>

      {/* ENQUIRY */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:px-10">
          <div className="lg:col-span-5">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#a7792c]">Let's talk</p>
            <h2 className="mt-3 font-serif text-4xl leading-tight text-[#102b4a] sm:text-5xl">Not sure where to start?</h2>
            <p className="mt-5 text-base leading-8 text-slate-600">Send a general enquiry and select the area you are interested in. Your request can be directed to the appropriate organisation.</p>
            <div className="mt-8 rounded-2xl bg-[#f7f8fa] p-6">
              <div className="flex items-start gap-3"><FileCheck2 className="mt-1 h-5 w-5 text-[#a7792c]" /><div><h3 className="font-semibold text-[#102b4a]">A clear starting point</h3><p className="mt-1 text-sm leading-6 text-slate-600">Tell us what you need. The relevant team can review your request and advise on the next step.</p></div></div>
              <div className="mt-5 flex items-start gap-3"><Wallet className="mt-1 h-5 w-5 text-[#a7792c]" /><div><h3 className="font-semibold text-[#102b4a]">Separate organisational services</h3><p className="mt-1 text-sm leading-6 text-slate-600">Professional service enquiries and foundation support remain clearly distinguished.</p></div></div>
            </div>
          </div>
          <div className="lg:col-span-7"><ServiceEnquiryForm serviceOptions={[
            'Audit and Assurance Services',
            'Tax Consultancy and Compliance',
            'Accounting and Financial Management',
            'Business Advisory and Consultancy',
            'Training and Professional Development',
            'Business Support and Workspace Services',
            'Foundation Partnership / Outreach Inquiry',
          ]} /></div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="bg-[#071a31] px-5 py-16 text-center text-white sm:px-8">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-300">A place to begin</p>
        <h2 className="mx-auto mt-3 max-w-3xl font-serif text-3xl leading-tight sm:text-4xl">Professional support, practical development and compassionate service.</h2>
        <button type="button" onClick={() => navigate('adeleke-co')} className="mt-7 inline-flex items-center gap-2 rounded-full bg-amber-400 px-7 py-4 text-sm font-bold text-[#071a31] transition hover:bg-amber-300">Explore the organisations <ArrowRight className="h-4 w-4" /></button>
      </section>
    </main>
  );
}
