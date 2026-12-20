export type AlgorithmId = 'bfs' | 'dfs' | 'dijkstra' | 'astar'

export interface Coordinate {
  row: number
  col: number
}

export interface WeightedCell {
  row: number
  col: number
  weight: number
}

export interface GridRequestPayload {
  rows: number
  cols: number
  start: Coordinate
  end: Coordinate
  obstacles: Coordinate[]
  weights: WeightedCell[]
  include_events: boolean
}

export interface AlgorithmEvent {
  step: number
  type: 'discover' | 'explore' | 'goal_found'
  node: Coordinate
  frontier_size: number
  g_score: number | null
  h_score: number | null
  f_score: number | null
}

export interface AlgorithmMetrics {
  algorithm: string
  technique: string
  found: boolean
  nodes_visited: number
  path_length: number
  total_cost: number
  max_frontier_size: number
  execution_time_ms: number
  memory_peak_kb: number
  weighted_aware: boolean
  guarantees_optimal: boolean
  execution_mode: string
}

export interface AlgorithmResponse {
  metrics: AlgorithmMetrics
  path: Coordinate[]
  visited_order: Coordinate[]
  events: AlgorithmEvent[]
  notes: string | null
}

export interface MazeGenerateResponse {
  rows: number
  cols: number
  seed: number
  start: Coordinate
  end: Coordinate
  obstacles: Coordinate[]
  technique: string
  recurrence: string
  complexity: string
}

export interface BenchmarkResponse {
  grid_rows: number
  grid_cols: number
  obstacle_count: number
  weighted_cell_count: number
  has_weights: boolean
  results: AlgorithmMetrics[]
  paths: Record<string, Coordinate[]>
  disclaimer: string
}

export type BrushMode = 'wall' | 'erase' | 'weight' | 'start' | 'end'

export type PlaybackStatus = 'idle' | 'playing' | 'paused' | 'completed'

export interface ExperimentRecord {
  id: string
  timestamp: string
  algorithm: AlgorithmId
  gridSize: string
  found: boolean
  nodesVisited: number
  pathLength: number
  totalCost: number
  executionTimeMs: number
}

export type AppPage = 'dashboard' | 'visualizer' | 'comparison' | 'explorer' | 'about'

export interface SharedGridState {
  rows: number
  cols: number
  start: Coordinate
  end: Coordinate
  obstacles: Coordinate[]
  weights: WeightedCell[]
}
