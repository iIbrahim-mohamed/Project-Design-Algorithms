import type {
  AlgorithmId,
  AlgorithmResponse,
  BenchmarkResponse,
  Coordinate,
  GridRequestPayload,
  MazeGenerateResponse,
  WeightedCell,
} from '../types/pathfinder'

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? '/api'

async function handleResponse<T>(resp: Response): Promise<T> {
  if (!resp.ok) {
    let message = `Request failed with status ${resp.status}`
    try {
      const data = await resp.json()
      if (typeof data?.detail === 'string') {
        message = data.detail
      } else if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
        message = data.detail[0].msg
      }
    } catch {
      // Fallback to status message if body is not JSON
    }
    throw new Error(message)
  }
  return (await resp.json()) as T
}

export async function checkHealth(): Promise<{ status: string; service: string }> {
  const resp = await fetch(`${API_BASE}/health`)
  return handleResponse(resp)
}

export async function runAlgorithm(
  algorithm: AlgorithmId,
  payload: GridRequestPayload,
): Promise<AlgorithmResponse> {
  const resp = await fetch(`${API_BASE}/algorithms/${algorithm}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  return handleResponse<AlgorithmResponse>(resp)
}

export async function generateMaze(params: {
  rows: number
  cols: number
  seed?: number | null
  start?: Coordinate
  end?: Coordinate
}): Promise<MazeGenerateResponse> {
  const resp = await fetch(`${API_BASE}/maze/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  return handleResponse<MazeGenerateResponse>(resp)
}

export async function runBenchmarkComparison(params: {
  rows: number
  cols: number
  start: Coordinate
  end: Coordinate
  obstacles: Coordinate[]
  weights: WeightedCell[]
  algorithms: AlgorithmId[]
}): Promise<BenchmarkResponse> {
  const resp = await fetch(`${API_BASE}/benchmark/compare`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  return handleResponse<BenchmarkResponse>(resp)
}

export async function exportBenchmark(params: {
  format: 'csv' | 'json'
  grid_summary: Record<string, unknown>
  results: unknown[]
}): Promise<Blob> {
  const resp = await fetch(`${API_BASE}/export`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  })
  if (!resp.ok) {
    let message = `Export failed with status ${resp.status}`
    try {
      const data = await resp.json()
      if (typeof data?.detail === 'string') message = data.detail
    } catch {
      // ignore
    }
    throw new Error(message)
  }
  return await resp.blob()
}
