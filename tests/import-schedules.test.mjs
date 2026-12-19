import test from "node:test";
import assert from "node:assert/strict";
import { testHelpers } from "../netlify/functions/import-schedules.mjs";

const {
  extractMergedResults,
  isNoScheduleSourceText,
  parseMonthlyFileName,
  parseRequestedRange,
  resolveMonthlyFiles
} = testHelpers;

test("FILTER #N/A without schedule text is not a schedule", () => {
  assert.equal(isNoScheduleSourceText("#N/A"), true);
  assert.equal(isNoScheduleSourceText("No matches are found in FILTER evaluation."), true);
  assert.equal(isNoScheduleSourceText(""), true);
  assert.equal(isNoScheduleSourceText("北辦至高醫岡山送達0800\n儀器_WMC-2"), false);
  assert.equal(isNoScheduleSourceText("#N/A 北辦至台大送達"), false);
});

test("month file names: existing and new naming", () => {
  assert.deepEqual(parseMonthlyFileName("EP儀器調度表-07月行程輸出"), { year: null, month: 7, isBackup: false, isScheduleFile: true });
  assert.equal(parseMonthlyFileName("EP儀器調度表-2026-12月行程輸出").year, 2026);
  assert.equal(parseMonthlyFileName("EP儀器調度表-2026-12月行程輸出").month, 12);
  assert.equal(parseMonthlyFileName("EP儀器調度表-12月行程輸出 備份").isBackup, true);
  assert.equal(parseMonthlyFileName("１２月行程輸出").month, 12);
  assert.equal(parseMonthlyFileName("儀器清單"), null);
});

test("schedule-named file wins over a newer unrelated sheet of the same month", () => {
  const files = [
    { id: "note", name: "12月會議紀錄", modifiedTime: "2026-11-27T10:00:00Z" },
    { id: "report", name: "EP儀器調度表-12月行程輸出", modifiedTime: "2026-11-20T10:00:00Z" }
  ];
  const { selections } = resolveMonthlyFiles(files, ["2026-12"]);
  assert.equal(selections[0].file.id, "report");
});

test("December fix still works when the only file has a looser name", () => {
  const files = [{ id: "dec", name: "EP 2026年12月", modifiedTime: "2026-11-27T10:00:00Z" }];
  const { selections, warnings } = resolveMonthlyFiles(files, ["2026-12"]);
  assert.equal(selections[0].file.id, "dec");
  assert.equal(warnings.length, 0);
});

test("non-backup preferred over a newer backup; missing month warns", () => {
  const files = [
    { id: "bak", name: "EP儀器調度表-07月行程輸出 備份", modifiedTime: "2026-07-20T00:00:00Z" },
    { id: "main", name: "EP儀器調度表-07月行程輸出", modifiedTime: "2026-07-10T00:00:00Z" }
  ];
  const result = resolveMonthlyFiles(files, ["2026-07", "2026-08"]);
  assert.equal(result.selections[0].file.id, "main");
  assert.ok(result.warnings.some((w) => w.startsWith("2026-08 找不到")));
});

test("extract merged results within range and skip #N/A rows", () => {
  const serial = (iso) => Date.parse(`${iso}T00:00:00Z`) / 86400000 + 25569;
  const rows = [
    ["日期", "", "合併結果"],
    [serial("2026-12-01"), "", "北辦至台大送達0800\n儀器_EX2"],
    ["", "", "#N/A"],
    [serial("2026-12-05"), "", "#N/A"],
    [serial("2026-12-20"), "", "南辦至中榮送達0900"]
  ];
  const range = parseRequestedRange({ start: "2026-12-01", end: "2026-12-07" });
  const records = extractMergedResults(rows, range);
  assert.equal(records.length, 1);
  assert.equal(records[0].date, "12/1");
});

test("date range limited to 15 days (also across the year)", () => {
  assert.ok(parseRequestedRange({ start: "2026-12-01", end: "2026-12-15" }));
  assert.equal(parseRequestedRange({ start: "2026-12-01", end: "2026-12-16" }), null);
  assert.ok(parseRequestedRange({ start: "2026-12-20", end: "2027-01-03" }));
});

test("extractHospitalContacts reads 醫院 / 窗口人員 / 人員電話 and keeps rows without the formula column", () => {
  const rows = [
    ["醫院", "區域", "窗口人員", "人員電話", "聯絡人(內涵公式)"],
    ["中國醫", "中區", "Daniel", "0958-169-200", "聯絡人_Daniel_0958-169-200"],
    ["濱秀", "中區", "Molly", "0903-937-519"],
    ["岡山高醫", "高屏區", "Hunter", 961162821],
    ["", "中區", "nobody", "0900"],
    ["新醫院", "中區", "", ""]
  ];
  assert.deepEqual(testHelpers.extractHospitalContacts(rows), [
    { place: "中國醫", name: "Daniel", phone: "0958169200" },
    { place: "濱秀", name: "Molly", phone: "0903937519" },
    { place: "岡山高醫", name: "Hunter", phone: "0961162821" }
  ]);
});
