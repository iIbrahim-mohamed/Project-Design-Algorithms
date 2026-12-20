"""Pydantic response schemas for PathFinder API."""

from typing import Literal
from pydantic import BaseModel
from app.schemas.requests import Coordinate


class AlgorithmEvent(BaseModel):
    """A single real-time execution event emitted by a pathfinding algorithm."""

    step: int
    type: Literal["discover", "explore", "goal_found"]
    node: Coordinate
    frontier_size: int
    g_score: float | None = None
    h_score: float | None = None
    f_score: float | None = None


class AlgorithmMetrics(BaseModel):
    """Execution statistics collected during a single algorithm run."""

    algorithm: str
    technique: str
    found: bool
    nodes_visited: int
    path_length: int
    total_cost: float
    max_frontier_size: int
    execution_time_ms: float
    memory_peak_kb: float
    weighted_aware: bool
    guarantees_optimal: bool
    execution_mode: str = "standard"


class AlgorithmResponse(BaseModel):
    """Full response from a pathfinding endpoint."""

    metrics: AlgorithmMetrics
    path: list[Coordinate]
    visited_order: list[Coordinate]
    events: list[AlgorithmEvent]
    notes: str | None = None


class MazeGenerateResponse(BaseModel):
    """Response from the Recursive Divide & Conquer maze generator."""

    rows: int
    cols: int
    seed: int
    start: Coordinate
    end: Coordinate
    obstacles: list[Coordinate]
    technique: str
    recurrence: str
    complexity: str


class BenchmarkResponse(BaseModel):
    """Response containing fair comparison metrics across selected algorithms."""

    grid_rows: int
    grid_cols: int
    obstacle_count: int
    weighted_cell_count: int
    has_weights: bool
    results: list[AlgorithmMetrics]
    paths: dict[str, list[Coordinate]]
    disclaimer: str
