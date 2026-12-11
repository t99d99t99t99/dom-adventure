import { loadUnlockedHelp, loadViewedHelp, saveViewedHelp } from "../db.js";
import { helpCatalog } from "./help-catalog.js";
import { getHelpHint } from "./help-hints.js";

function appendText(parent, text, breakSentences = false) {
    text.split("`").forEach((part, index) => {
        if (index % 2 === 0) {
            if (!breakSentences) {
                parent.append(part);
                return;
            }
            part.replace(/([.!?] )/g, "$1\n").split("\n").forEach((line, lineIndex) => {
                if (lineIndex > 0) parent.append(document.createElement("br"));
                parent.append(line);
            });
        } else {
            const code = document.createElement("code");
            code.textContent = part;
            parent.append(code);
        }
    });
}

const identifierPattern = /^[$_\p{ID_Start}][$\u200c\u200d\p{ID_Continue}]*(?:\.[$_\p{ID_Start}][$\u200c\u200d\p{ID_Continue}]*)*$/u;

function createCommand(parts) {
    const container = document.createElement("div");
    container.className = "help-command";
    const template = document.createElement("div");
    template.className = "help-command__template";
    const fields = parts.map(part => {
        if (typeof part === "string") {
            template.append(part);
            return () => part;
        }
        const input = document.createElement("input");
        input.type = "text";
        input.placeholder = part.label;
        input.setAttribute("aria-label", part.label);
        input.autocomplete = "off";
        input.spellcheck = false;
        if (part.type) template.append(input);
        else template.append('"', input, '"');
        return () => {
            const value = input.value.trim();
            if (!value) return null;
            if (!part.type) return JSON.stringify(value);
            if (!identifierPattern.test(value) || (part.type === "method" && value.includes("."))) return null;
            return value;
        };
    });

    const copy = document.createElement("button");
    copy.type = "button";
    copy.className = "help-action";
    copy.textContent = "복사";
    const status = document.createElement("p");
    status.className = "help-command__status";
    status.setAttribute("role", "status");
    const manual = document.createElement("textarea");
    manual.readOnly = true;
    manual.hidden = true;
    manual.rows = 2;
    manual.setAttribute("aria-label", "복사할 명령어");

    function updateCopyButton() {
        copy.disabled = fields.some(read => read() === null);
        manual.hidden = true;
        status.textContent = "";
    }
    template.addEventListener("input", updateCopyButton);
    updateCopyButton();

    copy.addEventListener("click", async () => {
        const values = fields.map(read => read());
        if (values.includes(null)) return;
        const command = values.join("");
        try {
            await navigator.clipboard.writeText(command);
            status.textContent = "명령어를 복사했어요.";
        } catch {
            manual.value = command;
            manual.hidden = false;
            manual.select();
            status.textContent = "선택된 명령어를 Ctrl+C 또는 ⌘+C로 복사해 주세요.";
        }
    });
    container.append(template, copy, status, manual);
    return container;
}

function createCatalogRow(entry, unlocked) {
    const row = document.createElement("li");
    row.className = "help-catalog__row";
    if (!unlocked) {
        row.classList.add("help-catalog__row--locked");
        row.textContent = "???";
        return row;
    }

    const title = document.createElement("h3");
    title.textContent = entry.title;
    const badge = document.createElement("span");
    badge.className = "help-catalog__new";
    badge.textContent = "New";
    title.append(badge);
    const description = document.createElement("p");
    appendText(description, entry.description);
    row.append(title, description);
    if (entry.command) row.append(createCommand(entry.command));
    return row;
}

export function installHelpDialog(dialog, button) {
    const tabs = [...dialog.querySelectorAll('[role="tab"]')];
    const [catalogPanel, hintPanel] = tabs.map(tab => dialog.querySelector(`#${tab.getAttribute("aria-controls")}`));
    const list = catalogPanel.querySelector(".help-catalog");
    const hintButton = hintPanel.querySelector("button");
    const hintPrompt = hintPanel.querySelector(".help-hint__prompt");
    const hint = hintPanel.querySelector(".help-hint__result");
    const rows = new Map();
    let previousView = new Set();
    let currentView = new Set();

    function renderCatalog() {
        const unlocked = loadUnlockedHelp();
        const available = helpCatalog.filter(entry => unlocked.has(entry.id));
        const locked = helpCatalog.filter(entry => !unlocked.has(entry.id));
        const displayed = new Set(available.map(entry => entry.id));

        for (const [index, entry] of [...available, ...locked].entries()) {
            const isUnlocked = displayed.has(entry.id);
            let record = rows.get(entry.id);
            if (!record || record.unlocked !== isUnlocked) {
                record = { row: createCatalogRow(entry, isUnlocked), unlocked: isUnlocked };
                rows.get(entry.id)?.row.remove();
                rows.set(entry.id, record);
            }
            if (isUnlocked) record.row.querySelector(".help-catalog__new").hidden = previousView.has(entry.id);
            if (list.children[index] !== record.row) list.insertBefore(record.row, list.children[index] ?? null);
        }

        if (currentView.size !== displayed.size || [...displayed].some(id => !currentView.has(id))) {
            saveViewedHelp(displayed);
        }
        currentView = displayed;
    }

    function selectTab(index, focus = true) {
        const panels = [catalogPanel, hintPanel];
        tabs.forEach((tab, position) => {
            const selected = index === position;
            tab.setAttribute("aria-selected", String(selected));
            tab.tabIndex = selected ? 0 : -1;
            panels[position].hidden = !selected;
        });
        if (index === 0) {
            previousView = loadViewedHelp();
            currentView = previousView;
            renderCatalog();
        } else {
            hintPrompt.hidden = false;
            hintButton.hidden = false;
            hint.hidden = true;
        }
        if (focus) tabs[index].focus();
    }

    button.addEventListener("click", () => {
        selectTab(0, false);
        dialog.showModal();
        tabs[0].focus();
    });

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => {
            if (tab.getAttribute("aria-selected") !== "true") selectTab(index);
        });
        tab.addEventListener("keydown", event => {
            const destinations = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: tabs.length - 1 };
            if (!Object.hasOwn(destinations, event.code)) return;
            event.preventDefault();
            if (destinations[event.code] !== index) selectTab(destinations[event.code]);
        });
    });

    hintButton.addEventListener("click", () => {
        hint.replaceChildren();
        appendText(hint, getHelpHint(), true);
        hintPrompt.hidden = true;
        hintButton.hidden = true;
        hint.hidden = false;
        hint.focus();
    });

    // 도움말 입력칸이나 탭에서 누른 방향키를 게임 조작으로 전달하지 않습니다.
    dialog.addEventListener("keydown", event => event.stopPropagation());
    function refreshVisibleCatalog() {
        if (dialog.open && !catalogPanel.hidden) renderCatalog();
    }
    window.addEventListener("help-unlocked", refreshVisibleCatalog);
    window.addEventListener("storage", refreshVisibleCatalog);
}
