import test from "node:test";
import assert from "node:assert/strict";
import { checkCredentials, issueToken, verifyToken, requireLogin } from "../netlify/shared/auth.mjs";
import { applyPlaceChange, normalizePlaceName } from "../netlify/functions/places.mjs";

const respond = (statusCode, body) => ({ statusCode, body });

test("login: not configured -> every request refused with 503", () => {
  delete process.env.APP_LOGIN_USER; delete process.env.APP_LOGIN_PASSWORD;
  assert.equal(checkCredentials("a", "b"), false);
  assert.equal(requireLogin({ headers: {} }, respond).statusCode, 503);
});

test("login: credentials, token, expiry, password change", () => {
  process.env.APP_LOGIN_USER = "tester"; process.env.APP_LOGIN_PASSWORD = "secret-1";
  assert.equal(checkCredentials("tester", "secret-1"), true);
  assert.equal(checkCredentials(" tester ", "secret-1"), true);
  assert.equal(checkCredentials("tester", "wrong"), false);
  assert.equal(checkCredentials("other", "secret-1"), false);
  const { token } = issueToken(Date.now());
  assert.equal(verifyToken(token), true);
  assert.equal(requireLogin({ headers: { authorization: `Bearer ${token}` } }, respond), null);
  assert.equal(requireLogin({ headers: {} }, respond).statusCode, 401);
  assert.equal(requireLogin({ headers: { authorization: "Bearer junk.junk" } }, respond).statusCode, 401);
  assert.equal(verifyToken(token, Date.now() + 31 * 86400000), false, "expires after 30 days");
  const tampered = token.replace(/^[^.]+/, Buffer.from(JSON.stringify({ exp: Date.now() + 9e12 })).toString("base64url"));
  assert.equal(verifyToken(tampered), false);
  process.env.APP_LOGIN_PASSWORD = "secret-2";
  assert.equal(verifyToken(token), false, "password change signs everyone out");
});

test("places: add, update, delete with log", () => {
  let doc = { places: [], log: [] };
  let r = applyPlaceChange(doc, { action: "upsert", name: " 空 總 ", region: "north", kind: "hospital" }, "t1");
  assert.equal(r.doc.places[0].name, "空總");
  r = applyPlaceChange(r.doc, { action: "upsert", name: "空總", region: "south", kind: "site" }, "t2");
  assert.deepEqual(r.doc.places[0], { name: "空總", region: "south", kind: "site", updatedAt: "t2" });
  assert.equal(r.doc.log.at(-1).action, "update");
  assert.deepEqual(r.doc.log.at(-1).from, { region: "north", kind: "hospital" });
  r = applyPlaceChange(r.doc, { action: "delete", name: "空總" }, "t3");
  assert.equal(r.doc.places.length, 0);
  assert.equal(r.doc.log.length, 3);
});

test("places: validation", () => {
  const doc = { places: [], log: [] };
  assert.ok(applyPlaceChange(doc, { action: "upsert", name: "", region: "north" }).error);
  assert.ok(applyPlaceChange(doc, { action: "upsert", name: "未辨識", region: "north" }).error);
  assert.ok(applyPlaceChange(doc, { action: "upsert", name: "A", region: "east" }).error);
  assert.ok(applyPlaceChange(doc, { action: "upsert", name: "<b>", region: "north" }).error);
  assert.ok(applyPlaceChange(doc, { action: "upsert", name: "一二三四五六七八九十一二三四五六七八九十一", region: "north" }).error);
  assert.ok(applyPlaceChange(doc, { action: "delete", name: "沒有" }).error);
  assert.ok(applyPlaceChange(doc, { action: "drop", name: "A" }).error);
  assert.equal(normalizePlaceName("ＡＢ　C"), "ABC");
});
