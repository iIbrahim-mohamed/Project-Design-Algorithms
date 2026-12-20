"""Unit tests for BFS, DFS, Dijkstra, and A* pathfinding algorithms."""

import pytest

from app.algorithms.astar import run_astar
from app.algorithms.bfs import run_bfs
from app.algorithms.dfs import run_dfs
from app.algorithms.dijkstra import run_dijkstra
from app.utils.validation import build_grid


def test_bfs_shortest_unweighted_path():
    grid = build_grid(
        rows=5,
        cols=5,
        start=(0, 0),
        end=(4, 4),
        obstacles={(1, 0), (1, 1), (1, 2), (1, 3)},
    )
    res = run_bfs(grid)
    assert res.found is True
    assert res.path[0] == (0, 0)
    assert res.path[-1] == (4, 4)
    # Shortest path goes around (1,4): 8 steps
    assert res.path_length == 8
    assert res.total_cost == 8.0
    assert res.guarantees_optimal is True
    assert len(res.events) > 0


def test_bfs_unreachable():
    grid = build_grid(
        rows=4,
        cols=4,
        start=(0, 0),
        end=(3, 3),
        obstacles={(0, 1), (1, 0), (1, 1)},
    )
    res = run_bfs(grid)
    assert res.found is False
    assert res.path == []
    assert res.path_length == 0
    assert res.total_cost == 0.0


def test_dfs_recursive_valid_path():
    grid = build_grid(
        rows=6,
        cols=6,
        start=(0, 0),
        end=(5, 5),
        obstacles={(0, 1), (1, 1), (2, 1), (3, 1), (4, 1)},
    )
    res = run_dfs(grid)
    assert res.found is True
    assert res.execution_mode == "recursive"
    assert res.path[0] == (0, 0)
    assert res.path[-1] == (5, 5)
    assert res.guarantees_optimal is False
    # Verify every step in path is adjacent and not an obstacle
    for i in range(len(res.path) - 1):
        r1, c1 = res.path[i]
        r2, c2 = res.path[i + 1]
        assert abs(r1 - r2) + abs(c1 - c2) == 1
        assert res.path[i + 1] not in grid.obstacles


def test_dfs_large_grid_iterative_fallback():
    # 30x30 = 900 cells > RECURSIVE_CELL_LIMIT (750)
    grid = build_grid(rows=30, cols=30, start=(0, 0), end=(29, 29))
    res = run_dfs(grid)
    assert res.found is True
    assert res.execution_mode == "iterative_fallback"
    assert res.path[0] == (0, 0)
    assert res.path[-1] == (29, 29)


def test_dfs_unreachable():
    grid = build_grid(
        rows=4,
        cols=4,
        start=(0, 0),
        end=(3, 3),
        obstacles={(2, 0), (2, 1), (2, 2), (2, 3)},
    )
    res = run_dfs(grid)
    assert res.found is False
    assert res.path == []


def test_dijkstra_weighted_avoids_expensive_cell():
    # Direct path along row 0 has heavy weight=20 at (0,1) and (0,2).
    # Detour through row 1 costs 1 + 1 + 1 + 1 = 4.
    grid = build_grid(
        rows=3,
        cols=4,
        start=(0, 0),
        end=(0, 3),
        weights={(0, 1): 20.0, (0, 2): 20.0},
    )
    res = run_dijkstra(grid)
    assert res.found is True
    assert res.total_cost == 5.0  # (0,0)->(1,0)->(1,1)->(1,2)->(1,3)->(0,3) = 5 steps of weight 1
    assert (0, 1) not in res.path
    assert (0, 2) not in res.path


def test_dijkstra_unreachable():
    grid = build_grid(
        rows=3,
        cols=3,
        start=(0, 0),
        end=(2, 2),
        obstacles={(1, 0), (1, 1), (1, 2)},
    )
    res = run_dijkstra(grid)
    assert res.found is False
    assert res.path == []


def test_astar_matches_dijkstra_optimal_cost_on_weighted_grid():
    weights = {(0, 1): 15.0, (1, 1): 15.0, (2, 1): 15.0, (2, 2): 5.0}
    obstacles = {(1, 3), (2, 3)}
    grid = build_grid(
        rows=5,
        cols=5,
        start=(0, 0),
        end=(0, 4),
        obstacles=obstacles,
        weights=weights,
    )
    dijkstra_res = run_dijkstra(grid)
    astar_res = run_astar(grid)

    assert astar_res.found is True
    assert dijkstra_res.found is True
    assert astar_res.total_cost == dijkstra_res.total_cost
    assert astar_res.guarantees_optimal is True


def test_astar_explores_fewer_or_equal_nodes_than_dijkstra_open_grid():
    grid = build_grid(rows=15, cols=15, start=(2, 2), end=(12, 12))
    dijkstra_res = run_dijkstra(grid)
    astar_res = run_astar(grid)

    assert astar_res.found is True
    assert astar_res.total_cost == dijkstra_res.total_cost
    assert astar_res.nodes_visited < dijkstra_res.nodes_visited


def test_grid_validation_errors():
    with pytest.raises(ValueError):
        build_grid(rows=1, cols=5, start=(0, 0), end=(0, 1))
    with pytest.raises(ValueError):
        build_grid(rows=5, cols=5, start=(0, 0), end=(0, 0))
    with pytest.raises(ValueError):
        build_grid(rows=5, cols=5, start=(5, 0), end=(0, 1))
    with pytest.raises(ValueError):
        build_grid(rows=5, cols=5, start=(0, 0), end=(4, 4), obstacles={(0, 0)})
    with pytest.raises(ValueError):
        build_grid(rows=5, cols=5, start=(0, 0), end=(4, 4), weights={(1, 1): 0.5})
