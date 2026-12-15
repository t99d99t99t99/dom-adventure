import { randomErrorText } from "./shared/random-text.js";

const ruptureText = document.querySelector(".rupture pre");
const canvasContext = document.createElement("canvas").getContext("2d");

new ResizeObserver(([{ contentRect }]) => {
    const style = getComputedStyle(ruptureText);
    canvasContext.font = `${style.fontSize} ${style.fontFamily}`;
    const columns = Math.max(1, Math.floor(contentRect.width / canvasContext.measureText("#").width));
    const rows = Math.ceil(contentRect.height / parseFloat(style.lineHeight));
    ruptureText.textContent = Array.from({ length: rows }, () => randomErrorText(columns)).join("\n");
}).observe(ruptureText);

const gameUrl = new URL("./", location.href).href;
const address = document.querySelector(".game-address");
const urlText = document.querySelector("#game-url");
const copyButton = document.querySelector("#copy-game-url");
const copyStatus = document.querySelector("#copy-status");

urlText.textContent = gameUrl;
address.hidden = false;

if (navigator.clipboard?.writeText) {
    copyButton.hidden = false;
    copyButton.addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText(gameUrl);
            copyStatus.textContent = "주소를 복사했습니다.";
        } catch {
            copyStatus.textContent = "주소를 길게 눌러 복사해 주세요.";
        }
    });
}
