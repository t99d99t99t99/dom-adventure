import "/js/abyss-background.js";
import { markFirewallSolved } from "/js/core/firewall-progress.js";
import { createApertureGoal, playApertureVortex } from "/js/shared/aperture-goal.js";
import { buildApertureLevel, CELL, MAP_WIDTH } from "./aperture-level.js";

const canvas = document.querySelector("#aperture-snake");
const game = canvas.parentElement;
const context = canvas.getContext("2d");
const world = document.querySelector("#aperture-world");
const help = document.querySelector("#aperture-help");
const level = buildApertureLevel(world);
const WALL_MARGIN = 50;
const MAP_BOTTOM = level.mapHeight;
// 첫 화면에서는 맵의 윗벽이 화면 위에 살짝 보이게 시작합니다.
const startRow = Math.max(0, Math.min(49, Math.floor(((innerHeight - CELL) / 2 - 16) / CELL)));
const goalCenter = { x: MAP_WIDTH / 2, y: level.goalCenterY };
const { element: goal, area: goalArea } = createApertureGoal(world, goalCenter.x, goalCenter.y);
const STEP_MS = 125;
const turnSound = new Audio("/assets/audio/snake-turn.mp3");
turnSound.volume = 0.10;
let solved = false;
let finalCameraX;
const centerX = cameraX() + innerWidth / 2;
const startX = Math.max(2 * CELL, Math.floor(centerX / CELL) * CELL);
const startY = startRow * CELL;
const snake = [
    { x: startX, y: startY },
    { x: startX - CELL, y: startY },
    { x: startX - 2 * CELL, y: startY }
];
let direction = { x: 1, y: 0 };
let nextDirection = direction;
let lastStep = 0;
let started = false;
let blocked = false;

world.style.width = `${MAP_WIDTH}px`;
world.style.height = `${MAP_BOTTOM}px`;
world.style.setProperty("--aperture-cell", `${CELL}px`);

function resizeCanvas() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.ceil(innerWidth * ratio);
    canvas.height = Math.ceil(innerHeight * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    level.syncViewport(cameraX() + innerWidth);
    draw();
}

function overlapsCell(x, y, rect) {
    return x < rect.right && x + CELL > rect.left
        && y < rect.bottom && y + CELL > rect.top;
}

function getSolidRects() {
    const origin = world.getBoundingClientRect();
    return Array.from(world.querySelectorAll("[data-solid]"), solid => solid.getBoundingClientRect())
        .filter(rect => rect.width > 0 && rect.height > 0)
        .map(rect => ({
            left: rect.left - origin.left,
            top: rect.top - origin.top,
            right: rect.right - origin.left,
            bottom: rect.bottom - origin.top
        }));
}

function snakeOverlapsObstacle(solids, offsetY = 0) {
    return snake.some(segment =>
        solids.some(rect => overlapsCell(segment.x, segment.y + offsetY, rect)));
}

function occupiedByPage(x, y) {
    return [...document.body.querySelectorAll("body > :not(main, [data-abyss-background]), main > :not(#aperture-world, #aperture-snake)")]
        .some((element) => {
            const style = getComputedStyle(element);
            if (element.closest("[hidden]") || style.visibility !== "visible" || Number(style.opacity) === 0) return false;
            return [...element.getClientRects()].some((rect) => overlapsCell(x, y, rect));
        });
}

function cameraX() {
    if (finalCameraX !== undefined) return finalCameraX;
    return innerWidth <= MAP_WIDTH + 2 * WALL_MARGIN
        ? -WALL_MARGIN
        : (MAP_WIDTH - innerWidth) / 2;
}

function cameraY(headY) {
    const followY = headY + (CELL - innerHeight) / 2;
    const minY = -WALL_MARGIN;
    const maxY = MAP_BOTTOM + WALL_MARGIN - innerHeight;
    // 창이 맵보다 훨씬 길면 양쪽에 남는 여백이 같아지도록 배치합니다.
    if (maxY < minY) return (minY + maxY) / 2;
    return Math.max(minY, Math.min(maxY, followY));
}

function draw() {
    const x = cameraX();
    const viewY = cameraY(snake[0].y);
    world.style.transform = `translate(${-x}px, ${-viewY}px)`;
    context.clearRect(0, 0, innerWidth, innerHeight);
    snake.forEach((segment, index) => {
        context.fillStyle = index === 0 ? "#fff" : "#c8c8c8";
        context.fillRect(segment.x - x + 1, segment.y - viewY + 1, CELL - 2, CELL - 2);
    });
}

function canMove(turn, solids) {
    const head = snake[0];
    const nextX = head.x + turn.x * CELL;
    const nextY = head.y + turn.y * CELL;
    if (nextX < 0 || nextX + CELL > MAP_WIDTH || nextY < 0 || nextY + CELL > MAP_BOTTOM) return false;

    const viewX = cameraX();
    const viewY = cameraY(head.y);
    const nextViewY = cameraY(nextY);
    const targetX = nextX - viewX;
    const targetY = nextY - viewY;
    if (solids.some(rect => overlapsCell(nextX, nextY, rect))) return false;
    if (occupiedByPage(targetX, targetY) || occupiedByPage(targetX, nextY - nextViewY)) return false;

    // 카메라가 이동한 뒤에도 남는 몸통이 조작 안내를 가리지 않게 합니다.
    const helpRect = help.getBoundingClientRect();
    return !snake.slice(0, -1).some(segment =>
        overlapsCell(segment.x - viewX, segment.y - nextViewY, helpRect));
}

function checkGoal(head) {
    const { x, y, width, height } = goalArea;
    // 바깥 고리를 지나 중앙에 들어왔을 때 해결을 기록합니다.
    if (head.x < x + CELL || head.x >= x + width - CELL
        || head.y < y + CELL || head.y >= y + height - CELL) return false;
    markFirewallSolved(1);
    solved = true;
    window.removeEventListener("resize", resizeCanvas);

    // 좁은 창에서 화면 밖으로 이동한 뱀이 목표에 닿으면 소용돌이 중심을 화면에 맞춥니다.
    const goalScreenX = goalCenter.x - cameraX();
    if (goalScreenX < width / 2 || goalScreenX > innerWidth - width / 2) {
        finalCameraX = goalCenter.x - innerWidth / 2;
        draw();
    }

    const mapElements = [...world.children].flatMap(element =>
        element.matches(".aperture-belt-group") ? [...element.children] : [element]);
    const pageControls = document.querySelectorAll(".page-controls, .page-controls dialog[open]");
    const elements = [...mapElements.filter(element => element !== goal), canvas, help, ...pageControls];
    void finishAperture(elements);
    return true;
}

async function finishAperture(elements) {
    try {
        await playApertureVortex(goal, elements);
    } finally {
        window.location.replace("/abyss/Y29yZQ/index.html");
    }
}

function step() {
    const solids = getSolidRects();
    // 움직인 장애물이 머리나 몸통을 덮으면 장애물이 비켜날 때까지 제자리에서 기다립니다.
    if (snakeOverlapsObstacle(solids)) return;
    direction = nextDirection;
    // 같은 방향을 유지한 채 매 이동 시점마다 앞이 비었는지 확인합니다.
    blocked = !canMove(direction, solids);
    if (blocked) return;
    const head = { x: snake[0].x + direction.x * CELL, y: snake[0].y + direction.y * CELL };
    snake.unshift(head);
    snake.pop();
    draw();
    if (checkGoal(head)) return;
    const x = head.x - cameraX();
    const y = head.y - cameraY(head.y);
    level.collectKeys({ left: x, top: y, right: x + CELL, bottom: y + CELL });
}

function frame(now) {
    if (started && !solved && now - lastStep >= STEP_MS) {
        lastStep = now - (now - lastStep) % STEP_MS;
        step();
    }
    if (!solved) requestAnimationFrame(frame);
}

const controls = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
document.addEventListener("keydown", (event) => {
    const turn = controls[event.code];
    if (!turn) return;
    event.preventDefault();
    if (!started || solved) return;
    const solids = getSolidRects();
    if (snakeOverlapsObstacle(solids)) return;

    const [x, y] = turn;
    if (x + direction.x === 0 && y + direction.y === 0) return;
    if (x === nextDirection.x && y === nextDirection.y) return;

    const candidate = { x, y };
    const canTurn = canMove(candidate, solids);
    if (blocked && !canTurn) return;

    nextDirection = candidate;
    blocked = false;
    if (canTurn && (x !== direction.x || y !== direction.y)) {
        turnSound.currentTime = 0;
        turnSound.play()?.catch(() => {});
    }
});

Object.defineProperty(window, "__q8e5f1b47d92c06a3e7f4b2d9018c65fa", {
    value: function (y) {
        if (solved || !Number.isFinite(y)) return false;
        const targetY = Math.round(y / CELL) * CELL;
        const offset = targetY - snake[0].y;
        if (snake.some(segment => segment.y + offset < 0 || segment.y + offset + CELL > MAP_BOTTOM)) return false;
        if (snakeOverlapsObstacle(getSolidRects(), offset)) return false;

        for (const segment of snake) segment.y += offset;
        draw();
        return true;
    }
});

resizeCanvas();
window.addEventListener("resize", resizeCanvas);
canvas.addEventListener("animationend", () => {
    game.classList.remove("is-intro");
    help.classList.add("is-moving", "is-docked");
    window.setTimeout(() => {
        help.classList.remove("is-moving");
        started = true;
        lastStep = performance.now();
        requestAnimationFrame(frame);
    }, 1000);
}, { once: true });
game.classList.add("is-intro");
