# ⚠️ 스포일러 경고

**이하의 내용은 DOM Adventure의 스포일러 요소를 포함하고 있습니다. 먼저 게임을 플레이하고 싶다면 여기서 읽기를 멈춰 주세요.**

<br><br><br><br><br><br>
<br><br><br><br><br><br>
<br><br><br><br><br><br>
<br><br><br><br><br><br>
<br><br><br><br><br><br>
<br><br><br><br><br><br>
<br><br><br><br><br><br>
<br><br><br><br><br><br>

## 프로젝트 구조

DOM Adventure는 HTML, CSS, JavaScript로 만든 정적 웹게임입니다. 각 레벨은 독립된 HTML 페이지이며, 플레이어는 콘솔이나 요소·소스 탭에서 실제 문서를 조사하며 진행합니다.

| 위치 | 역할 |
| --- | --- |
| [`index.html`](index.html), [`snake.html`](snake.html), [`report.html`](report.html) | 타이틀과 이어하기, Snake, 오류 진단 튜토리얼 |
| [`abyss/`](abyss/index.html), [`abyss/Y29yZQ/`](abyss/Y29yZQ/index.html) | 심연의 세 장벽과 근원 장면, 방화벽 입구와 미니게임 페이지 |
| [`js/core/`](js/core/), [`js/shared/`](js/shared/) | 근원의 렌즈·기둥·방화벽 동작과 `element()` 등 여러 페이지에서 쓰는 도구 |
| [`js/db.js`](js/db.js) | `localStorage`에 레벨 진행과 방화벽 상태, 렌즈 위치, 사라진 기둥, 마지막 페이지를 저장하고 복원 |
| [`css/`](css/), [`assets/`](assets/), [`tools/`](tools/) | 화면 스타일, 이미지·오디오, 전선 경로와 지도 이미지를 만드는 Python 도구 |
| [`404.html`](404.html), [`423.html`](423.html) | 찾을 수 없는 페이지와 잠긴 방화벽을 보여주는 오류 화면. 글리치 효과는 [`js/error-screen.js`](js/error-screen.js)에서 공유합니다. |

## 레벨 흐름

1. **타이틀 → Snake** — 게임을 시작하거나 저장된 페이지에서 이어서 진행합니다. Snake에서 오류가 발생하면 콘솔 안내가 오류 보고서로 연결됩니다.
2. **오류 보고서 → 심연** — DOM 요소를 찾고 제거하는 방법을 익힌 뒤 심연으로 들어갑니다.
3. **심연 → 근원** — 어둠, 위협, 두려움의 세 장벽을 해결하면 [`abyss/Y29yZQ/`](abyss/Y29yZQ/index.html)가 열립니다.
4. **근원 → 방화벽 입장 퍼즐** — 렌즈를 비춰 방화벽의 ID와 힌트를 조사하고, 각 조건을 충족해 별도의 미니게임 페이지로 들어갑니다.

| 방화벽 | 입장 퍼즐 |
| --- | --- |
| **Aperture** | 브라우저 뷰포트 너비를 맞추고 일정 시간 유지합니다. |
| **Labyrinth** | [미로 입구](abyss/Y29yZQ/bGFieXJpbnRo/index.html)의 단서를 따라 주소창에서 디렉터리를 이동합니다. |
| **Veil** | 근원에서 세 번째 방화벽을 조사하고, 개발자 도구의 검사 모드로 오른쪽 아래의 투명한 장막을 찾아 제거합니다. |

세 방화벽 본편을 해결하면 각각의 완료 상태가 근원에 저장됩니다.

- **Aperture**에서는 뱀을 움직여 셔터와 벨트의 틈을 통과하고 열쇠를 모읍니다.
- **Labyrinth**에서는 주소창으로 방 사이를 이동합니다. 동쪽 스위치 조합을 맞추고 중계실에서 받은 번개로 블록 세 개를 켜면 문이 열립니다. 안의 목표물을 클릭하면 완료됩니다. 서쪽 조명은 제2기록실의 조합 단서를 밝힙니다.
- **Veil**에서는 덮개를 걷고 십자 틀을 옮겨 끊긴 선을 잇습니다. 세 파편의 ID 좌표를 바꿔 맞물리게 하면 그 자리에 목표물이 나타납니다. 목표물을 클릭하면 흡수 연출 후 근원으로 돌아갑니다.

[`demo-ending.html`](demo-ending.html)은 별도의 데모 엔딩 화면입니다.
