import type { AlgorithmId } from '../types/pathfinder'

export interface AlgorithmDoc {
  id: AlgorithmId | 'divide_conquer_maze'
  name: string
  shortName: string
  technique: string
  techniqueJustification: string
  description: string
  howItWorks: string[]
  pseudocode: string
  timeComplexity: string
  spaceComplexity: string
  complexityNotes: string
  weightedAware: boolean
  guaranteesOptimal: string
  advantages: string[]
  limitations: string[]
  bestUseCases: string[]
  accentColor: string
}

export const ALGORITHMS_CATALOG: AlgorithmDoc[] = [
  {
    id: 'bfs',
    name: 'Breadth-First Search (BFS)',
    shortName: 'BFS',
    technique: 'Graph Traversal / Queue-Based Search (FIFO)',
    techniqueJustification:
      'Uses a First-In-First-Out (FIFO) queue to expand vertices in strict non-decreasing order of hop distance from the source, forming a breadth-first search tree.',
    description:
      'BFS explores the grid in concentric waves, visiting every cell at distance d before any cell at distance d + 1. On unweighted grids, it is guaranteed to find a path with the minimum number of steps.',
    howItWorks: [
      'Initialize a FIFO queue with the start node and mark start as visited.',
      'Dequeue the front node u; if u equals the destination, reconstruct the path.',
      'For each passable 4-directional neighbor v of u not yet visited, mark v visited, record parent[v] = u, and enqueue v.',
      'Repeat until the destination is reached or the queue becomes empty.',
    ],
    pseudocode: `BFS(Grid, start, end):
  queue ← Queue([start])
  visited ← {start}
  parent[start] ← NULL

  while queue is not empty:
    u ← queue.pop_front()
    if u == end:
      return reconstruct_path(parent, start, end)
    for v in neighbors(Grid, u):
      if v not in visited:
        visited.add(v)
        parent[v] ← u
        queue.push_back(v)
  return [] // unreachable`,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    complexityNotes:
      'On an R × C grid, V = R · C and each cell has at most 4 edges (E ≤ 4V), so BFS runs in O(R · C) time and space.',
    weightedAware: false,
    guaranteesOptimal: 'Yes (unweighted grids only)',
    advantages: [
      'Guarantees shortest path in unweighted graphs.',
      'Simple, deterministic level-order exploration.',
      'No priority-queue overhead (O(1) enqueue/dequeue).',
    ],
    limitations: [
      'Ignores cell weights; cannot optimize weighted traversal costs.',
      'Explores uniformly in all directions without goal-directed guidance.',
      'Frontier queue can grow large on wide open grids.',
    ],
    bestUseCases: [
      'Unweighted shortest-path routing and maze solving.',
      'Finding connected components or minimum-hop broadcast.',
      'Baseline unweighted benchmark against informed search.',
    ],
    accentColor: 'cyan',
  },
  {
    id: 'dfs',
    name: 'Depth-First Search (DFS)',
    shortName: 'DFS',
    technique: 'Recursion / Depth-First Traversal',
    techniqueJustification:
      'Employs recursive call-stack backtracking (with an explicit stack fallback for large grids) to plunge down a single branch until reaching the goal or a dead end.',
    description:
      'DFS prioritizes depth over breadth, following one neighbor chain as far as possible before backtracking. It finds a valid path when one exists, but does not guarantee the shortest path.',
    howItWorks: [
      'Visit current node u and mark it visited.',
      'If u equals the destination, return true and reconstruct the path.',
      'Recursively visit the first unvisited passable neighbor v, setting parent[v] = u.',
      'If all neighbors are exhausted without reaching the goal, backtrack to the previous node.',
    ],
    pseudocode: `DFS(Grid, u, end, visited, parent):
  visited.add(u)
  if u == end:
    return TRUE

  for v in neighbors(Grid, u):
    if v not in visited:
      parent[v] ← u
      if DFS(Grid, v, end, visited, parent):
        return TRUE
  return FALSE`,
    timeComplexity: 'O(V + E)',
    spaceComplexity: 'O(V)',
    complexityNotes:
      'Visits each vertex and edge at most once. Recursive stack depth can reach O(V) in snake-like corridors; PathFinder switches to an explicit stack above 750 cells to prevent Python RecursionError.',
    weightedAware: false,
    guaranteesOptimal: 'No',
    advantages: [
      'Very low memory footprint on narrow trees/mazes.',
      'Natural fit for cycle detection, topological sort, and maze carving.',
      'Can find deep solutions quickly if the first branch leads toward the goal.',
    ],
    limitations: [
      'Does NOT guarantee the shortest or minimum-cost path.',
      'Can wander into huge empty regions far from the destination.',
      'Deep recursion risks stack overflow without an iterative fallback.',
    ],
    bestUseCases: [
      'Reachability checks and connectivity verification.',
      'Backtracking puzzles, topological ordering, and cycle detection.',
      'Demonstrating why non-optimal traversal differs from shortest-path search.',
    ],
    accentColor: 'amber',
  },
  {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    shortName: 'Dijkstra',
    technique: 'Greedy Algorithm (Min-Heap Priority Queue)',
    techniqueJustification:
      'At every iteration, greedily selects and finalizes the unvisited vertex with the minimum tentative distance from the source, relaxing outgoing edges.',
    description:
      "Dijkstra's algorithm generalizes BFS to non-negative weighted graphs. By always expanding the lowest-cost frontier node via a binary min-heap, it guarantees the minimum-cost path.",
    howItWorks: [
      'Initialize dist[start] = 0 and dist[v] = ∞ for all other nodes; push (0, start) into a min-heap.',
      'Pop node u with minimum distance; skip if u is already finalized in visited.',
      'If u equals the destination, stop and reconstruct the optimal path.',
      'For each neighbor v, compute new_dist = dist[u] + weight(v). If new_dist < dist[v], update dist[v], set parent[v] = u, and push to heap.',
    ],
    pseudocode: `DIJKSTRA(Grid, start, end):
  dist[start] ← 0; pq ← MinHeap([(0, start)])
  visited ← {}

  while pq is not empty:
    (d, u) ← pq.pop_min()
    if u in visited: continue
    visited.add(u)
    if u == end: return reconstruct_path(parent, start, end)

    for v in neighbors(Grid, u):
      if v not in visited and d + weight(v) < dist[v]:
        dist[v] ← d + weight(v)
        parent[v] ← u
        pq.push((dist[v], v))`,
    timeComplexity: 'O((V + E) log V)',
    spaceComplexity: 'O(V)',
    complexityNotes:
      'Using a binary min-heap, each vertex is extracted once in O(log V) and each edge relaxation takes O(log V), yielding O((V + E) log V).',
    weightedAware: true,
    guaranteesOptimal: 'Yes (non-negative weights)',
    advantages: [
      'Guarantees minimum-cost path on weighted and unweighted grids.',
      'Correct for any non-negative edge weights.',
      'Computes shortest paths from start to all visited nodes.',
    ],
    limitations: [
      'Uninformed: expands radially in all directions without knowing where the goal is.',
      'Logarithmic priority-queue factor makes it slower than BFS on unweighted grids.',
      'Cannot handle negative edge weights.',
    ],
    bestUseCases: [
      'Weighted terrain navigation (e.g., traffic, elevation, toll costs).',
      'Network routing and single-source shortest paths.',
      'Baseline optimal weighted benchmark against A*.',
    ],
    accentColor: 'emerald',
  },
  {
    id: 'astar',
    name: 'A* Search',
    shortName: 'A*',
    technique: 'Heuristic Search (Informed Best-First Search)',
    techniqueJustification:
      'Combines exact path cost g(n) with an admissible & consistent Manhattan distance heuristic h(n) into f(n) = g(n) + h(n), biasing expansion toward the goal.',
    description:
      'A* is an informed search algorithm that guides exploration toward the destination using a heuristic estimate. With Manhattan distance and cell weights ≥ 1, A* remains optimal while typically visiting far fewer nodes than Dijkstra.',
    howItWorks: [
      'Compute h(n) = |r_n - r_end| + |c_n - c_end| (Manhattan distance).',
      'Push start with f(start) = 0 + h(start) into a min-heap ordered by f(n).',
      'Pop node u with lowest f(u); if u == end, reconstruct the optimal path.',
      'For each neighbor v, compute tentative_g = g(u) + weight(v). If improved, update g(v), f(v) = g(v) + h(v), and push to heap.',
    ],
    pseudocode: `A_STAR(Grid, start, end):
  g[start] ← 0
  f[start] ← manhattan(start, end)
  pq ← MinHeap([(f[start], start)])

  while pq is not empty:
    u ← pq.pop_min()
    if u == end: return reconstruct_path(parent, start, end)
    closed.add(u)

    for v in neighbors(Grid, u):
      if v in closed: continue
      tentative_g ← g[u] + weight(v)
      if tentative_g < g[v]:
        g[v] ← tentative_g
        parent[v] ← u
        pq.push((tentative_g + manhattan(v, end), v))`,
    timeComplexity: 'Depends on heuristic & graph structure (worst-case O((V + E) log V))',
    spaceComplexity: 'O(V)',
    complexityNotes:
      'Practical runtime depends heavily on how tight h(n) is relative to true remaining cost and obstacle geometry. No single tight universal bound fits every input; on a finite grid with a closed set, worst-case time is bounded by O((V + E) log V).',
    weightedAware: true,
    guaranteesOptimal: 'Yes (when h is admissible & consistent)',
    advantages: [
      'Explores significantly fewer nodes than Dijkstra on open or lightly obstructed grids.',
      'Guarantees optimal minimum-cost path when h(n) is admissible (weights ≥ 1).',
      'Supports weighted terrain seamlessly.',
    ],
    limitations: [
      'Performance degrades toward Dijkstra when obstacles force large detours (misleading heuristic).',
      'Requires computing and storing g, h, and f scores.',
      'Optimality is lost if the heuristic overestimates true cost.',
    ],
    bestUseCases: [
      'Game AI navigation and robotics path planning.',
      'Map routing with geometric distance estimates.',
      'High-performance optimal weighted pathfinding.',
    ],
    accentColor: 'violet',
  },
  {
    id: 'divide_conquer_maze',
    name: 'Recursive Division Maze Generator',
    shortName: 'Divide & Conquer',
    technique: 'Divide & Conquer (Recursive Spatial Partitioning)',
    techniqueJustification:
      'Recursively divides a 2D chamber into two smaller independent sub-chambers with a single wall and passage gap, conquering each sub-chamber until the base case (< 3 cells).',
    description:
      'Unlike pathfinding algorithms, this Divide & Conquer algorithm constructs a guaranteed-solvable maze. Using odd-indexed walls and even-indexed passages ensures perpendicular walls never seal off existing openings.',
    howItWorks: [
      'Base case: if chamber height < 3 or width < 3, return.',
      'Choose split orientation (horizontal if height > width, vertical if width > height).',
      'Place a wall along an odd coordinate and carve one passage at an even coordinate.',
      'Recursively divide the two resulting sub-chambers using the same seeded PRNG.',
    ],
    pseudocode: `DIVIDE_MAZE(r0, r1, c0, c1, rng):
  if (r1 - r0 + 1) < 3 or (c1 - c0 + 1) < 3:
    return
  if horizontal_split:
    wall_r ← rng.choice(odd rows in (r0, r1))
    gap_c  ← rng.choice(even cols in [c0, c1])
    place_wall_except(wall_r, c0..c1, gap_c)
    DIVIDE_MAZE(r0, wall_r - 1, c0, c1, rng)
    DIVIDE_MAZE(wall_r + 1, r1, c0, c1, rng)`,
    timeComplexity: 'Θ(R · C)',
    spaceComplexity: 'O(R · C)',
    complexityNotes:
      'Recurrence T(A) = T(A1) + T(A2) + Θ(L). Because each cell is written as a wall at most once, total wall-drawing work sums to Θ(R · C) across the recursion tree.',
    weightedAware: false,
    guaranteesOptimal: 'Guaranteed Solvable',
    advantages: [
      'Produces clean, structured mazes with long corridors and rooms.',
      '100% reproducible via fixed random seed.',
      'Linear time Θ(R · C) in grid area.',
    ],
    limitations: [
      'Tends to create straighter, long-wall structures compared to Randomized Prim/DFS.',
      'Requires parity alignment (odd walls, even passages) to prevent blocked openings.',
    ],
    bestUseCases: [
      'Generating fair, reproducible testbeds for benchmarking pathfinding algorithms.',
      'Demonstrating Divide & Conquer recurrence analysis in CET311.',
    ],
    accentColor: 'sky',
  },
]
