"""Fair multi-algorithm benchmarking service."""

from typing import Callable

from app.algorithms.astar import run_astar
from app.algorithms.bfs import run_bfs
from app.algorithms.dfs import run_dfs
from app.algorithms.dijkstra import run_dijkstra
from app.algorithms.types import PathfindingResult
from app.schemas.requests import AlgorithmName, Coordinate
from app.schemas.responses import AlgorithmMetrics, BenchmarkResponse
from app.utils.validation import Grid

ALGORITHM_RUNNERS: dict[AlgorithmName, Callable[[Grid, bool], PathfindingResult]] = {
    "bfs": lambda g, ce: run_bfs(g, collect_events=ce),
    "dfs": lambda g, ce: run_dfs(g, collect_events=ce),
    "dijkstra": lambda g, ce: run_dijkstra(g, collect_events=ce),
    "astar": lambda g, ce: run_astar(g, collect_events=ce),
}


def to_metrics_schema(result: PathfindingResult) -> AlgorithmMetrics:
    """Convert internal PathfindingResult to Pydantic AlgorithmMetrics."""
    return AlgorithmMetrics(
        algorithm=result.algorithm,
        technique=result.technique,
        found=result.found,
        nodes_visited=result.nodes_visited,
        path_length=result.path_length,
        total_cost=result.total_cost,
        max_frontier_size=result.max_frontier_size,
        execution_time_ms=result.execution_time_ms,
        memory_peak_kb=result.memory_peak_kb,
        weighted_aware=result.weighted_aware,
        guarantees_optimal=result.guarantees_optimal,
        execution_mode=result.execution_mode,
    )


def run_benchmark(grid: Grid, algorithms: list[AlgorithmName]) -> BenchmarkResponse:
    """Execute selected algorithms independently on the exact same Grid.

    Visualization event collection is disabled (collect_events=False) during
    benchmarking so that event serialization overhead does not skew timings.
    """
    seen: set[AlgorithmName] = set()
    ordered_algos: list[AlgorithmName] = []
    for algo in algorithms:
        if algo not in seen:
            seen.add(algo)
            ordered_algos.append(algo)

    metrics_list: list[AlgorithmMetrics] = []
    paths: dict[str, list[Coordinate]] = {}

    for algo in ordered_algos:
        runner = ALGORITHM_RUNNERS[algo]
        res = runner(grid, False)
        metrics_list.append(to_metrics_schema(res))
        paths[algo] = [Coordinate(row=r, col=c) for r, c in res.path]

    has_weights = len(grid.weights) > 0
    disclaimer = (
        "Measured execution time (ms) depends on host CPU load and Python interpreter state; "
        "compare it alongside theoretical complexity. "
    )
    if has_weights:
        disclaimer += (
            "Note: This grid contains weighted cells. BFS and DFS are unweighted algorithms "
            "and report hop-count cost, whereas Dijkstra and A* optimize total weighted cost."
        )
    else:
        disclaimer += "All cells have uniform weight 1.0, so hop count and path cost are equivalent."

    return BenchmarkResponse(
        grid_rows=grid.rows,
        grid_cols=grid.cols,
        obstacle_count=len(grid.obstacles),
        weighted_cell_count=len(grid.weights),
        has_weights=has_weights,
        results=metrics_list,
        paths=paths,
        disclaimer=disclaimer,
    )
