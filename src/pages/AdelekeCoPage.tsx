import React, { useState } from 'react';
import { Check, Briefcase, CalendarCheck2, FileText } from 'lucide-react';
import { BookingForm, ServiceEnquiryForm } from '../components/ServiceWorkflowForms';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { ADELEKE_CO_SERVICES } from '../types/domain';
import { AppRoute } from '../components/Navbar';

interface AdelekeCoPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function AdelekeCoPage({ onNavigate }: AdelekeCoPageProps) {
  const { settings } = useSiteSettings();
  const [activeForm, setActiveForm] = useState<'consultation' | 'enquiry'>('consultation');

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* Branded Practice Header */}
      <section className="relative isolate overflow-hidden bg-[#071a31] text-white">
        <div className="absolute inset-0 -z-20"><img src="https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=2000&q=85" alt="" className="h-full w-full object-cover opacity-25" /></div>
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06172c] via-[#09213c]/95 to-[#09213c]/55" />
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-20 sm:px-8 lg:grid-cols-12 lg:px-10 lg:py-24">
          <div className="space-y-6 lg:col-span-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-amber-300"><Briefcase className="h-4 w-4" /> Audit · Tax · Accounting · Advisory</div>
            <h1 className="max-w-3xl font-serif text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">Adeleke Oluwakemi E &amp; Co</h1>
            <p className="max-w-2xl text-base leading-8 text-slate-200 sm:text-lg">Independent assurance, tax compliance, accounting and business advisory—helping organisations make informed decisions and manage their responsibilities with confidence.</p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button type="button" onClick={() => document.getElementById('practice-enquiry')?.scrollIntoView({ behavior: 'smooth' })} className="rounded-full bg-amber-400 px-6 py-3.5 text-sm font-bold text-[#071a31] transition hover:bg-amber-300">Book a consultation <CalendarCheck2 className="ml-2 inline h-4 w-4" /></button>
              <button type="button" onClick={() => onNavigate('client-portal')} className="rounded-full border border-white/35 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-white/10">Client document portal</button>
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 pt-5 text-xs text-slate-300"><span>{settings.adeleke_co.registrationPlaceholder}</span><span>{settings.adeleke_co.credentialsPlaceholder}</span></div>
          </div>
          <div className="lg:col-span-4"><div className="rounded-3xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-amber-300">How we support organisations</p>
            <div className="mt-5 space-y-4">{['Understand your financial position','Meet tax and reporting responsibilities','Strengthen internal processes and controls','Plan your next stage of business'].map((item,index)=><div key={item} className="flex items-start gap-3"><span className="font-serif text-xl text-amber-300">0{index+1}</span><p className="pt-1 text-sm leading-6 text-slate-100">{item}</p></div>)}</div>
          </div></div>
        </div>
      </section>

            {/* Four Core Service Pillars */}
      <section className="py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-semibold text-navy-900">
              Practice Areas &amp; Mandates
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-2">
              Every engagement follows structured engagement letters, secure client document exchange,
              and transparent milestone tracking.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ADELEKE_CO_SERVICES.map((svc) => (
              <article
                key={svc.code}
                className="bg-white border border-slate-200 rounded-xl p-8 space-y-5"
              >
                <div className="flex items-baseline justify-between border-b border-slate-100 pb-4">
                  <h3 className="font-serif text-2xl font-semibold text-navy-900">{svc.title}</h3>
                  <span className="font-mono text-sm font-semibold text-gold-600">{svc.code}</span>
                </div>
                <p className="text-sm text-slate-600 leading-relaxed">{svc.summary}</p>
                <ul className="space-y-2.5 pt-2">
                  {svc.deliverables.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                      <Check className="w-4 h-4 text-navy-900 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Consultation & Service Enquiry Workflow */}
      <section id="practice-enquiry" className="py-16 lg:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-serif text-3xl font-semibold text-navy-900">
              Schedule a Partner Consultation or Send an Enquiry
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Select whether you would like to reserve a scheduled advisory session or initiate a
              written scope request. Existing clients can also submit supporting records directly via
              the Client Portal.
            </p>

            <div className="flex items-center gap-2 p-1 bg-slate-100 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setActiveForm('consultation')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeForm === 'consultation'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <CalendarCheck2 className="w-4 h-4" />
                Book Consultation
              </button>
              <button
                type="button"
                onClick={() => setActiveForm('enquiry')}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  activeForm === 'enquiry'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                <FileText className="w-4 h-4" />
                Service Enquiry
              </button>
            </div>

            <div className="p-6 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs text-slate-600">
              <p className="font-semibold text-navy-900 text-sm">Practice Contact Placeholders</p>
              <p>{settings.adeleke_co.addressPlaceholder}</p>
              <p>{settings.adeleke_co.emailPlaceholder}</p>
              <p>{settings.adeleke_co.phonePlaceholder}</p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate('client-portal')}
                  className="text-xs font-semibold text-navy-900 underline underline-offset-4 hover:text-gold-600 cursor-pointer"
                >
                  Open Secure Client Document Vault →
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            {activeForm === 'consultation' ? (
              <BookingForm
                orgId="adeleke_co"
                bookingType="consultation"
                title="Book a Practice Consultation"
                subtitle="Reserve a confidential advisory slot with Adeleke Oluwakemi E & Co."
                optionsLabel="Practice Area"
                options={ADELEKE_CO_SERVICES.map((s) => s.title)}
                ctaLabel="Request Consultation Slot"
              />
            ) : (
              <ServiceEnquiryForm
                defaultOrgId="adeleke_co"
                lockOrg
                heading="Adeleke Oluwakemi E & Co Enquiry"
                serviceOptions={ADELEKE_CO_SERVICES.map((s) => s.title)}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
