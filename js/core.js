// 경로를 바꾸려면 route.py를 수정한 뒤 python3 route.py --export를 실행합니다.
const response = await fetch(new URL("../assets/core-routes.json", import.meta.url));
if (!response.ok) throw new Error("근원의 전선 경로를 불러오지 못했습니다.");
const layout = await response.json();

const scene = document.querySelector(".core-scene");
const wireMap = scene.querySelector(".wire-map");
const { cellSize, grid, connections, core, boxes } = layout;
const thinSymbols = new Set(layout.thinSymbols);
const offsets = {
    north: [0, -1],
    east: [1, 0],
    south: [0, 1],
    west: [-1, 0],
};

// 셀 좌표를 고정된 CSS 픽셀로 바꿉니다. 창 크기가 바뀌어도 배율은 그대로입니다.
const width = grid[0].length * cellSize;
const height = grid.length * cellSize;
const [coreX, coreY, coreWidth, coreHeight] = core;
const centerX = (coreX + coreWidth / 2) * cellSize;
const centerY = (coreY + coreHeight / 2) * cellSize;
scene.style.width = `${width}px`;
scene.style.height = `${height}px`;
scene.style.transform = `translate(${-centerX}px, ${-centerY}px)`;
wireMap.setAttribute("viewBox", `0 0 ${width} ${height}`);
wireMap.setAttribute("width", width);
wireMap.setAttribute("height", height);
// 전선이 배치된 그리드와 바깥 벽이 만나는 경계에 구분선을 그립니다.
const fieldBorder = scene.querySelector(".wire-field-border");
fieldBorder.setAttribute("width", width);
fieldBorder.setAttribute("height", height);
// 가장자리에서 바깥으로 퍼지는 기운도 같은 고정 크기의 경계를 기준으로 움직입니다.
for (const wave of scene.querySelectorAll(".boundary-wave")) {
    wave.setAttribute("width", width);
    wave.setAttribute("height", height);
}

const grayPaths = [];
const purplePaths = [];
for (const [y, row] of grid.entries()) {
    for (const [x, symbol] of [...row].entries()) {
        const directions = connections[symbol];
        if (!directions) continue;
        const center = [(x + 0.5) * cellSize, (y + 0.5) * cellSize];
        const ends = directions.map(direction => {
            const [dx, dy] = offsets[direction];
            return [center[0] + dx * cellSize / 2, center[1] + dy * cellSize / 2];
        });
        // 셀의 변 중앙을 지나도록 그려 이웃 셀과 끊김 없이 연결합니다.
        const points = ends.length === 2 ? [ends[0], center, ends[1]] : [center, ends[0]];
        const path = `M${points.map(point => point.join(",")).join(" L")}`;
        (thinSymbols.has(symbol) ? grayPaths : purplePaths).push(path);
    }
}
scene.querySelector(".wire-muted").setAttribute("d", grayPaths.join(" "));
scene.querySelector(".wire-live").setAttribute("d", purplePaths.join(" "));

// 전선 둘레를 통로로 비워 두고 나머지 공간에 반투명 벽을 세웁니다.
const corridors = scene.querySelector(".wall-corridors");
corridors.setAttribute("d", [...grayPaths, ...purplePaths].join(" "));
corridors.setAttribute("stroke-width", cellSize * 0.65);
const clearings = scene.querySelector(".wall-clearings");
const svgNamespace = "http://www.w3.org/2000/svg";
for (const [x, y, boxWidth, boxHeight] of Object.values(boxes)) {
    const clearing = document.createElementNS(svgNamespace, "rect");
    clearing.setAttribute("x", x * cellSize);
    clearing.setAttribute("y", y * cellSize);
    clearing.setAttribute("width", boxWidth * cellSize);
    clearing.setAttribute("height", boxHeight * cellSize);
    clearings.append(clearing);
}
const coreClearing = document.createElementNS(svgNamespace, "ellipse");
coreClearing.setAttribute("cx", centerX);
coreClearing.setAttribute("cy", centerY);
coreClearing.setAttribute("rx", coreWidth * cellSize / 2 + 40);
coreClearing.setAttribute("ry", coreHeight * cellSize / 2 + 40);
clearings.append(coreClearing);

// 그리드 밖의 빈 공간도 벽으로 덮되, 셀 크기와 경로 좌표는 바꾸지 않습니다.
function resizeWalls() {
    const region = {
        x: -window.innerWidth,
        y: -window.innerHeight,
        width: width + window.innerWidth * 2,
        height: height + window.innerHeight * 2,
    };
    for (const element of scene.querySelectorAll("#wire-wall-mask, .wall-base, .wire-wall")) {
        for (const [attribute, value] of Object.entries(region)) {
            element.setAttribute(attribute, value);
        }
    }
}
resizeWalls();
window.addEventListener("resize", resizeWalls);

// 상자와 구체도 전선과 같은 셀 좌표를 사용합니다.
for (const box of scene.querySelectorAll("[data-box]")) {
    const [x, y, boxWidth, boxHeight] = boxes[box.dataset.box];
    box.style.left = `${x * cellSize}px`;
    box.style.top = `${y * cellSize}px`;
    box.style.width = `${boxWidth * cellSize}px`;
    box.style.height = `${boxHeight * cellSize}px`;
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

// 기둥도 렌즈에 확대되어 보이도록 장면을 복제하기 전에 배치합니다.
const { installCorePillars } = await import("./core-pillars.js");
installCorePillars(scene, layout);

// 렌즈는 배치가 끝난 장면을 복제하므로 상자와 전선, 구체가 같은 비율로 확대됩니다.
const { installCoreLens } = await import("./core-lens.js?v=lens-3");
installCoreLens({ scene, centerX, centerY, cellSize, coreWidth, coreHeight });
