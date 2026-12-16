// 匿名使用統計（V3.1.5）：只記日期、手機或電腦、打開或匯入的次數。
// 不記名字、帳號、IP 或行程內容。存在 Netlify Blobs（store: schedule-places, key: usage-v1）。
// POST {event, device} 記一筆；GET 回最近的每日統計。需要登入。
// 同時有人寫入時可能少算一兩次，數字是大概值。
import { openStore } from "../shared/blobs.mjs";
import { requireLogin } from "../shared/auth.mjs";

const STORE_NAME = "schedule-places";
const DOC_KEY = "usage-v1";
const KEEP_DAYS = 120;
const EVENTS = new Set(["open", "import"]);
const DEVICES = new Set(["phone", "desktop"]);

export async function handler(event) {
  const denied = requireLogin(event, jsonResponse);
  if (denied) return denied;
  const store = openStore(event, STORE_NAME);
  if (!store) return jsonResponse(503, { error: "使用統計暫時無法使用。" });

  try {
    const doc = await readDoc(store);
    if (event.httpMethod === "GET") return jsonResponse(200, { days: doc.days });
    if (event.httpMethod === "POST") {
      let body;
      try {
        body = JSON.parse(String(event.body || "{}"));
      } catch {
        return jsonResponse(400, { error: "資料格式不正確。" });
      }
      const result = recordUsage(doc, body);
      if (result.error) return jsonResponse(400, { error: result.error });
      await store.set(DOC_KEY, JSON.stringify(result.doc));
      return jsonResponse(200, { ok: true });
    }
    return jsonResponse(405, { error: "不支援的動作。" });
  } catch (error) {
    console.error("Usage failed:", error?.message || error);
    return jsonResponse(500, { error: "使用統計暫時無法使用。" });
  }
}

// 台北時間的日期（YYYY-MM-DD）。
export function taipeiDay(now = new Date()) {
  return new Date(now.getTime() + 8 * 3600 * 1000).toISOString().slice(0, 10);
}

// Pure: returns { doc } with one count added, or { error }.
export function recordUsage(doc, body, now = new Date()) {
  if (!EVENTS.has(body?.event) || !DEVICES.has(body?.device)) return { error: "不支援的紀錄。" };
  const days = { ...(doc?.days || {}) };
  const day = taipeiDay(now);
  const entry = {
    phone: { open: 0, import: 0, ...(days[day]?.phone || {}) },
    desktop: { open: 0, import: 0, ...(days[day]?.desktop || {}) }
  };
  entry[body.device][body.event] += 1;
  days[day] = entry;
  const keep = Object.keys(days).sort().slice(-KEEP_DAYS);
  return { doc: { days: Object.fromEntries(keep.map((key) => [key, days[key]])) } };
}

async function readDoc(store) {
  const raw = await store.get(DOC_KEY);
  if (!raw) return { days: {} };
  try {
    const parsed = JSON.parse(raw);
    return { days: parsed && typeof parsed.days === "object" ? parsed.days : {} };
  } catch {
    return { days: {} };
  }
}

function jsonResponse(statusCode, data) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff"
    },
    body: JSON.stringify(data)
  };
}
