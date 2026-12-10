import { resetProgress } from "../db.js";

const gameHome = new URL("../../index.html", import.meta.url);

const controls = document.createElement("aside");
controls.className = "page-controls";
controls.setAttribute("aria-label", "공통 메뉴");
controls.innerHTML = `
    <button class="page-controls__button" type="button" aria-label="설정 열기" aria-haspopup="dialog" aria-controls="settings-dialog" title="설정">⚙</button>
    <button class="page-controls__button" type="button" aria-label="도움말 (준비 중)" title="도움말 (준비 중)">?</button>
    <dialog class="page-controls__dialog" id="settings-dialog" aria-labelledby="settings-title">
        <form method="dialog" class="page-controls__panel">
            <button class="page-controls__close" value="close" aria-label="설정 닫기">×</button>
            <h2 id="settings-title">설정</h2>
            <button class="page-controls__reset" type="button">데이터 초기화</button>
        </form>
    </dialog>
`;
document.body.append(controls);

const [settingsButton, helpButton] = controls.querySelectorAll(".page-controls__button");
const dialog = controls.querySelector("dialog");
settingsButton.addEventListener("click", () => dialog.showModal());
helpButton.addEventListener("click", () => {});
dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
});
controls.querySelector(".page-controls__reset").addEventListener("click", () => {
    if (!window.confirm("저장된 진행 데이터를 모두 초기화할까요?")) return;
    resetProgress();
    window.location.assign(gameHome.href);
});
