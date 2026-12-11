import { loadLensId, saveLensId, unlockHelp } from "../db.js";
import { corePillars } from "./pillars.js?v=preview";

// 렌즈가 방화벽을 비출 때 표시하는 문구입니다. 번호는 HTML의 data-firewall 값과 같습니다.
const firewallHints = {
    "1": "Chrome에서 개발자 도구를 열고 브라우저 오른쪽에 붙이세요. 개발자 도구의 왼쪽 경계를 클릭한 채 좌우로 드래그하면 페이지 크기가 숫자로 표시됩니다. 너비가 777px이 되는 곳에서 놓고 7.77초 동안 그대로 두세요. 방화벽이 푸른색으로 바뀌면 클릭해 들어갈 수 있습니다.",
    "2": "주소창에 /abyss/Y29yZQ/bGFieXJpbnRo/를 입력하세요. 각 페이지의 단서가 가리키는 디렉터리를 주소 끝에 이어 붙여 출구를 찾으세요.",
    "3": 'Chrome 개발자 도구의 소스 → 페이지에서 이 사이트의 js → core → palimpsest를 찾으세요. 바로 아래 폴더의 이름이 암호입니다. 콘솔에 palimpsest("폴더 이름") 형식으로 입력하세요.',
};

const firewallHelpEntries = { 1: ["viewport"], 2: ["address"], 3: ["sources", "argument"] };

// l_x_y의 x, y는 코어 중심에서 오른쪽, 아래쪽으로 이동할 셀 수입니다.
function readLensCoordinates(id) {
    const coordinates = /^l_(-?\d+)_(-?\d+)$/.exec(id);
    if (!coordinates) return null;
    const x = Number(coordinates[1]);
    const y = Number(coordinates[2]);
    return Number.isSafeInteger(x) && Number.isSafeInteger(y) ? [x, y] : null;
}

export function installCoreLens({ scene, centerX, centerY, cellSize, coreWidth, coreHeight, readOnly = false }) {
    const firewalls = [...scene.querySelectorAll(".firewall")];
    const defaultHints = firewalls.map(firewall => firewall.dataset.hint ?? "");

    const lens = scene.querySelector(".core-lens");
    const savedId = loadLensId();
    if (savedId && readLensCoordinates(savedId)) lens.id = savedId;
    const world = lens.querySelector(".lens-world");
    const label = scene.querySelector(".lens-id-label");
    // 구체 크기를 기준으로 상하좌우에 한 칸씩 더합니다.
    const lensWidth = (coreWidth + 2) * cellSize;
    const lensHeight = (coreHeight + 2) * cellSize;
    lens.style.width = `${lensWidth}px`;
    lens.style.height = `${lensHeight}px`;

    const background = document.querySelector("[data-abyss-background]");
    const backgroundCopy = background.cloneNode(true);
    backgroundCopy.removeAttribute("data-abyss-background");
    backgroundCopy.classList.add("lens-background");

    // 기둥은 렌즈보다 앞에 있으므로 확대 장면에는 넣지 않습니다.
    const sceneCopy = scene.cloneNode(false);
    sceneCopy.classList.add("lens-scene");
    for (const element of scene.children) {
        if (element === lens || element === label || element.matches(".pillar-layer")) continue;
        sceneCopy.append(element.cloneNode(true));
    }
    for (const element of sceneCopy.querySelectorAll("[id]")) {
        element.removeAttribute("id");
    }
    world.append(backgroundCopy, sceneCopy);

    const zoom = 2.5;
    let position = [centerX, centerY];
    const copiedFirewalls = [...sceneCopy.querySelectorAll(".firewall")];
    // 검사 힌트는 원본 방화벽에만 둡니다.
    for (const copy of copiedFirewalls) {
        copy.removeAttribute("data-hint");
        copy.querySelector(".firewall-hint")?.remove();
    }

    function updateFirewallContents() {
        firewalls.forEach((firewall, index) => {
            const left = parseFloat(firewall.style.left);
            const top = parseFloat(firewall.style.top);
            const right = left + parseFloat(firewall.style.width);
            const bottom = top + parseFloat(firewall.style.height);
            // 렌즈 중심에서 방화벽까지의 최단 거리로 부분 겹침도 판정합니다.
            const nearestX = Math.max(left, Math.min(position[0], right));
            const nearestY = Math.max(top, Math.min(position[1], bottom));
            const dx = (nearestX - position[0]) / (lensWidth / 2);
            const dy = (nearestY - position[1]) / (lensHeight / 2);
            const illuminated = lens.parentNode === scene && dx * dx + dy * dy < 1;
            firewall.dataset.illuminated = String(illuminated);
            // 빛이 닿으면 실제 힌트로 바꾸고, 벗어나면 HTML에 적힌 기본 문구로 돌립니다.
            const defaultHint = defaultHints[index];
            const hint = illuminated ? (firewallHints[firewall.dataset.firewall] ?? defaultHint) : defaultHint;
            if (firewall.dataset.hint !== hint) {
                firewall.dataset.hint = hint;
                const hintParagraph = firewall.querySelector(".firewall-hint");
                if (hintParagraph) hintParagraph.textContent = hint;
            }
            const copy = copiedFirewalls[index];
            let inscription = copy.querySelector(".firewall-inscription");
            copy.classList.toggle("is-revealed", illuminated);
            if (illuminated) {
                if (!inscription) {
                    inscription = document.createElement("span");
                    inscription.className = "firewall-inscription";

                    const id = document.createElement("span");
                    id.className = "firewall-inscription-id";
                    const instruction = document.createElement("small");
                    instruction.className = "firewall-entry-instruction";
                    instruction.textContent = "클릭하여 입장";
                    inscription.append(id, instruction);

                    copy.append(inscription);
                }
                inscription.querySelector(".firewall-inscription-id").textContent = firewall.id;
            } else {
                // 렌즈가 벗어나면 텍스트 노드 자체를 제거합니다.
                inscription?.remove();
            }
        });
    }

    function revealHelpEntries() {
        if (readOnly) return;
        const entries = new Set();
        for (const firewall of firewalls) {
            const number = firewall.dataset.firewall;
            if (corePillars[number].some(id => document.getElementById(id))) continue;
            entries.add("coordinates");
            if (firewall.dataset.illuminated === "true") {
                for (const entry of firewallHelpEntries[number]) entries.add(entry);
            }
        }
        if (entries.size) unlockHelp(...entries);
    }

    function moveLens(savePosition = false) {
        label.textContent = lens.id;
        const coordinates = readLensCoordinates(lens.id);
        if (!coordinates) return;
        const [x, y] = coordinates;
        if (savePosition && !readOnly) saveLensId(lens.id);
        position = [centerX + x * cellSize, centerY + y * cellSize];
        // 접근성 설명도 실제 이동에 사용한 셀 좌표와 함께 갱신합니다.
        lens.setAttribute("aria-label", `내용물을 확대하는 푸른 렌즈. id는 l_x_y 형식의 셀 좌표를 나타냄. 현재 좌표값 ${x}, ${y}`);
        lens.style.left = `${position[0]}px`;
        lens.style.top = `${position[1]}px`;
        label.style.left = `${position[0]}px`;
        label.style.top = `${position[1] - lensHeight / 2 - 8}px`;
        world.style.transform = `translate(${lensWidth / 2 - position[0] * zoom}px, ${lensHeight / 2 - position[1] * zoom}px) scale(${zoom})`;
        updateFirewallContents();
    }

    function syncViewport() {
        // 배경 글자도 실제 화면에서의 위치에 맞추어 확대합니다.
        backgroundCopy.style.left = `${centerX - window.innerWidth / 2}px`;
        const viewportCenterY = readOnly ? scene.offsetTop : window.innerHeight / 2;
        backgroundCopy.style.top = `${centerY - viewportCenterY}px`;
        backgroundCopy.style.width = `${window.innerWidth}px`;
        backgroundCopy.style.height = `${window.innerHeight}px`;
    }

    new MutationObserver(() => moveLens(true)).observe(lens, { attributes: true, attributeFilter: ["id"] });
    // 콘솔에서 렌즈 자체를 지우거나 다시 넣을 때도 노출된 힌트를 갱신합니다.
    new MutationObserver(records => {
        const lensMoved = records.some(record =>
            [...record.addedNodes, ...record.removedNodes].includes(lens)
        );
        if (lensMoved) updateFirewallContents();
    }).observe(scene, { childList: true });
    new MutationObserver(() => {
        backgroundCopy.textContent = background.textContent;
    }).observe(background, { childList: true, characterData: true, subtree: true });

    // ID가 바뀌어도 렌즈가 비추는 방화벽에만 새 텍스트를 만듭니다.
    firewalls.forEach(firewall => {
        new MutationObserver(updateFirewallContents).observe(firewall, { attributes: true, attributeFilter: ["id"] });
    });

    moveLens();
    revealHelpEntries();
    if (!readOnly) {
        const helpObserver = new MutationObserver(revealHelpEntries);
        helpObserver.observe(scene.querySelector(".pillar-layer"), { childList: true });
        helpObserver.observe(scene, { subtree: true, attributes: true, attributeFilter: ["data-illuminated"] });
    }
    syncViewport();
    background.addEventListener("background-resize", syncViewport);
}
