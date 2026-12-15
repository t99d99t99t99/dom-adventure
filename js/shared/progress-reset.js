import { resetProgress } from "../db.js";

let resetDialog;

export function confirmProgressReset() {
    if (!resetDialog) {
        resetDialog = document.createElement("dialog");
        resetDialog.id = "progress-reset-dialog";
        resetDialog.className = "page-controls__dialog page-controls__dialog--help progress-reset-dialog";
        resetDialog.setAttribute("aria-labelledby", "progress-reset-title");
        resetDialog.setAttribute("aria-describedby", "progress-reset-message");
        resetDialog.innerHTML = `
            <header class="help-header">
                <form method="dialog">
                    <button class="page-controls__close" value="cancel" aria-label="초기화 창 닫기">×</button>
                </form>
                <h2 id="progress-reset-title">데이터 초기화</h2>
            </header>
            <form method="dialog" class="help-panel help-panel--hint" data-reset-confirm>
                <p id="progress-reset-message">저장된 진행 데이터를 모두 초기화할까요?</p>
                <div class="progress-reset-actions">
                    <button class="help-action" value="cancel" autofocus>취소</button>
                    <button class="page-controls__reset" value="reset">초기화</button>
                </div>
            </form>`;
        resetDialog.addEventListener("click", event => {
            if (event.target === resetDialog) resetDialog.close();
        });
        resetDialog.querySelector("[data-reset-confirm]").addEventListener("submit", event => {
            if (event.submitter?.value !== "reset") return;
            event.preventDefault();
            resetDialog.close();
            resetProgress();
            window.location.assign(new URL("../../index.html", import.meta.url).href);
        });
        document.body.append(resetDialog);
    }
    if (!resetDialog.open) resetDialog.showModal();
}
