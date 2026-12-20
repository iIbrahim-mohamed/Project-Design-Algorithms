"""FastAPI route definitions for PathFinder."""

import csv
import io
import json
from typing import Callable

from fastapi import APIRouter, HTTPException, Response

from app.algorithms.astar import run_astar
from app.algorithms.bfs import run_bfs
from app.algorithms.dfs import run_dfs
from app.algorithms.dijkstra import run_dijkstra
from app.algorithms.types import PathfindingResult
from app.maze.division_generator import generate_recursive_division_maze
from app.schemas.requests import (
    BenchmarkRequest,
    Coordinate,
    ExportRequest,
    GridRequest,
    MazeGenerateRequest,
)
from app.schemas.responses import (
    AlgorithmEvent,
    AlgorithmResponse,
    BenchmarkResponse,
    MazeGenerateResponse,
)
from app.services.benchmark import run_benchmark, to_metrics_schema
from app.utils.validation import Grid, build_grid

router = APIRouter(prefix="/api", tags=["PathFinder"])


def _grid_from_request(req: GridRequest | BenchmarkRequest) -> Grid:
    try:
        return build_grid(
            rows=req.rows,
            cols=req.cols,
            start=req.start.to_tuple(),
            end=req.end.to_tuple(),
            obstacles={o.to_tuple() for o in req.obstacles},
            weights={(w.row, w.col): w.weight for w in req.weights},
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc


def _execute_algorithm(
    req: GridRequest,
    runner: Callable[[Grid, bool], PathfindingResult],
) -> AlgorithmResponse:
    grid = _grid_from_request(req)
    res = runner(grid, req.include_events)
    return AlgorithmResponse(
        metrics=to_metrics_schema(res),
        path=[Coordinate(row=r, col=c) for r, c in res.path],
        visited_order=[Coordinate(row=r, col=c) for r, c in res.visited_order],
        events=[
            AlgorithmEvent(
                step=ev.step,
                type=ev.type,
                node=Coordinate(row=ev.node[0], col=ev.node[1]),
                frontier_size=ev.frontier_size,
                g_score=ev.g_score,
                h_score=ev.h_score,
                f_score=ev.f_score,
            )
            for ev in res.events
        ],
        notes=res.notes,
    )


@router.get("/health")
def health_check() -> dict[str, str]:
    """Verify backend service availability."""
    return {"status": "ok", "service": "PathFinder API"}


@router.post("/algorithms/bfs", response_model=AlgorithmResponse)
def execute_bfs(req: GridRequest) -> AlgorithmResponse:
    """Run Breadth-First Search (Queue-based Graph Traversal)."""
    return _execute_algorithm(req, lambda g, ce: run_bfs(g, collect_events=ce))


@router.post("/algorithms/dfs", response_model=AlgorithmResponse)
def execute_dfs(req: GridRequest) -> AlgorithmResponse:
    """Run Depth-First Search (Recursive / Stack-based Traversal)."""
    return _execute_algorithm(req, lambda g, ce: run_dfs(g, collect_events=ce))


@router.post("/algorithms/dijkstra", response_model=AlgorithmResponse)
def execute_dijkstra(req: GridRequest) -> AlgorithmResponse:
    """Run Dijkstra's Algorithm (Greedy Priority-Queue Search)."""
    return _execute_algorithm(req, lambda g, ce: run_dijkstra(g, collect_events=ce))


@router.post("/algorithms/astar", response_model=AlgorithmResponse)
def execute_astar(req: GridRequest) -> AlgorithmResponse:
    """Run A* Search (Heuristic Search with Manhattan Distance)."""
    return _execute_algorithm(req, lambda g, ce: run_astar(g, collect_events=ce))


@router.post("/maze/generate", response_model=MazeGenerateResponse)
def generate_maze(req: MazeGenerateRequest) -> MazeGenerateResponse:
    """Generate a solvable maze using Recursive Divide & Conquer."""
    try:
        maze = generate_recursive_division_maze(
            rows=req.rows,
            cols=req.cols,
            seed=req.seed,
            start=req.start.to_tuple() if req.start else None,
            end=req.end.to_tuple() if req.end else None,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc

    return MazeGenerateResponse(
        rows=maze.rows,
        cols=maze.cols,
        seed=maze.seed,
        start=Coordinate(row=maze.start[0], col=maze.start[1]),
        end=Coordinate(row=maze.end[0], col=maze.end[1]),
        obstacles=[Coordinate(row=r, col=c) for r, c in maze.obstacles],
        technique=maze.technique,
        recurrence=maze.recurrence,
        complexity=maze.complexity,
    )


@router.post("/benchmark/compare", response_model=BenchmarkResponse)
def compare_algorithms(req: BenchmarkRequest) -> BenchmarkResponse:
    """Run multiple algorithms on the same grid for fair comparison."""
    grid = _grid_from_request(req)
    return run_benchmark(grid, req.algorithms)


@router.post("/export")
def export_results(req: ExportRequest) -> Response:
    """Export benchmark comparison results as downloadable CSV or JSON."""
    if not req.results:
        raise HTTPException(status_code=400, detail="No benchmark results provided to export.")

    if req.format == "json":
        payload = json.dumps(
            {"grid_summary": req.grid_summary, "results": req.results},
            indent=2,
        )
        return Response(
            content=payload,
            media_type="application/json",
            headers={"Content-Disposition": 'attachment; filename="pathfinder_benchmark.json"'},
        )

    # CSV export
    output = io.StringIO()
    fieldnames = list(req.results[0].keys())
    writer = csv.DictWriter(output, fieldnames=fieldnames)
    writer.writeheader()
    for row in req.results:
        writer.writerow(row)

    return Response(
        content=output.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": 'attachment; filename="pathfinder_benchmark.csv"'},
    )
