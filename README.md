# PathFinder – Intelligent Pathfinding & Algorithm Visualizer

**Course:** CET311 – Analysis and Design of Algorithms  
**Role:** Solo Full-Stack & Algorithm Engineering Project

PathFinder is an interactive, educational web application that implements, visualizes, and benchmarks five distinct algorithmic techniques on 2D weighted and unweighted grids.

---

## Key Features

- **5 Distinct Algorithmic Techniques:**
  1. **Breadth-First Search (BFS)** — *Graph Traversal / Queue-Based Search (FIFO)*
  2. **Depth-First Search (DFS)** — *Recursion / Depth-First Traversal* (with automatic iterative stack fallback above 750 cells)
  3. **Dijkstra's Algorithm** — *Greedy Algorithm* (binary min-heap priority queue, weighted-cell support)
  4. **A\* Search** — *Heuristic Search* (Manhattan distance $h(n)$, $f(n) = g(n) + h(n)$, admissible & consistent for weights $\ge 1$)
  5. **Recursive Division Maze Generator** — *Divide & Conquer* (reproducible via random seeds, guaranteed solvable)
- **Interactive Grid System:** Click/drag walls, erase obstacles, paint weighted cells (2–20), drag start/end terminals, resize dimensions (up to 40×60 in UI, 60×80 in API), and generate seeded mazes.
- **Real-Time Visualization Engine:** Play, pause, resume, stop, step-by-step execution, adjustable animation delay, and instant mode—all driven by actual backend execution events.
- **Algorithm Comparison Dashboard:** Runs selected algorithms independently on the exact same grid without animation overhead, displaying charts, tables, rankings, and **CSV / JSON export**.
- **Algorithm Explorer & Academic Report:** Built-in pseudocode, complexity analysis, and a complete CET311 academic report in [`docs/CET311_Academic_Report.md`](docs/CET311_Academic_Report.md).

---

## Project Folder Structure

```text
project des/
├── backend/
│   ├── app/
│   │   ├── main.py                     # FastAPI entry point & CORS/error handlers
│   │   ├── api/routes.py               # REST API endpoints
│   │   ├── algorithms/
│   │   │   ├── bfs.py                  # BFS (Queue-based traversal)
│   │   │   ├── dfs.py                  # DFS (Recursive + iterative fallback)
│   │   │   ├── dijkstra.py             # Dijkstra (Greedy min-heap)
│   │   │   ├── astar.py                # A* (Manhattan heuristic search)
│   │   │   └── types.py                # Shared result/event dataclasses
│   │   ├── maze/
│   │   │   └── division_generator.py   # Recursive Divide & Conquer maze generator
│   │   ├── schemas/
│   │   │   ├── requests.py             # Pydantic input validation models
│   │   │   └── responses.py            # Pydantic output models
│   │   ├── services/
│   │   │   ├── benchmark.py            # Fair multi-algorithm benchmarking
│   │   │   └── path_reconstruction.py  # Parent-pointer reconstruction & cost
│   │   └── utils/validation.py         # Grid model & bounds validation
│   ├── tests/                          # Pytest unit & API integration tests
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/                 # Navbar, InteractiveGrid
│   │   ├── data/algorithmsCatalog.ts   # Explorer pseudocode & complexity docs
│   │   ├── pages/                      # Dashboard, Visualizer, Comparison, Explorer, About
│   │   ├── services/api.ts             # Typed REST API client
│   │   ├── types/pathfinder.ts         # TypeScript interfaces
│   │   └── test/App.test.tsx           # Vitest + RTL component tests
│   ├── e2e/pathfinder.spec.ts          # Playwright E2E test suite
│   ├── playwright.config.ts
│   ├── vite.config.ts
│   └── package.json
├── docs/
│   ├── CET311_Academic_Report.md       # Complete CET311 academic report
│   └── screenshots/                    # Verified application screenshots
├── start.bat                           # One-click Windows startup script
└── README.md
```

---

## Requirements

- **Python:** 3.11+ (tested on Python 3.15.2)
- **Node.js:** 20+ (tested on Node v26.13.1 / npm 11.20.0)
- **OS:** Windows 10/11 (works on macOS/Linux with standard `python3` / `npm` commands)

---

## Windows Setup Guide

### 1. Backend Setup
```powershell
cd backend
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 2. Frontend Setup
```powershell
cd frontend
npm.cmd install
```

### 3. Quick Startup (Recommended on Windows)
Double-click `start.bat` in the project root, or run from PowerShell:
```powershell
.\start.bat
```
Then open **http://localhost:5173** in your browser.

### Manual Startup (Two Terminals)
Terminal 1 (Backend):
```powershell
cd backend
.\.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001 --reload
```
Terminal 2 (Frontend):
```powershell
cd frontend
npm.cmd run dev
```

---

## API Documentation

Interactive Swagger UI is available at **http://127.0.0.1:8001/docs** when the backend is running.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Service health check |
| `POST` | `/api/algorithms/bfs` | Execute BFS (unweighted shortest path) |
| `POST` | `/api/algorithms/dfs` | Execute DFS (recursive / iterative fallback) |
| `POST` | `/api/algorithms/dijkstra` | Execute Dijkstra (weighted minimum-cost path) |
| `POST` | `/api/algorithms/astar` | Execute A* (Manhattan heuristic search) |
| `POST` | `/api/maze/generate` | Generate Divide & Conquer maze with optional seed |
| `POST` | `/api/benchmark/compare` | Benchmark multiple algorithms on identical grid |
| `POST` | `/api/export` | Export benchmark results as CSV or JSON |

### Example API Request (`POST /api/algorithms/astar`)
```json
{
  "rows": 10,
  "cols": 10,
  "start": { "row": 0, "col": 0 },
  "end": { "row": 9, "col": 9 },
  "obstacles": [{ "row": 3, "col": 3 }, { "row": 3, "col": 4 }],
  "weights": [{ "row": 1, "col": 0, "weight": 8 }],
  "include_events": true
}
```

---

## Testing Instructions

### Backend Unit & API Tests (Pytest)
```powershell
cd backend
.\.venv\Scripts\python.exe -m pytest -v
```

### Frontend Unit & Component Tests (Vitest + RTL)
```powershell
cd frontend
npx.cmd vitest run
```

### End-to-End Tests (Playwright)
Start both backend (`:8001`) and frontend (`:5173`), then run:
```powershell
cd frontend
npx.cmd playwright test
```

---

## Troubleshooting

- **`npm` blocked by PowerShell execution policy:** Use `npm.cmd` and `npx.cmd` instead of `npm` / `npx`.
- **`python` opens Microsoft Store:** Use `py` on Windows or the explicit venv interpreter `backend\.venv\Scripts\python.exe`.
- **API Offline badge in UI:** Ensure the FastAPI backend is running on port `8001`. Vite proxies `/api/*` requests to `http://127.0.0.1:8001`.
