import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

// Настройки и предпочитания — пазят се само на телефона.
export type Prefs = { favorites: string[]; haptics: boolean; onboarded: boolean };
const KEY = 'prefs';
const DEFAULT: Prefs = { favorites: [], haptics: true, onboarded: false };
let cache: Prefs | null = null;
let loading: Promise<Prefs> | null = null;
const listeners = new Set<(p: Prefs) => void>();

export function loadPrefs(): Promise<Prefs> {
  if (cache) return Promise.resolve(cache);
  if (!loading) loading = AsyncStorage.getItem(KEY).then((s) => (cache = { ...DEFAULT, ...(s ? JSON.parse(s) : {}) })).catch(() => (cache = { ...DEFAULT }));
  return loading;
}
export async function setPrefs(patch: Partial<Prefs>) {
  const next = { ...(await loadPrefs()), ...patch };
  cache = next;
  listeners.forEach((f) => f(next));
  AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(() => {});
}
export const getPrefsSync = () => cache ?? DEFAULT;
export function usePrefs(): [Prefs, boolean] {
  const [p, setP] = useState<Prefs | null>(cache);
  useEffect(() => { loadPrefs().then(setP); listeners.add(setP); return () => { listeners.delete(setP); }; }, []);
  return [p ?? DEFAULT, !!p];
}
export async function toggleFavorite(specId: string) {
  const p = await loadPrefs();
  const fav = p.favorites.includes(specId) ? p.favorites.filter((x) => x !== specId) : [specId, ...p.favorites].slice(0, 12);
  await setPrefs({ favorites: fav });
}
