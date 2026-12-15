const tagNames = [
    "a", "div", "span", "p", "h1", "h2", "img", "button", "input", "label",
    "form", "ul", "ol", "li", "main", "section", "article", "header", "nav",
    "footer", "table", "tr", "td", "strong", "em", "br", "code", "figure",
];

const randomBetween = (min, max) => min + Math.random() * (max - min);

export function makeRestoreTag() {
    return {
        text: `<${tagNames[Math.floor(randomBetween(0, tagNames.length))]}>`,
        size: randomBetween(15, 25),
        angle: randomBetween(-180, 180),
        duration: randomBetween(6, 9),
        speed: randomBetween(18, 46) * (Math.random() < .5 ? -1 : 1),
        spin: randomBetween(6, 24) * (Math.random() < .5 ? -1 : 1),
        opacity: randomBetween(.65, .95),
    };
}

export function startTagBackground() {
    const layer = document.createElement("div");
    layer.className = "restore-tag-background";
    layer.setAttribute("aria-hidden", "true");
    const count = Math.min(40, Math.max(14, Math.round(innerWidth * innerHeight / 28000)));
    // 이전 슬롯 하나의 평균 주기는 2.5초에 대기 0.15초를 더한 값입니다.
    const spawnInterval = 5300 / count;
    const particles = Array.from({ length: Math.ceil(9000 / spawnInterval) + 1 }, () => document.createElement("span"));
    layer.append(...particles);
    document.body.prepend(layer);

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    let spawnTimer;

    function showTag(particle) {
        const { text, size, angle, duration, speed, spin, opacity } = makeRestoreTag();
        particle.textContent = text;
        particle.style.top = `${randomBetween(3, 97)}%`;
        particle.style.fontSize = `${size}px`;
        particle.style.transform = `rotate(${angle}deg)`;
        if (reducedMotion.matches) {
            particle.style.left = `${randomBetween(3, 97)}%`;
            return;
        }

        const dx = speed * duration;
        // 이동할 쪽에 여유를 두어 화면 밖으로 너무 일찍 빠져나가지 않게 합니다.
        const travelPercent = dx / innerWidth * 100;
        const minX = Math.min(97, 3 + Math.max(0, -travelPercent));
        const maxX = Math.max(3, 97 - Math.max(0, travelPercent));
        particle.style.left = `${randomBetween(minX, maxX)}%`;
        const frames = [[0, 0], [.26, opacity], [.68, opacity], [1, 0]].map(([offset, alpha]) => ({
            offset,
            opacity: alpha,
            transform: `translateX(${dx * offset}px) rotate(${angle + spin * duration * offset}deg)`,
        }));
        particle.animate(frames, { duration: duration * 1000 });
    }

    function refreshTags() {
        clearInterval(spawnTimer);
        particles.forEach((particle, index) => {
            for (const animation of particle.getAnimations()) animation.cancel();
            particle.hidden = reducedMotion.matches && index >= count;
            if (reducedMotion.matches && !particle.hidden) showTag(particle);
        });
        if (!reducedMotion.matches) {
            let index = 0;
            const spawn = () => {
                showTag(particles[index]);
                index = (index + 1) % particles.length;
            };
            spawn();
            spawnTimer = setInterval(spawn, spawnInterval);
        }
    }

    reducedMotion.addEventListener("change", refreshTags);
    refreshTags();
}
