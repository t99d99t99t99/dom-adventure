import { confirmProgressReset } from "../shared/progress-reset.js";
import { playEndingDescent } from "./ending-descent.js";

function mountEnding(page) {
    let scene = document.querySelector(".restore-ending");
    if (!scene) {
        scene = document.createElement("section");
        scene.className = "restore-ending";
        scene.setAttribute("aria-label", "엔딩");
        scene.innerHTML = `
            <div class="restore-ending__wipe" aria-hidden="true"></div>
            <div class="restore-ending__picture" hidden>
                <canvas class="restore-ending__board" aria-hidden="true"></canvas>
                <div class="restore-ending__props" aria-hidden="true"></div>
                <h1 class="restore-ending__caption restore-ending__title" data-text="DOM Adventure" aria-label="DOM Adventure" hidden><span aria-hidden="true"></span></h1>
                <p class="restore-ending__caption restore-ending__author" data-text="제작 - 김다현" aria-label="제작 - 김다현" hidden><span aria-hidden="true"></span></p>
            </div>
            <div class="restore-ending__letterbox" aria-hidden="true"></div>
            <div class="restore-ending__blackout" aria-hidden="true"></div>
            <div class="restore-ending__final" hidden>
                <h1>The End</h1>
                <button type="button">처음부터</button>
            </div>`;
        scene.querySelector("button").addEventListener("click", confirmProgressReset);
        document.body.append(scene);
    }
    scene.hidden = false;
    scene.classList.remove("is-covered", "is-final");
    scene.querySelector(".restore-ending__picture").hidden = true;
    scene.querySelector(".restore-ending__final").hidden = true;
    scene.querySelector(".restore-ending__blackout").style.opacity = 0;
    for (const caption of scene.querySelectorAll(".restore-ending__caption")) caption.hidden = true;
    for (const animation of scene.getAnimations({ subtree: true })) animation.cancel();

    document.querySelector(".page-controls dialog[open]")?.close();
    page.inert = true;
    document.body.classList.add("is-ending-scene", "is-ending-cutscene");
    return scene;
}

function showEndCard(scene, page) {
    page.hidden = true;
    scene.classList.add("is-covered", "is-final");
    scene.querySelector(".restore-ending__picture").hidden = true;
    for (const caption of scene.querySelectorAll(".restore-ending__caption")) caption.hidden = true;
    const final = scene.querySelector(".restore-ending__final");
    final.hidden = false;
    final.querySelector("button").focus({ preventScroll: true });
    document.body.classList.remove("is-ending-cutscene");
}

export function showRestoreCredits(page) {
    showEndCard(mountEnding(page), page);
}

export function hideRestoreCredits(page) {
    const scene = document.querySelector(".restore-ending");
    if (!scene) return;
    scene.hidden = true;
    page.hidden = false;
    page.inert = false;
    document.body.classList.remove("is-ending-scene");
}

export async function playRestoreEnding(page, goal, segments) {
    const scene = mountEnding(page);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
        showEndCard(scene, page);
        return;
    }

    try {
        const bounds = goal.getBoundingClientRect();
        const x = Math.max(0, Math.min(innerWidth, bounds.left + bounds.width / 2));
        const y = Math.max(0, Math.min(innerHeight, bounds.top + bounds.height / 2));
        const clip = radius => `circle(${radius} at ${x}px ${y}px)`;
        const wipe = scene.querySelector(".restore-ending__wipe").animate(
            [{ clipPath: clip("0px") }, { clipPath: clip("150vmax") }],
            { duration: 720, fill: "forwards", easing: "cubic-bezier(.4,.03,.24,1)" },
        );
        await wipe.finished.catch(() => {});
        scene.classList.add("is-covered");
        page.hidden = true;
        wipe.cancel();
        await playEndingDescent(scene, segments.length);
    } finally {
        showEndCard(scene, page);
    }
}
