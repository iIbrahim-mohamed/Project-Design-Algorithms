import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../App'

describe('PathFinder Frontend Application', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith('/health')) {
        return new Response(JSON.stringify({ status: 'ok', service: 'PathFinder API' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      }
      if (url.includes('/algorithms/')) {
        return new Response(
          JSON.stringify({
            metrics: {
              algorithm: 'astar',
              technique: 'Heuristic Search',
              found: true,
              nodes_visited: 12,
              path_length: 8,
              total_cost: 8,
              max_frontier_size: 6,
              execution_time_ms: 0.42,
              memory_peak_kb: 14.5,
              weighted_aware: true,
              guarantees_optimal: true,
              execution_mode: 'standard',
            },
            path: [
              { row: 2, col: 2 },
              { row: 2, col: 3 },
            ],
            visited_order: [{ row: 2, col: 2 }],
            events: [
              {
                step: 1,
                type: 'explore',
                node: { row: 2, col: 2 },
                frontier_size: 1,
                g_score: 0,
                h_score: 30,
                f_score: 30,
              },
            ],
            notes: null,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }
      if (url.includes('/benchmark/compare')) {
        return new Response(
          JSON.stringify({
            grid_rows: 15,
            grid_cols: 25,
            obstacle_count: 0,
            weighted_cell_count: 0,
            has_weights: false,
            results: [
              {
                algorithm: 'bfs',
                technique: 'Graph Traversal',
                found: true,
                nodes_visited: 100,
                path_length: 30,
                total_cost: 30,
                max_frontier_size: 20,
                execution_time_ms: 0.5,
                memory_peak_kb: 12,
                weighted_aware: false,
                guarantees_optimal: true,
                execution_mode: 'standard',
              },
              {
                algorithm: 'astar',
                technique: 'Heuristic Search',
                found: true,
                nodes_visited: 35,
                path_length: 30,
                total_cost: 30,
                max_frontier_size: 10,
                execution_time_ms: 0.4,
                memory_peak_kb: 11,
                weighted_aware: true,
                guarantees_optimal: true,
                execution_mode: 'standard',
              },
            ],
            paths: {},
            disclaimer: 'Benchmark disclaimer text.',
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        )
      }
      return new Response(JSON.stringify({ detail: 'Not found' }), { status: 404 })
    }) as typeof fetch
  })

  it('renders Dashboard and navigates across all 5 pages', async () => {
    render(<App />)
    expect(
      screen.getByRole('heading', { name: /PathFinder – Intelligent Pathfinding/i }),
    ).toBeInTheDocument()
    await waitFor(() => expect(screen.getByText('API Online')).toBeInTheDocument())

    const nav = screen.getByRole('navigation', { name: 'Primary Navigation' })
    fireEvent.click(within(nav).getByRole('button', { name: 'Visualizer' }))
    expect(screen.getByRole('grid', { name: /Interactive pathfinding grid/i })).toBeInTheDocument()

    fireEvent.click(within(nav).getByRole('button', { name: 'Comparison' }))
    expect(screen.getByText('Algorithm Comparison Dashboard')).toBeInTheDocument()

    fireEvent.click(within(nav).getByRole('button', { name: 'Explorer' }))
    expect(screen.getByText('Algorithm Explorer')).toBeInTheDocument()

    fireEvent.click(within(nav).getByRole('button', { name: 'About' }))
    expect(screen.getByText('About PathFinder')).toBeInTheDocument()
  })

  it('supports grid wall placement, algorithm selection, instant run, and reset', async () => {
    render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Primary Navigation' })
    fireEvent.click(within(nav).getByRole('button', { name: 'Visualizer' }))

    // Place a wall on cell (0, 0)
    const cell00 = screen.getByRole('gridcell', { name: 'Row 0 Column 0' })
    fireEvent.pointerDown(cell00)
    fireEvent.pointerUp(cell00)
    expect(screen.getByRole('gridcell', { name: 'Row 0 Column 0 (Obstacle)' })).toBeInTheDocument()

    // Select Dijkstra and run Instant
    const select = screen.getByLabelText('Select Algorithm')
    fireEvent.change(select, { target: { value: 'dijkstra' } })
    fireEvent.click(screen.getByRole('button', { name: 'Instant' }))

    await waitFor(() => {
      expect(screen.getByText('0.420 ms')).toBeInTheDocument()
    })

    // Reset path
    fireEvent.click(screen.getByRole('button', { name: 'Reset Path' }))
    expect(screen.queryByText('0.420 ms')).not.toBeInTheDocument()
  })

  it('displays API error messages cleanly when algorithm execution fails', async () => {
    globalThis.fetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.endsWith('/health')) {
        return new Response(JSON.stringify({ status: 'ok' }), { status: 200 })
      }
      return new Response(JSON.stringify({ detail: 'Invalid grid configuration' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      })
    }) as typeof fetch

    render(<App />)
    const nav = screen.getByRole('navigation', { name: 'Primary Navigation' })
    fireEvent.click(within(nav).getByRole('button', { name: 'Visualizer' }))
    fireEvent.click(screen.getByRole('button', { name: 'Instant' }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('Invalid grid configuration')
    })
  })

  it('runs benchmark comparison and renders results table', async () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: 'Comparison' }))
    fireEvent.click(screen.getByRole('button', { name: 'Run Benchmark' }))

    await waitFor(() => {
      expect(screen.getByText('Detailed Metrics Table')).toBeInTheDocument()
      expect(screen.getByText('Benchmark disclaimer text.')).toBeInTheDocument()
    })
  })
})
