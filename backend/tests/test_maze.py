"""Unit tests for Recursive Divide & Conquer maze generator."""

import pytest

from app.algorithms.bfs import run_bfs
from app.maze.division_generator import generate_recursive_division_maze
from app.utils.validation import build_grid


@pytest.mark.parametrize(
    "rows,cols",
    [(5, 5), (10, 10), (15, 25), (20, 30), (21, 31)],
)
def test_maze_is_solvable_across_dimensions(rows: int, cols: int):
    maze = generate_recursive_division_maze(rows=rows, cols=cols, seed=42)
    grid = build_grid(
        rows=maze.rows,
        cols=maze.cols,
        start=maze.start,
        end=maze.end,
        obstacles=set(maze.obstacles),
    )
    bfs_res = run_bfs(grid, collect_events=False)
    assert bfs_res.found is True
    assert maze.start not in maze.obstacles
    assert maze.end not in maze.obstacles
    assert len(maze.obstacles) > 0


def test_maze_reproducibility_with_fixed_seed():
    m1 = generate_recursive_division_maze(rows=15, cols=21, seed=12345)
    m2 = generate_recursive_division_maze(rows=15, cols=21, seed=12345)
    m3 = generate_recursive_division_maze(rows=15, cols=21, seed=99999)

    assert m1.obstacles == m2.obstacles
    assert m1.seed == m2.seed == 12345
    assert m1.obstacles != m3.obstacles


def test_maze_solvable_with_odd_start_and_end():
    maze = generate_recursive_division_maze(
        rows=16,
        cols=16,
        seed=77,
        start=(3, 3),
        end=(13, 13),
    )
    grid = build_grid(
        rows=maze.rows,
        cols=maze.cols,
        start=maze.start,
        end=maze.end,
        obstacles=set(maze.obstacles),
    )
    bfs_res = run_bfs(grid, collect_events=False)
    assert bfs_res.found is True


def test_maze_invalid_dimensions():
    with pytest.raises(ValueError):
        generate_recursive_division_maze(rows=4, cols=10)
    with pytest.raises(ValueError):
        generate_recursive_division_maze(rows=10, cols=10, start=(0, 0), end=(0, 0))
