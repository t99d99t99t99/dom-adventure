import { getFirewallState, hasProgress, unlockHelp } from "../db.js";
import { corePillars } from "../core/pillars.js?v=preview";

const abyssBarriers = [
    ["abyssDarkness", '`darkness`를 조사해서 어둠을 밝히려면 무엇을 만들어야 하는지 알아보세요.'],
    ["abyssThreat", '콘솔에서 `threat`를 조사해 보세요. 길을 막고 있는 위협을 어떻게 치울 수 있을까요?'],
    ["abyssFear", '`fear`의 단서를 읽어 보세요. 두려움을 자신감으로 바꾸려면 이 요소에 어떤 이름을 붙여야 할까요?']
];

const firewallHints = {
    1: "이제 드러난 요소를 콘솔에서 조사해 보세요. 그런 다음 개발자 도구를 브라우저 오른쪽에 붙이고 왼쪽 경계를 드래그해 보세요. 조사해서 나온 안내에 따라 방화벽에 적힌 너비에 맞추고 잠시 기다리면 돼요.",
    2: "두 번째 방화벽을 조사해 보면 미로 입구의 경로가 적혀 있어요. 주소창에서 사이트 주소 뒤의 경로를 그 경로로 바꿔 보세요.",
    3: "이제 드러난 요소를 콘솔에서 조사해 보세요. 그런 다음 개발자 도구에서 “소스” 탭을 열고, 방화벽에 적힌 경로를 따라 폴더를 펼쳐 보세요. 암호를 찾으면 방화벽이 알려 준 명령어로 콘솔에 입력해 보세요."
};
const noHint = "이 화면에서 볼 수 있는 힌트가 없어요.";

let showedAbyssIntroduction = false;
let apertureHint;

export function setApertureHint(getHint) {
    apertureHint = getHint;
}

function abyssHint() {
    const remaining = abyssBarriers.filter(([record]) => !hasProgress(record));
    if (remaining.length === 0) {
        return "가운데 요소의 이름이 `core`로 바뀌었어요. 콘솔에서 이 요소를 조사하면 다음에 어디로 가야 할지 알 수 있어요.";
    }
    if (!showedAbyssIntroduction && remaining.length === abyssBarriers.length) {
        showedAbyssIntroduction = true;
        return '장벽에 적힌 이름은 각 요소의 id예요. 콘솔에서 각각 조사해 보세요. 예를 들어 `darkness` 요소는 콘솔에 `element("darkness")`라고 입력하면 조사할 수 있어요.';
    }
    const [, hint] = remaining[0];
    return hint;
}

function coreHint(scene) {
    const firewalls = [...scene.querySelectorAll(":scope > [data-firewall]")];
    const lens = scene.querySelector(".core-lens");
    const illuminated = firewalls.find(wall => wall.dataset.illuminated === "true" &&
        getFirewallState(wall.dataset.firewall) !== "solved");
    const firstOpen = firewalls.find(wall => getFirewallState(wall.dataset.firewall) === "open");
    const remainingPillars = wall => corePillars[wall.dataset.firewall].filter(id => document.getElementById(id));
    const firstLocked = firewalls.filter(wall => getFirewallState(wall.dataset.firewall) === "locked")
        .sort((a, b) => remainingPillars(a).length - remainingPillars(b).length)[0];
    // Aperture는 입장할 수 있는 미니게임이 있으므로 열리면 우선 안내합니다.
    const aperture = firstOpen?.dataset.firewall === "1" ? firstOpen : null;
    const target = illuminated ?? aperture ?? firstLocked ?? firstOpen;
    if (!target) return noHint;

    const number = target.dataset.firewall;
    if (getFirewallState(number) === "open") {
        return "푸른색으로 바뀐 방화벽을 눌러 들어가 보세요.";
    }
    if (remainingPillars(target).length) {
        return '보라색 기둥이 방화벽을 가리고 있어요. 기둥에 적힌 id를 보고, 조사할 방화벽 앞의 기둥부터 콘솔에서 치워 보세요. 예를 들어 `pillar_1` 요소는 콘솔에 `element("pillar_1")`라고 입력하면 치울 수 있어요.';
    }
    if (target !== illuminated) {
        unlockHelp("coordinates");
        const id = scene.querySelector(".lens-id-label").textContent || lens?.id;
        const hint = '이제 푸른 렌즈를 방화벽 쪽으로 옮겨 보세요. 렌즈 id의 두 숫자를 바꾸면 가로와 세로로 움직일 수 있어요. 예를 들어 렌즈를 (10, 5)로 옮기고 싶다면 콘솔에 `element("${현재 렌즈 id}").id = "l_10_5"`라고 입력하면 돼요.';
        return hint.replace('"${현재 렌즈 id}"', () => JSON.stringify(id));
    }
    return firewallHints[number];
}

export function getHelpHint() {
    if (document.querySelector("#game-board") && !document.querySelector("#report-title")) {
        if (document.body.classList.contains("glitch-screen")) {
            return '개발자 도구 우측 상단에서 "콘솔"이라고 적힌 탭을 찾아서 열어요. 만약 개발자 도구의 폭이 좁아서 "콘솔" 탭이 안 보인다면, "요소" 옆에 있는 `»` 버튼을 누르거나 개발자 도구의 폭을 조절해서 찾을 수 있어요. 콘솔에서 지시하는 명령어를 입력하면 계속 진행할 수 있어요!';
        }
        if (!document.getElementById("error-message").hidden) return "F12를 눌러서 개발자 도구를 열어 보세요!";
        return "Snake 게임을 계속 플레이 해 봅시다! 벽이나 몸통에 부딪히지 말고 오래 버티는 것을 목표로 해 봐요!";
    }
    if (document.querySelector("#report-title")) {
        if (hasProgress("attackerCracked")) return "화면이 깨지고 나타난 오른쪽 아래의 버튼을 눌러 보세요.";
        if (document.getElementById("dom-inspector").hidden) return "분석이 끝나면 “문제 해결사 불러오기”를 눌러 보세요.";
        if (document.getElementById("snake-restore").hasAttribute("data-inspected")) {
            return '개발자 도구에서 알려준 명령어 `element("snake-restore")`를 입력해서 콘솔에서 복구 파편을 조사해 보세요.';
        }
        return "그래프를 탐색해서 어딘가 색깔이 다른 요소들을 놀러 보세요.";
    }
    if (document.querySelector("#abyss-grid")) return abyssHint();
    const core = document.querySelector(".core-scene.is-ready");
    if (core) return coreHint(core);

    const labyrinthStop = document.querySelector("[data-labyrinth-stop]")?.dataset.labyrinthStop;
    if (labyrinthStop === "entrance") return "화면에 적힌 폴더 이름을 주소 끝의 슬래시 뒤에 덧붙이고 Enter를 눌러 보세요.";
    if (labyrinthStop === "exit") return "“심연의 근원으로 돌아가기”를 눌러 보세요. 근원에 돌아가면 두 번째 방화벽이 열려 있어요.";
    if (document.querySelector("#aperture-world")) return apertureHint?.() ?? noHint;
    if (document.querySelector(".play-link")) return "우선 Snake 게임을 시작해 볼까요?";
    return noHint;
}
