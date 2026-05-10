import type { Run, RunsResponse } from './types'

const TOKEN = 'kyro_pat_7w9OCN2aKzkcJhRmezYl0FbBWR3CYDJp8nAyrcLq1Uw'
const BASE = 'https://kyro-hackathon.vercel.app'

const headers = { Authorization: `Bearer ${TOKEN}` }

export async function fetchRuns(limit = 10): Promise<Run[]> {
  const res = await fetch(`${BASE}/api/v1/runs?limit=${limit}`, { headers })
  const data: RunsResponse = await res.json()
  return data.runs
}

export async function fetchRunDetail(id: string): Promise<Run> {
  const res = await fetch(`${BASE}/api/v1/runs/${id}`, { headers })
  return res.json()
}
