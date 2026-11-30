const PREFIX = 'walk:cache:';

type Entry<T> = { t: number; v: T };

export function cacheGet<T>(key: string, ttl: number): Entry<T> | null {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    if (!raw) return null;
    const e = JSON.parse(raw) as Entry<T>;
    if (Date.now() - e.t > ttl) {
      localStorage.removeItem(PREFIX + key);
      return null;
    }
    return e;
  } catch {
    return null;
  }
}

function prune() {
  const items: { k: string; t: number }[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (!k || !k.startsWith(PREFIX)) continue;
    try {
      items.push({ k, t: (JSON.parse(localStorage.getItem(k) || '{}') as { t?: number }).t ?? 0 });
    } catch {
      items.push({ k, t: 0 });
    }
  }
  items.sort((a, b) => a.t - b.t);
  items.slice(0, Math.max(1, Math.ceil(items.length / 2))).forEach((x) => localStorage.removeItem(x.k));
}

export function cacheSet<T>(key: string, v: T) {
  const raw = JSON.stringify({ t: Date.now(), v });
  try {
    localStorage.setItem(PREFIX + key, raw);
  } catch {
    try {
      prune();
      localStorage.setItem(PREFIX + key, raw);
    } catch {
      /* storage full: skip caching */
    }
  }
}

export function cacheClear() {
  const keys: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith(PREFIX)) keys.push(k);
  }
  keys.forEach((k) => localStorage.removeItem(k));
}

export function loadJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
export function saveJSON(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* ignore */
  }
}
