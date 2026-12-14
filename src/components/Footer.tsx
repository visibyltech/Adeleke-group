import React from 'react';
import { ArrowUpRight, HeartHandshake } from 'lucide-react';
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
    <footer className="bg-[#06172c] text-slate-300">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10">
        <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <button type="button" onClick={() => handleNav('home')} className="flex items-center gap-3 text-left">
              <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-white p-1">
                <img src={LOGO_ASSET_PATH} alt="Adeleke Group emblem" referrerPolicy="no-referrer" className="h-full w-full object-contain" />
              </span>
              <span className="font-serif text-xl font-semibold text-white">Adeleke Group</span>
            </button>
            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-400">Professional financial services, management development and humanitarian initiatives—presented through three distinct organisations.</p>
            <p className="mt-4 text-xs leading-6 text-slate-500">{settings.adeleke_co.addressPlaceholder}</p>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-300">Professional services</p>
            <h3 className="mt-4 font-serif text-lg text-white">Adeleke Oluwakemi E &amp; Co</h3>
            <p className="mt-2 text-xs leading-6 text-slate-400">Audit, assurance, tax compliance, accounting and business advisory.</p>
            <p className="mt-3 text-xs text-slate-500">{settings.adeleke_co.emailPlaceholder}</p>
            <button type="button" onClick={() => handleNav('adeleke-co')} className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-rose-300 transition hover:text-rose-300">Explore services <ArrowUpRight className="h-3.5 w-3.5" /></button>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-300">Learning & support</p>
            <h3 className="mt-4 font-serif text-lg text-white">Advance Management Consultancy Professional</h3>
            <p className="mt-2 text-xs leading-6 text-slate-400">Professional training, business support and workspace services.</p>
            <p className="mt-3 text-xs text-slate-500">{settings.advance_mc.emailPlaceholder}</p>
            <button type="button" onClick={() => handleNav('advance-consultancy')} className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-rose-300 transition hover:text-rose-300">Explore programmes <ArrowUpRight className="h-3.5 w-3.5" /></button>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-rose-300">Community impact</p>
            <h3 className="mt-4 font-serif text-lg text-white">Streams of Mercy Foundation</h3>
            <p className="mt-2 text-xs leading-6 text-slate-400">Welfare, education, healthcare outreach, empowerment and compassionate support.</p>
            <p className="mt-3 text-xs text-slate-500">{settings.streams_mercy.emailPlaceholder}</p>
            <button type="button" onClick={() => handleNav('foundation')} className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-rose-300 transition hover:text-rose-300">Donate or volunteer <HeartHandshake className="h-3.5 w-3.5" /></button>
          </div>
        </div>

        <div className="flex flex-col gap-5 pt-7 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Adeleke Group and its affiliated organisations. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-5">
            <button type="button" onClick={() => handleNav('client-portal')} className="transition hover:text-white">Client portal</button>
            <button type="button" onClick={() => handleNav('admin-portal')} className="transition hover:text-white">Staff &amp; admin</button>
          </div>
        </div>
      </div>
    
      <div className="mt-6 border-t border-white/10 pt-4 text-center text-[11px] text-slate-500">
        Proudly developed by <a href="https://visibyltechnologies.biz" target="_blank" rel="noopener noreferrer" className="font-semibold text-slate-400 transition-colors hover:text-white">Visibyl Technologies</a>
      </div>
</footer>
  );
}
