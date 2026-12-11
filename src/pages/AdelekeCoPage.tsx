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
      <section className="bg-navy-950 text-white border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-3xl space-y-5">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-amber-400">
              <Briefcase className="w-4 h-4" />
              <span>Chartered Accounting, Audit, Tax &amp; Business Advisory</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-white">
              Adeleke Oluwakemi E &amp; Co
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              Independent assurance, statutory tax governance, structured accounting systems, and
              board-level commercial advisory built on integrity and clarity.
            </p>
            <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
              <span>{settings.adeleke_co.registrationPlaceholder}</span>
              <span aria-hidden="true">·</span>
              <span>{settings.adeleke_co.credentialsPlaceholder}</span>
            </div>
          </div>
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
      <section className="py-16 lg:py-20 bg-white">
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
