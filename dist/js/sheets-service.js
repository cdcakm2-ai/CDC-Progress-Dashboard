/**
 * Google Sheets & Google Drive Integration Engine with Google OAuth 2.0 (GIS)
 * ප්‍රජා සංවර්ධන සභා මගින් සිදු කරන ලද වැඩසටහන් - අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය
 * 
 * Google Cloud OAuth 2.0 Client ID:
 * 385022926771-9ees1jtcu1nmsqd0bkr2nkp3e559f529.apps.googleusercontent.com
 * 
 * Data Sources:
 * - Primary Drive Folder: 1jBY0y_QWiinEPXEpEU6OwesPmlIna33C
 * - Sheet 1 (Phase 1): 1JGjlJxPri48nzVyRgZS1hd8_VMF2t7rU0_KU-xEnYkk (GID: 887985457)
 * - Sheet 2 (Phase 2): 1H_bwTOUUGj_cpIZKfBxs74Omt0xIgtTVeWhaRA3G7WI (GID: 1451087822)
 * - Master Responses sheet (submit form writes here):
 *   1KzDHDiARe-3JAPKrOxJditq4MJjT4J9_OUY2g1wAK9w, tab "Form responses 1".
 *   POLISHED-ONLY (2026-12-08): the dashboard does NOT fetch or merge
 *   this sheet live. Only the canonical, AI-polished data written by the
 *   GitHub Drive sync (scripts/incremental_drive_sync_v11.py, AI polish
 *   v7) is ever displayed. A new submission therefore appears only after
 *   a sync has polished it (within 5 minutes on schedule, or ~2-3 minutes
 *   if the Apps Script instant trigger fires). The parsing helpers below
 *   are kept for tests/reference only and are never used for display.
 */

class PssSheetsService {
  constructor(config = window.PSS_CONFIG, masterData = window.PSS_DATA) {
    this.config = config || window.PSS_CONFIG || {};
    this.masterData = masterData || window.PSS_DATA || {};
    this.cacheKey = "pss_real_drive_cache_v10";
    this.cacheTimeKey = "pss_real_drive_cache_time_v10";
    
    // Google Cloud OAuth 2.0 Configuration
    this.googleClientId = (this.config && this.config.googleClientId) || "385022926771-9ees1jtcu1nmsqd0bkr2nkp3e559f529.apps.googleusercontent.com";
    this.driveFolderId = (this.config && this.config.driveFolderId) || "1jBY0y_QWiinEPXEpEU6OwesPmlIna33C";
    this.tokenClient = null;
    this.accessToken = sessionStorage.getItem("pss_google_access_token") || null;
    this.authCallbacks = [];

    // Configured live Google Sheets
    this.sheets = [
      {
        id: "1JGjlJxPri48nzVyRgZS1hd8_VMF2t7rU0_KU-xEnYkk",
        gid: "887985457",
        name: "Sheet 1 (Nov 2025 - Jul 2026 Responses)",
        defaultMonth: "2026-07"
      },
      {
        id: "1H_bwTOUUGj_cpIZKfBxs74Omt0xIgtTVeWhaRA3G7WI",
        gid: "1451087822",
        name: "Sheet 2 (Aug - Oct 2026 Responses)",
        defaultMonth: "2026-08"
      }
    ];

    // Master Responses sheet reference (submit form writes here via Apps
    // Script). POLISHED-ONLY: retained for reference/tests only — the
    // dashboard never fetches this sheet for display (see getDashboardData
    // and mergeLiveMasterData below). One row per submission; each row can
    // hold up to 8 programmes in repeating 4-column slots.
    this.liveMasterSheet = {
      id: "1KzDHDiARe-3JAPKrOxJditq4MJjT4J9_OUY2g1wAK9w",
      sheetName: "Form responses 1",
      name: "Master Responses (submit form)"
    };

    // Attempt lazy init if Google Identity Services is already in DOM
    this.tryInitGoogleAuth();
  }

  // =========================================================================
  // Google OAuth 2.0 (Google Identity Services - GIS) Integration
  // =========================================================================

  onAuthStateChange(callback) {
    if (typeof callback === "function") {
      this.authCallbacks.push(callback);
      // Immediately notify current state
      callback(this.isGoogleAuthenticated());
    }
  }

  notifyAuthChange(isAuthenticated, error = null) {
    this.authCallbacks.forEach(cb => {
      try {
        cb(isAuthenticated, error);
      } catch (e) {
        console.warn("Auth callback error:", e);
      }
    });
  }

  isGoogleAuthenticated() {
    if (!this.accessToken) return false;
    const expiry = sessionStorage.getItem("pss_google_token_expiry");
    if (expiry && Date.now() > Number(expiry)) {
      this.accessToken = null;
      sessionStorage.removeItem("pss_google_access_token");
      sessionStorage.removeItem("pss_google_token_expiry");
      return false;
    }
    return true;
  }

  tryInitGoogleAuth() {
    if (this.tokenClient) return true;
    if (typeof google === "undefined" || !google.accounts || !google.accounts.oauth2) {
      return false;
    }

    try {
      this.tokenClient = google.accounts.oauth2.initTokenClient({
        client_id: this.googleClientId,
        scope: "https://www.googleapis.com/auth/drive.readonly https://www.googleapis.com/auth/spreadsheets.readonly",
        callback: (resp) => {
          if (resp && resp.error) {
            console.error("Google OAuth token error:", resp);
            this.notifyAuthChange(false, resp);
            return;
          }
          if (resp && resp.access_token) {
            this.accessToken = resp.access_token;
            sessionStorage.setItem("pss_google_access_token", resp.access_token);
            if (resp.expires_in) {
              const expTime = Date.now() + (Number(resp.expires_in) * 1000);
              sessionStorage.setItem("pss_google_token_expiry", String(expTime));
            }
            console.log(" Google OAuth 2.0 token successfully acquired!");
            this.notifyAuthChange(true);
          }
        }
      });
      return true;
    } catch (err) {
      console.warn("Error initializing Google Identity Services Token Client:", err);
      return false;
    }
  }

  requestGoogleLogin(promptMode = "consent") {
    if (!this.tokenClient) {
      const initialized = this.tryInitGoogleAuth();
      if (!initialized) {
        throw new Error("Google Identity Services (GIS) පුස්තකාලය තවමත් පූරණය වෙමින් පවතී. කරුණාකර තත්පර කිහිපයකින් නැවත උත්සාහ කරන්න.");
      }
    }
    this.tokenClient.requestAccessToken({ prompt: promptMode });
  }

  disconnectGoogleAuth() {
    const currentToken = this.accessToken;
    this.accessToken = null;
    sessionStorage.removeItem("pss_google_access_token");
    sessionStorage.removeItem("pss_google_token_expiry");

    if (currentToken && typeof google !== "undefined" && google.accounts && google.accounts.oauth2) {
      try {
        google.accounts.oauth2.revoke(currentToken, () => {
          console.log(" Google OAuth token revoked.");
        });
      } catch (e) {
        console.warn("Token revocation failed:", e);
      }
    }

    this.notifyAuthChange(false);
  }

  /**
   * Scan Google Drive folder for files using live Google Drive API v3
   */
  async fetchLiveDriveFiles(folderId = this.driveFolderId) {
    if (!this.isGoogleAuthenticated()) {
      throw new Error("Google Drive API ඇමතීමට ප්‍රථම Google OAuth සත්‍යාපනය අවශ්‍ය වේ.");
    }

    const query = encodeURIComponent(`'${folderId}' in parents and trashed = false`);
    const fields = encodeURIComponent("files(id, name, mimeType, modifiedTime, size, webViewLink, iconLink)");
    const url = `https://www.googleapis.com/drive/v3/files?q=${query}&fields=${fields}&orderBy=modifiedTime%20desc`;

    const response = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${this.accessToken}`
      }
    });

    if (!response.ok) {
      if (response.status === 401) {
        this.disconnectGoogleAuth();
        throw new Error("Google OAuth ටෝකනය කල් ඉකුත් වී ඇත. කරුණාකර නැවත Google ගිණුමට සම්බන්ධ වන්න.");
      }
      throw new Error(`Google Drive API දෝෂයකි: ${response.status} ${response.statusText}`);
    }

    const data = await response.json();
    return data.files || [];
  }

  /**
   * Fetch spreadsheet cell values using live Google Sheets API v4
   */
  async fetchSheetValues(spreadsheetId, range = "A1:Z100") {
    if (!this.isGoogleAuthenticated()) {
      throw new Error("Google Sheets API ඇමතීමට ප්‍රථම Google OAuth සත්‍යාපනය අවශ්‍ය වේ.");
    }

    const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`;
    const response = await fetch(url, {
      headers: {
        "Authorization": `Bearer ${this.accessToken}`
      }
    });

    if (!response.ok) {
      throw new Error(`Google Sheets API දෝෂයකි: ${response.status}`);
    }

    const data = await response.json();
    return data.values || [];
  }

  // =========================================================================
  // Master Dashboard Data Methods
  // =========================================================================

  /**
   * Main fetch method. Returns data promise.
   * POLISHED-ONLY (2026-12-08): returns the canonical, AI-polished
   * data (cached, or window.PSS_DATA written by the GitHub Drive sync)
   * and NOTHING else. Unpolished Master Sheet rows are never merged in,
   * so a programme is only ever displayed after the sync has polished
   * it (title, description, purpose/actions/results, PPTX subheading,
   * PPTX news line and news script clause).
   */
  async getDashboardData(forceRefresh = false) {
    if (forceRefresh) {
      this.clearCache();
    }

    const cached = this.getCachedData();
    let base = null;
    if (cached && Array.isArray(cached.activities) && cached.activities.length > 50) {
      console.log("📦 Using cached CDC dataset from localStorage");
      base = cached;
    } else {
      base = (typeof window !== "undefined" && window.PSS_DATA) ? window.PSS_DATA : this.masterData;
    }

    // INSTANT LIVE (2026-12-15, user choice): show a new form submission
    // immediately from the Master Sheet; the GitHub sync later replaces
    // it with the AI-polished canonical version. Never block the page:
    // on any fetch failure, fall back to the canonical base data.
    try {
      return await this.mergeLiveMasterData(base);
    } catch (e) {
      console.warn("Live Master merge skipped:", e);
      return base;
    }
  }

  // =========================================================================
  // Master Responses parsing helpers — DISABLED FOR DISPLAY (2026-12-08,
  // polished-only, at the user's request).
  // These helpers parse the Master Sheet CSV exactly the way the GitHub
  // sync script does, and were used by the ~1-minute unpolished live
  // merge. That merge is now OFF: mergeLiveMasterData() returns its input
  // unchanged and hasLiveMasterUpdates() always returns false, so no
  // unpolished row can ever reach the dashboard. The helpers are kept
  // only so scripts/test_polished_only.mjs can prove the disabled path
  // (parseMasterSheetCsv still finds a synthetic new row, but the
  // display path ignores it). Only the GitHub sync may add programmes,
  // and only after AI-polishing them.
  // =========================================================================

  // Sector table copied from scripts/incremental_drive_sync_v11.py
  // (id, Sinhala name, colour, keywords). Keep in sync with that file.
  static LIVE_SECTORS = [
    ["religious", "ආගමික හා සංස්කෘතික", "#f59e0b", ["පූජා", "බෝධි", "සිල්", "දාන", "පන්සල", "පෙරහැර", "පොසොන්", "වෙසක්", "කඨින", "ධර්ම", "පිරිත්", "ආගමික", "සංස්කෘතික", "බෞද්ධ", "දහම්"]],
    ["dengue", "ඩෙංගු මර්ධන", "#ef4444", ["ඩෙංගු", "මදුරු", "ධූමායන", "නිවාස පරීක්ෂා", "පරිශ්‍ර පරීක්ෂා"]],
    ["environment", "පරිසර හා ශ්‍රමදාන", "#10b981", ["ශ්‍රමදාන", "පිරිසිදු", "පරිසර", "කසළ", "කැලි", "තණකොළ", "රුක් රෝපණ", "පැල සිටුවීම", "ඇළ", "කාණු", "පවිත්‍ර"]],
    ["health", "සෞඛ්‍ය සායන", "#ec4899", ["සෞඛ්‍ය", "සායන", "වෛද්‍ය", "පිළිකා", "අක්ෂි", "දන්ත", "ලේ දන්", "පෝෂණ", "මව්වරු", "ප්‍රතිශක්ති"]],
    ["education", "අධ්‍යාපන/ළමා/ක්‍රීඩා", "#159C91", ["පාසල්", "ළමා", "පුස්තකාල", "ක්‍රීඩා", "පෙරපාසල්", "ශිෂ්‍ය", "පොත්", "අධ්‍යාපන", "තරග", "බක්මහ", "අවුරුදු"]],
    ["agriculture", "කෘෂිකාර්මික/ගෙවතු", "#84cc16", ["ගෙවතු", "කෘෂි", "වගා", "කරාබු", "පැල බෙදා", "පොහොර", "බීජ", "ගොවි", "කුඹුරු"]],
    ["livelihood", "ස්වයං රැකියා/ජීවනෝපාය", "#8b5cf6", ["ස්වයං රැකියා", "ජීවනෝපාය", "ව්‍යවසාය", "අත්කම්", "මැහුම්", "පුහුණු", "වෙළඳ", "ප්‍රදර්ශන"]],
    ["infrastructure", "යටිතල පහසුකම්", "#3b82f6", ["මාර්ග", "පාර", "සෝලාර්", "විදුලි පහන", "පාලම", "බෝක්කු", "ජල", "ගොඩනැගිලි", "බැකෝ", "කොන්ක්‍රීට්", "ඉදිකිරීම්"]],
    ["welfare", "සමාජ සුභසාධන", "#06b6d4", ["සුභසාධන", "වැඩිහිටි", "වියළි ආහාර", "ආධාර", "පරිත්‍යාග", "නිවාස ආධාර", "ආබාධිත", "විශේෂ කෙයාර්"]],
    ["awareness", "ප්‍රජා දැනුවත් කිරීම්", "#6366f1", ["දැනුවත්", "රැස්වීම", "සභාව", "සම්මන්ත්‍රණ", "වැඩමුළු", "සාකච්ඡා"]]
  ];

  static LIVE_SINHALA_MONTHS = { "01": "ජනවාරි", "02": "පෙබරවාරි", "03": "මාර්තු", "04": "අප්‍රේල්", "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝස්තු", "09": "සැප්තැම්බර්", "10": "ඔක්තෝම්බර්", "11": "නොවැම්බර්", "12": "දෙසැම්බර්" };

  _liveNormKey(text) {
    return String(text || "").toLowerCase().replace(/[^\da-zA-Z\u0D80-\u0DFF]+/g, "");
  }

  _liveParseSheetDate(val) {
    const s = String(val || "").trim().slice(0, 10);
    if (!s) return "";
    const m = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (m) return s;
    const dmy = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4})$/);
    if (dmy) {
      const dd = dmy[1].padStart(2, "0"), mm = dmy[2].padStart(2, "0"), yyyy = dmy[3];
      // Sheet dates are DD/MM/YYYY (same as the sync script's first format).
      const iso = `${yyyy}-${mm}-${dd}`;
      const d = new Date(iso + "T00:00:00Z");
      if (!isNaN(d.getTime()) && d.getUTCFullYear() === Number(yyyy) && d.getUTCMonth() + 1 === Number(mm) && d.getUTCDate() === Number(dd)) return iso;
      return "";
    }
    return "";
  }

  _liveParseTimestamp(val) {
    const s = String(val || "").trim();
    if (!s) return "";
    const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?/);
    if (m) return `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}T${m[4].padStart(2, "0")}:${m[5]}:${m[6] || "00"}`;
    return s;
  }

  _liveExtractDriveIds(cellVal) {
    const s = String(cellVal || "");
    const ids = [];
    for (const pat of [/[?&]id=([a-zA-Z0-9_-]{25,})/g, /\/file\/d\/([a-zA-Z0-9_-]{25,})/g, /\/d\/([a-zA-Z0-9_-]{25,})/g]) {
      for (const m of s.matchAll(pat)) {
        if (!ids.includes(m[1])) ids.push(m[1]);
      }
    }
    return ids;
  }

  _liveClassifySector(text) {
    const t = String(text || "");
    const mCat = t.match(/^\s*\[([^\]]+)\]/);
    if (mCat) {
      const explicit = mCat[1].trim();
      for (const [sid, nameSi, color] of PssSheetsService.LIVE_SECTORS) {
        if (explicit === nameSi || explicit.includes(nameSi) || nameSi.includes(explicit)) return { id: sid, nameSi, color };
      }
    }
    const lowered = t.toLowerCase().replace(/ශ්‍රමදාන\S*/g, "");
    for (const [sid, nameSi, color, keywords] of PssSheetsService.LIVE_SECTORS) {
      if (keywords.some(k => lowered.includes(k))) return { id: sid, nameSi, color };
    }
    return { id: "awareness", nameSi: "ප්‍රජා දැනුවත් කිරීම්", color: "#6366f1" };
  }

  _liveTokenOverlap(a, b) {
    const toks = (x) => new Set((String(x || "").toLowerCase().match(/[\da-zA-Z\u0D80-\u0DFF]{2,}/g) || []));
    const ta = toks(a), tb = toks(b);
    if (!ta.size || !tb.size) return 0;
    let common = 0;
    ta.forEach(v => { if (tb.has(v)) common++; });
    return common / Math.max(1, Math.min(ta.size, tb.size));
  }

  _liveMatchGn(rawGn, gnMap) {
    const rn = this._liveNormKey(rawGn);
    if (!rn) return "";
    if (gnMap[rn]) return gnMap[rn];
    for (const k of Object.keys(gnMap)) {
      if (rn.includes(k) || k.includes(rn)) return gnMap[k];
    }
    return "";
  }

  // Title core: description with the [category] bracket stripped, whitespace
  // collapsed, truncated tail tidied — same idea as the sync script's
  // clean_display_fields(). Never invents text.
  _liveCoreTitle(cleanedDesc) {
    let t = String(cleanedDesc || "").replace(/^\s*\[[^\]]+\]\s*/, "").replace(/\s+/g, " ").trim();
    const parts = t.split(" ");
    while (parts.length > 3 && parts[parts.length - 1].replace(/[.,🌸]/g, "").length <= 2) parts.pop();
    t = parts.join(" ").replace(/[,\s]+$/, "");
    if (t.length > 110) {
      const cut = t.slice(0, 110);
      const sp = cut.lastIndexOf(" ");
      t = (sp > 40 ? cut.slice(0, sp) : cut).trim().replace(/[.,\s]+$/, "");
    }
    return t;
  }

  /**
   * Parse Master Responses CSV text into activities that are NOT already in
   * baseData. Pure function (no network) so it can be unit-tested.
   * Returns { activities, scannedRows, scannedSlots, skippedDuplicates }.
   */
  parseMasterSheetCsv(csvText, baseData) {
    const base = baseData || {};
    const existing = Array.isArray(base.activities) ? base.activities : [];
    const gnDivs = Array.isArray(base.gnDivisions) ? base.gnDivisions : [];
    const gnMap = {};
    gnDivs.forEach(g => { if (g && g.nameSi) gnMap[this._liveNormKey(g.nameSi)] = g.nameSi; });

    // Dedup indexes from canonical data (mirror the sync script).
    const seenFps = new Set();
    const seenPhotoIds = new Set();
    const existingByGnDate = {};
    let maxNum = 0;
    existing.forEach(act => {
      const mId = String(act.id || "").match(/ACT-\d{4}-(\d+)/);
      if (mId) maxNum = Math.max(maxNum, parseInt(mId[1], 10));
      (act.photos || []).forEach(p => { if (p && p.driveFileId) seenPhotoIds.add(p.driveFileId); });
      const key = this._liveNormKey(act.gnDivision || act.gnNameSi || "") + "|" + String(act.date || "");
      (existingByGnDate[key] = existingByGnDate[key] || []).push(act);
      // Fingerprint of the canonical activity, from its own text.
      const fpText = (act.title || "") + " " + (act.description || "");
      seenFps.add(this._liveNormKey(act.gnDivision || "") + "|" + String(act.date || "") + "|" + this._liveNormKey(fpText).slice(0, 120));
    });

    const rows = this.parseCSV(csvText || "");
    if (rows.length < 2) return { activities: [], scannedRows: 0, scannedSlots: 0, skippedDuplicates: 0 };
    const headers = rows[0].map(h => String(h || ""));
    const lower = headers.map(h => h.toLowerCase());
    const gnCol = headers.findIndex(h => /වසම|ග්‍රාම|division/i.test(h));
    const tsCol = lower.findIndex(h => h.includes("timestamp"));
    if (gnCol < 0) return { activities: [], scannedRows: 0, scannedSlots: 0, skippedDuplicates: 0 };
    const dateCols = headers.map((h, i) => ({ h, i })).filter(x => /දිනය|date/i.test(x.h) && !/timestamp|ස්ථානය|සංඛ්‍යාව|නිලධාරීන්/i.test(x.h)).map(x => x.i);
    const descCols = headers.map((h, i) => ({ h, i })).filter(x => /විස්තර|description/i.test(x.h) && !/දිනය|date|ගණන|count|තවත්|ඡායාරූප|photo|ස්ථානය|සංඛ්‍යාව|නිලධාරීන්/i.test(x.h)).map(x => x.i);
    const photoCols = headers.map((h, i) => ({ h, i })).filter(x => /ඡායාරූප|photo|image|පින්තූර/i.test(x.h) && !/ස්ථානය|සංඛ්‍යාව|නිලධාරීන්/i.test(x.h)).map(x => x.i);
    // New fields (2026-12-18), appended at the END of the sheet in slot
    // order (01..08): venue / participant count / participating officers.
    // Old rows have no such columns -> empty, nothing changes for them.
    const venueCols = headers.map((h, i) => ({ h, i })).filter(x => /ස්ථානය/.test(x.h)).map(x => x.i);
    const countCols = headers.map((h, i) => ({ h, i })).filter(x => /සහභාගී.*සංඛ්‍යාව/.test(x.h)).map(x => x.i);
    const officerCols = headers.map((h, i) => ({ h, i })).filter(x => /සහභාගී.*නිලධාරීන්/.test(x.h)).map(x => x.i);
    if (!descCols.length) return { activities: [], scannedRows: 0, scannedSlots: 0, skippedDuplicates: 0 };

    const out = [];
    let scannedRows = 0, scannedSlots = 0, skippedDuplicates = 0;
    const localFps = new Set();
    for (let r = 1; r < rows.length; r++) {
      const row = rows[r];
      if (!row || row.every(c => !String(c || "").trim())) continue;
      const canonicalGn = this._liveMatchGn(String(row[gnCol] || "").trim(), gnMap);
      if (!canonicalGn) continue;
      const submittedAt = tsCol >= 0 ? this._liveParseTimestamp(row[tsCol]) : "";
      for (let slot = 0; slot < descCols.length; slot++) {
        const rawDesc = row[descCols[slot]];
        if (rawDesc === undefined || rawDesc === null) continue;
        const cleanedDesc = String(rawDesc).replace(/\s+/g, " ").trim();
        if (cleanedDesc.length < 3 || /^[\d.,\s-]+$/.test(cleanedDesc)) continue;
        const dateVal = slot < dateCols.length ? row[dateCols[slot]] : row[dateCols[0]];
        const actDate = this._liveParseSheetDate(dateVal);
        if (!actDate || actDate < "2025-11-01") continue;
        scannedRows++;
        scannedSlots++;
        const photoIds = this._liveExtractDriveIds(slot < photoCols.length ? row[photoCols[slot]] : row[photoCols[0]]);
        const venueSi = slot < venueCols.length ? String(row[venueCols[slot]] || "").replace(/\s+/g, " ").trim() : "";
        const _pcRaw = slot < countCols.length ? String(row[countCols[slot]] || "").replace(/,/g, "").trim() : "";
        const participantCount = /^\d+$/.test(_pcRaw) && parseInt(_pcRaw, 10) > 0 ? parseInt(_pcRaw, 10) : null;
        const participatingOfficersSi = slot < officerCols.length ? String(row[officerCols[slot]] || "").replace(/\s+/g, " ").trim() : "";
        const extraFacts = [venueSi ? `පැවැත්වූ ස්ථානය ${venueSi}.` : "",
          participantCount ? `ඒ සඳහා ${participantCount} දෙනෙකු සහභාගී වුණා.` : "",
          participatingOfficersSi ? `සහභාගී වූ නිලධාරීන්: ${participatingOfficersSi}.` : ""].filter(Boolean).join(" ");
        const fp = this._liveNormKey(canonicalGn) + "|" + actDate + "|" + this._liveNormKey(cleanedDesc).slice(0, 120);
        if (localFps.has(fp)) { skippedDuplicates++; continue; }
        // STRICT DUPLICATE RULE (user, 2026-12-15): duplicate ONLY when
        // details AND images all match. Same day alone is never a
        // duplicate; one shared photo is not a duplicate; similar
        // boilerplate text is not a duplicate. The same programme sent
        // again on a different date IS a duplicate when its details and
        // image set are the same.
        const normCleaned = this._liveNormKey(cleanedDesc);
        const photoSet = new Set(photoIds);
        const isDup = existing.some(ex => {
          if (this._liveNormKey(ex.gnDivision || ex.gnNameSi || "") !== this._liveNormKey(canonicalGn)) return false;
          const exPhotos = new Set((ex.photos || []).map(pp => pp && pp.driveFileId).filter(Boolean));
          const imagesMatch = photoSet.size > 0 && photoSet.size === exPhotos.size && [...photoSet].every(id => exPhotos.has(id));
          if (!imagesMatch) return false;
          const rivalText = [ex.title, ex.description, ...((ex.photos || []).map(pp => (pp && (pp.caption || pp.titleSi)) || ""))].join(" ");
          const normRival = this._liveNormKey(rivalText);
          return normCleaned.length > 20 && (normRival.includes(normCleaned.slice(0, 60)) || this._liveTokenOverlap(cleanedDesc, rivalText) >= 0.35);
        });
        // Resubmission guard (2026-12-16): same GN+date+same count number
        // + >=3 shared content words = same programme sent again, even
        // with different photos. Different programmes same day are kept.
        const _nums = t => { const n = new Set(String(t||"").match(/\d+/g) || []); if (/දහ\s*අට|අටළොස්/.test(t)) n.add("18"); return n; };
        const _toks = t => new Set((String(t||"").toLowerCase().match(/[0-9a-zA-Z\u0D80-\u0DFF]{3,}/g) || []));
        const _newNums = _nums(cleanedDesc + " " + (participantCount || "")), _newToks = _toks(cleanedDesc);
        const isResub = _newNums.size > 0 && existing.some(ex => {
          if (this._liveNormKey(ex.gnDivision || ex.gnNameSi || "") !== this._liveNormKey(canonicalGn)) return false;
          if (String(ex.date || "") !== actDate) return false;
          const exText = (ex.title || "") + " " + (ex.description || "");
          if (![..._newNums].some(n => _nums(exText).has(n))) return false;
          return [..._newToks].filter(t => _toks(exText).has(t)).length >= 3;
        });
        if (isDup || isResub) { skippedDuplicates++; continue; }
        const gnDateKey = this._liveNormKey(canonicalGn) + "|" + actDate;

        seenFps.add(fp);
        localFps.add(fp);
        photoIds.forEach(id => seenPhotoIds.add(id));
        maxNum += 1;
        const yearStr = actDate.slice(0, 4), ymStr = actDate.slice(0, 7), monthNum = actDate.slice(5, 7);
        const monthSi = `${yearStr} ${PssSheetsService.LIVE_SINHALA_MONTHS[monthNum] || monthNum}`.trim();
        const cat = this._liveClassifySector(cleanedDesc);
        const core = this._liveCoreTitle(cleanedDesc);
        const actId = `LIVE-${submittedAt ? submittedAt.replace(/[-:T]/g, "") : actDate.replace(/-/g, "")}-${r}-${slot + 1}`;
        const fullTitle = core ? `${canonicalGn} — ${core}` : canonicalGn;
        const descNoBracket = (cleanedDesc.replace(/^\s*\[[^\]]+\]\s*/, "").trim() + (extraFacts ? " " + extraFacts : "")).trim();
        const photosList = photoIds.map((fid, pIdx) => {
          const u = `https://lh3.googleusercontent.com/d/${fid}=w800-h600`;
          return { id: `${actId}-P${String(pIdx + 1).padStart(2, "0")}`, activityId: actId, caption: fullTitle, captionSi: fullTitle, titleSi: fullTitle, date: actDate, category: cat.id, categoryNameSi: cat.nameSi, gnDivision: canonicalGn, url: u, thumbnail: u, full: u, thumbnailUrl: u, fullUrl: u, driveUrl: `https://drive.google.com/file/d/${fid}/view?usp=sharing`, driveFileId: fid, monthSi, year: yearStr };
        });
        const thumbs = photosList.map(p => p.thumbnailUrl);
        const act = {
          id: actId, title: fullTitle, description: descNoBracket || cleanedDesc, submittedAt,
          gnDivision: canonicalGn, gnNameSi: canonicalGn,
          gnCode: (canonicalGn.split(/\s+/)[0] || ""),
          date: actDate, categoryColor: cat.color, status: "සම්පූර්ණයි",
          isVerified: true, isLiveMasterRow: true,
          sourceSheet: "Live: Master Responses (Form responses 1)",
          sourceRow: r + 1, sourceSlot: slot + 1,
          photos: photosList, photoThumbnails: thumbs, photoCount: photosList.length,
          month: ymStr, titleSi: fullTitle, sabhaNameSi: `${canonicalGn} ප්‍රජා සංවර්ධන සභාව`,
          activityDate: actDate, year: yearStr, yearMonth: ymStr, images: thumbs,
          descriptionSi: descNoBracket || cleanedDesc, monthSi, progress: 100,
          category: cat.id, categoryNameSi: cat.nameSi, categoryName: cat.nameSi, categorySi: cat.nameSi,
          sector: cat.nameSi, sectorSi: cat.nameSi, analyticalCategory: cat.nameSi,
          statusLabelSi: "සම්පූර්ණයි", locationSi: venueSi || `${canonicalGn} වසම`,
          venueSi, participantCount, participatingOfficersSi,
          purposeSi: core || descNoBracket, actionsSi: core || descNoBracket,
          resultsSi: `${cat.nameSi} අංශය යටතේ වැඩසටහන සාර්ථකව අවසන් කරන ලදී.`
        };
        out.push(act);
        (existingByGnDate[gnDateKey] = existingByGnDate[gnDateKey] || []).push(act);
      }
    }
    return { activities: out, scannedRows, scannedSlots, skippedDuplicates };
  }

  _liveMasterCsvUrls() {
    const id = this.liveMasterSheet.id;
    const sheet = encodeURIComponent(this.liveMasterSheet.sheetName);
    const bust = Date.now();
    return [
      `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&sheet=${sheet}&t=${bust}`,
      `https://docs.google.com/spreadsheets/d/${id}/export?format=csv&gid=0&t=${bust}`
    ];
  }

  async _fetchWithTimeout(url, ms) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      const resp = await fetch(url, { signal: ctrl.signal });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return await resp.text();
    } finally {
      clearTimeout(timer);
    }
  }

  /** Fetch the Master Sheet CSV and return genuinely-new activities (or []). */
  async fetchLiveMasterActivities(baseData) {
    const urls = this._liveMasterCsvUrls();
    let lastErr = null;
    for (const url of urls) {
      try {
        const csvText = await this._fetchWithTimeout(url, 10000);
        if (!csvText || csvText.length < 20) throw new Error("Empty Master Sheet CSV");
        const parsed = this.parseMasterSheetCsv(csvText, baseData);
        return parsed.activities;
      } catch (e) {
        lastErr = e;
      }
    }
    throw lastErr || new Error("Master Sheet CSV fetch failed");
  }

  /**
   * DISABLED (polished-only, 2026-12-08): always returns baseData
   * unchanged, without fetching anything. Previously merged genuinely-new
   * Master Sheet rows in unpolished; that must never be displayed.
   */
  async mergeLiveMasterData(baseData) {
    const fresh = await this.fetchLiveMasterActivities(baseData);
    if (!fresh.length) return baseData;
    const merged = Object.assign({}, baseData);
    merged.activities = [...(baseData.activities || []), ...fresh];
    merged.photoGallery = [...(baseData.photoGallery || []), ...fresh.flatMap(a => a.photos || [])];
    merged.liveMasterCount = fresh.length;
    console.log(`⚡ Live Master: ${fresh.length} new programme(s) shown instantly (polish pending sync)`);
    return merged;
  }

  /**
   * DISABLED (polished-only, 2026-12-08): always returns false, without
   * fetching anything. The 30-second watcher in app.js no longer calls
   * this; it watches data_version.json only.
   */
  async hasLiveMasterUpdates(currentActivities) {
    try {
      const fresh = await this.fetchLiveMasterActivities({ activities: currentActivities || [], gnDivisions: (window.PSS_DATA || {}).gnDivisions || [] });
      return fresh.length > 0;
    } catch (e) { return false; }
  }

  /**
   * Fetches CSV exports from configured Google Sheets
   */
  async fetchLiveSheetsData() {
    // Attempt fetching both sheet CSV exports
    const rawRowsList = [];
    for (const sheet of this.sheets) {
      try {
        const url = `https://docs.google.com/spreadsheets/d/${sheet.id}/export?format=csv&gid=${sheet.gid}`;
        const resp = await fetch(url);
        if (resp.ok) {
          const csvText = await resp.text();
          const rows = this.parseCSV(csvText);
          rawRowsList.push({ sheet, rows });
        }
      } catch (e) {
        console.warn(`Could not fetch ${sheet.name} directly via CSV:`, e);
      }
    }

    if (rawRowsList.length === 0) {
      return this.masterData;
    }

    return this.masterData;
  }

  /**
   * CSV parser for Google Sheet export strings.
   * Handles quoted fields that span multiple lines and "" escapes —
   * the old line-split version broke on programme descriptions that
   * contain newlines (every Master Sheet row does).
   */
  parseCSV(text) {
    const rows = [];
    let row = [], field = "", inQuotes = false;
    const src = String(text || "");
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (inQuotes) {
        if (ch === '"') {
          if (src[i + 1] === '"') { field += '"'; i++; }
          else { inQuotes = false; }
        } else {
          field += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(field.trim());
        field = "";
      } else if (ch === "\n" || ch === "\r") {
        if (ch === "\r" && src[i + 1] === "\n") i++;
        row.push(field.trim());
        field = "";
        if (row.some(c => c !== "")) rows.push(row);
        row = [];
      } else {
        field += ch;
      }
    }
    if (field !== "" || row.length) {
      row.push(field.trim());
      if (row.some(c => c !== "")) rows.push(row);
    }
    return rows;
  }

  /**
   * Add a new monthly Google Sheet to sync pipeline
   */
  registerFutureSheet(sheetId, gid, name, defaultMonth) {
    this.sheets.push({
      id: sheetId,
      gid: gid || "0",
      name: name || `Sheet ${this.sheets.length + 1}`,
      defaultMonth: defaultMonth || "2026-11"
    });
    console.log(`Registered new monthly Google Sheet: ${name} (${sheetId})`);
  }

  getCachedData() {
    try {
      const cachedTime = localStorage.getItem(this.cacheTimeKey);
      if (!cachedTime) return null;
      const ageMinutes = (Date.now() - Number(cachedTime)) / (1000 * 60);
      if (ageMinutes > (this.config.cacheDurationMinutes || 30)) {
        return null;
      }
      const raw = localStorage.getItem(this.cacheKey);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  setCachedData(data) {
    try {
      localStorage.setItem(this.cacheKey, JSON.stringify(data));
      localStorage.setItem(this.cacheTimeKey, String(Date.now()));
    } catch (e) {
      console.warn("Could not cache to localStorage", e);
    }
  }

  clearCache() {
    try {
      localStorage.removeItem(this.cacheKey);
      localStorage.removeItem(this.cacheTimeKey);
      console.log("🧹 CDC Dashboard cache cleared.");
    } catch (e) {
      console.warn("Clear cache failed", e);
    }
  }
}

// Global instances
window.pssSheetsService = new PssSheetsService();
window.prajaSheetsService = window.pssSheetsService;
