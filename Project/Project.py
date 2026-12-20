MAZE = [
    "S..~~~...",
    ".#.###.#.",
    ".#.....#.",
    ".#####.#.",
    ".......#E",
]
ROWS, COLS = len(MAZE), len(MAZE[0])
START, END = (0, 0), (4, 8)


def neighbors(cell):
    r, c = cell
    for nr, nc in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)]:
        if 0 <= nr < ROWS and 0 <= nc < COLS and MAZE[nr][nc] != "#":
            yield (nr, nc)


def step_cost(cell):
    r, c = cell
    return 5 if MAZE[r][c] == "~" else 1


def dfs(cell, path, visited):
    visited.add(cell)
    if cell == END:
        return path + [cell]
    for nxt in neighbors(cell):
        if nxt not in visited:
            result = dfs(nxt, path + [cell], visited)
            if result:
                return result
    return None


def dijkstra():
    waiting = {START: (0, [START])}
    done = set()
    while waiting:
        cell = min(waiting, key=lambda x: waiting[x][0])
        cost, path = waiting.pop(cell)
        done.add(cell)
        if cell == END:
            return path, len(done)
        for nxt in neighbors(cell):
            new_cost = cost + step_cost(nxt)
            if nxt not in done and (nxt not in waiting or new_cost < waiting[nxt][0]):
                waiting[nxt] = (new_cost, path + [nxt])
    return None, len(done)

def dynamic_programming():
    best = {START: (0, [START])}
    changed = True
    while changed:
        changed = False
        for cell in list(best):
            cost, path = best[cell]
            for nxt in neighbors(cell):
                new_cost = cost + step_cost(nxt)
                if nxt not in best or new_cost < best[nxt][0]:
                    best[nxt] = (new_cost, path + [nxt])
                    changed = True
    path = best[END][1] if END in best else None
    return path, len(best)


def show(name, path, visited):
    print(f"\n--- {name} ---")
    if path is None:
        print("No path found")
        return
    for r in range(ROWS):
        line = ""
        for c in range(COLS):
            if (r, c) in path and (r, c) not in (START, END):
                line += "*"
            else:
                line += MAZE[r][c]
        print(line)
    cost = sum(step_cost(cell) for cell in path[1:])
    print(f"Steps: {len(path) - 1}   Cost: {cost}   Visited cells: {visited}")


seen = set()
show("DFS (Recursion)", dfs(START, [], seen), len(seen))
show("Dijkstra (Greedy)", *dijkstra())
show("Dynamic Programming", *dynamic_programming())
