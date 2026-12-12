/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AuthProvider } from './context/AuthContext';
import { SiteSettingsProvider } from './context/SiteSettingsContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppRoute, Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { AdelekeCoPage } from './pages/AdelekeCoPage';
import { AdvanceConsultancyPage } from './pages/AdvanceConsultancyPage';
import { FoundationPage } from './pages/FoundationPage';
import { ClientDashboardPage } from './pages/ClientDashboardPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';

const VALID_ROUTES: AppRoute[] = [
  'home',
  'adeleke-co',
  'advance-consultancy',
  'foundation',
  'client-portal',
  'admin-portal',
];

function getInitialRoute(): AppRoute {
  const hash = window.location.hash.replace('#', '') as AppRoute;
  return VALID_ROUTES.includes(hash) ? hash : 'home';
}

export default function App() {
  const [route, setRoute] = useState<AppRoute>(getInitialRoute);

  const navigate = (next: AppRoute) => {
    setRoute(next);
    if (next !== route) window.history.pushState({ route: next }, '', `#${next}`);
  };

  useEffect(() => {
    const onHashChange = () => setRoute(getInitialRoute());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  return (
    <ErrorBoundary>
      <AuthProvider>
        <SiteSettingsProvider>
          <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
            <Navbar currentRoute={route} onNavigate={navigate} />
            <div className="flex-1">
              {route === 'home' && <HomePage onNavigate={navigate} />}
              {route === 'adeleke-co' && <AdelekeCoPage onNavigate={navigate} />}
              {route === 'advance-consultancy' && <AdvanceConsultancyPage />}
              {route === 'foundation' && <FoundationPage />}
              {route === 'client-portal' && <ClientDashboardPage onNavigate={navigate} />}
              {route === 'admin-portal' && <AdminDashboardPage onNavigate={navigate} />}
            </div>
            <Footer onNavigate={navigate} />
          </div>
        </SiteSettingsProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
