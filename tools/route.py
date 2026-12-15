import random
import heapq
import argparse
import json
from collections import deque
from pathlib import Path

random.seed(6974)

# 그리드 설정
grid_size = 100
cell_size_in_pixel = 1280 / grid_size

grid = [["·"] * grid_size for _ in range(grid_size)]

# 코어 가로세로 설정
core_w = int(150 // cell_size_in_pixel)
core_h = core_w

# 박스 가로세로 설정
box_w = int(120 // cell_size_in_pixel)
box_h = int(90 // cell_size_in_pixel)

# 실제 그리드의 정중앙에 코어 영역을 배치합니다.
core_start_x = (len(grid[0]) - core_w) // 2
core_start_y = (len(grid) - core_h) // 2

for y in range(core_start_y, core_start_y + core_h):
    for x in range(core_start_x, core_start_x + core_w):
        grid[y][x] = "C"

# 박스 전체가 코어 중심에서 가로 400px, 세로 300px 이내에 있도록 배치합니다.
core_center_x = core_start_x + core_w // 2
core_center_y = core_start_y + core_h // 2
box_offset_x = int(300 // cell_size_in_pixel)
box_offset_y = int(200 // cell_size_in_pixel)

# 1번은 서쪽, 2번은 북동쪽, 3번은 남동쪽에 놓습니다.
box_centers = [
    ("1", core_center_x - box_offset_x, core_center_y),
    ("2", core_center_x + box_offset_x, core_center_y - box_offset_y),
    ("3", core_center_x + box_offset_x, core_center_y + box_offset_y),
]
boxes = {}

for name, center_x, center_y in box_centers:
    box_start_x = center_x - box_w // 2
    box_start_y = center_y - box_h // 2
    boxes[name] = (box_start_x, box_start_y, box_w, box_h)

    for y in range(box_start_y, box_start_y + box_h):
        for x in range(box_start_x, box_start_x + box_w):
            grid[y][x] = name

# 방향별 이웃 칸의 위치 변화량입니다. 좌표 순서는 (x, y)입니다.
neighbor_offsets = {
    "north": (0, -1),
    "east": (1, 0),
    "south": (0, 1),
    "west": (-1, 0),
}

# 각 선이 연결하는 이웃 방향입니다. 실제 연결은 이웃 선도 반대 방향으로 열려 있어야 합니다.
lines = {
    "━": ("west", "east"),
    "┃": ("north", "south"),
    "┏": ("east", "south"),
    "┓": ("west", "south"),
    "┗": ("north", "east"),
    "┛": ("north", "west"),
    # 한쪽 이웃에만 이어지는 선의 끝부분입니다.
    "╹": ("north",),
    "╺": ("east",),
    "╻": ("south",),
    "╸": ("west",),
}

# 빈 공간을 채우는 선은 같은 연결 방향의 가는 문자로 표시합니다.
thin_lines = {
    "─": ("west", "east"),
    "│": ("north", "south"),
    "┌": ("east", "south"),
    "┐": ("west", "south"),
    "└": ("north", "east"),
    "┘": ("north", "west"),
    "╵": ("north",),
    "╶": ("east",),
    "╷": ("south",),
    "╴": ("west",),
}
lines.update(thin_lines)

# 2×2 칸을 한 묶음으로 탐색하면 회전할 때에도 두 가닥이 겹치지 않습니다.
opposite = {"north": "south", "south": "north", "east": "west", "west": "east"}
wire_tiles = {
    frozenset(("north", "south")): ("┃┃", "┃┃"),
    frozenset(("east", "west")): ("━━", "━━"),
    frozenset(("north", "east")): ("┃┗", "┗━"),
    frozenset(("north", "west")): ("┛┃", "━┛"),
    frozenset(("south", "east")): ("┏━", "┃┏"),
    frozenset(("south", "west")): ("━┓", "┓┃"),
}


def make_port(rectangle, side):
    """면 중앙의 두 칸과 탐색용 묶음을 연결합니다."""
    x, y, width, height = rectangle
    middle_x = ((x + width // 2) // 2) * 2
    middle_y = ((y + height // 2) // 2) * 2
    bridge = []
    if side == "north":
        tile = (middle_x, ((y - 2) // 2) * 2)
        bridge = [(column, row) for row in range(tile[1] + 2, y)
                  for column in range(middle_x, middle_x + 2)]
    elif side == "south":
        tile = (middle_x, ((y + height + 1) // 2) * 2)
        bridge = [(column, row) for row in range(y + height, tile[1])
                  for column in range(middle_x, middle_x + 2)]
    elif side == "west":
        tile = (((x - 2) // 2) * 2, middle_y)
        bridge = [(column, row) for column in range(tile[0] + 2, x)
                  for row in range(middle_y, middle_y + 2)]
    else:
        tile = (((x + width + 1) // 2) * 2, middle_y)
        bridge = [(column, row) for column in range(x + width, tile[0])
                  for row in range(middle_y, middle_y + 2)]
    return tile, side, bridge


core_rectangle = (core_start_x, core_start_y, core_w, core_h)
routes = [
    (make_port(core_rectangle, "north"), make_port(boxes["3"], "south")),
    (make_port(core_rectangle, "west"), make_port(boxes["2"], "east")),
    (make_port(core_rectangle, "south"), make_port(boxes["1"], "west")),
]


def find_route(start_port, end_port):
    """고정 시드로 만든 무작위 가중치를 이용해 빈 공간에서 경로를 찾습니다."""
    start, start_side, _ = start_port
    end, end_side, _ = end_port
    weights = {(x, y): random.uniform(1, 12)
               for y in range(0, grid_size - 1, 2)
               for x in range(0, grid_size - 1, 2)}
    costs = {start: 0}
    previous = {}
    queue = [(0, start)]
    while queue:
        cost, current = heapq.heappop(queue)
        if cost != costs[current]:
            continue
        if current == end:
            path = [end]
            while path[-1] != start:
                path.append(previous[path[-1]])
            return path[::-1]
        for direction, (dx, dy) in neighbor_offsets.items():
            if current == start and direction != start_side:
                continue
            neighbor = (current[0] + dx * 2, current[1] + dy * 2)
            if neighbor == end and direction != opposite[end_side]:
                continue
            if neighbor in reserved_tiles and neighbor not in (start, end):
                continue
            x, y = neighbor
            if not (0 <= x < grid_size - 1 and 0 <= y < grid_size - 1):
                continue
            if any(grid[row][column] != "·"
                   for row in range(y, y + 2) for column in range(x, x + 2)):
                continue
            if any((column, row) in reserved_bridges
                   for row in range(y, y + 2) for column in range(x, x + 2)):
                continue
            new_cost = cost + weights[neighbor]
            if new_cost < costs.get(neighbor, float("inf")):
                costs[neighbor] = new_cost
                previous[neighbor] = current
                heapq.heappush(queue, (new_cost, neighbor))
    return None


reserved_bridges = {cell for ports in routes for _, _, bridge in ports for cell in bridge}
reserved_tiles = {tile for ports in routes for tile, _, _ in ports}
obstacle_grid = [row[:] for row in grid]


class FlowNetwork:
    """각 연결이 사용할 수 있는 남은 용량을 기록하는 최대 유량 그래프입니다."""

    def __init__(self, size):
        self.edges = [[] for _ in range(size)]

    def add_edge(self, start, end, capacity):
        forward = [end, capacity, len(self.edges[end])]
        backward = [start, 0, len(self.edges[start])]
        self.edges[start].append(forward)
        self.edges[end].append(backward)
        return forward

    def max_flow(self, source, sink):
        total = 0
        while True:
            level = [-1] * len(self.edges)
            level[source] = 0
            queue = deque([source])
            while queue:
                node = queue.popleft()
                for neighbor, capacity, _ in self.edges[node]:
                    if capacity > 0 and level[neighbor] == -1:
                        level[neighbor] = level[node] + 1
                        queue.append(neighbor)
            if level[sink] == -1:
                return total
            next_edge = [0] * len(self.edges)

            def send(node, amount):
                if node == sink:
                    return amount
                while next_edge[node] < len(self.edges[node]):
                    edge = self.edges[node][next_edge[node]]
                    neighbor, capacity, reverse = edge
                    if capacity > 0 and level[neighbor] == level[node] + 1:
                        sent = send(neighbor, min(amount, capacity))
                        if sent:
                            edge[1] -= sent
                            self.edges[neighbor][reverse][1] += sent
                            return sent
                    next_edge[node] += 1
                return 0

            while amount := send(source, float("inf")):
                total += amount


def merge_wire_loops(connections):
    """나란한 두 연결을 바꿔 작은 고리를 이웃 경로에 합칩니다."""
    component = {}
    parents = []
    is_loop = []
    for cell in connections:
        if cell in component:
            continue
        index = len(parents)
        parents.append(index)
        is_loop.append(True)
        component[cell] = index
        stack = [cell]
        while stack:
            current = stack.pop()
            if len(connections[current]) != 2:
                is_loop[index] = False
            for neighbor in connections[current]:
                if neighbor not in component:
                    component[neighbor] = index
                    stack.append(neighbor)

    def root(index):
        while parents[index] != index:
            parents[index] = parents[parents[index]]
            index = parents[index]
        return index

    squares = [(x, y) for x, y in connections
               if all(cell in connections for cell in ((x + 1, y), (x, y + 1), (x + 1, y + 1)))]
    random.shuffle(squares)
    while True:
        changed = False
        for x, y in squares:
            a, b, c, d = (x, y), (x + 1, y), (x, y + 1), (x + 1, y + 1)
            for first, second, third, fourth in ((a, b, c, d), (a, c, b, d)):
                if second not in connections[first] or fourth not in connections[third]:
                    continue
                first_root = root(component[first])
                second_root = root(component[third])
                # 같은 경로를 잘라 작은 고리를 만들거나 두 열린 경로를 쪼개지 않습니다.
                if first_root == second_root or not (is_loop[first_root] or is_loop[second_root]):
                    continue
                for start, end in ((first, second), (third, fourth)):
                    connections[start].remove(end)
                    connections[end].remove(start)
                for start, end in ((first, third), (second, fourth)):
                    connections[start].add(end)
                    connections[end].add(start)
                parents[second_root] = first_root
                is_loop[first_root] = is_loop[first_root] and is_loop[second_root]
                changed = True
        if not changed:
            return


def fill_remaining_cells():
    """빈칸을 채우고 짧은 고리를 합칩니다. 테두리의 선은 화면 밖으로도 이어집니다."""
    cells = [(x, y) for y, row in enumerate(grid)
             for x, symbol in enumerate(row) if symbol == "·"]
    # 화면 바깥에 가상의 한 칸 테두리를 두어 경계에서도 두 연결을 허용합니다.
    cells += [(x, y) for y in (-1, grid_size) for x in range(-1, grid_size + 1)]
    cells += [(x, y) for x in (-1, grid_size) for y in range(grid_size)]
    random.shuffle(cells)
    cell_ids = {cell: index for index, cell in enumerate(cells)}
    source, sink = len(cells), len(cells) + 1
    extra_source, extra_sink = len(cells) + 2, len(cells) + 3
    network = FlowNetwork(len(cells) + 4)
    balance = [0] * (len(cells) + 2)

    def require_connection(start, end):
        # 최소 한 개, 최대 두 개의 연결을 허용합니다.
        network.add_edge(start, end, 1)
        balance[start] -= 1
        balance[end] += 1

    candidates = []
    for (x, y), node in cell_ids.items():
        if (x + y) % 2:
            require_connection(node, sink)
            continue
        require_connection(source, node)
        directions = list(neighbor_offsets.values())
        random.shuffle(directions)
        for dx, dy in directions:
            neighbor = (x + dx, y + dy)
            if neighbor in cell_ids:
                edge = network.add_edge(node, cell_ids[neighbor], 1)
                candidates.append(((x, y), neighbor, edge))

    # 최소 연결 수를 만족하는 순환 흐름을 찾아 모든 칸에 한 연결 이상을 확보합니다.
    return_edge = network.add_edge(sink, source, len(cells) * 2)
    required = 0
    for node, amount in enumerate(balance):
        if amount > 0:
            network.add_edge(extra_source, node, amount)
            required += amount
        elif amount < 0:
            network.add_edge(node, extra_sink, -amount)
    if network.max_flow(extra_source, extra_sink) != required:
        return False

    # 보조 연결을 제거한 뒤 연결 수를 최대화하면 한쪽짜리 끝부분이 최소가 됩니다.
    return_edge[1] = 0
    network.edges[source][return_edge[2]][1] = 0
    for node, edges in enumerate(network.edges):
        for edge in edges:
            if node in (extra_source, extra_sink) or edge[0] in (extra_source, extra_sink):
                edge[1] = 0
    network.max_flow(source, sink)

    connections = {cell: set() for cell in cells}
    for first, second, edge in candidates:
        if edge[1] == 0:
            connections[first].add(second)
            connections[second].add(first)
    merge_wire_loops(connections)
    symbols = {frozenset(directions): symbol for symbol, directions in thin_lines.items()}
    for (x, y), neighbors in connections.items():
        if not (0 <= x < grid_size and 0 <= y < grid_size):
            continue
        directions = [name for name, (dx, dy) in neighbor_offsets.items()
                      if (x + dx, y + dy) in neighbors]
        grid[y][x] = symbols[frozenset(directions)]
    return True


# 먼저 그린 선이 다음 선을 가두면 순서와 가중치를 바꾸어 다시 배치합니다.
for attempt in range(100):
    grid = [row[:] for row in obstacle_grid]
    route_order = routes[:]
    random.shuffle(route_order)
    for start_port, end_port in route_order:
        path = find_route(start_port, end_port)
        if path is None:
            break
        for index, (x, y) in enumerate(path):
            directions = []
            for neighbor in path[max(0, index - 1):index] + path[index + 1:index + 2]:
                delta = ((neighbor[0] - x) // 2, (neighbor[1] - y) // 2)
                directions.append(next(name for name, offset in neighbor_offsets.items() if offset == delta))
            if index == 0:
                directions.append(opposite[start_port[1]])
            if index == len(path) - 1:
                directions.append(opposite[end_port[1]])
            for row_offset, symbols in enumerate(wire_tiles[frozenset(directions)]):
                for column_offset, symbol in enumerate(symbols):
                    grid[y + row_offset][x + column_offset] = symbol
        for _, side, bridge in (start_port, end_port):
            for x, y in bridge:
                grid[y][x] = "┃" if side in ("north", "south") else "━"
    else:
        if fill_remaining_cells():
            break
else:
    raise RuntimeError("세 경로와 나머지 선을 모두 연결할 수 있는 배치를 찾지 못했습니다.")

# 기본 실행은 문자 그리드를 출력하고, --export는 웹페이지용 좌표와 이미지를 갱신합니다.
if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="심연의 전선 경로 생성")
    parser.add_argument("--export", action="store_true", help="웹페이지용 경로 데이터와 이미지 저장")
    arguments = parser.parse_args()
    if arguments.export:
        from core_images import write_core_images

        assets = Path(__file__).resolve().parents[1] / "assets"
        destination = assets / "core-routes.json"
        data = {
            "cellSize": cell_size_in_pixel,
            "grid": ["".join(row) for row in grid],
            "connections": lines,
            "thinSymbols": list(thin_lines),
            "core": core_rectangle,
            "boxes": boxes,
        }
        destination.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
        write_core_images(data, assets)
        print(f"경로 데이터 저장: {destination}")
    else:
        for row in grid:
            print("".join(row))
