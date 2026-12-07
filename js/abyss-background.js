import "./shared/element.js";
import { randomErrorCharacter } from "./shared/random-text.js";

const background = document.querySelector("[data-abyss-background]");
const text = document.createTextNode("");
background.append(text);
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const deferResize = background.hasAttribute("data-defer-resize");
let characters = [];
let columns = 0;
let lastUpdateAt = 0;
let resizeTimer;
let cameraMoving = background.hasAttribute("data-camera-background") && !reducedMotion.matches;

function countRows(lineHeight) {
    // 이동하는 배경은 화면 밖으로 이어지는 부분까지 글자로 채웁니다.
    const backgroundHeight = Math.max(window.innerHeight, background.clientHeight);
    return Math.ceil(backgroundHeight / parseFloat(lineHeight)) + 1;
}

function fillBackground() {
    const style = window.getComputedStyle(background);
    const context = document.createElement("canvas").getContext("2d");
    context.font = `${style.fontSize} ${style.fontFamily}`;
    const characterWidth = context.measureText("M").width + parseFloat(style.letterSpacing);
    const previousCharacters = characters;
    const previousColumns = columns;
    columns = Math.ceil(window.innerWidth / characterWidth);
    const rows = countRows(style.lineHeight);
    characters = Array.from({ length: rows * (columns + 1) }, (_, index) => {
        const x = index % (columns + 1);
        if (x === columns) return "\n";
        // 창을 늘려도 이미 보이던 칸의 글자는 그대로 둡니다.
        if (deferResize && x < previousColumns) {
            const y = Math.floor(index / (columns + 1));
            const previous = previousCharacters[y * (previousColumns + 1) + x];
            if (previous !== undefined) return previous;
        }
        return randomErrorCharacter();
    });
    text.data = characters.join("");
}

function resizeWhenSettled() {
    if (resizeTimer === undefined) document.documentElement.classList.add("is-resizing-core");
    window.clearTimeout(resizeTimer);
    // 연속된 창 크기 변경이 끝나면 원본과 렌즈의 배경을 한 번만 맞춥니다.
    resizeTimer = window.setTimeout(() => {
        resizeTimer = undefined;
        lastUpdateAt = performance.now();
        fillBackground();
        background.dispatchEvent(new Event("background-resize"));
        document.documentElement.classList.remove("is-resizing-core");
    }, 180);
}

function finishCameraMove() {
    if (!cameraMoving) return;
    cameraMoving = false;
    // 이동이 끝나면 화면 밖에 늘려 둔 글자만 잘라냅니다.
    background.removeAttribute("data-camera-background");
    const rows = countRows(window.getComputedStyle(background).lineHeight);
    characters = characters.slice(0, rows * (columns + 1));
    text.data = characters.join("");
}

function animate(now) {
    if (!cameraMoving && resizeTimer === undefined && !reducedMotion.matches && now - lastUpdateAt >= 60) {
        lastUpdateAt = now;
        // 배경을 통째로 바꾸지 않고 일부 글자만 조용히 변형합니다.
        const changes = Math.ceil(characters.length * 0.01);
        for (let index = 0; index < changes; index += 1) {
            const position = Math.floor(Math.random() * characters.length);
            if (characters[position] !== "\n") characters[position] = randomErrorCharacter();
        }
        text.data = characters.join("");
    }
    window.requestAnimationFrame(animate);
}

fillBackground();
background.addEventListener("animationend", finishCameraMove);
background.addEventListener("animationcancel", finishCameraMove);
window.addEventListener("resize", deferResize ? resizeWhenSettled : fillBackground);
window.requestAnimationFrame(animate);
