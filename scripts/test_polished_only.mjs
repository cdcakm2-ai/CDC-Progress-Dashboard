// Test for POLISHED-ONLY display (2026-12-08).
// The dashboard must show ONLY the canonical, AI-polished data written by
// the GitHub Drive sync. An unpolished Master Sheet row must NEVER appear,
// no matter how new it is.
//
// Loads the REAL js/data.js and js/sheets-service.js from this repo in a
// small browser-like sandbox, feeds the REAL Master Sheet CSV, and checks:
//   1. getDashboardData() returns exactly the canonical 491 programmes /
//      1628 photos with the real CSV (no live merge);
//   2. getDashboardData() does NOT fetch the Master Sheet at all — a
//      fetch implementation that throws proves the display path never
//      touches the sheet;
//   3. with a synthetic NEW Master Sheet row present, getDashboardData()
//      STILL returns 491 (the synthetic row must not appear), and
//      hasLiveMasterUpdates() is false, and mergeLiveMasterData() returns
//      its input unchanged (same object);
//   4. parseMasterSheetCsv() still finds the synthetic row (1 activity) —
//      proving the parser works, but the DISPLAY path ignores it;
//   5. no returned activity is a LIVE/unpolished one (no id starting
//      "LIVE-", no isLiveMasterRow flag).
//
// Usage:
//   node scripts/test_polished_only.mjs [path-to-master.csv]
// If no CSV path is given it downloads the live public Master CSV.
// The synthetic row is only ever added to the in-memory test copy —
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
console.log(`Master CSV loaded (${csvText.length} chars)`);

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
const hasLiveActivity = (data) =>
  data.activities.some((a) => String(a.id || "").startsWith("LIVE-") || a.isLiveMasterRow === true);

// Synthetic NEW row: a programme that is NOT in the canonical data.
// Same shape as the old live-merge test used, so the parser still finds it.
const SYNTH_ROW =
  `"08/12/2026 17:05:00","Test Officer","109/ ඒ ඉහළගොඩ නැගෙනහිර","1","07/12/2026","[පරිසර හා ශ්‍රමදාන] පරීක්ෂණ ශ්‍රමදාන වැඩසටහන","https://drive.google.com/open?id=1TestLiveMergePhotoId00001, https://drive.google.com/open?id=1TestLiveMergePhotoId00002",""`;
const synthCsv = csvText.trimEnd() + "\n" + SYNTH_ROW + "\n";

// --- Test 1: real CSV, display path never fetches the sheet ------------------
{
  let fetchCalls = 0;
  const sb = makeSandbox(async () => {
    fetchCalls++;
    throw new Error("fetch must not be called by the polished-only display path");
  });
  const svc = sb.window.pssSheetsService;
  const data = await svc.getDashboardData();
  check("getDashboardData() returns exactly 491 (real CSV)", data.activities.length === 491, `got ${data.activities.length}`);
  check("getDashboardData() photos exactly 1628", totalPhotos(data) === 1628, `got ${totalPhotos(data)}`);
  check("getDashboardData() never fetches the Master Sheet", fetchCalls === 0, `fetch called ${fetchCalls} time(s)`);
  check("no LIVE/unpolished activity in returned data", !hasLiveActivity(data));
  check("hasLiveMasterUpdates() is false (real CSV)", (await svc.hasLiveMasterUpdates(data.activities)) === false);
  const merged = await svc.mergeLiveMasterData(data);
  check("mergeLiveMasterData() returns input unchanged (same object)", merged === data);
  check("mergeLiveMasterData() still 491", merged.activities.length === 491, `got ${merged.activities.length}`);
}

// --- Test 2: synthetic NEW row must NOT appear -------------------------------
{
  let fetchCalls = 0;
  const sb = makeSandbox(async () => {
    fetchCalls++;
    throw new Error("fetch must not be called by the polished-only display path");
  });
  const svc = sb.window.pssSheetsService;
  const base = sb.window.PSS_DATA;
  // The parser itself still finds the synthetic row — that proves the
  // test row is genuinely new, and that only the DISPLAY path ignores it.
  const parsed = svc.parseMasterSheetCsv(synthCsv, base);
  check("parser still finds the synthetic new row (control)", parsed.activities.length === 1, `got ${parsed.activities.length}`);
  const data = await svc.getDashboardData();
  check("getDashboardData() STILL returns 491 with synthetic row present", data.activities.length === 491, `got ${data.activities.length}`);
  check("photos STILL 1628 with synthetic row present", totalPhotos(data) === 1628, `got ${totalPhotos(data)}`);
  check("no LIVE/unpolished activity with synthetic row present", !hasLiveActivity(data));
  check("hasLiveMasterUpdates() is false with synthetic row present", (await svc.hasLiveMasterUpdates(data.activities)) === false);
  const merged = await svc.mergeLiveMasterData(data);
  check("mergeLiveMasterData() returns input unchanged with synthetic row", merged === data);
  check("display path never fetches, even with synthetic row", fetchCalls === 0, `fetch called ${fetchCalls} time(s)`);
}

// --- Test 3: stubbed fetch returning the synthetic CSV is also ignored -------
{
  const sb = makeSandbox(async (url) => {
    if (String(url).includes("1KzDHDiARe")) return { ok: true, text: async () => synthCsv };
    throw new Error("unexpected fetch: " + url);
  });
  const svc = sb.window.pssSheetsService;
  const data = await svc.getDashboardData();
  check("getDashboardData() returns 491 even when fetch would give a new row", data.activities.length === 491, `got ${data.activities.length}`);
  check("hasLiveMasterUpdates() is false even when fetch would give a new row", (await svc.hasLiveMasterUpdates(data.activities)) === false);
}

console.log(failures === 0 ? "\nALL TESTS PASSED" : `\n${failures} TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
