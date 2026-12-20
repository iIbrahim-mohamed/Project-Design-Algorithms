"""Dijkstra's Algorithm implementation.

Algorithmic Technique:
    Greedy Algorithm (priority-queue selection of minimum-distance vertex).

Properties:
    - Maintains tentative shortest distances from the start node.
    - Greedily finalizes the unvisited node with the smallest known distance.
    - Supports weighted cells (weight >= 1.0) and guarantees the minimum-cost path.

Complexity:
    - Time Complexity:  O((V + E) log V) using a binary min-heap (heapq).
    - Space Complexity: O(V) for distances, visited set, parent map, and heap.
"""

import heapq
import time
import tracemalloc

from app.algorithms.types import PathfindingResult, RawEvent
from app.services.path_reconstruction import compute_path_cost, reconstruct_path
from app.utils.validation import Coord, Grid


def run_dijkstra(grid: Grid, collect_events: bool = True) -> PathfindingResult:
    """Execute Dijkstra's algorithm on `grid` from `grid.start` to `grid.end`."""
    was_tracing = tracemalloc.is_tracing()
    if not was_tracing:
        tracemalloc.start()
    else:
        tracemalloc.reset_peak()

    start_time = time.perf_counter()

    distances: dict[Coord, float] = {grid.start: 0.0}
    parent: dict[Coord, Coord | None] = {grid.start: None}
    visited: set[Coord] = set()
    visited_order: list[Coord] = []
    events: list[RawEvent] = []

    counter = 0
    heap: list[tuple[float, int, Coord]] = [(0.0, counter, grid.start)]
    active_frontier: set[Coord] = {grid.start}
    max_frontier = 1
    found = False
    step = 0

    if collect_events:
        events.append(
            RawEvent(
                step=step,
                type="discover",
                node=grid.start,
                frontier_size=len(active_frontier),
                g_score=0.0,
            )
        )

    while heap:
        current_dist, _, current = heapq.heappop(heap)
        if current in visited:
            continue

        active_frontier.discard(current)
        visited.add(current)
        visited_order.append(current)
        step += 1

        if collect_events:
            events.append(
                RawEvent(
                    step=step,
                    type="explore",
                    node=current,
                    frontier_size=len(active_frontier),
                    g_score=current_dist,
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
                        frontier_size=len(active_frontier),
                        g_score=current_dist,
                    )
                )
            break

        for neighbor in grid.neighbors(current):
            if neighbor in visited:
                continue

            new_dist = current_dist + grid.get_weight(neighbor)
            if new_dist < distances.get(neighbor, float("inf")):
                distances[neighbor] = new_dist
                parent[neighbor] = current
                counter += 1
                heapq.heappush(heap, (new_dist, counter, neighbor))
                active_frontier.add(neighbor)
                if len(active_frontier) > max_frontier:
                    max_frontier = len(active_frontier)

                if collect_events:
                    step += 1
                    events.append(
                        RawEvent(
                            step=step,
                            type="discover",
                            node=neighbor,
                            frontier_size=len(active_frontier),
                            g_score=new_dist,
                        )
                    )

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    _, peak_bytes = tracemalloc.get_traced_memory()
    if not was_tracing:
        tracemalloc.stop()

    path = reconstruct_path(parent, grid.start, grid.end) if found else []
    total_cost = compute_path_cost(grid, path, weighted=True) if found else 0.0

    return PathfindingResult(
        algorithm="dijkstra",
        technique="Greedy Algorithm (Min-Heap Priority Queue)",
        found=found,
        path=path,
        visited_order=visited_order,
        nodes_visited=len(visited_order),
        path_length=max(0, len(path) - 1) if found else 0,
        total_cost=total_cost,
        max_frontier_size=max_frontier,
        execution_time_ms=round(elapsed_ms, 4),
        memory_peak_kb=round(peak_bytes / 1024.0, 2),
        weighted_aware=True,
        guarantees_optimal=True,
        execution_mode="standard",
        events=events,
    )
