export const SPEED = 80; // m/min
export const DETOUR = 1.3;
export const MAXR = 2500; // 2400m ring + margin for origin snapping
export const DEFAULT_ORIGIN = { lat: 34.6588, lng: 135.5276, name: 'Momodani (桃谷駅)' };
export const CACHE_TTL_MS = 30 * 24 * 3600 * 1000; // 30 days

export type CatKey = 'convenience' | 'station' | 'supermarket' | 'shopping' | 'food' | 'pharmacy' | 'atm';

export const CATS: Record<CatKey, { icon: string; color: string; q: string }> = {
  convenience: { icon: '🏪', color: '#16a34a', q: 'nwr["shop"="convenience"]' },
  station: { icon: '🚉', color: '#2563eb', q: 'nwr["railway"="station"];nwr["railway"="halt"];nwr["station"="subway"]' },
  supermarket: { icon: '🛒', color: '#ea580c', q: 'nwr["shop"="supermarket"];nwr["shop"="department_store"]' },
  shopping: { icon: '🛍️', color: '#9333ea', q: 'nwr["shop"="mall"];nwr["amenity"="marketplace"];nwr["shop"="clothes"]' },
  food: { icon: '🍜', color: '#dc2626', q: 'nwr["amenity"="restaurant"];nwr["amenity"="fast_food"];nwr["amenity"="cafe"]' },
  pharmacy: { icon: '💊', color: '#0d9488', q: 'nwr["amenity"="pharmacy"];nwr["shop"="chemist"]' },
  atm: { icon: '💴', color: '#4b5563', q: 'nwr["amenity"="atm"]' },
};

export type Place = {
  id: string;
  k: CatKey;
  lat: number;
  lng: number;
  names: { ko?: string; en?: string; ja?: string; def?: string };
  brand?: string;
};
