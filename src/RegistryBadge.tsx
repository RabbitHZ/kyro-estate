import { useRef, useState } from 'react'
import html2canvas from 'html2canvas'
import type { Run } from './types'
import { formatDate, formatDistance, formatDuration, formatPace, formatArea, formatTime, toRegistryNumber, calcLandValuation, formatPrice } from './utils'
import './RegistryBadge.css'

interface Props {
  run: Run
  onClose: () => void
}

export default function RegistryBadge({ run, onClose }: Props) {
  const badgeRef = useRef<HTMLDivElement>(null)
  const [downloading, setDownloading] = useState(false)
  const regNum = toRegistryNumber(run.id)
  const issueDate = new Date().toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' })

  async function handleDownload() {
    if (!badgeRef.current) return
    setDownloading(true)
    // PNG에 버튼·닫기버튼 제외
    const hide = badgeRef.current.querySelectorAll<HTMLElement>('.download-btn, .close-btn')
    hide.forEach(el => { el.style.visibility = 'hidden' })
    try {
      const canvas = await html2canvas(badgeRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#fdf8ee',
        width: badgeRef.current.scrollWidth,
        height: badgeRef.current.scrollHeight,
      })
      const link = document.createElement('a')
      link.download = `KIRO_등기부등본_${run.title}_${regNum}.png`
      link.href = canvas.toDataURL('image/png')
      link.click()
    } finally {
      hide.forEach(el => { el.style.visibility = '' })
      setDownloading(false)
    }
  }
  const val = calcLandValuation(
    run.distance_m,
    run.avg_pace_s_km,
    run.elevation_gain_m,
    run.area_m2,
    run.net_territory_gain_m2,
  )

  return (
    <div className="badge-overlay" onClick={onClose}>
      <div className="registry-badge" ref={badgeRef} onClick={e => e.stopPropagation()}>
        {/* 별 모양 배경 장식 */}
        <div className="star-seal">
          <svg viewBox="0 0 120 120" width="120" height="120">
            <polygon
              points="60,5 74,40 110,40 82,62 93,97 60,75 27,97 38,62 10,40 46,40"
              fill="#c8922a"
              stroke="#8b5e0a"
              strokeWidth="2"
            />
            <text x="60" y="55" textAnchor="middle" fill="white" fontSize="10" fontWeight="bold">KIRO</text>
            <text x="60" y="70" textAnchor="middle" fill="white" fontSize="8">영토</text>
            <text x="60" y="83" textAnchor="middle" fill="white" fontSize="8">등기</text>
          </svg>
        </div>

        <button className="close-btn" onClick={onClose}>✕</button>

        {/* 헤더 */}
        <div className="registry-header">
          <div className="registry-title-line">
            <span className="registry-gov">대한민국 KIRO 등기소</span>
          </div>
          <h1 className="registry-main-title">영 토 등 기 부 등 본</h1>
          <div className="registry-subtitle">Territory Registration Certificate</div>
          <div className="registry-num">등기번호: {regNum}</div>
        </div>

        <div className="registry-divider" />

        {/* 표제부 */}
        <section className="registry-section">
          <div className="section-title">【 표 제 부 】 (영토의 표시)</div>
          <table className="registry-table">
            <tbody>
              <tr>
                <th>표시번호</th>
                <td>제 1 호</td>
                <th>접수</th>
                <td>{formatDate(run.created_at)}</td>
              </tr>
              <tr>
                <th>영토 명칭</th>
                <td colSpan={3}>{run.title}</td>
              </tr>
              <tr>
                <th>소재지</th>
                <td colSpan={3}>{run.place_display_label}</td>
              </tr>
              <tr>
                <th>영토 면적</th>
                <td>{run.area_m2 > 0 ? formatArea(run.area_m2) : '측량 중'}</td>
                <th>점령 면적</th>
                <td>{run.net_territory_gain_m2 > 0 ? formatArea(run.net_territory_gain_m2) : '-'}</td>
              </tr>
              <tr>
                <th>탈취 구역</th>
                <td>{run.stolen_territory_count > 0 ? `${run.stolen_territory_count}구역` : '-'}</td>
                <th>탈취 면적</th>
                <td>{run.stolen_area_m2 > 0 ? formatArea(run.stolen_area_m2) : '-'}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <div className="registry-divider" />

        {/* 갑구 - 소유권 */}
        <section className="registry-section">
          <div className="section-title">【 갑 구 】 (소유권에 관한 사항)</div>
          <table className="registry-table">
            <tbody>
              <tr>
                <th>순위번호</th>
                <th>등기목적</th>
                <th>접수</th>
                <th>등기원인</th>
              </tr>
              <tr>
                <td>1</td>
                <td>소유권 보존</td>
                <td>{formatDate(run.started_at)}</td>
                <td>러닝에 의한 점령</td>
              </tr>
            </tbody>
          </table>
          <table className="registry-table" style={{ marginTop: 4 }}>
            <tbody>
              <tr>
                <th>소유자</th>
                <td>KIRO 러너 ({run.user_id.slice(0, 12)}...)</td>
              </tr>
            </tbody>
          </table>
        </section>

        <div className="registry-divider" />

        {/* 을구 - 러닝 기록 */}
        <section className="registry-section">
          <div className="section-title">【 을 구 】 (러닝 기록에 관한 사항)</div>
          <table className="registry-table">
            <tbody>
              <tr>
                <th>출발 시각</th>
                <td>{formatDate(run.started_at)} {formatTime(run.started_at)}</td>
                <th>종료 시각</th>
                <td>{formatTime(run.ended_at)}</td>
              </tr>
              <tr>
                <th>총 거리</th>
                <td>{formatDistance(run.distance_m)}</td>
                <th>소요 시간</th>
                <td>{formatDuration(run.duration_s)}</td>
              </tr>
              <tr>
                <th>평균 페이스</th>
                <td>{formatPace(run.avg_pace_s_km)}/km</td>
                <th>소모 칼로리</th>
                <td>{run.calories} kcal</td>
              </tr>
              <tr>
                <th>고도 상승</th>
                <td>{run.elevation_gain_m}m</td>
                <th>고도 하강</th>
                <td>{run.elevation_loss_m}m</td>
              </tr>
              <tr>
                <th>출발 좌표</th>
                <td colSpan={3}>
                  위도 {run.start_lat.toFixed(6)}° / 경도 {run.start_lng.toFixed(6)}°
                </td>
              </tr>
            </tbody>
          </table>
        </section>

        <div className="registry-divider" />

        {/* 병구 - 공시지가 */}
        <section className="registry-section">
          <div className="section-title">【 병 구 】 (영토 공시지가에 관한 사항)</div>
          <table className="registry-table">
            <tbody>
              <tr>
                <th>공시지가</th>
                <td colSpan={3}>
                  <span className="price-total">{formatPrice(val.totalPrice)}</span>
                  <span className={`price-grade grade-${val.grade.replace('+', 'plus')}`}>{val.grade}</span>
                </td>
              </tr>
              <tr>
                <th>기준가</th>
                <td>{formatPrice(val.basePrice)}</td>
                <th>산정 기준</th>
                <td>주행거리 {formatDistance(run.distance_m)}</td>
              </tr>
              <tr>
                <th>속도 가산금</th>
                <td className={val.speedBonus >= 0 ? 'price-pos' : 'price-neg'}>
                  {val.speedBonus >= 0 ? '+' : ''}{formatPrice(val.speedBonus)}
                </td>
                <th>페이스 등급</th>
                <td>{val.speedLabel} ({formatPace(run.avg_pace_s_km)}/km)</td>
              </tr>
              <tr>
                <th>고도 가산금</th>
                <td className="price-pos">+{formatPrice(val.elevationBonus)}</td>
                <th>고도 상승</th>
                <td>{run.elevation_gain_m}m</td>
              </tr>
              {val.territoryBonus > 0 && (
                <tr>
                  <th>점령 가산금</th>
                  <td className="price-pos">+{formatPrice(val.territoryBonus)}</td>
                  <th>점령 면적</th>
                  <td>{formatArea(run.net_territory_gain_m2)}</td>
                </tr>
              )}
              {val.pricePerM2 > 0 && (
                <tr>
                  <th>㎡당 단가</th>
                  <td colSpan={3}>{formatPrice(val.pricePerM2)}/㎡</td>
                </tr>
              )}
              <tr>
                <th>등급 판정</th>
                <td colSpan={3}>{val.gradeReason}</td>
              </tr>
            </tbody>
          </table>
        </section>

        <div className="registry-divider" />

        {/* 푸터 */}
        <div className="registry-footer">
          <p>이 등본은 KIRO 러닝 기록을 바탕으로 발급된 영토 등기부등본입니다.</p>
          <p>발급일시: {issueDate} &nbsp;|&nbsp; 발급기관: KIRO 중앙등기소</p>
          <div className="official-stamp">
            <div className="stamp-circle">
              <span>공</span>
              <span>인</span>
            </div>
          </div>
        </div>

        <button
          className="download-btn"
          onClick={handleDownload}
          disabled={downloading}
        >
          {downloading ? '저장 중...' : '⬇ PNG 다운로드'}
        </button>
      </div>
    </div>
  )
}
