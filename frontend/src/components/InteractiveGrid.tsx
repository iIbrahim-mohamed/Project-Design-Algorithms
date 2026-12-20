import { Flag, MapPin } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import type { BrushMode, Coordinate, WeightedCell } from '../types/pathfinder'

interface InteractiveGridProps {
  rows: number
  cols: number
  start: Coordinate
  end: Coordinate
  obstacles: Coordinate[]
  weights: WeightedCell[]
  visitedSet: Set<string>
  frontierSet: Set<string>
  pathSet: Set<string>
  currentNode: Coordinate | null
  brushMode: BrushMode
  paintWeight: number
  disabled?: boolean
  onUpdateGrid: (next: {
    start?: Coordinate
    end?: Coordinate
    obstacles?: Coordinate[]
    weights?: WeightedCell[]
  }) => void
}

export function coordKey(r: number, c: number): string {
  return `${r},${c}`
}

export function InteractiveGrid({
  rows,
  cols,
  start,
  end,
  obstacles,
  weights,
  visitedSet,
  frontierSet,
  pathSet,
  currentNode,
  brushMode,
  paintWeight,
  disabled = false,
  onUpdateGrid,
}: InteractiveGridProps) {
  const [isPointerDown, setIsPointerDown] = useState(false)
  const draggingTerminalRef = useRef<'start' | 'end' | null>(null)

  const obstacleSet = useMemo(() => {
    const s = new Set<string>()
    for (const o of obstacles) s.add(coordKey(o.row, o.col))
    return s
  }, [obstacles])

  const weightMap = useMemo(() => {
    const m = new Map<string, number>()
    for (const w of weights) m.set(coordKey(w.row, w.col), w.weight)
    return m
  }, [weights])

  const applyCellAction = useCallback(
    (r: number, c: number, isInitialPress: boolean) => {
      if (disabled) return
      const isStart = r === start.row && c === start.col
      const isEnd = r === end.row && c === end.col
      const key = coordKey(r, c)

      if (isInitialPress && isStart) {
        draggingTerminalRef.current = 'start'
        return
      }
      if (isInitialPress && isEnd) {
        draggingTerminalRef.current = 'end'
        return
      }

      // Dragging start or end node
      const activeTerminal =
        draggingTerminalRef.current ??
        (brushMode === 'start' ? 'start' : brushMode === 'end' ? 'end' : null)

      if (activeTerminal === 'start') {
        if (isEnd || obstacleSet.has(key)) return
        onUpdateGrid({ start: { row: r, col: c } })
        return
      }
      if (activeTerminal === 'end') {
        if (isStart || obstacleSet.has(key)) return
        onUpdateGrid({ end: { row: r, col: c } })
        return
      }

      // Prevent overwriting start or end with walls/weights
      if (isStart || isEnd) return

      if (brushMode === 'wall') {
        if (!obstacleSet.has(key)) {
          const nextObstacles = [...obstacles, { row: r, col: c }]
          const nextWeights = weights.filter((w) => !(w.row === r && w.col === c))
          onUpdateGrid({ obstacles: nextObstacles, weights: nextWeights })
        }
      } else if (brushMode === 'erase') {
        if (obstacleSet.has(key) || weightMap.has(key)) {
          onUpdateGrid({
            obstacles: obstacles.filter((o) => !(o.row === r && o.col === c)),
            weights: weights.filter((w) => !(w.row === r && w.col === c)),
          })
        }
      } else if (brushMode === 'weight') {
        const nextObstacles = obstacles.filter((o) => !(o.row === r && o.col === c))
        const filteredWeights = weights.filter((w) => !(w.row === r && w.col === c))
        onUpdateGrid({
          obstacles: nextObstacles,
          weights: [...filteredWeights, { row: r, col: c, weight: paintWeight }],
        })
      }
    },
    [disabled, start, end, brushMode, obstacleSet, obstacles, weights, weightMap, paintWeight, onUpdateGrid],
  )

  const handlePointerUp = () => {
    setIsPointerDown(false)
    draggingTerminalRef.current = null
  }

  // Responsive cell sizing so grids up to 40x60 fit cleanly
  const cellSizeClass =
    cols > 45 ? 'h-4 w-4 text-[8px]' : cols > 30 ? 'h-5 w-5 text-[9px]' : 'h-6 w-6 sm:h-7 sm:w-7 text-[10px]'

  return (
    <div className="flex flex-col gap-3" onPointerUp={handlePointerUp} onPointerLeave={handlePointerUp}>
      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#080f1e] p-3 shadow-inner">
        <div
          role="grid"
          aria-label="Interactive pathfinding grid"
          className="mx-auto grid w-max select-none gap-[1px] bg-slate-800/60 p-[1px]"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: rows }).map((_, r) =>
            Array.from({ length: cols }).map((__, c) => {
              const key = coordKey(r, c)
              const isStart = r === start.row && c === start.col
              const isEnd = r === end.row && c === end.col
              const isObstacle = obstacleSet.has(key)
              const weight = weightMap.get(key)
              const isCurrent = currentNode?.row === r && currentNode?.col === c
              const isPath = pathSet.has(key)
              const isVisited = visitedSet.has(key)
              const isFrontier = frontierSet.has(key)

              let cellStyle = 'bg-[#0c162b] hover:bg-slate-800/80'
              let label = `Row ${r} Column ${c}`

              if (isStart) {
                cellStyle = 'bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/40'
                label += ' (Start)'
              } else if (isEnd) {
                cellStyle = 'bg-rose-500 text-white shadow-sm shadow-rose-500/40'
                label += ' (Destination)'
              } else if (isObstacle) {
                cellStyle = 'bg-slate-600/90 border border-slate-500/40'
                label += ' (Obstacle)'
              } else if (isCurrent) {
                cellStyle = 'bg-cyan-300 text-slate-950 ring-2 ring-white z-10 scale-105'
                label += ' (Current)'
              } else if (isPath) {
                cellStyle = 'bg-amber-400 text-slate-950 font-bold'
                label += ' (Final Path)'
              } else if (isVisited) {
                cellStyle = 'bg-cyan-600/65 text-cyan-100'
                label += ' (Visited)'
              } else if (isFrontier) {
                cellStyle = 'bg-blue-500/55 text-blue-100'
                label += ' (Frontier)'
              } else if (weight !== undefined) {
                cellStyle = 'bg-amber-900/50 text-amber-200 border border-amber-500/30'
                label += ` (Weight ${weight})`
              }

              return (
                <button
                  key={key}
                  type="button"
                  role="gridcell"
                  aria-label={label}
                  data-row={r}
                  data-col={c}
                  onPointerDown={(e) => {
                    e.preventDefault()
                    setIsPointerDown(true)
                    applyCellAction(r, c, true)
                  }}
                  onPointerEnter={() => {
                    if (isPointerDown) {
                      applyCellAction(r, c, false)
                    }
                  }}
                  className={`${cellSizeClass} flex items-center justify-center transition-colors duration-100 ${cellStyle}`}
                >
                  {isStart ? (
                    <MapPin className="h-3.5 w-3.5" />
                  ) : isEnd ? (
                    <Flag className="h-3.5 w-3.5" />
                  ) : !isObstacle && weight !== undefined ? (
                    <span>{weight}</span>
                  ) : null}
                </button>
              )
            }),
          )}
        </div>
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-slate-800/80 bg-slate-900/50 px-4 py-2.5 text-xs text-slate-300">
        <span className="font-semibold text-slate-400">Legend:</span>
        <LegendItem color="bg-emerald-500" label="Start" />
        <LegendItem color="bg-rose-500" label="Destination" />
        <LegendItem color="bg-slate-600" label="Obstacle" />
        <LegendItem color="bg-amber-900/70 border border-amber-500/40" label="Weighted Cell" />
        <LegendItem color="bg-blue-500/70" label="Frontier" />
        <LegendItem color="bg-cyan-600/75" label="Visited" />
        <LegendItem color="bg-cyan-300 ring-1 ring-white" label="Current" />
        <LegendItem color="bg-amber-400" label="Final Path" />
      </div>
    </div>
  )
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block h-3.5 w-3.5 rounded-sm ${color}`} />
      <span>{label}</span>
    </span>
  )
}
