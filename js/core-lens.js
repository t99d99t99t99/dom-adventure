// l_x_y의 x, y는 코어 중심에서 오른쪽, 아래쪽으로 이동할 셀 수입니다.
export function installCoreLens({ scene, centerX, centerY, cellSize, coreWidth, coreHeight }) {
    const boxes = [...scene.querySelectorAll(".wire-box")];
    for (const box of boxes) {
        // 실제 글자를 작게 숨기지 않고, 내용이 없는 장식용 선만 둡니다.
        const marks = document.createElement("span");
        marks.className = "box-micro-lines";
        marks.setAttribute("aria-hidden", "true");
        box.replaceChildren(marks);
    }

    const lens = document.createElement("div");
    lens.id = "l_0_0";
    lens.className = "core-lens";
    lens.setAttribute("role", "img");
    const lensWidth = coreWidth * cellSize;
    const lensHeight = coreHeight * cellSize;
    lens.style.width = `${lensWidth}px`;
    lens.style.height = `${lensHeight}px`;

    const world = document.createElement("div");
    world.className = "lens-world";
    world.setAttribute("aria-hidden", "true");
    const background = document.querySelector("[data-abyss-background]");
    const backgroundCopy = background.cloneNode(true);
    backgroundCopy.removeAttribute("data-abyss-background");
    backgroundCopy.classList.add("lens-background");

    // 렌즈 자신이 복제되거나 element()가 복제본을 찾지 않도록 먼저 복제하고 ID를 분리합니다.
    const sceneCopy = scene.cloneNode(true);
    sceneCopy.classList.add("lens-scene");
    const copiedIds = new Map();
    for (const element of sceneCopy.querySelectorAll("[id]")) {
        const originalId = element.id;
        if (element.closest("svg")) {
            const copiedId = `lens-copy-${originalId}`;
            copiedIds.set(originalId, copiedId);
            element.id = copiedId;
        } else {
            element.removeAttribute("id");
        }
    }
    for (const element of sceneCopy.querySelectorAll("*")) {
        for (const attribute of [...element.attributes]) {
            let value = attribute.value;
            for (const [originalId, copiedId] of copiedIds) {
                value = value.replaceAll(`url(#${originalId})`, `url(#${copiedId})`);
            }
            if (value !== attribute.value) element.setAttribute(attribute.name, value);
        }
    }
    world.append(backgroundCopy, sceneCopy);
    lens.append(world);
    // 원형 렌즈의 잘림 영역 밖에 이름표를 두고 렌즈와 함께 이동시킵니다.
    const label = document.createElement("span");
    label.className = "lens-id-label";
    scene.append(lens, label);

    const zoom = 2.5;
    let position = [centerX, centerY];
    const copiedBoxes = [...sceneCopy.querySelectorAll(".wire-box")];

    function updateBoxContents() {
        boxes.forEach((box, index) => {
            const left = parseFloat(box.style.left);
            const top = parseFloat(box.style.top);
            const right = left + parseFloat(box.style.width);
            const bottom = top + parseFloat(box.style.height);
            // 렌즈 중심에서 상자까지의 최단 거리로 부분 겹침도 판정합니다.
            const nearestX = Math.max(left, Math.min(position[0], right));
            const nearestY = Math.max(top, Math.min(position[1], bottom));
            const dx = (nearestX - position[0]) / (lensWidth / 2);
            const dy = (nearestY - position[1]) / (lensHeight / 2);
            const illuminated = dx * dx + dy * dy < 1;
            const copy = copiedBoxes[index];
            let inscription = copy.querySelector(".box-inscription");
            copy.classList.toggle("is-revealed", illuminated);
            if (illuminated) {
                if (!inscription) {
                    inscription = document.createElement("span");
                    inscription.className = "box-inscription";
                    copy.append(inscription);
                }
                inscription.textContent = box.id;
            } else {
                // 렌즈가 벗어나면 텍스트 노드 자체를 제거합니다.
                inscription?.remove();
            }
        });
    }

    function moveLens() {
        label.textContent = lens.id;
        const coordinates = /^l_(-?\d+)_(-?\d+)$/.exec(lens.id);
        if (!coordinates) return;
        const x = Number(coordinates[1]);
        const y = Number(coordinates[2]);
        if (!Number.isSafeInteger(x) || !Number.isSafeInteger(y)) return;
        position = [centerX + x * cellSize, centerY + y * cellSize];
        // 접근성 설명도 실제 이동에 사용한 셀 좌표와 함께 갱신합니다.
        lens.setAttribute("aria-label", `내용물을 확대하는 푸른 렌즈. id는 l_x_y 형식의 셀 좌표를 나타냄. 현재 좌표값 ${x}, ${y}`);
        lens.style.left = `${position[0]}px`;
        lens.style.top = `${position[1]}px`;
        label.style.left = `${position[0]}px`;
        label.style.top = `${position[1] - lensHeight / 2 - 8}px`;
        world.style.transform = `translate(${lensWidth / 2 - position[0] * zoom}px, ${lensHeight / 2 - position[1] * zoom}px) scale(${zoom})`;
        updateBoxContents();
    }

    function syncViewport() {
        // 배경 글자도 실제 화면에서의 위치에 맞추어 확대합니다.
        backgroundCopy.style.left = `${centerX - window.innerWidth / 2}px`;
        backgroundCopy.style.top = `${centerY - window.innerHeight / 2}px`;
        backgroundCopy.style.width = `${window.innerWidth}px`;
        backgroundCopy.style.height = `${window.innerHeight}px`;
        const sourceRegions = scene.querySelector(".wire-map").querySelectorAll("#wire-wall-mask, .wall-base, .wire-wall");
        const copiedRegions = sceneCopy.querySelectorAll("mask, .wall-base, .wire-wall");
        sourceRegions.forEach((source, index) => {
            for (const name of ["x", "y", "width", "height"]) {
                copiedRegions[index].setAttribute(name, source.getAttribute(name));
            }
        });
    }

    new MutationObserver(moveLens).observe(lens, { attributes: true, attributeFilter: ["id"] });
    new MutationObserver(() => {
        backgroundCopy.textContent = background.textContent;
    }).observe(background, { childList: true, characterData: true, subtree: true });

    // ID가 바뀌어도 렌즈가 비추는 상자에만 새 텍스트를 만듭니다.
    boxes.forEach(box => {
        new MutationObserver(updateBoxContents).observe(box, { attributes: true, attributeFilter: ["id"] });
    });

    moveLens();
    syncViewport();
    window.addEventListener("resize", syncViewport);
}
