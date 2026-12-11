import React from 'react';
import { AppRoute } from './Navbar';
import { useSiteSettings } from '../context/SiteSettingsContext';
import { LOGO_ASSET_PATH } from '../types/domain';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { settings } = useSiteSettings();

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-navy-950 text-slate-300 border-t border-navy-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-navy-800">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src={LOGO_ASSET_PATH}
                alt="Adeleke Group Crest"
                referrerPolicy="no-referrer"
                className="h-10 w-auto bg-white rounded-md p-1 object-contain"
              />
              <span className="font-serif text-lg font-semibold text-white">Adeleke Group</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              Unified corporate governance, executive consultancy, workspace infrastructure, and
              humanitarian community outreach.
            </p>
            <p className="text-xs text-slate-400">
              {settings.adeleke_co.addressPlaceholder}
            </p>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">Adeleke Oluwakemi E &amp; Co</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {settings.adeleke_co.registrationPlaceholder}
            </p>
            <p className="text-xs text-slate-400">{settings.adeleke_co.emailPlaceholder}</p>
            <p className="text-xs text-slate-400">{settings.adeleke_co.phonePlaceholder}</p>
            <button
              type="button"
              onClick={() => handleNav('adeleke-co')}
              className="text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
            >
              Audit, Tax &amp; Advisory Services →
            </button>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">
              Advance Management Consultancy
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {settings.advance_mc.registrationPlaceholder}
            </p>
            <p className="text-xs text-slate-400">{settings.advance_mc.emailPlaceholder}</p>
            <p className="text-xs text-slate-400">{settings.advance_mc.phonePlaceholder}</p>
            <button
              type="button"
              onClick={() => handleNav('advance-consultancy')}
              className="text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
            >
              Training &amp; Workspaces →
            </button>
          </div>

          <div className="space-y-3">
            <h3 className="text-sm font-semibold text-white">
              Kemi Adeleke Streams of Mercy Foundation
            </h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              {settings.streams_mercy.registrationPlaceholder}
            </p>
            <p className="text-xs text-slate-400">{settings.streams_mercy.emailPlaceholder}</p>
            <p className="text-xs text-slate-400">{settings.streams_mercy.phonePlaceholder}</p>
            <button
              type="button"
              onClick={() => handleNav('foundation')}
              className="text-xs font-medium text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
            >
              Donate &amp; Volunteer →
            </button>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} Adeleke Oluwakemi E &amp; Co · Advance Management Consultancy
            Professional · Kemi Adeleke Streams of Mercy Foundation
          </p>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => handleNav('client-portal')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Client Portal
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => handleNav('admin-portal')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Staff &amp; Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
