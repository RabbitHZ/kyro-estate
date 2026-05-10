# KIRO × ESTATE

> 달린 만큼 땅이 생긴다. 러닝 기록으로 점령한 영토의 **공식 등기부등본**을 발급받으세요.

![KIRO × ESTATE](https://kyro.team/logo.svg)

---

## 소개

**KIRO × ESTATE**는 러닝 앱 [KIRO](https://kyro.team)의 데이터를 활용해, 사용자가 달리며 점령한 영토를 부동산 등기부등본 형식으로 발급해주는 웹 앱입니다.

달린 거리, 속도, 고도, 점령 면적을 기반으로 영토의 **공시지가**를 자동 산정하고, PNG로 다운로드할 수 있습니다.

---

## 주요 기능

| 기능 | 설명 |
|------|------|
| 🗺 **러닝 경로 지도** | OpenStreetMap 위에 실제 러닝 경로를 시각화 |
| ⭐ **별 뱃지 마커** | 경로 중간에 별 모양 등기 뱃지 — 클릭하면 등기부등본 팝업 |
| 📋 **영토 등기부등본** | 표제부 / 갑구 / 을구 / 병구 구성의 공문서 스타일 문서 |
| 💰 **공시지가 자동 산정** | 거리·페이스·고도·점령 면적 기반 영토 가격 계산 |
| ⬇ **PNG 다운로드** | 등기부등본을 고해상도 이미지로 저장 |

---

## 등기부등본 구성

```
【 표 제 부 】 영토 명칭, 소재지, 영토 면적, 점령 구역
【 갑 구 】   소유권 (러너 정보, 점령 원인)
【 을 구 】   러닝 기록 (거리, 페이스, 칼로리, 고도, 좌표)
【 병 구 】   영토 공시지가 (기준가 + 속도/고도/점령 가산금, 등급)
```

### 공시지가 산정 기준

| 항목 | 산정 방식 |
|------|----------|
| 기준가 | 주행거리 × 100만원/km |
| 속도 가산금 | 엘리트(<4분) ×2.0 / 상급(<5분) ×1.5 / 평균 ×1.0 / 산책 ×0.7 |
| 고도 가산금 | 고도 상승 10m당 5만원 |
| 점령 가산금 | 점령 면적 1,000㎡당 20만원 |
| 등급 | S / A+ / A / B+ / B / C |

---

## 사용 API

### Kyro Hackathon API

| 엔드포인트 | 메서드 | 설명 |
|-----------|--------|------|
| `GET /api/v1/runs` | GET | 러닝 목록 조회 (페이지네이션 지원) |
| `GET /api/v1/runs/:id` | GET | 러닝 상세 조회 (GeoJSON 경로, 구간 기록 포함) |
| `GET /api/v1/aggregates` | GET | 전체 통계 (시간대별·요일별·거리·페이스·지역 분포) |

**인증:** `Authorization: Bearer <token>` 헤더

**주요 응답 필드:**
```json
{
  "distance_m": 4337,
  "avg_pace_s_km": 482,
  "area_m2": 0,
  "stolen_area_m2": 0,
  "net_territory_gain_m2": 0,
  "elevation_gain_m": 66,
  "track_geojson": {
    "type": "LineString",
    "coordinates": [[127.008, 37.533], ...]
  },
  "splits": [...]
}
```

### 외부 서비스

| 서비스 | 용도 |
|--------|------|
| [OpenStreetMap](https://www.openstreetmap.org) + [Leaflet](https://leafletjs.com) | 지도 렌더링 및 경로 표시 |

---

## 기술 스택

- **Frontend:** React 18 + TypeScript
- **빌드:** Vite
- **지도:** Leaflet + react-leaflet
- **이미지 저장:** html2canvas
- **스타일:** 순수 CSS

---

## 실행 방법

```bash
# 의존성 설치
npm install

# 개발 서버 실행
npm run dev
```

브라우저에서 http://localhost:5173 접속

---

## 프로젝트 구조

```
src/
├── App.tsx           # 메인 레이아웃 (사이드바 + 지도)
├── RunMap.tsx        # Leaflet 지도 + 별 뱃지 마커
├── RegistryBadge.tsx # 등기부등본 팝업 + PNG 다운로드
├── api.ts            # Kyro API 호출
├── utils.ts          # 포맷 함수 + 공시지가 산정 로직
└── types.ts          # TypeScript 타입 정의
```

---

## 스크린샷

| 지도 화면 | 등기부등본 |
|----------|-----------|
| 러닝 경로 + 별 뱃지 | 공문서 스타일 등기부등본 + PNG 다운로드 |

---

Made with 🏃 at KIRO Hackathon
