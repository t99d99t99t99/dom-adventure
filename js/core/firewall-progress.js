import { getFirewallState, rememberPage, saveFirewallState } from "../db.js";

const gamePaths = {
    1: "abyss/Y29yZQ/YXBlcnR1cmU/entry-7c91e4b2a6d8/",
    2: "abyss/Y29yZQ/bGFieXJpbnRo/entry-3d9de2e32bd0/",
    3: "abyss/Y29yZQ/cGFsaW1wc2VzdA/entry-ef04f40ca008/",
};
const firewallLabels = { 1: "첫 번째 방화벽", 2: "두 번째 방화벽", 3: "세 번째 방화벽" };

export function setFirewallProgress(number, state) {
    saveFirewallState(number, state);
    window.dispatchEvent(new Event("firewall-progress-changed"));
}

// 미니게임이 완료되면 해당 방화벽 번호로 이 함수를 호출합니다.
export function markFirewallSolved(number) {
    setFirewallProgress(number, "solved");
}

export function enterFirewallGame(number) {
    if (getFirewallState(number) === "locked") {
        window.location.replace("/423.html");
        return false;
    }
    rememberPage(gamePaths[number]);
    return true;
}

export function watchFirewallProgress(scene, { observe = true } = {}) {
    const firewalls = scene.querySelectorAll(".firewall");

    function updateFirewalls() {
        for (const firewall of firewalls) {
            const number = firewall.dataset.firewall;
            const state = getFirewallState(number);
            firewall.classList.toggle("is-open", state === "open");
            firewall.classList.toggle("is-solved", state === "solved");
            // 렌즈 속 복제본에는 입장 링크를 붙이지 않습니다.
            if (firewall.parentNode !== scene) continue;
            if (state === "locked") {
                firewall.removeAttribute("href");
                firewall.setAttribute("aria-label", firewallLabels[number]);
            } else {
                firewall.href = `/${gamePaths[number]}`;
                firewall.setAttribute("aria-label", `${firewallLabels[number]}에 입장`);
            }
        }
    }

    updateFirewalls();
    if (!observe) return;
    // 뒤로 가기로 돌아온 경우와 같은 사이트의 다른 탭에서 해결한 경우를 반영합니다.
    window.addEventListener("pageshow", updateFirewalls);
    window.addEventListener("storage", updateFirewalls);
    window.addEventListener("firewall-progress-changed", updateFirewalls);
}
