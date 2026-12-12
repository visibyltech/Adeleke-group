import React, { useEffect, useState } from 'react';
import {
  ArrowRight, ArrowUpRight, BadgeCheck, BookOpen, BriefcaseBusiness, Building2,
  Calculator, FileCheck2, GraduationCap, HeartHandshake, ShieldCheck, Users, Wallet,
} from 'lucide-react';
import { AppRoute } from '../components/Navbar';
import { ServiceEnquiryForm } from '../components/ServiceWorkflowForms';
import { ADVANCE_MC_TRAINING_TRACKS, FOUNDATION_NINE_OBJECTIVES } from '../types/domain';

interface HomePageProps { onNavigate: (route: AppRoute) => void; }

const slides = [
  'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=2000&q=85',
  'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=2000&q=85',
  'https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&w=2000&q=85',
];

const divisions = [
  { number: '01', eyebrow: 'Professional practice', title: 'Adeleke Oluwakemi E & Co', description: 'Audit, tax, accounting and business advisory for organisations that value clarity, compliance and sound financial management.', image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80', alt: 'Professionals reviewing business documents', route: 'adeleke-co' as AppRoute, link: 'Explore services', tags: ['Audit & assurance', 'Tax', 'Accounting', 'Advisory'] },
  { number: '02', eyebrow: 'Learning & business support', title: 'Advance Management Consultancy Professional', description: 'Professional training, business support and flexible workspace services for individuals and organisations.', image: 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&w=900&q=80', alt: 'Modern professional workspace', route: 'advance-consultancy' as AppRoute, link: 'Explore training & workspace', tags: ['Training', 'Business support', 'Meeting rooms', 'Virtual office'] },
  { number: '03', eyebrow: 'Humanitarian foundation', title: 'Kemi Adeleke Streams of Mercy Foundation', description: 'Community welfare, education, healthcare outreach and empowerment delivered through compassionate service.', image: 'https://images.unsplash.com/photo-1469571486292-0ba58a3f068b?auto=format&fit=crop&w=900&q=80', alt: 'Community outreach volunteers', route: 'foundation' as AppRoute, link: 'Discover the foundation', tags: ['Welfare', 'Education', 'Health', 'Empowerment'] },
];

const pillars = [
  { icon: ShieldCheck, title: 'Audit & assurance', description: 'Statutory, forensic and internal audit services.' , route: 'adeleke-co' as AppRoute},
  { icon: Calculator, title: 'Tax & accounting', description: 'Tax compliance, bookkeeping, payroll and reporting.', route: 'adeleke-co' as AppRoute},
  { icon: BriefcaseBusiness, title: 'Business advisory', description: 'Business plans, financial projections and advisory.', route: 'adeleke-co' as AppRoute},
  { icon: GraduationCap, title: 'Professional training', description: 'Accounting software, tax, audit and financial literacy.', route: 'advance-consultancy' as AppRoute},
  { icon: Building2, title: 'Workspace services', description: 'Meeting rooms, training rooms and virtual office support.', route: 'advance-consultancy' as AppRoute},
  { icon: HeartHandshake, title: 'Community impact', description: 'Welfare, scholarships, health outreach and empowerment.', route: 'foundation' as AppRoute},
];

export function HomePage({ onNavigate }: HomePageProps) {
  const [slide, setSlide] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setSlide((current) => (current + 1) % slides.length), 5500);
    return () => window.clearInterval(timer);
  }, []);

  const navigate = (route: AppRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <main className="overflow-hidden bg-white text-slate-900">
      <section className="relative isolate min-h-[500px] overflow-hidden bg-[#092747] text-white sm:min-h-[520px] lg:min-h-[570px]">
        {slides.map((src, index) => <div key={src} className={`absolute inset-0 -z-20 transition-opacity duration-[1400ms] ${slide === index ? 'opacity-100' : 'opacity-0'}`}><img src={src} alt="" className="h-full w-full object-cover object-center" /></div>)}
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#071d38]/95 via-[#0b3158]/85 to-[#123e68]/55" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#071d38]/60 via-transparent to-[#071d38]/20" />
        <div className="mx-auto flex min-h-[500px] max-w-7xl items-center px-5 py-12 sm:min-h-[520px] sm:px-8 lg:min-h-[570px] lg:px-10">
          <div className="max-w-3xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.16em] text-white backdrop-blur sm:text-xs">
              <span className="h-2 w-2 rounded-full bg-[#d83b55]" /> Professional services · Business growth · Community impact
            </div>
            <h1 className="max-w-3xl font-serif text-[2.65rem] font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
              Clarity for business.<br /><span className="text-[#e9f1fb]">Opportunity for people.</span>
            </h1>
            <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-100 sm:text-base sm:leading-8">
              Audit, tax and financial management, professional training, workspace support and humanitarian outreach—brought together across three dedicated organisations.
            </p>
            <div className="mt-7 grid max-w-[540px] grid-cols-2 gap-3">
              <button type="button" onClick={() => navigate('adeleke-co')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#174f88] px-3 py-3 text-center text-xs font-bold text-white shadow-lg transition hover:bg-[#2164a7] sm:px-5 sm:text-sm">
                Explore our services <ArrowRight className="h-4 w-4 shrink-0" />
              </button>
              <button type="button" onClick={() => navigate('foundation')} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/55 bg-white/10 px-3 py-3 text-center text-xs font-semibold text-white backdrop-blur transition hover:bg-white/20 sm:px-5 sm:text-sm">
                Support the foundation <HeartHandshake className="h-4 w-4 shrink-0" />
              </button>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/20 pt-4 text-[11px] font-medium text-slate-200 sm:text-xs">
              <span className="inline-flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-[#ef536b]" /> Clear service pathways</span>
              <span className="inline-flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-[#ef536b]" /> Dedicated organisational portals</span>
              <span className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-[#ef536b]" /> People-centred approach</span>
            </div>
            <div className="mt-4 flex gap-1.5" aria-label="Hero slideshow controls">
              {slides.map((_, index) => <button key={index} type="button" aria-label={`Show background image ${index + 1}`} onClick={() => setSlide(index)} className={`h-1.5 rounded-full transition-all ${slide === index ? 'w-7 bg-white' : 'w-3 bg-white/45 hover:bg-white/75'}`} />)}
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#f5f7fa] py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl gap-6 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="lg:col-span-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b8324b]">What brings us together</p>
            <h2 className="mt-2 font-serif text-3xl leading-tight text-[#102f50] sm:text-4xl">Three organisations.<br />One shared commitment.</h2>
          </div>
          <div className="lg:col-span-8">
            <p className="text-sm leading-7 text-slate-600 sm:text-base">Adeleke Group brings together professional financial services, management development and charitable service. Each organisation has a distinct purpose and a dedicated pathway, making it easy to find the right support.</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {['Professional guidance', 'Learning & opportunity', 'Compassion in action'].map((label, i) => <div key={label} className="border-l-2 border-[#1c5a91] pl-3"><p className="font-serif text-xl text-[#153b60]">0{i + 1}</p><p className="mt-1 text-[11px] font-semibold leading-4 text-slate-700 sm:text-xs">{label}</p></div>)}
            </div>
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-7 flex items-end justify-between gap-4">
            <div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b8324b]">Explore our organisations</p><h2 className="mt-2 font-serif text-3xl text-[#102f50] sm:text-4xl">Find the support you need</h2></div>
            <span className="hidden text-xs font-medium text-slate-400 sm:block">Select an organisation to continue</span>
          </div>
          <div className="-mx-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:mx-0 sm:px-0 lg:grid lg:grid-cols-3 lg:overflow-visible">
            {divisions.map((division) => <article key={division.number} className="w-[84vw] max-w-[360px] shrink-0 snap-start overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg lg:w-auto lg:max-w-none">
              <div className="relative h-32 overflow-hidden sm:h-36"><img src={division.image} alt={division.alt} loading="lazy" className="h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-[#082746]/70 to-transparent" /><span className="absolute bottom-3 left-4 rounded-full bg-white/15 px-3 py-1 text-[9px] font-bold uppercase tracking-wider text-white backdrop-blur">{division.eyebrow}</span><span className="absolute right-3 top-3 rounded-full bg-white px-2.5 py-1.5 text-xs font-bold text-[#153b60]">{division.number}</span></div>
              <div className="p-4 sm:p-5">
                <h3 className="font-serif text-lg leading-snug text-[#102f50] sm:text-xl">{division.title}</h3>
                <p className="mt-2 text-xs leading-6 text-slate-600 sm:text-sm">{division.description}</p>
                <div className="mt-3 flex flex-wrap gap-1.5">{division.tags.map(tag => <span key={tag} className="rounded-full bg-[#eef3f8] px-2.5 py-1 text-[9px] font-semibold text-[#35536f]">{tag}</span>)}</div>
                <button type="button" onClick={() => navigate(division.route)} className="mt-4 flex w-full items-center justify-between border-t border-slate-100 pt-3 text-left text-xs font-bold text-[#174f88] transition hover:text-[#b8324b]">{division.link}<ArrowRight className="h-4 w-4" /></button>
              </div>
            </article>)}
          </div>
          <p className="mt-1 text-center text-[10px] text-slate-400 lg:hidden">Swipe to view all three organisations</p>
        </div>
      </section>

      <section className="bg-[#f5f7fa] py-14 sm:py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-8 max-w-2xl"><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b8324b]">How we can help</p><h2 className="mt-2 font-serif text-3xl text-[#102f50] sm:text-4xl">Practical services. Clear next steps.</h2></div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {pillars.map(({icon: Icon, ...pillar}) => <button key={pillar.title} type="button" onClick={() => navigate(pillar.route)} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-left transition hover:border-[#1c5a91] hover:shadow-md"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf1f8] text-[#174f88]"><Icon className="h-5 w-5" /></span><span><span className="block text-sm font-semibold text-[#102f50]">{pillar.title}</span><span className="mt-1 block text-xs leading-5 text-slate-600">{pillar.description}</span></span><ArrowUpRight className="ml-auto h-4 w-4 shrink-0 text-slate-400" /></button>)}
          </div>
        </div>
      </section>

      <section className="bg-[#0b2c4c] py-14 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:px-8 lg:grid-cols-12 lg:items-center lg:px-10">
          <div className="lg:col-span-7"><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#f0788a]">Streams of Mercy Foundation</p><h2 className="mt-2 font-serif text-3xl leading-tight sm:text-4xl">Compassion that reaches people where it matters.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-200">Demonstrating God's mercy through giving, outreach and empowerment—supporting vulnerable people and strengthening communities.</p><div className="mt-5 grid gap-2 sm:grid-cols-2">{FOUNDATION_NINE_OBJECTIVES.slice(0,4).map(objective => <div key={objective.number} className="flex gap-2 rounded-lg border border-white/15 bg-white/5 p-3"><span className="font-serif text-base text-[#f0788a]">{objective.number}</span><span className="text-xs leading-5 text-slate-100">{objective.title}</span></div>)}</div></div>
          <div className="lg:col-span-5 lg:text-right"><button type="button" onClick={() => navigate('foundation')} className="inline-flex items-center gap-2 rounded-full bg-[#174f88] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2164a7]">Visit the foundation <ArrowRight className="h-4 w-4" /></button></div>
        </div>
      </section>

      <section className="py-14 sm:py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-7 px-5 sm:px-8 lg:grid-cols-2 lg:px-10">
          <div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b8324b]">Advance Management Consultancy Professional</p><h2 className="mt-2 font-serif text-3xl leading-tight text-[#102f50] sm:text-4xl">Build skills. Strengthen organisations.</h2><p className="mt-3 text-sm leading-7 text-slate-600">Professional development in accounting software, tax reform, audit and financial reporting, entrepreneurship and financial literacy.</p></div>
          <div className="grid gap-2 sm:grid-cols-2">{ADVANCE_MC_TRAINING_TRACKS.slice(0,4).map(track => <div key={track.code} className="flex items-center gap-2 rounded-lg border border-slate-200 p-3"><BookOpen className="h-4 w-4 shrink-0 text-[#174f88]" /><span className="text-xs font-medium leading-5 text-slate-700">{track.title}</span></div>)}</div>
          <div className="lg:col-span-2"><button type="button" onClick={() => navigate('advance-consultancy')} className="inline-flex items-center gap-2 rounded-full border border-[#174f88] px-5 py-3 text-sm font-semibold text-[#174f88] transition hover:bg-[#174f88] hover:text-white">Explore training & workspace <ArrowRight className="h-4 w-4" /></button></div>
        </div>
      </section>

      <section className="bg-[#f5f7fa] py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 lg:px-10">
          <div className="mb-7 max-w-2xl"><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#b8324b]">Let's talk</p><h2 className="mt-2 font-serif text-3xl text-[#102f50] sm:text-4xl">How can we help you?</h2><p className="mt-3 text-sm leading-7 text-slate-600">Send an enquiry and select the organisation or service that best matches your needs. Your request will be directed to the appropriate team.</p></div>
          <ServiceEnquiryForm serviceOptions={['Audit and Assurance Services','Tax Consultancy and Compliance','Accounting and Financial Management','Business Advisory and Consultancy','Training and Professional Development','Business Support and Workspace Services','Foundation Partnership / Outreach Inquiry']} />
        </div>
      </section>
      <section className="bg-[#0b2c4c] px-5 py-10 text-center text-white sm:px-8"><h2 className="mx-auto max-w-3xl font-serif text-2xl leading-tight sm:text-3xl">Professional support, practical development and compassionate service.</h2><button type="button" onClick={() => navigate('adeleke-co')} className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#174f88] px-6 py-3 text-sm font-bold text-white transition hover:bg-[#2164a7]">Explore the organisations <ArrowRight className="h-4 w-4" /></button></section>
    </main>
  );
}
