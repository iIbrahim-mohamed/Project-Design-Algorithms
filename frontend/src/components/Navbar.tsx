import {
  Activity,
  BarChart3,
  BookOpen,
  Compass,
  Grid3X3,
  Info,
  LayoutDashboard,
} from 'lucide-react'
import type { AppPage } from '../types/pathfinder'

interface NavbarProps {
  activePage: AppPage
  onNavigate: (page: AppPage) => void
  backendOnline: boolean | null
}

const NAV_ITEMS: { id: AppPage; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'visualizer', label: 'Visualizer', icon: Grid3X3 },
  { id: 'comparison', label: 'Comparison', icon: BarChart3 },
  { id: 'explorer', label: 'Explorer', icon: BookOpen },
  { id: 'about', label: 'About', icon: Info },
]

export function Navbar({ activePage, onNavigate, backendOnline }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#070d1b]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-2.5 text-left transition-opacity hover:opacity-90"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 text-slate-950 shadow-lg shadow-cyan-500/20">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-white">PathFinder</span>
              <span className="rounded-md border border-cyan-500/30 bg-cyan-500/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                CET311
              </span>
            </div>
            <p className="hidden text-xs text-slate-400 sm:block">
              Intelligent Pathfinding & Algorithm Visualizer
            </p>
          </div>
        </button>

        <nav aria-label="Primary Navigation" className="flex flex-wrap items-center gap-1">
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = activePage === id
            return (
              <button
                key={id}
                type="button"
                onClick={() => onNavigate(id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all ${
                  active
                    ? 'bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40'
                    : 'text-slate-400 hover:bg-slate-800/70 hover:text-slate-200'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{label}</span>
              </button>
            )
          })}
        </nav>

        <div
          className="flex items-center gap-2 rounded-full border border-slate-800 bg-slate-900/80 px-3 py-1.5 text-xs"
          title="FastAPI Backend Health"
        >
          <Activity
            className={`h-3.5 w-3.5 ${
              backendOnline === true
                ? 'text-emerald-400'
                : backendOnline === false
                  ? 'text-rose-400'
                  : 'text-slate-400'
            }`}
          />
          <span className="text-slate-300">
            {backendOnline === true
              ? 'API Online'
              : backendOnline === false
                ? 'API Offline'
                : 'Checking API...'}
          </span>
        </div>
      </div>
    </header>
  )
}
