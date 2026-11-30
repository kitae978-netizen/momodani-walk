# Walking Radius Map (Next.js)

모모다니역 도보 생활권 지도의 Next.js 버전. 출발점을 지도 클릭/드래그/내 위치로 변경, 불러온 장소 localStorage 저장(30일), 한국어·English·日本語 지원.

## 실행
```bash
npm install
npm run dev     # http://localhost:3000
```

## 배포 (Vercel)
1. GitHub 저장소에 이 폴더를 push
2. vercel.com > Add New > Project > 저장소 Import > Deploy (설정 변경 불필요)

## 구조
- `app/` 레이아웃·페이지
- `components/WalkMap.tsx` 지도·UI (클라이언트 컴포넌트)
- `lib/i18n.ts` 번역(ko/en/ja)
- `lib/storage.ts` 저장(캐시) 로직, `lib/geo.ts` Overpass·경로 조회
