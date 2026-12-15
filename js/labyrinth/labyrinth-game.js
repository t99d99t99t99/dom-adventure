import "../abyss-background.js";
import { getFirewallState, getLastPage, hasProgress, labyrinthGamePath, saveLabyrinthCharge, saveProgress } from "../db.js";
import { setDomGuardRules, setGameId } from "../shared/dom-guard.js";
import { enterFirewallStage, inspectClue, installLightSource } from "../shared/firewall-stage.js";
import { setFirewallGameHint } from "../shared/help-hints.js";
import { archiveMark, eastHub, galleryArchive, switchRoom } from "./labyrinth-gallery.js";
import { addLightningBlock, pulseLightningBlock, relayRoomPath, showReceiverIgnition, visitLightningRoom } from "./labyrinth-lightning.js";
import { roomPreviewReady, travelFromRoom } from "./labyrinth-travel.js";

const rooms = {
    "": ["미궁 입구"],
    "north/": ["북쪽 갈림길", "north"],
    "north/archive/": ["기록실", "north"],
    "north/west/": ["서쪽 신호실", "west"],
    "north/east/": ["북동쪽 방", "east"],
    "west/": ["서쪽 방", "west"],
    "east/": ["동쪽 갈림길", "east"],
    "east/gallery/": ["전송 갈림길", "north"],
    "east/gallery/west/": ["서쪽 스위치실", "west"],
    "east/gallery/east/": ["동쪽 스위치실", "east"],
    "east/gallery/archive/": ["제2기록실", "north"],
    "east/relay/": ["중계실", "east"],
    "east/relay/upper/": ["위쪽 단말", "north"],
    "east/relay/lower/": ["아래쪽 단말", "south"],
};
const reverseDirection = { north: "south", south: "north", east: "west", west: "east" };
const directionArrow = { north: "↑", south: "↓", east: "→", west: "←" };
const signalLightTag = "light-source-cyan";
const relayOutput = "⋮";

const path = location.pathname.slice(1).replace(/index\.html$/, "");
const room = path.slice(labyrinthGamePath.length);
const children = Object.keys(rooms).filter(route => route && parentRoom(route) === room);
const returnDirection = room ? reverseDirection[rooms[room]?.[1]] : "south";
const page = document.querySelector(".labyrinth-room");
const params = new URLSearchParams(location.search);
const isPreview = window.parent !== window && params.has("labyrinth-preview");
const returnKey = "labyrinth-travel-return";

if (path.startsWith(labyrinthGamePath) && /^east\/(?:upper|lower)\//.test(room)) {
    if (!isPreview) saveLabyrinthCharge(null);
    location.replace(`/${labyrinthGamePath}east/gallery/`);
} else if (!path.startsWith(labyrinthGamePath) || !Object.hasOwn(rooms, room)) {
    if (!isPreview) saveLabyrinthCharge(null);
    location.replace("/404.html?firewall=2");
} else if (isPreview) {
    document.body.classList.add("labyrinth-room-preview");
    startRoom();
    drawRoomTrail();
    window.parent.postMessage(roomPreviewReady, location.origin);
} else {
    const previousPath = sessionStorage.getItem(returnKey) ?? getLastPage();
    sessionStorage.removeItem(returnKey);
    // 캐시에서 돌아올 때 rememberPage()가 값을 덮기 전에 출발한 방을 보관합니다.
    window.addEventListener("pageshow", event => {
        if (event.persisted) {
            const lastPage = getLastPage();
            if (lastPage && lastPage !== path) sessionStorage.setItem(returnKey, lastPage);
        }
    });
    if (enterFirewallStage(2, path)) {
        const previousRoom = previousPath?.startsWith(labyrinthGamePath)
            ? previousPath.slice(labyrinthGamePath.length) : null;
        const entersRelay = room === relayRoomPath && previousPath !== path;
        const lightning = entersRelay ? null : visitLightningRoom(room, previousRoom);
        if (lightning?.effect) document.body.dataset.lightning = lightning.receiverIgnited ? "igniting" : lightning.effect;
        function onArrival() {
            if (entersRelay && visitLightningRoom(room, previousRoom).effect === "active") {
                document.body.dataset.lightning = "active";
                pulseLightningBlock(page);
            } else if (lightning?.receiverIgnited) {
                showReceiverIgnition(page, lightning.effect);
            }
        }
        startRoom();
        const trail = drawRoomTrail();
        const fromCore = room === "" && previousPath === "abyss/Y29yZQ/";
        const direction = fromCore ? "north" : travelDirection(previousRoom, room);
        if (direction) {
            travelFromRoom({ page, trail, previousPath, direction, reverse: reverseDirection[direction], fromCore, onArrival });
        } else {
            onArrival();
        }
    }
}

function drawRoomTrail() {
    const trail = document.createElement("div");
    trail.className = "labyrinth-room-trail";
    trail.setAttribute("aria-hidden", "true");
    for (const direction of new Set([returnDirection, ...children.map(route => rooms[route][1])])) {
        const branch = document.createElement("span");
        branch.className = "labyrinth-trail-branch";
        branch.dataset.direction = direction;
        trail.append(branch);
    }
    document.body.prepend(trail);
    return trail;
}

function parentRoom(route) {
    return route.replace(/[^/]+\/$/, "");
}

function roomName(route) {
    return route.replace(/\/$/, "").split("/").at(-1);
}

function travelDirection(from, to) {
    if (!Object.hasOwn(rooms, from) || from === to) return;
    if (parentRoom(to) === from) return rooms[to][1];
    if (parentRoom(from) === to) return reverseDirection[rooms[from][1]];
}

function startRoom() {
    const [name] = rooms[room];
    page.querySelector("h1").textContent = name;
    const signs = page.querySelector(".labyrinth-map");
    const outlets = children.map(route => ({
        label: `${roomName(route)}/`,
        direction: rooms[route][1],
    }));
    const arrivalArrow = directionArrow[reverseDirection[returnDirection]];
    const arrivalSign = room ? `
        <div class="labyrinth-sign is-incoming" data-direction="${returnDirection}"
            role="img" aria-label="상위 경로에서 이 방으로 향하는 방향 ${arrivalArrow}">${arrivalArrow}</div>` : "";
    signs.innerHTML = arrivalSign + outlets.map(({ label, direction }) => `
        <div class="labyrinth-sign" data-direction="${direction}">
            <code><span class="sign-arrow">${directionArrow[direction]}</span> ${label}</code>
        </div>`).join("");
    if (room) page.querySelector(".labyrinth-address").textContent = room;
    const content = page.querySelector(".room-puzzle");
    const setup = {
        "north/archive/": () => archive(content),
        "north/west/": () => signalRoom(content),
        "north/east/": () => receiverRoom(content),
        "west/": () => receiverRoom(content),
        "east/": () => eastHub(content, isPreview),
        "east/gallery/west/": () => switchRoom(content, ["circle", "hexagon"], isPreview),
        "east/gallery/east/": () => switchRoom(content, ["triangle", "square"], isPreview),
        "east/gallery/archive/": () => galleryArchive(content, isPreview),
        [relayRoomPath]: () => relayRoom(content),
        "east/relay/upper/": () => terminal(content, false),
        "east/relay/lower/": () => terminal(content, true),
    }[room];
    const getHint = setup?.() ?? (() => children.length
        ? "방 밖의 표지에서 나가는 길의 이름을 확인해 보세요. 그 이름을 이 페이지의 주소 끝에 덧붙이면 해당 방으로 갈 수 있어요."
        : "주소 끝의 방 이름을 지우면 그 방의 입구가 있는 상위 경로로 돌아갈 수 있어요.");
    if (!isPreview) setFirewallGameHint(() => getFirewallState(2) === "solved"
        ? "잠시 후 심연의 근원으로 돌아가요." : getHint());
    page.hidden = false;
}

function archive(section) {
    section.innerHTML = `
        <div class="lab-record">
            <div id="route-record" class="lab-record-panel" hidden><code>route-record</code></div>
            <div id="route-cover" class="lab-cover"><code>route-cover</code></div>
        </div>`;
    const cover = section.querySelector("#route-cover");
    const record = section.querySelector("#route-record");
    const showRecord = () => { record.hidden = false; };
    inspectClue(cover, () => "무언가를 가리고 있는 가림판입니다.");
    inspectClue(record, () => {
        if (record.hidden || !hasProgress("labyrinthArchive")) return "가림판에 가려 기록을 읽을 수 없습니다.";
        if (!isPreview) saveProgress("labyrinthArchiveRead");
        return `서쪽 신호실의 점등에 필요한 광원은 "${signalLightTag}"입니다.`;
    });
    allowCoverRemoval(cover, "labyrinthArchive", showRecord);
    return () => {
        if (!hasProgress("labyrinthArchive")) {
            return "기록을 가리고 있는 요소의 ID를 확인해 보세요. 심연에서 길을 막던 요소를 어떻게 치웠나요?";
        }
        if (!hasProgress("labyrinthArchiveRead")) return "가림판 아래에서 드러난 기록을 콘솔로 조사해 보세요.";
        return "기록에 나온 광원 태그를 기억해 두세요. 신호실에서 어떤 명령어로 광원을 만들 수 있을까요?";
    };
}

function allowCoverRemoval(cover, flag, reveal) {
    setDomGuardRules(cover, {
        onRemove() {
            if (hasProgress(flag)) return true;
            if (isPreview) return false;
            saveProgress(flag);
            reveal();
            return true;
        }
    });
    if (hasProgress(flag)) {
        cover.remove();
        reveal();
    }
}

function signalRoom(section) {
    section.innerHTML = `
        <div class="lab-signal" data-dark>
            <div id="signal-lamp" class="lab-lamp" role="img" aria-label="꺼진 신호실 조명"></div>
            <code class="lab-lamp-id">signal-lamp</code>
            <span class="lab-archive-mark is-lit" role="img" aria-label="점등된 별 표식" hidden>${archiveMark}</span>
        </div>`;
    const lamp = section.querySelector("#signal-lamp");
    const scene = section.querySelector(".lab-signal");
    inspectClue(lamp, () => hasProgress("labyrinthLight")
        ? "별 표식에 청록색 불이 들어왔습니다."
        : "점등하려면 수신 기록에 지정된 광원이 필요합니다.");
    function drawLight(light) {
        scene.removeAttribute("data-dark");
        scene.querySelector(".lab-archive-mark").hidden = false;
        if (light) scene.append(light);
        lamp.setAttribute("aria-label", "청록색으로 켜진 신호실 조명");
    }
    installLightSource(light => {
        if (isPreview || hasProgress("labyrinthLight")) return;
        saveProgress("labyrinthLight");
        drawLight(light);
    }, signalLightTag);
    installLightSource(() => {
        if (isPreview || hasProgress("labyrinthLight")) return;
        console.info(`광원 태그가 "${signalLightTag}"으로 바뀌었습니다.`);
        document.createElement(signalLightTag);
    }, "light-source-violet");
    installLightSource(() => {
        if (!isPreview && !hasProgress("labyrinthLight")) console.info("이 광원은 신호실 조명의 규격과 맞지 않습니다.");
    });
    if (hasProgress("labyrinthLight")) drawLight(document.createElement(signalLightTag));
    return () => {
        if (hasProgress("labyrinthLight")) return "불이 들어온 별 표식과 같은 것이 다른 방에도 있는지 살펴보세요.";
        if (!hasProgress("labyrinthArchiveRead")) return "꺼진 표시등을 조사해 보세요. 이 조명에 관한 기록이 미궁 어딘가에 남아 있어요.";
        return "수신 기록에서 확인한 광원 태그를 써 보세요. 심연에서 광원을 만들 때 어떤 명령어를 썼나요?";
    };
}

function receiverRoom(section) {
    addLightningBlock(section, room, isPreview);
    return () => {
        if (hasProgress("labyrinthLightning")) return "모든 번개 블록에 불이 들어왔어요.";
        if (!hasProgress("labyrinthLightningClue")) return "같은 번개 표식이 다른 방에도 있는지 살펴보세요.";
        return "번개 상태에서 다른 번개 블록이 있는 방으로 바로 이동해 보세요.";
    };
}

function relayRoom(section) {
    section.innerHTML = `
        <div class="lab-record">
            <div id="relay-record" class="lab-record-panel" hidden><code>relay-record</code><p hidden aria-label="포트 표식 ${relayOutput}">${relayOutput}</p></div>
            <div id="relay-cover" class="lab-cover"><code>relay-cover</code></div>
        </div>`;
    const cover = section.querySelector("#relay-cover");
    const record = section.querySelector("#relay-record");
    const output = record.querySelector("p");
    output.hidden = !hasProgress("labyrinthRelayRead");
    inspectClue(cover, () => "중계실의 포트 기록을 가리고 있는 가림판입니다.");
    inspectClue(record, () => {
        if (record.hidden || !hasProgress("labyrinthRelayCover")) return "가림판에 가려 기록을 읽을 수 없습니다.";
        if (!isPreview) {
            saveProgress("labyrinthRelayRead");
            output.hidden = false;
        }
        return `중계실에서 사용할 포트는 "${relayOutput}"입니다.`;
    });
    allowCoverRemoval(cover, "labyrinthRelayCover", () => { record.hidden = false; });
    addLightningBlock(section, relayRoomPath, isPreview);
    return () => {
        if (hasProgress("labyrinthTerminal")) {
            return hasProgress("labyrinthLightning")
                ? "모든 번개 블록에 불이 들어왔어요. 동쪽 갈림길의 문을 확인해 보세요."
                : "다른 번개 블록이 있는 페이지의 주소를 기억하세요. 이 페이지로 돌아와 번개를 얻은 뒤, 다른 번개 블록이 있는 곳으로 단숨에 이동하세요.";
        }
        if (!hasProgress("labyrinthRelayCover")) return "포트 기록을 가린 요소를 살펴보세요.";
        if (!hasProgress("labyrinthRelayRead")) return "드러난 기록을 콘솔로 조사해 보세요.";
        return "기록의 포트 표식을 각 단말과 비교해 보세요.";
    };
}

function terminal(section, correct) {
    const port = correct ? relayOutput : "≋";
    section.innerHTML = `
        <div id="relay-off" class="lab-switch lab-terminal">
            <span role="img" aria-label="포트 표식 ${port}">${port}</span><code>relay-off</code>
        </div>`;
    const relay = section.querySelector("#relay-off");
    const isOn = () => correct && hasProgress("labyrinthTerminal");
    function drawTerminal() {
        const on = isOn();
        setGameId(relay, on ? "relay-on" : "relay-off");
        relay.classList.toggle("is-on", on);
        relay.querySelector("code").textContent = relay.id;
    }

    inspectClue(relay, () => isOn()
        ? "이 포트를 켜자 중계실에서 번개가 일어났습니다."
        : "기록의 포트 표식과 일치하는 단말의 ID를 relay-on으로 바꾸면 단말이 켜집니다.");
    setDomGuardRules(relay, {
        onIdChange(id) {
            if (isPreview || !correct || id !== "relay-on" || getFirewallState(2) === "solved") return false;
            saveProgress("labyrinthTerminal");
            drawTerminal();
            console.info("중계실에서 번쩍하며 찌릿하는 소리가 났습니다.");
            return true;
        }
    });
    drawTerminal();
    if (!isPreview) window.addEventListener("storage", drawTerminal);
    return () => isOn()
        ? "중계실로 돌아가 달라진 곳을 확인해 보세요."
        : "이 단말의 표식과 중계실 기록의 포트 표식을 비교해 보세요.";
}
