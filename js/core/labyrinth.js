import { getFirewallState, hasProgress, rememberPage, saveProgress } from "../db.js";
import { setFirewallProgress } from "./firewall-progress.js";

const entrancePath = "abyss/Y29yZQ/bGFieXJpbnRo/";
const stops = {
    entrance: {
        path: entrancePath,
        checkpoint: "labyrinthEntrance",
    },
    exit: {
        path: entrancePath + "north/",
        requires: "labyrinthEntrance",
    },
};

const page = document.querySelector("[data-labyrinth-stop]");
const stop = stops[page.dataset.labyrinthStop];

function alignEntranceTrail(preview) {
    const coreTrail = preview.contentDocument?.querySelector(".core-north-trail");
    if (!coreTrail) return;

    // 복제 화면에서 나오더라도 물결의 같은 지점이 이어지도록 맞춥니다.
    const coreTrailEnd = preview.getBoundingClientRect().top + coreTrail.getBoundingClientRect().bottom;
    const boxBorder = parseFloat(window.getComputedStyle(page).borderBottomWidth);
    const entranceTrailStart = page.getBoundingClientRect().bottom - boxBorder;
    page.style.setProperty("--labyrinth-trail-offset", `${coreTrailEnd - entranceTrailStart}px`);
}

function startNorthwardMove() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const previous = document.querySelector(".labyrinth-previous");
    const preview = previous.querySelector(".labyrinth-core-preview");
    const start = () => {
        previous.addEventListener("animationend", () => previous.remove(), { once: true });
        document.body.classList.add("is-camera-ready");
    };
    if (!preview) {
        start();
        return;
    }

    function onPreviewReady(event) {
        if (event.origin !== location.origin || event.source !== preview.contentWindow ||
            event.data !== "labyrinth-core-ready") return;
        window.clearTimeout(deadline);
        window.removeEventListener("message", onPreviewReady);
        start();
        alignEntranceTrail(preview);
    }

    // 근원 장면을 불러오지 못해도 미로의 이동은 계속됩니다.
    const deadline = window.setTimeout(() => {
        window.removeEventListener("message", onPreviewReady);
        previous.remove();
        start();
    }, 2200);
    window.addEventListener("message", onPreviewReady);
    preview.src = preview.dataset.src;
}

// 입구를 먼저 지나야 북쪽 출구가 열립니다.
if (stop.requires && !hasProgress(stop.requires)) {
    window.location.replace("/423.html");
} else {
    if (stop.checkpoint) saveProgress(stop.checkpoint);
    if (page.dataset.labyrinthStop === "exit" && getFirewallState(2) === "locked") {
        setFirewallProgress(2, "open");
    }
    rememberPage(stop.path);
    page.hidden = false;
    startNorthwardMove();
}
