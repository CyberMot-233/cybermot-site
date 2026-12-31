'use client';

import { createContext, useContext, useEffect, useState, useSyncExternalStore, type ReactNode } from 'react';

type Scene = 0 | 1;
type BackgroundMode = 'effects' | 'video';
type Preferences = {
  scene: Scene;
  setScene: (n: Scene) => void;
  motion: boolean;
  setMotion: (v: boolean) => void;
  limited: boolean;
  backgroundMode: BackgroundMode;
  setBackgroundMode: (v: BackgroundMode) => void;
  ready: boolean;
};

const Context = createContext<Preferences | null>(null);
const reduced = '(prefers-reduced-motion: reduce)';
const connection = () => (navigator as Navigator & { connection?: EventTarget & { saveData?: boolean } }).connection;

function read(key: string) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function subscribe(sync: () => void) {
  const media = matchMedia(reduced);
  const network = connection();
  media.addEventListener('change', sync);
  network?.addEventListener('change', sync);
  window.addEventListener('storage', sync);
  return () => {
    media.removeEventListener('change', sync);
    network?.removeEventListener('change', sync);
    window.removeEventListener('storage', sync);
  };
}

function usePreference(key: string) {
  const stored = useSyncExternalStore(subscribe, () => read(key), () => null);
  const [temporary, setTemporary] = useState<string | null>(null);
  function save(value: string) {
    try {
      localStorage.setItem(key, value);
      window.dispatchEvent(new StorageEvent('storage', { key, newValue: value }));
    } catch {
      // Private browsing may block storage. Keep controls usable for this visit.
      setTemporary(value);
    }
  }
  return [temporary ?? stored, save] as const;
}

export function SitePreferencesProvider({ children }: { children: ReactNode }) {
  const [scene, saveScene] = usePreference('cybermot-scene');
  const [enabled, saveMotion] = usePreference('cybermot-motion');
  const [background, saveBackground] = usePreference('cybermot-background-mode');
  const systemLimit = useSyncExternalStore(subscribe,
    () => matchMedia(reduced).matches || Boolean(connection()?.saveData), () => null);
  const ready = systemLimit !== null;
  const motion = ready && !systemLimit && enabled !== 'off';
  useEffect(() => {
    document.documentElement.classList.toggle('motion-off', !motion);
    return () => document.documentElement.classList.remove('motion-off');
  }, [motion]);
  return (
    <Context.Provider value={{
      scene: scene === '1' ? 1 : 0,
      setScene: value => saveScene(String(value)),
      motion,
      setMotion: value => saveMotion(value ? 'on' : 'off'),
      limited: Boolean(systemLimit),
      backgroundMode: background === 'video' ? 'video' : 'effects',
      setBackgroundMode: saveBackground,
      ready,
    }}>
      {children}
    </Context.Provider>
  );
}

export function useSitePreferences() {
  const preferences = useContext(Context);
  if (!preferences) throw new Error('Missing SitePreferencesProvider');
  return preferences;
}
