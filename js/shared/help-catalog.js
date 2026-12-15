export const helpCatalog = [
    {
        id: "devtools",
        title: "개발자 도구 열기",
        description: "개발자 도구에서는 현재 페이지의 구조와 코드, 오류 기록을 볼 수 있어요. 페이지에 포커스를 둔 채 F12를 눌러 보세요. Windows에서는 Ctrl+Shift+I, Mac에서는 ⌘+⌥+I로도 열 수 있어요."
    },
    {
        id: "console",
        title: "콘솔 열기",
        description: "개발자 도구에서 콘솔(Console) 탭을 선택하세요. 탭이 숨겨져 있으면 탭 줄의 » 버튼을 눌러 찾을 수 있어요. 콘솔에서는 메시지를 읽고 입력란에 JavaScript 명령을 쓴 뒤 Enter로 실행할 수 있어요."
    },
    {
        id: "call",
        title: "함수 실행하기",
        description: "함수는 이름을 붙여 둔 동작이에요. 입력값 없이 실행할 수 있는 함수는 이름 뒤에 빈 괄호를 붙여요. 아래 칸에는 함수 이름만 넣으면 괄호가 자동으로 붙어요. 예를 들어 Snake 콘솔에서 안내한 `reportCorruption`을 칸에 넣으면 `reportCorruption()`을 복사할 수 있어요.",
        command: [{ label: "함수 이름", type: "function" }, "()"]
    },
    {
        id: "dom",
        title: "DOM 구조 살펴보기",
        description: "DOM은 현재 페이지의 요소를 나무처럼 연결한 구조예요. 개발자 도구의 요소(Elements) 탭에서 화살표를 눌러 하위 요소를 펼치면 태그 이름과 `id` 같은 속성을 볼 수 있어요."
    },
    {
        id: "lookup",
        title: "ID로 요소 찾기",
        description: "ID는 페이지에서 요소를 구별하는 이름이에요. 아래 칸에는 실제 ID만 넣으세요. 요소 이름에 붙어 있는 `#` 표시는 빼고 입력해요. 콘솔에서 결과를 펼치면 요소의 속성과 내용을 볼 수 있어요. `null`이 나오면 현재 페이지에 그 ID가 있는지, 철자와 대소문자가 맞는지 확인하세요. 예를 들어 오류 보고서의 DOM 구조에 `#snake-restore`라고 표시되어 있다면 칸에는 `snake-restore`만 넣으세요. 복사되는 명령은 `element(\"snake-restore\")`예요.",
        command: ["element(", { label: "찾을 ID" }, ")"]
    },
    {
        id: "method",
        title: "요소 전용 동작 실행하기",
        description: "첫 칸에 요소의 ID를, 두 번째 칸에 그 요소가 제공하는 동작의 이름을 넣으세요. 점과 빈 괄호는 자동으로 붙어요. 예를 들어 복구 파편에서 안내한 `snake-attacker`와 `crack`을 순서대로 넣으면 `element(\"snake-attacker\").crack()`이 완성돼요.",
        command: ["element(", { label: "대상 요소의 ID" }, ").", { label: "동작 이름", type: "method" }, "()"]
    },
    {
        id: "create",
        title: "새 요소 만들기",
        description: "`create()`는 태그 이름을 받아 새 HTML 요소를 만들어요. 빈칸에는 꺾쇠 없이 태그 이름만 입력하세요. 만든 요소가 화면에 보이려면 문서에 추가되어야 해요. 예를 들어 심연에서 안내한 태그 이름 `light-source`를 넣으면 `create(\"light-source\")`가 완성돼요.",
        command: ["create(", { label: "만들 태그 이름" }, ")"]
    },
    {
        id: "remove",
        title: "요소 제거하기",
        description: "`element()`로 대상을 찾고 뒤에 `.remove()`를 붙이면 그 요소가 문서에서 빠져요. 치울 대상에 붙어 있는 실제 ID를 빈칸에 넣으세요. 예를 들어 위협 요소를 치우려면 그 ID인 `threat`를 넣어 `element(\"threat\").remove()`를 복사하세요.",
        command: ["element(", { label: "치울 요소의 ID" }, ").remove()"]
    },
    {
        id: "rename",
        title: "요소의 ID 바꾸기",
        description: "첫 번째 칸에는 요소의 현재 ID를, 두 번째 칸에는 붙일 새 ID를 넣으세요. 변경이 적용되면 새 ID로 요소를 찾을 수 있어요. 예를 들어 두려움의 ID를 바꾸려면 첫 칸에 `fear`, 두 번째 칸에 `confidence`를 넣으세요. 복사되는 명령은 `element(\"fear\").id = \"confidence\"`예요.",
        command: ["element(", { label: "현재 ID" }, ").id = ", { label: "새 ID" }]
    },
    {
        id: "address",
        title: "주소창으로 경로 이동하기",
        description: "주소창에서 사이트 주소 뒤의 경로를 수정하고 Enter를 누르면 해당 페이지로 이동해요. 하위 폴더로 가려면 현재 경로 끝의 슬래시 뒤에 폴더 이름을 붙이세요. `/`로 시작하는 전체 경로를 받았다면 사이트 주소 뒤의 경로 부분을 바꾸세요."
    },
    {
        id: "coordinates",
        title: "ID에 좌표 넣기",
        description: "일부 요소는 ID에 위치를 나타내는 숫자를 담아요. 각 숫자가 뜻하는 방향과 기준점을 확인하고, 원래 형식을 지켜 새 ID를 적으세요. 예를 들어 근원에서 렌즈의 현재 ID가 `l_0_0`이라면 첫 칸에 `l_0_0`, 두 번째 칸에 `l_2_-1`을 넣으세요. 복사한 `element(\"l_0_0\").id = \"l_2_-1\"`을 실행하면 렌즈가 구체 중심에서 오른쪽으로 두 칸, 위로 한 칸 이동해요.",
        command: ["element(", { label: "현재 ID" }, ").id = ", { label: "좌표를 반영한 새 ID 전체" }]
    },
    {
        id: "viewport",
        title: "페이지 너비 조절하기",
        description: "브라우저 창 가장자리나 오른쪽에 붙인 개발자 도구의 왼쪽 경계를 끌면 페이지가 보이는 영역의 너비가 바뀌어요. 크기 표시의 첫 번째 숫자가 너비예요. 예를 들어 너비를 숫자로 확인하려면 `window.innerWidth`를 복사해 콘솔에 붙여넣고 Enter를 누르세요.",
        command: ["window.innerWidth"]
    },
    {
        id: "inspect",
        title: "검사 모드로 요소 찾기",
        description: "개발자 도구 왼쪽 위의 검사 모드 버튼을 누르고 페이지 위에서 마우스를 움직이면, 포인터 아래 요소의 정보가 표시돼요. 클릭하면 요소 탭에서 해당 HTML을 선택할 수 있어요."
    },
    {
        id: "sources",
        title: "소스 파일과 폴더 찾기",
        description: "개발자 도구의 소스(Sources) → 페이지(Page)에서 현재 사이트 아래의 폴더를 펼치세요. 파일을 선택하면 코드와 주석을 읽을 수 있어요."
    },
    {
        id: "argument",
        title: "함수에 값 전달하기",
        description: "함수에 전달할 값은 괄호 안에 써요. 글자를 전달할 때는 따옴표로 감싸요. 첫 칸에는 함수 이름을, 두 번째 칸에는 전달할 글을 넣으면 괄호와 따옴표가 자동으로 붙어요.",
        command: [{ label: "함수 이름", type: "function" }, "(", { label: "전달할 글" }, ")"]
    }
];
