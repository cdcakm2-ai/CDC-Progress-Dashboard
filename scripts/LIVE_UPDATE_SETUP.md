# Live updates — අලුත් form submission එකක් dashboard එකේ පේන්නේ කොහොමද

> ⚠️ POLISHED-ONLY (2026-12-08, userගේ ඉල්ලීම): අලුත් submission එකක්
> dashboard එකේ පේන්නේ GitHub sync එකෙන් AI-polish කරලා විතරයි.
> ~විනාඩි 1ක unpolished live preview එක ඉවත් කළා — `getDashboardData()`
> එක canonical AI-polished data එක විතරක් return කරනවා, 30-second
> watcher එක `data_version.json` විතරයි බලන්නේ. අලුත් programme එකක්
> පේන්නේ sync එකෙන් polish වෙලා විතරයි: schedule එකෙන් විනාඩි 5ක්
> ඇතුළත, නැත්නම් Apps Script instant trigger එක fire වුණොත් විනාඩි 2-3ක්
> ඇතුළත. Polish වෙන්නේ heading + විස්තරය, purpose/actions/results,
> PPTX subheading, PPTX news line සහ news script clause — ඔක්කොම.
>
> Updated: 2026-12-08. Total එතකොට: programmes 491, photos 1628.
> Dec 5න් පස්සේ Master Sheet එකට අලුත් row එකක් ඇවිල්ලා නැහැ, ඒ නිසා
> total එක තාම 491 — මේ fix එක අනාගත submissions වෙනුවෙන්.

## කලින් තිබුණු අවුල

1. **Dashboard එක Master Sheet එක කියෙව්වේ නැහැ.** `js/sheets-service.js` එකේ
   `fetchLiveSheetsData()` පරණ sheets දෙක විතරයි fetch කළේ, ඒකත්
   අන්තිමට `masterData` එකම return කළා — අලුත් row merge කළේ නැහැ.
   ඒ වගේම පරණ `parseCSV()` එකේ programme description එකක newline එකක්
   තිබුණොත් row එක කැඩිලා යනවා.
2. **GitHub sync එක විනාඩි 15කට වරක් විතරයි දිව්වේ.** `drive_sync.yml`
   එකේ `repository_dispatch` ("drive_updated") instant trigger එක තිබුණත්,
   ඒක වැඩ කළේ එකම එක පාරයි — 2026-12-05 12:58ට, 491 වෙන programme එක
   ආපු වෙලාවේ. ඊට පස්සේ submission එකක් නොතිබුණු නිසා trigger එක
   ආයෙත් fire වුණේ නැහැ. Submit Apps Script එකේ code එක repo එකේ නැති
   නිසාත්, Drive එකෙන් කියවන්න බැරි නිසාත්, ඒ trigger code එක ඇත්තටම
   තියෙනවද කියලා verify කරන්න බැරි වුණා — ඒ නිසා ඒ පැත්තට ready-made
   snippet එකක් පහළ දාලා තියෙනවා.
3. **30-second watcher එක `data_version.json` විතරයි බැලුවේ.** Sync එකක්
   ආවොත් විතරයි page එක refresh වුණේ.

## දැන් වෙන්නේ මෙහෙමයි (අලුත් submission එකක් ආවම) — POLISHED-ONLY

| පියවර | කොහොමද | වෙලාව |
|---|---|---|
| 1. Form submit → Master Sheet එකට row එක වැටෙනවා | Apps Script (`submit.html`) | එවෙලේම |
| 2. GitHub sync එක අලුත් row එක ගෙන AI-polish කරලා canonical `data.js` + `data_version.json` ලියනවා | `.github/workflows/drive_sync.yml` (5-min schedule, නැත්නම් Apps Script trigger එකෙන් එවෙලේම) | විනාඩි 5ක් ඇතුළත (trigger එකෙන් විනාඩි 2-3ක් ඇතුළත) |
| 3. Dashboard එක (open කරලා තියෙනවා නම්) `data_version.json` එකේ වෙනස දැකලා page එක refresh කරනවා | `js/app.js` watcher, 30s-ට වරක්, `data_version.json` විතරයි | sync එකට පස්සේ තත්පර 30ක් ඇතුළත |
| 4. අලුත් programme එක polish කරපු විදිහට KPI / latest month / division / gallery හැම තැනම පේනවා | canonical AI-polished data එක විතරයි | — |

ඉස්සර තිබුණු ~විනාඩි 1ක unpolished live preview එක (Master Sheet CSV එක
dashboard එකෙන්ම කියවලා merge කරන එක) 2026-12-08 ඉවත් කළා — user කිව්වා
"polish එකම පෙන්නන්න" කියලා. `mergeLiveMasterData()` දැන් base data එක
එහෙමම return කරනවා, `hasLiveMasterUpdates()` හැමවෙලේම false return
කරනවා, `getDashboardData()` live merge එක call කරන්නේම නැහැ.

## මොනවද වෙනස් කළේ

### 2026-12-08 — POLISHED-ONLY (අලුත්ම වෙනස)

- `js/sheets-service.js` (+ `dist/js/sheets-service.js` — එකම copy එක):
  `getDashboardData()` දැන් canonical AI-polished data එක විතරක් return
  කරනවා; `mergeLiveMasterData()` base data එක එහෙමම return කරනවා
  (fetch කරන්නේ නැහැ); `hasLiveMasterUpdates()` හැමවෙලේම false.
  `parseMasterSheetCsv()` වගේ helpers තියෙන්නේ test/reference වලට විතරයි —
  display එකට ඒවා call වෙන්නේ නැහැ.
- `js/app.js` (+ `dist/js/app.js`): 30-second watcher එකේ Master Sheet
  live check එක ඉවත් කළා; දැන් `data_version.json` විතරයි බලන්නේ.
- `index.html` / `dist/index.html`: cache-buster `20261208live1` →
  `20261208polished1`.
- `scripts/test_polished_only.mjs` (අලුත් test එක): ඇත්ත Master CSV එකෙන්
  සහ හදපු අලුත් row එකකින් `getDashboardData()` / `mergeLiveMasterData()` /
  `hasLiveMasterUpdates()` test කරනවා — අලුත් row එකක් තිබුණත් total එක
  491 එහෙමම තියෙන්න ඕන, synthetic row එක display එකට එන්න බැහැ.
- Sync එක විනාඩි 5කට වරක් (`drive_sync.yml` cron `*/5`) එහෙමම තියෙනවා;
  `js/data.js`, `dist/js/data.js`, `data_version.json` වෙනස් කරලා නැහැ.

### ඊට කලින් (2026-12-08 live merge — දැන් ඉවත් කරලා තියෙන්නේ)

- `js/sheets-service.js` (+ `dist/js/sheets-service.js` — එකම copy එක)
  - Master Responses sheet (`1KzDHDiARe…`, tab `Form responses 1`) live
    source එකක් විදිහට එකතු කළා.
  - `parseCSV()` හදලා තියෙනවා: quoted field එකක newline තිබුණත් හරියට
    parse වෙනවා.
  - `parseMasterSheetCsv()` / `mergeLiveMasterData()` /
    `hasLiveMasterUpdates()`: GitHub sync script එකේ logic එකම
    (GN match, DD/MM/YYYY date parse, `[category]` bracket එකෙන් sector
    එක, Drive photo ID extract) පාවිච්චි කරලා, canonical data එකේ
    නැති rows විතරක් activity විදිහට හදනවා. Dedup: GN|date|description
    fingerprint + එකම photo ID එකක් තිබුණොත් skip + GN+date එකේ text
    overlap ≥ 0.42 නම් skip — sync script එකේ rules ටිකමයි.
    Live fetch/parse fail වුණොත් base data එක විතරක් පෙන්නනවා.
  - තියෙන programme එකක date/title/total/photo කිසිවක් වෙනස් කරන්නේ නැහැ;
    live activity එකක හැම field එකක්ම sheet row එකෙන්ම එනවා.
- `js/app.js` (+ `dist/js/app.js`): 30-second watcher එක දැන්
  `data_version.json` එකට අමතරව Master Sheet එකත් බලනවා; අලුත් row
  එකක් තිබුණොත් toast එකක් පෙන්නලා page එක refresh කරනවා.
- `index.html` / `dist/index.html`: `sheets-service.js` සහ `app.js`
  වල cache-buster version එක `20261208live1` කළා.
- `.github/workflows/drive_sync.yml`: schedule එක `*/15` → `*/5`
  (GitHub Actions වලට පුළුවන් අඩුම interval එක).
- `scripts/test_live_master_merge.mjs`: ඇත්ත Master CSV එකෙන් test
  කරනවා — පරණ rows 5ම 0ක් එකතු වෙනවා (491/1628 එහෙමමයි), හදපු
  අලුත් row එකක් හරියටම 1ක් එකතු වෙනවා (492), fetch fail වුණොත්
  base data එක එනවා.
- `scripts/apps_script_github_dispatch.gs`: Apps Script එකට paste
  කරන trigger snippet එක (පහළ බලන්න).

## Test ප්‍රතිඵල (2026-12-08)

```
Real CSV: scannedRows=5 scannedSlots=5 skippedDuplicates=5 new=0
PASS  real Master CSV adds 0 new activities
PASS  total stays exactly 491 / photos stay exactly 1628
PASS  synthetic row adds exactly 1 activity (total 492, photos 1630)
PASS  synthetic GN/date/category/photos correct
PASS  hasLiveMasterUpdates() false (real) / true (synthetic)
PASS  duplicate of an existing row adds 0
PASS  fetch failure still returns 491 base activities
ALL TESTS PASSED
```

## තවම ඔයා කරන්න ඕන දෙයක් තියෙනවද? — ඔව්, එකයි (polish එක ඉක්මනින් එන්න නම් අනිවාර්යයෙන්ම වගේ)

Polished-only නිසා අලුත් programme එකක් පේන්නේ sync එකෙන් පස්සේ විතරයි.
Schedule එකෙන් ඒක විනාඩි 5ක් ඇතුළත වෙනවා. ඒක විනාඩි 2-3කට අඩු කරගන්න
නම් GitHub sync එක instant trigger වෙන්න ඕන — ඒකට Apps Script trigger එක
දැන් අනිවාර්යයෙන්ම වගේ ඕන. ඒකට:

1. `scripts/apps_script_github_dispatch.gs` file එක open කරන්න.
   File එකේ උඩම තියෙන steps ටික කියවන්න (Sinhala + English).
2. GitHub එකේ fine-grained PAT එකක් හදලා (repo:
   `CDC-Progress-Dashboard`, Contents: Read and write විතරක්),
   ඒක Apps Script එකේ **Script Properties** එකේ `GITHUB_PAT` කියලා
   දාන්න. **Token එක කවදාවත් code එකේ ලියන්න එපා.**
3. Snippet එක submit Apps Script project එකට paste කරලා, `doPost()`
   එකේ row එක append කරපු තැනට පස්සේ `triggerGithubSync();` කියලා
   එකතු කරන්න.
4. **Deploy → Manage deployments → New version → Deploy** කරන්න —
   නැත්නම් පැරණි Web App URL එකේ අලුත් code එක වැඩ කරන්නේ නැහැ.
5. Test submission එකක් කරලා GitHub → Actions → `drive_sync` එකේ
   `repository_dispatch` run එකක් එවෙලේම පටන් ගන්නවද බලන්න.
   ඒ වගේම dashboard එකේ total එක විනාඩි 2-3කින් විතර 492 වෙනවද බලන්න
   (polish වෙලා, live preview එකක් නැතුව).

මේ Apps Script පැත්ත **තවම හදලා නැහැ** — ඒකේ code එක repo එකේ
නැති නිසාත් Drive එකෙන් කියවන්න බැරි නිසාත්, ඒක කරන්න පුළුවන්
ඔයාට විතරයි. ඉහළ steps ටික කළාම ඒ පැත්තත් ඉවරයි.
