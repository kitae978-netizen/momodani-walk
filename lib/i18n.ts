export type Lang = 'ko' | 'en' | 'ja';
export const LANGS: Lang[] = ['ko', 'en', 'ja'];

type Dict = Record<string, string>;
export const DICT: Record<Lang, Dict> = {
  ko: {
    title: '🚶 도보 생활권 지도', open: '☰ 패널 열기', fold: '접기 ✕',
    s1: '1. 출발 지점', s2: '2. 장소 종류 선택', s3: '3. 도보 시간 범위 (80m/분 기준)', results: '결과',
    nearest: '가까운 순', listLimit: '목록 {n}곳까지 표시',
    pickStart: '📍 지도에서 출발점 선택', picking: '지도를 클릭하세요…', myLoc: '내 위치', home: '모모다니역',
    originHint: '출발점 마커를 드래그해도 바뀝니다.',
    min10: '10분', min20: '20분', min30: '30분',
    catconvenience: '편의점', catstation: '전철역', catsupermarket: '마트', catshopping: '쇼핑', catfood: '음식점',
    idle: '종류를 선택하면 주변 장소를 불러옵니다.',
    loading: '{c} 불러오는 중…', loaded: '{c} {n}곳 로드 완료', cached: '{c} {n}곳 (저장된 데이터, {d} 저장)',
    fail: '데이터 서버(Overpass) 응답 실패. 잠시 후 다시 선택하세요.',
    unnamed: '(이름 없음)', about: '약 {n}분', routing: '경로 계산 중…',
    walk: '도보 약 {m}분 · {k} km ({s})', over30: '※ 실제 경로 기준 30분 초과',
    srcOsm: 'OSM 보행 라우팅', srcOrs: 'OpenRouteService', srcEst: '직선×1.3 추정(경로 서버 실패)',
    adv: '고급', orsLabel: 'OpenRouteService 키 (선택)', orsHelp: '키를 넣으면 도보 경로가 더 안정적입니다. 이 브라우저에만 저장됩니다.',
    clearCache: '저장된 장소 데이터 지우기', cleared: '저장된 데이터를 삭제했습니다.',
    credit: '데이터 © OpenStreetMap contributors. 목록의 시간은 직선거리×1.3÷80m/분 추정치이고, 장소를 누르면 실제 도보경로 거리로 다시 계산합니다. 한 번 불러온 장소는 이 브라우저에 30일간 저장됩니다.',
    geoFail: '현재 위치를 가져오지 못했습니다.', start: '출발', startPopup: '출발 기준점', language: '언어',
  },
  en: {
    title: '🚶 Walking Radius Map', open: '☰ Open panel', fold: 'Hide ✕',
    s1: '1. Starting point', s2: '2. Place types', s3: '3. Walking time (80 m/min)', results: 'Results',
    nearest: 'nearest first', listLimit: 'showing first {n}',
    pickStart: '📍 Pick start on map', picking: 'Click on the map…', myLoc: 'My location', home: 'Momodani Stn.',
    originHint: 'You can also drag the start marker.',
    min10: '10 min', min20: '20 min', min30: '30 min',
    catconvenience: 'Convenience', catstation: 'Stations', catsupermarket: 'Supermarkets', catshopping: 'Shopping', catfood: 'Food',
    idle: 'Select a type to load nearby places.',
    loading: 'Loading {c}…', loaded: '{c}: {n} loaded', cached: '{c}: {n} (saved data, stored {d})',
    fail: 'Overpass server did not respond. Please try again shortly.',
    unnamed: '(no name)', about: '~{n} min', routing: 'Calculating route…',
    walk: '~{m} min walk · {k} km ({s})', over30: '* Over 30 min by actual route',
    srcOsm: 'OSM foot routing', srcOrs: 'OpenRouteService', srcEst: 'Straight line ×1.3 estimate (routing failed)',
    adv: 'Advanced', orsLabel: 'OpenRouteService key (optional)', orsHelp: 'A key makes routing more reliable. Stored only in this browser.',
    clearCache: 'Clear saved place data', cleared: 'Saved data cleared.',
    credit: 'Data © OpenStreetMap contributors. Times in the list are estimates (straight distance × 1.3 ÷ 80 m/min); tapping a place recalculates using the real walking route. Loaded places are saved in this browser for 30 days.',
    geoFail: 'Could not get your location.', start: 'Start', startPopup: 'Start point', language: 'Language',
  },
  ja: {
    title: '🚶 徒歩圏マップ', open: '☰ パネルを開く', fold: '閉じる ✕',
    s1: '1. 出発地点', s2: '2. 場所の種類', s3: '3. 徒歩時間 (80m/分)', results: '結果',
    nearest: '近い順', listLimit: '{n}件まで表示',
    pickStart: '📍 地図で出発地を選ぶ', picking: '地図をクリック…', myLoc: '現在地', home: '桃谷駅',
    originHint: '出発マーカーをドラッグしても変更できます。',
    min10: '10分', min20: '20分', min30: '30分',
    catconvenience: 'コンビニ', catstation: '駅', catsupermarket: 'スーパー', catshopping: 'ショッピング', catfood: '飲食店',
    idle: '種類を選ぶと周辺の場所を読み込みます。',
    loading: '{c} 読み込み中…', loaded: '{c} {n}件 読み込み完了', cached: '{c} {n}件 (保存データ, {d} 保存)',
    fail: 'Overpassサーバーが応答しません。少し待ってからもう一度お試しください。',
    unnamed: '(名称なし)', about: '約{n}分', routing: '経路を計算中…',
    walk: '徒歩 約{m}分 · {k} km ({s})', over30: '※ 実経路では30分超',
    srcOsm: 'OSM 徒歩ルート', srcOrs: 'OpenRouteService', srcEst: '直線×1.3の推定 (ルート取得失敗)',
    adv: '詳細設定', orsLabel: 'OpenRouteService キー (任意)', orsHelp: 'キーを入れると経路が安定します。このブラウザにのみ保存されます。',
    clearCache: '保存した場所データを削除', cleared: '保存データを削除しました。',
    credit: 'データ © OpenStreetMap contributors。リストの時間は直線距離×1.3÷80m/分の推定値で、場所をタップすると実際の徒歩経路で再計算します。一度読み込んだ場所はこのブラウザに30日間保存されます。',
    geoFail: '現在地を取得できませんでした。', start: '出発', startPopup: '出発地点', language: '言語',
  },
};

export function tr(lang: Lang, key: string, vars: Record<string, string | number> = {}): string {
  let s = DICT[lang][key] ?? DICT.en[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}

export function detectLang(): Lang {
  if (typeof navigator === 'undefined') return 'ko';
  const l = navigator.language.slice(0, 2);
  return l === 'ja' ? 'ja' : l === 'en' ? 'en' : 'ko';
}
