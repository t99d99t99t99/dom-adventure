export const CELL = 20;
export const STEP_MS = 125;

export const snakeControls = {
    ArrowUp: { x: 0, y: -1 }, KeyW: { x: 0, y: -1 },
    ArrowDown: { x: 0, y: 1 }, KeyS: { x: 0, y: 1 },
    ArrowLeft: { x: -1, y: 0 }, KeyA: { x: -1, y: 0 },
    ArrowRight: { x: 1, y: 0 }, KeyD: { x: 1, y: 0 },
};

export function overlapsCell(x, y, rect) {
    return x < rect.right && x + CELL > rect.left
        && y < rect.bottom && y + CELL > rect.top;
}

export function canQueueTurn(turn, direction, nextDirection) {
    return (turn.x + direction.x !== 0 || turn.y + direction.y !== 0)
        && (turn.x !== nextDirection.x || turn.y !== nextDirection.y);
}

export function moveSnake(snake, direction) {
    const head = { x: snake[0].x + direction.x * CELL, y: snake[0].y + direction.y * CELL };
    snake.unshift(head);
    snake.pop();
    return head;
}
