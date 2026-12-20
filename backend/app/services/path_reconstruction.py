"""Shared path reconstruction and cost calculation helpers."""

from app.utils.validation import Coord, Grid


def reconstruct_path(
    parent: dict[Coord, Coord | None],
    start: Coord,
    end: Coord,
) -> list[Coord]:
    """Reconstruct path from `start` to `end` using parent pointers.

    Returns an empty list if `end` is not reachable from `start`.
    """
    if end not in parent and end != start:
        return []

    path: list[Coord] = []
    current: Coord | None = end
    visited_guard: set[Coord] = set()

    while current is not None:
        if current in visited_guard:
            # Cycle guard in case of malformed parent map
            return []
        visited_guard.add(current)
        path.append(current)
        if current == start:
            break
        current = parent.get(current)

    if not path or path[-1] != start:
        return []

    path.reverse()
    return path


def compute_path_cost(grid: Grid, path: list[Coord], weighted: bool = True) -> float:
    """Compute total traversal cost along a path (excluding the start cell).

    For unweighted algorithms, each step has cost 1.0.
    For weighted algorithms, entering cell `u` costs `grid.get_weight(u)`.
    """
    if len(path) <= 1:
        return 0.0
    if not weighted:
        return float(len(path) - 1)
    return float(sum(grid.get_weight(node) for node in path[1:]))
