import React, { useState } from 'react';
import { Building2, GraduationCap, Users, Briefcase } from 'lucide-react';
import { BookingForm, ServiceEnquiryForm } from '../components/ServiceWorkflowForms';
import { useSiteSettings } from '../context/SiteSettingsContext';
import {
  ADVANCE_MC_TRAINING_TRACKS,
  ADVANCE_MC_WORKSPACE_OPTIONS,
} from '../types/domain';

export function AdvanceConsultancyPage() {
  const { settings } = useSiteSettings();
  const [workflowTab, setWorkflowTab] = useState<'training' | 'workspace' | 'enquiry'>('training');

  return (
    <div className="bg-slate-50 text-slate-900">
      {/* Branded Header */}
      <section className="bg-navy-900 text-white border-b border-navy-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-20">
          <div className="max-w-3xl space-y-5">
            <div className="flex items-center gap-2.5 text-xs font-semibold text-amber-400">
              <Building2 className="w-4 h-4" />
              <span>Executive Education · Business Support · Workspace Infrastructure</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold tracking-tight text-white">
              Advance Management Consultancy Professional
            </h1>
            <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
              Developing high-performing corporate teams through practical management training while
              providing executive workspaces, boardrooms, and administrative support services.
            </p>
            <div className="pt-2 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-400">
              <span>{settings.advance_mc.registrationPlaceholder}</span>
              <span aria-hidden="true">·</span>
              <span>{settings.advance_mc.credentialsPlaceholder}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Training & Professional Development */}
      <section className="py-16 lg:py-20 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-gold-600 mb-2">
                <GraduationCap className="w-4 h-4" />
                <span>Pillar 01</span>
              </div>
              <h2 className="font-serif text-3xl font-semibold text-navy-900">
                Training and Professional Development
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                Structured executive cohorts, compliance intensives, and customized organisational
                workshops.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setWorkflowTab('training');
                document.getElementById('advance-booking-hub')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-5 py-2.5 bg-navy-900 text-white text-xs font-semibold rounded-lg hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Register for a Cohort
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {ADVANCE_MC_TRAINING_TRACKS.map((track) => (
              <div
                key={track.code}
                className="bg-white border border-slate-200 rounded-xl p-7 space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-mono font-semibold text-gold-600">{track.code}</span>
                  <span>{track.format}</span>
                </div>
                <h3 className="font-serif text-xl font-semibold text-navy-900">{track.title}</h3>
                <p className="text-xs font-medium text-slate-500">{track.duration}</p>
                <p className="text-sm text-slate-600 leading-relaxed pt-1">{track.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Business Support and Workspace Services */}
      <section className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <div className="flex items-center gap-2 text-xs font-semibold text-gold-600 mb-2">
                <Briefcase className="w-4 h-4" />
                <span>Pillar 02</span>
              </div>
              <h2 className="font-serif text-3xl font-semibold text-navy-900">
                Business Support and Workspace Services
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-2">
                Flexible executive offices, boardrooms, dedicated desks, and virtual administrative
                support designed for productive teams.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setWorkflowTab('workspace');
                document.getElementById('advance-booking-hub')?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-5 py-2.5 bg-gold-500 text-navy-950 text-xs font-semibold rounded-lg hover:bg-amber-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reserve Workspace
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {ADVANCE_MC_WORKSPACE_OPTIONS.map((space) => (
              <div
                key={space.id}
                className="bg-slate-50 border border-slate-200 rounded-xl p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-2 text-xs font-medium text-navy-900">
                    <Users className="w-4 h-4 text-gold-600" />
                    <span>{space.capacity}</span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-navy-900">{space.name}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{space.amenities}</p>
                </div>
                <p className="text-xs font-medium text-slate-500 pt-3 border-t border-slate-200">
                  {space.cadence}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Registration & Reservation Hub */}
      <section id="advance-booking-hub" className="py-16 lg:py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-6">
            <h2 className="font-serif text-3xl font-semibold text-navy-900">
              Training Registration &amp; Workspace Reservations
            </h2>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">
              Submit your cohort enrollment, reserve a boardroom or private office suite, or request
              customised corporate training proposals.
            </p>

            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-200/70 rounded-lg w-fit">
              <button
                type="button"
                onClick={() => setWorkflowTab('training')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  workflowTab === 'training'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Training Registration
              </button>
              <button
                type="button"
                onClick={() => setWorkflowTab('workspace')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  workflowTab === 'workspace'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                Workspace Reservation
              </button>
              <button
                type="button"
                onClick={() => setWorkflowTab('enquiry')}
                className={`px-3.5 py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  workflowTab === 'enquiry'
                    ? 'bg-white text-navy-900 shadow-xs'
                    : 'text-slate-600 hover:text-navy-900'
                }`}
              >
                General Enquiry
              </button>
            </div>

            <div className="p-6 bg-white border border-slate-200 rounded-xl space-y-2 text-xs text-slate-600">
              <p className="font-semibold text-navy-900 text-sm">Consultancy Hub Placeholders</p>
              <p>{settings.advance_mc.addressPlaceholder}</p>
              <p>{settings.advance_mc.emailPlaceholder}</p>
              <p>{settings.advance_mc.phonePlaceholder}</p>
            </div>
          </div>

          <div className="lg:col-span-7">
            {workflowTab === 'training' && (
              <BookingForm
                orgId="advance_mc"
                bookingType="training"
                title="Register for Executive Training"
                subtitle="Reserve individual or team seats for upcoming professional development programs."
                optionsLabel="Training Track"
                options={ADVANCE_MC_TRAINING_TRACKS.map((t) => `${t.code}: ${t.title}`)}
                showSeats
                ctaLabel="Complete Training Registration"
              />
            )}
            {workflowTab === 'workspace' && (
              <BookingForm
                orgId="advance_mc"
                bookingType="workspace"
                title="Reserve a Workspace or Boardroom"
                subtitle="Book private suites, seminar halls, or dedicated workstations."
                optionsLabel="Workspace Option"
                options={ADVANCE_MC_WORKSPACE_OPTIONS.map((w) => `${w.name} (${w.capacity})`)}
                showSeats
                ctaLabel="Request Workspace Reservation"
              />
            )}
            {workflowTab === 'enquiry' && (
              <ServiceEnquiryForm
                defaultOrgId="advance_mc"
                lockOrg
                heading="Advance Management Consultancy Enquiry"
                serviceOptions={[
                  'Custom Corporate Training',
                  'Business Support Retainer',
                  'Long-Term Workspace Lease',
                  'Executive Coaching & Mentoring',
                ]}
              />
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
