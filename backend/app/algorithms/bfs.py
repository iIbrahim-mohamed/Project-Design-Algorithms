"""Breadth-First Search (BFS) implementation.

Algorithmic Technique:
    Graph Traversal / Queue-Based Search (FIFO).

Properties:
    - Explores the graph level by level from the start node.
    - Guarantees the shortest path in terms of edge count (unweighted grid).
    - Does NOT account for cell weights (treats every traversable step as cost 1).

Complexity:
    - Time Complexity:  O(V + E), where V = rows * cols and E <= 4V.
    - Space Complexity: O(V) for the FIFO queue, visited set, and parent map.
"""

from collections import deque
import time
import tracemalloc

from app.algorithms.types import PathfindingResult, RawEvent
from app.services.path_reconstruction import compute_path_cost, reconstruct_path
from app.utils.validation import Coord, Grid


def run_bfs(grid: Grid, collect_events: bool = True) -> PathfindingResult:
    """Execute Breadth-First Search on `grid` from `grid.start` to `grid.end`."""
    was_tracing = tracemalloc.is_tracing()
    if not was_tracing:
        tracemalloc.start()
    else:
        tracemalloc.reset_peak()

    start_time = time.perf_counter()

    queue: deque[Coord] = deque([grid.start])
    visited: set[Coord] = {grid.start}
    parent: dict[Coord, Coord | None] = {grid.start: None}
    visited_order: list[Coord] = []
    events: list[RawEvent] = []
    max_frontier = 1
    found = False
    step = 0

    if collect_events:
        events.append(
            RawEvent(
                step=step,
                type="discover",
                node=grid.start,
                frontier_size=len(queue),
                g_score=0.0,
            )
        )

    while queue:
        current = queue.popleft()
        visited_order.append(current)
        step += 1

        if collect_events:
            events.append(
                RawEvent(
                    step=step,
                    type="explore",
                    node=current,
                    frontier_size=len(queue),
                )
            )

        if current == grid.end:
            found = True
            if collect_events:
                step += 1
                events.append(
                    RawEvent(
                        step=step,
                        type="goal_found",
                        node=current,
                        frontier_size=len(queue),
                    )
                )
            break

        for neighbor in grid.neighbors(current):
            if neighbor not in visited:
                visited.add(neighbor)
                parent[neighbor] = current
                queue.append(neighbor)
                if len(queue) > max_frontier:
                    max_frontier = len(queue)

                if collect_events:
                    step += 1
                    events.append(
                        RawEvent(
                            step=step,
                            type="discover",
                            node=neighbor,
                            frontier_size=len(queue),
                        )
                    )

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    _, peak_bytes = tracemalloc.get_traced_memory()
    if not was_tracing:
        tracemalloc.stop()

    path = reconstruct_path(parent, grid.start, grid.end) if found else []
    total_cost = compute_path_cost(grid, path, weighted=False) if found else 0.0

    note = None
    if grid.weights:
        note = (
            "Grid contains weighted cells, which BFS ignores (unweighted traversal). "
            "Total cost reflects unweighted hop count."
        )

    return PathfindingResult(
        algorithm="bfs",
        technique="Graph Traversal / Queue-Based Search (FIFO)",
        found=found,
        path=path,
        visited_order=visited_order,
        nodes_visited=len(visited_order),
        path_length=max(0, len(path) - 1) if found else 0,
        total_cost=total_cost,
        max_frontier_size=max_frontier,
        execution_time_ms=round(elapsed_ms, 4),
        memory_peak_kb=round(peak_bytes / 1024.0, 2),
        weighted_aware=False,
        guarantees_optimal=not bool(grid.weights),
        execution_mode="standard",
        events=events,
        notes=note,
    )
