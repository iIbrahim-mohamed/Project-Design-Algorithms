"""Grid representation and input validation utilities."""

from dataclasses import dataclass


Coord = tuple[int, int]

# Consistent 4-directional movement order: Up, Right, Down, Left
DIRECTIONS: tuple[Coord, ...] = ((-1, 0), (0, 1), (1, 0), (0, -1))


@dataclass(frozen=True)
class Grid:
    """Immutable 2D grid model for pathfinding algorithms."""

    rows: int
    cols: int
    start: Coord
    end: Coord
    obstacles: frozenset[Coord]
    weights: dict[Coord, float]

    def in_bounds(self, node: Coord) -> bool:
        r, c = node
        return 0 <= r < self.rows and 0 <= c < self.cols

    def is_passable(self, node: Coord) -> bool:
        return node not in self.obstacles

    def get_weight(self, node: Coord) -> float:
        """Return traversal cost to enter `node` (default 1.0)."""
        return self.weights.get(node, 1.0)

    def neighbors(self, node: Coord) -> list[Coord]:
        """Return valid, passable 4-directional neighbors in deterministic order."""
        r, c = node
        result: list[Coord] = []
        for dr, dc in DIRECTIONS:
            nxt = (r + dr, c + dc)
            if self.in_bounds(nxt) and self.is_passable(nxt):
                result.append(nxt)
        return result


def build_grid(
    rows: int,
    cols: int,
    start: Coord,
    end: Coord,
    obstacles: set[Coord] | list[Coord] | None = None,
    weights: dict[Coord, float] | None = None,
) -> Grid:
    """Validate grid parameters and construct a Grid instance."""
    if rows < 2 or cols < 2:
        raise ValueError("Grid dimensions must be at least 2x2.")
    if not (0 <= start[0] < rows and 0 <= start[1] < cols):
        raise ValueError(f"Start {start} is out of bounds for {rows}x{cols} grid.")
    if not (0 <= end[0] < rows and 0 <= end[1] < cols):
        raise ValueError(f"End {end} is out of bounds for {rows}x{cols} grid.")
    if start == end:
        raise ValueError("Start and end coordinates cannot be identical.")

    obs_set = frozenset(obstacles or ())
    for obs in obs_set:
        if not (0 <= obs[0] < rows and 0 <= obs[1] < cols):
            raise ValueError(f"Obstacle {obs} is out of bounds for {rows}x{cols} grid.")
        if obs == start or obs == end:
            raise ValueError(f"Obstacle {obs} cannot overlap start or end.")

    clean_weights: dict[Coord, float] = {}
    if weights:
        for cell, w in weights.items():
            if not (0 <= cell[0] < rows and 0 <= cell[1] < cols):
                raise ValueError(f"Weighted cell {cell} is out of bounds.")
            if w < 1.0:
                raise ValueError(f"Cell weight at {cell} must be >= 1.0 (got {w}).")
            if cell not in obs_set:
                clean_weights[cell] = float(w)

    return Grid(
        rows=rows,
        cols=cols,
        start=start,
        end=end,
        obstacles=obs_set,
        weights=clean_weights,
    )
