// 기둥의 두께는 약 150px이며, 배치는 코어와 상자의 고정 셀 좌표를 따릅니다.
export function getPillarPlacements({ core, boxes, cellSize }) {
    function center(rectangle) {
        const [x, y, width, height] = rectangle;
        return [(x + width / 2) * cellSize, (y + height / 2) * cellSize];
    }
    const origin = center(core);
    const first = center(boxes["1"]);
    const second = center(boxes["2"]);
    const third = center(boxes["3"]);

    function between(start, end) {
        return {
            x: (start[0] + end[0]) / 2,
            y: (start[1] + end[1]) / 2,
            angle: Math.atan2(end[1] - start[1], end[0] - start[0]) * 180 / Math.PI - 90,
        };
    }
    function at(point, angle) {
        return { x: point[0], y: point[1], angle };
    }

    // 두 대상, 한 상자, 빈 공간을 가리는 기둥의 번호가 연속되지 않도록 섞었습니다.
    return [
        at(second, -65),
        between(origin, third),
        at([origin[0] - 450, origin[1] - 350], -125),
        between(second, third),
        at(first, -20),
        between(origin, first),
        at([origin[0] - 450, origin[1] + 350], -55),
        at(third, -120),
        between(origin, second),
    ];
}

export function installCorePillars(scene, layout) {
    const length = 900;
    for (const [index, placement] of getPillarPlacements(layout).entries()) {
        const pillar = document.createElement("div");
        pillar.id = `pillar_${index + 1}`;
        pillar.className = "thorn-pillar";
        pillar.setAttribute("role", "img");
        pillar.setAttribute("aria-label", `보라색 가시기둥 ${index + 1}`);
        pillar.style.left = `${placement.x}px`;
        pillar.style.top = `${placement.y}px`;
        pillar.style.height = `${length}px`;
        pillar.style.transform = `translate(-50%, -50%) rotate(${placement.angle}deg)`;

        // 고정된 가시 배열을 조금씩 비틀어 기둥마다 다른 덤불 윤곽을 만듭니다.
        const thorns = [];
        for (let y = 50; y < length - 40; y += 45) {
            const shift = (y / 5 + index * 7) % 18;
            thorns.push(`<path d="M45 ${y - 18} L${5 + shift} ${y - 32} L42 ${y + 18} Z"/>`);
            thorns.push(`<path d="M108 ${y - 5} L${145 - shift} ${y - 25} L110 ${y + 27} Z"/>`);
        }
        pillar.innerHTML = `<svg viewBox="0 0 150 ${length}" aria-hidden="true">
            <g class="pillar-thorns">${thorns.join("")}</g>
            <path class="pillar-trunk" d="M67 0 L109 45 L116 150 L108 240 L120 350 L109 460 L117 570 L107 690 L113 820 L79 900 L35 853 L40 740 L29 635 L40 530 L30 420 L39 310 L31 195 L39 77 Z"/>
            <path class="pillar-vine" d="M64 20 C120 100 22 155 77 220 S120 350 71 420 S24 530 79 600 S119 720 70 790 L78 875"/>
            <path class="pillar-vine pillar-vine-dim" d="M91 50 C34 135 119 195 65 270 S32 400 82 470 S119 590 64 660 S37 795 71 853"/>
        </svg>`;
        scene.append(pillar);
    }
}
