import { resetProgress } from "../db.js";
import { installHelpDialog } from "./help-dialog.js";
import { installDomGuard } from "./dom-guard.js";

installDomGuard();

const gameHome = new URL("../../index.html", import.meta.url);

const controls = document.createElement("aside");
controls.className = "page-controls";
controls.setAttribute("aria-label", "공통 메뉴");
controls.innerHTML = `
    <button class="page-controls__button" type="button" aria-label="설정 열기" aria-haspopup="dialog" aria-controls="settings-dialog" title="설정">⚙</button>
    <button class="page-controls__button" type="button" aria-label="도움말 열기" aria-haspopup="dialog" aria-controls="help-dialog" title="도움말">?</button>
    <dialog class="page-controls__dialog" id="settings-dialog" aria-labelledby="settings-title">
        <form method="dialog" class="page-controls__panel">
            <button class="page-controls__close" value="close" aria-label="설정 닫기">×</button>
            <h2 id="settings-title">설정</h2>
            <button class="page-controls__reset" type="button">데이터 초기화</button>
        </form>
    </dialog>
    <dialog class="page-controls__dialog page-controls__dialog--help" id="help-dialog" aria-labelledby="help-title">
        <header class="help-header">
            <form method="dialog">
                <button class="page-controls__close" aria-label="도움말 닫기">×</button>
            </form>
            <h2 id="help-title">도움말</h2>
            <div class="help-tabs" role="tablist" aria-label="도움말">
                <button type="button" role="tab" id="help-catalog-tab" aria-controls="help-catalog" aria-selected="true">기능 도감</button>
                <button type="button" role="tab" id="help-hint-tab" aria-controls="help-hint" aria-selected="false" tabindex="-1">힌트</button>
            </div>
        </header>
        <section class="help-panel" id="help-catalog" role="tabpanel" aria-labelledby="help-catalog-tab" tabindex="0">
            <ul class="help-catalog"></ul>
        </section>
        <section class="help-panel help-panel--hint" id="help-hint" role="tabpanel" aria-labelledby="help-hint-tab" hidden>
            <p class="help-hint__prompt">힌트를 보시겠습니까?</p>
            <button class="help-action" type="button">예</button>
            <p class="help-hint__result" tabindex="-1" hidden></p>
        </section>
    </dialog>
`;
document.body.append(controls);

const [settingsButton, helpButton] = controls.querySelectorAll(".page-controls__button");
const [settingsDialog, helpDialog] = controls.querySelectorAll("dialog");
settingsButton.addEventListener("click", () => settingsDialog.showModal());
installHelpDialog(helpDialog, helpButton);
for (const dialog of [settingsDialog, helpDialog]) {
    dialog.addEventListener("click", event => {
        if (event.target === dialog) dialog.close();
    });
}
controls.querySelector(".page-controls__reset").addEventListener("click", () => {
    if (!window.confirm("저장된 진행 데이터를 모두 초기화할까요?")) return;
    resetProgress();
    window.location.assign(gameHome.href);
});
