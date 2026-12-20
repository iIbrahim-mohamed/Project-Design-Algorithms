import { motion } from 'framer-motion'
import {
  AlertCircle,
  BarChart3,
  Download,
  FileJson,
  Info,
  Play,
  Trophy,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { exportBenchmark, runBenchmarkComparison } from '../services/api'
import type {
  AlgorithmId,
  AlgorithmMetrics,
  BenchmarkResponse,
  ExperimentRecord,
  SharedGridState,
} from '../types/pathfinder'

interface ComparisonPageProps {
  gridState: SharedGridState
  onRecordExperiment: (exp: ExperimentRecord) => void
}

type RankMetric =
  | 'execution_time_ms'
  | 'nodes_visited'
  | 'path_length'
  | 'total_cost'
  | 'max_frontier_size'
  | 'memory_peak_kb'

const ALGO_LIST: { id: AlgorithmId; label: string }[] = [
  { id: 'bfs', label: 'BFS' },
  { id: 'dfs', label: 'DFS' },
  { id: 'dijkstra', label: 'Dijkstra' },
  { id: 'astar', label: 'A*' },
]

const RANK_METRICS: { key: RankMetric; label: string; unit: string }[] = [
  { key: 'nodes_visited', label: 'Nodes Visited', unit: 'nodes' },
  { key: 'execution_time_ms', label: 'Execution Time', unit: 'ms' },
  { key: 'total_cost', label: 'Total Path Cost', unit: 'cost' },
  { key: 'path_length', label: 'Path Length', unit: 'steps' },
  { key: 'max_frontier_size', label: 'Max Frontier Size', unit: 'nodes' },
  { key: 'memory_peak_kb', label: 'Peak Memory', unit: 'KB' },
]

export function ComparisonPage({ gridState, onRecordExperiment }: ComparisonPageProps) {
  const [selectedAlgos, setSelectedAlgos] = useState<AlgorithmId[]>([
    'bfs',
    'dfs',
    'dijkstra',
    'astar',
  ])
  const [rankMetric, setRankMetric] = useState<RankMetric>('nodes_visited')
  const [loading, setLoading] = useState(false)
  const [exporting, setExporting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  const [benchmark, setBenchmark] = useState<BenchmarkResponse | null>(null)

  const toggleAlgo = (id: AlgorithmId) => {
    setSelectedAlgos((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((a) => a !== id)
          : prev
        : [...prev, id],
    )
  }

  const handleRunBenchmark = async () => {
    setLoading(true)
    setErrorMsg(null)
    try {
      const res = await runBenchmarkComparison({
        rows: gridState.rows,
        cols: gridState.cols,
        start: gridState.start,
        end: gridState.end,
        obstacles: gridState.obstacles,
        weights: gridState.weights,
        algorithms: selectedAlgos,
      })
      setBenchmark(res)
      for (const m of res.results) {
        onRecordExperiment({
          id: `${Date.now()}-${m.algorithm}`,
          timestamp: new Date().toLocaleTimeString(),
          algorithm: m.algorithm as AlgorithmId,
          gridSize: `${res.grid_rows}x${res.grid_cols}`,
          found: m.found,
          nodesVisited: m.nodes_visited,
          pathLength: m.path_length,
          totalCost: m.total_cost,
          executionTimeMs: m.execution_time_ms,
        })
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to run benchmark comparison.')
    } finally {
      setLoading(false)
    }
  }

  const handleExport = async (format: 'csv' | 'json') => {
    if (!benchmark) return
    setExporting(true)
    setErrorMsg(null)
    try {
      const blob = await exportBenchmark({
        format,
        grid_summary: {
          rows: benchmark.grid_rows,
          cols: benchmark.grid_cols,
          obstacles: benchmark.obstacle_count,
          weighted_cells: benchmark.weighted_cell_count,
        },
        results: benchmark.results,
      })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `pathfinder_benchmark.${format}`
      document.body.appendChild(a)
      a.click()
      a.remove()
      URL.revokeObjectURL(url)
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Export failed.')
    } finally {
      setExporting(false)
    }
  }

  const rankedResults = useMemo(() => {
    if (!benchmark) return []
    const copy = [...benchmark.results]
    copy.sort((a: AlgorithmMetrics, b: AlgorithmMetrics) => {
      if (a.found !== b.found) return a.found ? -1 : 1
      return Number(a[rankMetric]) - Number(b[rankMetric])
    })
    return copy
  }, [benchmark, rankMetric])

  const chartData = useMemo(() => {
    if (!benchmark) return []
    return benchmark.results.map((r) => ({
      name: r.algorithm.toUpperCase(),
      nodesVisited: r.nodes_visited,
      maxFrontier: r.max_frontier_size,
      runtimeMs: r.execution_time_ms,
      pathLength: r.path_length,
      totalCost: r.total_cost,
    }))
  }, [benchmark])

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      {/* Controls Header */}
      <section className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white">Algorithm Comparison Dashboard</h1>
            <p className="mt-1 text-xs text-slate-400">
              Executes selected algorithms independently on the exact same{' '}
              <span className="font-mono text-cyan-300">
                {gridState.rows}x{gridState.cols}
              </span>{' '}
              grid ({gridState.obstacles.length} obstacles, {gridState.weights.length} weighted
              cells) without animation overhead.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={loading}
              onClick={handleRunBenchmark}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" />
              <span>{loading ? 'Benchmarking...' : 'Run Benchmark'}</span>
            </button>

            <button
              type="button"
              disabled={!benchmark || exporting}
              onClick={() => handleExport('csv')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 disabled:opacity-40"
            >
              <Download className="h-3.5 w-3.5 text-emerald-400" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              disabled={!benchmark || exporting}
              onClick={() => handleExport('json')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-cyan-500/50 disabled:opacity-40"
            >
              <FileJson className="h-3.5 w-3.5 text-amber-400" />
              <span>Export JSON</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-800/80 pt-4">
          <span className="text-xs font-medium text-slate-400">Algorithms to compare:</span>
          {ALGO_LIST.map((algo) => {
            const active = selectedAlgos.includes(algo.id)
            return (
              <button
                key={algo.id}
                type="button"
                onClick={() => toggleAlgo(algo.id)}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-300 ring-1 ring-cyan-500/50'
                    : 'border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200'
                }`}
              >
                {algo.label}
              </button>
            )
          })}
        </div>
      </section>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-200"
        >
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {!benchmark ? (
        <div className="rounded-2xl border border-dashed border-slate-800 bg-[#0b1324]/50 p-12 text-center">
          <BarChart3 className="mx-auto h-10 w-10 text-slate-600" />
          <h2 className="mt-3 text-base font-semibold text-slate-200">
            Ready to Benchmark
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-slate-400">
            Click &ldquo;Run Benchmark&rdquo; to execute the selected algorithms on your current
            grid and inspect measured runtime, visited nodes, path cost, and rankings.
          </p>
        </div>
      ) : (
        <>
          {/* Scientific Disclaimer */}
          <div className="flex items-start gap-2.5 rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-xs text-blue-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-blue-400" />
            <span>{benchmark.disclaimer}</span>
          </div>

          {/* Rankings */}
          <section className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-400" />
                <h2 className="text-base font-semibold text-white">Algorithm Rankings</h2>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="text-slate-400">Rank by:</span>
                <select
                  aria-label="Rank metric"
                  value={rankMetric}
                  onChange={(e) => setRankMetric(e.target.value as RankMetric)}
                  className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-white"
                >
                  {RANK_METRICS.map((m) => (
                    <option key={m.key} value={m.key}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {rankedResults.map((item, idx) => {
                const meta = RANK_METRICS.find((m) => m.key === rankMetric)!
                return (
                  <div
                    key={item.algorithm}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-cyan-400">#{idx + 1}</span>
                      <span className="text-[11px] uppercase text-slate-400">
                        {item.found ? 'Found' : 'Unreachable'}
                      </span>
                    </div>
                    <div className="mt-1 text-lg font-bold uppercase text-white">
                      {item.algorithm}
                    </div>
                    <div className="mt-2 font-mono text-sm text-amber-300">
                      {item[rankMetric]} {meta.unit}
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Charts */}
          <section className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
              <h3 className="mb-4 text-sm font-semibold text-white">
                Search Space: Nodes Visited &amp; Max Frontier
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '0.75rem',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="nodesVisited" name="Nodes Visited" fill="#22d3ee" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                    <Bar dataKey="maxFrontier" name="Max Frontier" fill="#3b82f6" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
              <h3 className="mb-4 text-sm font-semibold text-white">
                Solution Quality: Path Length &amp; Total Cost
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                    <YAxis stroke="#94a3b8" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '0.75rem',
                        fontSize: '12px',
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Bar dataKey="pathLength" name="Path Length" fill="#facc15" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                    <Bar dataKey="totalCost" name="Total Cost" fill="#10b981" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          {/* Comparison Table */}
          <section className="rounded-2xl border border-slate-800 bg-[#0b1324] p-5">
            <h2 className="mb-4 text-base font-semibold text-white">Detailed Metrics Table</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="pb-2.5 font-medium">Algorithm</th>
                    <th className="pb-2.5 font-medium">Technique</th>
                    <th className="pb-2.5 font-medium">Runtime (ms)</th>
                    <th className="pb-2.5 font-medium">Nodes Visited</th>
                    <th className="pb-2.5 font-medium">Path Length</th>
                    <th className="pb-2.5 font-medium">Total Cost</th>
                    <th className="pb-2.5 font-medium">Max Frontier</th>
                    <th className="pb-2.5 font-medium">Memory (KB)</th>
                    <th className="pb-2.5 font-medium">Optimal?</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {benchmark.results.map((r) => (
                    <tr key={r.algorithm} className="text-slate-200">
                      <td className="py-3 font-bold uppercase text-cyan-300">{r.algorithm}</td>
                      <td className="py-3 text-slate-400">{r.technique}</td>
                      <td className="py-3 font-mono">{r.execution_time_ms.toFixed(4)}</td>
                      <td className="py-3">{r.nodes_visited}</td>
                      <td className="py-3">{r.path_length}</td>
                      <td className="py-3">{r.total_cost}</td>
                      <td className="py-3">{r.max_frontier_size}</td>
                      <td className="py-3 font-mono">{r.memory_peak_kb}</td>
                      <td className="py-3">
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                            r.guarantees_optimal
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-amber-500/15 text-amber-300'
                          }`}
                        >
                          {r.guarantees_optimal ? 'Yes' : 'No'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </motion.div>
  )
}
