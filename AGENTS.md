## Input
* Use `event.code` instead of `event.key` unless if you really need to distinguish the language of the typed character.

## Code Structure
* This game requires the players to explore the source code of the game itself.
* To enable the players to do that, you must be extra careful to make the code as human-friendly and readable as possible.
* This game is in korean. Write comments in source codes in Korean.

## 진행 상황 저장

* 진행 상황은 `localStorage`에 저장합니다. 키와 값의 정의, 인코딩, 읽기와 쓰기는 `js/db.js`에 모으고, 각 페이지는 그 모듈의 함수를 사용합니다.
* 완료 여부나 방화벽의 잠금·열림·해결처럼 값이 정해진 상태에는 서로 다른 고정 난독화 값을 사용합니다. 좌표나 목록에는 기존 데이터 인코딩을 사용합니다. 기존 저장 기록을 읽을 수 있도록 이미 배포된 키와 값은 유지합니다.
* 퍼즐 풀이로 인정되는 상태 전환이 일어나는 시점에 저장합니다. 페이지를 열면 저장 기록으로 DOM, 단서, 입장 가능 여부를 복원하고, 완료 연출을 다시 기다릴 필요가 없게 합니다. 저장 기록이 없거나 형식이 잘못되면 해당 퍼즐의 기본 상태로 시작합니다.
* 방화벽이 열릴 때는 `js/core/firewall-progress.js`의 `setFirewallProgress(번호, "open")`을, 미니게임을 해결했을 때는 `markFirewallSolved(번호)`를 호출합니다.
* 새 게임 페이지는 `js/db.js`의 이어서 하기 목록에 등록하고, 초기화 중에 `rememberPage()`를 호출합니다. 입장 조건이 있는 페이지는 입장이 확인된 뒤 기록합니다. 첫 진입 페이지와 `report.html`에서는 마지막 방문 페이지를 갱신하지 않습니다.
