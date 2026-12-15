import test from "node:test";
import assert from "node:assert/strict";
import { recordUsage, taipeiDay } from "../netlify/functions/usage.mjs";

test("counts opens and imports per Taipei day and device", () => {
  const late = new Date("2026-12-15T17:30:00Z"); // 12/16 01:30 in Taipei
  assert.equal(taipeiDay(late), "2026-12-16");
  let { doc } = recordUsage({}, { event: "open", device: "phone" }, late);
  ({ doc } = recordUsage(doc, { event: "open", device: "phone" }, late));
  ({ doc } = recordUsage(doc, { event: "import", device: "desktop" }, late));
  assert.deepEqual(doc.days["2026-12-16"], { phone: { open: 2, import: 0 }, desktop: { open: 0, import: 1 } });
});

test("rejects unknown events and devices, keeps at most 120 days", () => {
  assert.ok(recordUsage({}, { event: "x", device: "phone" }).error);
  assert.ok(recordUsage({}, { event: "open", device: "tablet" }).error);
  const days = {};
  for (let i = 0; i < 130; i++) days[`2026-01-01-${String(i).padStart(3, "0")}`] = { phone: { open: 1, import: 0 }, desktop: { open: 0, import: 0 } };
  const { doc } = recordUsage({ days }, { event: "open", device: "phone" }, new Date("2026-12-15T01:00:00Z"));
  assert.equal(Object.keys(doc.days).length, 120);
  assert.ok(doc.days["2026-12-15"]);
});
