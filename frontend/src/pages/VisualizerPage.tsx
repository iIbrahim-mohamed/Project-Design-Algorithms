import { motion } from 'framer-motion'
import {
  AlertCircle,
  BrickWall,
  Eraser,
  Flag,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  SkipForward,
  Square,
  Trash2,
  Weight,
  Zap,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { InteractiveGrid, coordKey } from '../components/InteractiveGrid'
import { generateMaze, runAlgorithm } from '../services/api'
import type {
  AlgorithmEvent,
  AlgorithmId,
  AlgorithmResponse,
  BrushMode,
  Coordinate,
  ExperimentRecord,
  PlaybackStatus,
  SharedGridState,
} from '../types/pathfinder'

interface VisualizerPageProps {
  gridState: SharedGridState
  onGridChange: (next: SharedGridState) => void
  onRecordExperiment: (exp: ExperimentRecord) => void
}

const ALGO_OPTIONS: { id: AlgorithmId; label: string; badge: string }[] = [
  { id: 'bfs', label: 'Breadth-First Search (BFS)', badge: 'Queue / Unweighted' },
  { id: 'dfs', label: 'Depth-First Search (DFS)', badge: 'Recursive / Non-Optimal' },
  { id: 'dijkstra', label: "Dijkstra's Algorithm", badge: 'Greedy / Weighted' },
  { id: 'astar', label: 'A* Search (Manhattan)', badge: 'Heuristic / Optimal' },
]

export function VisualizerPage({
  gridState,
  onGridChange,
  onRecordExperiment,
}: VisualizerPageProps) {
  const [selectedAlgo, setSelectedAlgo] = useState<AlgorithmId>('astar')
  const [brushMode, setBrushMode] = useState<BrushMode>('wall')
  const [paintWeight, setPaintWeight] = useState<number>(5)
  const [mazeSeed, setMazeSeed] = useState<string>('')
  const [speedMs, setSpeedMs] = useState<number>(25)

  const [status, setStatus] = useState<PlaybackStatus>('idle')
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  const [response, setResponse] = useState<AlgorithmResponse | null>(null)
  const [eventIndex, setEventIndex] = useState<number>(0)
  const [visitedSet, setVisitedSet] = useState<Set<string>>(new Set())
  const [frontierSet, setFrontierSet] = useState<Set<string>>(new Set())
  const [pathSet, setPathSet] = useState<Set<string>>(new Set())
  const [currentNode, setCurrentNode] = useState<Coordinate | null>(null)
  const [activeEvent, setActiveEvent] = useState<AlgorithmEvent | null>(null)

  const timerRef = useRef<number | null>(null)

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
  }, [])

  const resetVisualization = useCallback(() => {
    clearTimer()
    setStatus('idle')
    setResponse(null)
    setEventIndex(0)
    setVisitedSet(new Set())
    setFrontierSet(new Set())
    setPathSet(new Set())
    setCurrentNode(null)
    setActiveEvent(null)
    setErrorMsg(null)
  }, [clearTimer])

  const applyEventAt = useCallback((res: AlgorithmResponse, idx: number) => {
    if (idx >= res.events.length) {
      const finalPath = new Set<string>()
      for (const p of res.path) finalPath.add(coordKey(p.row, p.col))
      setPathSet(finalPath)
      setCurrentNode(null)
      setStatus('completed')
      return
    }

    const ev = res.events[idx]
    const key = coordKey(ev.node.row, ev.node.col)
    setActiveEvent(ev)

    if (ev.type === 'discover') {
      setFrontierSet((prev) => {
        const next = new Set(prev)
        next.add(key)
        return next
      })
    } else if (ev.type === 'explore') {
      setFrontierSet((prev) => {
        const next = new Set(prev)
        next.delete(key)
        return next
      })
      setVisitedSet((prev) => {
        const next = new Set(prev)
        next.add(key)
        return next
      })
      setCurrentNode(ev.node)
    } else if (ev.type === 'goal_found') {
      setCurrentNode(ev.node)
    }
    setEventIndex(idx + 1)
  }, [])

  // Drive animation loop when playing
  useEffect(() => {
    if (status !== 'playing' || !response) return

    if (eventIndex >= response.events.length) {
      applyEventAt(response, eventIndex)
      return
    }

    timerRef.current = window.setTimeout(() => {
      applyEventAt(response, eventIndex)
    }, speedMs)

    return () => clearTimer()
  }, [status, response, eventIndex, speedMs, applyEventAt, clearTimer])

  const executeRun = async (instant: boolean) => {
    resetVisualization()
    setLoading(true)
    try {
      const res = await runAlgorithm(selectedAlgo, {
        rows: gridState.rows,
        cols: gridState.cols,
        start: gridState.start,
        end: gridState.end,
        obstacles: gridState.obstacles,
        weights: gridState.weights,
        include_events: !instant,
      })
      setResponse(res)

      onRecordExperiment({
        id: `${Date.now()}-${selectedAlgo}`,
        timestamp: new Date().toLocaleTimeString(),
        algorithm: selectedAlgo,
        gridSize: `${gridState.rows}x${gridState.cols}`,
        found: res.metrics.found,
        nodesVisited: res.metrics.nodes_visited,
        pathLength: res.metrics.path_length,
        totalCost: res.metrics.total_cost,
        executionTimeMs: res.metrics.execution_time_ms,
      })

      if (instant || res.events.length === 0) {
        const vSet = new Set<string>()
        for (const v of res.visited_order) vSet.add(coordKey(v.row, v.col))
        const pSet = new Set<string>()
        for (const p of res.path) pSet.add(coordKey(p.row, p.col))
        setVisitedSet(vSet)
        setPathSet(pSet)
        setStatus('completed')
      } else {
        setStatus('playing')
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to execute algorithm.')
    } finally {
      setLoading(false)
    }
  }

  const handleStepForward = async () => {
    if (!response) {
      setLoading(true)
      setErrorMsg(null)
      try {
        const res = await runAlgorithm(selectedAlgo, {
          rows: gridState.rows,
          cols: gridState.cols,
          start: gridState.start,
          end: gridState.end,
          obstacles: gridState.obstacles,
          weights: gridState.weights,
          include_events: true,
        })
        setResponse(res)
        setStatus('paused')
        if (res.events.length > 0) {
          applyEventAt(res, 0)
        } else {
          setStatus('completed')
        }
      } catch (err) {
        setErrorMsg(err instanceof Error ? err.message : 'Failed to step algorithm.')
      } finally {
        setLoading(false)
      }
      return
    }

    if (status === 'playing') setStatus('paused')
    applyEventAt(response, eventIndex)
  }

  const handleGenerateMaze = async () => {
    resetVisualization()
    setLoading(true)
    try {
      const parsedSeed = mazeSeed.trim() !== '' ? Number(mazeSeed.trim()) : null
      if (parsedSeed !== null && !Number.isInteger(parsedSeed)) {
        throw new Error('Maze seed must be an integer.')
      }
      const maze = await generateMaze({
        rows: gridState.rows,
        cols: gridState.cols,
        seed: parsedSeed,
        start: gridState.start,
        end: gridState.end,
      })
      onGridChange({
        ...gridState,
        start: maze.start,
        end: maze.end,
        obstacles: maze.obstacles,
        weights: [],
      })
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to generate maze.')
    } finally {
      setLoading(false)
    }
  }

  const handleDimensionChange = (nextRows: number, nextCols: number) => {
    resetVisualization()
    const clampedRows = Math.max(5, Math.min(40, nextRows))
    const clampedCols = Math.max(5, Math.min(60, nextCols))

    const nextStart = {
      row: Math.min(gridState.start.row, clampedRows - 1),
      col: Math.min(gridState.start.col, clampedCols - 1),
    }
    let nextEnd = {
      row: Math.min(gridState.end.row, clampedRows - 1),
      col: Math.min(gridState.end.col, clampedCols - 1),
    }
    if (nextStart.row === nextEnd.row && nextStart.col === nextEnd.col) {
      nextEnd = { row: clampedRows - 1, col: clampedCols - 1 }
    }

    onGridChange({
      rows: clampedRows,
      cols: clampedCols,
      start: nextStart,
      end: nextEnd,
      obstacles: gridState.obstacles.filter(
        (o) =>
          o.row < clampedRows &&
          o.col < clampedCols &&
          !(o.row === nextStart.row && o.col === nextStart.col) &&
          !(o.row === nextEnd.row && o.col === nextEnd.col),
      ),
      weights: gridState.weights.filter((w) => w.row < clampedRows && w.col < clampedCols),
    })
  }

  const progressPct = useMemo(() => {
    if (!response) return 0
    if (status === 'completed') return 100
    if (response.events.length === 0) return 0
    return Math.min(100, Math.round((eventIndex / response.events.length) * 100))
  }, [response, eventIndex, status])

  const isAnimating = status === 'playing' || status === 'paused'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-5"
    >
      {/* Top Control Bar */}
      <div className="grid gap-4 rounded-2xl border border-slate-800 bg-[#0b1324] p-4 lg:grid-cols-12">
        {/* Algorithm & Playback */}
        <div className="space-y-3 lg:col-span-5">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Pathfinding Algorithm
          </label>
          <select
            aria-label="Select Algorithm"
            value={selectedAlgo}
            disabled={loading || status === 'playing'}
            onChange={(e) => {
              resetVisualization()
              setSelectedAlgo(e.target.value as AlgorithmId)
            }}
            className="w-full rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-white focus:border-cyan-500 focus:outline-none"
          >
            {ALGO_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label} — {opt.badge}
              </option>
            ))}
          </select>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {status === 'idle' || status === 'completed' ? (
              <button
                type="button"
                disabled={loading}
                onClick={() => executeRun(false)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-cyan-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Visualize</span>
              </button>
            ) : status === 'playing' ? (
              <button
                type="button"
                onClick={() => setStatus('paused')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-amber-400"
              >
                <Pause className="h-3.5 w-3.5" />
                <span>Pause</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setStatus('playing')}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <Play className="h-3.5 w-3.5" />
                <span>Resume</span>
              </button>
            )}

            <button
              type="button"
              disabled={loading || status === 'completed'}
              onClick={handleStepForward}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 disabled:opacity-40"
            >
              <SkipForward className="h-3.5 w-3.5" />
              <span>Step</span>
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={() => executeRun(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 disabled:opacity-40"
              title="Run without animation delay"
            >
              <Zap className="h-3.5 w-3.5 text-amber-400" />
              <span>Instant</span>
            </button>

            {isAnimating && (
              <button
                type="button"
                onClick={resetVisualization}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-300 transition hover:bg-rose-500/20"
              >
                <Square className="h-3.5 w-3.5" />
                <span>Stop</span>
              </button>
            )}

            <button
              type="button"
              onClick={resetVisualization}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/60 px-3 py-2 text-xs font-medium text-slate-300 transition hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset Path</span>
            </button>
          </div>
        </div>

        {/* Drawing Tools */}
        <div className="space-y-3 lg:col-span-4">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Grid Brush &amp; Weights
          </label>
          <div className="flex flex-wrap gap-1.5">
            <BrushButton
              active={brushMode === 'wall'}
              onClick={() => setBrushMode('wall')}
              icon={BrickWall}
              label="Wall"
            />
            <BrushButton
              active={brushMode === 'erase'}
              onClick={() => setBrushMode('erase')}
              icon={Eraser}
              label="Erase"
            />
            <BrushButton
              active={brushMode === 'weight'}
              onClick={() => setBrushMode('weight')}
              icon={Weight}
              label={`Weight (${paintWeight})`}
            />
            <BrushButton
              active={brushMode === 'start'}
              onClick={() => setBrushMode('start')}
              icon={MapPin}
              label="Start"
            />
            <BrushButton
              active={brushMode === 'end'}
              onClick={() => setBrushMode('end')}
              icon={Flag}
              label="End"
            />
          </div>

          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
            <label className="flex items-center gap-2">
              <span className="text-slate-400">Cell Weight:</span>
              <input
                type="range"
                min={2}
                max={20}
                value={paintWeight}
                onChange={(e) => setPaintWeight(Number(e.target.value))}
                className="w-24 accent-amber-400"
              />
              <span className="w-5 font-mono text-amber-300">{paintWeight}</span>
            </label>

            <label className="flex items-center gap-2">
              <span className="text-slate-400">Delay:</span>
              <input
                type="range"
                min={5}
                max={120}
                step={5}
                value={speedMs}
                onChange={(e) => setSpeedMs(Number(e.target.value))}
                className="w-24 accent-cyan-400"
              />
              <span className="w-10 font-mono text-cyan-300">{speedMs}ms</span>
            </label>
          </div>
        </div>

        {/* Grid & Maze Controls */}
        <div className="space-y-3 lg:col-span-3">
          <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
            Dimensions &amp; Maze
          </label>
          <div className="flex items-center gap-2 text-xs">
            <label className="flex items-center gap-1 text-slate-300">
              <span>R:</span>
              <input
                type="number"
                min={5}
                max={40}
                value={gridState.rows}
                disabled={isAnimating}
                onChange={(e) => handleDimensionChange(Number(e.target.value), gridState.cols)}
                className="w-14 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white"
              />
            </label>
            <label className="flex items-center gap-1 text-slate-300">
              <span>C:</span>
              <input
                type="number"
                min={5}
                max={60}
                value={gridState.cols}
                disabled={isAnimating}
                onChange={(e) => handleDimensionChange(gridState.rows, Number(e.target.value))}
                className="w-14 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-white"
              />
            </label>
            <input
              type="text"
              placeholder="Seed (opt)"
              value={mazeSeed}
              onChange={(e) => setMazeSeed(e.target.value)}
              className="w-24 rounded-lg border border-slate-700 bg-slate-900 px-2 py-1 text-xs text-white placeholder:text-slate-500"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={loading || isAnimating}
              onClick={handleGenerateMaze}
              className="inline-flex items-center gap-1.5 rounded-xl border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-300 transition hover:bg-cyan-500/20 disabled:opacity-40"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Generate Maze</span>
            </button>

            <button
              type="button"
              disabled={isAnimating}
              onClick={() => {
                resetVisualization()
                onGridChange({ ...gridState, obstacles: [], weights: [] })
              }}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/40 hover:text-rose-300 disabled:opacity-40"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Clear Grid</span>
            </button>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Main Grid + Live Telemetry Sidebar */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="lg:col-span-9">
          <InteractiveGrid
            rows={gridState.rows}
            cols={gridState.cols}
            start={gridState.start}
            end={gridState.end}
            obstacles={gridState.obstacles}
            weights={gridState.weights}
            visitedSet={visitedSet}
            frontierSet={frontierSet}
            pathSet={pathSet}
            currentNode={currentNode}
            brushMode={brushMode}
            paintWeight={paintWeight}
            disabled={status === 'playing'}
            onUpdateGrid={(partial) => {
              if (status !== 'idle') resetVisualization()
              onGridChange({
                ...gridState,
                ...partial,
              })
            }}
          />
        </div>

        {/* Live Telemetry */}
        <aside className="space-y-4 rounded-2xl border border-slate-800 bg-[#0b1324] p-4 lg:col-span-3">
          <div>
            <h2 className="text-sm font-semibold text-white">Live Execution Telemetry</h2>
            <p className="text-[11px] text-slate-400">Real-time backend event stream</p>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Progress</span>
              <span className="font-mono text-cyan-300">{progressPct}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-150"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <dl className="grid grid-cols-2 gap-3 text-xs">
            <MetricBox
              label="Current Node"
              value={currentNode ? `(${currentNode.row}, ${currentNode.col})` : '—'}
            />
            <MetricBox label="Frontier Size" value={String(frontierSet.size)} />
            <MetricBox label="Visited (Live)" value={String(visitedSet.size)} />
            <MetricBox
              label="Path Length"
              value={response ? String(response.metrics.path_length) : '—'}
            />
            <MetricBox
              label="Total Cost"
              value={response ? String(response.metrics.total_cost) : '—'}
            />
            <MetricBox
              label="Runtime"
              value={response ? `${response.metrics.execution_time_ms.toFixed(3)} ms` : '—'}
            />
            <MetricBox
              label="Max Frontier"
              value={response ? String(response.metrics.max_frontier_size) : '—'}
            />
            <MetricBox
              label="Peak Memory"
              value={response ? `${response.metrics.memory_peak_kb} KB` : '—'}
            />
          </dl>

          {activeEvent && (activeEvent.g_score !== null || activeEvent.f_score !== null) && (
            <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-xs">
              <div className="mb-1.5 font-semibold text-slate-300">Active Node Scores</div>
              <div className="flex justify-between text-slate-400">
                <span>g(n): {activeEvent.g_score ?? '—'}</span>
                <span>h(n): {activeEvent.h_score ?? '—'}</span>
                <span>f(n): {activeEvent.f_score ?? '—'}</span>
              </div>
            </div>
          )}

          {response && !response.metrics.found && status === 'completed' && (
            <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200">
              Destination is unreachable from the start node under current obstacles.
            </div>
          )}

          {response?.notes && (
            <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 p-3 text-[11px] leading-relaxed text-blue-200">
              {response.notes}
            </div>
          )}
        </aside>
      </div>
    </motion.div>
  )
}

function BrushButton({
  active,
  onClick,
  icon: Icon,
  label,
}: {
  active: boolean
  onClick: () => void
  icon: typeof BrickWall
  label: string
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
        active
          ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/50'
          : 'border border-slate-800 bg-slate-900/70 text-slate-400 hover:text-slate-200'
      }`}
    >
      <Icon className="h-3.5 w-3.5" />
      <span>{label}</span>
    </button>
  )
}

function MetricBox({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-800/80 bg-slate-900/60 p-2.5">
      <dt className="text-[10px] uppercase tracking-wider text-slate-400">{label}</dt>
      <dd className="mt-1 font-mono text-sm font-semibold text-white">{value}</dd>
    </div>
  )
}
