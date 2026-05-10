import { useEffect, useRef } from 'react'
import L from 'leaflet'
import type { Run } from './types'

interface Props {
  run: Run
  onStarClick: () => void
}

const STAR_SVG = `
<svg viewBox="0 0 60 60" xmlns="http://www.w3.org/2000/svg">
  <polygon points="30,3 37,22 57,22 42,34 48,53 30,41 12,53 18,34 3,22 23,22"
    fill="#c8922a" stroke="#7a4f10" stroke-width="2"/>
  <text x="30" y="36" text-anchor="middle" fill="white" font-size="11" font-weight="bold" font-family="sans-serif">등기</text>
</svg>`

export default function RunMap({ run, onStarClick }: Props) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!mapRef.current || mapInstanceRef.current) return

    const map = L.map(mapRef.current, {
      center: [run.start_lat, run.start_lng],
      zoom: 14,
      zoomControl: true,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap',
    }).addTo(map)

    // 러닝 경로
    if (run.track_geojson) {
      const latLngs = run.track_geojson.coordinates.map(
        ([lng, lat]) => [lat, lng] as [number, number]
      )
      L.polyline(latLngs, {
        color: '#e74c3c',
        weight: 4,
        opacity: 0.85,
      }).addTo(map)

      // 출발점 마커
      L.circleMarker([run.start_lat, run.start_lng], {
        radius: 8,
        fillColor: '#27ae60',
        color: 'white',
        weight: 2,
        fillOpacity: 1,
      }).addTo(map).bindTooltip('출발', { permanent: false })

      // 도착점 마커
      const last = latLngs[latLngs.length - 1]
      L.circleMarker(last, {
        radius: 8,
        fillColor: '#e74c3c',
        color: 'white',
        weight: 2,
        fillOpacity: 1,
      }).addTo(map).bindTooltip('도착', { permanent: false })

      map.fitBounds(L.latLngBounds(latLngs), { padding: [32, 32] })
    }

    // 별 모양 등기 뱃지 마커 (경로 중간 지점)
    const coords = run.track_geojson?.coordinates ?? []
    const midIdx = Math.floor(coords.length / 2)
    const [midLng, midLat] = coords[midIdx] ?? [run.start_lng, run.start_lat]

    const starIcon = L.divIcon({
      html: STAR_SVG,
      className: 'star-badge-icon',
      iconSize: [60, 60],
      iconAnchor: [30, 30],
    })

    L.marker([midLat, midLng], { icon: starIcon })
      .addTo(map)
      .bindTooltip('등기부등본 보기', { direction: 'top', offset: [0, -30] })
      .on('click', onStarClick)

    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [run, onStarClick])

  return <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
}
