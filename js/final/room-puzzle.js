import { hasProgress, loadRestoreFrame, saveProgress, saveRestoreFrame } from "../db.js";
import { setDomGuardRules, setGameId } from "../shared/dom-guard.js";
import { CELL } from "../shared/grid-snake.js";
import { restoreLayouts, restoreOpenCells, shutterHeight, shutterRow } from "./room-layouts.js";

const marks = ["circle", "diamond"];
const samePosition = (first, second) => first?.[0] === second[0] && first?.[1] === second[1];

export function buildRestoreRoom(board, room, map, { readOnly }) {
    const { frame, color, name, parking, passages, exit } = restoreLayouts[room];
    const columns = map.width / CELL;
    const rows = map.height / CELL;
    const open = restoreOpenCells(passages, columns, rows);
    board.style.setProperty("--restore-frame-color", color);

    function place(element, x, y, width, height) {
        Object.assign(element.style, {
            left: `${x * CELL}px`, top: `${y * CELL}px`,
            width: `${width * CELL}px`, height: `${height * CELL}px`,
        });
    }

    function box(className, bounds) {
        const element = document.createElement("div");
        element.className = className;
        place(element, ...bounds);
        board.append(element);
        return element;
    }

    for (let row = 0; row < rows; row++) {
        for (let column = 0; column < columns;) {
            if (open.has(row * columns + column)) {
                column++;
                continue;
            }
            const left = column;
            do { column++; } while (column < columns && !open.has(row * columns + column));
            box("restore-wall", [left, row, column - left, 1]).setAttribute("data-solid", "");
        }
    }

    const arms = [box("restore-shutter-arm is-left", [0, shutterRow, 0, shutterHeight]),
        box("restore-shutter-arm is-right", [columns, shutterRow, 0, shutterHeight])];
    for (const arm of arms) arm.setAttribute("data-solid", "");

    function syncShutter() {
        // 조리개와 같이 창의 오른쪽 끝에서 여섯 칸을 띄워 여섯 칸짜리 틈을 냅니다.
        const right = (innerWidth - (board.offsetParent.offsetLeft + board.offsetParent.clientLeft + board.offsetLeft)) / CELL;
        const clamp = column => Math.min(columns, Math.max(0, column));
        const left = clamp(right - 12);
        const end = clamp(right - 6);
        place(arms[0], 0, shutterRow, left, shutterHeight);
        place(arms[1], end, shutterRow, columns - end, shutterHeight);
    }

    const doors = passages.map(({ shutter, door, socket: [x, y], handoff }, index) => {
        const mark = marks[index];
        box("restore-shutter-mark", [shutter - 1, shutterRow, 3, shutterHeight]);
        const socket = box("restore-socket", [x - 1, y - 1, 2, 2]);
        socket.dataset.mark = mark;
        socket.id = `socket_${x}_${y}`;
        if (handoff) {
            const [column, row, path] = handoff;
            const marker = box("restore-handoff", [column, row, 1, 1]);
            marker.id = `route-${path.slice(0, -1)}_${column}_${row}`;
        }
        const gate = box("restore-door", [shutter - 1, door, 3, 1]);
        gate.dataset.mark = mark;
        return gate;
    });
    box("restore-frame-parking", [parking[0] - 1, parking[1] - 1, 2, 2]);
    const piece = box("restore-frame", [0, 0, 2, 2]);
    piece.setAttribute("aria-label", `${name} 프레임`);
    const prefix = `${frame}-frame`;
    const positionId = new RegExp(`^${prefix}_(-?\\d+)_(-?\\d+)$`);
    const goal = exit && box("restore-exit", [exit[0] - 2, exit[1] - 2, 5, 5]);

    function fitsBoard(candidate) {
        if (!candidate) return false;
        const [x, y] = candidate;
        return Number.isSafeInteger(x) && Number.isSafeInteger(y)
            && x >= 1 && x < columns && y >= 1 && y < rows;
    }

    const restoredPosition = loadRestoreFrame(room);
    let position = fitsBoard(restoredPosition) ? restoredPosition : parking;
    function render() {
        setGameId(piece, `${prefix}_${position.join("_")}`);
        place(piece, position[0] - 1, position[1] - 1, 2, 2);
        doors.forEach((door, index) => {
            const powered = samePosition(position, passages[index].socket);
            door.classList.toggle("is-open", powered);
            door.toggleAttribute("data-solid", !powered);
        });
        goal?.classList.toggle("is-complete", hasProgress("restoreCompleted"));
    }

    if (!readOnly) {
        setDomGuardRules(piece, {
            onIdChange(id) {
                const match = positionId.exec(id);
                if (!match) return false;
                const candidate = [Number(match[1]), Number(match[2])];
                if (!fitsBoard(candidate)) return false;
                position = candidate;
                saveRestoreFrame(room, position);
                render();
                return true;
            },
        });
    }

    render();
    // 초기화 중에는 방이 아직 숨겨져 있으므로 첫 배치와 카메라 도착 때도 다시 맞춥니다.
    window.addEventListener("resize", syncShutter);
    return {
        syncShutter,
        reachedExit(head) {
            if (!goal || head.x !== exit[0] * CELL || head.y !== map.top + exit[1] * CELL) return false;
            saveProgress("restoreCompleted");
            render();
            return goal;
        },
        getHint(segments, next) {
            if (hasProgress("restoreCompleted")) return "보드가 복구됐어요.";
            const [head] = segments;
            const x = head.x / CELL + next.x;
            const y = (head.y - map.top) / CELL + next.y;
            if (segments.some(({ x, y }) => !open.has((y - map.top) / CELL * columns + x / CELL))) {
                return "다른 방에서 길을 찾아 보세요.";
            }
            if (y >= shutterRow && y < shutterRow + shutterHeight) {
                return "셔터의 틈은 창의 오른쪽 경계를 따라 움직여요.";
            }
            if (passages.some(({ door, shutter }, index) => doors[index].hasAttribute("data-solid")
                && Math.abs(x - shutter) + Math.abs(y - door) <= 3)) {
                return "같은 모양이 표시된 문과 접점은 한 쌍이에요.\n프레임의 id에는 위치가 담겨 있어요.";
            }
            return "다른 방에서 길을 찾아 보세요.";
        },
    };
}
