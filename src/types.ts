export interface Split {
  split_index: number
  distance_m: number
  duration_s: number
  avg_pace_s_km: number
  elevation_gain_m: number
  elevation_loss_m: number
}

export interface Run {
  id: string
  user_id: string
  title: string
  description: string | null
  started_at: string
  ended_at: string
  created_at: string
  distance_m: number
  duration_s: number
  avg_pace_s_km: number
  calories: number
  area_m2: number
  stolen_area_m2: number
  stolen_territory_count: number
  net_territory_gain_m2: number
  place_country_code: string
  place_region_label: string
  place_display_label: string
  audience: string
  elevation_gain_m: number
  elevation_loss_m: number
  start_lat: number
  start_lng: number
  track_geojson?: {
    type: 'LineString'
    coordinates: [number, number][]
  }
  splits?: Split[]
}

export interface RunsResponse {
  runs: Run[]
  next_cursor: string
}
