import React, { createContext, useContext, useEffect, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { DEFAULT_SITE_SETTINGS, OrgId, SiteSettingsRecord } from '../types/domain';

interface SiteSettingsContextValue {
  settings: Record<OrgId, SiteSettingsRecord>;
  refreshSettings: () => Promise<void>;
}

const SiteSettingsContext = createContext<SiteSettingsContextValue>({
  settings: DEFAULT_SITE_SETTINGS,
  refreshSettings: async () => {},
});

export function SiteSettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Record<OrgId, SiteSettingsRecord>>(DEFAULT_SITE_SETTINGS);

  const refreshSettings = async () => {
    try {
      const q = query(
        collection(db, 'site_settings'),
        where('orgId', 'in', ['adeleke_co', 'advance_mc', 'streams_mercy']),
        limit(10)
      );
      const snap = await getDocs(q);
      if (!snap.empty) {
        const next = { ...DEFAULT_SITE_SETTINGS };
        snap.forEach((d) => {
          const data = d.data() as SiteSettingsRecord;
          if (data.orgId && next[data.orgId]) {
            next[data.orgId] = data;
          }
        });
        setSettings(next);
      }
    } catch {
      // Fall back silently to editable defaults on initial unseeded load
    }
  };

  useEffect(() => {
    refreshSettings();
  }, []);

  return (
    <SiteSettingsContext.Provider value={{ settings, refreshSettings }}>
      {children}
    </SiteSettingsContext.Provider>
  );
}

export function useSiteSettings() {
  return useContext(SiteSettingsContext);
}
