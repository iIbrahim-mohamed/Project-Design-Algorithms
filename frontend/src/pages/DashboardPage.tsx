import { motion } from 'framer-motion'
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Cpu,
  Grid3X3,
  Layers,
  Play,
  Sparkles,
  Timer,
} from 'lucide-react'
import { ALGORITHMS_CATALOG } from '../data/algorithmsCatalog'
import type { AppPage, ExperimentRecord } from '../types/pathfinder'

interface DashboardPageProps {
  experiments: ExperimentRecord[]
  onNavigate: (page: AppPage) => void
}

export function DashboardPage({ experiments, onNavigate }: DashboardPageProps) {
  const totalRuns = experiments.length
  const avgTime =
    totalRuns > 0
      ? (experiments.reduce((acc, e) => acc + e.executionTimeMs, 0) / totalRuns).toFixed(3)
      : '—'
  const avgVisited =
    totalRuns > 0
      ? Math.round(experiments.reduce((acc, e) => acc + e.nodesVisited, 0) / totalRuns)
      : '—'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-8"
    >
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-br from-[#0d1930] via-[#091224] to-[#060b16] p-6 sm:p-8 shadow-xl">
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>CET311 – Analysis and Design of Algorithms</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            PathFinder – Intelligent Pathfinding &amp; Algorithm Visualizer
          </h1>
          <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
            Design custom weighted grids and Divide &amp; Conquer mazes, watch real Python-executed
            search algorithms explore step by step, and benchmark multiple distinct algorithmic
            techniques under controlled, scientifically fair conditions.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('visualizer')}
              className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-400"
            >
              <Play className="h-4 w-4" />
              <span>Launch Visualizer</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('comparison')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-4 py-2.5 text-sm font-semibold text-slate-200 transition hover:border-cyan-500/50 hover:text-white"
            >
              <BarChart3 className="h-4 w-4 text-cyan-400" />
              <span>Compare Algorithms</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('explorer')}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-800 bg-slate-900/40 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
            >
              <BookOpen className="h-4 w-4 text-slate-400" />
              <span>Study Complexity</span>
            </button>
          </div>
        </div>
      </section>

      {/* Statistics Overview */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Cpu}
          label="Algorithmic Techniques"
          value="5 Distinct"
          sub="Traversal, Recursion, Greedy, Heuristic, D&C"
        />
        <StatCard
          icon={Grid3X3}
          label="Recorded Experiments"
          value={String(totalRuns)}
          sub="Executed in current session"
        />
        <StatCard
          icon={Timer}
          label="Avg Execution Time"
          value={totalRuns > 0 ? `${avgTime} ms` : 'No runs yet'}
          sub="Backend wall-clock measurement"
        />
        <StatCard
          icon={Layers}
          label="Avg Nodes Visited"
          value={String(avgVisited)}
          sub="Across recorded runs"
        />
      </section>

      {/* Algorithm Overview */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-white">Implemented Algorithms &amp; Techniques</h2>
            <p className="text-xs text-slate-400">
              Each algorithm implements a genuinely distinct paradigm rather than a trivial variation.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('explorer')}
            className="inline-flex items-center gap-1 text-xs font-medium text-cyan-400 hover:text-cyan-300"
          >
            <span>Open Explorer</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {ALGORITHMS_CATALOG.map((algo) => (
            <div
              key={algo.id}
              className="flex flex-col justify-between rounded-xl border border-slate-800/90 bg-[#0b1324] p-5 transition hover:border-cyan-500/40"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-semibold text-white">{algo.name}</h3>
                </div>
                <span className="inline-block rounded-md border border-blue-500/30 bg-blue-500/10 px-2 py-0.5 text-[11px] font-medium text-blue-300">
                  {algo.technique}
                </span>
                <p className="text-xs leading-relaxed text-slate-400">{algo.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800/80 pt-3 text-xs">
                <span className="font-mono text-cyan-300">{algo.timeComplexity}</span>
                <span className="text-slate-400">Space: {algo.spaceComplexity}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Experiments */}
      <section className="rounded-xl border border-slate-800 bg-[#0b1324] p-5">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-white">Recent Experiments</h2>
            <p className="text-xs text-slate-400">
              Live log of actual algorithm executions from Visualizer and Comparison.
            </p>
          </div>
        </div>

        {experiments.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-800 py-8 text-center text-sm text-slate-400">
            No experiments recorded yet. Run an algorithm in the{' '}
            <button
              type="button"
              onClick={() => onNavigate('visualizer')}
              className="font-medium text-cyan-400 underline underline-offset-4 hover:text-cyan-300"
            >
              Visualizer
            </button>{' '}
            to see real execution metrics here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400">
                  <th className="pb-2 font-medium">Time</th>
                  <th className="pb-2 font-medium">Algorithm</th>
                  <th className="pb-2 font-medium">Grid</th>
                  <th className="pb-2 font-medium">Status</th>
                  <th className="pb-2 font-medium">Visited</th>
                  <th className="pb-2 font-medium">Path Len</th>
                  <th className="pb-2 font-medium">Total Cost</th>
                  <th className="pb-2 font-medium">Runtime (ms)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {experiments.slice(0, 8).map((exp) => (
                  <tr key={exp.id} className="text-slate-200">
                    <td className="py-2.5 text-slate-400">{exp.timestamp}</td>
                    <td className="py-2.5 font-semibold uppercase text-cyan-300">{exp.algorithm}</td>
                    <td className="py-2.5">{exp.gridSize}</td>
                    <td className="py-2.5">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                          exp.found
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}
                      >
                        {exp.found ? 'Found' : 'Unreachable'}
                      </span>
                    </td>
                    <td className="py-2.5">{exp.nodesVisited}</td>
                    <td className="py-2.5">{exp.pathLength}</td>
                    <td className="py-2.5">{exp.totalCost}</td>
                    <td className="py-2.5 font-mono">{exp.executionTimeMs.toFixed(4)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </motion.div>
  )
}

function StatCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: typeof Cpu
  label: string
  value: string
  sub: string
}) {
  return (
    <div className="rounded-xl border border-slate-800 bg-[#0b1324] p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-slate-400">{label}</span>
        <Icon className="h-4 w-4 text-cyan-400" />
      </div>
      <div className="mt-2 text-2xl font-bold text-white">{value}</div>
      <div className="mt-1 text-[11px] text-slate-400">{sub}</div>
    </div>
  )
}
