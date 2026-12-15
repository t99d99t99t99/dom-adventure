import { createApertureGoal, playApertureVortex } from "../aperture/aperture-goal.js";
import { markFirewallSolved } from "../core/firewall-progress.js";
import { getFirewallState, hasProgress, loadLabyrinthSwitchboard, saveLabyrinthSwitchboard } from "../db.js";
import { setDomGuardRules, setGameId } from "../shared/dom-guard.js";
import { inspectClue } from "../shared/firewall-stage.js";

const switches = {
    circle: ["○", "원"],
    hexagon: ["⬡", "육각형"],
    triangle: ["△", "삼각형"],
    square: ["□", "사각형"],
};
const requiredSwitches = ["hexagon", "triangle"];
export const archiveMark = "✦";

function eastDoorUnlocked() {
    return loadLabyrinthSwitchboard().unlocked && hasProgress("labyrinthLightning");
}

export function announceEastLock() {
    console.info(eastDoorUnlocked()
        ? "동쪽 갈림길의 문이 열렸습니다."
        : "동쪽 갈림길 문의 잠금장치 한 개가 풀렸습니다.");
}

export function eastHub(section, isPreview) {
    section.innerHTML = `
        <div class="lab-exit">
            <div id="east-door" class="lab-exit-door aperture-lock-lights" role="img" aria-label="잠긴 문">
                <i aria-hidden="true"></i><i aria-hidden="true"></i>
            </div>
            <button type="button" class="lab-goal-button" aria-label="미궁 목표물" hidden></button>
        </div>`;
    const door = section.querySelector("#east-door");
    const goal = section.querySelector(".lab-goal-button");
    const { element: vortex } = createApertureGoal(goal, 50, 50);
    vortex.classList.add("labyrinth-goal");

    function drawDoor() {
        const galleryReady = loadLabyrinthSwitchboard().unlocked;
        const relayReady = hasProgress("labyrinthLightning");
        const unlocked = galleryReady && relayReady;
        door.children[0].classList.toggle("is-lit", galleryReady);
        door.children[1].classList.toggle("is-lit", relayReady);
        door.setAttribute("aria-label", `잠긴 문. 전송 갈림길 ${galleryReady ? "해결" : "미해결"}. 중계실 ${relayReady ? "해결" : "미해결"}.`);
        door.hidden = unlocked;
        goal.hidden = !unlocked;
    }

    inspectClue(door, () => "왼쪽 표시등은 전송 갈림길의 스위치 조합, 오른쪽 표시등은 미궁의 번개 블록에 연결됩니다.");
    goal.addEventListener("click", async () => {
        if (isPreview || !eastDoorUnlocked() || getFirewallState(2) === "solved") return;
        markFirewallSolved(2);
        goal.disabled = true;
        document.body.classList.add("is-labyrinth-finishing");
        const elements = document.querySelectorAll(
            ".stage-header, .labyrinth-sign, .labyrinth-room-trail, .stage-backdrop, .page-controls"
        );
        try {
            await playApertureVortex(vortex, elements);
        } finally {
            window.location.replace("/abyss/Y29yZQ/index.html");
        }
    });
    drawDoor();
    if (!isPreview) window.addEventListener("storage", drawDoor);

    return () => eastDoorUnlocked()
        ? "열린 문 안의 목표물을 클릭해 보세요."
        : "잠긴 문을 조사해 표시등 두 개가 어디에 연결되어 있는지 알아보세요.";
}

export function switchRoom(section, ids, isPreview) {
    section.innerHTML = `<div class="lab-switches">${ids.map(id => {
        const [symbol, name] = switches[id];
        return `<div class="lab-switch">
            <span role="img" aria-label="${name} 표식">${symbol}</span><code></code>
        </div>`;
    }).join("")}</div>`;
    const levers = [...section.querySelectorAll(".lab-switch")];

    function drawSwitches() {
        const { active } = loadLabyrinthSwitchboard();
        for (const [index, lever] of levers.entries()) {
            const id = ids[index];
            const on = active.includes(id);
            lever.classList.toggle("is-on", on);
            setGameId(lever, `switch-${id}-${on ? "on" : "off"}`);
            lever.querySelector("code").textContent = lever.id;
        }
    }

    function changeSwitch(id, on) {
        if (getFirewallState(2) === "solved") return;
        const { active, unlocked } = loadLabyrinthSwitchboard();
        if (active.includes(id) === on) return;
        const next = on ? [...active, id] : active.filter(current => current !== id);
        const evicted = next.length > 2 ? next.shift() : null;
        const opened = unlocked || requiredSwitches.every(required => next.includes(required));
        saveLabyrinthSwitchboard({ active: next, unlocked: opened });
        drawSwitches();
        if (evicted) console.info(`전력 과부하로 인해 ${switches[evicted][1]} 스위치(switch-${evicted}-off)가 꺼졌습니다.`);
        if (opened && !unlocked) announceEastLock();
    }

    for (const [index, lever] of levers.entries()) {
        const id = ids[index];
        inspectClue(lever, () => `${switches[id][1]} 스위치입니다. ID 끝의 off와 on으로 상태를 바꿀 수 있습니다.`);
        setDomGuardRules(lever, {
            onIdChange(nextId) {
                if (isPreview || getFirewallState(2) === "solved" ||
                    (nextId !== `switch-${id}-on` && nextId !== `switch-${id}-off`)) return false;
                const on = nextId.endsWith("-on");
                const savedOn = loadLabyrinthSwitchboard().active.includes(id);
                setGameId(lever, `switch-${id}-${savedOn ? "on" : "off"}`);
                if (navigator.locks) {
                    // 다른 방에서도 동시에 바꿀 수 있으므로 순서를 저장할 때 한 번에 한 요청씩 처리합니다.
                    void navigator.locks.request("labyrinth-switchboard", () => changeSwitch(id, on));
                } else {
                    queueMicrotask(() => changeSwitch(id, on));
                }
                return true;
            }
        });
    }
    drawSwitches();
    if (!isPreview) window.addEventListener("storage", drawSwitches);

    return () => loadLabyrinthSwitchboard().unlocked
        ? "스위치 조합을 맞췄어요. 동쪽 갈림길 문의 왼쪽 표시등이 켜졌어요."
        : "스위치를 조사해 보세요. 두 개가 켜진 상태에서 하나를 더 켜면 가장 오래 켜져 있던 스위치가 꺼져요.";
}

export function galleryArchive(section, isPreview) {
    section.innerHTML = `
        <div class="lab-record">
            <figure id="gallery-record" class="lab-record-panel lab-gallery-record" aria-label="제2기록실의 그림">
                <span class="lab-archive-mark" aria-hidden="true">${archiveMark}</span>
            </figure>
        </div>`;
    const picture = section.querySelector("#gallery-record");
    function drawPicture() {
        const lit = hasProgress("labyrinthLight");
        picture.classList.toggle("is-dark", !lit);
        let marks = picture.querySelector(".lab-gallery-marks");
        if (lit && !marks) {
            marks = document.createElement("div");
            marks.className = "lab-gallery-marks";
            for (const id of requiredSwitches) {
                const [symbol, name] = switches[id];
                const mark = document.createElement("span");
                mark.setAttribute("role", "img");
                mark.setAttribute("aria-label", `${name} 표식`);
                mark.textContent = symbol;
                marks.append(mark);
            }
            picture.append(marks);
        }
        if (marks) marks.hidden = !lit;
    }

    inspectClue(picture, () => hasProgress("labyrinthLight")
        ? "동쪽 갈림길 문의 왼쪽 표시등을 켜는 조합이 그려져 있습니다."
        : "그림이 어두워 표식을 읽을 수 없습니다. 테두리에 별 표식이 있습니다.");
    drawPicture();
    if (!isPreview) window.addEventListener("storage", drawPicture);

    return () => hasProgress("labyrinthLight")
        ? "그림 속 표식과 같은 스위치 두 개를 찾아보세요."
        : "그림 테두리의 별 표식과 관련된 조명이 다른 방에 있나요?";
}
