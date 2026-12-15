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
    labyrinthArchive: {
        key: "4cefad8330ecab6d97d456d9945b4553b29ecf672645",
        value: "ec4a7cd1fc0cc9c3e3989d5eca478447d793e1e74af2",
    },
    labyrinthArchiveRead: {
        key: "41758b6bdf10bb05fa7dacfd1b83a4b47e6d79326f",
        value: "7798a30495c615659f9e91cf58af96d5d92a1102e7",
    },
    labyrinthLight: {
        key: "7fd4eb1ffbee7c5bb207b33e4df81dfb30b1266a2e0b",
        value: "0102bebf0d9116018a4f263e310f1dfd0b6e872329f8",
    },
    // 예전 배선도 진행 기록도 데이터 초기화에서 지웁니다.
    labyrinthAlignment: {
        key: "4293d1cd4d586e55ef6ef0630fa7b6b90dacc512156f",
        value: "c495cb4308d07555dbb61b7f50ebf26f8c04cf337fae",
    },
    labyrinthSwitch: {
        key: "2de4632e88e9cb47482c7bf807ac4bd1b7eb276d1371",
        value: "99ebd26209fa5402451fb3793f733abdf3e31921e192",
    },
    labyrinthTerminal: {
        key: "9ab2fd1e4871f05c03ee3b68a350abe1c629872917",
        value: "9ba2aecd1f4c4a56c60a2261a13ae92dd3758032a5",
    },
    labyrinthLightning: {
        key: "e179020aea26095f9850403c8bbf249f7c79d47762",
        value: "2fc4cb471429fb2dafe92a8ae054c48be4eee82392",
    },
    labyrinthLightningClue: {
        key: "689e94fcb50604ed660b4d28d061aa51c0bfa494da",
        value: "ca6dc3d0d4bdb8e236f18a9ab0eb14d0bd470395d5",
    },
    labyrinthRelayCover: {
        key: "214e1953f96eea1784f3ace668b291961cb999067528",
        value: "bd239f3011e2222cf343dcfd51a653e15a2563e6fa87",
    },
    labyrinthRelayRead: {
        key: "45181fd04e7a23e907e08891367746fb2cffb10b36",
        value: "c2996772f45603ee3d81cec5c7cd0954032af7bea7",
    },
    veilRecordCover: {
        key: "cdfd067031e598853bacb281987f19f97113997a49c9",
        value: "6bd11b0e500ccadb299f59a92458ab599559603decf1",
    },
    veilRecordRead: {
        key: "503a07292c9dfe428eb731655616edcfd5c86a6bdb18",
        value: "63136463e7a7e1369477bd6187cb763a69086bb8cfc2",
    },
    veilLeftFrame: {
        key: "64825b7276212ea4148f1eddfe6f58f872d1a8057191",
        value: "95625e5e946cda4cbfd2e449f5d0b0f668a92d1e67d6",
    },
    veilLeftCover: {
        key: "01e36598f969a9818c3989ae251b94cfbbf96f277f5c",
        value: "f2b66aa830fe7361de5c838e638dcfe2086e3a759240",
    },
    veilLeftCollected: {
        key: "4c255210723ec05afa7293ec6ee727ea5662d8313290",
        value: "7511cd5fe38be1e1539cf92a8dd84a710db86771ad00",
    },
    veilRightCollected: {
        key: "170c7d431ef7ed541f8b9d5c6b11c2651aaf68e79966",
        value: "391027ebff0b2a6c9dc56d98aa9fa0d17adc996cad17",
    },
    veilLight: {
        key: "22df402ffaaf9f348703890d44a20b3f3a23f9318cb8",
        value: "812f8e521608cd43fe385eb64f704734bfa113b6dafd",
    },
    veilLampClue: {
        key: "c79f24b0d6e951c88d74e361b37b762c28e97c44",
        value: "5e876c3024815bfdd7da93a7620c44e3a44c3477",
    },
    veilRightCover: {
        key: "7343a9750ffe43ac845d7f0ee8155e276795a62b3a28",
        value: "8e5a0bf8e6dc3856a54c641cf2aa516e25445eb2a455",
    },
    veilCoreCover: {
        key: "7bdbf46209fab3ceaab301f5c13b65c613a32b918240",
        value: "6187c5d6ba6548a60cc3ac162dcd6073b6c0a94b4381",
    },
    veilCoreFrame: {
        key: "d1047ff52026b8d9f881b72c65e7b4cfd722643a53f7",
        value: "fe609c3d93cea855c235eb067fedfd06d44f297d5f37",
    },
    veilFinalCover: {
        key: "27e9fbe61fde258c3e90135782499a55b54857b273d4",
        value: "2e49bf7bfb7f4ba1aeb830a8758737c3525822a53ac2",
    },
    veilFragmentsUnlocked: {
        key: "82e7ede617b4177245bd213a44a667db33432a68",
        value: "bc21277faf0c1807807c92f7b87c32b6c2f803be",
    },
    finalEntryRevealed: {
        key: "0e92c63f8751b4d208a9e41c7f56db381250a9ce",
        value: "d9a48e15bf7602c3a5879d0106f4cbd238e75a1f",
    },
    restoreCompleted: {
        key: "be4f9c072d510ad13668ef324552ce701f8a960b",
        value: "ae7e844802fa1d3b670fe9ec51b3d27aa749e063",
    },
};

// 방화벽 번호는 HTML의 data-firewall과 같습니다. 기존 해결 기록의 키와 값은 그대로 읽습니다.
const firewallRecords = {
    1: {
        key: "01dc734ea7a519cdae1405a52b32b4c5b08c51eec6c07731ee356d637b2759cc",
        inspectedKey: "ef78c666b984a5bdbbeaefec5d0baf15c9e8700af980b9",
        inspected: "d5c694c5dfcceb0d863ca2999f5e0f0c17e6b69e4e6b5f",
        locked: "12cdb52965eb47ae162d97517ec1963d9b5f946b5165539e",
        open: "6e4b2d6915e3461d26b7aa17fcd420e79e6d2738a4dfda06",
        solved: "2b38b7d6961b13288e4788dba3f2bc2bb8e277bb924f2cfa1ab0f3a9c7bce9064b8241e7831d5c9c",
    },
    2: {
        key: "f8d3eeca31785dde46a4beedafe6b9113ff09e594c9542fe2a26dc60fe6c3872",
        inspectedKey: "8dc45dc3b37f3ae9b18d1ddf5cf25121cd26d15290841c",
        inspected: "7198c09c861631c815ae2d43a2eedd41f726e8f316d38a",
        locked: "8013f0c9e290f2e29d4b27db192d449f0a877a952854fbaa",
        open: "d5dc3b47d263348b5bea3487beb85842649d4cb077f8d81c",
        solved: "f9913e42bd87bc80b2ef6a8d07b81e9619b8c0f32e625a2b2ec62a06a52d6057048d3f00f73953d9",
    },
    3: {
        key: "d097765e938d9209192d79f3caa96a28f5faad090efc2420493b2331e8bd3d7a",
        inspectedKey: "170920f4cdae7e6ca6ddcdf83b6f4d348c376af1223943",
        inspected: "4552f5568ac68e1ece081f6aba99fd6c921d2083b8ce90",
        locked: "c04e060c28738594f5e57549a4138613fa52723798ee1c08",
        open: "addb1a9231dd243f2a1ef4420beb03e6daabac4c89b0044c",
        solved: "c8669856292c8f424d3344ca02edf993627bbaf59be19099ac6b76345a9f862fd6c526c9b059bb51",
    },
};

export const labyrinthGamePath = "abyss/Y29yZQ/bGFieXJpbnRo/entry-3d9de2e32bd0/";
export const veilGamePath = "abyss/Y29yZQ/cGFsaW1wc2VzdA/entry-ef04f40ca008/";
export const finalStagePath = "cmVzdG9yZQ/";
export const finalPreviewHash = "#8c5e29a1";
const labyrinthRooms = {
    "north/": "a9bddc64083cfa906a5d062c31779c117f182e1c8de1",
    "north/archive/": "1c753a5010ab5889efe44e7b65a2aee40fc87fd10515",
    "north/west/": "3f88f14bba218ae0299d24a07c88571d7e3b12c9f272",
    "north/east/": "e1d032cb431fb2dc84998fbedf8057dc52bae4b46e",
    "west/": "21a341759d0d14b2b840083e4985acce31432ca37f",
    "east/": "d3a882172568751e10e4b311fb20ac04c76b12fc7734",
    "east/gallery/": "9df6a845397ee4503db64af6ea6688c9bb739e4ee5",
    "east/gallery/west/": "5aa7fa71c8b4d5f35d4676581027f564e8adbcfdce",
    "east/gallery/east/": "e085d4a24593a7496f8a0a818a687c1f7a89aa5779",
    "east/gallery/archive/": "745bd965a817c771f6e4e6456eaeca96a050d37df3",
    "east/relay/": "09b17c05178d96f0c5827333d03afb48c1bc03793514",
    "east/relay/upper/": "9af32ec2980573db667761b03e40fa4c92f0b98f377f",
    "east/relay/lower/": "eba4fe52ef5c1692f678156530b0fe6e4dee84892a3b",
};

// 이어서 열 수 있는 페이지와 저장용 값을 대응시킵니다. 타이틀과 오류 보고서는 등록하지 않습니다.
const pageValues = {
    "snake.html": "9e90c1b24446e7b1fb0106027f8b71d57927601d",
    "abyss/": "590d1ce44995d6b97d9f4de555f283b6d64d605f",
    "abyss/Y29yZQ/": "daa8985127af32e5dbf86183996b7b971fad752d",
    "abyss/Y29yZQ/YXBlcnR1cmU/entry-7c91e4b2a6d8/": "e6576dc5c368b10419b9e7d214cade0b2b3781f2",
    "abyss/Y29yZQ/bGFieXJpbnRo/": "505b0114788022d550848be932599da59af51aacd90c",
    "abyss/Y29yZQ/bGFieXJpbnRo/north/": "bfc1990441ef65bc1486d5a22e412ccc7f9d80255526",
    ...Object.fromEntries(Object.entries(labyrinthRooms).map(([room, value]) => [labyrinthGamePath + room, value])),
    [labyrinthGamePath]: "cbd0c8c2fb48c660fcb6a93677bdd46af80a302ec42f",
    "abyss/Y29yZQ/cGFsaW1wc2VzdA/": "df36074c453ccd39d70f8187ce3b0b342f80a483efdd",
    [veilGamePath]: "666f9456c7d1451106ff590aecc150ad31131f7eea29",
    [finalStagePath]: "a5f1462e8b0d379c43ef7210db85c6a9f471d230",
    [finalStagePath + "north/"]: "9b7305dce41a268fb57319a03cfe628d0db15094",
    [finalStagePath + "west/"]: "f81b27303d619eca7cd0234bf1968ad45fa23607",
    [finalStagePath + "east/"]: "b5d12c8943e7fa6306b2d15eb03a6f49cd721485",
    "demo-ending.html": "3062b214ddc787c89c62ac6ae79a4482dbed4546",
    "404.html": "30a7736da96746f3bda325ccf8c4c00af81857ec",
    "423.html": "25a05877ac17e2dcc29497b8279b8a5811526a8e",
};

// 개편으로 사라진 방의 저장 기록은 가까운 갈림길에서 이어 갑니다.
const legacyPagePaths = new Map([
    ["18d893fc08c5cde8ba40e9003b4d236ea32d5ec94e7d", labyrinthGamePath + "east/gallery/"],
    ["1cd8fa16ac66a9b9ddb17e21d4f9e4c9c806676256c2", labyrinthGamePath + "east/gallery/"],
    ["dfec6b9df2f8f031f2f451fb8f42707ac94724482957", labyrinthGamePath + "east/gallery/"],
    ["addd26d8efaa8ef16c34c23fa3654a68e5538a783a3b", labyrinthGamePath + "east/gallery/"],
    ["73289e95f5bdf79005e6da5c509a13f7154655d7b1be", "abyss/Y29yZQ/bGFieXJpbnRo/"],
]);

const helpBeforeReport = ["devtools", "console", "call"];
const helpBeforeAbyss = [...helpBeforeReport, "dom", "lookup", "method"];
const helpBeforeCore = [...helpBeforeAbyss, "create", "remove", "rename", "address"];
const helpBeforeFirewall = [...helpBeforeCore, "coordinates"];
const helpBeforeFinal = [...helpBeforeFirewall, "viewport", "inspect"];
const helpByPage = new Map([
    ["report.html", helpBeforeReport],
    ["abyss/", helpBeforeAbyss],
    ["abyss/Y29yZQ/", helpBeforeCore],
    ["abyss/Y29yZQ/YXBlcnR1cmU/entry-7c91e4b2a6d8/", [...helpBeforeFirewall, "viewport"]],
    ["abyss/Y29yZQ/bGFieXJpbnRo/", helpBeforeFirewall],
    ["abyss/Y29yZQ/bGFieXJpbnRo/north/", helpBeforeFirewall],
    [labyrinthGamePath, helpBeforeFirewall],
    ...Object.keys(labyrinthRooms).map(room => [labyrinthGamePath + room, helpBeforeFirewall]),
    [veilGamePath, [...helpBeforeFirewall, "inspect"]],
    [finalStagePath, helpBeforeFinal],
    [finalStagePath + "north/", helpBeforeFinal],
    [finalStagePath + "west/", helpBeforeFinal],
    [finalStagePath + "east/", helpBeforeFinal],
    ["demo-ending.html", [...helpBeforeFirewall, "viewport", "inspect"]],
]);

const lastPageKey = "4a314274f5d8d791d69de83193cd66f076aa7fa7c7986eb6";
const removedPillarsKey = "4be1e9225bf1c65df1cd00da127a463fafe0a4bb05f276c7";
const lensIdKey = "4f1492deada6f5df3ca4f3a6e6d26195189f20632017c39d";
export const veilCoreContact = [6, -4];
export const veilFrameStarts = { left: [-24, 15], core: [30, 20], lamp: [29, -19], final: [0, 20] };
export const veilFragmentStarts = { left: veilFrameStarts.left, right: [29, 4], final: [0, 20] };
const veilFramePositions = {
    left: { key: "91addac675cb1e5afa8112753d7a28877ba5c744f7", legacy: "veilLeftFrame", destination: [-4, 0] },
    core: { key: "b8fb54f0b3460cd11d435746f94176dc89deb3aafb", legacy: "veilCoreFrame", destination: veilCoreContact },
    lamp: { key: "db07ac60a97eff14163962f46033a3ad3bd72415" },
    final: { key: "94961ee90a0916b60281737eff09a0e5331ee203" },
};
const veilFragmentKeys = {
    left: "03e54fdc504c81bf875845977c3952a07b65d699",
    right: "eb057232ba9aadca47b545f78ec7eb476b1d52ba",
    final: "a97209a7ceda13a8d412f9ca4fdb463833395ecf",
};
const labyrinthSwitchboardKey = "53482e38117f3304a434ec53d55907620fef3c619f";
const labyrinthChargeKey = "labyrinth-lightning-charge";
const labyrinthDoorStates = {
    locked: "6590f723769309c7ce658e4c1a0452eb5997362a56",
    open: "c1cc6d6b214d1a947123aa3c6ec888da1bbe8b1fbb",
};
const labyrinthSwitchIds = ["circle", "hexagon", "triangle", "square"];

const apertureProgressKey = "5ddc6de4d9bf1475ccd8c7d6e514767cbb59a71016ea96";
const restoreSnakeKey = "49a1d68bf03c57e2a6419cd82577e0bf34380ad6";
const restoreLegacyShift = 5;
const restoreFrameKeys = {
    west: "bf4c2798ea413d90576f03b1162a52b845795f51",
    north: "2a91d09acb5808645ed7c7639e3173a4fab814ad",
    east: "c6b254c307497f8de96ad37f362d52e73cb26fa1",
};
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

export function areFirewallsSolved() {
    return Object.values(firewallRecords).every(record => savedFirewallState(record) === "solved");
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

export function hasInspectedFirewall(number) {
    if (!Object.hasOwn(firewallRecords, number)) return false;
    const record = firewallRecords[number];
    return localStorage.getItem(record.inspectedKey) === record.inspected;
}

export function saveFirewallInspection(number) {
    if (!Object.hasOwn(firewallRecords, number) || hasInspectedFirewall(number)) return;
    const record = firewallRecords[number];
    localStorage.setItem(record.inspectedKey, record.inspected);
}

// 좌표나 목록처럼 값이 달라지는 데이터는 JSON의 각 바이트를 XOR한 뒤 16진수로 적습니다.
const dataMask = 0xa7;

function writeData(key, value, storage = localStorage) {
    const bytes = new TextEncoder().encode(JSON.stringify(value));
    const encoded = Array.from(bytes, byte => (byte ^ dataMask).toString(16).padStart(2, "0"));
    storage.setItem(key, encoded.join(""));
}

function readData(key, storage = localStorage) {
    const encoded = storage.getItem(key);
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

export function isVeilPosition(position) {
    return Array.isArray(position) && position.length === 2 && position.every(Number.isSafeInteger);
}

export function loadVeilFramePosition(frame) {
    const { key, legacy, destination } = veilFramePositions[frame];
    const saved = readData(key);
    if (isVeilPosition(saved?.position)) {
        return saved.centered === true ? saved.position : centerVeilFramePosition(frame, saved.position);
    }
    if (isVeilPosition(saved)) {
        const [x, y] = saved;
        // 예전 격자에서 이미 치운 왼쪽 틀과 맞춘 접점의 상태를 이어 갑니다.
        if (frame === "left" && (x === -1 || x === -2) && y === 0) return centerVeilFramePosition(frame, [x * 2, y]);
        if (frame === "core" && x === 2 && y === -1) return destination;
        return centerVeilFramePosition(frame, saved);
    }
    return legacy && hasProgress(legacy) ? centerVeilFramePosition(frame, destination) : veilFrameStarts[frame];
}

function centerVeilFramePosition(frame, position) {
    if (frame !== "left") return position;
    const [startX, startY] = veilFrameStarts.left;
    const centered = [startX + position[0], startY + position[1]];
    return isVeilPosition(centered) ? centered : veilFrameStarts.left;
}

export function saveVeilFramePosition(frame, position) {
    writeData(veilFramePositions[frame].key, { position, centered: true });
}

export function loadVeilFragmentPosition(fragment) {
    const saved = readData(veilFragmentKeys[fragment]);
    return isVeilPosition(saved) ? saved : veilFragmentStarts[fragment];
}

export function saveVeilFragmentPosition(fragment, position) {
    writeData(veilFragmentKeys[fragment], position);
}

export function loadLabyrinthSwitchboard() {
    const saved = readData(labyrinthSwitchboardKey);
    const active = Array.isArray(saved?.active)
        ? saved.active.map(id => id === "diamond" ? "hexagon" : id)
        : [];
    if (!Array.isArray(saved?.active) || active.length > 2 || new Set(active).size !== active.length ||
        !active.every(id => labyrinthSwitchIds.includes(id)) || !Object.values(labyrinthDoorStates).includes(saved.door)) {
        return { active: [], unlocked: false };
    }
    return { active, unlocked: saved.door === labyrinthDoorStates.open };
}

export function saveLabyrinthSwitchboard({ active, unlocked }) {
    writeData(labyrinthSwitchboardKey, { active, door: labyrinthDoorStates[unlocked ? "open" : "locked"] });
}

export function loadLabyrinthCharge() {
    const saved = readData(labyrinthChargeKey, sessionStorage);
    if (!Array.isArray(saved?.blocks)) return null;
    return { blocks: saved.blocks, entryKey: saved.entryKey };
}

export function saveLabyrinthCharge(charge) {
    if (charge) writeData(labyrinthChargeKey, charge, sessionStorage);
    else sessionStorage.removeItem(labyrinthChargeKey);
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

export function loadRestoreSnake({ cell, width, height, top = 0 }) {
    const saved = readData(restoreSnakeKey);
    const isDirection = vector => Number.isInteger(vector?.x) && Number.isInteger(vector?.y)
        && Math.abs(vector.x) + Math.abs(vector.y) === 1;
    const isPosition = position => Number.isInteger(position?.x) && Number.isInteger(position?.y)
        && position.x % cell === 0 && position.y % cell === 0
        && position.x >= 0 && position.x < width && position.y >= top && position.y < top + height;
    if (!isDirection(saved?.direction) || !isDirection(saved?.nextDirection)
        || !Array.isArray(saved.segments) || saved.segments.length !== 3 || !saved.segments.every(isPosition)) return null;
    // 파이널 통로를 오른쪽으로 다섯 칸 옮길 때 진행하던 칸도 함께 옮깁니다.
    const segments = saved.layout === 1
        ? saved.segments.map(({ x, y }) => ({ x: x + restoreLegacyShift * cell, y })) : saved.segments;
    if (!segments.every(isPosition) || segments.slice(1).some((segment, index) => {
        const previous = segments[index];
        return Math.abs(previous.x - segment.x) + Math.abs(previous.y - segment.y) !== cell;
    })) return null;
    return saved.layout === 1 ? { ...saved, layout: 2, segments } : saved;
}

export function saveRestoreSnake(snake) {
    writeData(restoreSnakeKey, snake);
}

export function loadRestoreFrame(room) {
    const saved = readData(restoreFrameKeys[room]);
    if (isVeilPosition(saved)) return [saved[0] + restoreLegacyShift, saved[1]];
    return isVeilPosition(saved?.position) ? saved.position : null;
}

export function saveRestoreFrame(room, position) {
    writeData(restoreFrameKeys[room], { position });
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
    if (getFirewallState(3) !== "locked") unlocked.add("inspect");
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

export function getLastPage() {
    const value = localStorage.getItem(lastPageKey);
    return Object.keys(pageValues).find(path => pageValues[path] === value) ?? legacyPagePaths.get(value);
}

export function resumeLastPage() {
    const page = getLastPage();
    if (page) window.location.replace(new URL(page, gameRoot));
}

// 설정 화면에서 저장된 진행 기록을 모두 지웁니다.
export function resetProgress() {
    saveLabyrinthCharge(null);
    for (const record of Object.values(progressRecords)) localStorage.removeItem(record.key);
    for (const frame of Object.values(veilFramePositions)) localStorage.removeItem(frame.key);
    for (const key of Object.values(veilFragmentKeys)) localStorage.removeItem(key);
    for (const key of Object.values(restoreFrameKeys)) localStorage.removeItem(key);
    for (const record of Object.values(firewallRecords)) {
        localStorage.removeItem(record.key);
        localStorage.removeItem(record.inspectedKey);
    }
    for (const key of [lastPageKey, removedPillarsKey, lensIdKey, apertureProgressKey, restoreSnakeKey, labyrinthSwitchboardKey, helpUnlockedKey, helpViewedKey]) {
        localStorage.removeItem(key);
    }
}
