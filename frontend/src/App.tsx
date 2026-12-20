import { useEffect, useState } from 'react'
import { Navbar } from './components/Navbar'
import { AboutPage } from './pages/AboutPage'
import { ComparisonPage } from './pages/ComparisonPage'
import { DashboardPage } from './pages/DashboardPage'
import { ExplorerPage } from './pages/ExplorerPage'
import { VisualizerPage } from './pages/VisualizerPage'
import { checkHealth } from './services/api'
import type { AppPage, ExperimentRecord, SharedGridState } from './types/pathfinder'

const INITIAL_GRID: SharedGridState = {
  rows: 15,
  cols: 25,
  start: { row: 2, col: 2 },
  end: { row: 12, col: 22 },
  obstacles: [],
  weights: [],
}

export function App() {
  const [activePage, setActivePage] = useState<AppPage>('dashboard')
  const [backendOnline, setBackendOnline] = useState<boolean | null>(null)
  const [gridState, setGridState] = useState<SharedGridState>(INITIAL_GRID)
  const [experiments, setExperiments] = useState<ExperimentRecord[]>([])

  useEffect(() => {
    let mounted = true
    checkHealth()
      .then(() => {
        if (mounted) setBackendOnline(true)
      })
      .catch(() => {
        if (mounted) setBackendOnline(false)
      })
    return () => {
      mounted = false
    }
  }, [])

  const recordExperiment = (exp: ExperimentRecord) => {
    setExperiments((prev) => [exp, ...prev].slice(0, 50))
  }

  return (
    <div className="min-h-screen bg-[#060b16] text-slate-100 flex flex-col">
      <Navbar
        activePage={activePage}
        onNavigate={setActivePage}
        backendOnline={backendOnline}
      />

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {activePage === 'dashboard' && (
          <DashboardPage experiments={experiments} onNavigate={setActivePage} />
        )}
        {activePage === 'visualizer' && (
          <VisualizerPage
            gridState={gridState}
            onGridChange={setGridState}
            onRecordExperiment={recordExperiment}
          />
        )}
        {activePage === 'comparison' && (
          <ComparisonPage
            gridState={gridState}
            onRecordExperiment={recordExperiment}
          />
        )}
        {activePage === 'explorer' && <ExplorerPage />}
        {activePage === 'about' && <AboutPage />}
      </main>

      <footer className="border-t border-slate-800/80 bg-[#070d1b] py-4 text-center text-xs text-slate-500">
        PathFinder – Intelligent Pathfinding &amp; Algorithm Visualizer | CET311 Analysis &amp; Design of Algorithms
      </footer>
    </div>
  )
}

export default App
