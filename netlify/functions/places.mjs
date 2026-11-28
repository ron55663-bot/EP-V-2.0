// 地點清單（V3.1.0）：讓使用者在 App 內把新醫院／寄送點設成北區或中南區，所有人共用。
// GET 讀取清單與最近的修改紀錄；POST 新增、修改或刪除。全部需要登入。
// 存在 Netlify Blobs（store: schedule-places, key: places-v1），不動 Google Sheet。
import { getStore } from "@netlify/blobs";
import { requireLogin } from "../shared/auth.mjs";

const STORE_NAME = "schedule-places";
const DOC_KEY = "places-v1";
const REGIONS = new Set(["north", "south"]);
const KINDS = new Set(["hospital", "site"]);
const MAX_PLACES = 500;
const MAX_LOG = 200;

export async function handler(event) {
  const denied = requireLogin(event, jsonResponse);
  if (denied) return denied;
  if (!isBlobConfigured()) {
    return jsonResponse(503, { code: "PLACES_STORAGE_NOT_CONFIGURED", error: "地點清單暫時無法使用，請稍後再試。" });
  }

  try {
    const store = getPlacesStore();
    if (event.httpMethod === "GET") {
      const doc = await readDoc(store);
      return jsonResponse(200, { places: doc.places, log: doc.log.slice(-50).reverse() });
    }
    if (event.httpMethod === "POST") {
      let change;
      try {
        change = JSON.parse(String(event.body || "{}"));
      } catch {
        return jsonResponse(400, { error: "資料格式不正確。" });
      }
      const doc = await readDoc(store);
      const result = applyPlaceChange(doc, change);
      if (result.error) return jsonResponse(400, { error: result.error });
      await store.set(DOC_KEY, JSON.stringify(result.doc));
      return jsonResponse(200, { places: result.doc.places, log: result.doc.log.slice(-50).reverse() });
    }
    return jsonResponse(405, { error: "僅支援讀取與修改地點。" });
  } catch (error) {
    console.error("Places failed:", error?.message || error);
    return jsonResponse(500, { error: "地點清單暫時無法使用，請稍後再試。" });
  }
}

export function normalizePlaceName(value) {
  return String(value || "").normalize("NFKC").replace(/\s+/g, "").trim();
}

// Pure: returns { doc } with the change applied, or { error }.
export function applyPlaceChange(doc, change, now = new Date().toISOString()) {
  const places = Array.isArray(doc?.places) ? doc.places.map((item) => ({ ...item })) : [];
  const log = Array.isArray(doc?.log) ? [...doc.log] : [];
  const name = normalizePlaceName(change?.name);
  if (!name || name.length > 20 || /[<>]/.test(name)) return { error: "地點名稱需為 1 到 20 個字。" };
  if (name === "未辨識") return { error: "「未辨識」不是地點名稱，請到 Sheet 修正行程文字。" };
  const existing = places.findIndex((item) => item.name === name);

  if (change.action === "delete") {
    if (existing < 0) return { error: `找不到「${name}」。` };
    const [removed] = places.splice(existing, 1);
    log.push({ at: now, action: "delete", name, region: removed.region, kind: removed.kind });
  } else if (change.action === "upsert") {
    if (!REGIONS.has(change.region)) return { error: "區域只能是北區或中南區。" };
    const kind = KINDS.has(change.kind) ? change.kind : "hospital";
    if (existing < 0 && places.length >= MAX_PLACES) return { error: "地點清單已滿，請先刪除不用的地點。" };
    const entry = { name, region: change.region, kind, updatedAt: now };
    if (existing >= 0) {
      const before = places[existing];
      places[existing] = entry;
      log.push({ at: now, action: "update", name, region: entry.region, kind, from: { region: before.region, kind: before.kind } });
    } else {
      places.push(entry);
      log.push({ at: now, action: "add", name, region: entry.region, kind });
    }
  } else {
    return { error: "不支援的動作。" };
  }

  places.sort((a, b) => a.name.localeCompare(b.name, "zh-Hant"));
  return { doc: { places, log: log.slice(-MAX_LOG) } };
}

async function readDoc(store) {
  const raw = await store.get(DOC_KEY);
  if (!raw) return { places: [], log: [] };
  try {
    const parsed = JSON.parse(raw);
    return { places: Array.isArray(parsed.places) ? parsed.places : [], log: Array.isArray(parsed.log) ? parsed.log : [] };
  } catch {
    return { places: [], log: [] };
  }
}

function getPlacesStore() {
  const siteID = process.env.NETLIFY_SITE_ID || process.env.SITE_ID;
  const token = process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_AUTH_TOKEN;
  return getStore({ name: STORE_NAME, siteID, token });
}

function isBlobConfigured() {
  return Boolean(
    (process.env.NETLIFY_SITE_ID || process.env.SITE_ID) &&
    (process.env.NETLIFY_BLOBS_TOKEN || process.env.NETLIFY_AUTH_TOKEN)
  );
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
