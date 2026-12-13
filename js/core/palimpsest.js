import { getFirewallState, unlockHelp } from "../db.js";
import { setDomGuardRules } from "../shared/dom-guard.js";
import { setFirewallProgress } from "./firewall-progress.js";

export function installPalimpsestEntry() {
    const firewall = document.querySelector('.firewall[data-firewall="3"]');
    const veil = document.getElementById("veil");

    firewall.addEventListener("game-element-inspected", () => {
        if (getFirewallState(3) !== "locked") return;
        unlockHelp("inspect");
        console.info("개발자 도구 왼쪽 위의 검사 모드 버튼을 누르고, 페이지 오른쪽 아래 공간을 휘저으세요.");
    });

    setDomGuardRules(veil, {
        onRemove() {
            if (getFirewallState(3) === "locked") setFirewallProgress(3, "open");
            return true;
        }
    });

    function restoreVeil() {
        if (getFirewallState(3) === "locked") {
            veil.hidden = false;
        } else {
            veil.remove();
        }
    }

    restoreVeil();
    window.addEventListener("pageshow", restoreVeil);
    window.addEventListener("storage", restoreVeil);
}
