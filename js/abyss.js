import "./abyss-background.js";
import { hasProgress, rememberPage, saveProgress, unlockHelp } from "./db.js";
import { installDomGuard, setDomGuardRules, setGameId } from "./shared/dom-guard.js";

rememberPage("abyss/");

const grid = document.querySelector("#abyss-grid");
const darkness = document.querySelector("#darkness");
const threat = document.querySelector("#threat");
const fear = document.querySelector("#fear");
const resolved = { darkness: false, threat: false, fear: false };
let escapeFound = false;

console.info("공격자 해체 시도 중 오류로 인해 심연에 갇혔습니다. element() 함수를 사용하여 탈출구를 조사하십시오");
unlockHelp("lookup");
for (const [node, entry] of [[darkness, "create"], [threat, "remove"], [fear, "rename"]]) {
    node.addEventListener("game-element-inspected", () => unlockHelp(entry));
}

function checkEscape(restored = false) {
    if (escapeFound || !Object.values(resolved).every(Boolean)) return;
    escapeFound = true;
    const root = document.querySelector("#abyss-root");
    setGameId(root, "core");
    function revealCoreHint() {
        root.setAttribute("aria-label", "열린 심연의 근원, core");
        root.dataset.hint = "심연의 근원을 찾았습니다. 주소창의 `/abyss/` 뒤에 `Y29yZQ`을 추가로 입력하여 계속하십시오.";
        root.querySelector("#core-description").textContent = root.dataset.hint;
        unlockHelp("address");
    }

    // 저장 기록으로 열린 근원은 애니메이션을 기다리지 않고 조사할 수 있습니다.
    if (restored) revealCoreHint();
    else root.addEventListener("transitionend", (event) => {
        if (event.target === root && event.propertyName === "width") revealCoreHint();
    });
    document.body.classList.add("abyss-resolved");
}

function resolveDarkness(light, restored = false) {
    if (resolved.darkness) return;
    light.id = "light-source";
    light.setAttribute("role", "img");
    light.setAttribute("aria-label", "어둠을 밝히는 빛");
    grid.append(light);
    darkness.classList.add("is-resolved");
    const message = "빛이 어둠 속의 길을 밝혔습니다. darkness는 해결되었습니다.";
    darkness.dataset.hint = message;
    darkness.querySelector(".node-hint").textContent = message;
    resolved.darkness = true;
    document.body.classList.add("darkness-resolved");
    if (!restored) {
        saveProgress("abyssDarkness");
        console.info(message);
        checkEscape();
    }
}

function resolveThreat(restored = false) {
    if (resolved.threat) return;
    threat.remove();
    resolved.threat = true;
    document.body.classList.add("threat-resolved");
    if (!restored) {
        saveProgress("abyssThreat");
        console.info("위협이 제거되었습니다.");
    }
}

function resolveFear(restored = false) {
    if (resolved.fear) return;
    setGameId(fear, "confidence");
    fear.querySelector(".node-name").textContent = "confidence";
    const message = "두려움이 자신감으로 바뀌었습니다.";
    fear.dataset.hint = message;
    fear.querySelector(".node-hint").textContent = message;
    fear.classList.add("is-resolved");
    resolved.fear = true;
    document.body.classList.add("fear-resolved");
    if (!restored) {
        saveProgress("abyssFear");
        console.info(message);
    }
}

class LightSource extends HTMLElement {
    constructor() {
        super();
        // 생성자가 끝난 뒤 배치하므로 create()는 네이티브 DOM 생성과 동일하게 동작합니다.
        queueMicrotask(() => resolveDarkness(this));
    }
}

customElements.define("light-source", LightSource);

setDomGuardRules(threat, {
    onRemove() {
        resolveThreat();
        checkEscape();
        return true;
    }
});
setDomGuardRules(fear, {
    onIdChange(id) {
        if (id !== "confidence") return false;
        resolveFear();
        checkEscape();
        return true;
    }
});

if (hasProgress("abyssDarkness")) {
    const light = document.createElement("light-source");
    resolveDarkness(light, true);
}
if (hasProgress("abyssThreat")) resolveThreat(true);
if (hasProgress("abyssFear")) resolveFear(true);
checkEscape(true);
installDomGuard({ protectParent: true });
