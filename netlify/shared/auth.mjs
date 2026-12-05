// Shared login for the whole app (V3.1.0, user decision 2026-11-28: everyone logs in with one shared account).
// The account lives only in Netlify environment variables APP_LOGIN_USER / APP_LOGIN_PASSWORD — never in the
// repository or the front end. Tokens are HMAC-signed with the account itself, so changing the password
// signs everyone out.
import { createHmac, timingSafeEqual } from "node:crypto";

const TOKEN_DAYS = 30;

function account() {
  const user = String(process.env.APP_LOGIN_USER || "").trim();
  const password = String(process.env.APP_LOGIN_PASSWORD || "");
  return user && password ? { user, password } : null;
}

export function isLoginConfigured() {
  return Boolean(account());
}

function sign(payload, acc) {
  return createHmac("sha256", `${acc.user}\n${acc.password}`).update(payload).digest("base64url");
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  return left.length === right.length && timingSafeEqual(left, right);
}

export function checkCredentials(user, password) {
  const acc = account();
  if (!acc) return false;
  // Evaluate both comparisons so the response time does not reveal which one failed.
  const userOk = safeEqual(String(user || "").trim(), acc.user);
  const passwordOk = safeEqual(String(password || ""), acc.password);
  return userOk && passwordOk;
}

export function issueToken(now = Date.now()) {
  const acc = account();
  if (!acc) throw new Error("LOGIN_NOT_CONFIGURED");
  const payload = Buffer.from(JSON.stringify({ exp: now + TOKEN_DAYS * 86400000 })).toString("base64url");
  return { token: `${payload}.${sign(payload, acc)}`, expiresAt: new Date(now + TOKEN_DAYS * 86400000).toISOString() };
}

export function verifyToken(token, now = Date.now()) {
  const acc = account();
  if (!acc) return false;
  const [payload, signature] = String(token || "").split(".");
  if (!payload || !signature || !safeEqual(signature, sign(payload, acc))) return false;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return Number(data.exp) > now;
  } catch {
    return false;
  }
}

// Returns a ready error response when the request is not logged in, else null.
export function requireLogin(event, respond) {
  if (!isLoginConfigured()) {
    return respond(503, { code: "LOGIN_NOT_CONFIGURED", error: "登入功能尚未設定，請管理者在 Netlify 設定帳號密碼。" });
  }
  const header = event.headers?.authorization || event.headers?.Authorization || "";
  const token = header.replace(/^Bearer\s+/i, "");
  if (!verifyToken(token)) {
    return respond(401, { code: "LOGIN_REQUIRED", error: "請先登入。" });
  }
  return null;
}
