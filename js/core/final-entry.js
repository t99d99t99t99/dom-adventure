import { areFirewallsSolved, finalPreviewHash, finalStagePath, hasProgress, saveProgress } from "../db.js";
import { drawRestoreBoard } from "../final/restore-board.js";
import { drawFinalWires } from "./final-wires.js";

const destination = new URL(`../../${finalStagePath}`, import.meta.url);

export function installFinalEntry(scene, layout) {
    const page = scene.closest("main");
    const entry = page.querySelector("#snake-restore");
    const overlay = document.querySelector(".core-final-transition");
    const preview = overlay.querySelector(".core-final-preview");
    const fade = overlay.querySelector(".core-final-fade");
    const wires = drawFinalWires(scene, layout);
    const orb = scene.querySelector(".core-orb");
    const pillarLayer = scene.querySelector(".pillar-layer");
    const head = drawRestoreBoard(preview.querySelector(".restore-board"));
    let transitioning = false;

    entry.href = destination.href;

    function updateEntry() {
        const solved = areFirewallsSolved();
        entry.hidden = !solved || transitioning;
        if (solved && !hasProgress("finalEntryRevealed")) void enterFinal();
    }

    async function enterFinal(previewOnly = false) {
        if (transitioning) return;
        transitioning = true;
        entry.hidden = true;
        if (!previewOnly) saveProgress("finalEntryRevealed");

        const controls = document.querySelector(".page-controls");
        controls?.querySelector("dialog[open]")?.close();
        if (controls) controls.inert = true;
        page.inert = true;

        const animations = [];
        const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
        const play = (element, frames, duration, delay = 0, easing = "ease-in-out") => {
            const animation = element.animate(frames, { duration, delay, fill: "both", easing });
            animations.push(animation);
            return animation.finished;
        };
        if (!reduceMotion && pillarLayer.firstElementChild) {
            pillarLayer.querySelectorAll(".pillar-body").forEach((pillar, index) => {
                play(pillar, [{ scale: "1" }, { scale: "1 .06" }], 520, index % 3 * 65);
            });
            play(pillarLayer, [{ opacity: 1 }, { opacity: 0 }], 650);
            await Promise.allSettled(animations.map(animation => animation.finished));
        }
        // 기둥 퍼즐의 삭제 감시와 저장을 건드리지 않고 연출에서만 숨깁니다.
        pillarLayer.hidden = true;

        if (!reduceMotion) {
            await Promise.allSettled(wires.map(wire =>
                play(wire, [{ strokeDashoffset: "1" }, { strokeDashoffset: "0" }], 2800, 0, "linear")));
            overlay.hidden = false;
            play(orb, [
                { filter: "brightness(1)" },
                { filter: "brightness(2.4)", scale: "1.08" },
                { filter: "brightness(1)", scale: "1" },
            ], 1050);
            play(preview, [{ opacity: 0, scale: ".55" }, { opacity: 1, scale: "1" }], 700, 850);
            play(head, [{ translate: "0 calc(100% + 4px)" }, { translate: "0 0" }], 180, 1510);
            play(fade, [{ opacity: 0 }, { opacity: 1 }], 540, 2700);
            await Promise.allSettled(animations.map(animation => animation.finished));
        }

        if (previewOnly || areFirewallsSolved()) {
            location.replace(previewOnly ? destination.href + finalPreviewHash : destination.href);
            return;
        }

        // 연출 도중 다른 탭에서 진행 데이터를 초기화했으면 근원에 남깁니다.
        for (const animation of animations) animation.cancel();
        pillarLayer.hidden = false;
        overlay.hidden = true;
        page.inert = false;
        if (controls) controls.inert = false;
        transitioning = false;
        updateEntry();
    }

    // 테스트 이동은 실제 방화벽 상태나 전환 기록을 저장하지 않습니다.
    Object.defineProperty(window, "_0x6e43b91a", { value: () => enterFinal(true) });
    window.addEventListener("pageshow", updateEntry);
    window.addEventListener("storage", updateEntry);
    window.addEventListener("firewall-progress-changed", updateEntry);
    updateEntry();
}
