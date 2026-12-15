// 좌표는 격자의 왼쪽 위를 (0, 0)으로 합니다. 통로의 끝에는 몸통까지 놓을 자리를 남깁니다.
export const restoreLayouts = {
    west: {
        frame: "orange", color: "#e78540", name: "주황색", parking: [27, 16],
        passages: [
            { path: [[28, 15], [35, 15], [35, 5], [38, 5]], shutter: 35, door: 14,
                socket: [27, 8], handoff: [38, 5, "north/"] },
            { path: [[25, 5], [20, 5], [20, 24], [17, 24]], shutter: 20, door: 9,
                socket: [27, 20], handoff: [17, 24, "north/"] },
        ],
    },
    north: {
        frame: "emerald", color: "#53c995", name: "에메랄드색", parking: [21, 16],
        passages: [
            { path: [[36, 5], [41, 5], [41, 24], [34, 24]], shutter: 41, door: 17,
                socket: [21, 8], handoff: [34, 24, "east/"] },
            { path: [[19, 24], [14, 24], [14, 5], [11, 5]], shutter: 14, door: 9,
                socket: [21, 20], handoff: [11, 5, "east/"] },
        ],
    },
    east: {
        frame: "ivory", color: "#e6d5ae", name: "상아색", parking: [14, 16],
        passages: [
            { path: [[36, 24], [26, 24], [26, 5], [23, 5]], shutter: 26, door: 17,
                socket: [14, 8], handoff: [23, 5, "west/"] },
            { path: [[13, 5], [8, 5], [8, 24]], shutter: 8, door: 17,
                socket: [14, 20] },
        ],
        exit: [8, 24],
    },
};

export const shutterRow = 12;
export const shutterHeight = 2;

export function restoreOpenCells(passages, columns, rows) {
    const cells = new Set();
    for (const { path } of passages) {
        const xs = path.map(([x]) => x);
        const left = Math.min(...xs);
        const right = Math.max(...xs);
        for (const [[x, y], [nextX, nextY]] of path.slice(1).map((point, index) => [path[index], point])) {
            // 수직 통로는 끝 열에서도 양옆이 필요하고, 수평 통로의 막다른 끝은 그대로 둡니다.
            const firstColumn = x === nextX ? x - 1 : Math.max(left, Math.min(x, nextX) - 1);
            const lastColumn = x === nextX ? x + 1 : Math.min(right, Math.max(x, nextX) + 1);
            for (let column = Math.max(0, firstColumn); column <= Math.min(columns - 1, lastColumn); column++) {
                for (let row = Math.min(y, nextY) - 1; row <= Math.max(y, nextY) + 1; row++) {
                    if (row >= 0 && row < rows) cells.add(row * columns + column);
                }
            }
        }
    }
    return cells;
}
