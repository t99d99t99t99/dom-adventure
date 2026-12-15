import { hasProgress, loadLabyrinthCharge, saveLabyrinthCharge, saveProgress } from "../db.js";
import { announceEastLock } from "./labyrinth-gallery.js";

export const relayRoomPath = "east/relay/";
const receivers = ["north/east/", "west/"];
const blockRooms = [relayRoomPath, ...receivers];
const clue = "순식간에 이동하여 번개를 일깨워라";

function continuedCharge(charge, previousRoom) {
    if (!charge) return false;
    const navigation = window.navigation;
    if (!charge.entryKey || !navigation?.currentEntry) return blockRooms.includes(previousRoom);

    const entry = navigation.currentEntry;
    const previous = navigation.entries().find(item => item.index === entry.index - 1);
    return charge.entryKey === entry.key || charge.entryKey === previous?.key;
}

export function visitLightningRoom(room, previousRoom) {
    const charge = loadLabyrinthCharge();
    const carried = continuedCharge(charge, previousRoom);
    if (!hasProgress("labyrinthTerminal") || hasProgress("labyrinthLightning")) {
        saveLabyrinthCharge(null);
        return { effect: "" };
    }
    if (!blockRooms.includes(room) || (room !== relayRoomPath && !carried)) {
        saveLabyrinthCharge(null);
        return { effect: carried ? "fading" : "" };
    }

    const lit = new Set(carried ? charge.blocks.filter(path => receivers.includes(path)) : []);
    const receiverIgnited = receivers.includes(room) && !lit.has(room);
    if (receiverIgnited) lit.add(room);
    if (lit.size === receivers.length) {
        saveProgress("labyrinthLightning");
        saveLabyrinthCharge(null);
        return { effect: "fading", receiverIgnited };
    }

    saveLabyrinthCharge({ blocks: [...lit], entryKey: window.navigation?.currentEntry?.key ?? null });
    return { effect: "active", receiverIgnited };
}

export function pulseLightningBlock(page) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const bolt = page.querySelector(".lab-lightning-bolt");
    bolt.animate([
        { scale: 1, filter: "drop-shadow(0 0 10px #ffc748)" },
        { scale: 1.22, filter: "drop-shadow(0 0 25px #ffe68c)", offset: .32 },
        { scale: 1, filter: "drop-shadow(0 0 10px #ffc748)" },
    ], { duration: 680, easing: "ease-in-out" });
}

export function showReceiverIgnition(page, effect) {
    const block = page.querySelector(".lab-lightning-block");
    function reveal() {
        document.body.dataset.lightning = effect;
        drawLightningBlock(block, false);
        pulseLightningBlock(page);
        if (effect === "fading") {
            console.info("모든 번개 블록에 불이 들어왔습니다.");
            announceEastLock();
        }
    }

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        reveal();
    } else {
        requestAnimationFrame(() => window.setTimeout(reveal, 150));
    }
}

function drawLightningBlock(block, source) {
    const complete = hasProgress("labyrinthLightning");
    const powered = hasProgress("labyrinthTerminal");
    if ((complete || !powered) && document.body.dataset.lightning === "active") {
        document.body.dataset.lightning = "fading";
        saveLabyrinthCharge(null);
    }
    const lit = document.body.dataset.lightning !== "igniting"
        && (complete || (powered && (source || document.body.dataset.lightning === "active")));
    block.hidden = source && !powered && !complete;
    block.classList.toggle("is-lit", lit);
    block.setAttribute("aria-label", lit ? "불이 들어온 번개 블록" : "꺼진 번개 블록");
    if (source && !block.hidden) block.dataset.clue = clue;
    else delete block.dataset.clue;
}

export function addLightningBlock(section, room, isPreview) {
    const block = document.createElement("div");
    block.id = "lightning-block";
    block.className = "lab-lightning-block";
    block.setAttribute("role", "img");
    block.innerHTML = '<span class="lab-lightning-bolt" aria-hidden="true"></span><code>lightning-block</code>';
    section.append(block);

    const source = room === relayRoomPath;
    const drawBlock = () => drawLightningBlock(block, source);

    if (!isPreview && source) {
        // 콘솔의 기본 DOM 조회에서도 중계실 번개 블록의 단서를 표시합니다.
        const getElementById = document.getElementById;
        document.getElementById = function (id) {
            const found = getElementById.call(this, id);
            if (found === block && !block.hidden) {
                saveProgress("labyrinthLightningClue");
                console.info(clue);
            }
            return found;
        };
    }

    drawBlock();
    if (!isPreview) window.addEventListener("storage", drawBlock);
}
