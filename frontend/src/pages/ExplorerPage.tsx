import { motion } from 'framer-motion'
import { CheckCircle2, Code2, Cpu, XCircle } from 'lucide-react'
import { useState } from 'react'
import { ALGORITHMS_CATALOG } from '../data/algorithmsCatalog'

export function ExplorerPage() {
  const [selectedId, setSelectedId] = useState<string>(ALGORITHMS_CATALOG[0].id)
  const active = ALGORITHMS_CATALOG.find((a) => a.id === selectedId) ?? ALGORITHMS_CATALOG[0]

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="grid gap-6 lg:grid-cols-12"
    >
      {/* Sidebar */}
      <aside className="space-y-2 lg:col-span-4">
        <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-4">
          <h1 className="text-lg font-bold text-white">Algorithm Explorer</h1>
          <p className="mt-1 text-xs text-slate-400">
            Select an algorithm to inspect its paradigm, pseudocode, complexity bounds, and
            trade-offs.
          </p>

          <div className="mt-4 space-y-2">
            {ALGORITHMS_CATALOG.map((algo) => {
              const isSelected = algo.id === active.id
              return (
                <button
                  key={algo.id}
                  type="button"
                  onClick={() => setSelectedId(algo.id)}
                  className={`w-full rounded-xl border p-3 text-left transition ${
                    isSelected
                      ? 'border-cyan-500/50 bg-cyan-500/10 text-white'
                      : 'border-slate-800/80 bg-slate-900/50 text-slate-300 hover:border-slate-700'
                  }`}
                >
                  <div className="text-sm font-semibold">{algo.name}</div>
                  <div className="mt-1 text-[11px] text-cyan-300/90">{algo.technique}</div>
                </button>
              )
            })}
          </div>
        </div>
      </aside>

      {/* Main Detail Panel */}
      <section className="space-y-5 lg:col-span-8">
        <div className="rounded-2xl border border-slate-800 bg-[#0b1324] p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-bold text-white">{active.name}</h2>
              <span className="mt-2 inline-block rounded-md border border-blue-500/30 bg-blue-500/10 px-2.5 py-1 text-xs font-medium text-blue-300">
                Technique: {active.technique}
              </span>
            </div>
            <div className="flex gap-2 text-xs">
              <span className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-cyan-300">
                Time: {active.timeComplexity}
              </span>
              <span className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 font-mono text-emerald-300">
                Space: {active.spaceComplexity}
              </span>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-300">{active.description}</p>

          {/* Justification */}
          <div className="mt-5 rounded-xl border border-cyan-500/25 bg-cyan-500/5 p-4">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-cyan-300">
              <Cpu className="h-4 w-4" />
              <span>Why This Represents a Distinct Algorithmic Technique</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
              {active.techniqueJustification}
            </p>
          </div>

          {/* How it works */}
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-white">How It Works</h3>
            <ol className="mt-2 space-y-2 text-xs text-slate-300">
              {active.howItWorks.map((step, i) => (
                <li key={i} className="flex gap-2.5">
                  <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-slate-800 font-mono text-[11px] text-cyan-300">
                    {i + 1}
                  </span>
                  <span className="pt-0.5 leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          {/* Pseudocode */}
          <div className="mt-6">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-white">
              <Code2 className="h-4 w-4 text-cyan-400" />
              <span>Pseudocode</span>
            </div>
            <pre className="overflow-x-auto rounded-xl border border-slate-800 bg-[#060b16] p-4 font-mono text-xs leading-relaxed text-cyan-200">
              {active.pseudocode}
            </pre>
          </div>

          {/* Complexity Notes */}
          <div className="mt-5 rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs text-slate-300">
            <span className="font-semibold text-white">Complexity Analysis: </span>
            {active.complexityNotes}
          </div>

          {/* Advantages / Limitations / Use Cases */}
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
                Advantages
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {active.advantages.map((adv, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-rose-400">
                Limitations
              </h4>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {active.limitations.map((lim, i) => (
                  <li key={i} className="flex items-start gap-1.5">
                    <XCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-rose-400" />
                    <span>{lim}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-cyan-400">
                Best Use Cases
              </h4>
              <ul className="list-disc space-y-1.5 pl-4 text-xs text-slate-300">
                {active.bestUseCases.map((uc, i) => (
                  <li key={i}>{uc}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  )
}
