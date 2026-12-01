export type NameLang = 'ko' | 'en' | 'ja';
export const NAME_LANGS: NameLang[] = ['ko', 'en', 'ja'];
export const NAME_LANG_LABEL: Record<NameLang, string> = { ko: '이름: 한글', en: '이름: 영어', ja: '이름: 원어' };

// Menus are Korean only. Only place names switch language (see nameOf in WalkMap).
const KO: Record<string, string> = {
  title: '🚶 도보 생활권 지도', open: '☰ 패널 열기', fold: '접기 ✕',
  s1: '1. 출발 지점', s2: '2. 장소 종류 선택', s3: '3. 도보 시간 범위 (80m/분 기준)', results: '결과',
  nearest: '가까운 순', listLimit: '목록 {n}곳까지 표시',
  pickStart: '📍 지도에서 출발점 선택', picking: '지도를 클릭하세요…', myLoc: '내 위치', home: '모모다니역',
  originHint: '출발점 마커를 드래그해도 바뀝니다.',
  min10: '10분', min20: '20분', min30: '30분',
  catconvenience: '편의점', catstation: '전철역', catsupermarket: '마트', catshopping: '쇼핑', catfood: '음식점',
  catpharmacy: '약국', catatm: 'ATM',
  idle: '종류를 선택하면 주변 장소를 불러옵니다.',
  loading: '{c} 불러오는 중…', loaded: '{c} {n}곳 로드 완료', cached: '{c} {n}곳 (저장된 데이터, {d} 저장)',
  fail: '데이터 서버(Overpass) 응답 실패. 잠시 후 다시 선택하세요.',
  unnamed: '(이름 없음)', about: '약 {n}분', routing: '경로 계산 중…',
  walk: '도보 약 {m}분 · {k} km ({s})', over30: '※ 실제 경로 기준 30분 초과',
  srcOsm: 'OSM 보행 라우팅', srcOrs: 'OpenRouteService', srcEst: '직선×1.3 추정(경로 서버 실패)',
  adv: '고급', orsLabel: 'OpenRouteService 키 (선택)', orsHelp: '키를 넣으면 도보 경로가 더 안정적입니다. 이 브라우저에만 저장됩니다.',
  clearCache: '저장된 장소 데이터 지우기', cleared: '저장된 데이터를 삭제했습니다. (즐겨찾기는 유지됩니다)',
  credit: '데이터 © OpenStreetMap contributors. 목록의 시간은 직선거리×1.3÷80m/분 추정치이고, 장소를 누르면 실제 도보경로 거리로 다시 계산합니다. 한 번 불러온 장소는 이 브라우저에 30일간 저장됩니다. ATM·약국은 OSM 등록 상태에 따라 누락되거나 이름이 없을 수 있습니다.',
  geoFail: '현재 위치를 가져오지 못했습니다.', start: '출발', startPopup: '출발 기준점', nameLang: '장소 이름 언어',
  favs: '⭐ 즐겨찾기', favEmpty: '장소의 ☆를 누르면 여기에 저장됩니다.', favAdd: '☆ 즐겨찾기', favDel: '★ 즐겨찾기 해제', gmap: '🧭 구글맵 길안내',
};

export function tr(key: string, vars: Record<string, string | number> = {}): string {
  let s = KO[key] ?? key;
  for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}
