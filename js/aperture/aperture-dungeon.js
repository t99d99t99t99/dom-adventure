export const DUNGEON_HEIGHT = 106;

// 각 직사각형은 왼쪽, 위쪽, 너비, 높이 순서입니다. 표시된 방과 통로 바깥은 벽으로 채웁니다.
const roomsAndPassages = [
    // 오른쪽 입구에서 상층을 돌아 중앙 홀로 내려옵니다.
    [40, 0, 6, 18], [34, 14, 14, 14], [24, 24, 18, 6], [24, 27, 6, 16],
    // 위층 왼쪽 방은 홀에서 되돌아 올라가야 닿습니다.
    [2, 12, 16, 13], [8, 22, 6, 27], [8, 43, 13, 6],
    [18, 41, 14, 18],
    // 홀 아래에는 서쪽과 동쪽 방으로 내려가는 서로 다른 통로가 있습니다.
    [29, 46, 16, 6], [39, 49, 6, 31],
    [23, 56, 6, 31], [9, 78, 20, 6],
    [2, 78, 14, 16], [38, 76, 10, 18],
    // 출구는 중앙 홀에서만 들어갈 수 있습니다. 아래층의 열쇠 방과는 벽으로 나뉩니다.
    [29, 54, 8, 5], [31, 57, 6, 49]
];

function buildDungeonWalls(top, columns, wall) {
    let previousRuns = new Map();
    for (let y = 0; y <= DUNGEON_HEIGHT; y += 1) {
        const rowRuns = new Map();
        const isOpen = x => roomsAndPassages.some(([left, upper, width, height]) =>
            x >= left && x < left + width && y >= upper && y < upper + height);

        if (y < DUNGEON_HEIGHT) {
            let x = 0;
            while (x < columns) {
                if (isOpen(x)) {
                    x += 1;
                    continue;
                }
                const start = x;
                while (x < columns && !isOpen(x)) x += 1;
                const width = x - start;
                const name = `${start}:${width}`;
                rowRuns.set(name, previousRuns.get(name) ?? { x: start, y, width });
            }
        }

        // 같은 폭의 벽이 다음 줄까지 이어지면 한 HTML 요소로 만듭니다.
        for (const [name, run] of previousRuns) {
            if (!rowRuns.has(name)) wall(run.x, top + run.y, run.width, y - run.y);
        }
        previousRuns = rowRuns;
    }
}

export function buildApertureDungeon(top, columns, { wall, addShutter, addBelt, addWidthStop, addStone, addKey, addLock }) {
    buildDungeonWalls(top, columns, wall);

    // 셔터와 벨트가 붙어 있어 두 틈을 이용할 통로에 맞춰야 합니다.
    // 상층과 하층에서는 같은 두 장치가 통로 두 개를 함께 가로지릅니다.
    addWidthStop(top + 1, 40, 6);
    addShutter(top + 5);
    addBelt(top + 7);
    addShutter(top + 33);
    addBelt(top + 35);
    addBelt(top + 64);
    addShutter(top + 66);

    // 돌은 각각 중앙 홀 입구, 서쪽 열쇠 방 입구, 출구 통로를 가로막습니다.
    addStone(7, 31, top + 24, 4, 6);
    addStone(8, 17, top + 78, 4, 6);
    addStone(9, 31, top + 76, 6, 6);

    addKey(4, 4, top + 14);
    addKey(5, 4, top + 88);
    addKey(6, 44, top + 88);
    addLock([4, 5, 6], 31, top + 60, 6);
}
