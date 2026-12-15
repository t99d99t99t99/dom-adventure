import { hasProgress, loadRestoreSnake, saveRestoreSnake } from "../db.js";
import { canQueueTurn, CELL, moveSnake, overlapsCell, snakeControls, STEP_MS } from "../shared/grid-snake.js";
import { hideRestoreCredits, playRestoreEnding } from "./ending.js";
import { restoreLayouts } from "./room-layouts.js";
import { buildRestoreRoom } from "./room-puzzle.js";

// 위쪽에 추가한 칸에는 음수 좌표를 사용해 기존 저장 위치를 유지합니다.
const map = { cell: CELL, width: 50 * CELL, height: 30 * CELL, top: -3 * CELL };

export function prepareRoomSnake(page, room, { readOnly }) {
    const board = page.querySelector(".restore-room-grid");
    page.style.setProperty("--restore-cell", `${CELL}px`);
    page.style.setProperty("--restore-map-width", `${map.width}px`);
    page.style.setProperty("--restore-map-height", `${map.height}px`);
    const puzzle = buildRestoreRoom(board, room, map, { readOnly });

    const initialDirection = snakeControls.ArrowRight;
    // 벽이 없던 시험 맵의 좌표는 통로 안의 시작 위치로 바꿉니다.
    const saved = loadRestoreSnake(map);
    const state = saved?.layout === 2 ? saved : {
        layout: 2,
        segments: [0, 1, 2].map(index => ({ x: (30 - index) * CELL, y: map.top + map.height / 2 })),
        direction: initialDirection,
        nextDirection: initialDirection,
    };
    const tiles = state.segments.map((_, index) => {
        const tile = document.createElement("span");
        tile.className = index === 0 ? "restore-board__segment restore-board__head" : "restore-board__segment";
        board.append(tile);
        return tile;
    });

    function draw() {
        for (const [index, { x, y }] of state.segments.entries()) {
            tiles[index].style.transform = `translate(${x}px, ${y - map.top}px)`;
        }
    }
    draw();

    function solidsInBoard() {
        const origin = board.getBoundingClientRect();
        return [...board.querySelectorAll("[data-solid]")].map(solid => solid.getBoundingClientRect())
            .filter(rect => rect.width > 0 && rect.height > 0)
            .map(rect => ({ left: rect.left - origin.left, right: rect.right - origin.left,
                top: rect.top - origin.top + map.top, bottom: rect.bottom - origin.top + map.top }));
    }

    function snakeOverlapsObstacle(solids) {
        return state.segments.some(({ x, y }) => solids.some(rect => overlapsCell(x, y, rect)));
    }

    function canMove(direction, solids) {
        const x = state.segments[0].x + direction.x * CELL;
        const y = state.segments[0].y + direction.y * CELL;
        return x >= 0 && x < map.width && y >= map.top && y < map.top + map.height
            && !solids.some(rect => overlapsCell(x, y, rect));
    }

    let active = false;
    let blocked = false;
    let testStep;
    if (!readOnly) window.addEventListener("pagehide", () => {
        active = false;
        clearTimeout(testStep);
    }, { once: true });

    function step() {
        const solids = solidsInBoard();
        if (snakeOverlapsObstacle(solids)) return;
        const turned = state.direction !== state.nextDirection;
        state.direction = state.nextDirection;
        blocked = !canMove(state.direction, solids);
        if (blocked) {
            if (turned) saveRestoreSnake(state);
            return;
        }
        const head = moveSnake(state.segments, state.direction);
        draw();
        saveRestoreSnake(state);
        const goal = puzzle.reachedExit(head);
        if (goal) {
            active = false;
            void playRestoreEnding(page, goal, state.segments);
        }
    }

    const exit = restoreLayouts[room].exit;
    if (exit && !readOnly) Object.defineProperty(window, "_0xb7c29e4d", {
        value() {
            if (testStep !== undefined || document.body.matches(".is-ending-cutscene, .is-travelling")) return false;
            hideRestoreCredits(page);
            active = false;
            const [column, row] = exit;
            state.segments = state.segments.map((_, index) => ({ x: column * CELL, y: map.top + (row - 1 - index) * CELL }));
            state.direction = state.nextDirection = snakeControls.ArrowDown;
            draw();
            saveRestoreSnake(state);
            testStep = window.setTimeout(() => {
                testStep = undefined;
                step();
            }, STEP_MS);
            return true;
        },
    });

    function start() {
        puzzle.syncShutter();
        if (hasProgress("restoreCompleted")) return;
        const turnSound = new Audio("/assets/audio/snake-turn.mp3");
        turnSound.volume = 0.10;
        let lastStep = performance.now();
        blocked = !canMove(state.nextDirection, solidsInBoard());
        active = true;

        function frame(now) {
            if (!active) return;
            if (!document.hidden && now - lastStep >= STEP_MS) {
                lastStep = now - (now - lastStep) % STEP_MS;
                step();
            }
            if (active) requestAnimationFrame(frame);
        }

        document.addEventListener("keydown", event => {
            const turn = snakeControls[event.code];
            if (!turn || !active || document.querySelector("dialog[open]")) return;
            event.preventDefault();
            if (!canQueueTurn(turn, state.direction, state.nextDirection)) return;

            const solids = solidsInBoard();
            if (snakeOverlapsObstacle(solids)) return;
            const canTurn = canMove(turn, solids);
            if (blocked && !canTurn) return;

            state.nextDirection = turn;
            blocked = false;
            saveRestoreSnake(state);
            if (canTurn && (turn.x !== state.direction.x || turn.y !== state.direction.y)) {
                turnSound.currentTime = 0;
                turnSound.play()?.catch(() => {});
            }
        });
        requestAnimationFrame(frame);
    }

    return { start, syncShutter: puzzle.syncShutter, getHint: () => puzzle.getHint(state.segments, state.nextDirection) };
}
