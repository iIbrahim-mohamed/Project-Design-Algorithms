"""Common result types for pathfinding algorithms."""

from dataclasses import dataclass, field
from typing import Literal
from app.utils.validation import Coord


@dataclass(frozen=True)
class RawEvent:
    """Lightweight execution event emitted during search."""

    step: int
    type: Literal["discover", "explore", "goal_found"]
    node: Coord
    frontier_size: int
    g_score: float | None = None
    h_score: float | None = None
    f_score: float | None = None


@dataclass
class PathfindingResult:
    """Standardized output returned by every pathfinding algorithm."""

    algorithm: str
    technique: str
    found: bool
    path: list[Coord]
    visited_order: list[Coord]
    nodes_visited: int
    path_length: int
    total_cost: float
    max_frontier_size: int
    execution_time_ms: float
    memory_peak_kb: float
    weighted_aware: bool
    guarantees_optimal: bool
    execution_mode: str = "standard"
    events: list[RawEvent] = field(default_factory=list)
    notes: str | None = None
