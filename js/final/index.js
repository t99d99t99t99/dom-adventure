import { finalPreviewHash, finalStagePath, hasProgress, rememberPage } from "../db.js";
import { drawRoomTrail, roomPreviewReady, travelFromRoom } from "../shared/room-travel.js";
import { installDomGuard } from "../shared/dom-guard.js";
import "../shared/element.js";
import { setFirewallGameHint } from "../shared/help-hints.js";
import { showRestoreCredits } from "./ending.js";
import { drawRestoreBoard } from "./restore-board.js";
import { prepareRoomSnake } from "./room-snake.js";
import { startTagBackground } from "./tag-background.js";

const gameRoot = new URL("../../", import.meta.url);
const path = location.pathname.slice(gameRoot.pathname.length).replace(/index\.html$/, "");
const room = path.slice(finalStagePath.length).replace(/\/$/, "");
const exits = ["north", "west", "east"];
const reverseDirection = { north: "south", south: "north", east: "west", west: "east" };
const directionArrow = { north: "↑", east: "→", west: "←" };
const travelKey = "restore-travel-from";
const previewHash = location.hash === finalPreviewHash ? finalPreviewHash : "";
const isTravelPreview = window.parent !== window && new URLSearchParams(location.search).has("labyrinth-preview");

if (!path.startsWith(finalStagePath) || (room && !exits.includes(room))) {
    location.replace(new URL("404.html", gameRoot));
} else {
    const page = document.querySelector(".labyrinth-room");
    const returnDirection = reverseDirection[room];
    page.querySelector(".labyrinth-map").innerHTML = room ? `
        <div class="labyrinth-sign is-incoming" data-direction="${returnDirection}"
            role="img" aria-label="상위 경로에서 이 방으로 향하는 방향 ${directionArrow[room]}">${directionArrow[room]}</div>`
        : exits.map(direction => `
        <div class="labyrinth-sign" data-direction="${direction}">
            <code><span class="sign-arrow">${directionArrow[direction]}</span> ${direction}/</code>
        </div>`).join("");
    const snake = room ? prepareRoomSnake(page, room, { readOnly: isTravelPreview }) : null;
    if (!room) {
        drawRestoreBoard(page.querySelector(".restore-board"));
        if (hasProgress("restoreCompleted")) page.querySelector(".restore-room__content > p").hidden = true;
    }
    const trail = drawRoomTrail(room ? [returnDirection] : exits);
    page.hidden = false;
    snake?.syncShutter();
    if (room) installDomGuard({ protectParent: true });

    if (isTravelPreview) {
        installDomGuard();
        document.body.classList.add("labyrinth-room-preview");
        window.parent.postMessage(roomPreviewReady, location.origin);
    } else {
        startTagBackground();
        const previousUrl = document.referrer && new URL(document.referrer);
        const fromOutside = previousUrl && !previousUrl.href.startsWith(new URL(finalStagePath, gameRoot).href);
        const isReload = performance.getEntriesByType("navigation")[0]?.type === "reload";
        const previousPath = !fromOutside || isReload ? sessionStorage.getItem(travelKey) : null;
        sessionStorage.removeItem(travelKey);
        let reloading = false;
        window.addEventListener("pagehide", () => {
            if (!reloading) sessionStorage.setItem(travelKey, path);
        });
        window.addEventListener("pageshow", event => {
            if (!event.persisted) return;
            // 뒤로 가기 캐시에서 열려도 방금 떠난 방을 출발점으로 삼습니다.
            reloading = true;
            location.reload();
        });
        if (!previewHash) rememberPage(path);
        setFirewallGameHint(snake?.getHint ?? (() => hasProgress("restoreCompleted") ? "보드가 복구됐어요."
            : "세 방은 같은 격자를 공유하지만, 방마다 벽과 통로의 배치가 달라요."));

        const previousRoom = previousPath?.slice(finalStagePath.length).replace(/\/$/, "");
        const direction = room && previousPath === finalStagePath ? room
            : !room && previousPath?.startsWith(finalStagePath) && exits.includes(previousRoom)
                ? reverseDirection[previousRoom] : null;
        if (room === "east" && hasProgress("restoreCompleted")) showRestoreCredits(page);
        else if (direction) travelFromRoom({ page, trail, previousPath, direction, reverse: reverseDirection[direction], onArrival: snake?.start });
        else snake?.start();
        await import("../shared/page-controls.js");
    }
}
