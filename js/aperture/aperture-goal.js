const GOAL_SIZE = 100;

export function createApertureGoal(world, centerX, centerY) {
    const element = document.createElement("div");
    element.className = "aperture-goal";
    element.setAttribute("aria-hidden", "true");
    const area = {
        x: centerX - GOAL_SIZE / 2,
        y: centerY - GOAL_SIZE / 2,
        width: GOAL_SIZE,
        height: GOAL_SIZE
    };
    Object.assign(element.style, {
        left: `${area.x}px`, top: `${area.y}px`,
        width: `${area.width}px`, height: `${area.height}px`
    });
    world.append(element);
    return { element, area };
}

export async function playApertureVortex(goal, elements) {
    goal.classList.add("is-absorbing");
    const bounds = goal.getBoundingClientRect();
    const x = bounds.left + bounds.width / 2;
    const y = bounds.top + bounds.height / 2;
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

    // 화면에 있는 요소들을 같은 중심으로 돌리되, 거리에 따라 조금씩 다른 속도로 흡수합니다.
    const motions = [];
    for (const element of elements) {
        const rect = element.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0
            || rect.right <= 0 || rect.left >= innerWidth || rect.bottom <= 0 || rect.top >= innerHeight) continue;

        const transform = getComputedStyle(element).transform;
        const base = transform === "none" ? "" : transform + " ";
        const distance = Math.hypot(rect.left + rect.width / 2 - x, rect.top + rect.height / 2 - y);
        const duration = reducedMotion ? 180 : 1100 + Math.min(distance * 0.45, 440);
        const frames = reducedMotion ? [{ opacity: 1 }, { opacity: 0 }] : [
            { transform: base + "rotate(0deg) skewX(0deg) scale(1)", opacity: 1 },
            { transform: base + "rotate(20deg) skewX(16deg) scale(.95, .86)", offset: .30 },
            { transform: base + "rotate(145deg) skewX(-24deg) scale(.52, .37)", opacity: .9, offset: .72 },
            { transform: base + "rotate(305deg) skewX(0deg) scale(.001)", opacity: 0 }
        ];
        const animation = element.animate(frames, { duration, easing: "ease-in", fill: "forwards" });
        element.style.transformOrigin = `${x - rect.left}px ${y - rect.top}px`;
        element.inert = true;
        motions.push(animation.finished);
    }

    const pulseFrames = reducedMotion ? [{ opacity: 1 }, { opacity: 1 }] : [
        { rotate: "0deg", scale: 1 },
        { rotate: "-80deg", scale: 1.2 },
        { rotate: "-180deg", scale: .92 }
    ];
    const pulse = goal.animate(pulseFrames, { duration: reducedMotion ? 180 : 1540, fill: "forwards" });
    await Promise.allSettled([...motions, pulse.finished]);

    const collapseFrames = reducedMotion ? [{ opacity: 1 }, { opacity: 0 }] : [
        { opacity: 1, scale: .92 },
        { opacity: 0, scale: 0 }
    ];
    const collapse = goal.animate(collapseFrames, {
        duration: reducedMotion ? 100 : 230,
        easing: "ease-in",
        fill: "forwards"
    });
    await Promise.allSettled([collapse.finished]);
}
