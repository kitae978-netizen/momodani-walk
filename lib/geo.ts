import { CATS, CatKey, MAXR, Place, SPEED, DETOUR } from './config';

export type LatLng = [number, number];

export function hav(a: LatLng, b: LatLng): number {
  const R = 6371000, r = Math.PI / 180;
  const dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r;
  const x = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}
export const estMin = (d: number) => Math.round((d * DETOUR) / SPEED);

// Snap origin to a ~100 m grid so nearby origins share the same saved data.
export const snap = (v: number) => Math.round(v * 1000) / 1000;
export const cellKey = (k: CatKey, lat: number, lng: number) => `${k}:${snap(lat).toFixed(3)},${snap(lng).toFixed(3)}:${MAXR}`;

const OVERPASS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];

type OverpassEl = {
  type: string; id: number; lat?: number; lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
};

export async function fetchPlaces(k: CatKey, lat: number, lng: number): Promise<Place[] | null> {
  const clat = snap(lat), clng = snap(lng);
  const parts = CATS[k].q.split(';').filter(Boolean).map((p) => `${p}(around:${MAXR},${clat},${clng});`).join('');
  const q = `[out:json][timeout:25];(${parts});out center tags 800;`;
  for (const url of OVERPASS) {
    try {
      const r = await fetch(url, {
        method: 'POST',
        body: 'data=' + encodeURIComponent(q),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        signal: AbortSignal.timeout(20000),
      });
      if (!r.ok) throw new Error(String(r.status));
      const j = (await r.json()) as { elements: OverpassEl[] };
      const seen = new Set<string>();
      const out: Place[] = [];
      for (const e of j.elements) {
        const la = e.lat ?? e.center?.lat, lo = e.lon ?? e.center?.lon;
        if (la == null || lo == null) continue;
        const t = e.tags || {};
        const key = (t.name || t['name:en'] || t.operator || '') + la.toFixed(4) + lo.toFixed(4);
        if (seen.has(key)) continue;
        seen.add(key);
        out.push({
          id: e.type + e.id, k, lat: la, lng: lo,
          names: { ko: t['name:ko'], en: t['name:en'], ja: t['name:ja'], def: t.name },
          brand: t.brand || t.operator,
        });
      }
      return out;
    } catch (err) {
      console.warn(url, err);
    }
  }
  return null;
}

export type RouteResult = { dist: number; line: LatLng[]; src: 'osm' | 'ors' | 'est'; est?: boolean };

export async function fetchRoute(a: LatLng, b: LatLng): Promise<RouteResult> {
  const key = localStorage.getItem('orsKey');
  if (key) {
    try {
      const r = await fetch('https://api.openrouteservice.org/v2/directions/foot-walking/geojson', {
        method: 'POST',
        headers: { Authorization: key, 'Content-Type': 'application/json' },
        body: JSON.stringify({ coordinates: [[a[1], a[0]], [b[1], b[0]]] }),
        signal: AbortSignal.timeout(15000),
      });
      if (r.ok) {
        const j = await r.json();
        const f = j.features[0];
        return { dist: f.properties.summary.distance, line: f.geometry.coordinates.map((c: number[]) => [c[1], c[0]] as LatLng), src: 'ors' };
      }
    } catch { /* fall through */ }
  }
  try {
    const r = await fetch(`https://routing.openstreetmap.de/routed-foot/route/v1/foot/${a[1]},${a[0]};${b[1]},${b[0]}?overview=full&geometries=geojson`, { signal: AbortSignal.timeout(15000) });
    if (r.ok) {
      const j = await r.json();
      const x = j.routes?.[0];
      if (x) return { dist: x.distance, line: x.geometry.coordinates.map((c: number[]) => [c[1], c[0]] as LatLng), src: 'osm' };
    }
  } catch { /* fall through */ }
  return { dist: hav(a, b) * DETOUR, line: [a, b], src: 'est', est: true };
}
