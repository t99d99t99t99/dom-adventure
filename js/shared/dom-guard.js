// 게임에서 정답으로 허용된 조작만 남기고 DOM 삭제와 id 변경을 복구합니다.
const page = location.pathname;
const originals = new Map();
const rules = new WeakMap();
const options = { childList: true, subtree: true, attributes: true, attributeFilter: ["id"] };
let started = false;
let restoreMoves = false;

export function setDomGuardRules(element, elementRules) {
    rules.set(element, elementRules);
}

export function setGameId(element, id) {
    const original = originals.get(element);
    if (original) original.id = id;
    if (element.id !== id) element.id = id;
}

function remember(element) {
    if (!element.isConnected || element.parentElement?.closest("#help-dialog")) return;
    if (!originals.has(element)) {
        originals.set(element, {
            parent: element.parentNode,
            next: element.nextSibling,
            id: element.getAttribute("id")
        });
    }
}

function allowedRemoval(element) {
    if (page === "/report.html") {
        return (element.id === "barrier" && document.body.classList.contains("attacker-cracked"))
            || element.id === "repair-button";
    }
    if (element.matches(".thorn-pillar, .aperture-stone, .aperture-key, .aperture-lock, .labyrinth-previous")) return true;
    return false;
}

function allowedId(element) {
    // 조리개의 레벨 코드가 벨트 좌표를 검증하고 잘못된 값을 복구합니다.
    if (element.matches(".aperture-belt-group")) return true;
    if (element.matches(".core-lens")) return /^l_-?\d+_-?\d+$/.test(element.id);
    return false;
}

export function installDomGuard({ protectParent = false } = {}) {
    if (protectParent) restoreMoves = true;
    if (started) return;
    started = true;
    for (const element of document.querySelectorAll("*")) remember(element);
    observer.observe(document, options);
}

const observer = new MutationObserver(records => {
    observer.disconnect();
    try {
        reconcile(records);
    } finally {
        observer.observe(document, options);
    }
});

function reconcile(records) {
    const idChanges = new Set(records.filter(record => record.type === "attributes").map(record => record.target));
    for (const record of records) {
        if (record.type !== "childList") continue;
        for (const node of record.addedNodes) {
            if (node.nodeType !== Node.ELEMENT_NODE) continue;
            remember(node);
            for (const descendant of node.querySelectorAll("*")) remember(descendant);
        }
    }
    const removed = new Set(records.flatMap(record => record.type === "childList" ? [...record.removedNodes] : [])
        .filter(node => node.nodeType === Node.ELEMENT_NODE));
    let removalBlocked = false;
    let idChangeBlocked = false;

    // 이동도 금지하는 페이지에서는 부모부터 복원한 뒤 퍼즐 요소의 삭제를 판정합니다.
    const candidates = restoreMoves && removed.size ? originals.keys() : removed;
    for (const element of candidates) {
        const original = originals.get(element);
        if (!original?.parent?.isConnected || element.parentNode === original.parent) continue;
        if (element.isConnected && !restoreMoves) continue;
        if (!element.isConnected && rules.get(element)?.onRemove?.()) continue;
        if (allowedRemoval(element)) continue;
        const next = original.next?.parentNode === original.parent ? original.next : null;
        original.parent.insertBefore(element, next);
        removalBlocked = true;
    }
    for (const element of idChanges) {
        const original = originals.get(element);
        if (!original || element.getAttribute("id") === original.id) continue;
        if (rules.get(element)?.onIdChange?.(element.id) || allowedId(element)) continue;
        if (original.id === null) element.removeAttribute("id");
        else element.setAttribute("id", original.id);
        idChangeBlocked = true;
    }
    if (removalBlocked) console.error("오류: 이 객체를 제거할 수 있는 권한이 없습니다.");
    if (idChangeBlocked) console.error("오류: 이 객체의 id를 변경할 수 없습니다.");
}
