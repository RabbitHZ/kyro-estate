import { useEffect, useState, useCallback } from 'react'
import { fetchRuns, fetchRunDetail } from './api'
import type { Run } from './types'
import RunMap from './RunMap'
import RegistryBadge from './RegistryBadge'
import { formatDistance, formatDate, formatDuration } from './utils'
import './App.css'

export default function App() {
  const [runs, setRuns] = useState<Run[]>([])
  const [selectedRun, setSelectedRun] = useState<Run | null>(null)
  const [showBadge, setShowBadge] = useState(false)
  const [loading, setLoading] = useState(true)
  const [detailLoading, setDetailLoading] = useState(false)

  useEffect(() => {
    fetchRuns(10).then(r => {
      setRuns(r)
      setLoading(false)
    })
  }, [])

  const selectRun = useCallback(async (run: Run) => {
    setDetailLoading(true)
    setShowBadge(false)
    const detail = await fetchRunDetail(run.id)
    setSelectedRun(detail)
    setDetailLoading(false)
  }, [])

  const openBadge = useCallback(() => setShowBadge(true), [])
  const closeBadge = useCallback(() => setShowBadge(false), [])

  return (
    <div className="app">
      {/* 사이드바 */}
      <aside className="sidebar">
        <div className="sidebar-header">
          <div className="sidebar-logo">
            <svg width="116" height="42" viewBox="0 0 232 83" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 70.391L90.1389 66.4438V75.917H0V70.391Z" fill="url(#sidebar_grad)"/>
              <path d="M121.864 45.9951L134.735 26.4749H148.443L124.986 60.6545L121.254 82.0264H107.47L111.201 60.6545L99.6253 26.4749H114.172L120.112 45.9951H121.864Z" fill="#FFFF71"/>
              <path d="M213.861 26.4749C225.954 26.4749 232 31.425 232 41.325C232 42.9834 231.824 44.7675 231.473 46.6771L228.839 61.7534C227.635 68.7387 225.025 73.9149 221.011 77.2819C216.997 80.6489 211.352 82.3325 204.076 82.3325C196.8 82.3325 191.732 80.6489 188.872 77.2819C186.915 74.9702 185.937 71.7791 185.937 67.7085C185.937 65.8993 186.137 63.9143 186.539 61.7534L189.173 46.6771C191.531 33.209 199.761 26.4749 213.861 26.4749ZM206.108 70.6484C208.617 70.6484 210.624 69.995 212.13 68.6884C213.635 67.3818 214.689 64.9696 215.291 61.4518L217.85 46.9786C218 45.9736 218.076 45.069 218.076 44.2649C218.076 40.1943 216.018 38.159 211.904 38.159C206.735 38.2595 203.649 41.1994 202.646 46.9786L200.087 61.4518C199.886 62.7082 199.786 64.0148 199.786 65.3717C199.786 68.8895 201.893 70.6484 206.108 70.6484Z" fill="#FFFF71"/>
              <path d="M171.975 26.4749C177.687 26.4749 181.745 27.729 184.15 30.237C185.953 32.1432 186.855 34.5509 186.855 37.4603C186.855 38.4635 186.755 39.5169 186.554 40.6204L185.502 46.4893C184.901 49.7497 183.849 52.3832 182.346 54.3897C180.893 56.3961 179.265 57.8257 177.461 58.6784L184.3 80.6491H169.12L162.807 60.409H158.148L155.067 80.6491H140.639L150.182 26.4749H171.975ZM167.241 38.2127H161.605L159.651 51.3047H164.911C167.567 51.3047 169.471 50.6777 170.623 49.4237C171.775 48.1195 172.351 46.414 172.351 44.3073C172.351 40.2442 170.648 38.2127 167.241 38.2127Z" fill="#FFFF71"/>
              <path d="M43.6148 54.7098H23.7968L55.8575 0H76.7467L43.6148 54.7098Z" fill="#FFFF71"/>
              <path d="M129.467 0.994723L100.62 1.37731L62.744 30.1478L48.2823 55.7045L63.7388 48.971L83.1741 75.905H105.058L78.5831 39.7889L129.467 0.994723Z" fill="#FFFF71"/>
              <defs>
                <linearGradient id="sidebar_grad" x1="73.6468" y1="71.1804" x2="0" y2="71.1804" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#FFFF71"/>
                  <stop offset="1" stopColor="white" stopOpacity="0"/>
                </linearGradient>
              </defs>
            </svg>
            <span className="sidebar-x">× ESTATE</span>
          </div>
          <span className="sidebar-subtitle">영토 등기소</span>
        </div>

        {loading ? (
          <div className="loading">러닝 기록 불러오는 중...</div>
        ) : (
          <ul className="run-list">
            {runs.map(run => (
              <li
                key={run.id}
                className={`run-item ${selectedRun?.id === run.id ? 'active' : ''}`}
                onClick={() => selectRun(run)}
              >
                <div className="run-item-title">{run.title}</div>
                <div className="run-item-meta">
                  <span>{formatDate(run.started_at)}</span>
                </div>
                <div className="run-item-stats">
                  <span>{formatDistance(run.distance_m)}</span>
                  <span>{formatDuration(run.duration_s)}</span>
                  <span>{run.place_region_label}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </aside>

      {/* 지도 영역 */}
      <main className="map-area">
        {detailLoading && (
          <div className="map-loading">지도 로딩 중...</div>
        )}

        {!selectedRun && !detailLoading && (
          <div className="map-placeholder">
            <div className="placeholder-star">★</div>
            <p>왼쪽에서 러닝 기록을 선택하면</p>
            <p>지도와 영토 등기부등본을 볼 수 있습니다</p>
          </div>
        )}

        {selectedRun && !detailLoading && (
          <>
            <RunMap run={selectedRun} onStarClick={openBadge} />
            <div className="map-hint">
              ★ 별 뱃지를 클릭하면 등기부등본이 열립니다
            </div>
            <button className="registry-btn" onClick={openBadge}>
              📋 등기부등본 발급
            </button>
          </>
        )}

        {showBadge && selectedRun && (
          <RegistryBadge run={selectedRun} onClose={closeBadge} />
        )}
      </main>
    </div>
  )
}
