/**
 * CDC Akmeemana — Editable PowerPoint (.PPTX) & Word (.DOC) Export Engine v5
 * - Floating 3D Glass Live Progress Modal with %, Slide Counter & Estimated Time Remaining (ETA)
 * - Canvas-rendered soft gradient, glass-sheen, drop-shadow & botanical leaf watermark layer (100% Mobile PowerPoint safe)
 * - Official Sri Lanka State Emblem + Vector Clip-Art + Smart Zero-Placeholder Photo Collage
 * - All text, headers, panels, and photos remain 100% individually editable native PowerPoint elements
 */
class PssExportEngine {
  constructor() {
    this.themes = {
      emerald: { key: "emerald", nameSi: "මරකත කොළ හා රන්", primary: "0B5D2E", primaryDark: "063B1D", accent: "8B0E24", gold: "D4AF37", goldLight: "F5D67A", bg: "FDFBF4", bgTint: "#E8F6EE", bgGlow: "#FBF3D5", cardBg: "FFFFFF", cardTint: "F4FBF6", text: "111827", muted: "374151", valColors: ["0B5D2E", "8B0E24", "0F3D7A", "92400E"] },
      sapphire: { key: "sapphire", nameSi: "රාජකීය නිල් හා රන්", primary: "0F3D7A", primaryDark: "09244A", accent: "8B1E3F", gold: "D4AF37", goldLight: "FDE68A", bg: "F8FAFC", bgTint: "#E6F0FC", bgGlow: "#FEF3C7", cardBg: "FFFFFF", cardTint: "EFF6FF", text: "0F172A", muted: "334155", valColors: ["0F3D7A", "8B1E3F", "0B5D2E", "92400E"] },
      burgundy: { key: "burgundy", nameSi: "බර්ගන්ඩි හා රන්", primary: "7A102B", primaryDark: "4C081A", accent: "0B5D2E", gold: "D4AF37", goldLight: "F5D67A", bg: "FDFBF7", bgTint: "#FCEBEF", bgGlow: "#FEF3C7", cardBg: "FFFFFF", cardTint: "FFF1F2", text: "1F1216", muted: "4B3038", valColors: ["7A102B", "0B5D2E", "0F3D7A", "92400E"] },
      teal: { key: "teal", nameSi: "ටීල් හා රන්", primary: "0F5E59", primaryDark: "083B38", accent: "92400E", gold: "D4AF37", goldLight: "FDE68A", bg: "F7FCFB", bgTint: "#E6F7F5", bgGlow: "#FEF3C7", cardBg: "FFFFFF", cardTint: "F0FDFA", text: "0F172A", muted: "334155", valColors: ["0F5E59", "92400E", "0F3D7A", "7A102B"] },
      forest: { key: "forest", nameSi: "වන හරිත හා ලෝකඩ", primary: "1B4D3E", primaryDark: "102F26", accent: "7C2D12", gold: "C89B3C", goldLight: "F3D999", bg: "FAFBF7", bgTint: "#E9F3EE", bgGlow: "#F9ECC9", cardBg: "FFFFFF", cardTint: "F2F7F4", text: "111827", muted: "374151", valColors: ["1B4D3E", "7C2D12", "0F3D7A", "7A102B"] },
      indigo: { key: "indigo", nameSi: "ඉන්ඩිගෝ හා රිදී", primary: "312E81", primaryDark: "1E1B4B", accent: "9F1239", gold: "C9A84C", goldLight: "F5D67A", bg: "F9FAFF", bgTint: "#EAEBFF", bgGlow: "#FEF3C7", cardBg: "FFFFFF", cardTint: "EEF2FF", text: "111827", muted: "374151", valColors: ["312E81", "9F1239", "0B5D2E", "92400E"] }
    };
    this.themeOrder = ["emerald", "sapphire", "burgundy", "teal", "forest", "indigo"];
    this.isExporting = false;
    this._iconCache = {};
    this._backdropCache = {};
  }

  pickThemeForDivision(gnName, selectedMode = "auto") {
    if (selectedMode && selectedMode !== "auto" && this.themes[selectedMode]) return this.themes[selectedMode];
    const s = String(gnName || "");
    let h = 0;
    for (let i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
    return this.themes[this.themeOrder[h % this.themeOrder.length]];
  }

  formatSinhalaDate(dateStr) {
    const m = String(dateStr || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return dateStr || "-";
    const siM = { "01": "ජනවාරි", "02": "පෙබරවාරි", "03": "මාර්තු", "04": "අප්‍රේල්", "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝස්තු", "09": "සැප්තැම්බර්", "10": "ඔක්තෝබර්", "11": "නොවැම්බර්", "12": "දෙසැම්බර්" };
    return `${m[1]} ${siM[m[2]] || m[2]} ${parseInt(m[3], 10)}`;
  }

  formatSeconds(sec) {
    const s = Math.max(0, Math.round(sec));
    if (s < 60) return `තත්පර ${s}`;
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `මිනිත්තු ${m} තත්පර ${r}`;
  }

  ensureProgressModal() {
    if (typeof document === "undefined") return null;
    let overlay = document.getElementById("pssExportModalOverlay");
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "pssExportModalOverlay";
    overlay.style.cssText = "display:none;position:fixed;inset:0;z-index:99999;background:rgba(4,12,11,0.78);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);align-items:center;justify-content:center;padding:1rem;";
    overlay.innerHTML = `
      <div style="width:100%;max-width:460px;background:linear-gradient(145deg,rgba(12,30,27,0.96),rgba(14,22,30,0.96));border:1.5px solid rgba(229,193,88,0.55);border-radius:22px;padding:1.6rem 1.8rem;box-shadow:0 28px 64px rgba(0,0,0,0.65),inset 0 1px 0 rgba(255,255,255,0.2);color:#F8FAFC;font-family:'Noto Sans Sinhala',sans-serif;text-align:center;">
        <div style="display:flex;align-items:center;justify-content:center;gap:0.7rem;margin-bottom:0.8rem;">
          <span id="pssModalSpinner" style="display:inline-block;width:28px;height:28px;border:3.5px solid rgba(229,193,88,0.25);border-top-color:#E5C158;border-radius:50%;animation:pssSpin 0.85s linear infinite;"></span>
          <h3 id="pssModalTitle" style="margin:0;font-size:1.08rem;font-weight:800;color:#FDE68A;">PowerPoint (.PPTX) සකසමින්...</h3>
        </div>
        <div id="pssModalPct" style="font-size:2.2rem;font-weight:800;color:#FFFFFF;line-height:1.1;margin:0.35rem 0;">0%</div>
        <div style="width:100%;height:12px;background:rgba(255,255,255,0.12);border-radius:999px;overflow:hidden;margin:0.75rem 0;border:1px solid rgba(255,255,255,0.12);">
          <div id="pssModalBar" style="width:0%;height:100%;background:linear-gradient(90deg,#10B981,#E5C158,#F97316);border-radius:999px;transition:width 0.25s ease;"></div>
        </div>
        <div id="pssModalDetail" style="font-size:0.86rem;color:#E2E8F0;font-weight:600;margin-bottom:0.45rem;">දත්ත සූදානම් කරමින්...</div>
        <div id="pssModalEta" style="font-size:0.78rem;color:#6EE7B7;font-weight:700;background:rgba(16,185,129,0.12);border:1px solid rgba(16,185,129,0.3);border-radius:999px;padding:0.3rem 0.85rem;display:inline-block;">කරුණාකර මොහොතක් රැඳී සිටින්න...</div>
      </div>
      <style>@keyframes pssSpin{to{transform:rotate(360deg);}}</style>
    `;
    document.body.appendChild(overlay);
    return overlay;
  }

  updateProgress(show, pct = 0, text = "", etaText = "", title = "") {
    const overlay = this.ensureProgressModal();
    if (overlay) {
      overlay.style.display = show ? "flex" : "none";
      const pctEl = document.getElementById("pssModalPct");
      const barEl = document.getElementById("pssModalBar");
      const detEl = document.getElementById("pssModalDetail");
      const etaEl = document.getElementById("pssModalEta");
      const titEl = document.getElementById("pssModalTitle");
      const p = Math.min(100, Math.max(0, Math.round(pct)));
      if (pctEl) pctEl.textContent = `${p}%`;
      if (barEl) barEl.style.width = `${p}%`;
      if (detEl && text) detEl.textContent = text;
      if (etaEl && etaText) etaEl.textContent = etaText;
      if (titEl && title) titEl.textContent = title;
    }
    const wrap = document.getElementById("reportExportProgressWrap");
    const bar = document.getElementById("reportExportProgressBar");
    const lbl = document.getElementById("reportExportProgressText");
    if (wrap) wrap.style.display = show ? "block" : "none";
    if (bar) bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    if (lbl) lbl.textContent = text;
  }

  // Canvas-rendered rich gradient, soft glass glow & delicate botanical watermark backdrop (100% Mobile PowerPoint safe)
  getThemedBackdropPng(theme) {
    if (typeof document === "undefined") return null;
    if (this._backdropCache[theme.key]) return this._backdropCache[theme.key];
    try {
      const W = 1333, H = 750;
      const c = document.createElement("canvas");
      c.width = W; c.height = H;
      const ctx = c.getContext("2d");

      // 1. Soft cream-to-theme ambient gradient background
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, "#" + theme.bg);
      bgGrad.addColorStop(0.55, theme.bgGlow);
      bgGrad.addColorStop(1, theme.bgTint);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // 2. Soft sunlit radial glass lighting orbs
      const orb1 = ctx.createRadialGradient(140, 90, 20, 140, 90, 340);
      orb1.addColorStop(0, "rgba(245, 214, 122, 0.32)");
      orb1.addColorStop(1, "rgba(245, 214, 122, 0)");
      ctx.fillStyle = orb1; ctx.fillRect(0, 0, W, H);

      const orb2 = ctx.createRadialGradient(W - 160, H - 120, 20, W - 160, H - 120, 380);
      orb2.addColorStop(0, "rgba(16, 185, 129, 0.16)");
      orb2.addColorStop(1, "rgba(16, 185, 129, 0)");
      ctx.fillStyle = orb2; ctx.fillRect(0, 0, W, H);

      // 3. Soft gold decorative wave ribbons at top & bottom corners
      ctx.fillStyle = "rgba(212, 175, 55, 0.14)";
      ctx.beginPath();
      ctx.moveTo(0, 118);
      ctx.bezierCurveTo(360, 165, 920, 75, W, 132);
      ctx.lineTo(W, 152);
      ctx.bezierCurveTo(920, 98, 360, 185, 0, 140);
      ctx.closePath(); ctx.fill();

      // 4. Soft drop-shadow halos baked cleanly behind the main editable panels (zero buggy OOXML shadow!)
      const drawSoftShadow = (x, y, w, h, r) => {
        ctx.save();
        ctx.shadowColor = "rgba(15, 23, 42, 0.16)";
        ctx.shadowBlur = 18;
        ctx.shadowOffsetX = 0;
        ctx.shadowOffsetY = 6;
        ctx.fillStyle = "rgba(255, 255, 255, 0.72)";
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
        ctx.fill();
        ctx.restore();
      };
      drawSoftShadow(32, 268, 495, 404, 18);
      drawSoftShadow(545, 268, 756, 404, 18);

      // 5. Delicate botanical leaf watermark inside bottom-left of description card (reference-inspired!)
      ctx.save();
      ctx.globalAlpha = 0.085;
      ctx.fillStyle = "#" + theme.primary;
      const drawLeaf = (lx, ly, rx, ry, rot) => {
        ctx.save();
        ctx.translate(lx, ly);
        ctx.rotate(rot);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      };
      drawLeaf(98, 610, 18, 52, -0.55);
      drawLeaf(135, 595, 20, 60, -0.15);
      drawLeaf(172, 622, 16, 46, 0.42);
      drawLeaf(74, 635, 14, 38, -0.95);
      ctx.restore();

      const uri = c.toDataURL("image/jpeg", 0.88);
      this._backdropCache[theme.key] = uri;
      return uri;
    } catch (_) { return null; }
  }

  async svgToPngDataUri(svgStr, w = 96, h = 96) {
    if (typeof document === "undefined") return null;
    return new Promise((resolve) => {
      try {
        const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          try {
            const c = document.createElement("canvas");
            c.width = w; c.height = h;
            c.getContext("2d").drawImage(img, 0, 0, w, h);
            URL.revokeObjectURL(url);
            resolve(c.toDataURL("image/png"));
          } catch (_) { URL.revokeObjectURL(url); resolve(null); }
        };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
        img.src = url;
      } catch (_) { resolve(null); }
    });
  }

  async fetchLocalPng(path) {
    try {
      const resp = await fetch(path);
      if (!resp.ok) return null;
      const blob = await resp.blob();
      const dataUri = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onloadend = () => res(r.result);
        r.onerror = rej;
        r.readAsDataURL(blob);
      });
      const dims = await new Promise((res) => {
        const im = new Image();
        im.onload = () => res({ nw: im.naturalWidth || 240, nh: im.naturalHeight || 300 });
        im.onerror = () => res({ nw: 240, nh: 300 });
        im.src = dataUri;
      });
      return { data: dataUri, nw: dims.nw, nh: dims.nh };
    } catch (_) { return null; }
  }

  async getBuiltInIcons() {
    if (this._iconCache.ready) return this._iconCache;
    const svgs = {
      calendar: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="6" y="12" width="52" height="46" rx="8" fill="#FFFFFF" stroke="#1E3A8A" stroke-width="3.5"/><path d="M6 22h52V18a6 6 0 0 0-6-6H12a6 6 0 0 0-6 6v4z" fill="#DC2626"/><rect x="16" y="6" width="6" height="12" rx="3" fill="#1E3A8A"/><rect x="42" y="6" width="6" height="12" rx="3" fill="#1E3A8A"/><g fill="#1E3A8A"><rect x="14" y="29" width="8" height="7" rx="1.5"/><rect x="28" y="29" width="8" height="7" rx="1.5"/><rect x="42" y="29" width="8" height="7" rx="1.5"/><rect x="14" y="41" width="8" height="7" rx="1.5"/><rect x="28" y="41" width="8" height="7" rx="1.5"/><rect x="42" y="41" width="8" height="7" rx="1.5" fill="#059669"/></g></svg>`,
      mapPin: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><polygon points="6,54 22,46 42,54 58,46 58,34 42,42 22,34 6,42" fill="#38BDF8" stroke="#0369A1" stroke-width="2.5"/><polygon points="22,46 42,54 42,42 22,34" fill="#10B981"/><path d="M32 6C22.6 6 15 13.4 15 22.6C15 34.4 32 48 32 48C32 48 49 34.4 49 22.6C49 13.4 41.4 6 32 6Z" fill="#DC2626" stroke="#FFFFFF" stroke-width="2.5"/><circle cx="32" cy="22" r="6.5" fill="#FFFFFF"/></svg>`,
      gear: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="21" fill="none" stroke="#1E3A8A" stroke-width="10" stroke-dasharray="9 6"/><circle cx="32" cy="32" r="14" fill="#3B82F6" stroke="#1E3A8A" stroke-width="3"/><circle cx="32" cy="32" r="6" fill="#FFFFFF"/></svg>`,
      people: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="20" cy="24" r="7" fill="#059669"/><path d="M8 48c0-7 5-12 12-12s12 5 12 12" fill="#059669"/><circle cx="44" cy="24" r="7" fill="#D97706"/><path d="M32 48c0-7 5-12 12-12s12 5 12 12" fill="#D97706"/><circle cx="32" cy="20" r="8.5" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="2"/><path d="M18 52c0-8.5 6.3-14 14-14s14 5.5 14 14" fill="#1D4ED8" stroke="#FFFFFF" stroke-width="2"/></svg>`,
      doc: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="12" y="6" width="40" height="52" rx="6" fill="#FFFFFF" stroke="#D4AF37" stroke-width="3"/><rect x="20" y="18" width="24" height="4" rx="2" fill="#0B5D2E"/><rect x="20" y="28" width="24" height="4" rx="2" fill="#334155"/><rect x="20" y="38" width="18" height="4" rx="2" fill="#334155"/><rect x="20" y="48" width="14" height="4" rx="2" fill="#D4AF37"/></svg>`,
      camera: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="6" y="16" width="52" height="38" rx="8" fill="#FFFFFF" stroke="#D4AF37" stroke-width="3"/><path d="M22 16l4-7h12l4 7" fill="#FFFFFF" stroke="#D4AF37" stroke-width="3"/><circle cx="32" cy="35" r="11" fill="#0B5D2E" stroke="#D4AF37" stroke-width="3"/><circle cx="32" cy="35" r="5" fill="#F5D67A"/></svg>`,
      pinWhite: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 6C21 6 12 14.8 12 25.6C12 39.8 32 58 32 58C32 58 52 39.8 52 25.6C52 14.8 43 6 32 6Z" fill="#F5D67A"/><circle cx="32" cy="25" r="7.5" fill="#063B1D"/></svg>`,
      community: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 60"><g fill="#F5D67A" opacity="0.9"><circle cx="28" cy="18" r="6"/><path d="M20 48V30l-7-4 2-4 13 4 13-4 2 4-7 4v18h-5V37h-6v11z"/><circle cx="62" cy="15" r="7"/><path d="M53 48V28l-8-4 2-4 15 4 15-4 2 4-8 4v20h-5V36h-8v12z"/><circle cx="98" cy="18" r="6"/><path d="M90 48V30l-7-4 2-4 13 4 13-4 2 4-7 4v18h-5V37h-6v11z"/><circle cx="134" cy="16" r="6.5"/><path d="M125 48V29l-8-4 2-4 15 4 15-4 2 4-8 4v19h-5V36h-8v12z"/><circle cx="168" cy="19" r="5.5"/><path d="M161 48V31l-6-4 2-3 11 3 11-3 2 3-6 4v17h-4V38h-6v10z"/></g></svg>`
    };
    const out = { ready: true };
    for (const [k, v] of Object.entries(svgs)) {
      out[k] = await this.svgToPngDataUri(v, k === "community" ? 220 : 96, k === "community" ? 60 : 96);
    }
    out.emblem = await this.fetchLocalPng("assets/sri-lanka-emblem.png");
    this._iconCache = out;
    return out;
  }

  getFilteredActivities() {
    const app = window.pssApp;
    const allActs = (app && app.data && Array.isArray(app.data.activities))
      ? app.data.activities
      : ((window.PSS_DATA && Array.isArray(window.PSS_DATA.activities)) ? window.PSS_DATA.activities : []);

    const selectedGns = this.getSelectedGns();
    const selectedGn = selectedGns.length === 1 ? selectedGns[0] : (selectedGns.length > 1 ? "__multi__" : "all");
    const selectedPeriod = document.getElementById("reportPeriodSelect")?.value || "all";
    const selectedMonth = document.getElementById("reportMonthSelect")?.value || "all";
    const selectedYear = document.getElementById("reportYearSelect")?.value || "all";
    const selectedCategory = document.getElementById("reportCategorySelect")?.value || "all";
    const reportType = document.getElementById("reportTypeSelect")?.value || "1";
    const specificActId = document.getElementById("reportSpecificActivitySelect")?.value;

    let list = allActs.filter(a => {
      if (selectedGns.length ? !(selectedGns.includes(a.gnNameSi) || selectedGns.includes(a.gnDivision))
        : (selectedGn !== "all" && a.gnNameSi !== selectedGn && a.gnDivision !== selectedGn)) return false;
      if (selectedCategory !== "all" && a.category !== selectedCategory) return false;
      if (selectedMonth !== "all" && a.monthSi !== selectedMonth && a.month !== selectedMonth && a.yearMonth !== selectedMonth) return false;
      if (selectedYear !== "all" && String(a.year || String(a.date || "").slice(0, 4)) !== String(selectedYear)) return false;
      const mNum = parseInt(String(a.date || "").slice(5, 7), 10);
      if (selectedPeriod === "h1" && !(mNum >= 1 && mNum <= 6)) return false;
      if (selectedPeriod === "h2" && !(mNum >= 7 && mNum <= 12)) return false;
      if (selectedPeriod === "q1" && !(mNum >= 1 && mNum <= 3)) return false;
      if (selectedPeriod === "q2" && !(mNum >= 4 && mNum <= 6)) return false;
      if (selectedPeriod === "q3" && !(mNum >= 7 && mNum <= 9)) return false;
      if (selectedPeriod === "q4" && !(mNum >= 10 && mNum <= 12)) return false;
      return true;
    });

    if (reportType === "4" && specificActId) {
      const one = allActs.find(a => a.id === specificActId);
      if (one) list = [one];
    }

    const seen = new Set();
    return list.filter(a => {
      const k = a.id || `${a.gnNameSi}-${a.date}-${a.titleSi}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    }).sort((a, b) =>
      String(a.gnNameSi || "").localeCompare(String(b.gnNameSi || ""), "si") ||
      String(b.date || "").localeCompare(String(a.date || ""))
    );
  }

  updateSelectedCountBadge() {
    const badge = document.getElementById("reportPptxCountBadge");
    if (!badge) return;
    badge.textContent = `(${this.getFilteredActivities().length})`;
  }

  async fetchImageWithAspect(photoObj) {
    const app = window.pssApp;
    const primaryUrl = app && typeof app.resolveDriveImageUrl === "function"
      ? app.resolveDriveImageUrl(photoObj)
      : (typeof photoObj === "string" ? photoObj : (photoObj?.url || photoObj?.thumbnailUrl || ""));
    if (!primaryUrl) return null;

    const mId = primaryUrl.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || primaryUrl.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
    const candidates = [primaryUrl];
    if (mId && mId[1]) candidates.push(`https://drive.google.com/thumbnail?id=${mId[1]}&sz=w800`);

    for (const url of candidates) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5500);
        const resp = await fetch(url, { mode: "cors", referrerPolicy: "no-referrer", signal: controller.signal });
        clearTimeout(timer);
        if (!resp.ok) continue;
        const ct = (resp.headers.get("content-type") || "").toLowerCase();
        if (!ct.startsWith("image/")) continue;
        const blob = await resp.blob();
        const dataUri = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
        if (typeof dataUri !== "string" || !dataUri.startsWith("data:image/")) continue;
        const dims = await new Promise((resolve) => {
          const im = new Image();
          im.onload = () => resolve({ nw: im.naturalWidth || 4, nh: im.naturalHeight || 3 });
          im.onerror = () => resolve({ nw: 4, nh: 3 });
          im.src = dataUri;
        });
        return { data: dataUri, nw: dims.nw, nh: dims.nh, ratio: (dims.nw || 4) / Math.max(1, dims.nh || 3) };
      } catch (_) {}
    }
    return null;
  }

  async prepareCollageImage(imgInfo, targetW, targetH) {
    const targetRatio = targetW / Math.max(0.1, targetH);
    const srcRatio = imgInfo.ratio;
    const diff = Math.abs(srcRatio - targetRatio) / Math.max(srcRatio, targetRatio);
    if (diff <= 0.16 || typeof document === "undefined") {
      let w = targetW, h = targetH;
      if (srcRatio > targetRatio) { w = targetW; h = targetW / srcRatio; }
      else { h = targetH; w = targetH * srcRatio; }
      return { data: imgInfo.data, w, h, offsetX: (targetW - w) / 2, offsetY: (targetH - h) / 2 };
    }
    return new Promise((resolve) => {
      const im = new Image();
      im.onload = () => {
        try {
          const nw = im.naturalWidth, nh = im.naturalHeight;
          let sx = 0, sy = 0, sw = nw, sh = nh;
          if (srcRatio > targetRatio) {
            sw = Math.round(nh * targetRatio);
            sx = Math.round((nw - sw) / 2);
          } else {
            sh = Math.round(nw / targetRatio);
            sy = Math.round((nh - sh) * 0.35);
          }
          const outW = Math.min(900, sw);
          const outH = Math.max(1, Math.round(outW / targetRatio));
          const c = document.createElement("canvas");
          c.width = outW; c.height = outH;
          c.getContext("2d").drawImage(im, sx, sy, sw, sh, 0, 0, outW, outH);
          resolve({ data: c.toDataURL("image/jpeg", 0.90), w: targetW, h: targetH, offsetX: 0, offsetY: 0 });
        } catch (_) {
          let w = targetW, h = targetH;
          if (srcRatio > targetRatio) { w = targetW; h = targetW / srcRatio; }
          else { h = targetH; w = targetH * srcRatio; }
          resolve({ data: imgInfo.data, w, h, offsetX: (targetW - w) / 2, offsetY: (targetH - h) / 2 });
        }
      };
      im.onerror = () => resolve({ data: imgInfo.data, w: targetW, h: targetH, offsetX: 0, offsetY: 0 });
      im.src = imgInfo.data;
    });
  }

  computeSmartCollageBoxes(imgs, area) {
    const { x, y, w, h } = area;
    const g = 0.08;
    const n = imgs.length;
    if (n === 1) {
      const r = imgs[0].ratio, ar = w / h;
      let dw = w, dh = h;
      if (r > ar) { dw = w; dh = w / r; } else { dh = h; dw = h * r; }
      return [{ x: x + (w - dw) / 2, y: y + (h - dh) / 2, w: dw, h: dh }];
    }
    if (n === 2) {
      const r0 = Math.max(0.65, Math.min(1.85, imgs[0].ratio));
      const r1 = Math.max(0.65, Math.min(1.85, imgs[1].ratio));
      const w0 = (w - g) * (r0 / (r0 + r1));
      const w1 = (w - g) - w0;
      const idealH = Math.min(h, w0 / r0);
      const yy = y + (h - idealH) / 2;
      return [{ x, y: yy, w: w0, h: idealH }, { x: x + w0 + g, y: yy, w: w1, h: idealH }];
    }
    if (n === 3) {
      const portraitIdx = imgs.findIndex(im => im.ratio < 0.95);
      if (portraitIdx > 0) { const tmp = imgs[0]; imgs[0] = imgs[portraitIdx]; imgs[portraitIdx] = tmp; }
      const leftW = portraitIdx >= 0 ? Math.min(w * 0.46, Math.max(w * 0.34, h * Math.max(0.6, imgs[0].ratio))) : (w - g) * 0.54;
      const rightW = w - leftW - g;
      const rh = (h - g) / 2;
      return [{ x, y, w: leftW, h }, { x: x + leftW + g, y, w: rightW, h: rh }, { x: x + leftW + g, y: y + rh + g, w: rightW, h: rh }];
    }
    const topCount = n === 4 ? 2 : (n === 5 ? 2 : 3);
    const rh = (h - g) / 2;
    const layoutRow = (rowImgs, ry) => {
      const clamped = rowImgs.map(im => Math.max(0.7, Math.min(1.8, im.ratio)));
      const sumR = clamped.reduce((s, v) => s + v, 0);
      const availW = w - g * (rowImgs.length - 1);
      let cx = x;
      return clamped.map((r, i) => {
        const cw = (i === clamped.length - 1) ? (x + w - cx) : availW * (r / sumR);
        const box = { x: cx, y: ry, w: cw, h: rh };
        cx += cw + g;
        return box;
      });
    };
    return [...layoutRow(imgs.slice(0, topCount), y), ...layoutRow(imgs.slice(topCount), y + rh + g)];
  }


  // Divisions ticked in the multi picker (several divisions). When any are
  // ticked they override the single-division select, everywhere.
  getSelectedGns() {
    if (typeof document === "undefined") return [];
    return Array.from(document.querySelectorAll("#reportGnMultiList .report-gn-multi-cb:checked")).map(cb => cb.value);
  }

  // Progress figures for the closing slide, computed ONLY from the exact
  // programmes going into this PPT (the filtered set), never from all data.
  computeReportProgressStats(acts) {
    const list = Array.isArray(acts) ? acts : [];
    const sectorColors = {
      "ප්‍රජා දැනුවත් කිරීම්": "0284C7", "ඩෙංගු මර්ධන": "059669", "ආගමික හා සංස්කෘතික": "D97706",
      "කෘෂිකාර්මික/ගෙවතු": "65A30D", "පරිසර හා ශ්‍රමදාන": "0891B2", "ස්වයං රැකියා/ජීවනෝපාය": "EA580C",
      "අධ්‍යාපන/ළමා/ක්‍රීඩා": "DB2777", "සෞඛ්‍ය සායන": "DC2626", "සමාජ සුභසාධන": "7C3AED", "යටිතල පහසුකම්": "64748B"
    };
    const monthShort = { "01": "ජන", "02": "පෙබ", "03": "මාර්", "04": "අප්‍රේ", "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝ", "09": "සැප්", "10": "ඔක්", "11": "නොවැ", "12": "දෙසැ" };
    const gnOf = a => String(a.gnNameSi || a.gnDivision || "").trim();
    const sectorOf = a => String(a.sector || a.sectorSi || a.categoryNameSi || "").trim();
    const dateOf = a => { const m = String(a.date || a.activityDate || "").match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[1]}-${m[2]}-${m[3]}` : ""; };
    const divisions = [...new Set(list.map(gnOf).filter(Boolean))];
    const dates = list.map(dateOf).filter(Boolean).sort();
    const sectorCounts = {};
    list.forEach(a => { const sec = sectorOf(a); if (sec) sectorCounts[sec] = (sectorCounts[sec] || 0) + 1; });
    const sectors = Object.entries(sectorCounts)
      .map(([name, count]) => ({ name, count, color: sectorColors[name] || "64748B" }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    const divCounts = {};
    list.forEach(a => { const g = gnOf(a); if (g) divCounts[g] = (divCounts[g] || 0) + 1; });
    let divisionRows = Object.entries(divCounts)
      .map(([name, count]) => ({ name, count, color: "0284C7" }))
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    if (divisionRows.length > 10) {
      const rest = divisionRows.slice(9).reduce((sum, r) => sum + r.count, 0);
      divisionRows = divisionRows.slice(0, 9).concat([{ name: `වෙනත් වසම් ${divisionRows.length - 9}ක්`, count: rest, color: "94A3B8" }]);
    }
    const months = [];
    if (dates.length) {
      const monthCounts = {};
      dates.forEach(d => { const ym = d.slice(0, 7); monthCounts[ym] = (monthCounts[ym] || 0) + 1; });
      let ym = dates[0].slice(0, 7);
      const lastYm = dates[dates.length - 1].slice(0, 7);
      while (ym <= lastYm && months.length < 60) {
        months.push({ ym, count: monthCounts[ym] || 0, label: monthShort[ym.slice(5, 7)] || ym.slice(5, 7), yearShort: ym.slice(2, 4) });
        let y = Number(ym.slice(0, 4)), mo = Number(ym.slice(5, 7)) + 1;
        if (mo > 12) { mo = 1; y += 1; }
        ym = `${y}-${String(mo).padStart(2, "0")}`;
      }
    }
    return {
      total: list.length,
      divisions,
      divisionRows,
      activeDays: new Set(dates).size,
      photos: list.reduce((sum, a) => sum + (Array.isArray(a.photos) ? a.photos.length : 0), 0),
      participants: list.reduce((sum, a) => sum + (Number(a.participantCount || a.participants) > 0 ? Number(a.participantCount || a.participants) : 0), 0),
      sectors,
      months,
      firstDate: dates[0] || "",
      lastDate: dates[dates.length - 1] || ""
    };
  }

  // Closing progress slide for this PPT only: white/light dashboard theme,
  // same look as the main PPTX progress slides. One division -> that
  // division; several -> those divisions; any other filter combination ->
  // exactly the filtered programmes in this deck.
  addReportProgressSlide(pptx, acts, selectedGns, selectedGn, FONT) {
    const st = this.computeReportProgressStats(acts);
    if (!st.total) return false;
    const slide = pptx.addSlide();
    const X = v => v / 72; // design in pt (960x540), PptxGenJS takes inches
    const shape = (x, y, w, h, type, fill, line) => slide.addShape(pptx.ShapeType[type], {
      x: X(x), y: X(y), w: X(w), h: X(h),
      fill: fill ? { color: fill } : { type: "none" },
      line: line ? { color: line, width: 1.25 } : { type: "none" },
      rectRadius: type === "roundRect" ? 0.09 : undefined
    });
    const text = (x, y, w, h, str, o = {}) => slide.addText(String(str), {
      x: X(x), y: X(y), w: X(w), h: X(h), fontFace: FONT,
      fontSize: o.size || 12, bold: !!o.bold, color: o.color || "0F172A",
      align: o.align || "left", valign: "top", fit: "shrink", margin: 0
    });
    const panel = (x, y, w, h, title) => {
      shape(x + 3, y + 4, w, h, "roundRect", "D9E2F0");
      shape(x, y, w, h, "roundRect", "FFFFFF", "CBD5E1");
      shape(x + 16, y + 14, 4, 18, "rect", "DC2626");
      text(x + 28, y + 11, w - 44, 24, title, { size: 15, bold: true, color: "0F2A5C" });
    };
    const barsWide = (x, y, w, rows) => {
      if (!rows.length) { text(x + 16, y + 52, w - 32, 24, "දත්ත වාර්තා වී නැත", { size: 13, color: "64748B" }); return; }
      const max = Math.max(1, ...rows.map(r => r.count));
      const labelW = 182, barX = x + 14 + labelW + 8, barW = w - 14 - labelW - 8 - 52;
      const rowH = Math.min(38, Math.max(24, 252 / rows.length));
      const barH = Math.min(16, Math.max(11, rowH - 12));
      const font = rowH >= 32 ? 12.5 : 11;
      rows.forEach((r, i) => {
        const ry = y + 48 + i * rowH;
        text(x + 14, ry - 1, labelW, 20, r.name, { size: font, color: "1E293B" });
        shape(barX, ry + 2, barW, barH, "roundRect", "E2E8F0");
        shape(barX, ry + 2, Math.max(4, (barW * r.count) / max), barH, "roundRect", r.color);
        text(barX + barW + 8, ry - 2, 42, 20, String(r.count), { size: font + 1, bold: true, color: "0F2A5C" });
      });
    };

    const gns = Array.isArray(selectedGns) ? selectedGns : [];
    let title, subtitle;
    if (gns.length === 1 || (gns.length === 0 && selectedGn && selectedGn !== "all")) {
      const div = gns[0] || selectedGn;
      title = `${div} — වසම් ප්‍රගතිය`;
      subtitle = `මෙම වසමේ වැඩසටහන් ${st.total}ක් පමණි`;
    } else if (gns.length > 1) {
      title = `තෝරාගත් වසම් ${gns.length}ක ප්‍රගතිය`;
      subtitle = `${gns.slice(0, 3).join(", ")}${gns.length > 3 ? ` ඇතුළු වසම් ${gns.length}ක්` : ""} — වැඩසටහන් ${st.total}ක්`;
    } else {
      title = "තෝරාගත් වැඩසටහන් ප්‍රගතිය";
      subtitle = `වසම් ${st.divisions.length}ක්, වැඩසටහන් ${st.total}ක්`;
    }
    if (st.firstDate) subtitle += `, ${this.formatSinhalaDate(st.firstDate)} සිට ${this.formatSinhalaDate(st.lastDate)} දක්වා`;

    shape(0, 0, 960, 540, "rect", "F4F7FB");
    shape(0, 0, 960, 92, "rect", "EAF2FE");
    shape(0, 92, 960, 2, "rect", "BFDBFE");
    shape(0, 0, 960, 6, "rect", "2563EB");
    shape(0, 0, 300, 6, "rect", "DC2626");
    shape(300, 0, 90, 6, "rect", "F59E0B");
    text(560, 18, 364, 20, "ප්‍රජා සංවර්ධන සභා - අක්මීමන", { size: 11, bold: true, color: "B45309", align: "right" });
    text(36, 16, 760, 44, title, { size: title.length > 42 ? 23 : 29, bold: true, color: "0F2A5C" });
    text(36, 62, 860, 26, subtitle, { size: 13.5, color: "475569" });

    const kpis = [
      { value: String(st.total), label: "ඇතුළත් වැඩසටහන්", accent: "0284C7" },
      st.divisions.length > 1
        ? { value: String(st.divisions.length), label: "ඇතුළත් වසම්", accent: "059669" }
        : { value: String(st.sectors.length), label: "ක්ෂේත්‍ර ගණන", accent: "059669" },
      { value: String(st.activeDays), label: "ක්‍රියාකාරී දින ගණන", accent: "D97706" },
      st.participants > 0
        ? { value: st.participants.toLocaleString(), label: "සහභාගී වූවන්", accent: "DB2777" }
        : { value: st.photos.toLocaleString(), label: "ඡායාරූප", accent: "DB2777" }
    ];
    kpis.forEach((card, i) => {
      const x = 36 + i * 226;
      shape(x + 3, 100, 210, 78, "roundRect", "D9E2F0");
      shape(x, 96, 210, 78, "roundRect", "FFFFFF", "CBD5E1");
      shape(x, 96, 210, 6, "roundRect", card.accent);
      text(x + 8, 108, 194, 38, card.value, { size: 29, bold: true, color: "0F2A5C", align: "center" });
      text(x + 8, 148, 194, 22, card.label, { size: 11.5, color: "475569", align: "center" });
    });

    panel(36, 188, 556, 312, `ක්ෂේත්‍ර අනුව වැඩසටහන් (${st.total})`);
    barsWide(36, 188, 556, st.sectors);

    if (st.divisions.length > 1) {
      panel(608, 188, 316, 312, "වසම අනුව වැඩසටහන්");
      const rows = st.divisionRows;
      const max = Math.max(1, ...rows.map(r => r.count));
      const rowH = Math.min(40, Math.max(25, 256 / Math.max(1, rows.length)));
      const font = rowH >= 34 ? 12 : 10.5;
      rows.forEach((r, i) => {
        const ry = 188 + 44 + i * rowH;
        text(622, ry, 244, 18, r.name, { size: font, color: "1E293B" });
        text(608 + 316 - 56, ry - 1, 42, 18, String(r.count), { size: font + 1, bold: true, align: "right", color: "0F2A5C" });
        shape(622, ry + 19, 288, 7, "roundRect", "E2E8F0");
        shape(622, ry + 19, Math.max(4, (288 * r.count) / max), 7, "roundRect", r.color);
      });
    } else {
      panel(608, 188, 316, 312, "මාසික ප්‍රගතිය");
      const months = st.months;
      const max = Math.max(1, ...months.map(m => m.count));
      const areaX = 624, areaW = 284, colW = areaW / Math.max(1, months.length);
      const barW = Math.min(26, Math.max(8, colW - 10));
      const baseY = 188 + 240;
      const labelStep = Math.ceil(months.length / 10);
      months.forEach((m, i) => {
        const cx = areaX + i * colW;
        const barH = m.count > 0 ? Math.max(4, (168 * m.count) / max) : 0;
        if (m.count > 0) shape(cx + (colW - barW) / 2, baseY - barH, barW, barH, "roundRect", "0284C7");
        text(cx - 6, baseY - barH - 19, colW + 12, 15, String(m.count), { size: 10, bold: true, align: "center", color: m.count ? "0F2A5C" : "94A3B8" });
        if (i % labelStep === 0) text(cx - 8, baseY + 6, colW + 16, 30, `${m.label}\n'${m.yearShort}`, { size: 9, align: "center", color: "475569" });
      });
      shape(areaX, baseY, areaW, 1.2, "rect", "CBD5E1");
    }

    text(36, 510, 888, 18, "මෙම පිටුවේ සියලුම දත්ත ඇතුළත් වැඩසටහන් වලින් පමණක් සකසා ඇත", { size: 9.5, color: "64748B" });
    return true;
  }

  async downloadPowerPoint() {
    if (this.isExporting) return;
    if (typeof window.PptxGenJS === "undefined") {
      window.pssApp?.showToast?.("PowerPoint පුස්තකාලය (PptxGenJS) load වී නොමැත. පිටුව refresh කරන්න.");
      return;
    }
    const acts = this.getFilteredActivities();
    if (!acts.length) {
      window.pssApp?.showToast?.("තෝරාගත් පෙරහන් යටතේ වැඩසටහන් හමු නොවීය.");
      return;
    }

    this.isExporting = true;
    const pptxBtn = document.getElementById("btnDownloadReportPPTX");
    const origBtnHtml = pptxBtn ? pptxBtn.innerHTML : "";
    if (pptxBtn) { pptxBtn.disabled = true; pptxBtn.innerHTML = `<i class="bi bi-arrow-repeat"></i> සකසමින්...`; }

    const startTime = Date.now();
    const selectedThemeMode = document.getElementById("reportPptxThemeSelect")?.value || "auto";
    const selectedGns = this.getSelectedGns();
    const selectedGn = selectedGns.length === 1 ? selectedGns[0] : (selectedGns.length > 1 ? "__multi__" : "all");
    const FONT = "Iskoola Pota";
    const failedImages = [];

    try {
      this.updateProgress(true, 3, `වැඩසටහන් ${acts.length} සඳහා සූදානම් වෙමින්...`, "අයිකන සහ නිල ලාංඡනය ලබා ගනිමින්...", "PowerPoint (.PPTX) ඉදිරිපත් කිරීම සකසමින්...");
      await new Promise(r => setTimeout(r, 30));

      const icons = await this.getBuiltInIcons();
      const pptx = new window.PptxGenJS();
      pptx.layout = "LAYOUT_WIDE";
      pptx.author = "අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය";
      pptx.company = "ප්‍රජා සංවර්ධන සභා - අක්මීමන";
      pptx.title = "ප්‍රජා සංවර්ධන සභා ප්‍රගති වාර්තාව";

      const addEmblem = (slide, ex, ey, maxH) => {
        if (!icons.emblem || !icons.emblem.data) return;
        const r = (icons.emblem.nw || 240) / Math.max(1, icons.emblem.nh || 300);
        slide.addImage({ data: icons.emblem.data, x: ex, y: ey, w: maxH * r, h: maxH });
      };

      // --- SLIDE 1: OFFICIAL COVER SLIDE ---
      const coverTheme = this.pickThemeForDivision(selectedGns.length ? selectedGns[0] : (selectedGn === "all" ? "akmeemana" : selectedGn), selectedThemeMode);
      const cover = pptx.addSlide();
      const coverBgPng = this.getThemedBackdropPng(coverTheme);
      if (coverBgPng) cover.addImage({ data: coverBgPng, x: 0, y: 0, w: 13.333, h: 7.5 });
      else cover.background = { color: coverTheme.bg };

      cover.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.2, fill: { color: coverTheme.gold }, line: { type: "none" } });
      cover.addShape(pptx.ShapeType.roundRect, { x: 0.7, y: 0.65, w: 11.933, h: 2.3, rectRadius: 0.22, fill: { color: coverTheme.primary }, line: { color: coverTheme.gold, width: 2.5 } });
      addEmblem(cover, 1.05, 1.02, 1.48);
      cover.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය", { x: 2.2, y: 0.92, w: 9.8, h: 0.7, align: "center", fontFace: FONT, fontSize: 29, bold: true, color: "FFFFFF" });
      cover.addText("ප්‍රජා සංවර්ධන සභා මගින් සිදු කරන ලද වැඩසටහන්", { x: 2.2, y: 1.65, w: 9.8, h: 0.62, align: "center", fontFace: FONT, fontSize: 22, bold: true, color: coverTheme.goldLight });
      cover.addShape(pptx.ShapeType.roundRect, { x: 3.1, y: 2.75, w: 7.133, h: 0.6, rectRadius: 0.3, fill: { color: coverTheme.accent }, line: { color: coverTheme.gold, width: 1.8 } });
      const scopeLabel = selectedGns.length > 1 ? `තෝරාගත් වසම් ${selectedGns.length}ක ප්‍රගති වාර්තාව`
        : (selectedGns.length === 1 ? `${selectedGns[0]} — වසම් ප්‍රගති වාර්තාව`
        : (selectedGn === "all" ? "සියලුම ග්‍රාම නිලධාරී වසම් ප්‍රගති වාර්තාව" : `${selectedGn} — වසම් ප්‍රගති වාර්තාව`));
      cover.addText(scopeLabel, { x: 3.2, y: 2.81, w: 6.933, h: 0.48, align: "center", fontFace: FONT, fontSize: 15.5, bold: true, color: "FFFFFF" });

      const uniqueGns = new Set(acts.map(a => a.gnNameSi || a.gnDivision).filter(Boolean)).size;
      const uniqueDays = new Set(acts.map(a => a.date).filter(Boolean)).size;
      const totalPhotos = acts.reduce((s, a) => s + (Array.isArray(a.photos) ? a.photos.length : 0), 0);
      const kpis = [
        { lbl: "ඇතුළත් වැඩසටහන්", val: String(acts.length), ico: icons.doc, col: coverTheme.valColors[0] },
        { lbl: "ග්‍රාම නිලධාරී වසම්", val: String(uniqueGns), ico: icons.mapPin, col: coverTheme.valColors[1] },
        { lbl: "ක්‍රියාකාරී දින", val: String(uniqueDays), ico: icons.calendar, col: coverTheme.valColors[2] },
        { lbl: "සත්‍යාපිත ඡායාරූප", val: totalPhotos.toLocaleString(), ico: icons.camera, col: coverTheme.valColors[3] }
      ];
      kpis.forEach((k, i) => {
        const kx = 0.7 + i * 3.04;
        cover.addShape(pptx.ShapeType.roundRect, { x: kx, y: 3.88, w: 2.82, h: 1.92, rectRadius: 0.16, fill: { color: coverTheme.cardBg }, line: { color: coverTheme.gold, width: 1.8 } });
        cover.addShape(pptx.ShapeType.roundRect, { x: kx + 0.14, y: 4.02, w: 2.54, h: 0.44, rectRadius: 0.2, fill: { color: coverTheme.primary }, line: { type: "none" } });
        cover.addText(k.lbl, { x: kx + 0.16, y: 4.06, w: 2.5, h: 0.36, align: "center", fontFace: FONT, fontSize: 11.5, bold: true, color: "FFFFFF" });
        if (k.ico) cover.addImage({ data: k.ico, x: kx + 0.22, y: 4.72, w: 0.62, h: 0.62 });
        cover.addText(k.val, { x: kx + 0.85, y: 4.64, w: 1.82, h: 0.85, align: "center", valign: "middle", fontFace: FONT, fontSize: 30, bold: true, color: k.col });
      });

      cover.addShape(pptx.ShapeType.rect, { x: 0, y: 6.82, w: 13.333, h: 0.06, fill: { color: coverTheme.gold }, line: { type: "none" } });
      cover.addShape(pptx.ShapeType.rect, { x: 0, y: 6.88, w: 13.333, h: 0.62, fill: { color: coverTheme.primaryDark }, line: { type: "none" } });
      if (icons.community) cover.addImage({ data: icons.community, x: 0.25, y: 6.91, w: 1.9, h: 0.52 });
      if (icons.pinWhite) cover.addImage({ data: icons.pinWhite, x: 4.35, y: 6.99, w: 0.36, h: 0.36 });
      cover.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය", { x: 4.78, y: 6.96, w: 4.6, h: 0.44, align: "left", fontFace: FONT, fontSize: 15, bold: true, color: "FFFFFF" });

      // --- INDIVIDUAL ACTIVITY SLIDES ---
      for (let idx = 0; idx < acts.length; idx++) {
        const a = acts[idx];
        const t = this.pickThemeForDivision(a.gnNameSi || a.gnDivision, selectedThemeMode);
        const slide = pptx.addSlide();

        // Rich gradient + glass glow + leaf watermark backdrop (100% Mobile PowerPoint compatible!)
        const bgPng = this.getThemedBackdropPng(t);
        if (bgPng) slide.addImage({ data: bgPng, x: 0, y: 0, w: 13.333, h: 7.5 });
        else slide.background = { color: t.bg };

        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.1, fill: { color: t.gold }, line: { type: "none" } });
        slide.addShape(pptx.ShapeType.roundRect, { x: 0.32, y: 0.16, w: 12.693, h: 1.08, rectRadius: 0.2, fill: { color: t.primary }, line: { color: t.gold, width: 2 } });
        addEmblem(slide, 0.56, 0.22, 0.94);
        slide.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය", { x: 1.45, y: 0.21, w: 10.45, h: 0.42, align: "center", fontFace: FONT, fontSize: 19.5, bold: true, color: "FFFFFF" });
        slide.addText("ප්‍රජා සංවර්ධන සභා", { x: 1.45, y: 0.62, w: 10.45, h: 0.4, align: "center", fontFace: FONT, fontSize: 17.5, bold: true, color: t.goldLight });

        slide.addShape(pptx.ShapeType.roundRect, { x: 3.6, y: 1.12, w: 6.133, h: 0.4, rectRadius: 0.22, fill: { color: t.accent }, line: { color: t.gold, width: 1.4 } });
        slide.addText("මගින් සිදු කරන ලද වැඩසටහන්", { x: 3.7, y: 1.15, w: 5.933, h: 0.34, align: "center", fontFace: FONT, fontSize: 13.5, bold: true, color: "FFFFFF" });

        const hasParticipants = a.participants && Number(a.participants) > 0;
        const infoPanels = [
          { label: "දිනය", value: this.formatSinhalaDate(a.date), ico: icons.calendar, valCol: t.valColors[0] },
          { label: "වැඩසටහන පැවැත්වූ වසම", value: a.gnNameSi || a.gnDivision || "-", ico: icons.mapPin, valCol: t.valColors[1] },
          { label: "ක්ෂේත්‍රය", value: a.categoryNameSi || a.categoryName || "-", ico: icons.gear, valCol: t.valColors[2] }
        ];
        if (hasParticipants) infoPanels.push({ label: "සහභාගී පිරිස", value: String(a.participants), ico: icons.people, valCol: t.valColors[3] });

        const totalW = 12.693;
        const gapI = 0.16;
        const cardW = (totalW - gapI * (infoPanels.length - 1)) / infoPanels.length;
        infoPanels.forEach((p, pi) => {
          const px = 0.32 + pi * (cardW + gapI);
          slide.addShape(pptx.ShapeType.roundRect, { x: px, y: 1.62, w: cardW, h: 0.94, rectRadius: 0.15, fill: { color: t.cardBg, transparency: 8 }, line: { color: t.gold, width: 1.6 } });
          if (p.ico) slide.addImage({ data: p.ico, x: px + 0.14, y: 1.82, w: 0.56, h: 0.56 });
          const tx = px + 0.80;
          const tw = cardW - 0.92;
          slide.addShape(pptx.ShapeType.roundRect, { x: tx, y: 1.70, w: tw, h: 0.30, rectRadius: 0.15, fill: { color: t.primary }, line: { type: "none" } });
          slide.addText(p.label, { x: tx + 0.04, y: 1.71, w: tw - 0.08, h: 0.27, align: "center", fontFace: FONT, fontSize: 10, bold: true, color: "FFFFFF" });
          slide.addText(p.value, { x: tx, y: 2.05, w: tw, h: 0.44, align: "center", valign: "middle", fontFace: FONT, fontSize: p.value.length > 22 ? 10.5 : 12, bold: true, color: p.valCol, fit: "shrink" });
        });

        // Left Description Panel (frosted semi-transparent white so subtle leaf watermark shows through!)
        slide.addShape(pptx.ShapeType.roundRect, { x: 0.32, y: 2.68, w: 4.95, h: 4.04, rectRadius: 0.16, fill: { color: t.cardBg, transparency: 14 }, line: { color: t.gold, width: 1.8 } });
        slide.addShape(pptx.ShapeType.roundRect, { x: 0.42, y: 2.77, w: 4.75, h: 0.42, rectRadius: 0.18, fill: { color: t.primary }, line: { color: t.gold, width: 1 } });
        if (icons.doc) slide.addImage({ data: icons.doc, x: 0.55, y: 2.83, w: 0.30, h: 0.30 });
        slide.addText("වැඩසටහනේ විස්තරය", { x: 0.92, y: 2.80, w: 4.1, h: 0.36, align: "left", fontFace: FONT, fontSize: 12.5, bold: true, color: "FFFFFF" });

        const titleText = (window.pssApp && typeof window.pssApp.buildBlogHeadline === "function") ? window.pssApp.buildBlogHeadline(a) : String(a.titleSi || a.title || "ප්‍රජා සංවර්ධන වැඩසටහන").trim();
        const descText = String(a.description || a.descriptionSi || titleText).trim();
        const descFontSize = descText.length > 420 ? 10.5 : (descText.length > 260 ? 11.5 : 12.5);
        slide.addShape(pptx.ShapeType.roundRect, { x: 0.46, y: 3.26, w: 4.67, h: 0.74, rectRadius: 0.1, fill: { color: t.cardTint, transparency: 15 }, line: { color: t.gold, width: 0.8 } });
        slide.addText(titleText, { x: 0.54, y: 3.30, w: 4.51, h: 0.66, fontFace: FONT, fontSize: 12.5, bold: true, color: t.primaryDark, valign: "middle", fit: "shrink" });
        slide.addText(descText, { x: 0.50, y: 4.12, w: 4.59, h: 2.46, fontFace: FONT, fontSize: descFontSize, color: t.text, valign: "top", lineSpacingMultiple: 1.24, fit: "shrink" });

        // Right Photo Collage Panel (61% width, glass finish, zero placeholders)
        slide.addShape(pptx.ShapeType.roundRect, { x: 5.45, y: 2.68, w: 7.563, h: 4.04, rectRadius: 0.16, fill: { color: t.cardBg, transparency: 10 }, line: { color: t.gold, width: 1.8 } });
        slide.addShape(pptx.ShapeType.roundRect, { x: 5.55, y: 2.77, w: 7.363, h: 0.42, rectRadius: 0.18, fill: { color: t.primary }, line: { color: t.gold, width: 1 } });
        if (icons.camera) slide.addImage({ data: icons.camera, x: 5.70, y: 2.83, w: 0.30, h: 0.30 });
        const rawPhotos = Array.isArray(a.photos) ? a.photos.slice(0, 6) : [];
        slide.addText(`ඡායාරූප එකතුව (${rawPhotos.length})`, { x: 6.08, y: 2.80, w: 6.7, h: 0.36, align: "left", fontFace: FONT, fontSize: 12.5, bold: true, color: "FFFFFF" });

        const loadedImgs = [];
        for (const p of rawPhotos) {
          const res = await this.fetchImageWithAspect(p);
          if (res) loadedImgs.push(res);
          else failedImages.push(`${a.id || idx + 1} (${a.gnNameSi || ""})`);
        }

        const photoArea = { x: 5.58, y: 3.28, w: 7.303, h: 3.34 };
        if (loadedImgs.length > 0) {
          const boxes = this.computeSmartCollageBoxes(loadedImgs, photoArea);
          for (let si = 0; si < boxes.length; si++) {
            const box = boxes[si];
            const prep = await this.prepareCollageImage(loadedImgs[si], box.w, box.h);
            const fx = box.x + prep.offsetX;
            const fy = box.y + prep.offsetY;
            slide.addShape(pptx.ShapeType.rect, { x: fx - 0.025, y: fy - 0.025, w: prep.w + 0.05, h: prep.h + 0.05, fill: { color: t.gold }, line: { type: "none" } });
            slide.addImage({ data: prep.data, x: fx, y: fy, w: prep.w, h: prep.h });
          }
        } else {
          slide.addText("මෙම වැඩසටහන සඳහා ඡායාරූප අමුණා නොමැත", { x: photoArea.x + 0.2, y: photoArea.y + 1.3, w: photoArea.w - 0.4, h: 0.6, align: "center", fontFace: FONT, fontSize: 12.5, color: t.muted });
        }

        // Bottom Footer with Community Silhouette Clip-Art & Pin Icon (NO bottom-right slogan)
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 6.84, w: 13.333, h: 0.05, fill: { color: t.gold }, line: { type: "none" } });
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 6.89, w: 13.333, h: 0.61, fill: { color: t.primaryDark }, line: { type: "none" } });
        if (icons.community) slide.addImage({ data: icons.community, x: 0.25, y: 6.92, w: 1.85, h: 0.50 });
        if (icons.pinWhite) slide.addImage({ data: icons.pinWhite, x: 4.45, y: 7.01, w: 0.34, h: 0.34 });
        slide.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය", { x: 4.86, y: 6.97, w: 4.6, h: 0.42, align: "left", fontFace: FONT, fontSize: 14, bold: true, color: "FFFFFF" });
        slide.addText(`${idx + 1} / ${acts.length}`, { x: 11.7, y: 7.0, w: 1.35, h: 0.36, align: "right", fontFace: FONT, fontSize: 11, bold: true, color: t.goldLight });

        // Live ETA & Progress calculation
        const done = idx + 1;
        const elapsedSec = (Date.now() - startTime) / 1000;
        const avgPerSlide = elapsedSec / done;
        const remainingSec = avgPerSlide * (acts.length - done) + 1.5;
        const pct = Math.round(5 + (done / acts.length) * 90);
        this.updateProgress(
          true,
          pct,
          `ස්ලයිඩය ${done} / ${acts.length} — ${a.gnNameSi || ""}`,
          `ගත වූ කාලය: ${this.formatSeconds(elapsedSec)} | ඇස්තමේන්තු ඉතිරි කාලය: ~${this.formatSeconds(remainingSec)}`
        );
        await new Promise(r => setTimeout(r, 0));
      }

      this.updateProgress(true, 96, "ප්‍රගති slide එක එකතු කරමින්...", "තෝරාගත් වැඩසටහන් වලින් පමණක් සකසයි...");
      let progressSlideAdded = false;
      try {
        progressSlideAdded = this.addReportProgressSlide(pptx, acts, selectedGns, selectedGn, FONT);
      } catch (progressErr) {
        console.warn("[CDC Report PPTX] Progress slide skipped:", progressErr);
      }
      const totalSlides = acts.length + 1 + (progressSlideAdded ? 1 : 0);
      this.updateProgress(true, 97, "PPTX ගොනුව බාගැනීමට සකසමින්...", "අවසන් පියවර — තත්පර කිහිපයකින් බාගත වේ...");
      const slug = (selectedGns.length > 1 ? `Divisions_${selectedGns.length}`
        : (selectedGns.length === 1 ? selectedGns[0]
        : (selectedGn === "all" ? "All_63_GN_Divisions" : selectedGn))).replace(/[\\/?%*:|"<> ]+/g, "_");
      const fileName = `Akmeemana_CDC_Progress_${slug}_${new Date().toISOString().slice(0, 10)}.pptx`;
      await pptx.writeFile({ fileName });

      this.updateProgress(true, 100, `සාර්ථකයි! ස්ලයිඩ් ${totalSlides} ක PPTX ගොනුව බාගත විය.`, `සම්පූර්ණ ගත වූ කාලය: ${this.formatSeconds((Date.now() - startTime) / 1000)}`);
      const warnMsg = failedImages.length > 0 ? ` (ලබාගත නොහැකි වූ ඡායාරූප: ${failedImages.length})` : "";
      window.pssApp?.showToast?.(`PowerPoint (.pptx) සාර්ථකව බාගත විය — වැඩසටහන් ${acts.length}${warnMsg}`);
      setTimeout(() => this.updateProgress(false), 2600);
    } catch (err) {
      console.error("PPTX Export Error:", err);
      this.updateProgress(false);
      window.pssApp?.showToast?.("PowerPoint ගොනුව සැකසීමේදී දෝෂයක් ඇති විය: " + (err?.message || err));
    } finally {
      if (pptxBtn) { pptxBtn.disabled = false; pptxBtn.innerHTML = origBtnHtml; }
      this.isExporting = false;
    }
  }

  async downloadWordDocument() {
    if (this.isExporting) return;
    const app = window.pssApp;
    let reportDoc = document.getElementById("printableReportDocument");
    if (!reportDoc || !reportDoc.innerHTML.trim()) {
      app?.generateReport?.();
      reportDoc = document.getElementById("printableReportDocument");
    }
    if (!reportDoc || !reportDoc.innerHTML.trim()) {
      app?.showToast?.("Word වාර්තාව සැකසීමට දත්ත හමු නොවීය.");
      return;
    }
    this.isExporting = true;
    try {
      const acts = this.getFilteredActivities();
      const reportTitle = app?.currentReportState?.reportTitle || "අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - ප්‍රගති වාර්තාව";
      const selectedGns = this.getSelectedGns();
      const selectedGn = selectedGns.length === 1 ? selectedGns[0] : (selectedGns.length > 1 ? "__multi__" : "all");
      this.updateProgress(true, 45, `වැඩසටහන් ${acts.length} ඇතුළත් Word ලේඛනය සකසමින්...`, "තත්පර කිහිපයකින් බාගත වේ...", "Word (.DOC) ලේඛනය සකසමින්...");
      await new Promise(r => setTimeout(r, 80));
      const wordHtml = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40" lang="si"><head><meta charset="UTF-8" /><title>${reportTitle}</title><style>@page Section1{size:595.3pt 841.9pt;margin:36pt 36pt 42pt 36pt;}div.Section1{page:Section1;}body{font-family:'Iskoola Pota','Noto Sans Sinhala',sans-serif;color:#0F172A;background:#FFFFFF;font-size:11pt;line-height:1.5;}body,h1,h2,h3,h4,p,td,th,div,span{font-family:'Iskoola Pota','Noto Sans Sinhala',sans-serif;}h1,h2,h3,h4{color:#1E3A8A;font-weight:bold;}table{width:100%;border-collapse:collapse;margin:10pt 0;font-size:10pt;}thead th,th{background-color:#1E3A8A;color:#FFFFFF;border:1pt solid #1E3A8A;padding:5pt 7pt;font-weight:bold;}tbody td,td{background-color:#FFFFFF;color:#0F172A;border:1pt solid #94A3B8;padding:5pt 7pt;}.report-program-block{border:1pt solid #CBD5E1;padding:10pt;margin-bottom:12pt;page-break-inside:avoid;}img{max-width:220pt;height:auto;}</style></head><body><div class="Section1">${reportDoc.innerHTML}</div></body></html>`;
      const blob = new Blob(["\uFEFF" + wordHtml], { type: "application/msword;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const slug = (selectedGns.length > 1 ? `Divisions_${selectedGns.length}`
        : (selectedGns.length === 1 ? selectedGns[0]
        : (selectedGn === "all" ? "All_Divisions" : selectedGn))).replace(/[\\/?%*:|"<> ]+/g, "_");
      a.href = url;
      a.download = `Akmeemana_CDC_Report_${slug}_${new Date().toISOString().slice(0, 10)}.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this.updateProgress(true, 100, "Word (.doc) ලේඛනය සාර්ථකව බාගත විය.", "සම්පූර්ණයි!");
      app?.showToast?.("Word (.doc) වාර්තාව සාර්ථකව බාගත විය.");
      setTimeout(() => this.updateProgress(false), 2000);
    } catch (err) {
      console.error("Word Export Error:", err);
      this.updateProgress(false);
      app?.showToast?.("Word වාර්තාව සැකසීමේදී දෝෂයක් ඇති විය.");
    } finally {
      this.isExporting = false;
    }
  }

  bindUI() {
    const pptxBtn = document.getElementById("btnDownloadReportPPTX");
    if (pptxBtn && !pptxBtn.dataset.bound) {
      pptxBtn.dataset.bound = "1";
      pptxBtn.addEventListener("click", () => this.downloadPowerPoint());
    }
    const wordBtn = document.getElementById("btnDownloadReportWord");
    if (wordBtn && !wordBtn.dataset.bound) {
      wordBtn.dataset.bound = "1";
      wordBtn.addEventListener("click", () => this.downloadWordDocument());
    }
    ["reportTypeSelect", "reportPeriodSelect", "reportMonthSelect", "reportYearSelect", "reportCategorySelect", "reportSpecificActivitySelect"].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.dataset.pptxCountBound) {
        el.dataset.pptxCountBound = "1";
        el.addEventListener("change", () => setTimeout(() => this.updateSelectedCountBadge(), 50));
      }
    });
    const gnMultiList = document.getElementById("reportGnMultiList");
    if (gnMultiList && !gnMultiList.dataset.pptxCountBound) {
      gnMultiList.dataset.pptxCountBound = "1";
      gnMultiList.addEventListener("change", () => setTimeout(() => this.updateSelectedCountBadge(), 50));
    }
    const gnMultiClear = document.getElementById("reportGnMultiClear");
    if (gnMultiClear && !gnMultiClear.dataset.pptxCountBound) {
      gnMultiClear.dataset.pptxCountBound = "1";
      gnMultiClear.addEventListener("click", () => setTimeout(() => this.updateSelectedCountBadge(), 80));
    }
    setTimeout(() => this.updateSelectedCountBadge(), 600);
  }
}

window.pssExportEngine = new PssExportEngine();
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => window.pssExportEngine.bindUI());
} else {
  window.pssExportEngine.bindUI();
}
window.addEventListener("load", () => window.pssExportEngine.bindUI());
