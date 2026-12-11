import React, { useState } from 'react';
import { Menu, X } from 'lucide-react';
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
    { route: 'home', label: 'Overview' },
    { route: 'adeleke-co', label: 'Adeleke & Co' },
    { route: 'advance-consultancy', label: 'Advance Consultancy' },
    { route: 'foundation', label: 'Foundation' },
    ...(effectiveRole === 'admin' || effectiveRole === 'staff'
      ? [{ route: 'admin-portal' as AppRoute, label: 'Admin Suite' }]
      : [{ route: 'client-portal' as AppRoute, label: 'Client Portal' }]),
  ];

  const handleNav = (route: AppRoute) => {
    onNavigate(route);
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const primaryActionRoute: AppRoute =
    effectiveRole === 'admin' || effectiveRole === 'staff'
      ? currentRoute === 'admin-portal'
        ? 'client-portal'
        : 'admin-portal'
      : 'client-portal';

  const primaryActionLabel = firebaseUser
    ? effectiveRole === 'admin' || effectiveRole === 'staff'
      ? currentRoute === 'admin-portal'
        ? 'Client View'
        : 'Management Console'
      : 'My Dashboard'
    : 'Client Sign In';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-900 rounded"
        >
          <img
            src={LOGO_ASSET_PATH}
            alt="Adeleke Group and Streams of Mercy Emblem"
            referrerPolicy="no-referrer"
            className="h-9 w-auto object-contain shrink-0"
          />
          <span className="font-serif text-lg font-semibold tracking-tight text-navy-900 whitespace-nowrap shrink-0">
            Adeleke Group
          </span>
        </button>

        {/* Zone 2: 5 concise single-line text links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          {navItems.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleNav(item.route)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  active
                    ? 'text-navy-900 border-gold-500 font-semibold'
                    : 'text-slate-600 border-transparent hover:text-navy-900 hover:border-slate-300'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav(primaryActionRoute)}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-500"
          >
            {primaryActionLabel}
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2.5 text-slate-700 hover:text-navy-900 rounded-lg border border-slate-200 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.route}
              type="button"
              onClick={() => handleNav(item.route)}
              className={`w-full text-left px-3 py-3 text-sm font-medium rounded-lg transition-colors cursor-pointer ${
                currentRoute === item.route
                  ? 'bg-slate-100 text-navy-900 font-semibold'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => handleNav(primaryActionRoute)}
              className="w-full px-4 py-3 text-sm font-semibold text-white bg-navy-900 rounded-lg hover:bg-navy-800 transition-colors cursor-pointer"
            >
              {primaryActionLabel}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
