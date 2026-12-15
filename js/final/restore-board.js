export function drawRestoreBoard(board) {
    const snake = [[4, 7], [5, 7], [6, 7], [6, 6], [6, 5]];
    for (const [column, row] of snake) {
        const tile = document.createElement("span");
        tile.className = "restore-board__segment";
        tile.style.gridArea = `${row} / ${column}`;
        board.append(tile);
    }
    const head = board.lastElementChild;
    head.classList.add("restore-board__head");
    return head;
}
