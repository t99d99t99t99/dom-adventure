import { randomErrorCharacter } from "../shared/random-text.js";
import { makeRestoreTag } from "./tag-background.js";

const clamp = value => Math.min(1, Math.max(0, value));
const red = [101, 23, 42];
const purple = [97, 52, 132];
const blue = [79, 159, 227];
const paragraphColumns = 20;
const paragraphRows = 6;
const MUTATION_MS = 24;
const GLYPHS_PER_MUTATION = 5;

function tint(source, progress, at, opacity) {
    const cleaned = clamp((progress - at) / .17);
    const color = source.map((channel, index) => Math.round(channel + (blue[index] - channel) * cleaned));
    return `rgba(${color.join(",")}, ${opacity})`;
}

export function makeEndingText() {
    const paragraphs = Array.from({ length: 19 }, (_, index) => ({
        lane: (index % 2 === 0 ? -1 : 1) * (.22 + Math.random() * .09),
        y: index * 174 - 180 + Math.random() * 40,
        letters: Array.from({ length: paragraphColumns * paragraphRows }, () => ({
            glyph: randomErrorCharacter(), cleanAt: Math.random() * .83,
        })),
    }));
    const tags = Array.from({ length: 39 }, (_, index) => ({
        ...makeRestoreTag(), born: index * 660 - 2800, x: Math.random(), y: .12 + Math.random() * .8,
        cleanAt: Math.random() * .65,
    }));
    let lastMutation = -Infinity;

    return function draw(context, width, height, scroll, elapsed, purifying, scrollAt) {
        const mutate = elapsed - lastMutation >= MUTATION_MS;
        if (mutate) lastMutation = elapsed - (elapsed % MUTATION_MS);
        context.save();
        context.font = '16px "Courier New", monospace';
        context.textBaseline = "middle";
        const spacing = context.measureText("M").width + 1;
        for (const { lane, y, letters } of paragraphs) {
            const screenY = y - scroll;
            if (screenY < -60 || screenY > height + 60) continue;
            if (mutate) {
                for (let index = 0; index < GLYPHS_PER_MUTATION; index++) {
                    letters[Math.floor(Math.random() * letters.length)].glyph = randomErrorCharacter();
                }
            }
            const centerX = width / 2 + lane * Math.max(0, width - spacing * paragraphColumns);
            for (const [index, { glyph, cleanAt }] of letters.entries()) {
                const x = index % paragraphColumns - (paragraphColumns - 1) / 2;
                const y = Math.floor(index / paragraphColumns) - (paragraphRows - 1) / 2;
                const fade = clamp(1 - Math.hypot(x / 11, y / 3.6)) ** 1.3;
                context.fillStyle = tint(red, purifying, cleanAt, fade);
                context.fillText(glyph, centerX + x * spacing - spacing / 2, screenY + y * 20);
            }
        }

        for (const tag of tags) {
            const age = (elapsed - tag.born) / 1000;
            if (age < 0 || age > tag.duration) continue;
            const y = tag.y * height + scrollAt(tag.born) - scroll;
            if (y < -100 || y > height + 100) continue;
            const distance = tag.speed * tag.duration;
            const left = Math.min(width * .9, width * .1 + Math.max(0, -distance));
            const right = Math.max(width * .1, width * .9 - Math.max(0, distance));
            const x = left + (right - left) * tag.x + tag.speed * age;
            const phase = age / tag.duration;
            const opacity = tag.opacity * Math.min(1, phase / .26, (1 - phase) / .32);
            context.save();
            context.translate(x, y);
            context.rotate((tag.angle + tag.spin * age) * Math.PI / 180);
            context.font = `bold ${tag.size}px "Courier New", monospace`;
            context.filter = "blur(.75px)";
            const stride = context.measureText("M").width;
            for (const [index, glyph] of Array.from(tag.text).entries()) {
                context.fillStyle = tint(purple, purifying, tag.cleanAt + index * .015, opacity);
                context.fillText(glyph, (index - tag.text.length / 2) * stride, 0);
            }
            context.restore();
        }
        context.restore();
    };
}
