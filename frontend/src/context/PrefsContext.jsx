import { createContext, useContext, useEffect, useState } from 'react';

const KEY = 'lifenest:prefs';
const DEFAULTS = { density: 'comfortable', effects: 'full' };
const PrefsCtx = createContext(null);
export const usePrefs = () => useContext(PrefsCtx);

const load = () => {
  try {
    return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
  } catch {
    return DEFAULTS;
  }
};

export function PrefsProvider({ children }) {
  const [prefs, setPrefs] = useState(load);
  useEffect(() => {
    document.documentElement.dataset.density = prefs.density;
    try {
      localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
      /* storage may be blocked - the preference then lasts until refresh */
    }
  }, [prefs]);
  const setPref = (key, value) => setPrefs((p) => ({ ...p, [key]: value }));
  return <PrefsCtx.Provider value={{ prefs, setPref }}>{children}</PrefsCtx.Provider>;
}
