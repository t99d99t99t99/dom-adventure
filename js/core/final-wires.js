const offsets = { north: [0, -1], east: [1, 0], south: [0, 1], west: [-1, 0] };
const reverse = { north: "south", east: "west", south: "north", west: "east" };

export function drawFinalWires(scene, { grid, connections, thinSymbols, cellSize, boxes }) {
    const paths = [];
    const isWire = symbol => Object.hasOwn(connections, symbol) && !thinSymbols.includes(symbol);
    const at = (x, y) => grid[y]?.[x];
    const point = (x, y) => `${(x * cellSize).toFixed(2)},${(y * cellSize).toFixed(2)}`;

    // 각 방화벽에 닿는 활성 전선 두 가닥을 지도에서 구체까지 따라갑니다.
    for (const [y, row] of grid.entries()) {
        for (let x = 0; x < row.length; x++) {
            const symbol = row[x];
            if (!isWire(symbol)) continue;
            const fromWall = connections[symbol].find(direction => {
                const [dx, dy] = offsets[direction];
                return Object.hasOwn(boxes, at(x + dx, y + dy));
            });
            if (!fromWall) continue;

            const [startX, startY] = offsets[fromWall];
            const points = [point(x + .5 + startX / 2, y + .5 + startY / 2)];
            let [column, line, incoming] = [x, y, fromWall];
            const visited = new Set();
            while (isWire(at(column, line))) {
                const center = point(column + .5, line + .5);
                if (visited.has(center)) break;
                visited.add(center);
                points.push(center);
                const next = connections[at(column, line)].find(direction => direction !== incoming);
                if (!next) break;
                const [dx, dy] = offsets[next];
                if (at(column + dx, line + dy) === "C") {
                    points.push(point(column + .5 + dx / 2, line + .5 + dy / 2));
                    paths.push(`M${points.join("L")}`);
                    break;
                }
                column += dx;
                line += dy;
                incoming = reverse[next];
            }
        }
    }

    // 렌즈가 위치한 곳에서도 같은 진행이 보이도록 복제 장면에 전선을 추가합니다.
    return [...scene.querySelectorAll(".core-final-signal")].flatMap(svg => paths.map(points => {
        const path = document.createElementNS(svg.namespaceURI, "path");
        path.setAttribute("d", points);
        path.setAttribute("pathLength", "1");
        svg.append(path);
        return path;
    }));
}
