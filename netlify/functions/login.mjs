import { checkCredentials, isLoginConfigured, issueToken } from "../shared/auth.mjs";

export async function handler(event) {
  if (event.httpMethod !== "POST") return jsonResponse(405, { error: "僅支援登入。" });
  if (!isLoginConfigured()) {
    return jsonResponse(503, { code: "LOGIN_NOT_CONFIGURED", error: "登入功能尚未設定，請管理者在 Netlify 設定帳號密碼。" });
  }
  let body = {};
  try {
    body = JSON.parse(String(event.body || "{}"));
  } catch {
    return jsonResponse(400, { error: "登入資料格式不正確。" });
  }
  if (!checkCredentials(body.user, body.password)) {
    await new Promise((resolve) => setTimeout(resolve, 600)); // slow down guessing
    return jsonResponse(401, { code: "LOGIN_FAILED", error: "帳號或密碼不正確。" });
  }
  return jsonResponse(200, issueToken());
}

function jsonResponse(statusCode, body) {
  return {
    statusCode,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff"
    },
    body: JSON.stringify(body)
  };
}
