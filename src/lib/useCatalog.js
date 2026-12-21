import { useCallback, useEffect, useRef, useState } from 'react';
import {
  INITIAL_PRODUCTS,
  INITIAL_ADDONS,
  INITIAL_CATEGORIES,
  INITIAL_SETTINGS,
  STORAGE_KEYS,
  loadFromStorage,
  saveToStorage,
} from '../data/initialData';
import { supabase, fetchCatalog, saveCatalog } from './supabase';

const KEYS = {
  products: STORAGE_KEYS.PRODUCTS,
  addons: STORAGE_KEYS.ADDONS,
  categories: STORAGE_KEYS.CATEGORIES,
  settings: STORAGE_KEYS.SETTINGS,
};

export const DEFAULT_CATALOG = {
  products: INITIAL_PRODUCTS,
  addons: INITIAL_ADDONS,
  categories: INITIAL_CATEGORIES,
  settings: INITIAL_SETTINGS,
};

function loadLocal() {
  const out = {};
  for (const [name, key] of Object.entries(KEYS)) {
    out[name] = loadFromStorage(key, DEFAULT_CATALOG[name]);
  }
  if (out.settings.whatsapp === '5596999999999') {
    out.settings = { ...out.settings, whatsapp: INITIAL_SETTINGS.whatsapp };
  }
  return out;
}

// O PIN só existe no modo local; nunca vai para o banco, que é de leitura pública.
function forRemote({ settings, ...rest }) {
  const { pin, ...publicSettings } = settings;
  return { ...rest, settings: publicSettings };
}

export function useCatalog() {
  const [catalog, setCatalog] = useState(() => (supabase ? DEFAULT_CATALOG : loadLocal()));
  const [status, setStatus] = useState(supabase ? 'loading' : 'ready');
  const [saveState, setSaveState] = useState('');
  const latest = useRef(catalog);
  const queue = useRef(Promise.resolve());

  const reload = useCallback(async () => {
    if (!supabase) return;
    setStatus('loading');
    try {
      const remote = await fetchCatalog();
      const next = remote
        ? { ...DEFAULT_CATALOG, ...remote, settings: { ...INITIAL_SETTINGS, ...remote.settings } }
        : DEFAULT_CATALOG;
      latest.current = next;
      setCatalog(next);
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  const update = useCallback((name, value) => {
    const current = latest.current;
    const nextValue = typeof value === 'function' ? value(current[name]) : value;
    const next = { ...current, [name]: nextValue };
    latest.current = next;
    setCatalog(next);

    if (!supabase) {
      saveToStorage(KEYS[name], nextValue);
      return;
    }
    setSaveState('saving');
    // Fila: garante que as gravações chegam na ordem em que foram feitas.
    queue.current = queue.current
      .then(() => saveCatalog(forRemote(latest.current)))
      .then(() => setSaveState('saved'))
      .catch(() => setSaveState('error'));
  }, []);

  return { catalog, status, saveState, update, reload };
}
