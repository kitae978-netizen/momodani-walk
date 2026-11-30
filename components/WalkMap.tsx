'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type * as LType from 'leaflet';
import { CACHE_TTL_MS, CATS, CatKey, DEFAULT_ORIGIN, DETOUR, Place, SPEED } from '../lib/config';
import { LANGS, Lang, detectLang, tr } from '../lib/i18n';
import { cacheClear, cacheGet, cacheSet, loadJSON, saveJSON } from '../lib/storage';
import { LatLng, cellKey, estMin, fetchPlaces, fetchRoute, hav } from '../lib/geo';

type Leaflet = typeof LType;
type Origin = { lat: number; lng: number };
type Settings = { lang: Lang; origin: Origin; cats: CatKey[]; maxMin: number };
type Row = Place & { d: number; m: number };
type Info = { name: string; text: string; warn?: string } | { loading: true } | null;

const TILES: [string, LType.TileLayerOptions][] = [
  ['https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'origin', attribution: '&copy; OpenStreetMap contributors' }],
  ['https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '&copy; 国土地理院' }],
];

export default function WalkMap() {
  const [lang, setLang] = useState<Lang>('ko');
  const [origin, setOrigin] = useState<Origin>({ lat: DEFAULT_ORIGIN.lat, lng: DEFAULT_ORIGIN.lng });
  const [cats, setCats] = useState<CatKey[]>([]);
  const [maxMin, setMaxMin] = useState(30);
  const [hydrated, setHydrated] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);
  const [pickMode, setPickMode] = useState(false);
  const [store, setStore] = useState<Record<string, Place[]>>({});
  const [status, setStatus] = useState('');
  const [selId, setSelId] = useState<string | null>(null);
  const [info, setInfo] = useState<Info>(null);
  const [orsKey, setOrsKey] = useState('');

  const L = useRef<Leaflet | null>(null);
  const map = useRef<LType.Map | null>(null);
  const layers = useRef<{ ring: LType.LayerGroup; pins: LType.LayerGroup; route: LType.LayerGroup; start: LType.Marker | null } | undefined>(undefined);
  const pickRef = useRef(false);
  const langRef = useRef<Lang>('ko');
  pickRef.current = pickMode;
  langRef.current = lang;
  const t = useCallback((k: string, v?: Record<string, string | number>) => tr('ko', k, v), []);

  // 1) restore saved settings
  useEffect(() => {
    const s = loadJSON<Partial<Settings>>('walk:settings', {});
    setLang(s.lang ?? 'ko');
    if (s.origin) setOrigin(s.origin);
    if (s.cats) setCats(s.cats.filter((c) => c in CATS));
    if (s.maxMin) setMaxMin(s.maxMin);
    setOrsKey(localStorage.getItem('orsKey') ?? '');
    setHydrated(true);
  }, []);
  useEffect(() => {
    if (hydrated) saveJSON('walk:settings', { lang, origin, cats, maxMin } satisfies Settings);
  }, [hydrated, lang, origin, cats, maxMin]);
  useEffect(() => { document.documentElement.lang = lang; }, [lang]);

  // 2) create map once
  useEffect(() => {
    let dead = false;
    (async () => {
      const mod = await import('leaflet');
      const Lf = ((mod as unknown as { default?: Leaflet }).default ?? (mod as unknown as Leaflet)) as Leaflet;
      if (dead || map.current) return;
      L.current = Lf;
      const m = Lf.map('map', { center: [DEFAULT_ORIGIN.lat, DEFAULT_ORIGIN.lng], zoom: 15, zoomControl: false });
      Lf.control.zoom({ position: 'bottomright' }).addTo(m);
      let ti = -1, tl: LType.TileLayer | null = null, ok = 0, er = 0;
      const next = () => {
        ti++;
        if (ti >= TILES.length) return;
        if (tl) m.removeLayer(tl);
        ok = 0; er = 0;
        tl = Lf.tileLayer(TILES[ti][0], TILES[ti][1]);
        tl.on('tileload', () => ok++);
        tl.on('tileerror', () => { er++; if (er >= 4 && ok === 0) next(); });
        tl.addTo(m);
      };
      next();
      layers.current = { ring: Lf.layerGroup().addTo(m), pins: Lf.layerGroup().addTo(m), route: Lf.layerGroup().addTo(m), start: null };
      m.on('click', (e: LType.LeafletMouseEvent) => {
        if (!pickRef.current) return;
        setOrigin({ lat: e.latlng.lat, lng: e.latlng.lng });
        setPickMode(false);
        setSelId(null);
        setInfo(null);
      });
      map.current = m;
      [100, 600, 1500].forEach((ms) => setTimeout(() => m.invalidateSize(), ms));
      setMapReady(true);
    })();
    const onResize = () => map.current?.invalidateSize();
    addEventListener('resize', onResize);
    return () => { dead = true; removeEventListener('resize', onResize); };
  }, []);

  // 3) start marker + rings
  const centeredOnce = useRef(false);
  useEffect(() => {
    const Lf = L.current, m = map.current, ly = layers.current;
    if (!mapReady || !hydrated || !Lf || !m || !ly) return;
    const o: LatLng = [origin.lat, origin.lng];
    if (ly.start) m.removeLayer(ly.start);
    const mk = Lf.marker(o, {
      draggable: true,
      icon: Lf.divIcon({ className: '', html: `<div class="pin" style="background:#e11d48;width:30px;height:30px">${t('start')}</div>`, iconSize: [30, 30], iconAnchor: [15, 15] }),
    }).addTo(m).bindPopup(`<b>${t('startPopup')}</b>`);
    mk.on('dragend', () => { const p = mk.getLatLng(); setOrigin({ lat: p.lat, lng: p.lng }); setSelId(null); setInfo(null); });
    ly.start = mk;
    ly.ring.clearLayers();
    [10, 20, 30].forEach((mn) =>
      Lf.circle(o, { radius: mn * SPEED, color: mn === 10 ? '#10b981' : mn === 20 ? '#3b82f6' : '#f59e0b', weight: mn <= maxMin ? 2 : 1, dashArray: '6 6', fill: false, opacity: mn <= maxMin ? 0.9 : 0.3 }).addTo(ly.ring)
    );
    ly.route.clearLayers();
    if (!centeredOnce.current) { m.setView(o, 15); centeredOnce.current = true; }
  }, [mapReady, hydrated, origin, maxMin, t]);

  // 4) load places (saved data first, network only when missing)
  const originKey = `${origin.lat.toFixed(3)},${origin.lng.toFixed(3)}`;
  useEffect(() => {
    if (!hydrated) return;
    let dead = false;
    (async () => {
      for (const k of cats) {
        const key = cellKey(k, origin.lat, origin.lng);
        if (store[key]) continue;
        const label = `${CATS[k].icon} ${t('cat' + k)}`;
        const hit = cacheGet<Place[]>(key, CACHE_TTL_MS);
        if (hit) {
          if (dead) return;
          setStore((s) => ({ ...s, [key]: hit.v }));
          setStatus(t('cached', { c: label, n: hit.v.length, d: new Date(hit.t).toLocaleDateString('ko') }));
          continue;
        }
        setStatus(t('loading', { c: label }));
        const res = await fetchPlaces(k, origin.lat, origin.lng);
        if (dead) return;
        if (!res) { setStatus(t('fail')); continue; }
        cacheSet(key, res);
        setStore((s) => ({ ...s, [key]: res }));
        setStatus(t('loaded', { c: label, n: res.length }));
      }
    })();
    return () => { dead = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, cats, originKey]);

  const nameOf = useCallback((p: Place) => {
    const n = p.names;
    const v = lang === 'ko' ? n.ko || n.def || n.en || n.ja : lang === 'en' ? n.en || n.def || n.ja || n.ko : n.def || n.ja || n.en || n.ko;
    return v || t('unnamed');
  }, [lang, t]);

  const rows: Row[] = useMemo(() => {
    const o: LatLng = [origin.lat, origin.lng];
    const out: Row[] = [];
    for (const k of cats) {
      for (const p of store[cellKey(k, origin.lat, origin.lng)] ?? []) {
        const d = hav(o, [p.lat, p.lng]);
        const m = estMin(d);
        if (m <= maxMin) out.push({ ...p, d, m });
      }
    }
    return out.sort((a, b) => a.d - b.d);
  }, [cats, store, origin, maxMin]);

  const pick = useCallback(async (p: Row, zoom = false) => {
    const Lf = L.current, m = map.current, ly = layers.current;
    if (!Lf || !m || !ly) return;
    setSelId(p.id);
    setInfo({ loading: true });
    ly.route.clearLayers();
    if (zoom) m.setView([p.lat, p.lng], 16);
    const r = await fetchRoute([origin.lat, origin.lng], [p.lat, p.lng]);
    Lf.polyline(r.line, { color: '#e11d48', weight: 5, opacity: 0.9, dashArray: r.est ? '6 8' : undefined }).addTo(ly.route);
    m.fitBounds(Lf.latLngBounds(r.line), { padding: [50, 50] });
    const min = Math.round(r.dist / SPEED);
    const src = r.src === 'osm' ? 'srcOsm' : r.src === 'ors' ? 'srcOrs' : 'srcEst';
    setInfo({
      name: nameOf(p),
      text: t('walk', { m: min, k: (r.dist / 1000).toFixed(2), s: t(src) }),
      warn: min > 30 ? t('over30') : undefined,
    });
  }, [origin, nameOf, t]);

  // 5) pins
  useEffect(() => {
    const Lf = L.current, ly = layers.current;
    if (!mapReady || !Lf || !ly) return;
    ly.pins.clearLayers();
    rows.forEach((p) => {
      Lf.marker([p.lat, p.lng], {
        icon: Lf.divIcon({ className: '', html: `<div class="pin" style="background:${CATS[p.k].color}">${CATS[p.k].icon}</div>`, iconSize: [22, 22], iconAnchor: [11, 11] }),
      }).addTo(ly.pins).on('click', () => pick(p));
    });
  }, [mapReady, rows, pick]);

  useEffect(() => {
    map.current?.getContainer().classList.toggle('picking', pickMode);
  }, [pickMode, mapReady]);

  const toggleCat = (k: CatKey) => setCats((c) => (c.includes(k) ? c.filter((x) => x !== k) : [...c, k]));
  const goHome = () => { setOrigin({ lat: DEFAULT_ORIGIN.lat, lng: DEFAULT_ORIGIN.lng }); setSelId(null); setInfo(null); map.current?.setView([DEFAULT_ORIGIN.lat, DEFAULT_ORIGIN.lng], 15); };
  const goMyLoc = () => {
    navigator.geolocation?.getCurrentPosition(
      (pos) => { const o = { lat: pos.coords.latitude, lng: pos.coords.longitude }; setOrigin(o); setSelId(null); setInfo(null); map.current?.setView([o.lat, o.lng], 15); },
      () => setStatus(t('geoFail'))
    );
  };
  const shown = rows.slice(0, 150);

  return (
    <div id="app">
      <div id="map" />
      {!panelOpen && <button id="reopen" onClick={() => setPanelOpen(true)}>{t('open')}</button>}
      {info && (
        <div id="info">
          {'loading' in info ? t('routing') : (<><b>{info.name}</b><div style={{ marginTop: 4 }}>{info.text}</div>{info.warn && <div style={{ color: '#b45309' }}>{info.warn}</div>}</>)}
        </div>
      )}
      <aside id="panel" className={panelOpen ? '' : 'hide'}>
        <header>
          <h1>{t('title')}</h1>
          <div className="row">
            <select aria-label={t('language')} value={lang} onChange={(e) => setLang(e.target.value as Lang)} className="pillbtn">
              {LANGS.map((l) => <option key={l} value={l}>{l === 'ko' ? '이름: 한글' : l === 'en' ? '이름: 영어' : '이름: 원어'}  lib/i18n.ts</option>)}
            </select>
            <button className="pillbtn" onClick={() => setPanelOpen(false)}>{t('fold')}</button>
          </div>
        </header>
        <div id="body">
          <section>
            <h2>{t('s1')}</h2>
            <div className="row">
              <div className={'seg pick' + (pickMode ? ' on' : '')} onClick={() => setPickMode((v) => !v)}>{pickMode ? t('picking') : t('pickStart')}</div>
              <div className="seg" onClick={goMyLoc}>{t('myLoc')}</div>
              <div className="seg" onClick={goHome}>{t('home')}</div>
            </div>
            <p className="note" style={{ marginTop: 4 }}>{origin.lat.toFixed(5)}, {origin.lng.toFixed(5)} · {t('originHint')}</p>
          </section>
          <section>
            <h2>{t('s2')}</h2>
            <div className="chips">
              {(Object.keys(CATS) as CatKey[]).map((k) => (
                <div key={k} className={'chip' + (cats.includes(k) ? ' on' : '')} style={cats.includes(k) ? { background: CATS[k].color } : undefined} onClick={() => toggleCat(k)}>
                  {CATS[k].icon} {t('cat' + k)}
                </div>
              ))}
            </div>
          </section>
          <section>
            <h2>{t('s3')}</h2>
            <div className="row">
              {[10, 20, 30].map((mn) => <div key={mn} className={'seg' + (maxMin === mn ? ' on' : '')} onClick={() => setMaxMin(mn)}>{t('min' + mn)}</div>)}
            </div>
          </section>
          <div id="status">{status || t('idle')}</div>
          <section>
            <h2>{t('results')} ({rows.length} · {t('nearest')}{rows.length > 150 ? ' · ' + t('listLimit', { n: 150 }) : ''})</h2>
            <div id="list">
              {shown.map((p) => (
                <div key={p.id} className={'item' + (selId === p.id ? ' sel' : '')} onClick={() => pick(p, true)}>
                  <div>
                    <span>{nameOf(p)}</span>
                    <small>{CATS[p.k].icon} {t('cat' + p.k)}{p.names.ja && p.names.ja !== nameOf(p) ? ' · ' + p.names.ja : ''}</small>
                  </div>
                  <b>{t('about', { n: p.m })}</b>
                </div>
              ))}
            </div>
          </section>
          <details>
            <summary>{t('adv')}</summary>
            <p style={{ margin: '6px 0' }}>{t('orsLabel')}<br />{t('orsHelp')}</p>
            <input type="password" placeholder="ORS API key" value={orsKey} onChange={(e) => { setOrsKey(e.target.value); const v = e.target.value.trim(); if (v) localStorage.setItem('orsKey', v); else localStorage.removeItem('orsKey'); }} />
            <button className="pillbtn" style={{ marginTop: 8 }} onClick={() => { cacheClear(); setStore({}); setStatus(t('cleared')); }}>{t('clearCache')}</button>
          </details>
          <p className="note">{t('credit')}</p>
        </div>
      </aside>
    </div>
  );
}
