// 고정된 진행 상태는 이름이 드러나지 않는 키와 값으로 기록합니다.
const progressRecords = {
    snakeError: {
        key: "eb89ab6bd057c3b687334bceb9b3c5669606c1192d219374",
        value: "0a255e6034d0a53126dd92231225c107cb89cc2005291373",
    },
    snakeGlitch: {
        key: "07789f662e31b0f74e27d5e365956c7679ab8835770de206",
        value: "bf88a8825f43452ae8fad90767558f0c5361d27411d48026",
    },
    attackerCracked: {
        key: "a3b45573b6d5c26e3f80fa84fb484b6d74a44063a7e386b0",
        value: "8f1147afb0eb8d9de64f9ba73f2733aadf5d792916827764",
    },
    abyssDarkness: {
        key: "7dae632a28facd98e6e7a12760f7a4113efe1a88fde8970e",
        value: "bbd97574a3cf5058f442582e4a7da88c828bf84c262b2275",
    },
    abyssThreat: {
        key: "8e37e3799fa12a6c130364587dd3423b83c6d7c1fbb78f3a",
        value: "cc1591b4b19c4b556f3522028eb2a9cfef4e2fcef939d324",
    },
    abyssFear: {
        key: "161764a29df8c54d36a9bcc5171f861497f141a3ec0d5938",
        value: "7eb44c6b11646ce851fdf11354c3d9056e1a77740fe20fcc",
    },
    apertureMesh: {
        key: "4657a0c25d82ceda306164a58714f297308efa80b5e3a3",
        value: "a5cff2a0c766b94ea41bc2627b2addabfbd85547dc67c0",
    },
    apertureBulkhead: {
        key: "52662bd692d382ca7947820dc678c697a58fb3505d3b7",
        value: "f8c9463b915458c876a6e2f2d68e4057f922afceacc7a",
    },
    labyrinthEntrance: {
        key: "9faaac35f1fe4c1ccad551a7c0f77f440ec8e828544d",
        value: "8ea514fc07b6699996f42f88576da5ed6f42040a03f9",
    },
    labyrinthCompass: {
        key: "3daacab342208953ccdcb3a9c4c107dbf6cd9e4681c7",
        value: "64d837cd0180c7bb67bcd68911a7409159d98b2ab63c",
    },
};

// 방화벽 번호는 HTML의 data-firewall과 같습니다. 기존 해결 기록의 키와 값은 그대로 읽습니다.
const firewallRecords = {
    1: {
        key: "01dc734ea7a519cdae1405a52b32b4c5b08c51eec6c07731ee356d637b2759cc",
        locked: "12cdb52965eb47ae162d97517ec1963d9b5f946b5165539e",
        open: "6e4b2d6915e3461d26b7aa17fcd420e79e6d2738a4dfda06",
        solved: "2b38b7d6961b13288e4788dba3f2bc2bb8e277bb924f2cfa1ab0f3a9c7bce9064b8241e7831d5c9c",
    },
    2: {
        key: "f8d3eeca31785dde46a4beedafe6b9113ff09e594c9542fe2a26dc60fe6c3872",
        locked: "8013f0c9e290f2e29d4b27db192d449f0a877a952854fbaa",
        open: "d5dc3b47d263348b5bea3487beb85842649d4cb077f8d81c",
        solved: "f9913e42bd87bc80b2ef6a8d07b81e9619b8c0f32e625a2b2ec62a06a52d6057048d3f00f73953d9",
    },
    3: {
        key: "d097765e938d9209192d79f3caa96a28f5faad090efc2420493b2331e8bd3d7a",
        locked: "c04e060c28738594f5e57549a4138613fa52723798ee1c08",
        open: "addb1a9231dd243f2a1ef4420beb03e6daabac4c89b0044c",
        solved: "c8669856292c8f424d3344ca02edf993627bbaf59be19099ac6b76345a9f862fd6c526c9b059bb51",
    },
};

// 이어서 열 수 있는 페이지와 저장용 값을 대응시킵니다. 타이틀과 오류 보고서는 등록하지 않습니다.
const pageValues = {
    "snake.html": "9e90c1b24446e7b1fb0106027f8b71d57927601d",
    "abyss/": "590d1ce44995d6b97d9f4de555f283b6d64d605f",
    "abyss/Y29yZQ/": "daa8985127af32e5dbf86183996b7b971fad752d",
    "abyss/Y29yZQ/YXBlcnR1cmU/entry-7c91e4b2a6d8/": "e6576dc5c368b10419b9e7d214cade0b2b3781f2",
    "abyss/Y29yZQ/bGFieXJpbnRo/": "505b0114788022d550848be932599da59af51aacd90c",
    "abyss/Y29yZQ/bGFieXJpbnRo/north/": "bfc1990441ef65bc1486d5a22e412ccc7f9d80255526",
    "abyss/Y29yZQ/bGFieXJpbnRo/entry-3d9de2e32bd0/": "cbd0c8c2fb48c660fcb6a93677bdd46af80a302ec42f",
    "abyss/Y29yZQ/cGFsaW1wc2VzdA/": "df36074c453ccd39d70f8187ce3b0b342f80a483efdd",
    "abyss/Y29yZQ/cGFsaW1wc2VzdA/entry-ef04f40ca008/": "666f9456c7d1451106ff590aecc150ad31131f7eea29",
    "demo-ending.html": "3062b214ddc787c89c62ac6ae79a4482dbed4546",
    "404.html": "30a7736da96746f3bda325ccf8c4c00af81857ec",
    "423.html": "25a05877ac17e2dcc29497b8279b8a5811526a8e",
};

// 예전 나침반 페이지에서 멈춘 기록은 미로 입구에서 이어 갑니다.
const legacyPagePaths = new Map([
    ["73289e95f5bdf79005e6da5c509a13f7154655d7b1be", "abyss/Y29yZQ/bGFieXJpbnRo/"],
]);

const helpBeforeReport = ["devtools", "console", "call"];
const helpBeforeAbyss = [...helpBeforeReport, "dom", "lookup", "method"];
const helpBeforeCore = [...helpBeforeAbyss, "create", "remove", "rename", "address"];
const helpBeforeFirewall = [...helpBeforeCore, "coordinates"];
const helpByPage = new Map([
    ["report.html", helpBeforeReport],
    ["abyss/", helpBeforeAbyss],
    ["abyss/Y29yZQ/", helpBeforeCore],
    ["abyss/Y29yZQ/YXBlcnR1cmU/entry-7c91e4b2a6d8/", [...helpBeforeFirewall, "viewport"]],
    ["abyss/Y29yZQ/bGFieXJpbnRo/", helpBeforeFirewall],
    ["abyss/Y29yZQ/bGFieXJpbnRo/north/", helpBeforeFirewall],
    ["abyss/Y29yZQ/bGFieXJpbnRo/entry-3d9de2e32bd0/", helpBeforeFirewall],
    ["abyss/Y29yZQ/cGFsaW1wc2VzdA/entry-ef04f40ca008/", [...helpBeforeFirewall, "sources", "argument"]],
    ["demo-ending.html", [...helpBeforeFirewall, "viewport", "sources", "argument"]],
]);

const lastPageKey = "4a314274f5d8d791d69de83193cd66f076aa7fa7c7986eb6";
const removedPillarsKey = "4be1e9225bf1c65df1cd00da127a463fafe0a4bb05f276c7";
const lensIdKey = "4f1492deada6f5df3ca4f3a6e6d26195189f20632017c39d";
const apertureProgressKey = "5ddc6de4d9bf1475ccd8c7d6e514767cbb59a71016ea96";
const helpUnlockedKey = "a83ea21f50c46de725ff4157bce0f549cf01c3b65b2da5";
const helpViewedKey = "f4125c6d37ab4a31b3a839c0867752bf09e6bce830d987";
const gameRoot = new URL("../", import.meta.url);
const firewallStates = ["locked", "open", "solved"];

export function hasProgress(name) {
    const record = progressRecords[name];
    return localStorage.getItem(record.key) === record.value;
}

export function saveProgress(name) {
    const record = progressRecords[name];
    localStorage.setItem(record.key, record.value);
}

function savedFirewallState(record) {
    const value = localStorage.getItem(record.key);
    return firewallStates.find(state => record[state] === value);
}

export function getFirewallState(number) {
    if (!Object.hasOwn(firewallRecords, number)) return "locked";
    const record = firewallRecords[number];
    return savedFirewallState(record) ?? "locked";
}

export function saveFirewallState(number, state) {
    if (!Object.hasOwn(firewallRecords, number)) throw new RangeError("등록되지 않은 방화벽입니다.");
    if (!firewallStates.includes(state)) throw new RangeError("등록되지 않은 방화벽 상태입니다.");
    const record = firewallRecords[number];
    localStorage.setItem(record.key, record[state]);
}

export function initializeFirewallStates() {
    for (const [number, record] of Object.entries(firewallRecords)) {
        if (!savedFirewallState(record)) saveFirewallState(number, "locked");
    }
}

// 좌표나 목록처럼 값이 달라지는 데이터는 JSON의 각 바이트를 XOR한 뒤 16진수로 적습니다.
const dataMask = 0xa7;

function writeData(key, value) {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    const encoded = Array.from(bytes, byte => (byte ^ dataMask).toString(16).padStart(2, "0"));
    localStorage.setItem(key, encoded.join(""));
}

function readData(key) {
    const encoded = localStorage.getItem(key);
    if (!encoded || !/^(?:[0-9a-f]{2})+$/.test(encoded)) return null;
    const bytes = Uint8Array.from(encoded.match(/../g), hex => parseInt(hex, 16) ^ dataMask);
    try {
        return JSON.parse(new TextDecoder().decode(bytes));
    } catch {
        return null;
    }
}

export function loadRemovedPillars() {
    const ids = readData(removedPillarsKey);
    return Array.isArray(ids) ? ids : [];
}

export function saveRemovedPillars(ids) {
    writeData(removedPillarsKey, ids);
}

export function loadLensId() {
    const id = readData(lensIdKey);
    return typeof id === "string" ? id : null;
}

export function saveLensId(id) {
    writeData(lensIdKey, id);
}

export function loadApertureProgress() {
    const saved = readData(apertureProgressKey);
    const indices = (values, max) => Array.isArray(values)
        ? [...new Set(values.filter(value => Number.isInteger(value) && value >= 1 && value <= max))]
        : [];
    const stones = indices(saved?.removedStones, 9);
    const roomStones = stones.filter(number => number >= 2 && number <= 6).slice(-2);
    const beltX = saved?.beltX;
    return {
        beltX: Number.isInteger(beltX) && beltX >= 3 && beltX <= 47 ? beltX : 25,
        removedStones: stones.filter(number => number < 2 || number > 6 || roomStones.includes(number)),
        keys: indices(saved?.keys, 6)
    };
}

export function saveApertureProgress(progress) {
    writeData(apertureProgressKey, progress);
}

function readHelpList(key) {
    const entries = readData(key);
    return new Set(Array.isArray(entries) ? entries.filter(entry => typeof entry === "string") : []);
}

export function loadUnlockedHelp() {
    const unlocked = readHelpList(helpUnlockedKey);
    // 도감이 생기기 전에 이미 지나온 단계도 기존 진행 기록에서 복원합니다.
    if (!unlocked.has("call") && hasProgress("snakeError")) {
        unlocked.add("devtools");
        unlocked.add("console");
        unlocked.add("call");
    }
    if (hasProgress("attackerCracked")) {
        unlocked.add("dom");
        unlocked.add("lookup");
        unlocked.add("method");
    }
    const darkness = hasProgress("abyssDarkness");
    const threat = hasProgress("abyssThreat");
    const fear = hasProgress("abyssFear");
    if (darkness) unlocked.add("create");
    if (threat) unlocked.add("remove");
    if (fear) unlocked.add("rename");
    if ((!unlocked.has("lookup") && darkness && threat && fear) || hasProgress("labyrinthEntrance")) {
        unlocked.add("address");
    }
    if (darkness || threat || fear) unlocked.add("lookup");
    if (getFirewallState(1) !== "locked") unlocked.add("viewport");
    if (getFirewallState(3) !== "locked") {
        unlocked.add("sources");
        unlocked.add("argument");
    }
    return unlocked;
}

export function unlockHelp(...entries) {
    const unlocked = readHelpList(helpUnlockedKey);
    if (entries.every(entry => unlocked.has(entry))) return;
    writeData(helpUnlockedKey, [...new Set([...unlocked, ...entries])]);
    window.dispatchEvent(new Event("help-unlocked"));
}

export function unlockHelpForPage(path) {
    // 중간 페이지로 바로 진입해도 그 전에 익혔어야 할 기능을 도감에서 볼 수 있습니다.
    const entries = helpByPage.get(path);
    if (entries) unlockHelp(...entries);
}

export function loadViewedHelp() {
    return readHelpList(helpViewedKey);
}

export function saveViewedHelp(entries) {
    writeData(helpViewedKey, [...entries]);
}

export function rememberPage(path) {
    if (!Object.hasOwn(pageValues, path)) throw new RangeError("이어 하기 목록에 등록되지 않은 페이지입니다.");
    const value = pageValues[path];
    const save = () => {
        localStorage.setItem(lastPageKey, value);
        unlockHelpForPage(path);
    };
    save();
    // 브라우저가 이전 문서를 메모리에서 복원할 때도 마지막 방문 페이지가 바뀝니다.
    window.addEventListener("pageshow", event => {
        if (event.persisted) save();
    });
}

export function resumeLastPage() {
    const value = localStorage.getItem(lastPageKey);
    const page = Object.keys(pageValues).find(path => pageValues[path] === value) ?? legacyPagePaths.get(value);
    if (page) window.location.replace(new URL(page, gameRoot));
}

// 설정 화면에서 저장된 진행 기록을 모두 지웁니다.
export function resetProgress() {
    for (const record of Object.values(progressRecords)) localStorage.removeItem(record.key);
    for (const record of Object.values(firewallRecords)) localStorage.removeItem(record.key);
    for (const key of [lastPageKey, removedPillarsKey, lensIdKey, apertureProgressKey, helpUnlockedKey, helpViewedKey]) {
        localStorage.removeItem(key);
    }
}
