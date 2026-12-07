import { getFirewallState } from "../db.js";
import { setFirewallProgress } from "./firewall-progress.js";
import "./palimpsest/placeholder.js";
import { restorationWord } from "./palimpsest/echo/index.js";

export function palimpsest(password) {
    if (getFirewallState(3) !== "locked") return "이미 열린 방화벽입니다.";
    if (typeof password !== "string" || password.trim().normalize() !== restorationWord) {
        return "암호가 맞지 않습니다. 소스 파일을 다시 확인하세요.";
    }
    setFirewallProgress(3, "open");
    return "기록을 복원했습니다. 세 번째 방화벽의 입장 링크가 열렸습니다.";
}

// 개발자 도구의 콘솔에서 명령을 직접 실행할 수 있게 등록합니다.
window.palimpsest = palimpsest;
