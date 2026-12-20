# PathFinder – Intelligent Pathfinding & Algorithm Visualizer

**Course:** CET311 – Analysis and Design of Algorithms  
**Document Type:** Academic Project Report  
**Author:** Solo Developer (Individual Coursework Submission)  
**Date:** December 2026  

---

## 1. Cover Page

| Field | Details |
| --- | --- |
| **Project Title** | PathFinder – Intelligent Pathfinding & Algorithm Visualizer |
| **Course Code & Title** | CET311 – Analysis and Design of Algorithms |
| **System Architecture** | Python 3 + FastAPI Backend / React + TypeScript + Tailwind CSS Frontend |
| **Algorithmic Paradigms** | Graph Traversal (BFS), Recursion (DFS), Greedy (Dijkstra), Heuristic Search (A\*), Divide & Conquer (Maze Generation) |

---

## 2. Abstract

Pathfinding on weighted and unweighted two-dimensional grids is a foundational problem in computer science with direct applications in robotics, network routing, and game artificial intelligence. **PathFinder** is an interactive, full-stack educational web application developed for CET311 (Analysis and Design of Algorithms) to model grid pathfinding as a graph search problem, visualize real-time algorithm execution, and conduct scientifically fair empirical benchmarks. Five distinct algorithmic techniques are implemented independently in Python: Breadth-First Search (FIFO Queue Traversal), Depth-First Search (Recursive Traversal with safe iterative stack fallback), Dijkstra's Algorithm (Greedy Priority-Queue Search), A\* Search (Informed Heuristic Search with Manhattan distance), and Recursive Division (Divide & Conquer Maze Generation). Controlled experiments across unweighted mazes and weighted terrain grids demonstrate that while theoretical asymptotic bounds govern scalability, heuristic guidance in A\* reduced visited nodes by 33.6% on a 15×25 maze and by 73.7% on a 20×20 weighted terrain grid compared to Dijkstra's algorithm while preserving path optimality.

---

## 3. Introduction

Understanding how algorithmic paradigms behave in practice requires more than memorizing asymptotic notation. Two algorithms with identical worst-case Big-O bounds can exhibit dramatically different search footprints, memory profiles, and solution optimality depending on graph structure, edge weights, and traversal strategy. PathFinder bridges the gap between theoretical algorithm analysis and empirical observation by executing real Python implementations on a FastAPI backend, streaming exact exploration events to a React visualization engine, and benchmarking algorithms side by side on identical problem instances.

---

## 4. Problem Definition

Given a two-dimensional rectangular grid of dimensions $R \times C$ containing:
- A designated start cell $s = (r_s, c_s)$,
- A designated destination cell $t = (r_t, c_t)$ with $s \neq t$,
- A set of impassable obstacle cells $O \subset \{0, \dots, R-1\} \times \{0, \dots, C-1\}$ where $s, t \notin O$, and
- A traversal weight function $w(u) \ge 1$ for every passable cell $u$,

the objective is to:
1. Determine whether a valid 4-directional path $P = \langle v_0, v_1, \dots, v_k \rangle$ exists with $v_0 = s$, $v_k = t$, and $v_i \notin O$.
2. For optimal weighted algorithms (Dijkstra, A\*), minimize total path cost $\sum_{i=1}^{k} w(v_i)$.
3. For unweighted optimal algorithms (BFS), minimize hop count $k$.
4. Record exact visited-node order, frontier growth, execution time, and peak memory for comparative analysis.

---

## 5. Project Objectives

1. Implement at least three (five delivered) genuinely distinct algorithmic techniques in modular Python with strict input validation.
2. Provide an interactive 2D grid editor supporting obstacles, weighted terrain, draggable terminals, and reproducible maze generation.
3. Build a step-by-step visualization engine driven strictly by real backend execution events (play, pause, resume, stop, step, speed control, instant mode).
4. Provide a fair benchmarking dashboard that executes algorithms independently without animation overhead and exports results to CSV and JSON.
5. Produce complete technical documentation, automated test suites (Pytest, Vitest, Playwright), and this academic report.

---

## 6. Problem Representation

The 2D grid is represented internally by an immutable `Grid` dataclass (`backend/app/utils/validation.py`) storing:
- `rows: int`, `cols: int` (validated within $2 \le R \le 60$, $2 \le C \le 80$),
- `start: tuple[int, int]`, `end: tuple[int, int]`,
- `obstacles: frozenset[tuple[int, int]]` for $O(1)$ membership checks,
- `weights: dict[tuple[int, int], float]` mapping weighted cells to costs $\ge 1.0$ (default $1.0$).

Invalid states—such as out-of-bounds coordinates, overlapping start/end nodes, obstacles placed on terminals, or weights $< 1.0$—are rejected at both the Pydantic schema layer and the `build_grid` domain layer.

---

## 7. Graph Modeling

The grid induces a directed/undirected planar grid graph $G = (V, E)$:
- **Vertices ($V$):** Every passable cell $(r, c) \notin O$, so $|V| \le R \cdot C$.
- **Edges ($E$):** A directed edge $(u, v) \in E$ exists between passable cells $u = (r_u, c_u)$ and $v = (r_v, c_v)$ if and only if $|r_u - r_v| + |c_u - c_v| = 1$ (4-directional movement in deterministic order: Up, Right, Down, Left). Thus $|E| \le 4|V|$.
- **Edge Cost:** Entering cell $v$ from an adjacent cell $u$ incurs cost $c(u, v) = w(v) \ge 1$.

---

## 8. Algorithmic Techniques

A core requirement of CET311 is demonstrating genuinely distinct algorithmic paradigms rather than minor variations of a single approach:

1. **Graph Traversal / Queue-Based Search (BFS):** Uses a First-In-First-Out (FIFO) `collections.deque` to explore vertices in non-decreasing order of hop distance.
2. **Recursion / Depth-First Traversal (DFS):** Uses recursive call-stack backtracking to explore one branch completely before backtracking, with an automatic iterative stack fallback for grids exceeding 750 cells to prevent Python `RecursionError`.
3. **Greedy Algorithm (Dijkstra's Algorithm):** Uses a binary min-heap (`heapq`) to greedily select and finalize the unvisited vertex with minimum tentative distance $d[u]$.
4. **Heuristic Search (A\* Search):** Uses an informed evaluation function $f(n) = g(n) + h(n)$ combining exact path cost $g(n)$ with an admissible, consistent Manhattan distance heuristic $h(n)$.
5. **Divide & Conquer (Recursive Division Maze Generation):** Recursively partitions a rectangular chamber into two independent sub-chambers separated by a wall with one passage gap.

---

## 9. Algorithm Explanations

### 9.1 Breadth-First Search (BFS)
BFS expands the grid in concentric waves from `start`. Each neighbor is marked visited upon discovery (before enqueueing) to prevent duplicate queue entries. Because every unweighted edge has cost 1, the first time `end` is dequeued guarantees the minimum-hop path. BFS ignores cell weights.

### 9.2 Depth-First Search (DFS)
DFS plunges as deep as possible along the first available neighbor before backtracking. For grids with $R \cdot C \le 750$, `run_dfs` executes a true recursive function `_dfs_recursive(node, depth)`. For larger grids, it switches to an explicit stack (`iterative_fallback`) pushing neighbors in reverse order so the exploration order remains consistent without risking stack overflow. DFS finds *a* valid path if one exists, but **does not guarantee optimality**.

### 9.3 Dijkstra's Algorithm
Dijkstra maintains tentative distances `distances[v]` initialized to $\infty$ (except `distances[start] = 0`). At each step, the min-heap pops the node `u` with smallest distance. Stale heap entries for already-finalized nodes are skipped. Each neighbor `v` is relaxed if `distances[u] + weight(v) < distances[v]`. Because all weights are $\ge 1$, Dijkstra guarantees the minimum-cost path.

### 9.4 A\* Search
A\* orders its min-heap by $f(n) = g(n) + h(n)$ (with $h(n)$ as tie-breaker), where $h(n) = |r_n - r_{\text{end}}| + |c_n - c_{\text{end}}|$. Because every cell weight satisfies $w(v) \ge 1$, Manhattan distance never overestimates the true remaining cost ($h(n) \le h^*(n)$) and satisfies the triangle inequality ($h(u) \le c(u, v) + h(v)$). Therefore, A\* is both **admissible** and **consistent**, guaranteeing an optimal path while focusing exploration toward the goal instead of expanding uniformly in all directions like Dijkstra.

---

## 10. Pseudocode

```text
BFS(Grid, start, end):
  queue <- Queue([start]); visited <- {start}; parent[start] <- NULL
  while queue is not empty:
    u <- queue.pop_front()
    if u == end: return reconstruct_path(parent, start, end)
    for v in neighbors(Grid, u):
      if v not in visited:
        visited.add(v); parent[v] <- u; queue.push_back(v)
  return []
```

```text
DFS(Grid, u, end, visited, parent):
  visited.add(u)
  if u == end: return TRUE
  for v in neighbors(Grid, u):
    if v not in visited:
      parent[v] <- u
      if DFS(Grid, v, end, visited, parent): return TRUE
  return FALSE
```

```text
DIJKSTRA(Grid, start, end):
  dist[start] <- 0; pq <- MinHeap([(0, start)]); visited <- {}
  while pq is not empty:
    (d, u) <- pq.pop_min()
    if u in visited: continue
    visited.add(u)
    if u == end: return reconstruct_path(parent, start, end)
    for v in neighbors(Grid, u):
      if v not in visited and d + weight(v) < dist[v]:
        dist[v] <- d + weight(v); parent[v] <- u; pq.push((dist[v], v))
```

```text
A_STAR(Grid, start, end):
  g[start] <- 0; f[start] <- manhattan(start, end)
  pq <- MinHeap([(f[start], start)]); closed <- {}
  while pq is not empty:
    u <- pq.pop_min()
    if u in closed: continue
    closed.add(u)
    if u == end: return reconstruct_path(parent, start, end)
    for v in neighbors(Grid, u):
      if v in closed: continue
      tentative_g <- g[u] + weight(v)
      if tentative_g < g[v]:
        g[v] <- tentative_g; parent[v] <- u
        pq.push((tentative_g + manhattan(v, end), v))
```

---

## 11. Time Complexity Analysis

Let $V = R \cdot C$ be the number of cells and $E \le 4V$ be the number of 4-directional edges.

| Algorithm | Time Complexity | Analytical Justification |
| --- | --- | --- |
| **BFS** | $O(V + E) = O(R \cdot C)$ | Each vertex is enqueued and dequeued at most once; each edge is inspected at most twice. |
| **DFS** | $O(V + E) = O(R \cdot C)$ | Each vertex is visited at most once; each incident edge is traversed at most once. |
| **Dijkstra** | $O((V + E) \log V)$ | Using a binary min-heap (`heapq`), up to $|V|$ extractions and $|E|$ relaxations each cost $O(\log V)$. |
| **A\* Search** | Input-dependent (worst-case $O((V + E) \log V)$) | Practical runtime depends on heuristic tightness and obstacle geometry; no single tight bound holds universally across all inputs. With a closed set on a finite grid, worst-case time is bounded by $O((V + E) \log V)$. |

---

## 12. Space Complexity Analysis

| Algorithm | Space Complexity | Primary Data Structures |
| --- | --- | --- |
| **BFS** | $O(V)$ | `deque` frontier, `visited` set, `parent` dictionary. |
| **DFS** | $O(V)$ | Call stack (or explicit stack) up to depth $V$, `visited` set, `parent` dictionary. |
| **Dijkstra** | $O(V)$ | Binary min-heap, `distances` map, `visited` set, `parent` dictionary. |
| **A\* Search** | $O(V)$ | Binary min-heap, `g_scores` map, `closed_set`, `parent` dictionary. |

---

## 13. Divide & Conquer Maze Generation

The maze generator (`backend/app/maze/division_generator.py`) implements **Recursive Spatial Division**:
1. **Base Case:** If chamber height $< 3$ or width $< 3$, stop dividing.
2. **Divide:** Select split orientation (horizontal if height $>$ width, vertical if width $>$ height, random if square). Place a wall along an **odd** row/column index and carve a single passage along an **even** index. This parity invariant guarantees that perpendicular walls never seal off existing passages.
3. **Conquer:** Recursively divide the two resulting sub-chambers using a seeded `random.Random(seed)` PRNG for 100% reproducibility.

**Recurrence & Complexity:**  
Let $A = R \cdot C$ be the chamber area and $L \le \max(R, C)$ be the length of the dividing wall:
$$T(A) = T(A_1) + T(A_2) + \Theta(L), \quad A_1 + A_2 < A$$
Because each grid cell is written as a wall at most once across the entire recursion tree, the sum of all wall-drawing work is $\Theta(R \cdot C)$. Space complexity is $O(R \cdot C)$ for wall storage plus $O(R + C)$ recursion stack depth.

---

## 14. System Architecture

PathFinder follows a decoupled client-server architecture:
- **Frontend (React 19 + TypeScript + Vite + Tailwind CSS):** Provides the interactive grid editor, step-by-step animation player, Recharts comparison dashboard, Algorithm Explorer, and About page. Communicates via Vite's `/api` proxy to FastAPI.
- **Backend (Python 3 + FastAPI + Pydantic + Uvicorn):** Executes all algorithms and maze generation, validates inputs, measures wall-clock time (`time.perf_counter`) and peak memory (`tracemalloc`), and serves CSV/JSON exports.

![PathFinder Dashboard](screenshots/01-dashboard.png)

---

## 15. Implementation Details

- **Synchronized Event Streaming:** During visualization, each algorithm emits lightweight `RawEvent(step, type, node, frontier_size, g_score, h_score, f_score)` records (`discover`, `explore`, `goal_found`). The frontend replays these exact events using a cancellable timer loop, ensuring animations never fabricate search steps.
- **Fair Benchmarking Mode:** `run_benchmark` invokes every algorithm with `collect_events=False` so event-list allocation does not skew timing or memory measurements.
- **UI Views:**
  - *Visualizer:* Interactive grid with brush tools, weight slider, maze seed input, and live telemetry.
  - *Comparison:* Multi-algorithm benchmark runner with Recharts bar charts, sortable rankings, and CSV/JSON export.
  - *Explorer:* Detailed pseudocode, complexity, and trade-offs.

![PathFinder Visualizer](screenshots/02-visualizer.png)

---

## 16. Experimental Methodology

All experiments were executed locally on the Python 3.15.2 backend using `run_benchmark(grid, ['bfs', 'dfs', 'dijkstra', 'astar'])` with visualization event collection disabled. Three controlled scenarios were tested:
1. **Scenario 1 (15×25 Divide & Conquer Maze, `seed=2026`):** Unweighted maze from `(2, 2)` to `(12, 22)`.
2. **Scenario 2 (25×40 Divide & Conquer Maze, `seed=42`):** Large 1,000-cell unweighted maze from `(0, 0)` to `(24, 39)`, triggering DFS's `iterative_fallback` mode ($> 750$ cells).
3. **Scenario 3 (20×20 Weighted Terrain Grid):** Open grid from `(10, 1)` to `(10, 18)` with a high-cost central band (`rows 4..15, cols 6..13`, weight $= 10.0$).

*Note on Measurement Validity:* Wall-clock runtime (`ms`) depends on host CPU load and interpreter state and should be interpreted alongside machine-independent metrics (`nodes_visited`, `max_frontier_size`, `total_cost`). Furthermore, unweighted algorithms (BFS, DFS) report hop-count cost and cannot be compared directly against weighted costs on Scenario 3 as if they solved the same objective.

---

## 17. Experimental Results

### Scenario 1: 15×25 Divide & Conquer Maze (`seed=2026`, Unweighted)

| Algorithm | Found | Nodes Visited | Path Length | Total Cost | Max Frontier | Runtime (ms) | Peak Memory (KB) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **BFS** | Yes | 143 | 50 | 50.0 | 8 | 0.3418 | 24.61 |
| **DFS** (`recursive`) | Yes | 175 | 50 | 50.0 | 61 | 0.5120 | 41.16 |
| **Dijkstra** | Yes | 143 | 50 | 50.0 | 8 | 0.6724 | 23.12 |
| **A\*** | Yes | **95** | 50 | 50.0 | 8 | 0.5020 | 23.54 |

### Scenario 2: 25×40 Divide & Conquer Maze (`seed=42`, 1,000 Cells)

| Algorithm | Found | Nodes Visited | Path Length | Total Cost | Max Frontier | Runtime (ms) | Peak Memory (KB) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **BFS** | Yes | 515 | 91 | 91.0 | 11 | 1.0239 | 80.79 |
| **DFS** (`iterative_fallback`) | Yes | 233 | 95 | 95.0 | 17 | 0.8258 | 34.89 |
| **Dijkstra** | Yes | 515 | 91 | 91.0 | 11 | 1.8020 | 87.29 |
| **A\*** | Yes | **409** | 91 | 91.0 | 20 | 2.0014 | 94.67 |

### Scenario 3: 20×20 Weighted Terrain Grid (Center Band Weight = 10.0)

| Algorithm | Weighted-Aware? | Optimal? | Nodes Visited | Path Length | Reported Cost | Max Frontier | Runtime (ms) |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **BFS** | No | No (ignores weights) | 271 | 17 | 17.0 (unweighted) | 23 | 0.3475 |
| **DFS** (`recursive`) | No | No | 58 | 57 | 57.0 (unweighted) | 58 | 0.0987 |
| **Dijkstra** | Yes | **Yes** | 335 | 29 | **29.0** | 49 | 1.6222 |
| **A\*** | Yes | **Yes** | **88** | 29 | **29.0** | 58 | 0.6453 |

![PathFinder Comparison Dashboard](screenshots/03-comparison.png)

---

## 18. Performance Comparison

1. **Search Efficiency (A\* vs. Dijkstra):** In Scenario 1, A\* visited 95 nodes compared to Dijkstra's 143 (−33.6%). In Scenario 3, A\* visited 88 nodes versus Dijkstra's 335 (−73.7%) while achieving the exact same optimal weighted cost (29.0).
2. **Heuristic Overhead vs. Asymptotic Savings:** In Scenario 2 (a dense winding maze), A\* visited fewer nodes than Dijkstra (409 vs. 515), yet its wall-clock time was slightly higher (2.00 ms vs. 1.80 ms) because per-node Manhattan calculation and tie-breaking tuple comparisons outweighed the 106-node reduction at small $N = 1000$.
3. **Non-Optimality of DFS:** In Scenario 2, DFS found a path of length 95 instead of the optimal 91; in Scenario 3, it wandered 57 steps.
4. **Weighted Terrain Correctness:** In Scenario 3, BFS took the 17-step straight line through the weight-10 band (which incurs a true weighted cost of $9 + 8 \times 10 = 89.0$), whereas Dijkstra and A\* detoured around the band for an optimal weighted cost of **29.0**.

---

## 19. Advantages and Limitations

- **Strengths:** Clean separation of concerns, five genuinely distinct algorithmic techniques, reproducible Divide & Conquer mazes, real backend event replay, and automated Pytest/Vitest/Playwright verification.
- **Limitations:** Movement is restricted to 4-directional cardinal steps (diagonal movement is excluded); `tracemalloc` measures Python object allocations rather than full OS RSS; and very large grids ($> 60 \times 80$) are capped in the UI to maintain responsive DOM rendering.

---

## 20. Conclusion

PathFinder successfully demonstrates how theoretical algorithm design translates into measurable real-world behavior. Through controlled experiments on both unweighted mazes and weighted grids, the project confirms BFS's unweighted optimality, DFS's non-optimal depth-first behavior, Dijkstra's greedy weighted optimality, A\*'s heuristic node-reduction advantage, and Recursive Division's $\Theta(R \cdot C)$ Divide & Conquer maze construction.

---

## 21. References

1. Cormen, T. H., Leiserson, C. E., Rivest, R. L., & Stein, C. (2022). *Introduction to Algorithms* (4th ed.). MIT Press.
2. Hart, P. E., Nilsson, N. J., & Raphael, B. (1968). A Formal Basis for the Heuristic Determination of Minimum Cost Paths. *IEEE Transactions on Systems Science and Cybernetics*, 4(2), 100–107.
3. Dijkstra, E. W. (1959). A note on two problems in connexion with graphs. *Numerische Mathematik*, 1(1), 269–271.
4. FastAPI Documentation. https://fastapi.tiangolo.com/
5. React & TypeScript Documentation. https://react.dev/
