// Test for the LIVE Master Responses merge (2026-12-08).
// Loads the REAL js/data.js and js/sheets-service.js from this repo in a
// small browser-like sandbox, feeds the REAL Master Sheet CSV, and checks:
//   1. the 5 existing Master rows add ZERO new activities (total stays 491,
//      photos stay 1628, no duplicate ids);
//   2. a synthetic new row adds exactly ONE programme (total becomes 492);
//   3. hasLiveMasterUpdates() is false for the real CSV, true with the
//      synthetic row present.
//   4. re-parsing a duplicate of an existing row adds zero.
//
// Usage:
//   node scripts/test_live_master_merge.mjs [path-to-master.csv]
// If no CSV path is given it downloads the live public Master CSV.
// A synthetic row is only ever added to the in-memory test copy —
// nothing is written to the sheet or the repo data.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const MASTER_CSV_URL =
  "https://docs.google.com/spreadsheets/d/1KzDHDiARe-3JAPKrOxJditq4MJjT4J9_OUY2g1wAK9w/gviz/tq?tqx=out:csv&sheet=Form%20responses%201";

let failures = 0;
function check(name, cond, extra = "") {
  console.log(`${cond ? "PASS" : "FAIL"}  ${name}${extra ? " — " + extra : ""}`);
  if (!cond) failures++;
}

// --- load the real CSV -------------------------------------------------------
let csvText;
if (process.argv[2]) {
  csvText = fs.readFileSync(process.argv[2], "utf-8");
} else {
  const res = await fetch(MASTER_CSV_URL);
  if (!res.ok) throw new Error(`Master CSV download failed: HTTP ${res.status}`);
  csvText = await res.text();
}
const realRows = csvText.split("\n").filter(Boolean).length;
console.log(`Master CSV loaded (${csvText.length} chars, ~${realRows} lines)`);

// --- browser sandbox ---------------------------------------------------------
function makeSandbox(fetchImpl) {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(k) ? store.get(k) : null),
    setItem: (k, v) => store.set(k, String(v)),
    removeItem: (k) => store.delete(k),
  };
  const sandbox = {
    console,
    window: {},
    localStorage: storage,
    sessionStorage: storage,
    fetch: fetchImpl,
    AbortController,
    setTimeout,
    clearTimeout,
    Date,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(fs.readFileSync(path.join(repoRoot, "js", "data.js"), "utf-8"), sandbox, { filename: "js/data.js" });
  vm.runInContext(fs.readFileSync(path.join(repoRoot, "js", "sheets-service.js"), "utf-8"), sandbox, { filename: "js/sheets-service.js" });
  return sandbox;
}

const totalPhotos = (data) => data.activities.reduce((s, a) => s + (Array.isArray(a.photos) ? a.photos.length : 0), 0);

// --- Test 1: real CSV adds zero ----------------------------------------------
{
  const sb = makeSandbox(async () => { throw new Error("fetch should not be called in parse test"); });
  const svc = sb.window.pssSheetsService;
  const base = sb.window.PSS_DATA;
  const parsed = svc.parseMasterSheetCsv(csvText, base);
  console.log(`Real CSV: scannedRows=${parsed.scannedRows} scannedSlots=${parsed.scannedSlots} skippedDuplicates=${parsed.skippedDuplicates} new=${parsed.activities.length}`);
  check("real Master CSV adds 0 new activities", parsed.activities.length === 0, `got ${parsed.activities.length}`);
  check("real Master CSV scans the 5 known rows", parsed.scannedRows === 5, `got ${parsed.scannedRows}`);
  const merged = { ...base, activities: [...base.activities, ...parsed.activities] };
  check("total stays exactly 491", merged.activities.length === 491, `got ${merged.activities.length}`);
  check("photos stay exactly 1628", totalPhotos(merged) === 1628, `got ${totalPhotos(merged)}`);
  const ids = new Set(merged.activities.map((a) => a.id));
  check("no duplicate activity ids", ids.size === merged.activities.length);
}

// --- Test 2: synthetic new row adds exactly one -------------------------------
const SYNTH_ROW =
  `"08/12/2026 17:05:00","Test Officer","109/ ඒ ඉහළගොඩ නැගෙනහිර","1","07/12/2026","[පරිසර හා ශ්‍රමදාන] පරීක්ෂණ ශ්‍රමදාන වැඩසටහන","https://drive.google.com/open?id=1TestLiveMergePhotoId00001, https://drive.google.com/open?id=1TestLiveMergePhotoId00002",""`;
const synthCsv = csvText.trimEnd() + "\n" + SYNTH_ROW + "\n";
{
  const sb = makeSandbox(async () => { throw new Error("fetch should not be called in parse test"); });
  const svc = sb.window.pssSheetsService;
  const base = sb.window.PSS_DATA;
  const parsed = svc.parseMasterSheetCsv(synthCsv, base);
  check("synthetic row adds exactly 1 activity", parsed.activities.length === 1, `got ${parsed.activities.length}`);
  const act = parsed.activities[0];
  if (act) {
    check("synthetic activity GN matches", act.gnDivision === "109/ ඒ ඉහළගොඩ නැගෙනහිර", act.gnDivision);
    check("synthetic programme date kept exactly (2026-12-07)", act.date === "2026-12-07", act.date);
    check("synthetic category is environment", act.category === "environment", act.category);
    check("synthetic category name", act.categoryNameSi === "පරිසර හා ශ්‍රමදාන", act.categoryNameSi);
    check("synthetic title has no [category] bracket", !act.title.includes("[පරිසර"), act.title);
    check("synthetic title starts with GN", act.title.startsWith("109/ ඒ ඉහළගොඩ නැගෙනහිර — "), act.title);
    check("synthetic activity has 2 photos", act.photos.length === 2, `got ${act.photos.length}`);
    check("synthetic id is a LIVE id", act.id.startsWith("LIVE-"), act.id);
    const merged = { ...base, activities: [...base.activities, ...parsed.activities] };
    check("total becomes 492", merged.activities.length === 492, `got ${merged.activities.length}`);
    check("photos become 1630", totalPhotos(merged) === 1630, `got ${totalPhotos(merged)}`);
  }
}

// --- Test 3: full getDashboardData() path with stubbed fetch ------------------
{
  const sb = makeSandbox(async (url) => {
    if (String(url).includes("1KzDHDiARe")) return { ok: true, text: async () => csvText };
    throw new Error("unexpected fetch: " + url);
  });
  const svc = sb.window.pssSheetsService;
  const data = await svc.getDashboardData();
  check("getDashboardData() returns 491 with real CSV", data.activities.length === 491, `got ${data.activities.length}`);
  check("getDashboardData() photos 1628", totalPhotos(data) === 1628, `got ${totalPhotos(data)}`);
  check("hasLiveMasterUpdates() is false for real CSV", (await svc.hasLiveMasterUpdates(data.activities)) === false);
}
{
  const sb = makeSandbox(async (url) => {
    if (String(url).includes("1KzDHDiARe")) return { ok: true, text: async () => synthCsv };
    throw new Error("unexpected fetch: " + url);
  });
  const svc = sb.window.pssSheetsService;
  const data = await svc.getDashboardData();
  check("getDashboardData() returns 492 with synthetic row", data.activities.length === 492, `got ${data.activities.length}`);
  check("hasLiveMasterUpdates() is true with synthetic row", (await svc.hasLiveMasterUpdates(data.activities.slice(0, 491))) === true);
}

// --- Test 4: duplicate of an existing row adds zero ---------------------------
{
  const realLines = csvText.trimEnd().split("\n");
  // Re-append the last data row (118 Akmeemana, 08/11/2026) as a new row.
  const dupCsv = csvText.trimEnd() + "\n" + realLines[realLines.length - 1] + "\n";
  const sb = makeSandbox(async () => { throw new Error("no fetch expected"); });
  const svc = sb.window.pssSheetsService;
  const parsed = svc.parseMasterSheetCsv(dupCsv, sb.window.PSS_DATA);
  check("duplicate of an existing row adds 0", parsed.activities.length === 0, `got ${parsed.activities.length}`);
}

// --- Test 5: live fetch failure falls back to base data -----------------------
{
  const sb = makeSandbox(async () => { throw new Error("network down"); });
  const svc = sb.window.pssSheetsService;
  const data = await svc.getDashboardData();
  check("fetch failure still returns 491 base activities", data.activities.length === 491, `got ${data.activities.length}`);
}

console.log(failures === 0 ? "\nALL TESTS PASSED" : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
