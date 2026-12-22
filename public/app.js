const APP_VERSION = "V3.1.9";
const APP_STORAGE_KEY = "line-schedule-tool-state-v1";
const RELEASE_STORAGE_KEY = "line-schedule-tool-seen-release";
const MOCK_COLLAB_STORAGE_KEY = "line-schedule-tool-mock-collaboration-v1";
const SHARE_HASH_PREFIX = "#share=";
const SHARE_QUERY_KEY = "share";
const COLLAB_QUERY_KEY = "schedule";
const SHARE_MESSAGE_PREFIX = "點我繼續編輯行程";
const SHARE_FAILED_MESSAGE = "分享連結建立失敗，這次沒有分享出去。請稍後再按一次「分享排程」。";
const PRODUCTION_HOSTNAME = "dazzling-croquembouche-edae63.netlify.app";
const RELEASE_NOTES = [
  "🌙 取回後隔天才送達的行程（表單備註寫「12/22 0750送達」）會一起顯示取回和送達時間，隔天送達用橘色標出，例如「奇美（1800取回） 至 屏榮（⚠️12/22 0750送達）」。",
  "🧧 日期範圍最多可以選 15 天（過年可以一次排完）；國定假日會標在日期旁，LINE 訊息也會寫上，例如「<<12/25五>> 行憲紀念日」。",
  "🛠 修正第一次使用教學和「版本更新」視窗可能跑到畫面外、整個畫面卡住點不動的問題；點暗色區域也能繼續或關掉。",
  "📅 點日期欄任何地方都會跳出日曆；上次選的日期已經過了的話，打開時會自動換回這週再匯入。",
  "📊 說明頁新增匿名使用統計：只算打開和匯入的次數、手機或電腦，不記名字或行程內容。",
  "🚚 EX5（以及所有 EX 開頭的大機器）會自動判斷為物流貨運。",
  "📱 手機版行程列表右側直接顯示聯絡人和電話，點電話就能直接撥打。",
  "👤 聯絡人是「業務」時，自己填上窗口名字和電話，會詢問要不要記住；記住後所有人匯入都會自動帶入。清空也會詢問要不要刪掉（說明頁可看到清單）。",
  "📅 手機版可以切換「單日」或「區間全部」，一次看完選取日期內的所有行程（依日期分段）。",
  "☎️ 行程沒有帶出聯絡人時，會自動用「醫院資訊表單」的窗口和電話補上（例如中國醫、岡山高醫、濱秀）。",
  "🔐 需要登入才能使用，同一台裝置會記住 30 天。",
  "🎨 全新介面：排程、儀器總覽、說明三個分頁；手機改成精簡清單，點一下展開編輯、直接撥號。",
  "📍 新醫院或寄送點可以直接設定北區或中南區，所有人共用。",
  "🗺️ 儀器總覽：看每台儀器每天在哪裡，點一台看完整路線。",
  "🚚 同路線多趟會提醒「可併成一趟」，運送方式相同時可以直接合併（記得回表單修改）。"
];

const NORTH_PLACES = [
  "北辦", "林長一科", "林長二科", "林長小兒", "台大", "北榮", "國桃", "敏盛", "亞東", "振興",
  "花慈", "竹北生醫", "陽大", "三總", "雙和", "北醫", "竹馬", "竹大", "淡馬", "萬芳",
  "東馬", "東元", "北國", "大同", "北馬", "北慈", "新慈", "林長", "基長", "土城長庚", "土長", "輔大"
];

const SOUTH_PLACES = [
  "中榮", "中榮秀傳", "彰化秀傳", "濱秀", "中國", "中國醫", "中國醫B棟", "中國兒科", "彰基", "中山", "亞大", "大里仁愛",
  "麻新", "嘉長", "嘉榮", "嘉基", "高榮", "高醫", "高醫岡山", "南辦", "中辦", "高辦",
  "雲大", "雲林台大", "斗六成大", "成大", "高長", "長安", "屏基", "屏榮", "大林慈濟",
  "中慈", "埔榮", "部南投", "部苗", "部苗栗", "奇美", "光田", "高雄全統", "嘉義全統", "802", "802醫院"
];

// 大機器：要用物流貨運。EX 開頭的（EX1、EX2…EX5，以後新增的也算）一律是大機器。
const CARGO_CODES = [
  "EX1", "EX2", "EX3", "EX4", "EX5", "E1", "E2", "E3", "E4",
  "ICE-H", "ICE-H2", "ICE-H-2", "ICE-H-3", "WMC-1", "WMC-2"
];

// 國定假日與補假（行政院人事行政總處辦公日曆表）。每年公布新年度日曆後補上下一年。
// 115 年（2026）12 月起、116 年（2027）全年。
const HOLIDAYS = {
  "2026-12-25": "行憲紀念日",
  "2027-01-01": "開國紀念日",
  "2027-02-04": "小年夜",
  "2027-02-05": "除夕",
  "2027-02-06": "大年初一",
  "2027-02-07": "初二",
  "2027-02-08": "初三",
  "2027-02-09": "春節補假",
  "2027-02-10": "春節補假",
  "2027-02-28": "和平紀念日",
  "2027-03-01": "和平紀念日補假",
  "2027-04-04": "兒童節",
  "2027-04-05": "清明節",
  "2027-04-06": "兒童節補假",
  "2027-04-30": "勞動節補假",
  "2027-05-01": "勞動節",
  "2027-06-09": "端午節",
  "2027-09-15": "中秋節",
  "2027-09-28": "教師節",
  "2027-10-10": "國慶日",
  "2027-10-11": "國慶日補假",
  "2027-10-25": "臺灣光復節",
  "2027-12-24": "行憲紀念日補假",
  "2027-12-25": "行憲紀念日",
  "2027-12-31": "開國紀念日補假"
};
const MAX_RANGE_DAYS = 15;

function holidayNameOf(date) {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) return "";
  return HOLIDAYS[formatDateInput(date)] || "";
}

// 行程日期（例如 "12/25"）在目前日期範圍裡對應的假日名稱。
function holidayForLabel(label) {
  return holidayNameOf(resolveScheduleDate(label, getSelectedDateRange()));
}

const OFFICE_DESTINATIONS = new Set(["北辦", "中辦", "南辦", "高辦", "未辨識"]);
// 醫院資訊表單的窗口（匯入時由後端帶回）：行程沒有聯絡人時用來補上。
let hospitalContacts = new Map();

function placeKey(value) {
  return normalizeText(value || "").replace(/\s+/g, "");
}

function setHospitalContacts(list) {
  hospitalContacts = new Map();
  (Array.isArray(list) ? list : []).forEach((item) => {
    const key = placeKey(item?.place);
    if (key && item.name && !hospitalContacts.has(key)) {
      hospitalContacts.set(key, { name: String(item.name).trim(), phone: String(item.phone || "").trim() });
    }
  });
}

// 使用者在 App 記住的聯絡人（所有人共用，存在 /api/contacts），比醫院資訊表單優先。
let savedContacts = new Map();
let savedContactsLog = [];
const declinedContactOffers = new Set();

// 要交接的那間醫院：送達看終點、取回看起點；辦公室不算。
function contactPlaceOf(item) {
  const key = placeKey(item.action === "取回" ? item.from : item.to);
  return key && !OFFICE_DESTINATIONS.has(key) ? key : "";
}

function lookupHospitalContact(route) {
  const key = contactPlaceOf(route);
  if (!key) return null;
  const saved = savedContacts.get(key);
  if (saved) return { ...saved, source: "saved" };
  const fromTable = hospitalContacts.get(key);
  return fromTable ? { ...fromTable, source: "table" } : null;
}

let schedules = [];
let importWarnings = [];

const rawInput = document.getElementById("rawInput");
const scheduleBody = document.getElementById("scheduleBody");
const summaryText = document.getElementById("summaryText");
const northOutput = document.getElementById("northOutput");
const southOutput = document.getElementById("southOutput");
const rowTemplate = document.getElementById("rowTemplate");
const instrumentSelect = document.getElementById("instrumentSelect");
const trackingSummary = document.getElementById("trackingSummary");
const trackingBody = document.getElementById("trackingBody");
const trackingText = document.getElementById("trackingText");
const weeklyStatsBody = document.getElementById("weeklyStatsBody");
const rangeStartInput = document.getElementById("rangeStart");
const rangeEndInput = document.getElementById("rangeEnd");
const sheetImportBtn = document.getElementById("sheetImportBtn");
const importStatus = document.getElementById("importStatus");
const releaseDialog = document.getElementById("releaseDialog");
const releaseVersion = document.getElementById("releaseVersion");
const releaseNotesList = document.getElementById("releaseNotesList");
const releaseConfirmBtn = document.getElementById("releaseConfirmBtn");
const releaseCloseBtn = document.getElementById("releaseCloseBtn");
const messageFormatSelect = document.getElementById("messageFormatSelect");
const scheduleRegionFilter = document.getElementById("scheduleRegionFilter");
const shareEditBtn = document.getElementById("shareEditBtn");
const shareStatus = document.getElementById("shareStatus");

let currentShareUrl = "";
let currentSharedSchedule = null;
let collaborationDirty = false;
// True when the on-screen schedule holds content that is not simply the latest
// sheet import (user edits, or a colleague's shared schedule). Such content must
// not be silently replaced by the automatic import on page load.
let hasLocalEdits = false;

const AUTH_TOKEN_KEY = "ep-schedule-auth-v1";
const TOUR_STORAGE_KEY = "ep-schedule-tour-seen-v1";
const loginScreen = document.getElementById("loginScreen");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const shareFab = document.getElementById("shareFab");
const rangeTitle = document.getElementById("rangeTitle");
const boardTitle = document.getElementById("boardTitle");
const alertsBar = document.getElementById("alertsBar");
const dayStrip = document.getElementById("dayStrip");
const phoneList = document.getElementById("phoneList");
const boardHead = document.getElementById("boardHead");
const boardBody = document.getElementById("boardBody");
const boardSearch = document.getElementById("boardSearch");
let customPlaces = [];
let placesLog = [];
let selectedPhoneDay = "";
let phoneDayChosenByUser = false;
let highlightedIndexes = new Set();
let highlightTimer = null;
// 「可併成一趟」：點過「標出」的組，橘色外框一直留著（pinnedHintKeys），按「不合併」才拿掉並隱藏提醒（dismissedHintKeys）。
let pinnedHintKeys = new Set();
let dismissedHintKeys = new Set();
let mergeAlertCursor = 0;
const PHONE_ORDER_KEY = "ep-schedule-phone-order-v1";
const PHONE_SCOPE_KEY = "ep-schedule-phone-scope-v1";
const DESK_ORDER_KEY = "ep-schedule-desk-order-v1";
let deskOrder = (() => {
  try {
    const saved = localStorage.getItem(DESK_ORDER_KEY);
    return saved === "time" || saved === "route" ? saved : "region";
  } catch {
    return "region";
  }
})();
let phoneOrder = (() => {
  try {
    return localStorage.getItem(PHONE_ORDER_KEY) === "route" ? "route" : "time";
  } catch {
    return "time";
  }
})();
// 手機版：看單日（day）或選取區間的全部日期（all）。
let phoneScope = (() => {
  try {
    return localStorage.getItem(PHONE_SCOPE_KEY) === "all" ? "all" : "day";
  } catch {
    return "day";
  }
})();
let expandedPhoneIndex = -1;
let networkStarted = false;

document.getElementById("appVersion").textContent = APP_VERSION;
setDefaultDateRange();
if (!loadMockCollaborativeStateFromUrl() && !loadSharedStateFromUrl()) restoreAppState();

// ---------- Login (V3.1.0: the whole app needs the shared account) ----------

function getAuthToken() {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY) || "";
  } catch {
    return "";
  }
}

function setAuthToken(token) {
  try {
    if (token) localStorage.setItem(AUTH_TOKEN_KEY, token);
    else localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Without storage the user simply logs in again next time.
  }
}

function showLogin(message = "") {
  document.body.classList.add("logged-out");
  loginScreen.hidden = false;
  loginError.textContent = message;
  networkStarted = false;
  setTimeout(() => document.getElementById("loginUser")?.focus(), 0);
}

function hideLogin() {
  document.body.classList.remove("logged-out");
  loginScreen.hidden = true;
  loginError.textContent = "";
}

async function apiFetch(url, options = {}) {
  const headers = { ...(options.headers || {}) };
  const token = getAuthToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(url, { ...options, headers });
  if (response.status === 401) {
    setAuthToken("");
    showLogin("登入已過期，請重新登入。");
    const error = new Error("請先登入。");
    error.status = 401;
    throw error;
  }
  return response;
}

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submit = document.getElementById("loginSubmit");
  submit.disabled = true;
  loginError.textContent = "";
  try {
    const response = await fetch("/api/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        user: document.getElementById("loginUser").value,
        password: document.getElementById("loginPassword").value
      })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !data.token) throw new Error(data.error || "登入失敗，請稍後再試。");
    setAuthToken(data.token);
    document.getElementById("loginPassword").value = "";
    hideLogin();
    startAfterLogin();
  } catch (error) {
    loginError.textContent = error.message || "登入失敗，請稍後再試。";
  } finally {
    submit.disabled = false;
  }
});

document.getElementById("logoutBtn").addEventListener("click", () => {
  setAuthToken("");
  showLogin("已登出。");
});

function startAfterLogin() {
  if (networkStarted) return;
  networkStarted = true;
  loadPlaces();
  loadSavedContacts();
  trackUsage("open");
  loadServerSharedStateFromUrl();
  runAutoImport();
  if (!showReleaseNotesOnce()) maybeStartTour();
}

releaseConfirmBtn.addEventListener("click", closeReleaseNotes);
releaseCloseBtn.addEventListener("click", closeReleaseNotes);
releaseDialog.addEventListener("close", markReleaseSeen);
// 點對話框外面的暗色區域也能關掉，避免在手機上卡住。
[releaseDialog, document.getElementById("syncDialog"), document.getElementById("mergeDialog")].forEach((dialog) => {
  dialog?.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    const inside = event.clientX >= rect.left && event.clientX <= rect.right && event.clientY >= rect.top && event.clientY <= rect.bottom;
    if (inside) return;
    if (typeof dialog.close === "function") dialog.close();
    else dialog.removeAttribute("open");
  });
});
messageFormatSelect.addEventListener("change", () => {
  saveAppState();
  markCollaborationDirty();
  renderOutputs();
});

scheduleRegionFilter.addEventListener("change", () => {
  saveAppState();
  markCollaborationDirty();
  renderTable();
});

shareEditBtn.addEventListener("click", shareCurrentEdit);

function showReleaseNotesOnce() {
  try {
    if (localStorage.getItem(RELEASE_STORAGE_KEY) === APP_VERSION) return false;
  } catch {
    // Show the notice when browser storage is unavailable.
  }

  releaseVersion.textContent = APP_VERSION;
  releaseNotesList.innerHTML = "";
  // 只列最新幾項，清單太長在手機上會超出螢幕、按不到關閉。
  RELEASE_NOTES.slice(0, 5).forEach((note) => {
    const item = document.createElement("li");
    item.textContent = note;
    releaseNotesList.appendChild(item);
  });

  if (typeof releaseDialog.showModal === "function") {
    releaseDialog.showModal();
  } else {
    releaseDialog.setAttribute("open", "");
  }
  return true;
}

function closeReleaseNotes() {
  if (typeof releaseDialog.close === "function") {
    releaseDialog.close();
    return;
  }
  releaseDialog.removeAttribute("open");
  markReleaseSeen();
}

function markReleaseSeen() {
  try {
    localStorage.setItem(RELEASE_STORAGE_KEY, APP_VERSION);
  } catch {
    // The notice may reappear when browser storage is unavailable.
  }
  maybeStartTour();
}

function showPage(pageId) {
  document.querySelectorAll(".tab-btn").forEach((item) => {
    const active = item.dataset.page === pageId;
    item.classList.toggle("active", active);
    if (active) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  document.querySelectorAll(".page-view").forEach((page) => page.classList.toggle("active", page.id === pageId));
  window.scrollTo?.(0, 0);
  if (pageId === "helpPage") loadUsageStats();
}

document.querySelectorAll(".tab-btn").forEach((button) => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("#regionSeg [data-region]").forEach((button) => {
  button.addEventListener("click", () => {
    scheduleRegionFilter.value = button.dataset.region;
    scheduleRegionFilter.dispatchEvent(new Event("change"));
  });
});

function syncRegionSeg() {
  document.querySelectorAll("#regionSeg [data-region]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.region === scheduleRegionFilter.value));
  });
}

shareFab.addEventListener("click", shareCurrentEdit);
boardSearch.addEventListener("input", renderBoard);

instrumentSelect.addEventListener("change", () => {
  renderTrackingResult();
  renderBoard();
});

rangeStartInput.addEventListener("change", () => {
  updateDateRangeLimits();
  saveAppState();
  markCollaborationDirty();
  renderTable();
  renderOutputs();
  renderTracker({ keepSelection: true });
});

rangeEndInput.addEventListener("change", () => {
  updateDateRangeLimits();
  saveAppState();
  markCollaborationDirty();
  renderTable();
  renderOutputs();
  renderTracker({ keepSelection: true });
});

// 點日期欄任何地方都打開日曆（Windows 的 Chrome 預設只有點右邊的小日曆圖示才會開）。
[rangeStartInput, rangeEndInput].forEach((input) => {
  input.addEventListener("click", () => {
    try {
      input.showPicker?.();
    } catch {
      // 少數瀏覽器不允許，維持原本的輸入方式。
    }
  });
});

sheetImportBtn.addEventListener("click", () => {
  importFromGoogleSheet();
});

window.addEventListener("beforeunload", saveAppState);

document.querySelectorAll(".copy-btn").forEach((button) => {
  button.addEventListener("click", async () => {
    const target = document.getElementById(button.dataset.target);
    target.select();
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(target.value);
    } else {
      document.execCommand("copy");
    }
    const original = button.textContent;
    button.textContent = "已複製";
    setTimeout(() => {
      button.textContent = original;
    }, 1000);
  });
});

function normalizeText(value) {
  return (value || "")
    .normalize("NFKC")
    .replace(/[⾄]/g, "至")
    .replace(/[⼀]/g, "一")
    .replace(/[⼆]/g, "二")
    .replace(/[⼩]/g, "小")
    .replace(/[⼤]/g, "大")
    .replace(/[⽵]/g, "竹")
    .replace(/[⾺]/g, "馬")
    .replace(/[⾼]/g, "高")
    .replace(/[⿇]/g, "麻")
    .replace(/[⽃]/g, "斗")
    .replace(/[⽣]/g, "生")
    .replace(/[⾥]/g, "里")
    .replace(/[⼭]/g, "山")
    .replace(/[⼈]/g, "人")
    .replace(/[⾏]/g, "行")
    .replace(/[⾃]/g, "自")
    .replace(/[⽅]/g, "方")
    .replace(/[⽤]/g, "用")
    .replace(/[⽂]/g, "文")
    .replace(/[⾞]/g, "車")
    .replace(/[“”]/g, "\"")
    .replace(/[，]/g, ",")
    .replace(/[：]/g, ":")
    .replace(/[　]/g, " ")
    .replace(/\r/g, "");
}

function parseInput(text) {
  const normalized = normalizeText(text);
  const lines = normalized.split("\n").map((line) => line.trim()).filter(Boolean);
  const blocks = [];
  let currentDate = "";
  let current = [];

  lines.forEach((line) => {
    const dateMatch = line.match(/^(\d{1,2}\/\d{1,2})$/);
    if (dateMatch) {
      if (current.length) blocks.push({ date: currentDate, lines: current });
      currentDate = dateMatch[1];
      current = [];
      return;
    }

    const cleaned = line.replace(/^"+|"+$/g, "").trim();
    if (/^\d{1,2}\/\d{1,2}$/.test(cleaned)) {
      if (current.length) blocks.push({ date: currentDate, lines: current });
      currentDate = cleaned;
      current = [];
      return;
    }

    if (line.startsWith("\"") && current.length) {
      blocks.push({ date: currentDate, lines: current });
      current = [];
    }
    current.push(cleaned);
  });

  if (current.length) blocks.push({ date: currentDate, lines: current });

  return blocks
    .map((block, index) => parseBlock(block, index))
    .filter(Boolean);
}

function parseBlock(block, index) {
  if (isNoScheduleSourceBlock(block)) return null;

  const routeLine = block.lines[0] || "";
  const contactLine = block.lines.find((line) => line.startsWith("聯絡人_")) || "";
  const instrumentLine = block.lines.find((line) => line.startsWith("儀器_")) || "";
  const route = parseRoute(routeLine);
  // 「至X」起點留空 = 不需要排行程，略過。
  if (route.missingOrigin) return null;

  const contact = parseContact(contactLine);
  let contactSource = contactLine ? "sheet" : "none";
  if (!contactLine) {
    const found = lookupHospitalContact(route);
    if (found) {
      contact.name = found.name;
      contact.phone = found.phone;
      contact.entries = found.phone ? [{ name: found.name, phone: found.phone }] : [];
      contactSource = found.source;
    }
  }
  const instruments = instrumentLine.replace(/^儀器_/, "").trim();
  const region = classifyRouteRegion(route.from, route.to);

  return {
    id: `${Date.now()}-${index}`,
    date: block.date,
    from: route.from,
    to: route.to,
    time: route.time,
    note: route.note,
    action: route.action,
    contact: contact.name || "業務",
    phone: contact.phone,
    contactEntries: contact.entries,
    contactSource,
    instruments,
    region,
    delivery: route.shipping ? "ship" : classifyDelivery(instruments),
    parseWarning: route.joinedNumericPlaceTime
  };
}

function isNoScheduleSourceBlock(block) {
  return isNoScheduleSourceText((block?.lines || []).join("\n"));
}

function isNoScheduleSourceText(value) {
  const text = normalizeText(value).replace(/\s+/g, " ").trim();
  if (!text) return true;
  const isFilterNoResult =
    /#N\/A/i.test(text) ||
    /No matches are found in FILTER evaluation/i.test(text) ||
    /FILTER evaluation/i.test(text);
  return isFilterNoResult && !hasScheduleSourceSignal(text);
}

function hasScheduleSourceSignal(text) {
  return /至|送達|抵達|到達|取回|隔日送達|聯絡人_|儀器_/u.test(String(text || ""));
}

// 取回後隔天才送達：表單「其他備註」寫「12/22 0750送達」，輸出檔會黏在取回時間後面，
// 例如「奇美至屏榮取回180012/22 0750送達」。拆成：取回 18:00，備註「12/22 07:50 送達」。
const ARRIVAL_NOTE_PATTERN = /^(\d{1,2}\/\d{1,2})\s*(\d{1,2}):?(\d{2})\s*送達/;

function extractArrival(line) {
  const match = String(line || "").match(/(\d{1,2}\/\d{1,2})\s*(\d{1,2}):?(\d{2})\s*(?:送達|抵達|到達)\s*"*\s*$/);
  if (!match || !/取回/.test(line.slice(0, match.index))) return { line, arrival: "" };
  return {
    line: line.slice(0, match.index),
    arrival: `${match[1]} ${match[2].padStart(2, "0")}:${match[3]} 送達`
  };
}

function parseRoute(line) {
  const arrivalInfo = extractArrival(line);
  line = arrivalInfo.line;
  let clean = line.replace(/\s+/g, "").replace(/^"+|"+$/g, "");
  const noteInfo = extractRouteNote(clean);
  clean = noteInfo.routeText;
  let action = "";
  const hasPickup = /取回/.test(clean);
  const hasNextDayDelivery = /隔日送達/.test(clean);
  const hasDelivery = /送達|抵達|到達/.test(clean);
  const hasColonTime = /\d{1,2}:\d{2}/.test(clean);
  const standaloneNumericDestination = hasStandaloneNumericDestination(clean);
  const joinedNumericPlaceTime =
    /至\d{3,}\d{1,2}:\d{2}(?:隔日送達|送達|抵達|到達|取回)/.test(clean) ||
    /至\d{7,}(?:隔日送達|送達|抵達|到達|取回)/.test(clean);

  if (hasPickup) action = "取回";
  if (hasDelivery) action = hasNextDayDelivery ? "隔日送達" : "送達";

  const time = standaloneNumericDestination ? "" : extractTime(clean);
  clean = clean.replace(/\d{1,2}:\d{2}/g, "");
  if (!hasColonTime && !standaloneNumericDestination) {
    clean = clean
      .replace(/(隔日送達|送達|抵達|到達|取回)(\d{3,4})/g, "$1")
      .replace(/(\d{3,4})(隔日送達|送達|抵達|到達|取回)/g, "$2");
  }
  const isShipping = /寄送/.test(clean);
  clean = clean.replace(/寄送/g, "");
  clean = clean
    .replace(/備取\d*:?[^至送取抵到]*/g, "")
    .replace(/隔日送達|送達|抵達|到達|取回/g, "");

  const separatorIndex = clean.indexOf("至");
  const from = separatorIndex >= 0 ? clean.slice(0, separatorIndex) : clean;
  const to = separatorIndex >= 0 ? clean.slice(separatorIndex + 1) : "";
  return {
    from: from || "未辨識",
    to: to || "未辨識",
    time,
    note: [arrivalInfo.arrival, noteInfo.note].filter(Boolean).join(" "),
    shipping: isShipping,
    action,
    missingOrigin: separatorIndex === 0,
    joinedNumericPlaceTime
  };
}

function extractRouteNote(line) {
  const normalized = String(line || "");
  const colonTime = normalized.match(/\d{1,2}:\d{2}/);
  if (colonTime) {
    const beforeAndTime = normalized.slice(0, colonTime.index + colonTime[0].length);
    const afterTime = normalized.slice(colonTime.index + colonTime[0].length);
    const actionPrefix = afterTime.match(/^(隔日送達|送達|抵達|到達|取回)/)?.[0] || "";
    const rawNote = afterTime.slice(actionPrefix.length);
    const note = normalizeRouteNote(rawNote);
    if (note) {
      return {
        routeText: beforeAndTime + actionPrefix,
        note
      };
    }
    return { routeText: normalized, note: "" };
  }

  const compactAfterAction = normalized.match(/(?:隔日送達|送達|抵達|到達|取回)(\d{3,4})(\D.+)$/);
  if (compactAfterAction) {
    const note = normalizeRouteNote(compactAfterAction[2]);
    if (note) return { routeText: normalized.slice(0, -compactAfterAction[2].length), note };
  }

  const compactBeforeAction = normalized.match(/(\d{3,4})(?:隔日送達|送達|抵達|到達|取回)(\D.+)$/);
  if (compactBeforeAction) {
    const note = normalizeRouteNote(compactBeforeAction[2]);
    if (note) return { routeText: normalized.slice(0, -compactBeforeAction[2].length), note };
  }

  return { routeText: normalized, note: "" };
}

function normalizeRouteNote(value) {
  return String(value || "")
    .replace(/[：]/g, ":")
    .replace(/^[-,，。:：]+/, "")
    .trim();
}

function hasStandaloneNumericDestination(line) {
  const numericPlaces = [...NORTH_PLACES, ...SOUTH_PLACES].filter((place) => /^\d+$/.test(place));
  return numericPlaces.some((place) =>
    new RegExp(`至${place}(?:隔日送達|送達|抵達|到達|取回)$`).test(line)
  );
}

function extractTime(line) {
  const colon = line.match(/(\d{1,2}):(\d{2})/);
  if (colon) return `${colon[1].padStart(2, "0")}:${colon[2]}`;

  const compact = line.match(/(?:隔日送達|送達|抵達|到達|取回)(\d{3,4})|(\d{3,4})(?:隔日送達|送達|抵達|到達|取回)/);
  if (!compact) return "";
  const digits = (compact[1] || compact[2]).padStart(4, "0");
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

function parseContact(line) {
  if (!line) return { name: "業務", phone: "", entries: [] };
  const body = line.replace(/^聯絡人_/, "").trim();
  const parts = body.split("_");
  const name = (parts[0] || "業務").trim();
  const phoneText = (parts.slice(1).join("_") || "").trim();
  const names = splitContactNames(name);
  const phones = splitPhoneNumbers(phoneText);
  const entries = names
    .map((contactName, index) => ({
      name: contactName,
      phone: phones[index] || (phones.length === 1 ? phones[0] : "")
    }))
    .filter((entry) => entry.name && entry.phone);
  return { name, phone: phones[0] || phoneText, entries };
}

function splitContactNames(value) {
  return normalizeText(value)
    .split(/[\/,、]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function splitPhoneNumbers(value) {
  return normalizeText(value)
    .split(/[\/,、 ]+/)
    .map((item) => item.replace(/[^\d]/g, ""))
    .filter((item) => /^09\d{8}$/.test(item));
}

function findPhoneForContact(name) {
  const target = normalizeText(name).trim().toLocaleLowerCase();
  if (!target || target === "業務") return "";

  const directory = new Map();
  schedules.forEach((schedule) => {
    (schedule.contactEntries || []).forEach((entry) => {
      const key = normalizeText(entry.name).trim().toLocaleLowerCase();
      if (key && entry.phone && !directory.has(key)) directory.set(key, entry.phone);
    });

    const names = splitContactNames(schedule.contact);
    const phones = splitPhoneNumbers(schedule.phone);
    names.forEach((contactName, index) => {
      const key = normalizeText(contactName).trim().toLocaleLowerCase();
      const phone = phones[index] || (phones.length === 1 ? phones[0] : "");
      if (key && phone && !directory.has(key)) directory.set(key, phone);
    });
  });

  return directory.get(target) || "";
}

function syncContactPhone(schedule, contactValue) {
  schedule.contactEntries = [];
  if (!contactValue.trim()) {
    schedule.phone = "";
  } else if (!schedule.phone) {
    schedule.phone = findPhoneForContact(contactValue);
  }
  return schedule.phone || "";
}

function matchCustomPlace(value) {
  const normalized = normalizeText(value).replace(/\s+/g, "").trim();
  if (!normalized) return null;
  // Exact name first, then the longest custom name contained in the text (e.g. 「空總B棟」 → 空總).
  const exact = customPlaces.find((place) => place.name === normalized);
  if (exact) return exact;
  return customPlaces
    .filter((place) => place.name.length >= 2 && normalized.includes(place.name))
    .sort((a, b) => b.name.length - a.name.length)[0] || null;
}

function classifyRegion(from) {
  const custom = matchCustomPlace(from);
  if (custom) return custom.region;
  if (placeMatchesList(from, SOUTH_PLACES)) return "south";
  if (placeMatchesList(from, NORTH_PLACES)) return "north";
  return "unknown";
}

function classifyRouteRegion(from, to) {
  const originRegion = classifyRegion(from);
  if (originRegion !== "unknown") return originRegion;
  return classifyRegion(to);
}

function placeMatchesList(value, places) {
  const normalized = normalizeText(value).trim();
  return places.some((place) => place === "802" ? normalized === place : normalized.includes(place));
}

function scheduleNeedsReview(schedule) {
  if (schedule.warningAcknowledged) return false;
  // 區域只看起點：終點不一定和起點同區，終點不在地點清單不用待確認。
  return Boolean(schedule.parseWarning) ||
    classifyRegion(schedule.from) === "unknown";
}

function classifyDelivery(instruments) {
  const normalized = normalizeText(instruments).toUpperCase();
  if (/(^|[^A-Z])EX\d+/.test(normalized)) return "cargo";
  return CARGO_CODES.some((code) => normalized.includes(code.toUpperCase())) ? "cargo" : "self";
}

function renderTable() {
  renderTableRows();
  renderPhoneList();
  renderAlerts();
  renderTitles();
  syncRegionSeg();
}

function renderTableRows() {
  const readOnly = isSharedReadOnly();
  scheduleBody.innerHTML = "";
  if (!schedules.length) {
    scheduleBody.innerHTML = '<tr class="empty-row"><td colspan="12">匯入正式資料後，這裡會顯示可編輯的行程。</td></tr>';
    summaryText.textContent = "尚未匯入行程";
    return;
  }

  const visibleIndexes = getVisibleScheduleIndexes();
  if (!visibleIndexes.length) {
    scheduleBody.innerHTML = '<tr class="empty-row"><td colspan="12">目前篩選範圍沒有行程。</td></tr>';
    updateSummaryText(0);
    return;
  }

  document.querySelectorAll("#deskOrderSeg [data-order]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.order === deskOrder));
  });
  const byDay = deskOrder !== "region" ? orderByDay(visibleIndexes, deskOrder) : null;
  const rowIndexes = byDay ? byDay.order : visibleIndexes;
  let previousRegion = "";
  let previousDay = null;
  let companyDividerShown = false;
  const hints = buildConsolidationHints();
  const hintMemberIndexes = new Set(hints.flatMap((hint) => hint.indexes));
  const hintShown = new Set();
  rowIndexes.forEach((index) => {
    const schedule = schedules[index];
    if (byDay) {
      if (schedule.date !== previousDay) {
        scheduleBody.appendChild(createDayDivider(schedule.date));
        previousDay = schedule.date;
      }
    } else {
      if (schedule.delivery === "company" && !companyDividerShown) {
        scheduleBody.appendChild(createCompanyDeliveryDivider());
        companyDividerShown = true;
        previousRegion = "";
      }

      if (schedule.delivery !== "company" && schedule.region !== previousRegion) {
        scheduleBody.appendChild(createRegionDivider(schedule.region));
        previousRegion = schedule.region;
      }
    }

    const hint = hints.find((item) => item.indexes.includes(index));
    if (hint && !hintShown.has(hint)) {
      scheduleBody.appendChild(createConsolidationHintRow(hint));
      hintShown.add(hint);
    }

    const row = rowTemplate.content.firstElementChild.cloneNode(true);
    row.dataset.index = String(index);
    if (hintMemberIndexes.has(index)) row.classList.add("consolidate-member");
    if (isHighlighted(index)) row.classList.add("flash");
    if (byDay?.continues.has(index)) row.classList.add("chained");
    const needsReview = scheduleNeedsReview(schedule);
    if (needsReview) {
      row.classList.add("needs-review");
      row.title = "醫院無法辨識，或數字院所與時間相連，請人工確認";
      row.querySelector("[data-remove]").parentElement.prepend(createReviewButton(index, readOnly));
    }
    bindScheduleFields(row, index, readOnly);
    scheduleBody.appendChild(row);

    const unknownPlaces = needsReview ? unknownPlacesOf(schedule) : [];
    if (unknownPlaces.length) {
      const fixRow = document.createElement("tr");
      fixRow.className = "place-fix-row";
      const cell = document.createElement("td");
      cell.colSpan = 12;
      unknownPlaces.forEach((name) => cell.appendChild(createPlaceFix(name, readOnly)));
      fixRow.appendChild(cell);
      scheduleBody.appendChild(fixRow);
    }
  });

  updateSummaryText(visibleIndexes.length);
}

function createReviewButton(index, readOnly) {
  const warning = document.createElement("button");
  warning.type = "button";
  warning.className = "review-warning";
  warning.textContent = "✓";
  warning.title = "確認沒問題，取消提醒";
  warning.setAttribute("aria-label", "確認沒問題，取消提醒");
  warning.disabled = readOnly;
  warning.addEventListener("click", () => {
    schedules[index].warningAcknowledged = true;
    schedules[index].parseWarning = false;
    markUserEdit();
    saveAppState();
    markCollaborationDirty();
    renderTable();
    renderOutputs();
    renderTracker({ keepSelection: true });
  });
  return warning;
}

// Shared by the desktop table row and the phone card: every [data-field] edits schedules[index].
function bindScheduleFields(root, index, readOnly) {
  const schedule = schedules[index];
  root.querySelectorAll("[data-field]").forEach((field) => {
    field.value = schedule[field.dataset.field] || "";
    field.disabled = readOnly;
    // 隔天才送達的備註（12/22 07:50 送達）用橘色標出來。
    if (field.dataset.field === "note") {
      const markArrival = () => field.classList.toggle("arrival-note",
        schedules[index]?.action === "取回" && ARRIVAL_NOTE_PATTERN.test(field.value.trim()));
      markArrival();
      field.addEventListener("input", markArrival);
    }
    field.addEventListener("input", () => {
      schedules[index][field.dataset.field] = field.value;
      if (field.dataset.field === "from" || field.dataset.field === "to") {
        schedules[index].warningAcknowledged = false;
      }
      if (field.dataset.field === "contact") {
        const phoneField = root.querySelector('[data-field="phone"]');
        const phone = syncContactPhone(schedules[index], field.value);
        if (phoneField) phoneField.value = phone;
      }
      markUserEdit();
      saveAppState();
      markCollaborationDirty();
      renderOutputs();
      renderTracker({ keepSelection: true });
    });
    if (field.dataset.field === "from" || field.dataset.field === "to") {
      field.addEventListener("change", () => {
        schedules[index].region = classifyRouteRegion(schedules[index].from, schedules[index].to);
        saveAppState();
        markCollaborationDirty();
        renderTable();
        renderOutputs();
        renderTracker({ keepSelection: true });
      });
    }
    if (["date", "time", "action", "instruments", "contact", "phone", "region", "note"].includes(field.dataset.field)) {
      // Refresh hints, the phone list and the other view once the edit is finished (not on every keystroke).
      field.addEventListener("change", () => renderTable());
    }
    if (field.dataset.field === "contact" || field.dataset.field === "phone") {
      field.addEventListener("change", () => offerContactMemory(index, field.dataset.field));
    }
    if (field.dataset.field === "delivery") {
      field.addEventListener("change", () => {
        saveAppState();
        markCollaborationDirty();
        renderTable();
        renderOutputs();
        renderTracker({ keepSelection: true });
      });
    }
  });
  root.querySelectorAll("[data-remove]").forEach((button) => {
    button.disabled = readOnly;
    button.addEventListener("click", () => {
      if (!window.confirm("刪除這筆行程？（只刪 App 裡的，Sheet 不會變）")) return;
      schedules.splice(index, 1);
      expandedPhoneIndex = -1;
      markUserEdit();
      saveAppState();
      markCollaborationDirty();
      renderTable();
      renderOutputs();
      renderTracker({ keepSelection: true });
    });
  });
}

function formatRangeTitle() {
  const range = getSelectedDateRange();
  if (!range) return "日期範圍無效";
  return `${range.start.getMonth() + 1}.${range.start.getDate()} – ${range.end.getMonth() + 1}.${range.end.getDate()}`;
}

function renderTitles() {
  const title = formatRangeTitle();
  rangeTitle.textContent = title;
  boardTitle.textContent = title;
}

function renderAlerts() {
  alertsBar.innerHTML = "";
  document.getElementById("syncBanner").hidden = !(hasLocalEdits && schedules.length);
  const visible = new Set(getVisibleScheduleIndexes());
  const review = [...visible].filter((index) => scheduleNeedsReview(schedules[index]));
  const hints = buildConsolidationHints().filter((hint) => hint.indexes.some((index) => visible.has(index)));
  if (review.length) {
    let reviewCursor = 0;
    alertsBar.appendChild(createAlertChip(`待確認 ${review.length} 筆`, "chip-warn", () => {
      const target = review[reviewCursor % review.length];
      reviewCursor += 1;
      jumpToSchedule(target, [target]);
    }));
  }
  if (hints.length) {
    alertsBar.appendChild(createAlertChip(`可併成一趟 ${hints.length} 組${hints.length > 1 ? "（點一下看下一組）" : ""}`, "chip-merge", () => {
      const hint = hints[mergeAlertCursor % hints.length];
      mergeAlertCursor += 1;
      pinHint(hint);
      jumpToSchedule(hint.indexes[0], hint.indexes);
    }));
  }
}

function createAlertChip(text, className, onClick) {
  const chip = document.createElement("button");
  chip.type = "button";
  chip.className = `chip ${className}`;
  chip.textContent = text;
  chip.addEventListener("click", onClick);
  return chip;
}

function isPhoneLayout() {
  return Boolean(window.matchMedia?.("(max-width: 760px)").matches);
}

// Scroll to a schedule and outline it (and the rest of its group) for a few seconds.
function jumpToSchedule(index, highlight = [index]) {
  const schedule = schedules[index];
  if (!schedule) return;
  highlightedIndexes = new Set(highlight);
  clearTimeout(highlightTimer);
  if (isPhoneLayout()) {
    selectedPhoneDay = schedule.date || "";
    phoneDayChosenByUser = true;
    expandedPhoneIndex = highlight.length === 1 ? index : -1;
    renderPhoneList();
    phoneList.querySelector(`[data-m-index="${index}"]`)?.scrollIntoView?.({ block: "center", behavior: "smooth" });
  } else {
    renderTableRows();
    const row = scheduleBody.querySelector(`tr[data-index="${index}"]`);
    row?.scrollIntoView?.({ block: "center", behavior: "smooth" });
  }
  highlightTimer = setTimeout(() => {
    highlightedIndexes = new Set();
    document.querySelectorAll(".flash").forEach((element) => {
      const index = Number(element.dataset.index ?? element.dataset.mIndex);
      if (!pinnedIndexes().has(index)) element.classList.remove("flash");
    });
  }, 6000);
}

function pinnedIndexes() {
  const pinned = new Set();
  if (!pinnedHintKeys.size) return pinned;
  buildConsolidationHints().forEach((hint) => {
    if (pinnedHintKeys.has(hint.key)) hint.indexes.forEach((index) => pinned.add(index));
  });
  return pinned;
}

function isHighlighted(index) {
  return highlightedIndexes.has(index) || pinnedIndexes().has(index);
}

function pinHint(hint) {
  if (!pinnedHintKeys.has(hint.key)) {
    pinnedHintKeys.add(hint.key);
    saveAppState();
  }
}

function dismissHint(hint) {
  dismissedHintKeys.add(hint.dismissKey);
  pinnedHintKeys.delete(hint.key);
  highlightedIndexes = new Set();
  saveAppState();
  renderTable();
  renderTracker({ keepSelection: true });
}

// ---------- Phone: day strip + compact list ----------

function getRangeDays() {
  const range = getSelectedDateRange();
  if (!range) return [];
  const days = [];
  for (let i = 0; i < range.days; i += 1) {
    days.push(new Date(range.start.getFullYear(), range.start.getMonth(), range.start.getDate() + i));
  }
  return days;
}

function monthDayLabel(date) {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function renderPhoneList() {
  const visibleIndexes = getVisibleScheduleIndexes();
  const days = getRangeDays();
  const labels = days.map(monthDayLabel);
  const hasSchedule = new Set(visibleIndexes.map((index) => schedules[index].date));
  if (!phoneDayChosenByUser || !labels.includes(selectedPhoneDay)) {
    const today = monthDayLabel(new Date());
    selectedPhoneDay = labels.find((label, i) => days[i] >= new Date(new Date().toDateString()) && hasSchedule.has(label))
      || (labels.includes(today) ? today : labels.find((label) => hasSchedule.has(label)) || labels[0] || "");
  }

  dayStrip.innerHTML = "";
  dayStrip.style.setProperty("--days", String(Math.max(days.length, 1)));
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  days.forEach((date, i) => {
    const label = labels[i];
    const button = document.createElement("button");
    button.type = "button";
    button.className = "day-btn";
    const active = phoneScope === "day" && label === selectedPhoneDay;
    if (active) button.classList.add("active");
    if (hasSchedule.has(label)) button.classList.add("has");
    if (date.getDay() === 0 || date.getDay() === 6) button.classList.add("weekend");
    const holiday = holidayNameOf(date);
    if (holiday) {
      button.classList.add("holiday");
      button.title = holiday;
    }
    button.setAttribute("aria-pressed", String(active));
    button.setAttribute("aria-label", `${label}（${weekdays[date.getDay()]}）${holiday ? ` ${holiday}` : ""}${hasSchedule.has(label) ? "有行程" : "沒有行程"}`);
    const w = document.createElement("span");
    w.className = "w";
    w.textContent = weekdays[date.getDay()];
    const n = document.createElement("span");
    n.className = "n";
    n.textContent = String(date.getDate());
    const dot = document.createElement("span");
    dot.className = "dot";
    button.append(w, n, dot);
    button.addEventListener("click", () => {
      selectedPhoneDay = label;
      phoneDayChosenByUser = true;
      setPhoneScope("day");
      expandedPhoneIndex = -1;
      renderPhoneList();
    });
    dayStrip.appendChild(button);
  });

  phoneList.innerHTML = "";
  if (!schedules.length) {
    phoneList.innerHTML = '<p class="phone-empty">匯入正式資料後，這裡會顯示行程。</p>';
    return;
  }
  function setPhoneScope(scope) {
  phoneScope = scope === "all" ? "all" : "day";
  try {
    localStorage.setItem(PHONE_SCOPE_KEY, phoneScope);
  } catch {
    // Falls back to one day next visit.
  }
}

document.querySelectorAll("#phoneScopeSeg [data-scope]").forEach((button) => {
  button.addEventListener("click", () => {
    setPhoneScope(button.dataset.scope);
    expandedPhoneIndex = -1;
    renderPhoneList();
    if (phoneScope === "day") dayStrip.querySelector(".day-btn.active")?.scrollIntoView?.({ block: "nearest" });
  });
});

document.querySelectorAll("#phoneOrderSeg [data-order]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.order === phoneOrder));
  });
  document.querySelectorAll("#phoneScopeSeg [data-scope]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.scope === phoneScope));
  });
  // Phone list: each day in time order (trips without a time go last), or chained by route.
  const orderDay = (label) => {
    const timeOrdered = visibleIndexes
      .filter((index) => schedules[index].date === label)
      .sort((a, b) => getTimeSortValue(schedules[a].time) - getTimeSortValue(schedules[b].time) || a - b);
    const result = phoneOrder === "route" ? chainByRoute(timeOrdered) : { order: timeOrdered, continues: new Set() };
    result.order.forEach((index) => { if (result.continues.has(index)) continuing.add(index); });
    return result.order;
  };
  const continuing = new Set();
  const undated = visibleIndexes.filter((index) => !labels.includes(schedules[index].date));
  const emptyNote = (text) => {
    const empty = document.createElement("p");
    empty.className = "phone-empty";
    empty.textContent = text;
    phoneList.appendChild(empty);
  };
  const hints = buildConsolidationHints();
  const hintShown = new Set();
  const appendItems = (indexes) => indexes.forEach((index) => {
    const hint = hints.find((item) => item.indexes.includes(index));
    if (hint && !hintShown.has(hint)) {
      phoneList.appendChild(createHintButton(hint, "hint-card"));
      hintShown.add(hint);
    }
    const item = createPhoneItem(index);
    if (continuing.has(index)) item.classList.add("chained");
    phoneList.appendChild(item);
  });
  if (phoneScope === "all") {
    let shown = 0;
    days.forEach((date, i) => {
      const dayIndexes = orderDay(labels[i]);
      if (!dayIndexes.length) return;
      const title = document.createElement("h3");
      title.className = "phone-day-title";
      const holiday = holidayNameOf(date);
      title.textContent = `${labels[i]}（${weekdays[date.getDay()]}）${holiday ? ` ${holiday}` : ""} · ${dayIndexes.length} 筆`;
      phoneList.appendChild(title);
      appendItems(dayIndexes);
      shown += dayIndexes.length;
    });
    if (!shown) emptyNote("選取的日期區間沒有行程。");
  } else {
    const dayIndexes = orderDay(selectedPhoneDay);
    if (!dayIndexes.length) emptyNote(`${selectedPhoneDay || "這天"} 沒有行程。`);
    appendItems(dayIndexes);
  }
  if (undated.length) {
    const title = document.createElement("p");
    title.className = "phone-group-title";
    title.textContent = "日期不在範圍內或無法辨識";
    phoneList.appendChild(title);
    appendItems(undated);
  }
}

function formatPhoneDisplay(value) {
  const digits = String(value || "").replace(/[^\d]/g, "");
  return /^09\d{8}$/.test(digits) ? `${digits.slice(0, 4)}-${digits.slice(4, 7)}-${digits.slice(7)}` : String(value || "").trim();
}

function createPhoneItem(index) {
  const schedule = schedules[index];
  const readOnly = isSharedReadOnly();
  const expanded = expandedPhoneIndex === index;
  const item = document.createElement("article");
  item.className = "m-item";
  if (isHighlighted(index)) item.classList.add("flash");
  item.dataset.mIndex = String(index);

  const row = document.createElement("button");
  row.type = "button";
  row.className = "m-row";
  row.setAttribute("aria-expanded", String(expanded));
  const tag = document.createElement("span");
  tag.className = `tag tag-${schedule.region === "north" ? "north" : schedule.region === "south" ? "south" : "unknown"}`;
  tag.textContent = schedule.region === "north" ? "北" : schedule.region === "south" ? "中南" : "待確認";
  const body = document.createElement("span");
  body.className = "body";
  const top = document.createElement("span");
  top.className = "top";
  if (scheduleNeedsReview(schedule)) {
    const mark = document.createElement("span");
    mark.className = "review";
    mark.textContent = "！";
    top.appendChild(mark);
  }
  const when = document.createElement("span");
  when.className = "when";
  when.textContent = [schedule.time, schedule.action].filter(Boolean).join(" ") || "時間未填";
  const routeText = document.createElement("span");
  routeText.className = "route";
  routeText.textContent = `${schedule.from || "未填"} → ${schedule.to || "未填"}`;
  top.append(when, routeText);
  const code = document.createElement("span");
  code.className = "code";
  const arrivalMatch = schedule.action === "取回" ? String(schedule.note || "").match(ARRIVAL_NOTE_PATTERN) : null;
  code.textContent = schedule.instruments || "儀器未填";
  if (arrivalMatch) {
    const chip = document.createElement("span");
    chip.className = "arrival-chip";
    chip.textContent = `${arrivalMatch[1]} ${arrivalMatch[2].padStart(2, "0")}:${arrivalMatch[3]} 送達`;
    code.append(" ", chip);
  }
  body.append(top, code);
  row.append(tag, body);
  // 右側：聯絡人和電話（沒有聯絡人時顯示「業務」）；電話點了直接撥打。
  // 電話是連結，不能放在按鈕裡，所以按鈕、聯絡人、展開箭頭並排放在 m-head。
  const head = document.createElement("div");
  head.className = "m-head";
  const who = document.createElement("span");
  who.className = "who";
  const whoName = document.createElement("span");
  whoName.className = "who-name";
  whoName.textContent = schedule.contact || "業務";
  who.appendChild(whoName);
  const firstPhone = splitPhoneNumbers(schedule.phone || "")[0] || "";
  const dialDigits = firstPhone.replace(/[^\d+]/g, "");
  if (dialDigits) {
    const call = document.createElement("a");
    call.className = "who-phone";
    call.href = `tel:${dialDigits}`;
    call.textContent = formatPhoneDisplay(firstPhone);
    call.setAttribute("aria-label", `打電話給 ${schedule.contact || "業務"} ${formatPhoneDisplay(firstPhone)}`);
    who.appendChild(call);
  }
  const toggle = () => {
    expandedPhoneIndex = expanded ? -1 : index;
    renderPhoneList();
  };
  const chevron = document.createElement("button");
  chevron.type = "button";
  chevron.className = "m-chev";
  chevron.setAttribute("aria-expanded", String(expanded));
  chevron.setAttribute("aria-label", expanded ? "收合" : "展開編輯");
  chevron.innerHTML = expanded
    ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg>'
    : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
  chevron.addEventListener("click", toggle);
  row.addEventListener("click", toggle);
  head.append(row, who, chevron);
  item.appendChild(head);
  if (!expanded) return item;

  const card = document.createElement("div");
  card.className = "m-card";
  const route = document.createElement("div");
  route.className = "m-route";
  route.textContent = `${schedule.from} → ${schedule.to}　${[schedule.time, schedule.action].filter(Boolean).join(" ")}`;
  card.appendChild(route);
  unknownPlacesOf(schedule).forEach((name) => card.appendChild(createPlaceFix(name, readOnly)));

  const fields = document.createElement("div");
  fields.className = "m-fields";
  fields.innerHTML = `
    <label>起點<input data-field="from"></label>
    <label>終點<input data-field="to"></label>
    <label>時間<input data-field="time" inputmode="numeric"></label>
    <label>動作<select data-field="action"><option value="">空白</option><option value="送達">送達</option><option value="隔日送達">隔日送達</option><option value="取回">取回</option></select></label>
    <label class="wide">儀器<input data-field="instruments"></label>
    <label>運送<select data-field="delivery"><option value="cargo">物流貨運</option><option value="self">同仁自送</option><option value="company">公司物流自送</option><option value="ship">寄送</option></select></label>
    <label>區域<select data-field="region"><option value="north">北區</option><option value="south">中南區</option><option value="unknown">待確認</option></select></label>
    <label>聯絡人<input data-field="contact"></label>
    <label>電話<input data-field="phone" inputmode="tel"></label>
    <label class="wide">備註<input data-field="note"></label>`;
  card.appendChild(fields);

  const phone = String(schedule.phone || "").replace(/[^\d+]/g, "");
  const contact = document.createElement("div");
  contact.className = "m-contact";
  const name = document.createElement("span");
  name.textContent = schedule.contact || "業務";
  const phoneText = document.createElement("span");
  phoneText.className = "phone";
  phoneText.textContent = schedule.phone || "";
  contact.append(name, phoneText);
  if (phone) {
    const call = document.createElement("a");
    call.className = "call-btn";
    call.href = `tel:${phone}`;
    call.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>撥號';
    contact.appendChild(call);
  }
  card.appendChild(contact);

  const actions = document.createElement("div");
  actions.className = "m-actions";
  if (scheduleNeedsReview(schedule)) actions.appendChild(createReviewButton(index, readOnly));
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "danger-btn";
  remove.dataset.remove = "";
  remove.textContent = "刪除這筆";
  actions.appendChild(remove);
  card.appendChild(actions);

  bindScheduleFields(card, index, readOnly);
  item.appendChild(card);
  return item;
}

function updateSummaryText(visibleCount) {
  const northCount = schedules.filter((item) => item.region === "north").length;
  const southCount = schedules.filter((item) => item.region === "south").length;
  const companyCount = schedules.filter((item) => item.delivery === "company").length;
  const reviewCount = schedules.filter(scheduleNeedsReview).length;
  const consolidateCount = buildConsolidationHints().length;
  const filterLabel = getScheduleFilterLabel();
  const filterText = scheduleRegionFilter.value === "all" ? "" : `，目前顯示 ${filterLabel} ${visibleCount} 筆`;
  summaryText.textContent = `共 ${schedules.length} 筆，北區 ${northCount} 筆，中南區 ${southCount} 筆，公司物流自送 ${companyCount} 筆${reviewCount ? `，待確認 ${reviewCount} 筆` : ""}${consolidateCount ? `，可併成一趟 ${consolidateCount} 組` : ""}${filterText}；表格${deskOrder === "time" ? "依日期與時間" : deskOrder === "route" ? "依日期與路線" : "依日期與區域"}排序`;
}

// 同一天、起點與終點相同、動作相同的多趟運送（儀器、時間可以不同）：
// 提醒「可併成一趟」並建議時間。運送方式也相同時，可在 App 內直接合併（會先詢問）；
// 合併只改 App 和分享連結，Google 表單仍需手動修改。
const CONSOLIDATE_ACTIONS = new Set(["送達", "隔日送達", "取回"]);

function buildConsolidationHints() {
  const groups = new Map();
  schedules.forEach((schedule, index) => {
    const from = normalizeText(schedule.from).trim();
    const to = normalizeText(schedule.to).trim();
    const date = String(schedule.date || "").trim();
    if (!date || !CONSOLIDATE_ACTIONS.has(schedule.action)) return;
    if (!from || !to || from === "未辨識" || to === "未辨識") return;
    const key = [date, from, to, schedule.action].join("|");
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(index);
  });

  const hints = [];
  groups.forEach((indexes, key) => {
    if (indexes.length < 2) return;
    const hint = describeConsolidation(indexes);
    hint.key = key;
    // 「不合併」記的是這組的內容；之後同路線多了或少了一筆、時間或儀器變了，會再提醒。
    hint.dismissKey = [key, ...indexes
      .map((index) => `${schedules[index].time}/${schedules[index].instruments}`)
      .sort()].join("|");
    if (dismissedHintKeys.has(hint.dismissKey)) return;
    hints.push(hint);
  });
  return hints;
}

function describeConsolidation(indexes) {
  const items = indexes
    .map((index) => schedules[index])
    .slice()
    .sort((a, b) => getTimeSortValue(a.time) - getTimeSortValue(b.time));
  const first = items[0];
  const isPickup = first.action === "取回";
  const timed = items.filter((item) => getTimeSortValue(item.time) !== Number.MAX_SAFE_INTEGER);
  const suggestedTime = timed.length
    ? (isPickup ? timed[timed.length - 1].time : timed[0].time)
    : "";
  const instruments = [...new Set(items.flatMap((item) => splitInstruments(item.instruments)))];
  const contacts = [...new Set(items
    .flatMap((item) => splitContactNames(item.contact || ""))
    .filter((name) => name && name !== "業務"))];
  const deliveries = new Set(items.map((item) => item.delivery));
  const parts = items.map((item) => `${item.time || "時間未填"} ${item.instruments || "未填"}`);

  const extras = [];
  if (deliveries.size > 1 && deliveries.has("cargo")) extras.push("改用物流貨運");
  if (contacts.length > 1) extras.push(`聯絡人 ${contacts.join("、")}`);

  const times = new Set(items.map((item) => normalizeText(item.time || "").replace(/\s+/g, "")));
  const sameDelivery = deliveries.size === 1;
  const suggestedDelivery = deliveries.has("cargo") ? "cargo" : first.delivery;
  const sameTime = times.size === 1;

  const text = `${first.date} ${first.from} → ${first.to} 有 ${items.length} 趟${first.action}（${parts.join("、")}），` +
    `建議併成一趟：${suggestedTime || "時間另定"} 一起${first.action} ${instruments.join("、") || "儀器"}` +
    `${extras.length ? `，${extras.join("，")}` : ""}。` +
    (sameDelivery
      ? (sameTime ? "時間、運送方式都相同，可直接合併。" : "只有時間不同，可直接合併。")
      : "運送方式不同，合併時可選要用哪一種。");
  return { indexes, text, suggestedTime, suggestedDelivery, instruments, mergeable: true, sameTime, sameDelivery };
}

// 合併一組行程：保留最早那筆，儀器、備註、聯絡人取聯集，時間用 time。回傳新的 schedules 陣列。
function mergeScheduleGroup(list, indexes, time, delivery) {
  const ordered = indexes
    .slice()
    .sort((a, b) => getTimeSortValue(list[a].time) - getTimeSortValue(list[b].time) || a - b);
  const items = ordered.map((index) => list[index]);
  const unique = (values) => [...new Set(values.map((value) => String(value || "").trim()).filter(Boolean))];
  const names = unique(items.flatMap((item) => splitContactNames(item.contact || "")));
  const realNames = names.filter((name) => name !== "業務");
  const entries = [];
  items.forEach((item) => (item.contactEntries || []).forEach((entry) => {
    if (entry?.name && !entries.some((known) => known.name === entry.name)) entries.push(entry);
  }));
  const merged = {
    ...items[0],
    time: time ?? items[0].time,
    delivery: delivery ?? items[0].delivery,
    instruments: unique(items.flatMap((item) => splitInstruments(item.instruments))).join("、"),
    note: unique(items.map((item) => item.note)).join("、"),
    contact: (realNames.length ? realNames : names).join("、") || items[0].contact,
    phone: unique(items.flatMap((item) => splitPhoneNumbers(item.phone || ""))).join("、"),
    contactEntries: entries,
    parseWarning: items.some((item) => item.parseWarning),
    warningAcknowledged: items.every((item) => !item.parseWarning || item.warningAcknowledged)
  };
  const drop = new Set(ordered.slice(1));
  return list
    .map((item, index) => (index === ordered[0] ? merged : item))
    .filter((item, index) => !drop.has(index));
}

let pendingMerge = null;

function openMergeDialog(hint) {
  const dialog = document.getElementById("mergeDialog");
  const items = hint.indexes
    .map((index) => schedules[index])
    .sort((a, b) => getTimeSortValue(a.time) - getTimeSortValue(b.time));
  const first = items[0];
  document.getElementById("mergeTitle").textContent = `合併 ${items.length} 筆成一趟？`;
  document.getElementById("mergeRoute").textContent = `${first.date} ${first.from} → ${first.to} ${first.action}`;
  const list = document.getElementById("mergeList");
  list.innerHTML = "";
  items.forEach((item) => {
    const li = document.createElement("li");
    li.textContent = `${item.time || "時間未填"}　${item.instruments || "未填"}${item.note ? `（${item.note}）` : ""}`;
    list.appendChild(li);
  });
  const timeRow = document.getElementById("mergeTimeRow");
  const timeSelect = document.getElementById("mergeTime");
  timeSelect.innerHTML = "";
  if (!hint.sameTime) {
    const options = [...new Set(items.map((item) => item.time).filter(Boolean))];
    options.forEach((value) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      option.selected = value === hint.suggestedTime;
      timeSelect.appendChild(option);
    });
  }
  timeRow.hidden = hint.sameTime || !timeSelect.options.length;
  const deliveryRow = document.getElementById("mergeDeliveryRow");
  const deliverySelect = document.getElementById("mergeDelivery");
  deliverySelect.value = hint.suggestedDelivery || first.delivery;
  deliveryRow.hidden = hint.sameDelivery;
  updateMergeResult(hint, first.time);
  document.getElementById("mergeTimeWarn").hidden = hint.sameTime && hint.sameDelivery;
  document.getElementById("mergeTimeWarn").innerHTML = [
    hint.sameTime ? "" : "這幾筆<strong>時間不同</strong>，合併後只留一個時間。",
    hint.sameDelivery ? "" : "這幾筆<strong>運送方式不同</strong>，合併後只留一種。"
  ].join("") + "請確認已和聯絡人說好。";
  pendingMerge = hint;
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function updateMergeResult(hint, fallbackTime) {
  const timeSelect = document.getElementById("mergeTime");
  const time = hint.sameTime ? fallbackTime : timeSelect.value || fallbackTime;
  const deliverySelect = document.getElementById("mergeDelivery");
  const deliveryText = hint.sameDelivery ? "" : `　${deliverySelect.selectedOptions[0]?.textContent || ""}`;
  document.getElementById("mergeResult").textContent =
    `合併後：${time || "時間未填"} 一起${schedules[hint.indexes[0]].action}　${hint.instruments.join("、") || "未填"}${deliveryText}`;
}

function closeMergeDialog() {
  pendingMerge = null;
  const dialog = document.getElementById("mergeDialog");
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function confirmMerge() {
  const hint = pendingMerge;
  if (!hint) return closeMergeDialog();
  const timeSelect = document.getElementById("mergeTime");
  const time = hint.sameTime || !timeSelect.value ? undefined : timeSelect.value;
  const delivery = hint.sameDelivery ? undefined : document.getElementById("mergeDelivery").value;
  const keepAt = hint.indexes
    .slice()
    .sort((a, b) => getTimeSortValue(schedules[a].time) - getTimeSortValue(schedules[b].time) || a - b)[0];
  const removedBefore = hint.indexes.filter((index) => index !== keepAt && index < keepAt).length;
  schedules = mergeScheduleGroup(schedules, hint.indexes, time, delivery);
  closeMergeDialog();
  expandedPhoneIndex = -1;
  syncReminderShown = true; // 合併視窗已提醒過要回表單修改
  markUserEdit();
  saveAppState();
  markCollaborationDirty();
  renderTable();
  renderOutputs();
  renderTracker({ keepSelection: true });
  jumpToSchedule(keepAt - removedBefore);
}

document.getElementById("mergeTime").addEventListener("change", () => {
  if (pendingMerge) updateMergeResult(pendingMerge, "");
});
document.getElementById("mergeDelivery").addEventListener("change", () => {
  if (pendingMerge) updateMergeResult(pendingMerge, schedules[pendingMerge.indexes[0]]?.time || "");
});
document.getElementById("mergeCancelBtn").addEventListener("click", closeMergeDialog);
document.getElementById("mergeConfirmBtn").addEventListener("click", confirmMerge);
document.getElementById("mergeDialog").addEventListener("close", () => { pendingMerge = null; });

function createConsolidationHintRow(hint) {
  const row = document.createElement("tr");
  row.className = "consolidate-hint";
  const cell = document.createElement("td");
  cell.colSpan = 12;
  cell.appendChild(createHintButton(hint, "hint-inline"));
  row.appendChild(cell);
  return row;
}

// Tapping a 可併成一趟 hint outlines every trip of the group and scrolls to them one after another.
const hintCursors = new Map();
function createHintButton(hint, className) {
  const box = document.createElement("div");
  box.className = `hint-box ${className}`;
  const button = document.createElement("button");
  button.type = "button";
  button.className = "hint-button";
  const label = document.createElement("strong");
  label.textContent = "可併成一趟";
  const action = document.createElement("span");
  action.className = "hint-action";
  action.textContent = `點這裡標出這 ${hint.indexes.length} 筆`;
  button.append(label, document.createTextNode(hint.text), action);
  const key = hint.indexes.join(",");
  button.addEventListener("click", () => {
    const cursor = hintCursors.get(key) || 0;
    hintCursors.set(key, cursor + 1);
    pinHint(hint);
    jumpToSchedule(hint.indexes[cursor % hint.indexes.length], hint.indexes);
  });
  box.appendChild(button);
  const actions = document.createElement("div");
  actions.className = "hint-actions";
  if (!isSharedReadOnly()) box.appendChild(actions);
  if (hint.mergeable && !isSharedReadOnly()) {
    const merge = document.createElement("button");
    merge.type = "button";
    merge.className = "hint-merge";
    merge.textContent = "直接合併";
    merge.addEventListener("click", () => openMergeDialog(hint));
    actions.appendChild(merge);
  }
  if (!isSharedReadOnly()) {
    const skip = document.createElement("button");
    skip.type = "button";
    skip.className = "hint-skip";
    skip.textContent = "不合併";
    skip.addEventListener("click", () => dismissHint(hint));
    actions.appendChild(skip);
  }
  return box;
}

function createRegionDivider(region) {
  const row = document.createElement("tr");
  const dividerClass = region === "south" ? "south-divider" : region === "north" ? "north-divider" : "unknown-divider";
  row.className = `region-divider ${dividerClass}`;
  const cell = document.createElement("td");
  cell.colSpan = 12;
  cell.textContent = region === "south" ? "中南區" : region === "north" ? "北區" : "❗️ 待確認區域";
  row.appendChild(cell);
  return row;
}

function createCompanyDeliveryDivider() {
  const row = document.createElement("tr");
  row.className = "region-divider company-divider";
  const cell = document.createElement("td");
  cell.colSpan = 12;
  cell.textContent = "公司物流自送";
  row.appendChild(cell);
  return row;
}

function getVisibleScheduleIndexes() {
  const filterValue = scheduleRegionFilter.value || "all";
  return getSortedScheduleIndexes()
    .filter((index) => filterValue === "all" || schedules[index].region === filterValue);
}

function getSortedScheduleIndexes() {
  return schedules
    .map((schedule, index) => ({ schedule, index }))
    .sort((a, b) => {
      const deliveryGroupCompare = getDeliveryGroupSortValue(a.schedule.delivery) - getDeliveryGroupSortValue(b.schedule.delivery);
      if (deliveryGroupCompare) return deliveryGroupCompare;

      const dateCompare = compareDate(a.schedule.date, b.schedule.date);
      if (dateCompare) return dateCompare;

      const regionCompare = getRegionSortValue(a.schedule.region) - getRegionSortValue(b.schedule.region);
      if (regionCompare) return regionCompare;

      const fromCompare = compareText(a.schedule.from, b.schedule.from);
      if (fromCompare) return fromCompare;

      const toCompare = compareText(a.schedule.to, b.schedule.to);
      if (toCompare) return toCompare;

      const instrumentCompare = compareText(a.schedule.instruments, b.schedule.instruments);
      if (instrumentCompare) return instrumentCompare;

      const deliveryCompare = getDeliverySortValue(a.schedule.delivery) - getDeliverySortValue(b.schedule.delivery);
      if (deliveryCompare) return deliveryCompare;

      const actionCompare = compareText(a.schedule.action, b.schedule.action);
      if (actionCompare) return actionCompare;

      const timeCompare = compareText(a.schedule.time, b.schedule.time);
      if (timeCompare) return timeCompare;

      const contactCompare = compareText(a.schedule.contact, b.schedule.contact);
      if (contactCompare) return contactCompare;

      const phoneCompare = compareText(a.schedule.phone, b.schedule.phone);
      if (phoneCompare) return phoneCompare;

      return a.index - b.index;
    })
    .map((item) => item.index);
}

function getDeliveryGroupSortValue(delivery) {
  return delivery === "company" ? 1 : 0;
}

function getRegionSortValue(region) {
  if (region === "north") return 0;
  if (region === "south") return 1;
  return 2;
}

function getDeliverySortValue(delivery) {
  if (delivery === "cargo") return 0;
  if (delivery === "self") return 1;
  if (delivery === "ship") return 1;
  if (delivery === "company") return 2;
  return 2;
}

function getScheduleFilterLabel() {
  if (scheduleRegionFilter.value === "north") return "北區";
  if (scheduleRegionFilter.value === "south") return "中南區";
  return "全區";
}

function compareText(a, b) {
  return String(a || "").localeCompare(String(b || ""), "zh-Hant", {
    numeric: true,
    sensitivity: "base"
  });
}

function compareDate(a, b) {
  const parsedA = parseScheduleDate(a);
  const parsedB = parseScheduleDate(b);
  return parsedA - parsedB;
}

function parseScheduleDate(date) {
  const resolved = resolveScheduleDate(date);
  return resolved ? resolved.getTime() : Number.MAX_SAFE_INTEGER;
}

function resolveScheduleDate(date) {
  const match = String(date || "").match(/^(\d{1,2})\/(\d{1,2})$/);
  if (!match) return null;
  const range = getSelectedDateRange();
  if (!range) return null;

  const month = Number(match[1]);
  const day = Number(match[2]);
  const candidateYears = [range.start.getFullYear() - 1, range.start.getFullYear(), range.start.getFullYear() + 1];
  return candidateYears
    .map((year) => createValidLocalDate(year, month, day))
    .filter(Boolean)
    .find((candidate) => candidate >= range.start && candidate <= range.end) || null;
}

function createValidLocalDate(year, month, day) {
  const date = new Date(year, month - 1, day);
  if (
    Number.isNaN(date.getTime()) ||
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
}

function formatDateWithWeekday(date) {
  const resolved = resolveScheduleDate(date);
  if (!resolved) return date;
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  return `${date} ${weekdays[resolved.getDay()]}`;
}

function setDefaultDateRange() {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1);
  const daysUntilNextMonday = ((8 - today.getDay()) % 7) || 7;
  const end = new Date(today.getFullYear(), today.getMonth(), today.getDate() + daysUntilNextMonday);
  rangeStartInput.value = formatDateInput(start);
  rangeEndInput.value = formatDateInput(end);
  updateDateRangeLimits();
}

function formatDateInput(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function parseDateInput(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  return createValidLocalDate(Number(match[1]), Number(match[2]), Number(match[3]));
}

function updateDateRangeLimits() {
  const start = parseDateInput(rangeStartInput.value);
  if (!start) return;

  const latestEnd = new Date(start.getFullYear(), start.getMonth(), start.getDate() + MAX_RANGE_DAYS - 1);
  rangeEndInput.min = formatDateInput(start);
  rangeEndInput.max = formatDateInput(latestEnd);

  const end = parseDateInput(rangeEndInput.value);
  if (!end || end < start) rangeEndInput.value = formatDateInput(start);
  if (end && end > latestEnd) rangeEndInput.value = formatDateInput(latestEnd);
}

function getSelectedDateRange() {
  const start = parseDateInput(rangeStartInput.value);
  const end = parseDateInput(rangeEndInput.value);
  if (!start || !end || end < start) return null;
  const days = Math.round((end - start) / 86400000) + 1;
  return days <= MAX_RANGE_DAYS ? { start, end, days } : null;
}

function getSchedulesForSelectedRange() {
  const range = getSelectedDateRange();
  if (!range) return [];

  return schedules.filter((schedule) => {
    const match = String(schedule.date || "").match(/^(\d{1,2})\/(\d{1,2})$/);
    if (!match) return false;
    const month = Number(match[1]);
    const day = Number(match[2]);
    const candidateYears = [range.start.getFullYear() - 1, range.start.getFullYear(), range.start.getFullYear() + 1];
    return candidateYears.some((year) => {
      const candidate = createValidLocalDate(year, month, day);
      return candidate && candidate >= range.start && candidate <= range.end;
    });
  });
}

function formatSelectedRangeLabel() {
  const range = getSelectedDateRange();
  if (!range) return "日期範圍無效";
  return `${range.start.getMonth() + 1}/${range.start.getDate()} 至 ${range.end.getMonth() + 1}/${range.end.getDate()}`;
}

function formatScheduleDateRangeFromSchedules() {
  const dates = [...new Set(schedules.map((schedule) => String(schedule.date || "").trim()).filter(Boolean))];
  if (!dates.length) return "日期範圍無效";
  const sortedDates = dates.sort(compareScheduleDateLabel);
  const firstDate = sortedDates[0];
  const lastDate = sortedDates[sortedDates.length - 1];
  return firstDate === lastDate ? firstDate : `${firstDate} 至 ${lastDate}`;
}

function compareScheduleDateLabel(a, b) {
  const resolvedA = resolveScheduleDate(a);
  const resolvedB = resolveScheduleDate(b);
  if (resolvedA && resolvedB) return resolvedA - resolvedB;
  const fallbackA = parseMonthDaySortValue(a);
  const fallbackB = parseMonthDaySortValue(b);
  if (fallbackA !== fallbackB) return fallbackA - fallbackB;
  return compareText(a, b);
}

function parseMonthDaySortValue(value) {
  const match = String(value || "").match(/^(\d{1,2})\/(\d{1,2})$/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  return Number(match[1]) * 100 + Number(match[2]);
}

function renderOutputs() {
  northOutput.value = buildMessage("north");
  southOutput.value = buildMessage("south");
}

async function importFromGoogleSheet(options = {}) {
  const range = getSelectedDateRange();
  if (!range) {
    setImportStatus(`日期範圍最多只能選擇 ${MAX_RANGE_DAYS} 日。`, true);
    return;
  }
  if (location.protocol === "file:") {
    setImportStatus("試算表匯入需在 Netlify 網址使用；本機仍可手動貼上資料。", true);
    return;
  }
  if (!options.auto && hasLocalEdits && schedules.length) {
    const confirmed = window.confirm("匯入後會以試算表資料取代目前畫面上的行程（包含你的修改或同事分享的內容）。確定要匯入嗎？");
    if (!confirmed) {
      setImportStatus("已取消匯入，保留目前的行程。");
      return;
    }
  }

  sheetImportBtn.disabled = true;
  setImportStatus("正在讀取合併結果...");
  try {
    const params = new URLSearchParams({
      start: rangeStartInput.value,
      end: rangeEndInput.value
    });
    const response = await apiFetch(`/api/schedules?${params}`);
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "無法讀取試算表");

    importWarnings = Array.isArray(data.warnings) ? data.warnings : [];
    setHospitalContacts(data.contacts);
    rawInput.value = recordsToRawText(data.records || []);
    schedules = parseInput(rawInput.value);
    hasLocalEdits = false;
    syncReminderShown = false;
    phoneDayChosenByUser = false;
    expandedPhoneIndex = -1;
    saveAppState();
    markCollaborationDirty();
    renderTable();
    renderOutputs();
    renderTracker();
    const warningText = importWarnings.length ? `；❗️ ${importWarnings.join("；")}` : "";
    setImportStatus(
      `已匯入 ${schedules.length} 筆，範圍 ${formatSelectedRangeLabel()}${warningText}`,
      importWarnings.length > 0
    );
    if (!options.auto) trackUsage("import");
  } catch (error) {
    setImportStatus(error.message || "匯入失敗，請稍後再試。", true);
  } finally {
    sheetImportBtn.disabled = false;
  }
}

function recordsToRawText(records) {
  const grouped = new Map();
  records.forEach((record) => {
    const date = String(record.date || "");
    const text = String(record.text || "").trim().replace(/^"+|"+$/g, "");
    if (!date || !text || isNoScheduleSourceText(text)) return;
    if (!grouped.has(date)) grouped.set(date, []);
    grouped.get(date).push(text);
  });

  const lines = [];
  grouped.forEach((entries, date) => {
    if (lines.length) lines.push("");
    lines.push(date);
    entries.forEach((entry) => lines.push(`"${entry}"`));
  });
  return lines.join("\n");
}

function saveAppState() {
  try {
    localStorage.setItem(APP_STORAGE_KEY, JSON.stringify({
      rawInput: rawInput.value,
      schedules,
      importWarnings,
      rangeStart: rangeStartInput.value,
      rangeEnd: rangeEndInput.value,
      messageFormat: messageFormatSelect.value,
      scheduleRegionFilter: scheduleRegionFilter.value,
      hasLocalEdits,
      pinnedHintKeys: [...pinnedHintKeys],
      dismissedHintKeys: [...dismissedHintKeys]
    }));
  } catch {
    // The app remains usable when browser storage is unavailable.
  }
}

function restoreAppState() {
  try {
    const saved = JSON.parse(localStorage.getItem(APP_STORAGE_KEY) || "null");
    if (!saved || !Array.isArray(saved.schedules)) return;

    rawInput.value = String(saved.rawInput || "");
    schedules = normalizeScheduleArray(saved.schedules);
    importWarnings = Array.isArray(saved.importWarnings) ? saved.importWarnings : [];
    hasLocalEdits = saved.hasLocalEdits === true;
    pinnedHintKeys = new Set(Array.isArray(saved.pinnedHintKeys) ? saved.pinnedHintKeys : []);
    dismissedHintKeys = new Set(Array.isArray(saved.dismissedHintKeys) ? saved.dismissedHintKeys : []);
    if (saved.rangeStart) rangeStartInput.value = saved.rangeStart;
    if (saved.rangeEnd) rangeEndInput.value = saved.rangeEnd;
    if (saved.messageFormat === "traditional" || saved.messageFormat === "modern") {
      messageFormatSelect.value = saved.messageFormat;
    }
    if (saved.scheduleRegionFilter === "all" || saved.scheduleRegionFilter === "north" || saved.scheduleRegionFilter === "south") {
      scheduleRegionFilter.value = saved.scheduleRegionFilter;
    }
    updateDateRangeLimits();
  } catch {
    clearSavedState();
  }
}

function clearSavedState() {
  try {
    localStorage.removeItem(APP_STORAGE_KEY);
  } catch {
    // Clearing the current screen still succeeds when storage is unavailable.
  }
}

async function shareCurrentEdit() {
  if (!schedules.length) {
    setShareStatus("目前沒有可分享的行程。", true);
    return;
  }
  saveAppState();
  await shareScheduleDirectly();
}

function exportEditFile() {
  if (!schedules.length) {
    setShareStatus("目前沒有可匯出的行程。", true);
    return;
  }
  if (!window.confirm("備份檔會包含目前行程與電話資料，請只傳給可信任同事。")) return;

  saveAppState();
  const data = {
    type: "line-schedule-tool-edit",
    version: APP_VERSION,
    exportedAt: new Date().toISOString(),
    payload: createCompactSharePayload()
  };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json;charset=utf-8" });
  const link = document.createElement("a");
  const objectUrl = URL.createObjectURL(blob);
  link.href = objectUrl;
  link.download = createEditFileName();
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
  setShareStatus("已匯出備份檔，可作為離線備份、還原或轉移使用。");
}

async function importEditFile(event) {
  const file = event.target.files?.[0];
  event.target.value = "";
  if (!file) return;

  try {
    const text = await file.text();
    const data = JSON.parse(text);
    const payload = data?.payload || data;
    applySharedState(payload);
    saveAppState();
    markCollaborationDirty();
    renderTable();
    renderOutputs();
    renderTracker();
    setShareStatus(`已匯入備份「${file.name}」，可接續編輯。`);
  } catch {
    setShareStatus("備份檔無法讀取，請確認是本程式匯出的 JSON 檔。", true);
  }
}

function createEditFileName() {
  const dates = schedules.map((schedule) => schedule.date).filter(Boolean);
  const today = new Date().toISOString().slice(0, 10);
  const firstDate = dates[0] || today;
  const lastDate = dates[dates.length - 1] || firstDate;
  return `儀器排程備份_${sanitizeFileName(firstDate)}-${sanitizeFileName(lastDate)}.json`;
}

function sanitizeFileName(value) {
  return String(value || "")
    .replace(/[\\/:*?"<>|]/g, "-")
    .replace(/\s+/g, "")
    .slice(0, 30) || "未命名";
}

function prepareCollaborationPanel() {
  updateCollaborationPanel();
}

function createSharedScheduleObject(documentId, version = 1) {
  const now = new Date().toISOString();
  return {
    documentId,
    title: buildDefaultScheduleTitle(),
    dateRange: formatScheduleDateRangeFromSchedules(),
    schemaVersion: 1,
    appVersion: APP_VERSION,
    scheduleData: createCompactSharePayload(),
    shareMode: "edit",
    version,
    createdAt: currentSharedSchedule?.createdAt || now,
    createdBy: currentSharedSchedule?.createdBy || getMockUserName(),
    updatedAt: now,
    updatedBy: getMockUserName(),
    status: "active"
  };
}

function ensureCurrentScheduleIsShared() {
  if (!schedules.length) throw new Error("目前沒有可分享的行程。");

  if (!currentSharedSchedule) {
    currentSharedSchedule = createSharedScheduleObject(createMockDocumentId(), 1);
    saveMockSharedSchedule(currentSharedSchedule);
    currentShareUrl = buildCollaborationUrl(currentSharedSchedule.documentId);
    collaborationDirty = false;
    updateUrlForCollaboration(currentSharedSchedule.documentId);
    updateCollaborationPanel();
    return currentShareUrl;
  }

  const stored = getMockSharedSchedule(currentSharedSchedule.documentId);
  if (!stored || stored.status !== "active") {
    throw new Error("分享連結已失效，請重新整理後再試。");
  }
  if (stored.version !== currentSharedSchedule.version) {
    throw new Error("排程已被更新，請先重新載入最新內容。");
  }

  currentSharedSchedule = {
    ...createSharedScheduleObject(currentSharedSchedule.documentId, stored.version + 1),
    createdAt: stored.createdAt,
    createdBy: stored.createdBy
  };
  saveMockSharedSchedule(currentSharedSchedule);
  currentShareUrl = buildCollaborationUrl(currentSharedSchedule.documentId);
  collaborationDirty = false;
  updateUrlForCollaboration(currentSharedSchedule.documentId);
  updateCollaborationPanel();
  return currentShareUrl;
}

function createMockCollaboration() {
  if (!schedules.length) {
    setShareStatus("目前沒有可建立協作的行程。", true);
    return;
  }
  const documentId = createMockDocumentId();
  currentSharedSchedule = createSharedScheduleObject(documentId, 1);
  saveMockSharedSchedule(currentSharedSchedule);
  currentShareUrl = buildCollaborationUrl(currentSharedSchedule.documentId);
  collaborationDirty = false;
  updateUrlForCollaboration(currentSharedSchedule.documentId);
  updateCollaborationPanel("已儲存");
  setEditorReadOnly(false);
  openShareDialog(currentShareUrl);
  setShareStatus("已建立 Mock 協作連結，可複製到 LINE。");
}

function saveMockCollaboration() {
  if (!currentSharedSchedule) {
    createMockCollaboration();
    return;
  }
  const stored = getMockSharedSchedule(currentSharedSchedule.documentId);
  if (!stored || stored.status !== "active") {
    updateCollaborationPanel("協作已停止");
    setShareStatus("協作已停止，無法儲存。", true);
    return;
  }
  if (stored.version !== currentSharedSchedule.version) {
    updateCollaborationPanel("發生編輯衝突");
    setShareStatus("此排程已由其他同事更新，請先載入最新版本。", true);
    return;
  }
  if (stored.shareMode === "view") {
    updateCollaborationPanel("儲存失敗");
    setShareStatus("此協作連結為唯讀模式，無法儲存修改。", true);
    return;
  }

  updateCollaborationPanel("儲存中");
  const now = new Date().toISOString();
  currentSharedSchedule = {
    ...stored,
    title: stored.title || buildDefaultScheduleTitle(),
    shareMode: "edit",
    dateRange: formatSelectedRangeLabel(),
    appVersion: APP_VERSION,
    scheduleData: createCompactSharePayload(),
    version: stored.version + 1,
    updatedAt: now,
    updatedBy: getMockUserName()
  };
  saveMockSharedSchedule(currentSharedSchedule);
  collaborationDirty = false;
  updateCollaborationPanel("已儲存");
  setEditorReadOnly(false);
  setShareStatus(`已儲存 Mock 協作排程，版本 ${currentSharedSchedule.version}。`);
}

function loadLatestMockCollaboration() {
  if (!currentSharedSchedule) {
    const id = new URLSearchParams(location.search).get(COLLAB_QUERY_KEY);
    if (!id) {
      setShareStatus("目前沒有協作排程可載入。", true);
      return false;
    }
    return loadMockCollaborativeStateById(id);
  }
  return loadMockCollaborativeStateById(currentSharedSchedule.documentId);
}

function cloneMockCollaboration() {
  if (!schedules.length) {
    setShareStatus("目前沒有可另存副本的行程。", true);
    return;
  }
  const previousTitle = currentSharedSchedule?.title || buildDefaultScheduleTitle();
  currentSharedSchedule = null;
  currentShareUrl = "";
  createMockCollaboration();
  setShareStatus("已另存為新的 Mock 協作排程。");
}

function simulateMockConflict() {
  if (!currentSharedSchedule) {
    setShareStatus("請先建立或載入協作排程。", true);
    return;
  }
  const stored = getMockSharedSchedule(currentSharedSchedule.documentId);
  if (!stored || stored.status !== "active") {
    setShareStatus("此協作已停止，無法模擬衝突。", true);
    return;
  }
  const conflicted = {
    ...stored,
    version: stored.version + 1,
    updatedAt: new Date().toISOString(),
    updatedBy: "Mock 同事"
  };
  saveMockSharedSchedule(conflicted);
  updateCollaborationPanel("有新版本");
  setShareStatus("已模擬其他同事儲存新版。現在按儲存會出現版本衝突。", true);
}

function disableMockCollaboration() {
  if (!currentSharedSchedule) {
    setShareStatus("目前沒有協作可停止。", true);
    return;
  }
  if (!window.confirm("停止協作後，此連結將無法再載入或更新。確定停止？")) return;
  const stored = getMockSharedSchedule(currentSharedSchedule.documentId);
  if (!stored) return;
  const disabled = {
    ...stored,
    status: "disabled",
    updatedAt: new Date().toISOString(),
    updatedBy: getMockUserName()
  };
  saveMockSharedSchedule(disabled);
  currentSharedSchedule = disabled;
  collaborationDirty = false;
  updateCollaborationPanel("協作已停止");
  setShareStatus("Mock 協作已停止。", true);
}

async function shareMockCollaborationToLine() {
  await shareScheduleDirectly();
}

async function shareScheduleDirectly() {
  if (!schedules.length) {
    setShareStatus("目前沒有可分享的行程。", true);
    return;
  }
  setShareButtonState("正在建立分享連結…", true);
  setShareStatus("正在建立分享連結…");
  let shareUrl = "";
  try {
    setShareButtonState("正在儲存最新版…", true);
    setShareStatus("正在儲存最新版…");
    shareUrl = await createShareUrlForCurrentSchedule();
  } catch (error) {
    setShareButtonState("分享排程");
    setShareStatus(error?.message || "分享失敗，請重試。", true);
    return;
  }

  setShareButtonState("正在開啟分享…", true);
  setShareStatus("正在開啟分享…");
  const text = formatCollaborationShareText(shareUrl);
  const shareData = {
    title: "EP 排程",
    text
  };
  try {
    if (navigator.share && (!navigator.canShare || navigator.canShare(shareData))) {
      await navigator.share(shareData);
      setShareStatus("已開啟系統分享。");
      setShareButtonState("分享排程");
      return;
    }
  } catch (error) {
    if (error?.name === "AbortError") {
      setShareStatus("已取消分享。");
      setShareButtonState("分享排程");
      return;
    }
  }

  const copied = await copyTextToClipboard(text);
  setShareStatus(copied ? "分享內容已複製。" : "分享失敗，請重試。", !copied);
  setShareButtonState("分享排程");
}

async function createShareUrlForCurrentSchedule() {
  if (!schedules.length) throw new Error("目前沒有可分享的行程。");
  saveAppState();
  if (isBlobAvailable()) {
    // Never fall back to the local mock link on a hosted site: that link only
    // opens in the sender's own browser, so colleagues would receive a dead link.
    try {
      currentShareUrl = await createShortShareUrl(createCompactSharePayload());
      return currentShareUrl;
    } catch (error) {
      console.error("Share storage failed; no link was created.", error);
      throw new Error(SHARE_FAILED_MESSAGE);
    }
  }
  console.info("Sharing uses local mock storage on localhost or file:// only.");
  return ensureCurrentScheduleIsShared();
}

async function copyCurrentShareLink() {
  if (!schedules.length) {
    setShareStatus("目前沒有可複製的分享連結。", true);
    return;
  }
  try {
    setShareStatus("正在建立分享連結…");
    const shareUrl = await createShareUrlForCurrentSchedule();
    const copied = await copyTextToClipboard(shareUrl);
    setShareStatus(copied ? "分享連結已複製。" : "無法自動複製，請再試一次。", !copied);
  } catch (error) {
    setShareStatus(error?.message || "分享失敗，請重試。", true);
  }
}

function loadMockCollaborativeStateFromUrl() {
  const id = new URLSearchParams(location.search).get(COLLAB_QUERY_KEY);
  if (!id) return false;
  return loadMockCollaborativeStateById(id);
}

function loadMockCollaborativeStateById(documentId) {
  const shared = getMockSharedSchedule(documentId);
  if (!shared) {
    setShareStatus("找不到此 Mock 協作排程，請確認連結是否正確。", true);
    return false;
  }
  currentSharedSchedule = shared;
  currentShareUrl = buildCollaborationUrl(shared.documentId);
  if (shared.status !== "active") {
    updateCollaborationPanel("協作已停止");
    setShareStatus("此 Mock 協作排程已停止。", true);
    setEditorReadOnly(true);
    return true;
  }
  applySharedState(shared.scheduleData);
  saveAppState();
  collaborationDirty = false;
  renderTable();
  renderOutputs();
  renderTracker();
  updateCollaborationPanel("已儲存");
  setEditorReadOnly(shared.shareMode === "view");
  setShareStatus(shared.shareMode === "view" ? "已載入唯讀 Mock 協作排程。" : "已載入可編輯 Mock 協作排程。");
  return true;
}

function getMockCollaborationStore() {
  try {
    const parsed = JSON.parse(localStorage.getItem(MOCK_COLLAB_STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function setMockCollaborationStore(store) {
  localStorage.setItem(MOCK_COLLAB_STORAGE_KEY, JSON.stringify(store));
}

function getMockSharedSchedule(documentId) {
  const store = getMockCollaborationStore();
  return store[documentId] || null;
}

function saveMockSharedSchedule(shared) {
  const store = getMockCollaborationStore();
  store[shared.documentId] = shared;
  setMockCollaborationStore(store);
}

function createMockDocumentId() {
  if (crypto?.randomUUID) return crypto.randomUUID().replace(/-/g, "").slice(0, 20);
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`;
}

function buildCollaborationUrl(documentId) {
  const url = new URL(location.href);
  url.hash = "";
  url.search = "";
  url.searchParams.set(COLLAB_QUERY_KEY, documentId);
  return url.toString();
}

function updateUrlForCollaboration(documentId) {
  if (!history.replaceState) return;
  const url = new URL(location.href);
  url.searchParams.set(COLLAB_QUERY_KEY, documentId);
  history.replaceState(null, "", url.toString());
}

function buildDefaultScheduleTitle() {
  const rangeLabel = formatScheduleDateRangeFromSchedules();
  return rangeLabel === "日期範圍無效" ? "EP 排程" : `EP 排程｜${rangeLabel}`;
}

function formatCollaborationShareText(shareUrl = "") {
  const url = shareUrl || currentShareUrl || (currentSharedSchedule ? buildCollaborationUrl(currentSharedSchedule.documentId) : "");
  const rangeLabel = formatScheduleDateRangeFromSchedules();
  return [
    "【EP 排程】",
    "",
    `📅 ${rangeLabel}`,
    "",
    "👇 點我查看目前最新排程，並可繼續編輯。",
    "",
    url
  ].join("\n");
}

function updateCollaborationPanel(saveState = "") {
  const shared = currentSharedSchedule;
  currentShareUrl = shared ? buildCollaborationUrl(shared.documentId) : currentShareUrl;
}

function markCollaborationDirty() {
  if (!currentSharedSchedule || currentSharedSchedule.status !== "active") return;
  collaborationDirty = true;
  updateCollaborationPanel("尚未儲存");
}

function isSharedReadOnly() {
  return Boolean(currentSharedSchedule && (
    currentSharedSchedule.status !== "active" ||
    currentSharedSchedule.shareMode === "view"
  ));
}

function setShareButtonState(label, disabled = false) {
  shareEditBtn.textContent = label;
  shareEditBtn.disabled = disabled;
  shareFab.lastChild.textContent = ` ${label}`;
  shareFab.disabled = disabled;
}

function setEditorReadOnly(readOnly) {
  rawInput.disabled = readOnly;
  sheetImportBtn.disabled = readOnly;
  renderTable();
}

function getMockUserName() {
  return "EP 使用者";
}

function formatDisplayDateTime(value) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("zh-TW", {
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit"
  });
}

async function buildShareUrl() {
  return createShareUrlForCurrentSchedule();
}

async function createShortShareUrl(payload) {
  const response = await apiFetch("/api/share-schedules", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payload })
  });
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {};
  }
  if (!response.ok || !data.id) {
    const error = new Error(getSafeShareErrorMessage(data, response.status));
    error.status = response.status;
    error.code = data.code || "";
    error.detail = data;
    throw error;
  }
  const url = new URL(`${location.origin}${location.pathname}`);
  url.searchParams.set(SHARE_QUERY_KEY, data.id);
  return url.toString();
}

function isProduction() {
  return location.protocol === "https:" && location.hostname === PRODUCTION_HOSTNAME;
}

function isBlobAvailable() {
  // Any hosted HTTPS deploy (production or a Netlify Deploy Preview) has the
  // share Function and Blobs; only local development uses the mock store.
  return location.protocol === "https:";
}

function isShareStorageUnavailable(error) {
  return error?.code === "SHARE_STORAGE_NOT_CONFIGURED" || error?.status === 503;
}

function getSafeShareErrorMessage(data, status) {
  if (data?.code === "SHARE_STORAGE_NOT_CONFIGURED" || status === 503) {
    return "分享功能尚未啟用，請稍後再試。";
  }
  if (containsInternalShareError(data?.error)) {
    return "分享功能尚未啟用，請稍後再試。";
  }
  return data?.error || `分享功能暫時無法使用，請稍後再試。`;
}

function containsInternalShareError(message) {
  return /NETLIFY_SITE_ID|NETLIFY_BLOBS_TOKEN|NETLIFY_AUTH_TOKEN|SITE_ID|Stack Trace|Internal Error|siteID,\s*token/i.test(String(message || ""));
}

async function loadServerSharedStateFromUrl() {
  const id = new URLSearchParams(location.search).get(SHARE_QUERY_KEY);
  if (!id) return false;

  try {
    const response = await apiFetch(`/api/share-schedules?id=${encodeURIComponent(id)}`);
    const data = await response.json();
    if (!response.ok || !data.payload) throw new Error(data.error || "Unable to load share");
    applySharedState(data.payload);
    saveAppState();
    if (history.replaceState) history.replaceState(null, "", location.pathname);
    setShareStatus("已載入分享行程，可接續編輯。");
    renderTable();
    renderOutputs();
    renderTracker();
    return true;
  } catch {
    setShareStatus("分享連結無法讀取，請對方重新分享一次。", true);
    return false;
  }
}

function loadSharedStateFromUrl() {
  if (!location.hash.startsWith(SHARE_HASH_PREFIX)) return false;

  try {
    const shared = decodeSharePayload(location.hash.slice(SHARE_HASH_PREFIX.length));
    applySharedState(shared);
    saveAppState();
    if (history.replaceState) {
      history.replaceState(null, "", `${location.pathname}${location.search}`);
    }
    setShareStatus("已載入分享行程，可接續編輯。");
    return true;
  } catch {
    setShareStatus("分享連結無法讀取，請對方重新分享一次。", true);
    return false;
  }
}

function applySharedState(shared) {
  const sharedSchedules = shared.schedules || shared.s;
  if (!shared || !Array.isArray(sharedSchedules)) throw new Error("Invalid shared data");

  rawInput.value = String(shared.rawInput || "");
  schedules = normalizeSharedSchedules(sharedSchedules);
  importWarnings = Array.isArray(shared.importWarnings) ? shared.importWarnings : Array.isArray(shared.w) ? shared.w : [];
  if (shared.rangeStart || shared.rs) rangeStartInput.value = shared.rangeStart || shared.rs;
  if (shared.rangeEnd || shared.re) rangeEndInput.value = shared.rangeEnd || shared.re;
  const sharedMessageFormat = shared.messageFormat || shared.mf;
  if (sharedMessageFormat === "traditional" || sharedMessageFormat === "modern") {
    messageFormatSelect.value = sharedMessageFormat;
  }
  const sharedRegionFilter = shared.scheduleRegionFilter || shared.rf;
  if (sharedRegionFilter === "all" || sharedRegionFilter === "north" || sharedRegionFilter === "south") {
    scheduleRegionFilter.value = sharedRegionFilter;
  }
  hasLocalEdits = true;
  updateDateRangeLimits();
}

function encodeSharePayload(payload) {
  const json = JSON.stringify(payload);
  const bytes = new TextEncoder().encode(json);
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function decodeSharePayload(encoded) {
  const base64 = encoded.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(encoded.length / 4) * 4, "=");
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

function createCompactSharePayload() {
  return {
    v: 2,
    s: schedules.map(compactScheduleForShare),
    w: importWarnings,
    rs: rangeStartInput.value,
    re: rangeEndInput.value,
    mf: messageFormatSelect.value,
    rf: scheduleRegionFilter.value
  };
}

function compactScheduleForShare(schedule) {
  return [
    schedule.date || "",
    schedule.region || "",
    schedule.from || "",
    schedule.to || "",
    schedule.instruments || "",
    schedule.delivery || "",
    schedule.action || "",
    schedule.time || "",
    schedule.note || "",
    schedule.contact || "",
    schedule.phone || "",
    schedule.parseWarning ? 1 : 0,
    schedule.warningAcknowledged ? 1 : 0
  ];
}

function normalizeSharedSchedules(sharedSchedules) {
  if (!Array.isArray(sharedSchedules)) return [];
  const normalized = sharedSchedules.every(Array.isArray)
    ? sharedSchedules.map(expandSharedSchedule)
    : sharedSchedules;
  return normalizeScheduleArray(normalized);
}

function normalizeScheduleArray(items) {
  return (Array.isArray(items) ? items : []).filter((item) => !isNoScheduleModel(item));
}

function isNoScheduleModel(schedule) {
  const sourceText = [
    schedule?.from,
    schedule?.to,
    schedule?.instruments,
    schedule?.action,
    schedule?.time,
    schedule?.note
  ].filter(Boolean).join("\n");
  return isNoScheduleSourceText(sourceText) || !isDisplayableSchedule(schedule);
}

function expandSharedSchedule(values, index) {
  return {
    id: `shared-${Date.now()}-${index}`,
    date: values[0] || "",
    region: values[1] || "unknown",
    from: values[2] || "",
    to: values[3] || "",
    instruments: values[4] || "",
    delivery: values[5] || "self",
    action: values[6] || "",
    time: values[7] || "",
    note: values.length > 12 ? values[8] || "" : "",
    contact: values.length > 12 ? values[9] || "" : values[8] || "",
    phone: values.length > 12 ? values[10] || "" : values[9] || "",
    contactEntries: (values.length > 12 ? values[9] : values[8]) ? [{
      name: values.length > 12 ? values[9] : values[8],
      phone: values.length > 12 ? values[10] || "" : values[9] || ""
    }] : [],
    parseWarning: values.length > 12 ? values[11] === 1 : values[10] === 1,
    warningAcknowledged: values.length > 12 ? values[12] === 1 : values[11] === 1
  };
}

async function copyTextToClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall back to the older copy command below.
  }
  return fallbackCopyText(text);
}

function fallbackCopyText(text) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.top = "0";
  textarea.style.left = "0";
  textarea.style.width = "1px";
  textarea.style.height = "1px";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus({ preventScroll: true });
  textarea.select();
  textarea.setSelectionRange(0, textarea.value.length);
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  textarea.remove();
  return copied;
}

function openShareDialog(url = "") {
  const shareDialog = document.getElementById("shareDialog");
  if (!shareDialog) return;
  const shareLinkText = document.getElementById("shareLinkText");
  if (shareLinkText) shareLinkText.value = url;
  if (typeof shareDialog.showModal === "function") {
    shareDialog.showModal();
  } else {
    shareDialog.setAttribute("open", "");
  }
}

function closeShareDialog() {
  const shareDialog = document.getElementById("shareDialog");
  if (!shareDialog) return;
  if (typeof shareDialog.close === "function") {
    shareDialog.close();
    return;
  }
  shareDialog.removeAttribute("open");
}

function formatShareText(url) {
  return `${SHARE_MESSAGE_PREFIX}\n${url}`;
}

function setShareStatus(message, isError = false) {
  shareStatus.textContent = message;
  shareStatus.classList.toggle("error", isError);
}

function setImportStatus(message, isError = false) {
  importStatus.textContent = message;
  importStatus.classList.toggle("error", isError);
}

function renderTracker(options = {}) {
  renderWeeklyStatistics();
  const previousSelection = options.keepSelection ? instrumentSelect.value : "";
  const instruments = getAvailableInstruments();
  instrumentSelect.innerHTML = "";

  if (!instruments.length) {
    const option = document.createElement("option");
    option.value = "";
    option.textContent = "請先匯入行程";
    instrumentSelect.appendChild(option);
    renderTrackingResult();
    renderBoard();
    return;
  }

  instruments.forEach((instrument) => {
    const option = document.createElement("option");
    option.value = instrument;
    option.textContent = instrument;
    instrumentSelect.appendChild(option);
  });

  if (previousSelection && instruments.includes(previousSelection)) {
    instrumentSelect.value = previousSelection;
  }
  renderTrackingResult();
  renderBoard();
}

function renderWeeklyStatistics() {
  weeklyStatsBody.innerHTML = "";
  const weeklyData = buildWeeklyBorrowingStatistics();

  if (!weeklyData.length) {
    const empty = document.createElement("p");
    empty.className = "statistics-empty";
    empty.textContent = "目前沒有送達借用紀錄。";
    weeklyStatsBody.appendChild(empty);
    return;
  }

  weeklyData.forEach((week) => {
    const section = document.createElement("section");
    section.className = "week-stat-block";

    const heading = document.createElement("h3");
    heading.textContent = formatWeekRange(week.start, week.end);
    section.appendChild(heading);

    const grid = document.createElement("div");
    grid.className = "ranking-grid";
    grid.appendChild(createRankingPanel("借用儀器前五名", week.instrumentCounts));
    grid.appendChild(createRankingPanel("醫院借用次數前五名", week.hospitalCounts));
    section.appendChild(grid);
    weeklyStatsBody.appendChild(section);
  });
}

function buildWeeklyBorrowingStatistics() {
  const weeks = new Map();

  schedules.forEach((schedule) => {
    if (!isBorrowingSchedule(schedule)) return;
    const date = resolveScheduleDateForStatistics(schedule.date);
    const instruments = [...new Set(splitInstruments(schedule.instruments))];
    if (!date || !instruments.length || !schedule.to) return;

    const start = getMonday(date);
    const key = formatDateInput(start);
    if (!weeks.has(key)) {
      const end = new Date(start);
      end.setDate(end.getDate() + 6);
      weeks.set(key, {
        start,
        end,
        instrumentCounts: new Map(),
        hospitalCounts: new Map()
      });
    }

    const week = weeks.get(key);
    instruments.forEach((instrument) => {
      incrementCount(week.instrumentCounts, instrument);
      incrementCount(week.hospitalCounts, schedule.to);
    });
  });

  return [...weeks.values()].sort((a, b) => a.start - b.start);
}

function resolveScheduleDateForStatistics(date) {
  const resolved = resolveScheduleDate(date);
  if (resolved) return resolved;

  const match = String(date || "").match(/^(\d{1,2})\/(\d{1,2})$/);
  const range = getSelectedDateRange();
  if (!match || !range) return null;

  const month = Number(match[1]);
  const day = Number(match[2]);
  return [range.start.getFullYear() - 1, range.start.getFullYear(), range.start.getFullYear() + 1]
    .map((year) => createValidLocalDate(year, month, day))
    .filter(Boolean)
    .sort((a, b) => Math.abs(a - range.start) - Math.abs(b - range.start))[0];
}

function isBorrowingSchedule(schedule) {
  return (
    (schedule.action === "送達" || schedule.action === "隔日送達") &&
    Boolean(schedule.to) &&
    !OFFICE_DESTINATIONS.has(schedule.to) &&
    matchCustomPlace(schedule.to)?.kind !== "site"
  );
}

function getMonday(date) {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const daysSinceMonday = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - daysSinceMonday);
  return monday;
}

function incrementCount(counts, key) {
  counts.set(key, (counts.get(key) || 0) + 1);
}

function createRankingPanel(title, counts) {
  const panel = document.createElement("section");
  panel.className = "ranking-panel";

  const heading = document.createElement("h4");
  heading.textContent = title;
  panel.appendChild(heading);

  const list = document.createElement("ol");
  list.className = "ranking-list";
  const ranking = [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || compareText(a[0], b[0]))
    .slice(0, 5);
  const highestCount = ranking[0]?.[1] || 1;

  ranking.forEach(([name, count]) => {
    const item = document.createElement("li");
    item.style.setProperty("--ranking-width", `${Math.max(12, (count / highestCount) * 100)}%`);
    const label = document.createElement("span");
    label.textContent = name;
    const total = document.createElement("strong");
    total.textContent = `${count}次`;
    item.append(label, total);
    list.appendChild(item);
  });

  if (!ranking.length) {
    const item = document.createElement("li");
    item.className = "ranking-empty";
    item.textContent = "無資料";
    list.appendChild(item);
  }

  panel.appendChild(list);
  return panel;
}

function formatMonthDayFromDate(date) {
  return `${date.getMonth() + 1}/${date.getDate()}`;
}

function formatWeekRange(start, end) {
  const startLabel = `${start.getFullYear()}/${formatMonthDayFromDate(start)}`;
  const endLabel = start.getFullYear() === end.getFullYear()
    ? formatMonthDayFromDate(end)
    : `${end.getFullYear()}/${formatMonthDayFromDate(end)}`;
  return `${startLabel}－${endLabel}`;
}

function getAvailableInstruments() {
  const seen = new Set();
  schedules.forEach((schedule) => {
    splitInstruments(schedule.instruments).forEach((instrument) => seen.add(instrument));
  });
  return [...seen].sort((a, b) => compareText(a, b));
}

function splitInstruments(value) {
  return normalizeText(value)
    .split(/[、,，/]+/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function renderTrackingResult() {
  const selected = instrumentSelect.value;
  trackingBody.innerHTML = "";

  if (!selected) {
    trackingSummary.textContent = "點一台儀器看路線。";
    trackingText.value = "";
    renderRouteCards([]);
    trackingBody.innerHTML = '<tr class="empty-row"><td colspan="6">請先在第一頁貼上資料並產生行程。</td></tr>';
    return;
  }

  const routes = schedules
    .filter((schedule) => scheduleHasInstrument(schedule, selected))
    .slice()
    .sort(compareSchedulesForTracking);

  const borrowingCount = routes.filter(isBorrowingSchedule).length;
  trackingSummary.textContent = `調度次數：${routes.length}次｜借用次數：${borrowingCount}次`;

  if (!routes.length) {
    trackingText.value = "";
    renderRouteCards([]);
    trackingBody.innerHTML = '<tr class="empty-row"><td colspan="6">找不到這個儀器的行程。</td></tr>';
    return;
  }

  routes.forEach((route) => {
    const row = document.createElement("tr");
    if (scheduleNeedsReview(route)) row.classList.add("needs-review");
    [
      route.date || "未填日期",
      `${scheduleNeedsReview(route) ? "❗️ " : ""}${route.from}`,
      route.to,
      route.action || "",
      route.time || "",
      route.contact || "業務"
    ].forEach((value) => {
      const cell = document.createElement("td");
      cell.textContent = value;
      row.appendChild(cell);
    });
    trackingBody.appendChild(row);
  });

  trackingText.value = buildTrackingText(selected, routes);
  renderRouteCards(routes);
  const last = routes[routes.length - 1];
  trackingSummary.textContent = `借用 ${borrowingCount} 次・調度 ${routes.length} 趟・最後位置：${last.to || "未填"}`;
}

function scheduleHasInstrument(schedule, selected) {
  return splitInstruments(schedule.instruments).some((instrument) => instrument === selected);
}

function compareSchedulesForTracking(a, b) {
  const dateCompare = compareDate(a.date, b.date);
  if (dateCompare) return dateCompare;

  const timeCompare = compareText(a.time, b.time);
  if (timeCompare) return timeCompare;

  const fromCompare = compareText(a.from, b.from);
  if (fromCompare) return fromCompare;

  return compareText(a.to, b.to);
}

function buildTrackingText(instrument, routes) {
  const borrowingCount = routes.filter(isBorrowingSchedule).length;
  const lines = [
    `${instrument} 路徑追蹤`,
    `調度次數：${routes.length}次`,
    `借用次數：${borrowingCount}次`,
    ""
  ];
  routes.forEach((route) => {
    const details = [route.action, route.time, route.contact || "業務"].filter(Boolean).join(" ");
    lines.push(`${scheduleNeedsReview(route) ? "❗️ " : ""}${route.from} 至 ${route.to}${details ? `  ${details}` : ""}`);
  });
  return lines.join("\n");
}

function buildMessage(region) {
  const title = region === "north" ? "本週北部儀器行程更新" : "本週中南區儀器行程更新";
  const outputSchedules = getSchedulesForSelectedRange();
  const own = outputSchedules.filter((item) => item.region === region);
  const unknown = outputSchedules.filter((item) => item.region === "unknown");
  const cross = outputSchedules.filter((item) => item.region !== region && item.region !== "unknown" && isCrossRegionReminder(item, region));
  const cargo = own.filter((item) => item.delivery === "cargo");
  const self = own.filter((item) => item.delivery === "self" || item.delivery === "ship");
  const company = own.filter((item) => item.delivery === "company");
  const lines = [title, `日期範圍：${formatSelectedRangeLabel()}`, "請各業務務必確認行程內容謝謝"];

  if (importWarnings.length) {
    lines.push("", "❗️ 試算表提醒");
    importWarnings.forEach((warning) => lines.push(`❗️ ${warning}`));
  }

  if (unknown.length) {
    lines.push("", "❗️ 待確認區域");
    appendGrouped(lines, unknown);
  }

  if (cross.length) {
    lines.push("", "跨區提醒 麻煩 @協助安排");
    appendGrouped(lines, cross);
  }

  lines.push("", "===============物流貨運");
  appendGrouped(lines, cargo);
  lines.push("", "================ 同仁自送");
  appendGrouped(lines, self);
  lines.push("", "================ 公司物流自送");
  appendGrouped(lines, company);
  return lines.join("\n").trim();
}

function isCrossRegionReminder(item, targetRegion) {
  const destinationRegion = classifyRegion(item.to);
  return targetRegion === destinationRegion;
}

function appendGrouped(lines, items) {
  if (!items.length) {
    lines.push("目前無行程");
    return;
  }

  const grouped = new Map();
  items.forEach((item, index) => {
    const key = item.date || "未填日期";
    if (!grouped.has(key)) grouped.set(key, []);
    grouped.get(key).push({ item, index });
  });

  const visibleGroups = [...grouped.entries()]
    .filter(([date, entries]) => shouldShowDateGroup(date, entries));

  if (!visibleGroups.length) {
    lines.push("目前無行程");
    return;
  }

  visibleGroups
    .sort(([dateA], [dateB]) => compareDate(dateA, dateB))
    .forEach(([date, entries], dateIndex) => {
    if (dateIndex > 0) lines.push("");
    const dateLabel = messageFormatSelect.value === "traditional"
      ? formatTraditionalDateWithWeekday(date)
      : formatDateWithWeekday(date);
    const holiday = holidayForLabel(date);
    lines.push(`<<${dateLabel}>>${holiday ? ` ${holiday}` : ""}`);
    entries
      .sort(compareMessageEntry)
      .forEach(({ item }, index) => {
        if (index > 0) lines.push("");
        lines.push(formatSchedule(item));
    });
  });
}

function shouldShowDateGroup(date, entries) {
  if (!isWeekendScheduleDate(date)) return true;
  return entries.some(({ item }) => isDisplayableSchedule(item));
}

function isWeekendScheduleDate(date) {
  const resolved = resolveScheduleDate(date);
  if (!resolved) return false;
  return resolved.getDay() === 0 || resolved.getDay() === 6;
}

function isDisplayableSchedule(item) {
  const from = String(item?.from || "").trim();
  const to = String(item?.to || "").trim();
  const instruments = String(item?.instruments || "").trim();
  return Boolean(
    (from && from !== "未辨識") ||
    (to && to !== "未辨識") ||
    (instruments && instruments !== "未填") ||
    String(item?.action || "").trim() ||
    String(item?.time || "").trim() ||
    String(item?.note || "").trim()
  );
}

function compareMessageEntry(a, b) {
  const timeCompare = getTimeSortValue(a.item.time) - getTimeSortValue(b.item.time);
  if (timeCompare) return timeCompare;

  const fromCompare = compareText(a.item.from, b.item.from);
  if (fromCompare) return fromCompare;

  const toCompare = compareText(a.item.to, b.item.to);
  if (toCompare) return toCompare;

  return a.index - b.index;
}

function getTimeSortValue(time) {
  const match = String(time || "").match(/^(\d{1,2}):?(\d{2})$/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  return Number(match[1]) * 60 + Number(match[2]);
}

function formatSchedule(item) {
  if (messageFormatSelect.value === "traditional") {
    return formatTraditionalSchedule(item);
  }
  return formatModernSchedule(item);
}

// 取回的行程備註開頭是「12/22 07:50 送達」：訊息寫成「奇美（1800取回） 至 屏榮（12/22 0750送達）」。
function splitArrivalNote(item) {
  const match = item.action === "取回" ? String(item.note || "").match(ARRIVAL_NOTE_PATTERN) : null;
  if (!match) return { arrival: null, note: item.note || "" };
  return {
    arrival: { date: match[1], time: `${match[2].padStart(2, "0")}${match[3]}` },
    note: String(item.note).slice(match[0].length).trim()
  };
}

function formatTraditionalSchedule(item) {
  const { arrival, note } = splitArrivalNote(item);
  item = { ...item, note };
  const suffix = formatTraditionalTimeAction(item);
  const warning = scheduleNeedsReview(item) ? "❗️ " : "";
  const contact = item.contact || "業務";
  const contactLine = `聯絡人_ @${contact}${item.phone ? `_${item.phone}` : ""}`;
  const from = item.from;
  const route = item.delivery === "ship"
    ? `${from} 寄送 ${item.to}`
    : item.action === "取回"
    ? `${from}${suffix} 至 ${item.to}${arrival ? `（⚠️${arrival.date} ${arrival.time}送達）` : ""}`
    : `${from} 至 ${item.to}${suffix}`;
  const lines = [
    `${warning}${route}`,
    contactLine,
    `儀器_${item.instruments || "未填"}`
  ];
  if (item.note) lines.push(`備註_${item.note}`);
  return lines.join("\n");
}

function formatModernSchedule(item) {
  const { arrival, note } = splitArrivalNote(item);
  item = { ...item, note };
  const suffix = formatTimeAction(item);
  const warning = scheduleNeedsReview(item) ? "❗️ " : "";
  const from = item.from;
  const route = item.delivery === "ship"
    ? `${from} 寄送 ${item.to}`
    : item.action === "取回"
    ? `${from}${suffix} 至 ${item.to}${arrival ? `（⚠️${arrival.date} ${arrival.time.slice(0, 2)}:${arrival.time.slice(2)} 送達）` : ""}`
    : `${from} 至 ${item.to}${suffix}`;
  const lines = [
    `${warning}📍 ${route}`,
    `👤 聯絡人： @${item.contact || "業務"}`
  ];
  if (item.phone) lines.push(`📞 電話：${item.phone}`);
  lines.push(`📦 儀器：${item.instruments || "未填"}`);
  if (item.note) lines.push(`🔴備註：${item.note}`);
  return lines.join("\n");
}

function formatTraditionalDateWithWeekday(date) {
  return formatDateWithWeekday(date).replace(/\s+/g, "");
}

function formatTraditionalTimeAction(item) {
  const time = String(item.time || "").replace(/:/g, "");
  if (!time && !item.action) return "";
  if (time && item.action) return `（${time}${item.action}）`;
  if (time) return `（${time}）`;
  return `（${item.action}）`;
}

function formatTimeAction(item) {
  if (!item.time && !item.action) return "";
  if (item.time && item.action) return `（${item.time}${item.action}）`;
  if (item.time) return `（${item.time}）`;
  return `（${item.action}）`;
}


// ---------- 匿名使用統計 (V3.1.5) ----------
// 只記「哪一天、手機或電腦、打開或匯入」，不記名字、帳號或行程內容。測試版（deploy-preview）不記。

function usageDevice() {
  return window.matchMedia?.("(max-width: 760px)").matches ? "phone" : "desktop";
}

function trackUsage(eventName) {
  if (location.protocol === "file:" || isLocalHost || /^deploy-preview-/.test(location.hostname)) return;
  apiFetch("/api/usage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ event: eventName, device: usageDevice() })
  }).catch(() => {});
}

async function loadUsageStats() {
  const box = document.getElementById("usageStats");
  if (!box) return;
  try {
    const response = await apiFetch("/api/usage");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "讀取失敗");
    renderUsageStats(data.days || {});
  } catch (error) {
    if (error.status !== 401) box.textContent = "使用統計暫時讀不到。";
  }
}

function summarizeUsage(days, fromDay) {
  const total = { phone: { open: 0, import: 0 }, desktop: { open: 0, import: 0 }, activeDays: 0 };
  Object.entries(days).forEach(([day, entry]) => {
    if (day < fromDay) return;
    let used = false;
    ["phone", "desktop"].forEach((device) => ["open", "import"].forEach((kind) => {
      const value = Number(entry?.[device]?.[kind]) || 0;
      total[device][kind] += value;
      if (value) used = true;
    }));
    if (used) total.activeDays += 1;
  });
  return total;
}

function renderUsageStats(days) {
  const box = document.getElementById("usageStats");
  if (!box) return;
  const daysAgo = (n) => {
    const date = new Date(Date.now() + 8 * 3600 * 1000 - n * 86400000);
    return date.toISOString().slice(0, 10);
  };
  const pct = (part, whole) => (whole ? `${Math.round((part / whole) * 100)}%` : "—");
  box.innerHTML = "";
  const table = document.createElement("table");
  table.className = "places-table usage-table";
  table.innerHTML = "<thead><tr><th>期間</th><th>打開次數</th><th>手機／電腦</th><th>手動匯入</th></tr></thead>";
  const body = document.createElement("tbody");
  [["今天", 0], ["最近 7 天", 6], ["最近 30 天", 29]].forEach(([label, back]) => {
    const t = summarizeUsage(days, daysAgo(back));
    const opens = t.phone.open + t.desktop.open;
    const imports = t.phone.import + t.desktop.import;
    const row = document.createElement("tr");
    [label, String(opens), `${pct(t.phone.open, opens)}／${pct(t.desktop.open, opens)}`,
      `${imports}（手機 ${t.phone.import}、電腦 ${t.desktop.import}）`].forEach((text) => {
      const cell = document.createElement("td");
      cell.textContent = text;
      row.appendChild(cell);
    });
    body.appendChild(row);
  });
  table.appendChild(body);
  box.appendChild(table);
  const since = Object.keys(days).sort()[0];
  const note = document.createElement("p");
  note.className = "muted";
  note.textContent = since ? `從 ${since.slice(5).replace("-", "/")} 開始記錄。數字是大概值。` : "還沒有紀錄。";
  box.appendChild(note);
}

// ---------- 記住的聯絡人 (V3.1.2) ----------

function sourceOf(schedule) {
  if (schedule.contactSource) return schedule.contactSource;
  return !schedule.contact || schedule.contact === "業務" ? "none" : "sheet";
}

async function loadSavedContacts() {
  try {
    const response = await apiFetch("/api/contacts");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "聯絡人清單讀取失敗");
    applySavedContactsData(data);
  } catch (error) {
    setContactsStatus(error.status === 401 ? "" : (error.message || "聯絡人清單讀取失敗"), true);
  }
}

// 套用到目前的行程：沒有聯絡人（業務）的補上；原本就是記住的那筆跟著更新或拿掉。
function applySavedContactsData(data) {
  savedContacts = new Map();
  (Array.isArray(data.contacts) ? data.contacts : []).forEach((item) => {
    if (item?.place && item.name) savedContacts.set(item.place, { name: item.name, phone: item.phone || "" });
  });
  savedContactsLog = Array.isArray(data.log) ? data.log : [];
  let changed = false;
  schedules.forEach((schedule) => {
    const source = sourceOf(schedule);
    if (source !== "none" && source !== "saved") return;
    const place = contactPlaceOf(schedule);
    const saved = place ? savedContacts.get(place) : null;
    if (saved) {
      if (schedule.contact !== saved.name || schedule.phone !== saved.phone || source !== "saved") {
        schedule.contact = saved.name;
        schedule.phone = saved.phone;
        schedule.contactEntries = saved.phone ? [{ name: saved.name, phone: saved.phone }] : [];
        schedule.contactSource = "saved";
        changed = true;
      }
    } else if (source === "saved") {
      const fromTable = place ? hospitalContacts.get(place) : null;
      schedule.contact = fromTable ? fromTable.name : "業務";
      schedule.phone = fromTable ? fromTable.phone : "";
      schedule.contactEntries = fromTable?.phone ? [{ name: fromTable.name, phone: fromTable.phone }] : [];
      schedule.contactSource = fromTable ? "table" : "none";
      changed = true;
    }
  });
  if (changed) {
    saveAppState();
    renderTable();
    renderOutputs();
  }
  renderSavedContacts();
}

async function saveContactChange(change) {
  setContactsStatus("儲存中…");
  try {
    const response = await apiFetch("/api/contacts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(change)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "儲存失敗，請稍後再試。");
    applySavedContactsData(data);
    setContactsStatus("已儲存，所有人下次匯入都會自動帶入。");
    return true;
  } catch (error) {
    setContactsStatus(error.message || "儲存失敗，請稍後再試。", true);
    setImportStatus(error.message || "聯絡人儲存失敗，請稍後再試。", true);
    return false;
  }
}

function setContactsStatus(message, isError = false) {
  const status = document.getElementById("contactsStatus");
  if (!status) return;
  status.textContent = message;
  status.style.color = isError ? "var(--danger)" : "";
}

// 使用者改了聯絡人或電話：原本是「業務」（或記住的聯絡人）的行程，詢問要不要記下來／更新／刪掉。
function offerContactMemory(index, changedField) {
  const schedule = schedules[index];
  if (!schedule || isSharedReadOnly()) return;
  const source = sourceOf(schedule);
  if (source !== "none" && source !== "saved") return;
  const place = contactPlaceOf(schedule);
  if (!place) return;
  const saved = savedContacts.get(place);
  const name = normalizeText(schedule.contact || "").trim();
  const phone = String(schedule.phone || "").replace(/[^\d]/g, "");

  if (!name || name === "業務") {
    if (saved && source === "saved" &&
        window.confirm(`「${place}」記住的聯絡人是 ${saved.name}${saved.phone ? ` ${saved.phone}` : ""}。\n要刪掉嗎？刪掉後以後匯入不再自動帶入（所有人共用）。`)) {
      saveContactChange({ action: "delete", place });
    }
    return;
  }
  // 先改名字、電話還沒填（或還是原本那個人的電話）時先不問，等電話填好再問。
  if (changedField === "contact" && (!phone || (saved && phone === saved.phone && name !== saved.name))) return;
  if (saved && saved.name === name && saved.phone === phone) return;
  const offerKey = `${place}|${name}|${phone}`;
  if (declinedContactOffers.has(offerKey)) return;
  const who = `${name}${phone ? ` ${phone}` : ""}`;
  const question = saved
    ? `「${place}」記住的聯絡人是 ${saved.name}${saved.phone ? ` ${saved.phone}` : ""}。\n要改成 ${who} 嗎？以後所有人匯入時會自動帶入。`
    : `要記住「${place}」的聯絡人是 ${who} 嗎？\n以後所有人匯入時，這間醫院沒有帶出聯絡人的行程都會自動帶入。`;
  if (window.confirm(question)) {
    schedule.contactSource = "saved";
    saveContactChange({ action: "upsert", place, name, phone });
  } else {
    declinedContactOffers.add(offerKey);
  }
}

function renderSavedContacts() {
  const body = document.getElementById("contactsBody");
  if (!body) return;
  body.innerHTML = "";
  if (!savedContacts.size) {
    body.innerHTML = '<tr class="empty-row"><td colspan="4">還沒有記住的聯絡人。在行程裡把「業務」改成窗口名字和電話，就會詢問要不要記住。</td></tr>';
  }
  savedContacts.forEach((item, place) => {
    const row = document.createElement("tr");
    const placeCell = document.createElement("td");
    placeCell.textContent = place;
    const nameCell = document.createElement("td");
    nameCell.textContent = item.name;
    const phoneCell = document.createElement("td");
    phoneCell.textContent = item.phone || "—";
    const actions = document.createElement("td");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "icon-btn";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `刪除 ${place} 的聯絡人`);
    remove.addEventListener("click", () => {
      if (window.confirm(`刪掉「${place}」記住的聯絡人 ${item.name}？以後匯入不再自動帶入（所有人共用）。`)) {
        saveContactChange({ action: "delete", place });
      }
    });
    actions.appendChild(remove);
    row.append(placeCell, nameCell, phoneCell, actions);
    body.appendChild(row);
  });
  const log = document.getElementById("contactsLog");
  if (!log) return;
  log.innerHTML = "";
  savedContactsLog.slice(0, 30).forEach((entry) => {
    const li = document.createElement("li");
    const verb = entry.action === "add" ? "記住" : entry.action === "delete" ? "刪掉" : "改成";
    const who = `${entry.name}${entry.phone ? ` ${entry.phone}` : ""}`;
    li.textContent = `${formatDisplayDateTime(entry.at)}　${verb}「${entry.place}」的聯絡人 ${who}` +
      (entry.from ? `（原本 ${entry.from.name}）` : "");
    log.appendChild(li);
  });
}

// ---------- 地點清單 (V3.1.0) ----------

async function loadPlaces() {
  try {
    const response = await apiFetch("/api/places");
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "地點清單讀取失敗");
    applyPlacesData(data);
  } catch (error) {
    setPlacesStatus(error.status === 401 ? "" : (error.message || "地點清單讀取失敗"), true);
  }
}

function applyPlacesData(data) {
  customPlaces = Array.isArray(data.places) ? data.places : [];
  placesLog = Array.isArray(data.log) ? data.log : [];
  // Re-classify only schedules still waiting for a region, so a region chosen by hand is kept.
  schedules.forEach((schedule) => {
    if (schedule.region === "unknown") schedule.region = classifyRouteRegion(schedule.from, schedule.to);
  });
  saveAppState();
  renderTable();
  renderOutputs();
  renderTracker({ keepSelection: true });
  renderPlaces();
}

async function savePlaceChange(change) {
  setPlacesStatus("儲存中…");
  try {
    const response = await apiFetch("/api/places", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(change)
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "儲存失敗，請稍後再試。");
    applyPlacesData(data);
    setPlacesStatus("已儲存，所有人下次匯入都會套用。");
    return true;
  } catch (error) {
    setPlacesStatus(error.message || "儲存失敗，請稍後再試。", true);
    setImportStatus(error.message || "地點儲存失敗，請稍後再試。", true);
    return false;
  }
}

function setPlacesStatus(message, isError = false) {
  const status = document.getElementById("placesStatus");
  status.textContent = message;
  status.style.color = isError ? "var(--danger)" : "";
}

function regionLabel(region) {
  return region === "north" ? "北區" : region === "south" ? "中南區" : "待確認";
}

async function setPlaceRegion(name, region, isSite) {
  const label = isSite ? "寄送點／辦公室（不算借用）" : "醫院";
  if (!window.confirm(`以後所有人匯入時，「${name}」都算${regionLabel(region)}的${label}。確定嗎？`)) return;
  await savePlaceChange({ action: "upsert", name, region, kind: isSite ? "site" : "hospital" });
}

function unknownPlacesOf(schedule) {
  return [schedule.from]
    .map((value) => normalizeText(value).replace(/\s+/g, "").trim())
    .filter((value) => value && value !== "未辨識")
    .filter((value) => classifyRegion(value) === "unknown" && !OFFICE_DESTINATIONS.has(value));
}

function createPlaceFix(name, readOnly) {
  const box = document.createElement("div");
  box.className = "place-fix";
  const text = document.createElement("span");
  text.textContent = `「${name}」不在地點清單：`;
  const siteLabel = document.createElement("label");
  const site = document.createElement("input");
  site.type = "checkbox";
  siteLabel.append(site, document.createTextNode("不是醫院"));
  const north = document.createElement("button");
  north.type = "button";
  north.className = "north";
  north.textContent = "設為北區";
  const south = document.createElement("button");
  south.type = "button";
  south.className = "south";
  south.textContent = "設為中南區";
  north.disabled = south.disabled = site.disabled = readOnly;
  north.addEventListener("click", () => setPlaceRegion(name, "north", site.checked));
  south.addEventListener("click", () => setPlaceRegion(name, "south", site.checked));
  box.append(text, north, south, siteLabel);
  return box;
}

function renderPlaces() {
  const body = document.getElementById("placesBody");
  body.innerHTML = "";
  if (!customPlaces.length) {
    body.innerHTML = '<tr class="empty-row"><td colspan="5">還沒有自己新增的地點。</td></tr>';
  }
  customPlaces.forEach((place) => {
    const row = document.createElement("tr");
    const name = document.createElement("td");
    name.textContent = place.name;
    const regionCell = document.createElement("td");
    const select = document.createElement("select");
    select.setAttribute("aria-label", `${place.name} 的區域`);
    [["north", "北區"], ["south", "中南區"]].forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      select.appendChild(option);
    });
    select.value = place.region;
    select.addEventListener("change", () => savePlaceChange({ action: "upsert", name: place.name, region: select.value, kind: place.kind }));
    regionCell.appendChild(select);
    const kind = document.createElement("td");
    kind.textContent = place.kind === "site" ? "寄送點／辦公室" : "醫院";
    const updated = document.createElement("td");
    updated.textContent = formatDisplayDateTime(place.updatedAt);
    const actions = document.createElement("td");
    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "icon-btn";
    remove.textContent = "×";
    remove.setAttribute("aria-label", `刪除 ${place.name}`);
    remove.addEventListener("click", () => {
      if (window.confirm(`刪除「${place.name}」？刪除後它會回到待確認。`)) savePlaceChange({ action: "delete", name: place.name });
    });
    actions.appendChild(remove);
    row.append(name, regionCell, kind, updated, actions);
    body.appendChild(row);
  });

  const log = document.getElementById("placesLog");
  log.innerHTML = "";
  placesLog.slice(0, 30).forEach((entry) => {
    const item = document.createElement("li");
    const verb = entry.action === "add" ? "新增" : entry.action === "delete" ? "刪除" : "修改";
    const kindText = entry.kind === "site" ? "寄送點" : "醫院";
    const fromText = entry.from ? `（原本 ${regionLabel(entry.from.region)}）` : "";
    item.textContent = `${formatDisplayDateTime(entry.at)}　${verb}「${entry.name}」${entry.action === "delete" ? "" : `：${regionLabel(entry.region)}${kindText}`}${fromText}`;
    log.appendChild(item);
  });
  if (!placesLog.length) log.innerHTML = "<li>還沒有修改紀錄。</li>";
}

document.getElementById("builtinNorth").textContent = NORTH_PLACES.join("、");
document.getElementById("builtinSouth").textContent = SOUTH_PLACES.join("、");
document.getElementById("placeForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const nameInput = document.getElementById("placeName");
  const ok = await savePlaceChange({
    action: "upsert",
    name: nameInput.value,
    region: document.getElementById("placeRegion").value,
    kind: document.getElementById("placeKind").checked ? "site" : "hospital"
  });
  if (ok) {
    nameInput.value = "";
    document.getElementById("placeKind").checked = false;
  }
});

// ---------- 儀器總覽 (V3.1.0): rows = instruments, columns = days of the selected range ----------

function placeKindRegion(name) {
  const value = normalizeText(name).replace(/\s+/g, "").trim();
  if (!value || value === "未辨識") return "review";
  if (OFFICE_DESTINATIONS.has(value) || matchCustomPlace(value)?.kind === "site") return "office";
  const region = classifyRegion(value);
  return region === "unknown" ? "review" : region;
}

function buildBoardRows() {
  const days = getRangeDays();
  const labels = days.map(monthDayLabel);
  const rows = getAvailableInstruments().map((instrument) => {
    const trips = schedules
      .filter((schedule) => scheduleHasInstrument(schedule, instrument))
      .slice()
      .sort(compareSchedulesForTracking);
    const cells = labels.map(() => ({ place: "", detail: [], kind: "", stay: false }));
    trips.forEach((trip) => {
      const dayIndex = labels.indexOf(trip.date);
      if (dayIndex < 0) return;
      const isPickup = trip.action === "取回";
      const hospital = isPickup ? trip.from : trip.to;
      const cell = cells[dayIndex];
      cell.place = cell.place && cell.place !== hospital ? `${cell.place}・${hospital}` : hospital;
      const verb = isPickup ? "取" : trip.action ? "送" : "";
      cell.detail.push(`${verb}${String(trip.time || "").replace(":", "")}`.trim());
      const kind = scheduleNeedsReview(trip) ? "review" : placeKindRegion(hospital);
      cell.kind = cell.kind === "review" ? "review" : kind;
    });
    // Days between a delivery to a hospital and a later pickup from that same hospital: the instrument stays there.
    // Without such a pickup in range nothing is assumed (the pickup may be outside the range or not written yet).
    trips.forEach((trip, tripIndex) => {
      const delivered = trip.action === "送達" || trip.action === "隔日送達";
      const start = labels.indexOf(trip.date);
      if (!delivered || start < 0 || placeKindRegion(trip.to) === "office") return;
      const next = trips[tripIndex + 1];
      const end = next ? labels.indexOf(next.date) : -1;
      if (!next || next.action !== "取回" || normalizeText(next.from).trim() !== normalizeText(trip.to).trim() || end <= start + 1) return;
      for (let i = start + 1; i < end; i += 1) {
        if (cells[i].place) continue;
        cells[i].place = trip.to;
        cells[i].kind = scheduleNeedsReview(trip) ? "review" : placeKindRegion(trip.to);
        cells[i].stay = true;
      }
    });
    const firstRegion = trips.find((trip) => trip.region === "north" || trip.region === "south")?.region || "unknown";
    return { instrument, cells, region: firstRegion, trips };
  });
  return { days, rows };
}

function renderBoard() {
  if (!boardBody) return;
  const { days, rows } = buildBoardRows();
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  boardHead.innerHTML = "";
  const first = document.createElement("th");
  first.textContent = "儀器";
  boardHead.appendChild(first);
  days.forEach((date) => {
    const th = document.createElement("th");
    th.textContent = `${monthDayLabel(date)} ${weekdays[date.getDay()]}`;
    if (date.getDay() === 0 || date.getDay() === 6) th.className = "weekend";
    boardHead.appendChild(th);
  });

  boardBody.innerHTML = "";
  const query = normalizeText(boardSearch.value).trim().toLocaleLowerCase();
  const filter = scheduleRegionFilter.value || "all";
  const visible = rows.filter((row) =>
    (filter === "all" || row.region === filter) &&
    (!query || row.instrument.toLocaleLowerCase().includes(query) ||
      row.cells.some((cell) => cell.place.toLocaleLowerCase().includes(query))));
  if (!visible.length) {
    boardBody.innerHTML = `<tr class="empty-row"><td colspan="${days.length + 1}">${schedules.length ? "沒有符合的儀器。" : "匯入行程後，這裡會顯示每台儀器每天在哪裡。"}</td></tr>`;
    return;
  }
  [["north", "北區"], ["south", "中南區"], ["unknown", "區域待確認"]].forEach(([region, label]) => {
    const group = visible.filter((row) => row.region === region);
    if (!group.length) return;
    const band = document.createElement("tr");
    band.className = `board-band ${region}`;
    const bandCell = document.createElement("td");
    bandCell.colSpan = days.length + 1;
    bandCell.textContent = label;
    band.appendChild(bandCell);
    boardBody.appendChild(band);
    group.forEach((row) => {
      const tr = document.createElement("tr");
      tr.className = "board-row";
      if (instrumentSelect.value === row.instrument) tr.classList.add("selected");
      tr.tabIndex = 0;
      tr.setAttribute("aria-label", `${row.instrument}，看路線`);
      const code = document.createElement("td");
      code.className = "code";
      code.textContent = row.instrument;
      tr.appendChild(code);
      row.cells.forEach((cell) => {
        const td = document.createElement("td");
        const box = document.createElement("div");
        box.className = `cell ${cell.place ? cell.kind : ""}${cell.stay ? " stay" : ""}`;
        if (cell.place) {
          const place = document.createElement("b");
          place.textContent = cell.place;
          const detail = document.createElement("small");
          detail.textContent = cell.stay ? "留在醫院" : cell.detail.join(" ");
          box.append(place, detail);
          box.title = `${cell.place} ${detail.textContent}`;
        }
        td.appendChild(box);
        tr.appendChild(td);
      });
      const select = () => {
        instrumentSelect.value = row.instrument;
        renderTrackingResult();
        renderBoard();
        if (isPhoneLayout()) document.querySelector(".tracking-pane")?.scrollIntoView?.({ behavior: "smooth" });
      };
      tr.addEventListener("click", select);
      tr.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          select();
        }
      });
      boardBody.appendChild(tr);
    });
  });
}

// ---------- 第一次使用教學 (V3.1.0) ----------

const TOUR_STEPS = [
  { selector: "#sheetImportBtn", title: "自動匯入這週的試算表", text: "打開 App 會自動匯入。要重新抓最新資料，或改了日期範圍，就按這裡。" },
  { selector: "#regionSeg", title: "切換區域", text: "全區、北區、中南區切換顯示，LINE 訊息會分北區和中南區兩份。" },
  { selector: "#scheduleBody", phoneSelector: "#phoneList", title: "直接修改行程", text: "每一筆都可以直接改。手機上點一列展開，可以修改，也可以直接撥電話給聯絡人。" },
  { selector: "#alertsBar", title: "提醒", text: "「待確認」是起點不在地點清單，可直接設定區域；「可併成一趟」表示同路線有多趟，運送方式相同時可按「直接合併」，合併後記得回表單修改；確定不合併就按「不合併」。點提醒會標出那幾筆，橘框會一直留著。" },
  { selector: "#shareEditBtn", phoneSelector: "#shareFab", title: "分享到 LINE", text: "改好後按這裡，會產生連結和日期。同事點連結登入後，可以看到你的修改並接著編輯。" },
  { selector: ".tab-btn[data-page='boardPage']", title: "儀器總覽", text: "看每台儀器這幾天在哪家醫院，點一台看完整路線。教學可以在「說明」重看。" }
];
let tourIndex = -1;
let tourTarget = null;

function maybeStartTour() {
  if (!loginScreen.hidden) return;
  try {
    if (localStorage.getItem(TOUR_STORAGE_KEY)) return;
  } catch {
    return;
  }
  startTour();
}

function startTour() {
  showPage("schedulePage");
  tourIndex = -1;
  document.getElementById("tourOverlay").hidden = false;
  nextTourStep();
}

function visibleTourSteps() {
  return TOUR_STEPS
    .map((step) => ({ ...step, element: document.querySelector(isPhoneLayout() && step.phoneSelector ? step.phoneSelector : step.selector) }))
    .filter((step) => step.element && (step.element.offsetParent !== null || step.element.getClientRects?.().length));
}

function nextTourStep() {
  const steps = visibleTourSteps();
  tourTarget?.classList.remove("tour-target");
  tourIndex += 1;
  if (tourIndex >= steps.length) {
    endTour();
    return;
  }
  const step = steps[tourIndex];
  // 表格的 tbody 畫不出外框和暗色遮罩，改框整個表格。
  tourTarget = step.element.tagName === "TBODY" ? (step.element.closest(".table-wrap") || step.element.closest("table")) : step.element;
  tourTarget.classList.add("tour-target");
  tourTarget.scrollIntoView?.({ block: tourTarget.offsetHeight > window.innerHeight * 0.6 ? "start" : "center", inline: "nearest" });
  document.getElementById("tourStep").textContent = `${tourIndex + 1} / ${steps.length}`;
  document.getElementById("tourTitle").textContent = step.title;
  document.getElementById("tourText").textContent = step.text;
  document.getElementById("tourNextBtn").textContent = tourIndex === steps.length - 1 ? "開始使用" : "下一步";
  const card = document.getElementById("tourCard");
  card.hidden = false;
  placeTourCard(card);
}

// 說明卡一定要在畫面內：放在目標下面或上面；目標太高（整個行程表）就固定在畫面底部。
function placeTourCard(card) {
  const rect = tourTarget?.getBoundingClientRect?.() || { top: 0, bottom: 0, left: 0, height: 0 };
  const cardHeight = card.offsetHeight || 220;
  const margin = 16;
  let top;
  if (rect.bottom + margin + cardHeight <= window.innerHeight - margin) top = rect.bottom + margin;
  else if (rect.top - margin - cardHeight >= margin) top = rect.top - margin - cardHeight;
  else top = window.innerHeight - cardHeight - margin;
  top = Math.min(Math.max(margin, top), Math.max(margin, window.innerHeight - cardHeight - margin));
  card.style.bottom = "";
  card.style.top = `${Math.round(top)}px`;
  const cardWidth = card.offsetWidth || 360;
  card.style.left = `${Math.round(Math.min(Math.max(20, rect.left), Math.max(20, window.innerWidth - cardWidth - 20)))}px`;
}

function endTour() {
  tourTarget?.classList.remove("tour-target");
  tourTarget = null;
  document.getElementById("tourOverlay").hidden = true;
  document.getElementById("tourCard").hidden = true;
  try {
    localStorage.setItem(TOUR_STORAGE_KEY, "1");
  } catch {
    // Shown again next time when storage is unavailable.
  }
}

document.getElementById("tourNextBtn").addEventListener("click", nextTourStep);
// 點暗色區域就到下一步，按 Esc 結束教學，不會卡住整個畫面。
document.getElementById("tourOverlay").addEventListener("click", nextTourStep);
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !document.getElementById("tourOverlay").hidden) endTour();
});
window.addEventListener("resize", () => {
  const card = document.getElementById("tourCard");
  if (!card.hidden && tourTarget) placeTourCard(card);
});
document.getElementById("tourSkipBtn").addEventListener("click", endTour);
document.getElementById("tourStartBtn").addEventListener("click", startTour);

// ---------- Startup (kept last so every function and constant above exists) ----------

renderTable();
renderOutputs();
renderTracker();

const hasSharedScheduleUrl = new URLSearchParams(location.search).has(SHARE_QUERY_KEY)
  || new URLSearchParams(location.search).has(COLLAB_QUERY_KEY)
  || location.hash.startsWith(SHARE_HASH_PREFIX);
const isLocalHost = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);

function runAutoImport() {
  if (location.protocol === "file:" || isLocalHost || hasSharedScheduleUrl) return;
  // Kept edits only matter while their date range has not ended; an outdated
  // range (e.g. last week's edits) falls back to the normal automatic import.
  const localEditsStillCurrent = hasLocalEdits && schedules.length > 0 &&
    rangeEndInput.value >= formatDateInput(new Date());
  if (localEditsStillCurrent) {
    setImportStatus("已保留上次的編輯內容，未自動匯入。需要試算表最新資料時，請按「從試算表匯入」。");
  } else {
    // 上次選的日期已經過了（例如還停在 11 月）：改回這週再匯入，不然每次打開都看到舊資料。
    if (rangeEndInput.value && rangeEndInput.value < formatDateInput(new Date())) {
      setDefaultDateRange();
      saveAppState();
    }
    importFromGoogleSheet({ auto: true });
  }
}

if (location.protocol === "file:" || isLocalHost) {
  // Local development: no login, mock sharing only.
  hideLogin();
} else if (getAuthToken()) {
  hideLogin();
  startAfterLogin();
} else {
  showLogin();
}


// ---------- 儀器路線：每天一張卡 (V3.1.0, user choice 2026-11-29 option B) ----------

function routeNode(name) {
  const node = document.createElement("span");
  const kind = placeKindRegion(name);
  node.className = `route-node ${kind === "office" ? "office" : kind}`;
  node.textContent = name || "未填";
  return node;
}

function routeArrow(trip) {
  const arrow = document.createElement("span");
  arrow.className = `route-arrow${trip.action === "取回" ? " back" : ""}`;
  const time = document.createElement("b");
  time.textContent = trip.time || "時間未填";
  const line = document.createElement("i");
  line.setAttribute("aria-hidden", "true");
  const verb = document.createElement("small");
  verb.textContent = trip.action || "移動";
  arrow.append(time, line, verb);
  return arrow;
}

function hoursBetween(start, end) {
  const a = getTimeSortValue(start);
  const b = getTimeSortValue(end);
  if (a === Number.MAX_SAFE_INTEGER || b === Number.MAX_SAFE_INTEGER || b <= a) return "";
  const minutes = b - a;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest ? `${hours} 小時 ${rest} 分` : `${hours} 小時`;
}

function describeDayStay(trips) {
  const notes = [];
  trips.forEach((trip, index) => {
    const delivered = trip.action === "送達" || trip.action === "隔日送達";
    if (!delivered || placeKindRegion(trip.to) === "office") return;
    const pickup = trips.slice(index + 1).find((next) => next.action === "取回" && next.from === trip.to);
    if (pickup) {
      const duration = hoursBetween(trip.time, pickup.time);
      notes.push(`在${trip.to}${duration ? ` ${duration}` : ""}`);
    } else {
      notes.push(`留在${trip.to}過夜`);
    }
  });
  return notes.join("・");
}

function renderRouteCards(routes) {
  const box = document.getElementById("routeCards");
  if (!box) return;
  box.innerHTML = "";
  if (!routes.length) {
    box.innerHTML = '<p class="muted">沒有這台儀器的行程。</p>';
    return;
  }
  const labels = getRangeDays().map(monthDayLabel);
  const dates = [...new Set(routes.map((route) => route.date || "未填日期"))];
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  const range = getSelectedDateRange();
  let lastPlace = "";

  const addIdle = (fromLabel, toLabel) => {
    if (!lastPlace) return;
    const idle = document.createElement("div");
    idle.className = "route-idle";
    const span = document.createElement("span");
    const where = placeKindRegion(lastPlace) === "office" ? `在${lastPlace}` : `留在${lastPlace}`;
    span.textContent = fromLabel === toLabel ? `${fromLabel} ${where}` : `${fromLabel} – ${toLabel} ${where}`;
    idle.appendChild(span);
    box.appendChild(idle);
  };

  dates.forEach((date, dateIndex) => {
    // Days in the range with no trip between the previous trip day and this one.
    const from = labels.indexOf(dates[dateIndex - 1]);
    const to = labels.indexOf(date);
    if (dateIndex > 0 && from >= 0 && to > from + 1) addIdle(labels[from + 1], labels[to - 1]);

    const trips = routes.filter((route) => (route.date || "未填日期") === date);
    const card = document.createElement("article");
    card.className = "route-card";
    if (trips.some(scheduleNeedsReview)) card.classList.add("review");
    const head = document.createElement("div");
    head.className = "route-card-head";
    const day = document.createElement("strong");
    day.textContent = date;
    const resolved = resolveScheduleDate(date, range);
    const week = document.createElement("span");
    week.className = "week";
    week.textContent = resolved ? `週${weekdays[resolved.getDay()]}` : "";
    const who = document.createElement("span");
    who.className = "who";
    const contacts = [...new Set(trips.map((trip) => trip.contact).filter((name) => name && name !== "業務"))];
    who.textContent = contacts.length ? `聯絡人 ${contacts.join("、")}` : "";
    head.append(day, week, who);

    const chain = document.createElement("div");
    chain.className = "route-chain";
    let previousTo = null;
    trips.forEach((trip) => {
      if (previousTo === null || previousTo !== trip.from) {
        if (previousTo !== null) {
          const gap = document.createElement("span");
          gap.className = "route-gap";
          gap.textContent = "⋯";
          chain.appendChild(gap);
        }
        chain.appendChild(routeNode(trip.from));
      }
      chain.append(routeArrow(trip), routeNode(trip.to));
      previousTo = trip.to;
    });
    card.append(head, chain);

    const stay = describeDayStay(trips);
    if (stay) {
      const foot = document.createElement("div");
      foot.className = "route-foot";
      foot.textContent = stay;
      card.appendChild(foot);
    }
    box.appendChild(card);
    lastPlace = trips[trips.length - 1].to || lastPlace;
  });

  // Remaining days of the range after the last trip.
  const lastIndex = labels.indexOf(dates[dates.length - 1]);
  if (lastIndex >= 0 && lastIndex < labels.length - 1) addIdle(labels[lastIndex + 1], labels[labels.length - 1]);
}


// 依路線排列：送達某家醫院後，緊接著放「從那家醫院出發」的下一趟（取回或轉台），一路接到回辦公室。
// 優先接上有相同儀器的那一趟；其他行程仍依時間排在各自的串接之間。
function chainByRoute(timeOrdered) {
  const placed = new Set();
  const order = [];
  const continues = new Set();
  const placeKey = (value) => normalizeText(value).replace(/\s+/g, "").trim();
  timeOrdered.forEach((start) => {
    if (placed.has(start)) return;
    placed.add(start);
    order.push(start);
    let current = schedules[start];
    while (current && placeKindRegion(current.to) !== "office") {
      const here = placeKey(current.to);
      const candidates = timeOrdered.filter((index) => !placed.has(index) && placeKey(schedules[index].from) === here);
      if (!candidates.length) break;
      const instruments = new Set(splitInstruments(current.instruments));
      const next = candidates.find((index) => splitInstruments(schedules[index].instruments).some((code) => instruments.has(code))) ?? candidates[0];
      placed.add(next);
      order.push(next);
      continues.add(next);
      current = schedules[next];
    }
  });
  return { order, continues };
}

document.querySelectorAll("#phoneOrderSeg [data-order]").forEach((button) => {
  button.addEventListener("click", () => {
    phoneOrder = button.dataset.order;
    try {
      localStorage.setItem(PHONE_ORDER_KEY, phoneOrder);
    } catch {
      // Falls back to time order next visit.
    }
    expandedPhoneIndex = -1;
    renderPhoneList();
  });
});


// 電腦版「時間順序／依路線」：依日期分段，每天內照時間或串接路線。
function orderByDay(indexes, mode) {
  const labels = getRangeDays().map(monthDayLabel);
  const dayRank = (date) => {
    const rank = labels.indexOf(date);
    return rank >= 0 ? rank : labels.length + 1;
  };
  const days = [...new Set(indexes.map((index) => schedules[index].date))]
    .sort((a, b) => dayRank(a) - dayRank(b) || compareDate(a, b));
  const order = [];
  const continues = new Set();
  days.forEach((date) => {
    const timeOrdered = indexes
      .filter((index) => schedules[index].date === date)
      .sort((a, b) => getTimeSortValue(schedules[a].time) - getTimeSortValue(schedules[b].time) || a - b);
    if (mode === "route") {
      const chained = chainByRoute(timeOrdered);
      order.push(...chained.order);
      chained.continues.forEach((index) => continues.add(index));
    } else {
      order.push(...timeOrdered);
    }
  });
  return { order, continues };
}

function createDayDivider(date) {
  const row = document.createElement("tr");
  row.className = "region-divider day-divider";
  const cell = document.createElement("td");
  cell.colSpan = 12;
  const resolved = resolveScheduleDate(date, getSelectedDateRange());
  const weekdays = ["日", "一", "二", "三", "四", "五", "六"];
  const holiday = holidayNameOf(resolved);
  cell.textContent = date ? `${date}${resolved ? `（${weekdays[resolved.getDay()]}）` : ""}${holiday ? `　${holiday}` : ""}` : "日期未填";
  row.appendChild(cell);
  return row;
}

document.querySelectorAll("#deskOrderSeg [data-order]").forEach((button) => {
  button.addEventListener("click", () => {
    deskOrder = button.dataset.order;
    try {
      localStorage.setItem(DESK_ORDER_KEY, deskOrder);
    } catch {
      // Falls back to 依區域 next visit.
    }
    renderTableRows();
  });
});


// ---------- 提醒：App 內的修改不會回寫 Google 表單 ----------

let syncReminderShown = false;

function markUserEdit() {
  hasLocalEdits = true;
  document.getElementById("syncBanner").hidden = false;
  if (syncReminderShown) return;
  syncReminderShown = true;
  const dialog = document.getElementById("syncDialog");
  if (typeof dialog.showModal === "function") dialog.showModal();
  else dialog.setAttribute("open", "");
}

function closeSyncDialog() {
  const dialog = document.getElementById("syncDialog");
  if (typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

document.getElementById("syncConfirmBtn").addEventListener("click", closeSyncDialog);
