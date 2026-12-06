// 記住的聯絡人（V3.1.2）：行程沒有帶出聯絡人（顯示「業務」）時，使用者在 App 填的窗口可以記下來，
// 以後所有人匯入時自動帶入。GET 讀取；POST 新增、修改或刪除。全部需要登入。
// 存在 Netlify Blobs（store: schedule-places, key: contacts-v1），不動 Google Sheet。
import { openStore } from "../shared/blobs.mjs";
import { requireLogin } from "../shared/auth.mjs";
import { normalizePlaceName } from "./places.mjs";

const STORE_NAME = "schedule-places";
const DOC_KEY = "contacts-v1";
const MAX_CONTACTS = 500;
const MAX_LOG = 200;

export async function handler(event) {
  const denied = requireLogin(event, jsonResponse);
  if (denied) return denied;
  const store = openStore(event, STORE_NAME);
  if (!store) {
    return jsonResponse(503, { code: "CONTACTS_STORAGE_NOT_CONFIGURED", error: "聯絡人清單暫時無法使用，請稍後再試。" });
  }

  try {
    if (event.httpMethod === "GET") {
      const doc = await readDoc(store);
      return jsonResponse(200, { contacts: doc.contacts, log: doc.log.slice(-50).reverse() });
    }
    if (event.httpMethod === "POST") {
      let change;
      try {
        change = JSON.parse(String(event.body || "{}"));
      } catch {
        return jsonResponse(400, { error: "資料格式不正確。" });
      }
      const doc = await readDoc(store);
      const result = applyContactChange(doc, change);
      if (result.error) return jsonResponse(400, { error: result.error });
      await store.set(DOC_KEY, JSON.stringify(result.doc));
      return jsonResponse(200, { contacts: result.doc.contacts, log: result.doc.log.slice(-50).reverse() });
    }
    return jsonResponse(405, { error: "僅支援讀取與修改聯絡人。" });
  } catch (error) {
    console.error("Contacts failed:", error?.message || error);
    return jsonResponse(500, { error: "聯絡人清單暫時無法使用，請稍後再試。" });
  }
}

function cleanText(value, max) {
  const text = String(value ?? "").normalize("NFKC").replace(/\s+/g, " ").trim();
  return text.length <= max && !/[<>]/.test(text) ? text : null;
}

// Pure: returns { doc } with the change applied, or { error }.
export function applyContactChange(doc, change, now = new Date().toISOString()) {
  const contacts = Array.isArray(doc?.contacts) ? doc.contacts.map((item) => ({ ...item })) : [];
  const log = Array.isArray(doc?.log) ? [...doc.log] : [];
  const place = normalizePlaceName(change?.place);
  if (!place || place.length > 20 || /[<>]/.test(place)) return { error: "地點名稱需為 1 到 20 個字。" };
  const existing = contacts.findIndex((item) => item.place === place);

  if (change.action === "delete") {
    if (existing < 0) return { error: `沒有記住「${place}」的聯絡人。` };
    const [removed] = contacts.splice(existing, 1);
    log.push({ at: now, action: "delete", place, name: removed.name, phone: removed.phone });
  } else if (change.action === "upsert") {
    const name = cleanText(change.name, 30);
    if (!name || name === "業務") return { error: "請填聯絡人名字。" };
    const phone = String(change.phone ?? "").replace(/[^\d]/g, "");
    if (phone && !/^0\d{8,9}$/.test(phone)) return { error: "電話格式不正確。" };
    if (existing < 0 && contacts.length >= MAX_CONTACTS) return { error: "聯絡人清單已滿，請先刪除不用的。" };
    const entry = { place, name, phone, updatedAt: now };
    if (existing >= 0) {
      const before = contacts[existing];
      contacts[existing] = entry;
      log.push({ at: now, action: "update", place, name, phone, from: { name: before.name, phone: before.phone } });
    } else {
      contacts.push(entry);
      log.push({ at: now, action: "add", place, name, phone });
    }
  } else {
    return { error: "不支援的動作。" };
  }

  contacts.sort((a, b) => a.place.localeCompare(b.place, "zh-Hant"));
  return { doc: { contacts, log: log.slice(-MAX_LOG) } };
}

async function readDoc(store) {
  const raw = await store.get(DOC_KEY);
  if (!raw) return { contacts: [], log: [] };
  try {
    const parsed = JSON.parse(raw);
    return {
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
      log: Array.isArray(parsed.log) ? parsed.log : []
    };
  } catch {
    return { contacts: [], log: [] };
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
