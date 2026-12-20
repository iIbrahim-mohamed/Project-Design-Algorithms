"""A* Search implementation with Manhattan distance heuristic.

Algorithmic Technique:
    Heuristic Search (Informed Best-First Search).

Properties:
    - Evaluates nodes using f(n) = g(n) + h(n), where:
        - g(n): exact known cost from start to n.
        - h(n): Manhattan distance |r_n - r_goal| + |c_n - c_goal|.
    - Because all cell weights are >= 1.0, Manhattan distance is both admissible
      (never overestimates true remaining cost) and consistent, guaranteeing an
      optimal minimum-cost path.
    - Explores fewer nodes than Dijkstra when the heuristic directs search
      toward the goal instead of expanding uniformly in all directions.

Complexity:
    - Practical performance depends heavily on heuristic quality and obstacle
      structure; no single tight bound applies universally to all inputs.
    - On a finite grid with a closed set and binary heap, worst-case time is
      bounded by O((V + E) log V) and space by O(V).
"""

import heapq
import time
import tracemalloc

from app.algorithms.types import PathfindingResult, RawEvent
from app.services.path_reconstruction import compute_path_cost, reconstruct_path
from app.utils.validation import Coord, Grid


def manhattan_distance(a: Coord, b: Coord) -> float:
    """Admissible and consistent 4-directional heuristic for weights >= 1.0."""
    return float(abs(a[0] - b[0]) + abs(a[1] - b[1]))


def run_astar(grid: Grid, collect_events: bool = True) -> PathfindingResult:
    """Execute A* Search on `grid` from `grid.start` to `grid.end`."""
    was_tracing = tracemalloc.is_tracing()
    if not was_tracing:
        tracemalloc.start()
    else:
        tracemalloc.reset_peak()

    start_time = time.perf_counter()

    g_scores: dict[Coord, float] = {grid.start: 0.0}
    parent: dict[Coord, Coord | None] = {grid.start: None}
    closed_set: set[Coord] = set()
    visited_order: list[Coord] = []
    events: list[RawEvent] = []

    h_start = manhattan_distance(grid.start, grid.end)
    counter = 0
    # Priority tuple: (f_score, h_score, tie_breaker, node)
    heap: list[tuple[float, float, int, Coord]] = [(h_start, h_start, counter, grid.start)]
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
                h_score=h_start,
                f_score=h_start,
            )
        )

    while heap:
        current_f, current_h, _, current = heapq.heappop(heap)
        if current in closed_set:
            continue

        active_frontier.discard(current)
        closed_set.add(current)
        visited_order.append(current)
        current_g = g_scores[current]
        step += 1

        if collect_events:
            events.append(
                RawEvent(
                    step=step,
                    type="explore",
                    node=current,
                    frontier_size=len(active_frontier),
                    g_score=current_g,
                    h_score=current_h,
                    f_score=current_f,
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
                        g_score=current_g,
                        h_score=0.0,
                        f_score=current_g,
                    )
                )
            break

        for neighbor in grid.neighbors(current):
            if neighbor in closed_set:
                continue

            tentative_g = current_g + grid.get_weight(neighbor)
            if tentative_g < g_scores.get(neighbor, float("inf")):
                g_scores[neighbor] = tentative_g
                parent[neighbor] = current
                h = manhattan_distance(neighbor, grid.end)
                f = tentative_g + h
                counter += 1
                heapq.heappush(heap, (f, h, counter, neighbor))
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
                            g_score=tentative_g,
                            h_score=h,
                            f_score=f,
                        )
                    )

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    _, peak_bytes = tracemalloc.get_traced_memory()
    if not was_tracing:
        tracemalloc.stop()

    path = reconstruct_path(parent, grid.start, grid.end) if found else []
    total_cost = compute_path_cost(grid, path, weighted=True) if found else 0.0

    return PathfindingResult(
        algorithm="astar",
        technique="Heuristic Search (Manhattan f = g + h)",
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
        notes=(
            "Uses admissible & consistent Manhattan distance heuristic (h <= true cost "
            "when all cell weights >= 1.0)."
        ),
    )
