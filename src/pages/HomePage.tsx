import React from 'react';
import { ArrowRight, Building2, HeartHandshake, Briefcase, ShieldCheck, FileCheck2, Landmark } from 'lucide-react';
import { AppRoute } from '../components/Navbar';
import { ServiceEnquiryForm } from '../components/ServiceWorkflowForms';
import { useSiteSettings } from '../context/SiteSettingsContext';
import {
  ADELEKE_CO_SERVICES,
  ADVANCE_MC_TRAINING_TRACKS,
  FOUNDATION_NINE_OBJECTIVES,
  LOGO_ASSET_PATH,
} from '../types/domain';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
}

export function HomePage({ onNavigate }: HomePageProps) {
  const { settings } = useSiteSettings();

  const navigateAndScroll = (route: AppRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* Hero Section */}
      <section className="bg-navy-950 text-white border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-between space-y-8">
              <div className="space-y-6">
                <p className="text-xs font-medium tracking-widest uppercase text-amber-400">
                  Corporate Practice · Executive Consultancy · Humanitarian Foundation
                </p>
                <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold leading-[1.12] tracking-tight text-white max-w-2xl">
                  Financial Governance, Executive Capability, and Compassionate Impact.
                </h1>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                  A unified digital infrastructure uniting{' '}
                  <span className="text-white font-medium">Adeleke Oluwakemi E &amp; Co</span>,{' '}
                  <span className="text-white font-medium">
                    Advance Management Consultancy Professional
                  </span>
                  , and{' '}
                  <span className="text-white font-medium">
                    Kemi Adeleke Streams of Mercy Foundation
                  </span>{' '}
                  with dedicated client portals, strict financial separation, and automated service
                  delivery.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  type="button"
                  onClick={() => navigateAndScroll('adeleke-co')}
                  className="inline-flex items-center gap-2.5 px-6 py-3.5 bg-gold-500 text-navy-950 text-sm font-semibold rounded-lg hover:bg-amber-400 transition-colors cursor-pointer"
                >
                  Book a Consultation
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigateAndScroll('client-portal')}
                  className="inline-flex items-center gap-2 px-6 py-3.5 border border-slate-600 text-white text-sm font-medium rounded-lg hover:border-slate-400 hover:bg-navy-900 transition-colors cursor-pointer"
                >
                  Access Client Portal
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between bg-navy-900 border border-navy-800 rounded-xl p-8 space-y-6">
              <div className="flex items-center gap-4 pb-6 border-b border-navy-800">
                <img
                  src={LOGO_ASSET_PATH}
                  alt="Adeleke Group & Streams of Mercy Official Emblem"
                  referrerPolicy="no-referrer"
                  className="h-16 w-auto bg-white rounded-lg p-1.5 object-contain shrink-0"
                />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-white">
                    Three Distinct Mandates
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">
                    Independent entities · Isolated commercial &amp; charitable ledgers
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => navigateAndScroll('adeleke-co')}
                  className="w-full text-left p-4 rounded-lg bg-navy-950/70 border border-navy-800 hover:border-amber-500/60 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-amber-400">01 · Practice Firm</span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition-colors" />
                  </div>
                  <p className="text-sm font-semibold text-white mt-1">Adeleke Oluwakemi E &amp; Co</p>
                  <p className="text-xs text-slate-400 mt-1">
                    Audit, Assurance, Tax Compliance, Accounting &amp; Business Advisory
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateAndScroll('advance-consultancy')}
                  className="w-full text-left p-4 rounded-lg bg-navy-950/70 border border-navy-800 hover:border-amber-500/60 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-amber-400">
                      02 · Consultancy &amp; Workspace
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition-colors" />
                  </div>
                  <p className="text-sm font-semibold text-white mt-1">
                    Advance Management Consultancy Professional
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Executive Training, Business Support &amp; Workspace Reservations
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => navigateAndScroll('foundation')}
                  className="w-full text-left p-4 rounded-lg bg-navy-950/70 border border-navy-800 hover:border-amber-500/60 transition-colors group cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-amber-400">
                      03 · Humanitarian Non-Profit
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-amber-400 transition-colors" />
                  </div>
                  <p className="text-sm font-semibold text-white mt-1">
                    Kemi Adeleke Streams of Mercy Foundation
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Welfare, Education, Healthcare, Youth &amp; Women Empowerment
                  </p>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Architectural Operational Strip */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="flex items-start gap-3.5">
            <ShieldCheck className="w-5 h-5 text-navy-900 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-navy-900">Strict Ledger Separation</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Foundation donations and charitable disbursements are ring-fenced from commercial
                advisory and consultancy invoices.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <FileCheck2 className="w-5 h-5 text-navy-900 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-navy-900">Secure Client Infrastructure</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Authenticated document submissions, live project milestones, Paystack billing, and
                audit-ready email notifications.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3.5">
            <Landmark className="w-5 h-5 text-navy-900 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-navy-900">Editable Practice Records</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Registration numbers, credentials, and office addresses are centrally maintained in
                Admin Settings without fabricated claims.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Organisation 1: Adeleke Oluwakemi E & Co */}
      <section className="py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-gold-600">
                <Briefcase className="w-4 h-4" />
                <span>Organisation 01 · Chartered Practice</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-navy-900 leading-tight">
                Adeleke Oluwakemi E &amp; Co
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Delivering rigorous statutory assurance, tax regulatory compliance, disciplined
                accounting management, and strategic financial advisory for corporate boards and
                emerging enterprises.
              </p>
              <div className="pt-2 text-xs text-slate-500 space-y-1 border-t border-slate-200">
                <p>{settings.adeleke_co.registrationPlaceholder}</p>
                <p>{settings.adeleke_co.credentialsPlaceholder}</p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigateAndScroll('adeleke-co')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-800 transition-colors cursor-pointer"
                >
                  Explore Practice &amp; Book Consultation
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {ADELEKE_CO_SERVICES.map((svc) => (
                <div
                  key={svc.code}
                  className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 hover:border-navy-800/40 transition-colors"
                >
                  <span className="font-mono text-xs font-semibold text-gold-600">{svc.code}</span>
                  <h3 className="font-serif text-lg font-semibold text-navy-900">{svc.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{svc.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Organisation 2: Advance Management Consultancy Professional */}
      <section className="py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5 lg:order-2 space-y-5">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-gold-600">
                <Building2 className="w-4 h-4" />
                <span>Organisation 02 · Capability &amp; Workspaces</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-navy-900 leading-tight">
                Advance Management Consultancy Professional
              </h2>
              <p className="text-base text-slate-600 leading-relaxed">
                Bridging strategic knowledge and physical readiness through executive training
                cohorts, institutional business support, and fully serviced professional workspaces.
              </p>
              <div className="pt-2 text-xs text-slate-500 space-y-1 border-t border-slate-200">
                <p>{settings.advance_mc.registrationPlaceholder}</p>
                <p>{settings.advance_mc.addressPlaceholder}</p>
              </div>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigateAndScroll('advance-consultancy')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-800 transition-colors cursor-pointer"
                >
                  Register for Training or Reserve Workspace
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-7 lg:order-1 space-y-4">
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="font-serif text-xl font-semibold text-navy-900">
                    Training &amp; Professional Development
                  </h3>
                  <span className="text-xs font-medium text-slate-500">4 Core Tracks</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {ADVANCE_MC_TRAINING_TRACKS.map((track) => (
                    <div key={track.code} className="bg-white border border-slate-200 rounded-lg p-4">
                      <p className="text-xs font-mono text-gold-600">{track.code}</p>
                      <h4 className="text-sm font-semibold text-navy-900 mt-1">{track.title}</h4>
                      <p className="text-xs text-slate-500 mt-1">{track.duration}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-navy-900 text-white rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-serif text-lg font-semibold">
                    Business Support &amp; Workspace Services
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Private Executive Suites · Boardroom &amp; Seminar Hall · Co-Working Desks ·
                    Virtual Office
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateAndScroll('advance-consultancy')}
                  className="px-4 py-2 bg-gold-500 text-navy-950 text-xs font-semibold rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Reserve Space
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Organisation 3: Kemi Adeleke Streams of Mercy Foundation */}
      <section className="py-20 bg-[#FBF9F5] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl space-y-4">
              <div className="flex items-center gap-2.5 text-xs font-semibold text-gold-600">
                <HeartHandshake className="w-4 h-4" />
                <span>Organisation 03 · Humanitarian Non-Profit</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-navy-900 leading-tight">
                Kemi Adeleke Streams of Mercy Foundation
              </h2>
              <p className="text-base text-slate-700 leading-relaxed">
                Dedicated to compassionate community upliftment across nine foundational pillars—from
                welfare relief and free healthcare missions to scholarships, youth skills, women
                enterprise support, mentorship, and faith-based care.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <button
                type="button"
                onClick={() => navigateAndScroll('foundation')}
                className="px-5 py-3 bg-navy-900 text-white text-sm font-semibold rounded-lg hover:bg-navy-800 transition-colors cursor-pointer"
              >
                Explore All 9 Objectives &amp; Donate
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FOUNDATION_NINE_OBJECTIVES.slice(0, 6).map((obj) => (
              <div
                key={obj.number}
                className="bg-white border border-stone-200 rounded-xl p-6 space-y-2.5"
              >
                <span className="font-mono text-xs font-semibold text-gold-600">
                  Objective {obj.number}
                </span>
                <h3 className="font-serif text-lg font-semibold text-navy-900">{obj.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{obj.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Unified Service Enquiry Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-serif text-3xl font-semibold text-navy-900">
              Initiate an Enquiry Across Any Practice
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Submit your inquiry directly to the relevant organisation. Registered clients can track
              all inquiries, upload confidential files, review project milestones, and settle
              invoices inside their secure portal.
            </p>
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-3 text-xs text-slate-600">
              <p className="font-semibold text-navy-900 text-sm">Directory &amp; Governance Notes</p>
              <p>
                <strong className="text-slate-800">Adeleke &amp; Co:</strong>{' '}
                {settings.adeleke_co.emailPlaceholder}
              </p>
              <p>
                <strong className="text-slate-800">Advance Consultancy:</strong>{' '}
                {settings.advance_mc.emailPlaceholder}
              </p>
              <p>
                <strong className="text-slate-800">Streams of Mercy:</strong>{' '}
                {settings.streams_mercy.emailPlaceholder}
              </p>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ServiceEnquiryForm
              serviceOptions={[
                'Audit and Assurance Services',
                'Tax Consultancy and Compliance',
                'Accounting and Financial Management',
                'Business Advisory and Consultancy',
                'Training and Professional Development',
                'Business Support and Workspace Services',
                'Foundation Partnership / Outreach Inquiry',
              ]}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
