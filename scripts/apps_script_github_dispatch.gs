/**
 * GitHub instant-sync trigger for the CDC submit-form Apps Script.
 * CDC submit form එකේ Apps Script එකට paste කරන්න — repo එකේ තියෙන
 * code එක නෙවෙයි, Apps Script project එකේ code එක.
 *
 * මොකටද මේක?
 * --------
 * Dashboard එක දැන් Master Sheet එක කෙලින්ම බලලා අලුත් submission එකක්
 * විනාඩියකින් විතර පෙන්නනවා (js/sheets-service.js). ඒත් AI-polish කරපු
 * නිල data එක (js/data.js) ලියැවෙන්නේ GitHub sync එකෙන් විතරයි.
 * මේ snippet එකෙන් form එක submit වුණ ගමන් GitHub sync එක එවෙලේම
 * trigger වෙනවා — නැත්නම් sync එක විනාඩි 5ක schedule එක එනකන් බලන් ඉන්නවා.
 *
 * ⚠️ ආරක්ෂාව — TOKEN එක කවදාවත් මේ code එකේ ලියන්න එපා!
 * ------------------------------------------------------------------
 * 1. GitHub → Settings → Developer settings → Personal access tokens
 *    → Fine-grained tokens → "Generate new token":
 *    - Resource owner: cdcakm2-ai
 *    - Repository access: "Only select repositories" → CDC-Progress-Dashboard
 *    - Permissions → Repository permissions → Contents: Read and write
 *    (වෙන කිසිම permission එකක් ඕන නැහැ.)
 * 2. Apps Script එකේ: Project Settings (⚙️) → Script Properties → Add:
 *    - Property: GITHUB_PAT   Value: <ඔයාගේ token එක>  (කොපි කරලා මෙතන විතරක් දාන්න)
 *    - Property: GITHUB_REPO  Value: cdcakm2-ai/CDC-Progress-Dashboard
 * 3. මේ file එකේ පහළ තියෙන function ටික submit Apps Script එකට paste කරන්න.
 * 4. ඔයාගේ doPost() එකේ, Sheet එකට row එක append කරපු තැනට පස්සේ,
 *    මේ line එක එකතු කරන්න:
 *        triggerGithubSync();
 *    (doPost එකේ return එකට කලින් තියන්න. trigger එක fail වුණත්
 *    form submission එක fail වෙන්නේ නැහැ — ඒක try/catch ඇතුළේ තියෙනවා.)
 * 5. Deploy → Manage deployments → Edit → Version: "New version" → Deploy.
 *    අලුත් deployment එකක් නැතුව submit.html එකේ තියෙන පැරණි URL එකේ
 *    අලුත් code එක වැඩ කරන්නේ නැහැ — මේක අමතක කරන්න එපා!
 *
 * දැනට තියෙන තත්ත්වය (2026-12-08):
 * GitHub sync එකේ repository_dispatch ("drive_updated") එක වැඩ කළේ
 * එකම එක පාරයි — 2026-12-05 12:58ට, 491 වෙන programme එක ආපු වෙලාවේ.
 * ඊට පස්සේ අලුත් submission එකක් Sheet එකට ඇවිල්ලා නැති නිසා
 * trigger එක ආයෙත් fire වුණේ නැහැ. ඒ නිසා trigger code එක
 * කැඩිලාද නැත්නම් submission නැති නිසාද කියලා මේ වෙලාවේ කියන්න බැහැ.
 * මේ snippet එක දාලා test submission එකක් කරලා බැලුවොත් ඒක දැනගන්න පුළුවන්.
 * Trigger දෙපාරක් fire වුණත් ප්‍රශ්නයක් නැහැ — GitHub sync එකේ
 * concurrency group එක නිසා sync දෙකක් එකවර දුවන්නේ නැහැ.
 */

/** GitHub එකට "drive_updated" signal එකක් යවනවා — sync workflow එක එවෙලේම පටන් ගන්නවා. */
function triggerGithubSync() {
  try {
    var props = PropertiesService.getScriptProperties();
    var token = props.getProperty('GITHUB_PAT');
    var repo = props.getProperty('GITHUB_REPO') || 'cdcakm2-ai/CDC-Progress-Dashboard';
    if (!token) {
      Logger.log('triggerGithubSync: GITHUB_PAT Script Property එක හමු වුණේ නැහැ — GitHub sync trigger එක skip කරනවා. (Form submission එක සාර්ථකයි.)');
      return false;
    }
    var resp = UrlFetchApp.fetch(
      'https://api.github.com/repos/' + repo + '/dispatches',
      {
        method: 'post',
        contentType: 'application/json',
        headers: { 'Authorization': 'Bearer ' + token, 'Accept': 'application/vnd.github+json' },
        payload: JSON.stringify({ event_type: 'drive_updated' }),
        muteHttpExceptions: true
      }
    );
    var code = resp.getResponseCode();
    Logger.log('triggerGithubSync: GitHub dispatch HTTP ' + code + ' ' + resp.getContentText());
    return code >= 200 && code < 300;
  } catch (e) {
    // Trigger එක fail වුණත් submission එක fail කරන්නේ නැහැ —
    // GitHub sync එක විනාඩි 5ක schedule එකෙන් ආයෙත් දුවනවා.
    Logger.log('triggerGithubSync failed (submission එක සාර්ථකයි): ' + e);
    return false;
  }
}

/** Test කරන්න: Apps Script editor එකේ මේ function එක Run කරලා View → Logs බලන්න. */
function testGithubDispatch() {
  var ok = triggerGithubSync();
  Logger.log(ok ? 'OK — GitHub sync එක trigger වුණා. Actions tab එකේ drive_sync run එක පේනවද බලන්න.'
                : 'FAILED — GITHUB_PAT / repo settings බලන්න.');
}
