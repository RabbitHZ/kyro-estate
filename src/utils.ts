export function formatPace(s: number): string {
  const min = Math.floor(s / 60)
  const sec = s % 60
  return `${min}'${String(sec).padStart(2, '0')}"`
}

export function formatDuration(s: number): string {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h}시간 ${m}분 ${sec}초`
  return `${m}분 ${sec}초`
}

export function formatDistance(m: number): string {
  if (m >= 1000) return `${(m / 1000).toFixed(2)} km`
  return `${m} m`
}

export function formatArea(m2: number): string {
  if (m2 >= 1_000_000) return `${(m2 / 1_000_000).toFixed(4)} km²`
  if (m2 >= 10000) return `${(m2 / 10000).toFixed(2)} 만㎡`
  return `${m2.toLocaleString()} ㎡`
}

export function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  })
}

export function formatTime(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleTimeString('ko-KR', { hour: '2-digit', minute: '2-digit' })
}

// 등기 고유번호: run id 앞부분으로 생성
export function toRegistryNumber(id: string): string {
  const upper = id.toUpperCase().replace(/[^A-Z0-9]/g, '')
  return `${upper.slice(0, 4)}-${upper.slice(4, 8)}-${upper.slice(8, 12)}`
}

export interface LandValuation {
  basePrice: number
  speedBonus: number
  speedLabel: string
  elevationBonus: number
  territoryBonus: number
  totalPrice: number
  grade: string
  gradeReason: string
  pricePerM2: number
}

// 영토 공시지가 산정
// 기준: 거리 1km = 100만원, 페이스가 빠를수록 보너스, 고도 상승도 가산
export function calcLandValuation(
  distance_m: number,
  avg_pace_s_km: number,
  elevation_gain_m: number,
  area_m2: number,
  net_territory_gain_m2: number,
): LandValuation {
  const distKm = distance_m / 1000

  // 기준가: 1km당 1,000,000원
  const basePrice = Math.round(distKm * 1_000_000)

  // 페이스 보너스: 엘리트(< 4분) 2.0x, 빠름(< 5분) 1.5x, 보통(< 7분) 1.0x, 느림 0.7x
  let speedMultiplier: number
  let speedLabel: string
  if (avg_pace_s_km < 240) { speedMultiplier = 2.0; speedLabel = '엘리트 페이스' }
  else if (avg_pace_s_km < 300) { speedMultiplier = 1.5; speedLabel = '상급 페이스' }
  else if (avg_pace_s_km < 360) { speedMultiplier = 1.2; speedLabel = '중상급 페이스' }
  else if (avg_pace_s_km < 420) { speedMultiplier = 1.0; speedLabel = '평균 페이스' }
  else if (avg_pace_s_km < 540) { speedMultiplier = 0.85; speedLabel = '여유 페이스' }
  else { speedMultiplier = 0.7; speedLabel = '산책 페이스' }
  const speedBonus = Math.round(basePrice * (speedMultiplier - 1))

  // 고도 보너스: 고도 상승 10m당 50,000원
  const elevationBonus = Math.round((elevation_gain_m / 10) * 50_000)

  // 영토 점령 보너스: 점령한 면적 1000㎡당 200,000원
  const territoryBonus = net_territory_gain_m2 > 0
    ? Math.round((net_territory_gain_m2 / 1000) * 200_000)
    : 0

  const totalPrice = basePrice + speedBonus + elevationBonus + territoryBonus

  // 등급 산정
  let grade: string
  let gradeReason: string
  if (totalPrice >= 10_000_000) { grade = 'S'; gradeReason = '희귀 영토 — 탁월한 운동 능력으로 점령' }
  else if (totalPrice >= 5_000_000) { grade = 'A+'; gradeReason = '프리미엄 영토 — 장거리 고강도 러닝' }
  else if (totalPrice >= 3_000_000) { grade = 'A'; gradeReason = '우량 영토 — 안정적인 러닝 실력' }
  else if (totalPrice >= 1_500_000) { grade = 'B+'; gradeReason = '표준 영토 — 성실한 러닝 기록' }
  else if (totalPrice >= 800_000) { grade = 'B'; gradeReason = '일반 영토 — 꾸준한 러닝 습관' }
  else { grade = 'C'; gradeReason = '소규모 영토 — 추가 러닝으로 가치 상승 가능' }

  // 평당 가격 (area_m2 있을 때만)
  const pricePerM2 = area_m2 > 0 ? Math.round(totalPrice / area_m2) : 0

  return {
    basePrice,
    speedBonus,
    speedLabel,
    elevationBonus,
    territoryBonus,
    totalPrice,
    grade,
    gradeReason,
    pricePerM2,
  }
}

export function formatPrice(n: number): string {
  if (n >= 100_000_000) return `${(n / 100_000_000).toFixed(2)}억원`
  if (n >= 10_000) return `${Math.round(n / 10_000).toLocaleString()}만원`
  return `${n.toLocaleString()}원`
}
