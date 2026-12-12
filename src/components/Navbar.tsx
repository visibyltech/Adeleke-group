import React, { useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { LOGO_ASSET_PATH } from '../types/domain';

export type AppRoute =
  | 'home'
  | 'adeleke-co'
  | 'advance-consultancy'
  | 'foundation'
  | 'client-portal'
  | 'admin-portal';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}

export function Navbar({ currentRoute, onNavigate }: NavbarProps) {
  const { firebaseUser, effectiveRole } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems: { route: AppRoute; label: string }[] = [
    { route: 'home', label: 'Home' },
    { route: 'adeleke-co', label: 'Adeleke & Co' },
    { route: 'advance-consultancy', label: 'Consultancy' },
    { route: 'foundation', label: 'Foundation' },
  ];

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isStaff = effectiveRole === 'admin' || effectiveRole === 'staff';
  const primaryActionRoute: AppRoute = isStaff ? 'admin-portal' : 'client-portal';
  const primaryActionLabel = firebaseUser ? (isStaff ? 'Admin dashboard' : 'My account') : 'Client sign in';

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 shadow-sm shadow-slate-900/[0.03] backdrop-blur-xl">
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between gap-5 px-5 sm:px-8 lg:px-10">
        <button type="button" onClick={() => handleNav('home')} className="flex min-w-0 items-center gap-3 text-left">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white shadow-sm ring-1 ring-slate-200">
            <img src={LOGO_ASSET_PATH} alt="Adeleke Group emblem" referrerPolicy="no-referrer" className="h-full w-full object-contain p-1" />
          </span>
          <span className="min-w-0">
            <span className="block font-serif text-lg font-bold leading-tight tracking-tight text-[#102b4a] sm:text-xl">Adeleke Group</span>
            <span className="mt-1 hidden text-[9px] font-semibold uppercase tracking-[0.17em] text-slate-500 sm:block">Professional · Development · Impact</span>
          </span>
        </button>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {navItems.map((item) => {
            const active = currentRoute === item.route;
            return <button key={item.route} type="button" onClick={() => handleNav(item.route)} className={`relative py-2 text-[13px] font-semibold transition-colors ${active ? 'text-[#a7792c]' : 'text-slate-600 hover:text-[#102b4a]'}`}>
              {item.label}
              <span className={`absolute -bottom-[2px] left-0 h-0.5 rounded-full bg-amber-500 transition-all ${active ? 'w-full' : 'w-0'}`} />
            </button>;
          })}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <button type="button" onClick={() => handleNav(primaryActionRoute)} className="inline-flex items-center gap-2 rounded-full bg-[#102b4a] px-5 py-3 text-xs font-bold text-white transition hover:bg-[#173b62]">
            {primaryActionLabel}<ArrowUpRight className="h-4 w-4" />
          </button>
        </div>

        <button type="button" onClick={() => setMobileOpen((open) => !open)} aria-label={mobileOpen ? 'Close menu' : 'Open menu'} aria-expanded={mobileOpen} className="rounded-xl border border-slate-200 p-2.5 text-[#102b4a] transition hover:bg-slate-50 lg:hidden">
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && <div className="border-t border-slate-100 bg-white px-5 pb-5 pt-3 shadow-lg lg:hidden">
        <nav aria-label="Mobile navigation" className="mx-auto flex max-w-7xl flex-col gap-1">
          {navItems.map((item) => <button key={item.route} type="button" onClick={() => handleNav(item.route)} className={`rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${currentRoute === item.route ? 'bg-[#f6f2e9] text-[#8d6727]' : 'text-slate-700 hover:bg-slate-50'}`}>{item.label}</button>)}
          <button type="button" onClick={() => handleNav(primaryActionRoute)} className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-[#102b4a] px-4 py-3.5 text-sm font-bold text-white">
            {primaryActionLabel}<ArrowUpRight className="h-4 w-4" />
          </button>
        </nav>
      </div>}
    </header>
  );
}
