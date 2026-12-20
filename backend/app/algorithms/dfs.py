"""Depth-First Search (DFS) implementation.

Algorithmic Technique:
    Recursion / Depth-First Traversal.

Properties:
    - Explores as deep as possible along each branch before backtracking.
    - Does NOT guarantee the shortest or minimum-cost path.
    - Uses true recursion for grids within Python's safe recursion depth
      (cells <= 750) and automatically falls back to an explicit-stack iterative
      traversal for larger grids to prevent RecursionError.

Complexity:
    - Time Complexity:  O(V + E), where V = rows * cols and E <= 4V.
    - Space Complexity: O(V) for visited set, parent map, and call/explicit stack.
"""

import sys
import time
import tracemalloc

from app.algorithms.types import PathfindingResult, RawEvent
from app.services.path_reconstruction import compute_path_cost, reconstruct_path
from app.utils.validation import Coord, Grid

RECURSIVE_CELL_LIMIT = 750


def run_dfs(
    grid: Grid,
    collect_events: bool = True,
    force_iterative: bool = False,
) -> PathfindingResult:
    """Execute Depth-First Search on `grid` from `grid.start` to `grid.end`."""
    was_tracing = tracemalloc.is_tracing()
    if not was_tracing:
        tracemalloc.start()
    else:
        tracemalloc.reset_peak()

    use_recursive = (not force_iterative) and (grid.rows * grid.cols <= RECURSIVE_CELL_LIMIT)

    visited: set[Coord] = set()
    parent: dict[Coord, Coord | None] = {grid.start: None}
    visited_order: list[Coord] = []
    events: list[RawEvent] = []
    max_frontier = 1
    found = False
    step = 0

    start_time = time.perf_counter()

    if use_recursive:
        execution_mode = "recursive"
        old_limit = sys.getrecursionlimit()
        needed_limit = max(old_limit, grid.rows * grid.cols + 200)
        if needed_limit > old_limit:
            sys.setrecursionlimit(needed_limit)

        def _dfs_recursive(node: Coord, depth: int) -> bool:
            nonlocal step, max_frontier
            if depth > max_frontier:
                max_frontier = depth

            visited.add(node)
            visited_order.append(node)
            step += 1
            if collect_events:
                events.append(
                    RawEvent(
                        step=step,
                        type="explore",
                        node=node,
                        frontier_size=depth,
                    )
                )

            if node == grid.end:
                if collect_events:
                    step += 1
                    events.append(
                        RawEvent(
                            step=step,
                            type="goal_found",
                            node=node,
                            frontier_size=depth,
                        )
                    )
                return True

            for neighbor in grid.neighbors(node):
                if neighbor not in visited:
                    parent[neighbor] = node
                    if collect_events:
                        step += 1
                        events.append(
                            RawEvent(
                                step=step,
                                type="discover",
                                node=neighbor,
                                frontier_size=depth + 1,
                            )
                        )
                    if _dfs_recursive(neighbor, depth + 1):
                        return True
            return False

        try:
            found = _dfs_recursive(grid.start, 1)
        finally:
            if needed_limit > old_limit:
                sys.setrecursionlimit(old_limit)
    else:
        execution_mode = "iterative_fallback"
        stack: list[Coord] = [grid.start]
        if collect_events:
            events.append(
                RawEvent(
                    step=step,
                    type="discover",
                    node=grid.start,
                    frontier_size=len(stack),
                )
            )

        while stack:
            if len(stack) > max_frontier:
                max_frontier = len(stack)

            current = stack.pop()
            if current in visited:
                continue

            visited.add(current)
            visited_order.append(current)
            step += 1
            if collect_events:
                events.append(
                    RawEvent(
                        step=step,
                        type="explore",
                        node=current,
                        frontier_size=len(stack),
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
                            frontier_size=len(stack),
                        )
                    )
                break

            # Push neighbors in reverse order so the first neighbor is popped first,
            # matching the recursive exploration order.
            for neighbor in reversed(grid.neighbors(current)):
                if neighbor not in visited:
                    parent[neighbor] = current
                    stack.append(neighbor)
                    if collect_events:
                        step += 1
                        events.append(
                            RawEvent(
                                step=step,
                                type="discover",
                                node=neighbor,
                                frontier_size=len(stack),
                            )
                        )

    elapsed_ms = (time.perf_counter() - start_time) * 1000.0
    _, peak_bytes = tracemalloc.get_traced_memory()
    if not was_tracing:
        tracemalloc.stop()

    path = reconstruct_path(parent, grid.start, grid.end) if found else []
    total_cost = compute_path_cost(grid, path, weighted=False) if found else 0.0

    note = "DFS does not guarantee the shortest path."
    if execution_mode == "iterative_fallback":
        note += (
            f" Grid size ({grid.rows * grid.cols} cells) exceeded safe recursion threshold "
            f"({RECURSIVE_CELL_LIMIT}), so iterative stack fallback was used."
        )

    return PathfindingResult(
        algorithm="dfs",
        technique="Recursion / Depth-First Traversal",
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
        guarantees_optimal=False,
        execution_mode=execution_mode,
        events=events,
        notes=note,
    )
