import test from "node:test";
import assert from "node:assert/strict";
import { applyContactChange } from "../netlify/functions/contacts.mjs";

const NOW = "2026-12-06T03:00:00.000Z";

test("add, update and delete a saved contact, with a log", () => {
  let { doc } = applyContactChange({}, { action: "upsert", place: " 中國兒科 ", name: "Amy", phone: "0912-345-678" }, NOW);
  assert.deepEqual(doc.contacts, [{ place: "中國兒科", name: "Amy", phone: "0912345678", updatedAt: NOW }]);
  ({ doc } = applyContactChange(doc, { action: "upsert", place: "中國兒科", name: "Ben", phone: "" }, NOW));
  assert.equal(doc.contacts[0].name, "Ben");
  assert.deepEqual(doc.log[1].from, { name: "Amy", phone: "0912345678" });
  ({ doc } = applyContactChange(doc, { action: "delete", place: "中國兒科" }, NOW));
  assert.equal(doc.contacts.length, 0);
  assert.deepEqual(doc.log.map((entry) => entry.action), ["add", "update", "delete"]);
});

test("rejects 業務, bad phones, unknown deletes and markup", () => {
  assert.ok(applyContactChange({}, { action: "upsert", place: "部苗", name: "業務" }).error);
  assert.ok(applyContactChange({}, { action: "upsert", place: "部苗", name: "Amy", phone: "123" }).error);
  assert.ok(applyContactChange({}, { action: "delete", place: "部苗" }).error);
  assert.ok(applyContactChange({}, { action: "upsert", place: "<b>", name: "Amy" }).error);
  assert.ok(applyContactChange({}, { action: "upsert", place: "部苗", name: "<script>" }).error);
});
