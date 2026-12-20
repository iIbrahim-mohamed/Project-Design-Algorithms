"""Pydantic request schemas for PathFinder API."""

from typing import Literal
from pydantic import BaseModel, Field, model_validator


class Coordinate(BaseModel):
    """Represents a 0-indexed (row, col) position on the grid."""

    row: int = Field(..., ge=0, description="Zero-based row index")
    col: int = Field(..., ge=0, description="Zero-based column index")

    def to_tuple(self) -> tuple[int, int]:
        return (self.row, self.col)


class WeightedCell(BaseModel):
    """Represents a grid cell with a custom traversal weight >= 1."""

    row: int = Field(..., ge=0)
    col: int = Field(..., ge=0)
    weight: float = Field(..., ge=1.0, le=100.0, description="Traversal cost (>= 1.0)")


class GridRequest(BaseModel):
    """Input payload for running a pathfinding algorithm on a 2D grid."""

    rows: int = Field(..., ge=2, le=60, description="Number of grid rows (2 to 60)")
    cols: int = Field(..., ge=2, le=80, description="Number of grid columns (2 to 80)")
    start: Coordinate
    end: Coordinate
    obstacles: list[Coordinate] = Field(default_factory=list)
    weights: list[WeightedCell] = Field(default_factory=list)
    include_events: bool = Field(
        default=True,
        description="Whether to include step-by-step visualization events in the response",
    )

    @model_validator(mode="after")
    def validate_grid_constraints(self) -> "GridRequest":
        if self.start.row >= self.rows or self.start.col >= self.cols:
            raise ValueError(
                f"Start coordinate ({self.start.row}, {self.start.col}) is outside "
                f"grid bounds ({self.rows}x{self.cols})."
            )
        if self.end.row >= self.rows or self.end.col >= self.cols:
            raise ValueError(
                f"End coordinate ({self.end.row}, {self.end.col}) is outside "
                f"grid bounds ({self.rows}x{self.cols})."
            )
        if self.start.row == self.end.row and self.start.col == self.end.col:
            raise ValueError("Start and end coordinates cannot overlap.")

        start_t = self.start.to_tuple()
        end_t = self.end.to_tuple()

        for obs in self.obstacles:
            if obs.row >= self.rows or obs.col >= self.cols:
                raise ValueError(
                    f"Obstacle ({obs.row}, {obs.col}) is outside grid bounds ({self.rows}x{self.cols})."
                )
            t = obs.to_tuple()
            if t == start_t or t == end_t:
                raise ValueError(f"Obstacle at ({obs.row}, {obs.col}) cannot overlap start or end node.")

        for w in self.weights:
            if w.row >= self.rows or w.col >= self.cols:
                raise ValueError(
                    f"Weighted cell ({w.row}, {w.col}) is outside grid bounds ({self.rows}x{self.cols})."
                )

        return self


class MazeGenerateRequest(BaseModel):
    """Input payload for Recursive Divide & Conquer maze generation."""

    rows: int = Field(..., ge=5, le=60, description="Number of grid rows (5 to 60)")
    cols: int = Field(..., ge=5, le=80, description="Number of grid columns (5 to 80)")
    seed: int | None = Field(default=None, description="Optional random seed for reproducibility")
    start: Coordinate | None = None
    end: Coordinate | None = None


AlgorithmName = Literal["bfs", "dfs", "dijkstra", "astar"]


class BenchmarkRequest(BaseModel):
    """Input payload for benchmarking multiple algorithms on the exact same grid."""

    rows: int = Field(..., ge=2, le=60)
    cols: int = Field(..., ge=2, le=80)
    start: Coordinate
    end: Coordinate
    obstacles: list[Coordinate] = Field(default_factory=list)
    weights: list[WeightedCell] = Field(default_factory=list)
    algorithms: list[AlgorithmName] = Field(
        default=["bfs", "dfs", "dijkstra", "astar"],
        min_length=1,
    )


class ExportRequest(BaseModel):
    """Payload for exporting benchmark comparison results."""

    format: Literal["csv", "json"] = "json"
    grid_summary: dict = Field(default_factory=dict)
    results: list[dict] = Field(default_factory=list)
