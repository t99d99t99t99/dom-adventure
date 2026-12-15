import { CELL } from "./grid-snake.js";

export function paintArcadeBoard(context, snake, food) {
    const { width, height } = context.canvas;
    context.fillStyle = "#101010";
    context.fillRect(0, 0, width, height);

    context.strokeStyle = "#1b1b1b";
    context.lineWidth = 1;
    context.beginPath();
    for (let x = 0; x <= width; x += CELL) {
        context.moveTo(x + 0.5, 0);
        context.lineTo(x + 0.5, height);
    }
    for (let y = 0; y <= height; y += CELL) {
        context.moveTo(0, y + 0.5);
        context.lineTo(width, y + 0.5);
    }
    context.stroke();

    if (food) {
        context.fillStyle = "#aaa";
        context.fillRect(food.x * CELL + 5, food.y * CELL + 5, 10, 10);
    }
    snake.forEach(({ x, y }, index) => {
        context.fillStyle = index === 0 ? "#fff" : "#c8c8c8";
        context.fillRect(x * CELL + 1, y * CELL + 1, CELL - 2, CELL - 2);
    });
}
