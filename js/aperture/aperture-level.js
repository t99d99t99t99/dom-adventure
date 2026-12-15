import { loadApertureProgress, saveApertureProgress } from "/js/db.js";
import { CELL } from "../shared/grid-snake.js";
import { buildApertureDungeon, DUNGEON_HEIGHT } from "./aperture-dungeon.js";

export { CELL };
export const MAP_COLUMNS = 50;
export const MAP_WIDTH = MAP_COLUMNS * CELL;

const KEY_STONES = [2, 3, 4, 5, 6];
const BELT_GAP = 6;
const SHUTTER_GAP = 6;
const RIGHT_ARM = 6;
const STRIP_HEIGHT = 2;

function place(element, x, y, width, height) {
    Object.assign(element.style, {
        left: `${x * CELL}px`,
        top: `${y * CELL}px`,
        width: `${width * CELL}px`,
        height: `${height * CELL}px`
    });
    if (element.classList.contains("aperture-wall")) {
        element.style.setProperty("--aperture-wall-origin", `${-x * CELL}px ${-y * CELL}px`);
    }
}

function setWallTextures(world) {
    // 텍스처의 픽셀 하나가 맵의 한 셀입니다. 두 텍스처 사이를 서서히 섞습니다.
    const tileCells = 16;
    const tile = document.createElement("canvas");
    tile.width = tile.height = tileCells;
    const context = tile.getContext("2d");
    if (!context) return;
    world.style.setProperty("--aperture-wall-tile", `${tileCells * CELL}px`);

    for (const property of ["--aperture-wall-texture", "--aperture-wall-texture-alt"]) {
        for (let y = 0; y < tileCells; y += 1) {
            for (let x = 0; x < tileCells; x += 1) {
                const shade = Math.floor(Math.random() * 19) - 9;
                const tint = Math.floor(Math.random() * 7) - 3;
                context.fillStyle = `rgb(${99 + shade} ${138 + shade + tint} ${121 + shade - tint})`;
                context.fillRect(x, y, 1, 1);
            }
        }
        world.style.setProperty(property, `url("${tile.toDataURL()}")`);
    }
}

function makeBox(parent, className, rect, solid = true) {
    const box = document.createElement("div");
    box.className = className;
    if (solid) box.dataset.solid = "";
    place(box, ...rect);
    parent.append(box);
    return box;
}

// 미로의 방과 연결 구간은 모두 3×3칸입니다. 꼭짓점 사이의 직선을 뚫어 통로를 만듭니다.
function buildMaze(wall, top) {
    const tileSize = 3;
    const tilesAcross = 16;
    const tilesDown = 28;
    const open = new Set();
    const route = [
        [4, 0], [4, 2], [1, 2], [1, 5], [5, 5], [5, 3], [7, 3], [7, 7],
        [3, 7], [3, 9], [0, 9], [0, 11], [4, 11], [4, 10], [6, 10], [6, 13], [3, 13]
    ];
    const deadEnds = [
        [[4, 1], [5, 1], [6, 1], [7, 1], [7, 2]],
        [[1, 3], [0, 3], [0, 2], [0, 1], [1, 1]],
        [[3, 5], [3, 4], [2, 4], [2, 3], [3, 3]],
        [[7, 5], [6, 5], [6, 6], [5, 6], [4, 6]],
        [[5, 7], [5, 8], [4, 8], [4, 9], [5, 9]],
        [[1, 9], [1, 8], [0, 8], [0, 7], [0, 6]],
        [[2, 11], [2, 12], [1, 12], [0, 12], [0, 13]]
    ];

    function carve(path) {
        for (let i = 1; i < path.length; i += 1) {
            let [x, y] = path[i - 1].map(value => value * 2);
            const [endX, endY] = path[i].map(value => value * 2);
            const dx = Math.sign(endX - x);
            const dy = Math.sign(endY - y);
            while (x !== endX || y !== endY) {
                open.add(`${x},${y}`);
                x += dx;
                y += dy;
            }
            open.add(`${x},${y}`);
        }
    }

    carve(route);
    deadEnds.forEach(carve);
    open.add("6,27");

    // 48칸의 미로를 가운데에 놓고, 양쪽에 남는 한 칸은 외벽에 붙입니다.
    wall(0, top, 1, 84);
    wall(MAP_COLUMNS - 1, top, 1, 84);
    for (let y = 0; y < tilesDown; y += 1) {
        for (let x = 0; x < tilesAcross; x += 1) {
            if (!open.has(`${x},${y}`)) {
                wall(1 + x * tileSize, top + y * tileSize, tileSize, tileSize);
            }
        }
    }
}

export function buildApertureLevel(world) {
    setWallTextures(world);
    const progress = loadApertureProgress();
    const stones = new Map();
    const keys = new Map();
    const locks = new Map();
    const shutters = [];
    const widthStops = [];
    const belts = [];
    const beltGroup = makeBox(world, "aperture-belt-group", [0, 0, MAP_COLUMNS, 0], false);

    function wall(x, y, width, height) {
        return makeBox(world, "aperture-wall aperture-solid", [x, y, width, height]);
    }

    function wallWithGap(y, height, gapX, gapWidth) {
        wall(0, y, gapX, height);
        const gapEnd = gapX + gapWidth;
        wall(gapEnd, y, MAP_COLUMNS - gapEnd, height);
    }

    function addWidthStop(y, gapX, gapWidth) {
        const stop = wall(gapX, y, gapWidth, STRIP_HEIGHT);
        stop.classList.add("aperture-width-stop");
        widthStops.push({ stop, y, gapX, gapWidth });
    }

    function widthGate(y, gapX, gapWidth) {
        wallWithGap(y, STRIP_HEIGHT, gapX, gapWidth);
        addWidthStop(y, gapX, gapWidth);
    }

    function makeStrip(parent, className, y) {
        const strip = makeBox(parent, className, [0, y, MAP_COLUMNS, STRIP_HEIGHT], false);
        // 화면에 그려지는 두 요소의 실제 범위로 충돌도 판정합니다.
        const before = makeBox(strip, "aperture-arm aperture-solid aperture-arm-before", [0, 0, 0, STRIP_HEIGHT]);
        const after = makeBox(strip, "aperture-arm aperture-solid", [MAP_COLUMNS, 0, 0, STRIP_HEIGHT]);
        return { strip, before, after };
    }

    function positionArms({ before, after }, gapX, gapWidth) {
        const gapStart = Math.max(0, Math.min(MAP_COLUMNS, gapX));
        const gapEnd = Math.max(0, Math.min(MAP_COLUMNS, gapX + gapWidth));
        place(before, 0, 0, gapStart, STRIP_HEIGHT);
        place(after, gapEnd, 0, MAP_COLUMNS - gapEnd, STRIP_HEIGHT);
    }

    function addShutter(y, id) {
        const shutter = makeStrip(world, "aperture-shutter", y);
        if (id) {
            shutter.strip.id = id;
            const hint = "화면 오른쪽에 고정된 장애물. 화면 너비를 바꾸면 같이 움직인다";
            shutter.strip.dataset.hint = hint;
            const paragraph = document.createElement("p");
            paragraph.className = "node-hint";
            paragraph.hidden = true;
            paragraph.textContent = hint;
            shutter.strip.append(paragraph);
        }
        shutters.push(shutter);
    }

    function shutterGate(y, gapX, id) {
        wallWithGap(y, STRIP_HEIGHT, gapX, SHUTTER_GAP);
        addShutter(y + STRIP_HEIGHT, id);
        wallWithGap(y + 2 * STRIP_HEIGHT, STRIP_HEIGHT, gapX, SHUTTER_GAP);
    }

    function shutterSwitchback(y) {
        wallWithGap(y, 7, 4, 6);
        wall(13, y + 7, 7, 20);
        wall(30, y + 13, 7, 21);
        addShutter(y + 19);
        wallWithGap(y + 34, 7, 40, 6);
    }

    function addBelt(y) {
        const belt = makeStrip(beltGroup, "aperture-belt", y);
        belt.label = document.createElement("span");
        belt.label.className = "aperture-belt-label";
        belt.strip.append(belt.label);
        belts.push(belt);
    }

    function beltGate(y, gapX) {
        wallWithGap(y, STRIP_HEIGHT, gapX, BELT_GAP);
        addBelt(y + STRIP_HEIGHT);
        wallWithGap(y + 2 * STRIP_HEIGHT, STRIP_HEIGHT, gapX, BELT_GAP);
    }

    function showBeltPosition() {
        const gapX = progress.beltX - BELT_GAP / 2;
        const id = `belt_${progress.beltX}`;
        if (beltGroup.id !== id) beltGroup.id = id;
        for (const belt of belts) {
            const { label } = belt;
            positionArms(belt, gapX, BELT_GAP);
            label.textContent = id;
            // 창이 좁아도 이름이 보이도록 왼쪽에 두고, 왼쪽 벽이 짧으면 틈 바로 오른쪽에 둡니다.
            const labelX = gapX >= 5 ? 1 : gapX + BELT_GAP + 1;
            label.style.left = `${labelX * CELL}px`;
        }
    }

    function addStone(number, x, y, width, height) {
        const stone = makeBox(world, "aperture-stone aperture-solid", [x, y, width, height]);
        stone.id = `stone_${number}`;
        stones.set(stone, number);
        if (progress.removedStones.includes(number)) stone.remove();
    }

    function stoneGate(number, y, x, size) {
        wallWithGap(y + (size - STRIP_HEIGHT) / 2, STRIP_HEIGHT, x, size);
        addStone(number, x, y, size, size);
    }

    function addKey(number, x, y) {
        if (progress.keys.includes(number)) return;
        const key = makeBox(world, "aperture-key", [x, y, 2, 2], false);
        keys.set(key, number);
    }

    function lockIsOpen(keyNumbers) {
        return keyNumbers.every(number => progress.keys.includes(number));
    }

    function updateLock(door, keyNumbers) {
        Array.from(door.children).forEach((light, index) => {
            light.classList.toggle("is-lit", progress.keys.includes(keyNumbers[index]));
        });
        if (lockIsOpen(keyNumbers)) door.remove();
    }

    function addLock(keyNumbers, x, y, width) {
        const door = makeBox(world, "aperture-lock aperture-solid aperture-lock-lights", [x, y, width, STRIP_HEIGHT]);
        for (let index = 0; index < keyNumbers.length; index += 1) {
            door.append(document.createElement("i"));
        }
        locks.set(door, keyNumbers);
        updateLock(door, keyNumbers);
    }

    function buildKeyRoom(y) {
        // 설계도의 벽을 연속된 직사각형으로 옮깁니다. 뚫린 두 세로 통로는 돌이 막습니다.
        const roomWalls = [
            [0, 0, 2, 56], [10, 0, 40, 8], [48, 8, 2, 8],
            [10, 16, 4, 8], [18, 16, 32, 8], [48, 24, 2, 8],
            [10, 32, 24, 8], [38, 32, 12, 8], [48, 40, 2, 8], [10, 48, 40, 8]
        ];
        for (const [x, row, width, height] of roomWalls) wall(x, y + row, width, height);
        addStone(2, 14, y + 8, 4, 24);
        addStone(3, 34, y + 24, 4, 24);
        addStone(4, 24, y + 24, 4, 8);
        addStone(5, 15, y + 40, 8, 8);
        addStone(6, 29, y + 8, 8, 8);
        [11, 27, 43].forEach((row, index) => addKey(index + 1, 42, y + row));
        addLock([1, 2, 3], 2, y + 51, 8);
    }

    const mazeTop = 50;
    const shuttersTop = mazeTop + 84 + 50;
    buildMaze(wall, mazeTop);

    shutterGate(shuttersTop, 8, "shutter_1");
    widthGate(shuttersTop + 11, 38, 6);
    [8, 37, 10].forEach((gapX, index) => shutterGate(shuttersTop + 18 + index * 11, gapX));
    shutterSwitchback(shuttersTop + 61);

    const stonesTop = shuttersTop + 102 + 50;
    stoneGate(1, stonesTop, 21, 8);
    beltGate(stonesTop + 13, 37);
    buildKeyRoom(stonesTop + 29);
    [36, 8, 38].forEach((gapX, index) => beltGate(stonesTop + 105 + index * 11, gapX));

    const dungeonTop = stonesTop + 138 + 50;
    buildApertureDungeon(dungeonTop, MAP_COLUMNS, {
        wall, addShutter, addBelt, addWidthStop, addStone, addKey, addLock
    });

    const endTop = dungeonTop + DUNGEON_HEIGHT + 80;
    const rows = endTop + 11;
    makeBox(world, "aperture-map-border", [0, 0, MAP_COLUMNS, rows], false);

    function syncViewport(rightEdge) {
        const right = rightEdge / CELL;
        const gapX = right - RIGHT_ARM - SHUTTER_GAP;
        for (const shutter of shutters) {
            const { strip } = shutter;
            positionArms(shutter, gapX, SHUTTER_GAP);
            if (strip.id === "shutter_1") {
                strip.style.setProperty("--label-right", `${Math.max(0, MAP_WIDTH - rightEdge) + 8}px`);
            }
        }
        for (const { stop, y, gapX, gapWidth } of widthStops) {
            const end = gapX + gapWidth;
            const hiddenStart = Math.min(end, Math.max(gapX, right));
            place(stop, hiddenStart, y, end - hiddenStart, STRIP_HEIGHT);
        }
    }

    function collectKeys(rect) {
        for (const [key, number] of keys) {
            const bounds = key.getBoundingClientRect();
            if (rect.right <= bounds.left || rect.left >= bounds.right
                || rect.bottom <= bounds.top || rect.top >= bounds.bottom) continue;
            progress.keys.push(number);
            key.remove();
            keys.delete(key);
            for (const [door, keyNumbers] of locks) updateLock(door, keyNumbers);
            saveApertureProgress(progress);
        }
    }

    function recordRemovedStone(stone) {
        const number = stones.get(stone);
        if (!number || stone.parentElement === world || progress.removedStones.includes(number)) return false;
        progress.removedStones.push(number);
        if (KEY_STONES.includes(number)) {
            const removedFromRoom = progress.removedStones.filter(id => KEY_STONES.includes(id));
            if (removedFromRoom.length > 2) {
                const oldest = removedFromRoom[0];
                progress.removedStones.splice(progress.removedStones.indexOf(oldest), 1);
                for (const [oldStone, id] of stones) {
                    if (id === oldest) world.append(oldStone);
                }
            }
        }
        return true;
    }

    showBeltPosition();
    const observer = new MutationObserver(records => {
        let changed = false;
        for (const record of records) {
            if (record.type !== "childList" || record.target !== world) continue;
            for (const removed of record.removedNodes) {
                if (recordRemovedStone(removed)) changed = true;
            }
        }

        if (beltGroup.parentElement !== world) world.append(beltGroup);
        for (const [door, keyNumbers] of locks) {
            if (door.parentElement !== world && !lockIsOpen(keyNumbers)) world.append(door);
        }
        for (const key of keys.keys()) {
            if (key.parentElement !== world) world.append(key);
        }
        const expectedId = `belt_${progress.beltX}`;
        if (beltGroup.id !== expectedId) {
            const match = /^belt_(\d+)$/.exec(beltGroup.id);
            const newX = match ? Number(match[1]) : NaN;
            if (Number.isInteger(newX) && newX >= BELT_GAP / 2 && newX <= MAP_COLUMNS - BELT_GAP / 2) {
                progress.beltX = newX;
                changed = true;
            }
            showBeltPosition();
        }
        if (changed) saveApertureProgress(progress);
    });
    observer.observe(world, { childList: true });
    observer.observe(beltGroup, { attributes: true, attributeFilter: ["id"] });
    return { mapHeight: rows * CELL, goalCenterY: (endTop + 5.5) * CELL, syncViewport, collectKeys };
}
