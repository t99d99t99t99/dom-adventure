import { loadRemovedPillars, saveRemovedPillars } from "../db.js";

export function watchCorePillars(layer, { persist = true } = {}) {
    const pillars = [...layer.querySelectorAll(":scope > .thorn-pillar")];
    const pillarIds = new Map(pillars.map(pillar => [pillar, pillar.id]));
    const pillarsById = new Map(pillars.map(pillar => [pillar.id, pillar]));
    // Set은 빠진 기둥을 삭제된 순서대로 보관합니다.
    const savedPillars = loadRemovedPillars().map(id => pillarsById.get(id)).filter(Boolean);
    const removedPillars = new Set([...new Set(savedPillars)].slice(-3));
    for (const pillar of removedPillars) pillar.remove();
    if (!persist) return;

    const observer = new MutationObserver(records => {
        let changed = false;
        for (const record of records) {
            for (const node of record.removedNodes) {
                if (!pillarIds.has(node)) continue;
                removedPillars.add(node);
                changed = true;
            }
            for (const node of record.addedNodes) {
                if (removedPillars.delete(node)) changed = true;
            }
        }
        if (!changed) return;

        // 한 번에 여러 기둥을 지워도 가장 먼저 빠진 기둥부터 되돌립니다.
        while (removedPillars.size >= 4) {
            const oldest = removedPillars.values().next().value;
            removedPillars.delete(oldest);
            // 겹치는 기둥이 원래 순서대로 그려지도록 다음 기둥 앞에 넣습니다.
            const nextPillar = pillars.slice(pillars.indexOf(oldest) + 1)
                .find(pillar => pillar.parentNode === layer);
            layer.insertBefore(oldest, nextPillar ?? null);
        }
        saveRemovedPillars([...removedPillars].map(pillar => pillarIds.get(pillar)));
    });
    observer.observe(layer, { childList: true });
}
