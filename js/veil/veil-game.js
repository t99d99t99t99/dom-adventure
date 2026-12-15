import "../abyss-background.js";
import { createApertureGoal, playApertureVortex } from "../aperture/aperture-goal.js";
import {
    getFirewallState, hasProgress, isVeilPosition, loadVeilFragmentPosition, loadVeilFramePosition,
    saveProgress, saveVeilFragmentPosition, saveVeilFramePosition,
    veilCoreContact, veilFragmentStarts, veilFrameStarts, veilGamePath,
} from "../db.js";
import { markFirewallSolved } from "../core/firewall-progress.js";
import { setDomGuardRules, setGameId } from "../shared/dom-guard.js";
import { enterFirewallStage, inspectClue, installLightSource } from "../shared/firewall-stage.js";
import { setFirewallGameHint } from "../shared/help-hints.js";

const stage = document.querySelector(".veil-stage");
const lampLightTag = "light-source-lime";
const frameSpan = { columns: 8, rows: 7 };

if (enterFirewallStage(3, veilGamePath)) {
    const response = await fetch(new URL("../../assets/core-routes.json", import.meta.url));
    if (!response.ok) throw new Error("근원의 격자 간격을 불러오지 못했습니다.");
    const { cellSize } = await response.json();
    startVeil(cellSize);
}

function startVeil(cellSize) {
    const scene = stage.querySelector(".veil-scene");
    scene.style.setProperty("--frame-step", `${cellSize}px`);
    scene.style.setProperty("--frame-columns", frameSpan.columns);
    scene.style.setProperty("--frame-rows", frameSpan.rows);
    scene.style.setProperty("--contact-x", `${veilCoreContact[0] * cellSize}px`);
    scene.style.setProperty("--contact-y", `${veilCoreContact[1] * cellSize}px`);
    scene.style.setProperty("--circle-x", `${veilFrameStarts.left[0] * cellSize}px`);
    scene.style.setProperty("--circle-y", `${veilFrameStarts.left[1] * cellSize}px`);
    scene.style.setProperty("--lamp-x", `${veilFrameStarts.lamp[0] * cellSize}px`);
    scene.style.setProperty("--lamp-y", `${veilFrameStarts.lamp[1] * cellSize}px`);
    scene.style.setProperty("--right-x", `${veilFragmentStarts.right[0] * cellSize}px`);
    scene.style.setProperty("--right-y", `${veilFragmentStarts.right[1] * cellSize}px`);
    scene.style.setProperty("--final-y", `${veilFragmentStarts.final[1] * cellSize}px`);
    scene.style.setProperty("--cross-start-x", `${veilFrameStarts.core[0] * cellSize}px`);
    scene.style.setProperty("--cross-start-y", `${veilFrameStarts.core[1] * cellSize}px`);
    const record = scene.querySelector("#repair-record");
    const pattern = record.querySelector(".record-pattern");
    const sheet = record.querySelector(".record-sheet");
    const otherHalf = sheet.cloneNode(true);
    otherHalf.classList.add("record-sheet-right");
    otherHalf.setAttribute("aria-hidden", "true");
    record.append(otherHalf);
    const lamp = scene.querySelector("#veil-lamp");
    const lampClue = scene.querySelector("#socket");
    const getElementById = document.getElementById;
    document.getElementById = function (id) {
        const found = getElementById.call(this, id);
        if (found === lampClue && !lampClue.hidden) {
            console.info(`표시등 소켓에 "${lampLightTag}"이라는 글귀가 새겨져 있습니다.`);
        }
        return found;
    };
    const contacts = [...scene.querySelectorAll(".veil-contact")];
    const fragments = {
        left: { element: scene.querySelector(".shard-left"), flag: "veilLeftCover" },
        right: { element: scene.querySelector(".shard-right"), flag: "veilRightCover" },
        final: { element: scene.querySelector(".shard-final"), flag: "veilFinalCover" },
    };
    const frames = {
        left: { frame: scene.querySelector(".left-frame"), prefix: "circle-frame", description: "파편 위에 얹힌 고정틀입니다." },
        core: { frame: scene.querySelector(".core-frame"), prefix: "cross-frame", description: "끊긴 선 사이를 잇는 고정틀입니다." },
        lamp: { frame: scene.querySelector(".lamp-frame"), prefix: "triangle-frame", description: "세모 표식이 새겨진 고정틀입니다." },
        final: { frame: scene.querySelector(".final-frame"), prefix: "diamond-frame", description: "마름모 표식이 새겨진 고정틀입니다." },
    };
    const goal = scene.querySelector(".veil-goal");
    const { element: vortex } = createApertureGoal(goal, 50, 50);
    let renderQueued = false;
    let frameMoving = false;
    const covers = [
        ["record-cover", "veilRecordCover", () => true, "기록판 위에 걸린 장막입니다."],
        ["left-cover", "veilLeftCover", leftCoverExposed, "파편에 덮인 얇은 막입니다."],
        ["right-cover", "veilRightCover", () => hasProgress("veilLight"), "빛을 받은 선 위에 내려앉은 막입니다."],
        ["core-cover", "veilCoreCover", () => true, "두 접점 위에 붙은 장막입니다."],
        ["final-cover", "veilFinalCover", circuitReady, "두 선에서 빛이 모여 떠오른 막입니다."],
    ].map(([id, flag, exposed, description]) => {
        const cover = scene.querySelector(`#${id}`);
        setDomGuardRules(cover, {
            onRemove() {
                if (hasProgress(flag)) return true;
                if (!exposed() || getFirewallState(3) === "solved") return false;
                saveProgress(flag);
                queueRender();
                return true;
            },
        });
        inspectClue(cover, () => exposed() ? description : "아직 막에 손이 닿지 않습니다.");
        return [cover, flag, exposed];
    });

    inspectClue(record, () => {
        if (allFragmentsRevealed()) return "찢어진 기록판 아래에 네 가지 표식이 남아 있습니다.";
        if (!hasProgress("veilRecordCover")) return "장막에 가린 부분이 있어 읽을 수 없습니다.";
        saveProgress("veilRecordRead");
        return "십자 틀을 두 선이 끊긴 틈 위로 옮기면 두 접점이 연결됩니다.";
    });
    inspectClue(lamp, () => hasProgress("veilLight") ? "유리 아래쪽으로 빛이 흐릅니다." : "표시등의 유리 안쪽이 어둡습니다.");

    for (const [name, { frame, prefix, description }] of Object.entries(frames)) {
        inspectClue(frame, () => description);
        registerMovement(frame, prefix, position => {
            if (name === "core" && !hasProgress("veilLampClue") &&
                (!isAtStart(name, position) || !isAtStart(name))) saveProgress("veilLampClue");
            saveVeilFramePosition(name, position);
            frameMoving ||= name === "core";
        });
    }
    for (const [name, { element, flag }] of Object.entries(fragments)) {
        registerMovement(element, `${name}-fragment`, position => saveVeilFragmentPosition(name, position),
            () => hasProgress(flag) && hasProgress("veilFragmentsUnlocked"));
    }

    installLightSource(light => {
        if (hasProgress("veilLight") || getFirewallState(3) === "solved") return;
        saveProgress("veilLight");
        scene.prepend(light);
        queueRender();
    }, lampLightTag);

    goal.addEventListener("click", finishVeil);
    stage.hidden = false;
    render({ animateConnection: false });
    setFirewallGameHint(hint);
    window.addEventListener("resize", () => {
        if (allFragmentsRevealed() && !hasProgress("veilFragmentsUnlocked")) queueRender();
    });
    window.addEventListener("storage", () => {
        if (getFirewallState(3) === "solved") location.replace("/abyss/Y29yZQ/index.html");
        else queueRender();
    });

    function registerMovement(element, prefix, savePosition, canMove = () => true) {
        const positionId = new RegExp(`^${prefix}_(-?\\d+)_(-?\\d+)$`);
        setDomGuardRules(element, {
            onIdChange(id) {
                const match = id.match(positionId);
                if (!match || !canMove() || getFirewallState(3) === "solved") return false;
                const position = match.slice(1).map(Number);
                if (!isVeilPosition(position) || !fitsOnScreen(element, position)) return false;

                savePosition(position);
                setGameId(element, `${prefix}_${position[0]}_${position[1]}`);
                queueRender();
                return true;
            },
        });
    }

    function fitsOnScreen(element, [x, y]) {
        const { width, height } = scene.getBoundingClientRect();
        const style = getComputedStyle(element);
        return Math.abs(x * cellSize) + parseFloat(style.width) / 2 <= width / 2 &&
            Math.abs(y * cellSize) + parseFloat(style.height) / 2 <= height / 2;
    }

    function queueRender() {
        if (renderQueued) return;
        renderQueued = true;
        // 한 번에 여러 ID를 바꿨을 때 감시기가 각 변경을 처리한 뒤 그립니다.
        queueMicrotask(() => {
            renderQueued = false;
            if (getFirewallState(3) !== "solved") render();
            frameMoving = false;
        });
    }

    function leftCoverExposed() {
        return !isAtStart("left");
    }

    function isAtStart(frame, [x, y] = loadVeilFramePosition(frame)) {
        const [startX, startY] = veilFrameStarts[frame];
        return x === startX && y === startY;
    }

    function circuitReady() {
        return hasProgress("veilLight") && hasProgress("veilLeftCover") &&
            hasProgress("veilRightCover") && pinsBridged();
    }

    function pinsBridged() {
        if (!hasProgress("veilCoreCover")) return false;

        const [x, y] = loadVeilFramePosition("core");
        const area = scene.getBoundingClientRect();
        const { width, height } = frames.core.frame.getBoundingClientRect();
        const centerX = area.left + area.width / 2 + x * cellSize;
        const centerY = area.top + area.height / 2 + y * cellSize;
        return contacts.every(contact => {
            const pin = contact.getBoundingClientRect();
            return pin.left >= centerX - width / 2 && pin.right <= centerX + width / 2 &&
                pin.top >= centerY - height / 2 && pin.bottom <= centerY + height / 2;
        });
    }

    function allFragmentsRevealed() {
        return Object.values(fragments).every(({ flag }) => hasProgress(flag));
    }

    function framesFitPattern() {
        const [x, y] = loadVeilFramePosition("final");
        const positions = {
            final: [x, y],
            left: [x + frameSpan.columns, y],
            core: [x, y + frameSpan.rows],
            lamp: [x + frameSpan.columns, y + frameSpan.rows],
        };
        return Object.entries(positions).every(([name, position]) => {
            const [frameX, frameY] = loadVeilFramePosition(name);
            return frameX === position[0] && frameY === position[1] && fitsOnScreen(frames[name].frame, position);
        });
    }

    function assembledPosition() {
        if (!allFragmentsRevealed() || !hasProgress("veilFragmentsUnlocked")) return null;
        const [x, y] = loadVeilFragmentPosition("left");
        const [rightX, rightY] = loadVeilFragmentPosition("right");
        const [finalX, finalY] = loadVeilFragmentPosition("final");
        // CSS에서 그린 파편의 가장자리가 맞물릴 때 각 중심 사이의 간격입니다.
        if (rightX - x === 5 && rightY - y === 1 && finalX - x === 3 && finalY - y === 4) {
            return [x + 3, y + 2];
        }
        return null;
    }

    function place(element, [x, y], prefix) {
        if (prefix) setGameId(element, `${prefix}_${x}_${y}`);
        element.style.setProperty("--dx", x);
        element.style.setProperty("--dy", y);
    }

    function render({ animateConnection = true } = {}) {
        const lit = hasProgress("veilLight");
        const hasLeft = hasProgress("veilLeftCover");
        const hasRight = hasProgress("veilRightCover");
        const bridged = pinsBridged();
        const connected = bridged && lit && hasLeft && hasRight;
        const justBridged = bridged && !scene.classList.contains("is-bridged");
        const justPowered = connected && !scene.classList.contains("is-connected");
        if (animateConnection && (justBridged || justPowered)) {
            scene.style.setProperty("--connection-delay", frameMoving ? ".35s" : "0s");
            scene.classList.toggle("is-latching", !connected);
            scene.classList.toggle("is-energizing", connected);
        } else if (!bridged) {
            scene.classList.remove("is-latching", "is-energizing");
        }
        if (lit && !scene.querySelector(lampLightTag)) scene.prepend(document.createElement(lampLightTag));
        if (!lit || !animateConnection) scene.classList.remove("is-igniting");
        else if (!scene.classList.contains("is-lit")) scene.classList.add("is-igniting");
        scene.classList.toggle("is-lit", lit);
        scene.classList.toggle("has-left-fragment", hasLeft);
        scene.classList.toggle("has-right-fragment", hasRight);
        scene.classList.toggle("is-bridged", bridged);
        scene.classList.toggle("is-connected", connected);
        const revealed = allFragmentsRevealed();
        if (revealed && !hasProgress("veilRecordCover")) saveProgress("veilRecordCover");
        record.classList.toggle("is-uncovered", hasProgress("veilRecordCover"));
        if (revealed && pattern.hidden && animateConnection) record.classList.add("is-tearing");
        record.classList.toggle("is-torn", revealed);
        pattern.hidden = !revealed;
        lamp.setAttribute("aria-label", lit ? "연두색으로 켜진 표시등" : "꺼진 표시등");
        lampClue.hidden = !hasProgress("veilLampClue") && isAtStart("core");
        for (const [cover, flag, exposed] of covers) {
            if (hasProgress(flag)) {
                cover.remove();
            } else {
                if (!cover.isConnected) scene.append(cover);
                if (flag === "veilRightCover" || flag === "veilFinalCover") cover.hidden = !exposed();
            }
        }
        for (const [name, { frame, prefix }] of Object.entries(frames)) {
            place(frame, loadVeilFramePosition(name), prefix);
            frame.querySelector("code").textContent = frame.id;
        }
        if (revealed && !hasProgress("veilFragmentsUnlocked") && framesFitPattern()) {
            saveProgress("veilFragmentsUnlocked");
            if (animateConnection) scene.classList.add("is-releasing-fragments");
        }
        scene.classList.toggle("are-fragments-unlocked", hasProgress("veilFragmentsUnlocked"));
        for (const [name, { element, flag }] of Object.entries(fragments)) {
            place(element, loadVeilFragmentPosition(name), `${name}-fragment`);
            element.hidden = !hasProgress(flag);
        }
        const assembly = assembledPosition();
        goal.hidden = !assembly;
        if (assembly) place(goal, assembly);
    }

    async function finishVeil() {
        if (goal.hidden || !assembledPosition() || getFirewallState(3) === "solved") return;
        markFirewallSolved(3);
        stage.inert = true;
        document.body.classList.add("veil-finishing");
        const elements = document.querySelectorAll(".veil-scene > :not(.veil-goal), .stage-backdrop, .page-controls");
        try {
            await playApertureVortex(vortex, elements);
        } finally {
            location.replace("/abyss/Y29yZQ/index.html");
        }
    }

    function hint() {
        if (getFirewallState(3) === "solved") return "빛에 빨려들고 있어요.";
        if (assembledPosition()) return "완성된 파편 위에 나타난 목표물을 클릭해 보세요.";
        if (allFragmentsRevealed()) return hasProgress("veilFragmentsUnlocked")
            ? "파편을 검사해 보세요. 서로 맞물리는 가장자리가 보여요."
            : "찢어진 기록판에 남은 표식을 살펴보세요.";
        if (circuitReady()) return "빛이 새로 닿은 곳을 검사해 보세요.";
        if (!hasProgress("veilRecordCover")) return "기록판에서 무늬와 재질이 달라지는 경계를 가리켜 보세요.";
        if (!hasProgress("veilRecordRead")) return "드러난 기록판을 콘솔에서 조사해 보세요.";
        if (!hasProgress("veilLeftCover")) {
            return !leftCoverExposed()
                ? "왼쪽 틀 가장자리 아래에 비치는 막을 살펴보세요."
                : "틀이 비킨 자리를 다시 검사해 보세요.";
        }
        if (!hasProgress("veilLight")) {
            return lampClue.hidden
                ? "십자 틀이 비킨 자리에 무엇이 있는지 살펴보세요."
                : "십자 틀이 비킨 자리에 드러난 요소를 콘솔에서 조사해 보세요.";
        }
        if (!hasProgress("veilRightCover")) return "표시등에서 내려온 빛이 멈추는 곳을 따라가 보세요.";
        if (!hasProgress("veilCoreCover")) return "빛이 모이는 곳의 장막을 검사해 보세요.";
        return "불이 들어온 두 선 사이의 틈을 살펴보세요.";
    }
}
