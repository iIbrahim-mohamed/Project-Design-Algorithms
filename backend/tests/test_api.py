"""Integration tests for FastAPI endpoints."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_endpoint():
    resp = client.get("/api/health")
    assert resp.status_code == 200
    assert resp.json()["status"] == "ok"


ALGORITHMS = ["bfs", "dfs", "dijkstra", "astar"]


def test_all_algorithm_endpoints():
    payload = {
        "rows": 8,
        "cols": 8,
        "start": {"row": 0, "col": 0},
        "end": {"row": 7, "col": 7},
        "obstacles": [{"row": 3, "col": 0}, {"row": 3, "col": 1}, {"row": 3, "col": 2}],
        "weights": [{"row": 0, "col": 1, "weight": 5}],
        "include_events": True,
    }
    for algo in ALGORITHMS:
        resp = client.post(f"/api/algorithms/{algo}", json=payload)
        assert resp.status_code == 200, f"{algo} failed: {resp.text}"
        data = resp.json()
        assert data["metrics"]["found"] is True
        assert data["metrics"]["algorithm"] == algo
        assert len(data["path"]) > 0
        assert len(data["events"]) > 0


def test_invalid_coordinates_return_422_or_400():
    # Out of bounds start
    resp = client.post(
        "/api/algorithms/bfs",
        json={
            "rows": 5,
            "cols": 5,
            "start": {"row": 10, "col": 0},
            "end": {"row": 4, "col": 4},
        },
    )
    assert resp.status_code in (400, 422)

    # Overlapping start and end
    resp2 = client.post(
        "/api/algorithms/dijkstra",
        json={
            "rows": 5,
            "cols": 5,
            "start": {"row": 2, "col": 2},
            "end": {"row": 2, "col": 2},
        },
    )
    assert resp2.status_code in (400, 422)


def test_maze_generate_endpoint():
    resp = client.post(
        "/api/maze/generate",
        json={"rows": 15, "cols": 21, "seed": 2026},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["seed"] == 2026
    assert len(data["obstacles"]) > 0


def test_benchmark_compare_and_export():
    bench_resp = client.post(
        "/api/benchmark/compare",
        json={
            "rows": 10,
            "cols": 10,
            "start": {"row": 0, "col": 0},
            "end": {"row": 9, "col": 9},
            "obstacles": [{"row": 4, "col": 4}],
            "weights": [{"row": 1, "col": 0, "weight": 8}],
            "algorithms": ["bfs", "dfs", "dijkstra", "astar"],
        },
    )
    assert bench_resp.status_code == 200
    bench_data = bench_resp.json()
    assert len(bench_data["results"]) == 4
    assert bench_data["has_weights"] is True

    csv_resp = client.post(
        "/api/export",
        json={
            "format": "csv",
            "grid_summary": {"rows": 10, "cols": 10},
            "results": bench_data["results"],
        },
    )
    assert csv_resp.status_code == 200
    assert "text/csv" in csv_resp.headers["content-type"]
    assert "algorithm" in csv_resp.text

    json_resp = client.post(
        "/api/export",
        json={
            "format": "json",
            "grid_summary": {"rows": 10, "cols": 10},
            "results": bench_data["results"],
        },
    )
    assert json_resp.status_code == 200
    assert "application/json" in json_resp.headers["content-type"]
