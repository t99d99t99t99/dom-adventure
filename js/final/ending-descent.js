import { CELL } from "../shared/grid-snake.js";
import { glitchText } from "../shared/glitch-text.js";
import { makeEndingText } from "./ending-text.js";

const PURIFY_MS = 10_000;
const CREDIT_MS = 5_000;
const DESCENT_MS = PURIFY_MS + CREDIT_MS * 2;
const BLACKOUT_MS = 750;
const STEP_MS = 200;
const titleGlitchSlots = [1, 6, 10, 12];
const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
const gridRadius = (width, height) => Math.min(width * .49, height * .47, 330);

const fixtures = [
    [220, -.86, "lightning"], [325, .77, "stone"], [485, .86, "circle"], [660, -.94, "shutter"],
    [880, .76, "litLightning"], [980, -.72, "stone"], [1100, -.83, "cross"], [1330, .92, "shutter"],
    [1540, -.87, "triangle"], [1635, .81, "stone"], [1800, .78, "lightning"], [1970, -.78, "diamond"],
];

function mountFixtures(picture) {
    const layer = picture.querySelector(".restore-ending__props");
    if (!layer.hasChildNodes()) {
        for (const [, , type] of fixtures) {
            const prop = document.createElement("div");
            prop.className = "restore-ending__prop";
            if (type === "lightning" || type === "litLightning") {
                prop.innerHTML = `<div class="lab-lightning-block${type === "litLightning" ? " is-lit" : ""}"><span class="lab-lightning-bolt"></span></div>`;
            } else if (type === "shutter") {
                prop.innerHTML = `<div class="aperture-shutter">
                    <span class="aperture-solid aperture-arm aperture-arm-before"></span>
                    <span class="aperture-solid aperture-arm aperture-arm-after"></span>
                </div>`;
            } else if (type === "stone") {
                prop.innerHTML = '<div class="aperture-solid aperture-stone"></div>';
            } else {
                prop.innerHTML = `<div class="veil-frame"><span class="veil-frame-mark mark-${type}"></span></div>`;
            }
            layer.append(prop);
        }
    }
    return [...layer.children];
}

function drawGrid(context, width, height, x, y, scroll, cell) {
    const radius = gridRadius(width, height);
    const light = context.createRadialGradient(x, y, 0, x, y, radius);
    light.addColorStop(0, "#8584a16b");
    light.addColorStop(.38, "#68668144");
    light.addColorStop(.76, "#4240561c");
    light.addColorStop(1, "#32313d00");
    context.strokeStyle = light;
    context.lineWidth = 1;
    context.beginPath();
    for (let column = x - Math.ceil(radius / cell) * cell; column <= x + radius; column += cell) {
        context.moveTo(column, 0);
        context.lineTo(column, height);
    }
    for (let row = -(scroll % cell); row <= height; row += cell) {
        context.moveTo(Math.max(0, x - radius), row);
        context.lineTo(Math.min(width, x + radius), row);
    }
    context.stroke();
}

function positionFixtures(elements, width, height, scroll, scale, headX, headY) {
    const propScale = Math.min(scale, width / 690);
    const radius = gridRadius(width, height);
    for (const [index, [row, lane]] of fixtures.entries()) {
        const element = elements[index];
        const y = (row - scroll) * scale;
        const x = headX + lane * Math.min(width * .32, 185);
        const distance = Math.hypot(x - headX, y - headY);
        const fade = clamp(1 - (distance / radius - .28) / .72);
        element.hidden = fade === 0;
        if (element.hidden) continue;
        element.style.opacity = fade * fade * (3 - 2 * fade);
        element.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${propScale})`;
    }
}

export function playEndingDescent(scene, length) {
    const canvas = scene.querySelector("canvas");
    const picture = canvas.parentElement;
    const context = canvas.getContext("2d");
    if (!context) return Promise.resolve();
    const drawText = makeEndingText();
    const objects = mountFixtures(picture);
    const titles = [...picture.querySelectorAll(".restore-ending__caption")];
    const blackout = scene.querySelector(".restore-ending__blackout");
    let lastTitle;
    let lastGlitch = -Infinity;

    picture.hidden = false;
    const start = performance.now();
    let lastSteps;
    let lastWidth;
    let lastHeight;
    return new Promise(resolve => {
        function frame(now) {
            const time = Math.max(0, now - start);
            const elapsed = Math.min(time, DESCENT_MS + BLACKOUT_MS);
            const width = picture.clientWidth;
            const height = picture.clientHeight;
            const dpr = Math.min(devicePixelRatio || 1, 2);
            const pixelsWide = Math.round(width * dpr);
            const pixelsHigh = Math.round(height * dpr);
            if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
                canvas.width = pixelsWide;
                canvas.height = pixelsHigh;
            }
            context.setTransform(dpr, 0, 0, dpr, 0, 0);
            context.clearRect(0, 0, width, height);

            const scale = clamp(height / 800, .3, 1);
            const cell = CELL * scale;
            const steps = Math.floor(elapsed / STEP_MS) * CELL;
            const lead = Math.min(steps, 100);
            const steppedScroll = steps - lead;
            const scrollAt = time => Math.max(0, time / STEP_MS * CELL - 100) * scale;
            const headX = width / 2;
            const headY = Math.floor(height * .33 / cell) * cell + lead * scale;
            drawText(context, width, height, scrollAt(elapsed), elapsed, clamp(elapsed / PURIFY_MS), scrollAt);
            drawGrid(context, width, height, headX, headY, steppedScroll * scale, cell);
            if (steps !== lastSteps || width !== lastWidth || height !== lastHeight) {
                positionFixtures(objects, width, height, steppedScroll, scale, headX, headY);
                lastSteps = steps;
                lastWidth = width;
                lastHeight = height;
            }
            for (let segment = 0; segment < length; segment++) {
                context.fillStyle = segment === 0 ? "#fff" : "#c8c8c8";
                context.fillRect(headX + scale, headY - segment * cell + scale, cell - 2 * scale, cell - 2 * scale);
            }

            const title = elapsed < PURIFY_MS ? null : titles[elapsed < PURIFY_MS + CREDIT_MS ? 0 : 1];
            if (title !== lastTitle) {
                titles.forEach(item => { item.hidden = item !== title; });
                lastTitle = title;
                lastGlitch = -Infinity;
            }
            if (title) {
                const phase = (elapsed - PURIFY_MS - (title === titles[1] ? CREDIT_MS : 0)) / CREDIT_MS;
                title.style.translate = `-50% ${height * .82 - phase * CREDIT_MS / STEP_MS * cell}px`;
                title.style.opacity = clamp(phase * 12);
                if (elapsed - lastGlitch >= 450 || (phase >= .8 && lastGlitch !== Infinity)) {
                    const text = title.querySelector("span");
                    const strength = clamp(1 - phase / .8);
                    const squares = title === titles[0] ? titleGlitchSlots.slice(Math.floor(phase * 8)) : [];
                    const copy = Array.from(title.dataset.text, (glyph, index) => squares.includes(index) ? "☐" : glyph).join("");
                    text.textContent = strength ? glitchText(copy, 2, .45 * strength) : copy;
                    lastGlitch = strength ? elapsed : Infinity;
                }
            }
            blackout.style.opacity = clamp((time - DESCENT_MS) / BLACKOUT_MS);
            if (time < DESCENT_MS + BLACKOUT_MS) requestAnimationFrame(frame);
            else resolve();
        }
        requestAnimationFrame(frame);
    });
}
