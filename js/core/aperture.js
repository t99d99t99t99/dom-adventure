import { getFirewallState } from "../db.js";
import { setFirewallProgress } from "./firewall-progress.js";

const requiredWidth = 777;
const requiredWait = 7770;
export function installApertureEntry() {
    let previousWidth;
    let previousHeight;
    let timer;

    function watchViewport() {
        if (getFirewallState(1) !== "locked") {
            window.clearTimeout(timer);
            previousWidth = undefined;
            previousHeight = undefined;
            return;
        }
        const width = window.innerWidth;
        const height = window.innerHeight;
        if (width === previousWidth && height === previousHeight) return;
        previousWidth = width;
        previousHeight = height;
        window.clearTimeout(timer);

        // 너비가 맞더라도 높이까지 멈춘 시점부터 기다립니다.
        if (width !== requiredWidth) return;
        timer = window.setTimeout(() => {
            if (window.innerWidth !== width || window.innerHeight !== height || getFirewallState(1) !== "locked") return;
            setFirewallProgress(1, "open");
        }, requiredWait);
    }

    window.addEventListener("resize", watchViewport);
    window.addEventListener("pageshow", watchViewport);
    window.addEventListener("storage", watchViewport);
    window.addEventListener("firewall-progress-changed", watchViewport);
    watchViewport();
}
