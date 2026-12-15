import { getFirewallState, rememberPage } from "../db.js";
import { installDomGuard } from "./dom-guard.js";

export function enterFirewallStage(number, path) {
    if (getFirewallState(number) === "solved") {
        location.replace("/abyss/Y29yZQ/");
        return false;
    }
    rememberPage(path);
    installDomGuard({ protectParent: true });
    // 뒤로 가기 캐시의 방에도 다른 방에서 진행한 상태를 반영합니다.
    window.addEventListener("pageshow", event => {
        if (event.persisted) location.reload();
    });
    return true;
}

export function installLightSource(turnOn, tagName = "light-source") {
    customElements.define(tagName, class extends HTMLElement {
        constructor() {
            super();
            // 생성자가 끝난 뒤 심연과 같은 create("light-source") 입력을 처리합니다.
            queueMicrotask(() => turnOn(this));
        }
    });
}

export function inspectClue(element, getDescription) {
    element.addEventListener("game-element-inspected", () => console.info(getDescription()));
}
