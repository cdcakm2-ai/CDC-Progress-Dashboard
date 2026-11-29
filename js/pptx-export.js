/**
 * CDC Akmeemana — Editable PowerPoint (.PPTX) & Word (.DOC) Export Engine v2
 * - Exact aspect-ratio image fitting (ZERO stretching on desktop & mobile PowerPoint)
 * - Wider photo panel (61% width) & sleek description panel (39% width)
 * - Crisp embedded SVG-to-PNG vector icons (Calendar, Map Pin, Gear, Document, Camera, Footer Pin)
 * - Per-GN-division theme palettes, soft 3D shadows, and "මගින් සිදු කරන ලද වැඩසටහන්" ribbon
 */
class PssExportEngine {
  constructor() {
    this.themes = {
      emerald: { nameSi: "මරකත කොළ හා රන්", primary: "0B5D2E", primaryDark: "063B1D", accent: "8B0E24", gold: "D4AF37", goldLight: "F5D67A", bg: "FDFBF4", cardBg: "FFFFFF", cardTint: "F4FBF6", text: "111827", muted: "374151" },
      sapphire: { nameSi: "රාජකීය නිල් හා රන්", primary: "0F3D7A", primaryDark: "09244A", accent: "8B1E3F", gold: "D4AF37", goldLight: "FDE68A", bg: "F8FAFC", cardBg: "FFFFFF", cardTint: "EFF6FF", text: "0F172A", muted: "334155" },
      burgundy: { nameSi: "බර්ගන්ඩි හා රන්", primary: "7A102B", primaryDark: "4C081A", accent: "0B5D2E", gold: "D4AF37", goldLight: "F5D67A", bg: "FDFBF7", cardBg: "FFFFFF", cardTint: "FFF1F2", text: "1F1216", muted: "4B3038" },
      teal: { nameSi: "ටීල් හා රන්", primary: "0F5E59", primaryDark: "083B38", accent: "92400E", gold: "D4AF37", goldLight: "FDE68A", bg: "F7FCFB", cardBg: "FFFFFF", cardTint: "F0FDFA", text: "0F172A", muted: "334155" },
      forest: { nameSi: "වන හරිත හා ලෝකඩ", primary: "1B4D3E", primaryDark: "102F26", accent: "7C2D12", gold: "C89B3C", goldLight: "F3D999", bg: "FAFBF7", cardBg: "FFFFFF", cardTint: "F2F7F4", text: "111827", muted: "374151" },
      indigo: { nameSi: "ඉන්ඩිගෝ හා රිදී", primary: "312E81", primaryDark: "1E1B4B", accent: "9F1239", gold: "C9A84C", goldLight: "F5D67A", bg: "F9FAFF", cardBg: "FFFFFF", cardTint: "EEF2FF", text: "111827", muted: "374151" }
    };
    this.themeOrder = ["emerald", "sapphire", "burgundy", "teal", "forest", "indigo"];
    this.isExporting = false;
    this._iconCache = {};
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

  async svgToPngDataUri(svgStr, size = 128) {
    if (typeof document === "undefined") return null;
    return new Promise((resolve) => {
      try {
        const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const img = new Image();
        img.onload = () => {
          try {
            const c = document.createElement("canvas");
            c.width = size; c.height = size;
            const ctx = c.getContext("2d");
            ctx.drawImage(img, 0, 0, size, size);
            URL.revokeObjectURL(url);
            resolve(c.toDataURL("image/png"));
          } catch (_) { URL.revokeObjectURL(url); resolve(null); }
        };
        img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
        img.src = url;
      } catch (_) { resolve(null); }
    });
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
      emblem: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><circle cx="60" cy="60" r="54" fill="#063B1D" stroke="#F5D67A" stroke-width="5"/><circle cx="60" cy="60" r="44" fill="#8B0E24" stroke="#F5D67A" stroke-width="2.5"/><circle cx="60" cy="60" r="30" fill="none" stroke="#FDE68A" stroke-width="2" stroke-dasharray="5 4"/><polygon points="60,24 67,46 90,46 71,59 78,82 60,68 42,82 49,59 30,46 53,46" fill="#F5D67A"/></svg>`
    };
    const out = { ready: true };
    for (const [k, v] of Object.entries(svgs)) {
      out[k] = await this.svgToPngDataUri(v, k === "emblem" ? 160 : 96);
    }
    this._iconCache = out;
    return out;
  }

  getFilteredActivities() {
    const app = window.pssApp;
    const allActs = (app && app.data && Array.isArray(app.data.activities))
      ? app.data.activities
      : ((window.PSS_DATA && Array.isArray(window.PSS_DATA.activities)) ? window.PSS_DATA.activities : []);

    const selectedGn = document.getElementById("reportGnSelect")?.value || "all";
    const selectedPeriod = document.getElementById("reportPeriodSelect")?.value || "all";
    const selectedMonth = document.getElementById("reportMonthSelect")?.value || "all";
    const selectedYear = document.getElementById("reportYearSelect")?.value || "all";
    const selectedCategory = document.getElementById("reportCategorySelect")?.value || "all";
    const reportType = document.getElementById("reportTypeSelect")?.value || "1";
    const specificActId = document.getElementById("reportSpecificActivitySelect")?.value;

    let list = allActs.filter(a => {
      if (selectedGn !== "all" && a.gnNameSi !== selectedGn && a.gnDivision !== selectedGn) return false;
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

  updateProgress(show, pct = 0, text = "") {
    const wrap = document.getElementById("reportExportProgressWrap");
    const bar = document.getElementById("reportExportProgressBar");
    const lbl = document.getElementById("reportExportProgressText");
    if (wrap) wrap.style.display = show ? "block" : "none";
    if (bar) bar.style.width = `${Math.min(100, Math.max(0, pct))}%`;
    if (lbl) lbl.textContent = text;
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
        // Measure natural pixel dimensions for exact zero-stretch fitting
        const dims = await new Promise((resolve) => {
          const im = new Image();
          im.onload = () => resolve({ nw: im.naturalWidth || 4, nh: im.naturalHeight || 3 });
          im.onerror = () => resolve({ nw: 4, nh: 3 });
          im.src = dataUri;
        });
        return { data: dataUri, nw: dims.nw, nh: dims.nh };
      } catch (_) {}
    }
    return null;
  }

  fitImageInBox(nw, nh, box) {
    const pad = 0.04;
    const bw = Math.max(0.2, box.w - pad * 2);
    const bh = Math.max(0.2, box.h - pad * 2);
    const imgRatio = (nw || 4) / Math.max(1, nh || 3);
    const boxRatio = bw / bh;
    let w, h;
    if (imgRatio > boxRatio) {
      w = bw;
      h = bw / imgRatio;
    } else {
      h = bh;
      w = bh * imgRatio;
    }
    const x = box.x + pad + (bw - w) / 2;
    const y = box.y + pad + (bh - h) / 2;
    return { x, y, w, h };
  }

  getPhotoSlots(count, box) {
    const { x, y, w, h } = box;
    const gap = 0.14;
    if (count <= 1) return [{ x, y, w, h }];
    if (count === 2) {
      const sw = (w - gap) / 2;
      return [{ x, y, w: sw, h }, { x: x + sw + gap, y, w: sw, h }];
    }
    if (count === 3) {
      const sw = (w - gap) / 2;
      const sh = (h - gap) / 2;
      return [
        { x, y, w: sw, h },
        { x: x + sw + gap, y, w: sw, h: sh },
        { x: x + sw + gap, y: y + sh + gap, w: sw, h: sh }
      ];
    }
    if (count === 4) {
      const sw = (w - gap) / 2;
      const sh = (h - gap) / 2;
      return [
        { x, y, w: sw, h: sh },
        { x: x + sw + gap, y, w: sw, h: sh },
        { x, y: y + sh + gap, w: sw, h: sh },
        { x: x + sw + gap, y: y + sh + gap, w: sw, h: sh }
      ];
    }
    const sw = (w - gap * 2) / 3;
    const sh = (h - gap) / 2;
    const slots = [];
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 3; c++) {
        slots.push({ x: x + c * (sw + gap), y: y + r * (sh + gap), w: sw, h: sh });
      }
    }
    return slots.slice(0, Math.min(6, count));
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
    const selectedThemeMode = document.getElementById("reportPptxThemeSelect")?.value || "auto";
    const selectedGn = document.getElementById("reportGnSelect")?.value || "all";
    const FONT = "Noto Sans Sinhala";
    const failedImages = [];
    const cardShadow = { type: "outer", blur: 6, offset: 2, angle: 45, color: "000000", opacity: 0.14 };

    try {
      const icons = await this.getBuiltInIcons();
      const pptx = new window.PptxGenJS();
      pptx.layout = "LAYOUT_WIDE";
      pptx.author = "අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය";
      pptx.company = "ප්‍රජා සංවර්ධන සභා - අක්මීමන";
      pptx.title = "ප්‍රජා සංවර්ධන සභා ප්‍රගති වාර්තාව";

      this.updateProgress(true, 4, `PowerPoint සකසමින්... (වැඩසටහන් ${acts.length})`);

      // --- SLIDE 1: OFFICIAL COVER SLIDE ---
      const coverTheme = this.pickThemeForDivision(selectedGn === "all" ? "akmeemana" : selectedGn, selectedThemeMode);
      const cover = pptx.addSlide();
      cover.background = { color: coverTheme.bg };
      cover.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.2, fill: { color: coverTheme.gold }, line: { type: "none" } });
      cover.addShape(pptx.ShapeType.roundRect, { x: 0.7, y: 0.65, w: 11.933, h: 2.3, rectRadius: 0.22, fill: { color: coverTheme.primary }, line: { color: coverTheme.gold, width: 2.5 }, shadow: cardShadow });
      if (icons.emblem) cover.addImage({ data: icons.emblem, x: 1.0, y: 1.15, w: 1.25, h: 1.25 });
      cover.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය", { x: 2.2, y: 0.92, w: 9.8, h: 0.7, align: "center", fontFace: FONT, fontSize: 29, bold: true, color: "FFFFFF" });
      cover.addText("ප්‍රජා සංවර්ධන සභා මගින් සිදු කරන ලද වැඩසටහන්", { x: 2.2, y: 1.65, w: 9.8, h: 0.62, align: "center", fontFace: FONT, fontSize: 22, bold: true, color: coverTheme.goldLight });
      cover.addShape(pptx.ShapeType.roundRect, { x: 3.1, y: 2.75, w: 7.133, h: 0.6, rectRadius: 0.3, fill: { color: coverTheme.accent }, line: { color: coverTheme.gold, width: 1.8 }, shadow: cardShadow });
      const scopeLabel = selectedGn === "all" ? "සියලුම ග්‍රාම නිලධාරී වසම් ප්‍රගති වාර්තාව" : `${selectedGn} — වසම් ප්‍රගති වාර්තාව`;
      cover.addText(scopeLabel, { x: 3.2, y: 2.81, w: 6.933, h: 0.48, align: "center", fontFace: FONT, fontSize: 15.5, bold: true, color: "FFFFFF" });

      const uniqueGns = new Set(acts.map(a => a.gnNameSi || a.gnDivision).filter(Boolean)).size;
      const uniqueDays = new Set(acts.map(a => a.date).filter(Boolean)).size;
      const totalPhotos = acts.reduce((s, a) => s + (Array.isArray(a.photos) ? a.photos.length : 0), 0);
      const kpis = [
        { lbl: "ඇතුළත් වැඩසටහන්", val: String(acts.length), ico: icons.doc },
        { lbl: "ග්‍රාම නිලධාරී වසම්", val: String(uniqueGns), ico: icons.mapPin },
        { lbl: "ක්‍රියාකාරී දින", val: String(uniqueDays), ico: icons.calendar },
        { lbl: "සත්‍යාපිත ඡායාරූප", val: totalPhotos.toLocaleString(), ico: icons.camera }
      ];
      kpis.forEach((k, i) => {
        const kx = 0.7 + i * 3.04;
        cover.addShape(pptx.ShapeType.roundRect, { x: kx, y: 3.88, w: 2.82, h: 1.92, rectRadius: 0.16, fill: { color: coverTheme.cardBg }, line: { color: coverTheme.gold, width: 1.8 }, shadow: cardShadow });
        cover.addShape(pptx.ShapeType.roundRect, { x: kx + 0.14, y: 4.02, w: 2.54, h: 0.44, rectRadius: 0.2, fill: { color: coverTheme.primary }, line: { type: "none" } });
        cover.addText(k.lbl, { x: kx + 0.16, y: 4.06, w: 2.5, h: 0.36, align: "center", fontFace: FONT, fontSize: 11.5, bold: true, color: "FFFFFF" });
        if (k.ico) cover.addImage({ data: k.ico, x: kx + 0.22, y: 4.72, w: 0.62, h: 0.62 });
        cover.addText(k.val, { x: kx + 0.85, y: 4.64, w: 1.82, h: 0.85, align: "center", valign: "middle", fontFace: FONT, fontSize: 30, bold: true, color: coverTheme.primaryDark });
      });

      cover.addShape(pptx.ShapeType.rect, { x: 0, y: 6.82, w: 13.333, h: 0.06, fill: { color: coverTheme.gold }, line: { type: "none" } });
      cover.addShape(pptx.ShapeType.rect, { x: 0, y: 6.88, w: 13.333, h: 0.62, fill: { color: coverTheme.primaryDark }, line: { type: "none" } });
      if (icons.pinWhite) cover.addImage({ data: icons.pinWhite, x: 4.35, y: 6.99, w: 0.36, h: 0.36 });
      cover.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය", { x: 4.78, y: 6.96, w: 4.6, h: 0.44, align: "left", fontFace: FONT, fontSize: 15, bold: true, color: "FFFFFF" });

      // --- INDIVIDUAL ACTIVITY SLIDES ---
      for (let idx = 0; idx < acts.length; idx++) {
        const a = acts[idx];
        const t = this.pickThemeForDivision(a.gnNameSi || a.gnDivision, selectedThemeMode);
        const slide = pptx.addSlide();
        slide.background = { color: t.bg };

        // Subtle decorative top gold strip + elevated primary header with emblem
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.1, fill: { color: t.gold }, line: { type: "none" } });
        slide.addShape(pptx.ShapeType.roundRect, { x: 0.32, y: 0.16, w: 12.693, h: 1.08, rectRadius: 0.2, fill: { color: t.primary }, line: { color: t.gold, width: 2 }, shadow: cardShadow });
        if (icons.emblem) slide.addImage({ data: icons.emblem, x: 0.52, y: 0.24, w: 0.9, h: 0.9 });
        slide.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය", { x: 1.45, y: 0.21, w: 10.45, h: 0.42, align: "center", fontFace: FONT, fontSize: 19.5, bold: true, color: "FFFFFF" });
        slide.addText("ප්‍රජා සංවර්ධන සභා", { x: 1.45, y: 0.62, w: 10.45, h: 0.4, align: "center", fontFace: FONT, fontSize: 17.5, bold: true, color: t.goldLight });

        // Burgundy sub-ribbon pill: "මගින් සිදු කරන ලද වැඩසටහන්"
        slide.addShape(pptx.ShapeType.roundRect, { x: 3.6, y: 1.12, w: 6.133, h: 0.4, rectRadius: 0.22, fill: { color: t.accent }, line: { color: t.gold, width: 1.4 }, shadow: cardShadow });
        slide.addText("මගින් සිදු කරන ලද වැඩසටහන්", { x: 3.7, y: 1.15, w: 5.933, h: 0.34, align: "center", fontFace: FONT, fontSize: 13.5, bold: true, color: "FFFFFF" });

        // Info Panels Row with crisp vector icons
        const hasParticipants = a.participants && Number(a.participants) > 0;
        const infoPanels = [
          { label: "දිනය", value: this.formatSinhalaDate(a.date), ico: icons.calendar },
          { label: "වැඩසටහන පැවැත්වූ වසම", value: a.gnNameSi || a.gnDivision || "-", ico: icons.mapPin },
          { label: "ක්ෂේත්‍රය", value: a.categoryNameSi || a.categoryName || "-", ico: icons.gear }
        ];
        if (hasParticipants) infoPanels.push({ label: "සහභාගී පිරිස", value: String(a.participants), ico: icons.people });

        const totalW = 12.693;
        const gapI = 0.16;
        const cardW = (totalW - gapI * (infoPanels.length - 1)) / infoPanels.length;
        infoPanels.forEach((p, pi) => {
          const px = 0.32 + pi * (cardW + gapI);
          slide.addShape(pptx.ShapeType.roundRect, { x: px, y: 1.62, w: cardW, h: 0.94, rectRadius: 0.15, fill: { color: t.cardBg }, line: { color: t.gold, width: 1.6 }, shadow: cardShadow });
          if (p.ico) slide.addImage({ data: p.ico, x: px + 0.14, y: 1.82, w: 0.56, h: 0.56 });
          const tx = px + 0.80;
          const tw = cardW - 0.92;
          slide.addShape(pptx.ShapeType.roundRect, { x: tx, y: 1.70, w: tw, h: 0.30, rectRadius: 0.15, fill: { color: t.primary }, line: { type: "none" } });
          slide.addText(p.label, { x: tx + 0.04, y: 1.71, w: tw - 0.08, h: 0.27, align: "center", fontFace: FONT, fontSize: 10, bold: true, color: "FFFFFF" });
          slide.addText(p.value, { x: tx, y: 2.05, w: tw, h: 0.44, align: "center", valign: "middle", fontFace: FONT, fontSize: p.value.length > 22 ? 10.5 : 12, bold: true, color: t.text, fit: "shrink" });
        });

        // Main Content — Left Panel (Compact 39% width = 4.95 in)
        slide.addShape(pptx.ShapeType.roundRect, { x: 0.32, y: 2.68, w: 4.95, h: 4.04, rectRadius: 0.16, fill: { color: t.cardBg }, line: { color: t.gold, width: 1.8 }, shadow: cardShadow });
        slide.addShape(pptx.ShapeType.roundRect, { x: 0.42, y: 2.77, w: 4.75, h: 0.42, rectRadius: 0.18, fill: { color: t.primary }, line: { color: t.gold, width: 1 } });
        if (icons.doc) slide.addImage({ data: icons.doc, x: 0.55, y: 2.83, w: 0.30, h: 0.30 });
        slide.addText("වැඩසටහනේ විස්තරය", { x: 0.92, y: 2.80, w: 4.1, h: 0.36, align: "left", fontFace: FONT, fontSize: 12.5, bold: true, color: "FFFFFF" });

        const titleText = String(a.titleSi || a.title || "ප්‍රජා සංවර්ධන වැඩසටහන").trim();
        const descText = String(a.description || a.descriptionSi || titleText).trim();
        const descFontSize = descText.length > 420 ? 10.5 : (descText.length > 260 ? 11.5 : 12.5);
        slide.addText(titleText, { x: 0.48, y: 3.28, w: 4.63, h: 0.72, fontFace: FONT, fontSize: 12.5, bold: true, color: t.primaryDark, valign: "top", fit: "shrink" });
        slide.addShape(pptx.ShapeType.line, { x: 0.48, y: 4.04, w: 4.63, h: 0, line: { color: t.gold, width: 1 } });
        slide.addText(descText, { x: 0.48, y: 4.14, w: 4.63, h: 2.44, fontFace: FONT, fontSize: descFontSize, color: t.text, valign: "top", lineSpacingMultiple: 1.2, fit: "shrink" });

        // Main Content — Right Panel (Expanded 61% width = 7.56 in for larger, zero-stretch photos!)
        slide.addShape(pptx.ShapeType.roundRect, { x: 5.45, y: 2.68, w: 7.563, h: 4.04, rectRadius: 0.16, fill: { color: t.cardBg }, line: { color: t.gold, width: 1.8 }, shadow: cardShadow });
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

        const photoArea = { x: 5.60, y: 3.30, w: 7.263, h: 3.30 };
        if (loadedImgs.length > 0) {
          const slots = this.getPhotoSlots(loadedImgs.length, photoArea);
          slots.forEach((slot, si) => {
            const imgInfo = loadedImgs[si];
            slide.addShape(pptx.ShapeType.roundRect, { x: slot.x, y: slot.y, w: slot.w, h: slot.h, rectRadius: 0.08, fill: { color: t.cardTint }, line: { color: t.gold, width: 1 } });
            // Exact aspect-ratio math: ZERO image stretching in Desktop & Mobile PowerPoint!
            const fit = this.fitImageInBox(imgInfo.nw, imgInfo.nh, slot);
            slide.addImage({ data: imgInfo.data, x: fit.x, y: fit.y, w: fit.w, h: fit.h });
          });
        } else {
          slide.addShape(pptx.ShapeType.roundRect, { x: photoArea.x, y: photoArea.y, w: photoArea.w, h: photoArea.h, rectRadius: 0.1, fill: { color: t.cardTint }, line: { color: "CBD5E1", width: 1 } });
          slide.addText("මෙම වැඩසටහන සඳහා ඡායාරූප ලබාගත නොහැකි විය / අමුණා නොමැත", { x: photoArea.x + 0.2, y: photoArea.y + 1.25, w: photoArea.w - 0.4, h: 0.7, align: "center", fontFace: FONT, fontSize: 12.5, color: t.muted });
        }

        // Bottom Footer with Map Pin Icon (NO bottom-right slogan)
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 6.84, w: 13.333, h: 0.05, fill: { color: t.gold }, line: { type: "none" } });
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 6.89, w: 13.333, h: 0.61, fill: { color: t.primaryDark }, line: { type: "none" } });
        if (icons.pinWhite) slide.addImage({ data: icons.pinWhite, x: 4.45, y: 7.01, w: 0.34, h: 0.34 });
        slide.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය", { x: 4.86, y: 6.97, w: 4.6, h: 0.42, align: "left", fontFace: FONT, fontSize: 14, bold: true, color: "FFFFFF" });
        slide.addText(`${idx + 1} / ${acts.length}`, { x: 11.7, y: 7.0, w: 1.35, h: 0.36, align: "right", fontFace: FONT, fontSize: 11, bold: true, color: t.goldLight });

        const pct = Math.round(6 + ((idx + 1) / acts.length) * 88);
        this.updateProgress(true, pct, `PowerPoint ස්ලයිඩ් සකසමින්: ${idx + 1} / ${acts.length} (${a.gnNameSi || ""})`);
        if (idx % 2 === 0) await new Promise(r => setTimeout(r, 0));
      }

      this.updateProgress(true, 96, "PPTX ගොනුව සුරකිමින්...");
      const slug = (selectedGn === "all" ? "All_63_GN_Divisions" : selectedGn).replace(/[\\/?%*:|"<> ]+/g, "_");
      const fileName = `Akmeemana_CDC_Progress_${slug}_${new Date().toISOString().slice(0, 10)}.pptx`;
      await pptx.writeFile({ fileName });

      this.updateProgress(true, 100, `සාර්ථකයි! ස්ලයිඩ් ${acts.length + 1} කින් යුත් PPTX ගොනුව බාගත විය.`);
      const warnMsg = failedImages.length > 0 ? ` (ලබාගත නොහැකි වූ ඡායාරූප: ${failedImages.length})` : "";
      window.pssApp?.showToast?.(`PowerPoint (.pptx) සාර්ථකව බාගත විය — වැඩසටහන් ${acts.length}${warnMsg}`);
      setTimeout(() => this.updateProgress(false), 4500);
    } catch (err) {
      console.error("PPTX Export Error:", err);
      this.updateProgress(false);
      window.pssApp?.showToast?.("PowerPoint ගොනුව සැකසීමේදී දෝෂයක් ඇති විය: " + (err?.message || err));
    } finally {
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
      const selectedGn = document.getElementById("reportGnSelect")?.value || "all";
      this.updateProgress(true, 40, `Word (.doc) ලේඛනය සකසමින්... (වැඩසටහන් ${acts.length})`);
      const wordHtml = `<!DOCTYPE html><html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40" lang="si"><head><meta charset="UTF-8" /><title>${reportTitle}</title><style>@page Section1{size:595.3pt 841.9pt;margin:36pt 36pt 42pt 36pt;}div.Section1{page:Section1;}body{font-family:'Noto Sans Sinhala','Iskoola Pota',sans-serif;color:#0F172A;background:#FFFFFF;font-size:11pt;line-height:1.5;}h1,h2,h3,h4{color:#1E3A8A;font-weight:bold;}table{width:100%;border-collapse:collapse;margin:10pt 0;font-size:10pt;}thead th,th{background-color:#1E3A8A;color:#FFFFFF;border:1pt solid #1E3A8A;padding:5pt 7pt;font-weight:bold;}tbody td,td{background-color:#FFFFFF;color:#0F172A;border:1pt solid #94A3B8;padding:5pt 7pt;}.report-program-block{border:1pt solid #CBD5E1;padding:10pt;margin-bottom:12pt;page-break-inside:avoid;}img{max-width:220pt;height:auto;}</style></head><body><div class="Section1">${reportDoc.innerHTML}</div></body></html>`;
      const blob = new Blob(["\uFEFF" + wordHtml], { type: "application/msword;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const slug = (selectedGn === "all" ? "All_Divisions" : selectedGn).replace(/[\\/?%*:|"<> ]+/g, "_");
      a.href = url;
      a.download = `Akmeemana_CDC_Report_${slug}_${new Date().toISOString().slice(0, 10)}.doc`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      this.updateProgress(true, 100, "Word (.doc) ලේඛනය සාර්ථකව බාගත විය.");
      app?.showToast?.("Word (.doc) වාර්තාව සාර්ථකව බාගත විය.");
      setTimeout(() => this.updateProgress(false), 3000);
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
    ["reportTypeSelect", "reportGnSelect", "reportPeriodSelect", "reportMonthSelect", "reportYearSelect", "reportCategorySelect", "reportSpecificActivitySelect"].forEach(id => {
      const el = document.getElementById(id);
      if (el && !el.dataset.pptxCountBound) {
        el.dataset.pptxCountBound = "1";
        el.addEventListener("change", () => setTimeout(() => this.updateSelectedCountBadge(), 50));
      }
    });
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
