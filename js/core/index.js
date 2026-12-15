import { installCoreLens } from "./lens.js?v=veil";
import { watchCorePillars } from "./pillars.js?v=preview";
import { installApertureEntry } from "./aperture.js";
import { watchFirewallProgress } from "./firewall-progress.js?v=preview";
import { installPalimpsestEntry } from "./palimpsest.js?v=veil";
import { installFinalEntry } from "./final-entry.js";
import { initializeFirewallStates, rememberPage, saveFirewallInspection } from "../db.js";

const isPreview = window.parent !== window && new URLSearchParams(location.search).has("labyrinth-preview");
const scene = document.querySelector(".core-scene");
const firewalls = scene.querySelectorAll(":scope > [data-firewall]");

if (!isPreview) {
    rememberPage("abyss/Y29yZQ/");
    initializeFirewallStates();
    for (const firewall of firewalls) {
        const number = firewall.dataset.firewall;
        firewall.addEventListener("game-element-inspected", () => saveFirewallInspection(number));
    }
    installPalimpsestEntry();
}

// 경로를 바꾸려면 tools/route.py를 수정한 뒤 python3 tools/route.py --export를 실행합니다.
const response = await fetch(new URL("../../assets/core-routes.json", import.meta.url));
if (!response.ok) throw new Error("근원의 전선 경로를 불러오지 못했습니다.");
const layout = await response.json();

const { cellSize, grid, core, boxes: firewallBounds } = layout;

// 셀 좌표를 고정된 CSS 픽셀로 바꿉니다. 창 크기가 바뀌어도 배율은 그대로입니다.
const width = grid[0].length * cellSize;
const height = grid.length * cellSize;
const [coreX, coreY, coreWidth, coreHeight] = core;
const centerX = (coreX + coreWidth / 2) * cellSize;
const centerY = (coreY + coreHeight / 2) * cellSize;
scene.style.width = `${width}px`;
scene.style.height = `${height}px`;
scene.style.transform = `translate(${-centerX}px, ${-centerY}px)`;
scene.style.setProperty("--core-center-x", `${centerX}px`);

if (isPreview) {
    function alignPreview() {
        // 복제 화면을 위로 늘려도 근원은 이동 전 화면의 중앙에 둡니다.
        scene.style.top = `calc(100% - ${window.parent.innerHeight / 2}px)`;
    }
    alignPreview();
    window.addEventListener("resize", alignPreview);
}

// 방화벽과 구체도 전선과 같은 셀 좌표를 사용합니다.
for (const firewall of firewalls) {
    const [x, y, firewallWidth, firewallHeight] = firewallBounds[firewall.dataset.firewall];
    firewall.style.left = `${x * cellSize}px`;
    firewall.style.top = `${y * cellSize}px`;
    firewall.style.width = `${firewallWidth * cellSize}px`;
    firewall.style.height = `${firewallHeight * cellSize}px`;
}
for (const element of scene.querySelectorAll(".core-orb, .core-orbit")) {
    element.style.left = `${centerX}px`;
    element.style.top = `${centerY}px`;
}
const orb = scene.querySelector(".core-orb");
orb.style.width = `${coreWidth * cellSize}px`;
orb.style.height = `${coreHeight * cellSize}px`;
scene.querySelector(".core-orbit").style.width = `${coreWidth * cellSize + 80}px`;

scene.classList.add("is-ready");

// 렌즈는 배치가 끝난 장면을 복제하므로 방화벽과 전선, 구체가 같은 비율로 확대됩니다.
watchCorePillars(scene.querySelector(".pillar-layer"), { persist: !isPreview });
installCoreLens({ scene, centerX, centerY, cellSize, coreWidth, coreHeight, readOnly: isPreview });
watchFirewallProgress(scene, { observe: !isPreview });

if (isPreview) {
    // 저장된 장면을 다 그린 뒤 미로 페이지에서 카메라를 움직입니다.
    await Promise.allSettled(Array.from(document.images, image => image.decode()));
    window.parent.postMessage("labyrinth-core-ready", window.location.origin);
} else {
    installApertureEntry();
    installFinalEntry(scene, layout);
}
