"""Recursive Divide & Conquer Maze Generation.

Algorithmic Technique:
    Divide & Conquer (Recursive Spatial Partitioning).

How it works:
    1. Treat the grid as an open chamber [r0..r1, c0..c1].
    2. Base case: If the chamber width or height is < 3, stop dividing.
    3. Divide: Choose an orientation (horizontal if height > width, vertical if
       width > height, or random when square). Place a wall along an odd
       coordinate inside the chamber, leaving one passage at an even coordinate
       so perpendicular walls never seal off existing passages.
    4. Conquer: Recursively apply the algorithm to the two sub-chambers created
       by the dividing wall.

Recurrence & Complexity:
    Let V = R * C be the total number of cells in the R x C grid.
    At each split, a region of area A is partitioned into two sub-regions A1 + A2 <= A
    by drawing a wall of length L <= max(R, C). Each cell is assigned as a wall
    at most once, so the sum of wall lengths across the entire recursion tree is
    bounded by O(R * C) = O(V).
    - Time Complexity:  Theta(R * C) = Theta(V)
    - Space Complexity: O(R * C) for obstacle storage + O(R + C) recursion stack depth.
"""

from dataclasses import dataclass
import random

from app.utils.validation import Coord


@dataclass(frozen=True)
class MazeResult:
    """Generated maze output."""

    rows: int
    cols: int
    seed: int
    start: Coord
    end: Coord
    obstacles: list[Coord]
    technique: str = "Divide & Conquer (Recursive Spatial Division)"
    recurrence: str = "T(A) = T(A1) + T(A2) + Theta(L), summing to Theta(R * C)"
    complexity: str = "Time: Theta(R * C), Space: O(R * C)"


def generate_recursive_division_maze(
    rows: int,
    cols: int,
    seed: int | None = None,
    start: Coord | None = None,
    end: Coord | None = None,
) -> MazeResult:
    """Generate a solvable maze using Recursive Divide & Conquer."""
    if rows < 5 or cols < 5:
        raise ValueError("Maze dimensions must be at least 5x5 for recursive division.")

    resolved_seed = seed if seed is not None else random.randint(1, 2_147_483_647)
    rng = random.Random(resolved_seed)

    resolved_start: Coord = start if start is not None else (0, 0)
    resolved_end: Coord = end if end is not None else (rows - 1, cols - 1)

    if not (0 <= resolved_start[0] < rows and 0 <= resolved_start[1] < cols):
        raise ValueError(f"Start {resolved_start} is out of bounds for {rows}x{cols}.")
    if not (0 <= resolved_end[0] < rows and 0 <= resolved_end[1] < cols):
        raise ValueError(f"End {resolved_end} is out of bounds for {rows}x{cols}.")
    if resolved_start == resolved_end:
        raise ValueError("Start and end cannot overlap.")

    walls: set[Coord] = set()

    def _divide(r0: int, r1: int, c0: int, c1: int) -> None:
        height = r1 - r0 + 1
        width = c1 - c0 + 1
        if height < 3 or width < 3:
            return

        # Choose orientation based on chamber aspect ratio
        if height > width:
            horizontal = True
        elif width > height:
            horizontal = False
        else:
            horizontal = rng.choice([True, False])

        if horizontal:
            possible_rows = [r for r in range(r0 + 1, r1) if r % 2 == 1]
            possible_cols = [c for c in range(c0, c1 + 1) if c % 2 == 0]
            if not possible_rows or not possible_cols:
                return
            wall_r = rng.choice(possible_rows)
            passage_c = rng.choice(possible_cols)

            for c in range(c0, c1 + 1):
                if c != passage_c:
                    walls.add((wall_r, c))

            _divide(r0, wall_r - 1, c0, c1)
            _divide(wall_r + 1, r1, c0, c1)
        else:
            possible_cols = [c for c in range(c0 + 1, c1) if c % 2 == 1]
            possible_rows = [r for r in range(r0, r1 + 1) if r % 2 == 0]
            if not possible_cols or not possible_rows:
                return
            wall_c = rng.choice(possible_cols)
            passage_r = rng.choice(possible_rows)

            for r in range(r0, r1 + 1):
                if r != passage_r:
                    walls.add((r, wall_c))

            _divide(r0, r1, c0, wall_c - 1)
            _divide(r0, r1, wall_c + 1, c1)

    _divide(0, rows - 1, 0, cols - 1)

    # Guarantee start and end are never blocked, and if either sits on an odd-odd
    # coordinate, clear at least one adjacent cell to preserve solvability.
    for terminal in (resolved_start, resolved_end):
        walls.discard(terminal)
        tr, tc = terminal
        if tr % 2 == 1 and tc % 2 == 1:
            for dr, dc in ((-1, 0), (1, 0), (0, -1), (0, 1)):
                nr, nc = tr + dr, tc + dc
                if 0 <= nr < rows and 0 <= nc < cols:
                    walls.discard((nr, nc))
                    break

    return MazeResult(
        rows=rows,
        cols=cols,
        seed=resolved_seed,
        start=resolved_start,
        end=resolved_end,
        obstacles=sorted(walls),
    )
