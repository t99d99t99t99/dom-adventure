import { setDomGuardRules } from "./dom-guard.js";

export const roomPreviewReady = "labyrinth-room-ready";

export function drawRoomTrail(directions) {
    const trail = document.createElement("div");
    trail.className = "labyrinth-room-trail";
    trail.setAttribute("aria-hidden", "true");
    for (const direction of new Set(directions)) {
        const branch = document.createElement("span");
        branch.className = "labyrinth-trail-branch";
        branch.dataset.direction = direction;
        trail.append(branch);
    }
    document.body.prepend(trail);
    return trail;
}

export function travelFromRoom({ page, trail, previousPath, direction, reverse, fromCore, onArrival }) {
    if (!previousPath || matchMedia("(prefers-reduced-motion: reduce)").matches) {
        onArrival?.();
        return;
    }

    const previous = document.createElement("iframe");
    previous.className = fromCore ? "labyrinth-travel-preview is-core" : "labyrinth-travel-preview";
    previous.title = "이전 방";
    previous.inert = true;
    previous.tabIndex = -1;
    previous.setAttribute("aria-hidden", "true");
    const readyMessage = fromCore ? "labyrinth-core-ready" : roomPreviewReady;
    const horizontal = direction === "east" || direction === "west";
    const axis = horizontal ? "x" : "y";
    const lane = document.createElement("span");
    lane.className = "labyrinth-travel-line";
    lane.dataset.direction = direction;
    lane.setAttribute("aria-hidden", "true");
    let finished = false;
    for (const element of [previous, lane]) {
        setDomGuardRules(element, { onRemove: () => finished });
    }

    page.classList.add("is-waiting-for-room");
    page.inert = true;
    document.body.classList.add("is-travelling");

    function finish() {
        finished = true;
        page.classList.remove("is-waiting-for-room");
        document.body.classList.remove("is-travelling", "is-camera-moving");
        delete document.body.dataset.travelAxis;
        page.inert = false;
        previous.remove();
        lane.remove();
        onArrival?.();
    }

    function receivePreview(event) {
        if (event.origin !== location.origin || event.source !== previous.contentWindow ||
            event.data !== readyMessage) return;
        clearTimeout(deadline);
        window.removeEventListener("message", receivePreview);

        const previousDocument = previous.contentDocument;
        const hasBranch = (layer, side) => layer.querySelector(`.labyrinth-trail-branch[data-direction="${side}"]`);
        const coreTrail = fromCore ? previousDocument.querySelector(".core-north-trail") : null;
        const hasConnection = (coreTrail || hasBranch(previousDocument, direction)) && hasBranch(trail, reverse);
        if (!hasConnection) {
            finish();
            return;
        }

        // SVG의 128px 주기에 맞춥니다. 미궁의 선은 방 중앙을, 근원의 선은 지도 위쪽 끝을 기준으로 그립니다.
        const trailRepeat = 128;
        const viewport = horizontal ? innerWidth : innerHeight;
        const sign = direction === "north" || direction === "west" ? -1 : 1;
        const phase = coreTrail
            ? viewport / 2 - (previous.getBoundingClientRect().top + coreTrail.getBoundingClientRect().bottom)
            : 0;
        const distance = Math.ceil((viewport * 1.8 - phase) / trailRepeat) * trailRepeat + phase;
        const translation = offset => horizontal ? `translateX(${offset}px)` : `translateY(${offset}px)`;
        const timing = { duration: 2250, delay: 360, easing: "cubic-bezier(.45, .04, .21, 1)", fill: "both" };
        const arrival = [{ transform: translation(sign * distance) }, { transform: translation(0) }];
        const incoming = page.animate(arrival, timing);
        const branches = trail.animate(arrival, timing);
        const outgoing = previous.animate(
            [{ transform: translation(0) }, { transform: translation(-sign * distance) }], timing);

        // 방을 통과하는 축만 한 줄로 잇고, 다른 갈래는 각 방과 함께 이동시킵니다.
        const extension = Math.ceil(viewport / trailRepeat) * trailRepeat;
        const behind = hasBranch(previousDocument, reverse) ? extension : 0;
        const ahead = hasBranch(trail, direction) ? extension : 0;
        lane.style.height = `${behind + distance + ahead}px`;
        lane.style.backgroundPositionY = `${behind + phase}px`;
        const lanePosition = offset => horizontal
            ? `calc(-50% + ${offset}px) 0px`
            : `-50% ${offset}px`;
        document.body.prepend(lane);
        const path = lane.animate([
            { translate: lanePosition(-sign * behind) },
            { translate: lanePosition(-sign * (behind + distance)) },
        ], timing);
        document.body.dataset.travelAxis = axis;
        if (!fromCore) previousDocument.body.dataset.travelAxis = axis;
        previous.classList.add("is-ready");
        document.body.classList.add("is-camera-moving");
        page.classList.remove("is-waiting-for-room");
        const animations = [incoming, branches, outgoing, path];
        void Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
            for (const animation of animations) animation.cancel();
            finish();
        });
    }

    // 이전 방을 읽을 수 없는 경우에도 현재 방에 들어갈 수 있습니다.
    const deadline = window.setTimeout(() => {
        window.removeEventListener("message", receivePreview);
        finish();
    }, 1700);
    window.addEventListener("message", receivePreview);
    previous.src = `/${previousPath}?labyrinth-preview`;
    document.body.append(previous);
}
