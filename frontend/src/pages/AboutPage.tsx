import { motion } from 'framer-motion'
import { BookOpen, Cpu, GraduationCap, Layers, Server } from 'lucide-react'

export function AboutPage() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6"
    >
      <section className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 sm:p-8">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
          <GraduationCap className="h-3.5 w-3.5" />
          <span>University Project – CET311: Analysis and Design of Algorithms</span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-white sm:text-3xl">
          About PathFinder
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-slate-300">
          PathFinder is an educational, full-stack algorithm visualization and benchmarking
          platform built to demonstrate, compare, and analyze classical graph pathfinding and
          maze-generation techniques on 2D weighted and unweighted grids.
        </p>
      </section>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <BookOpen className="h-4 w-4 text-cyan-400" />
            <h2>Project Objectives</h2>
          </div>
          <ul className="list-disc space-y-2 pl-5 text-xs leading-relaxed text-slate-300">
            <li>Model 2D grids with obstacles and weighted terrain as formal graphs G = (V, E).</li>
            <li>Implement independent, well-documented algorithms representing distinct paradigms.</li>
            <li>Visualize real backend execution events step by step without fabricated animations.</li>
            <li>Conduct scientifically fair benchmarks on identical grids and export raw results.</li>
            <li>Contrast theoretical asymptotic complexity with empirical runtime and node counts.</li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <Cpu className="h-4 w-4 text-cyan-400" />
            <h2>Five Distinct Algorithmic Techniques</h2>
          </div>
          <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
            <li>
              <strong className="text-cyan-300">Graph Traversal (BFS):</strong> FIFO queue level-order search; optimal for unweighted graphs.
            </li>
            <li>
              <strong className="text-amber-300">Recursion / Depth-First (DFS):</strong> Recursive backtracking with safe iterative fallback; non-optimal.
            </li>
            <li>
              <strong className="text-emerald-300">Greedy Algorithm (Dijkstra):</strong> Min-heap relaxation of lowest-cost frontier; optimal for weighted graphs.
            </li>
            <li>
              <strong className="text-violet-300">Heuristic Search (A*):</strong> Informed f = g + h search with Manhattan distance.
            </li>
            <li>
              <strong className="text-sky-300">Divide &amp; Conquer (Maze Gen):</strong> Recursive spatial partitioning with reproducible PRNG seeds.
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <Server className="h-4 w-4 text-cyan-400" />
            <h2>Technology Stack</h2>
          </div>
          <div className="grid grid-cols-2 gap-3 text-xs text-slate-300">
            <div>
              <div className="font-semibold text-white">Frontend</div>
              <ul className="mt-1 space-y-1 text-slate-400">
                <li>React 19 + TypeScript</li>
                <li>Vite &amp; Tailwind CSS</li>
                <li>Framer Motion &amp; Recharts</li>
                <li>Lucide React Icons</li>
              </ul>
            </div>
            <div>
              <div className="font-semibold text-white">Backend &amp; QA</div>
              <ul className="mt-1 space-y-1 text-slate-400">
                <li>Python 3 + FastAPI</li>
                <li>Pydantic + Uvicorn</li>
                <li>Pytest &amp; Vitest + RTL</li>
                <li>Playwright E2E</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6 space-y-3">
          <div className="flex items-center gap-2 text-base font-semibold text-white">
            <Layers className="h-4 w-4 text-cyan-400" />
            <h2>Academic Scope &amp; Boundaries</h2>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            The application operates completely locally without external databases or paid APIs.
            All pathfinding and maze generation execute on the Python backend, ensuring
            algorithms are benchmarked in a consistent environment while the React client
            provides interactive editing, step-by-step replay, and CSV/JSON export.
          </p>
        </div>
      </div>
    </motion.div>
  )
}
