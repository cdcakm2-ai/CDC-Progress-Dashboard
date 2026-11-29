/**
 * CDC Akmeemana — Editable PowerPoint (.PPTX) & Word (.DOC) Export Engine
 * Uses real live dashboard data (window.pssApp.data.activities) with PptxGenJS.
 * Supports per-GN-division theme palettes, dynamic photo layouts, and zero fake data.
 */
class PssExportEngine {
  constructor() {
    this.themes = {
      emerald: {
        nameSi: "මරකත කොළ හා රන් (Official Emerald)",
        primary: "0B5D2E",
        primaryDark: "063B1D",
        accent: "8B0E24",
        gold: "D4AF37",
        goldLight: "F5D67A",
        bg: "FDFBF4",
        cardBg: "FFFFFF",
        cardTint: "F4FBF6",
        text: "111827",
        muted: "374151"
      },
      sapphire: {
        nameSi: "රාජකීය නිල් හා රන් (Royal Sapphire)",
        primary: "0F3D7A",
        primaryDark: "09244A",
        accent: "8B1E3F",
        gold: "D4AF37",
        goldLight: "FDE68A",
        bg: "F8FAFC",
        cardBg: "FFFFFF",
        cardTint: "EFF6FF",
        text: "0F172A",
        muted: "334155"
      },
      burgundy: {
        nameSi: "බර්ගන්ඩි හා රන් (Burgundy & Gold)",
        primary: "7A102B",
        primaryDark: "4C081A",
        accent: "0B5D2E",
        gold: "D4AF37",
        goldLight: "F5D67A",
        bg: "FDFBF7",
        cardBg: "FFFFFF",
        cardTint: "FFF1F2",
        text: "1F1216",
        muted: "4B3038"
      },
      teal: {
        nameSi: "ටීල් හා රන් (Deep Teal & Gold)",
        primary: "0F5E59",
        primaryDark: "083B38",
        accent: "92400E",
        gold: "D4AF37",
        goldLight: "FDE68A",
        bg: "F7FCFB",
        cardBg: "FFFFFF",
        cardTint: "F0FDFA",
        text: "0F172A",
        muted: "334155"
      },
      forest: {
        nameSi: "වන හරිත හා ලෝකඩ (Forest Jade)",
        primary: "1B4D3E",
        primaryDark: "102F26",
        accent: "7C2D12",
        gold: "C89B3C",
        goldLight: "F3D999",
        bg: "FAFBF7",
        cardBg: "FFFFFF",
        cardTint: "F2F7F4",
        text: "111827",
        muted: "374151"
      },
      indigo: {
        nameSi: "ඉන්ඩිගෝ හා රිදී (Indigo Slate)",
        primary: "312E81",
        primaryDark: "1E1B4B",
        accent: "9F1239",
        gold: "C9A84C",
        goldLight: "F5D67A",
        bg: "F9FAFF",
        cardBg: "FFFFFF",
        cardTint: "EEF2FF",
        text: "111827",
        muted: "374151"
      }
    };
    this.themeOrder = ["emerald", "sapphire", "burgundy", "teal", "forest", "indigo"];
    this.isExporting = false;
  }

  pickThemeForDivision(gnName, selectedMode = "auto") {
    if (selectedMode && selectedMode !== "auto" && this.themes[selectedMode]) {
      return this.themes[selectedMode];
    }
    const s = String(gnName || "");
    let h = 0;
    for (let i = 0; i < s.length; i++) h = ((h * 31) + s.charCodeAt(i)) >>> 0;
    const key = this.themeOrder[h % this.themeOrder.length];
    return this.themes[key];
  }

  formatSinhalaDate(dateStr) {
    const m = String(dateStr || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return dateStr || "-";
    const siM = {
      "01": "ජනවාරි", "02": "පෙබරවාරි", "03": "මාර්තු", "04": "අප්‍රේල්",
      "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝස්තු",
      "09": "සැප්තැම්බර්", "10": "ඔක්තෝබර්", "11": "නොවැම්බර්", "12": "දෙසැම්බර්"
    };
    return `${m[1]} ${siM[m[2]] || m[2]} ${parseInt(m[3], 10)}`;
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

    // Deduplicate strictly by id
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
    const acts = this.getFilteredActivities();
    badge.textContent = `(${acts.length})`;
  }

  async fetchImageAsBase64(photoObj) {
    const app = window.pssApp;
    const primaryUrl = app && typeof app.resolveDriveImageUrl === "function"
      ? app.resolveDriveImageUrl(photoObj)
      : (typeof photoObj === "string" ? photoObj : (photoObj?.url || photoObj?.thumbnailUrl || ""));
    if (!primaryUrl) return null;

    const mId = primaryUrl.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || primaryUrl.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
    const candidates = [primaryUrl];
    if (mId && mId[1]) {
      candidates.push(`https://drive.google.com/thumbnail?id=${mId[1]}&sz=w800`);
    }

    for (const url of candidates) {
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 5000);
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
        if (typeof dataUri === "string" && dataUri.startsWith("data:image/")) {
          return dataUri;
        }
      } catch (_) {
        // try fallback candidate
      }
    }
    return null;
  }

  getPhotoSlots(count, box) {
    const { x, y, w, h } = box;
    const gap = 0.12;
    if (count <= 1) {
      return [{ x, y, w, h }];
    }
    if (count === 2) {
      const sw = (w - gap) / 2;
      return [
        { x, y, w: sw, h },
        { x: x + sw + gap, y, w: sw, h }
      ];
    }
    if (count === 3) {
      const topH = h * 0.52;
      const botH = h - topH - gap;
      const sw = (w - gap) / 2;
      return [
        { x, y, w, h: topH },
        { x, y: y + topH + gap, w: sw, h: botH },
        { x: x + sw + gap, y: y + topH + gap, w: sw, h: botH }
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
    // 5 or 6 photos: 3x2 grid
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
      window.pssApp?.showToast?.("PowerPoint පුස්තකාලය (PptxGenJS) load වී නොමැත. පිටුව refresh කර නැවත උත්සාහ කරන්න.");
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

    try {
      const pptx = new window.PptxGenJS();
      pptx.layout = "LAYOUT_WIDE"; // 13.333 x 7.5 in
      pptx.author = "අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය";
      pptx.company = "ප්‍රජා සංවර්ධන සභා - අක්මීමන";
      pptx.title = "ප්‍රජා සංවර්ධන සභා ප්‍රගති වාර්තාව";

      this.updateProgress(true, 4, `PowerPoint සකසමින්... (වැඩසටහන් ${acts.length})`);

      // --- SLIDE 1: OFFICIAL COVER SLIDE ---
      const coverTheme = this.pickThemeForDivision(selectedGn === "all" ? "akmeemana" : selectedGn, selectedThemeMode);
      const cover = pptx.addSlide();
      cover.background = { color: coverTheme.bg };
      cover.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.22, fill: { color: coverTheme.gold }, line: { type: "none" } });
      cover.addShape(pptx.ShapeType.roundRect, { x: 0.7, y: 0.75, w: 11.933, h: 2.35, rectRadius: 0.2, fill: { color: coverTheme.primary }, line: { color: coverTheme.gold, width: 2.5 } });
      cover.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය", { x: 1.0, y: 1.02, w: 11.333, h: 0.7, align: "center", fontFace: FONT, fontSize: 30, bold: true, color: "FFFFFF" });
      cover.addText("ප්‍රජා සංවර්ධන සභා මගින් සිදු කරන ලද වැඩසටහන්", { x: 1.0, y: 1.72, w: 11.333, h: 0.65, align: "center", fontFace: FONT, fontSize: 24, bold: true, color: coverTheme.goldLight });
      cover.addShape(pptx.ShapeType.roundRect, { x: 3.1, y: 2.82, w: 7.133, h: 0.62, rectRadius: 0.3, fill: { color: coverTheme.accent }, line: { color: coverTheme.gold, width: 1.8 } });
      const scopeLabel = selectedGn === "all" ? "සියලුම ග්‍රාම නිලධාරී වසම් ප්‍රගති වාර්තාව" : `${selectedGn} — වසම් ප්‍රගති වාර්තාව`;
      cover.addText(scopeLabel, { x: 3.2, y: 2.88, w: 6.933, h: 0.5, align: "center", fontFace: FONT, fontSize: 16, bold: true, color: "FFFFFF" });

      const uniqueGns = new Set(acts.map(a => a.gnNameSi || a.gnDivision).filter(Boolean)).size;
      const uniqueDays = new Set(acts.map(a => a.date).filter(Boolean)).size;
      const totalPhotos = acts.reduce((s, a) => s + (Array.isArray(a.photos) ? a.photos.length : 0), 0);
      const kpis = [
        { lbl: "ඇතුළත් වැඩසටහන්", val: String(acts.length) },
        { lbl: "ග්‍රාම නිලධාරී වසම්", val: String(uniqueGns) },
        { lbl: "ක්‍රියාකාරී දින", val: String(uniqueDays) },
        { lbl: "සත්‍යාපිත ඡායාරූප", val: totalPhotos.toLocaleString() }
      ];
      kpis.forEach((k, i) => {
        const kx = 0.7 + i * 3.04;
        cover.addShape(pptx.ShapeType.roundRect, { x: kx, y: 3.95, w: 2.82, h: 1.85, rectRadius: 0.16, fill: { color: coverTheme.cardBg }, line: { color: coverTheme.gold, width: 1.8 } });
        cover.addShape(pptx.ShapeType.roundRect, { x: kx + 0.14, y: 4.1, w: 2.54, h: 0.44, rectRadius: 0.2, fill: { color: coverTheme.primary }, line: { type: "none" } });
        cover.addText(k.lbl, { x: kx + 0.16, y: 4.14, w: 2.5, h: 0.36, align: "center", fontFace: FONT, fontSize: 12, bold: true, color: "FFFFFF" });
        cover.addText(k.val, { x: kx + 0.14, y: 4.72, w: 2.54, h: 0.85, align: "center", fontFace: FONT, fontSize: 32, bold: true, color: coverTheme.primaryDark });
      });

      cover.addShape(pptx.ShapeType.rect, { x: 0, y: 6.82, w: 13.333, h: 0.06, fill: { color: coverTheme.gold }, line: { type: "none" } });
      cover.addShape(pptx.ShapeType.rect, { x: 0, y: 6.88, w: 13.333, h: 0.62, fill: { color: coverTheme.primaryDark }, line: { type: "none" } });
      cover.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය", { x: 0.5, y: 6.96, w: 12.333, h: 0.44, align: "center", fontFace: FONT, fontSize: 15, bold: true, color: "FFFFFF" });

      // --- INDIVIDUAL ACTIVITY SLIDES ---
      for (let idx = 0; idx < acts.length; idx++) {
        const a = acts[idx];
        const t = this.pickThemeForDivision(a.gnNameSi || a.gnDivision, selectedThemeMode);
        const slide = pptx.addSlide();
        slide.background = { color: t.bg };

        // Top gold accent + primary header banner (Reference layout)
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 13.333, h: 0.12, fill: { color: t.gold }, line: { type: "none" } });
        slide.addShape(pptx.ShapeType.roundRect, { x: 0.35, y: 0.18, w: 12.633, h: 1.12, rectRadius: 0.18, fill: { color: t.primary }, line: { color: t.gold, width: 2 } });
        slide.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය", { x: 0.6, y: 0.24, w: 12.133, h: 0.44, align: "center", fontFace: FONT, fontSize: 20, bold: true, color: "FFFFFF" });
        slide.addText("ප්‍රජා සංවර්ධන සභා", { x: 0.6, y: 0.66, w: 12.133, h: 0.44, align: "center", fontFace: FONT, fontSize: 18, bold: true, color: t.goldLight });

        // Burgundy sub-ribbon pill
        slide.addShape(pptx.ShapeType.roundRect, { x: 3.65, y: 1.18, w: 6.033, h: 0.42, rectRadius: 0.22, fill: { color: t.accent }, line: { color: t.gold, width: 1.4 } });
        slide.addText("මගින් සිදු කරන ලද වැඩසටහන", { x: 3.75, y: 1.21, w: 5.833, h: 0.36, align: "center", fontFace: FONT, fontSize: 13.5, bold: true, color: "FFFFFF" });

        // Info Panels Row (3 panels normally; 4 panels ONLY if real participant count exists)
        const hasParticipants = a.participants && Number(a.participants) > 0;
        const infoPanels = [
          { label: "දිනය", value: this.formatSinhalaDate(a.date) },
          { label: "වැඩසටහන පැවැත්වූ වසම", value: a.gnNameSi || a.gnDivision || "-" },
          { label: "ක්ෂේත්‍රය", value: a.categoryNameSi || a.categoryName || "-" }
        ];
        if (hasParticipants) {
          infoPanels.push({ label: "සහභාගී පිරිස", value: String(a.participants) });
        }
        const totalW = 12.633;
        const gapI = 0.18;
        const cardW = (totalW - gapI * (infoPanels.length - 1)) / infoPanels.length;
        infoPanels.forEach((p, pi) => {
          const px = 0.35 + pi * (cardW + gapI);
          slide.addShape(pptx.ShapeType.roundRect, { x: px, y: 1.72, w: cardW, h: 0.96, rectRadius: 0.14, fill: { color: t.cardBg }, line: { color: t.gold, width: 1.6 } });
          slide.addShape(pptx.ShapeType.roundRect, { x: px + 0.12, y: 1.80, w: cardW - 0.24, h: 0.32, rectRadius: 0.15, fill: { color: t.primary }, line: { type: "none" } });
          slide.addText(p.label, { x: px + 0.14, y: 1.82, w: cardW - 0.28, h: 0.28, align: "center", fontFace: FONT, fontSize: 10.5, bold: true, color: "FFFFFF" });
          slide.addText(p.value, { x: px + 0.12, y: 2.18, w: cardW - 0.24, h: 0.44, align: "center", valign: "middle", fontFace: FONT, fontSize: p.value.length > 24 ? 11 : 12.5, bold: true, color: t.text, fit: "shrink" });
        });

        // Main Content — Left Panel (Description)
        slide.addShape(pptx.ShapeType.roundRect, { x: 0.35, y: 2.84, w: 6.18, h: 3.84, rectRadius: 0.16, fill: { color: t.cardBg }, line: { color: t.gold, width: 1.8 } });
        slide.addShape(pptx.ShapeType.roundRect, { x: 0.45, y: 2.94, w: 3.15, h: 0.42, rectRadius: 0.18, fill: { color: t.primary }, line: { color: t.gold, width: 1 } });
        slide.addText("වැඩසටහනේ විස්තරය", { x: 0.52, y: 2.97, w: 3.0, h: 0.36, align: "center", fontFace: FONT, fontSize: 12.5, bold: true, color: "FFFFFF" });

        const titleText = String(a.titleSi || a.title || "ප්‍රජා සංවර්ධන වැඩසටහන").trim();
        const descText = String(a.description || a.descriptionSi || titleText).trim();
        const descFontSize = descText.length > 420 ? 11 : (descText.length > 260 ? 12.5 : 14);
        slide.addText(titleText, { x: 0.52, y: 3.46, w: 5.84, h: 0.68, fontFace: FONT, fontSize: 13.5, bold: true, color: t.primaryDark, valign: "top", fit: "shrink" });
        slide.addShape(pptx.ShapeType.line, { x: 0.52, y: 4.16, w: 5.84, h: 0, line: { color: t.gold, width: 1 } });
        slide.addText(descText, { x: 0.52, y: 4.26, w: 5.84, h: 2.28, fontFace: FONT, fontSize: descFontSize, color: t.text, valign: "top", lineSpacingMultiple: 1.22, fit: "shrink" });

        // Main Content — Right Panel (Photographs)
        slide.addShape(pptx.ShapeType.roundRect, { x: 6.72, y: 2.84, w: 6.26, h: 3.84, rectRadius: 0.16, fill: { color: t.cardBg }, line: { color: t.gold, width: 1.8 } });
        slide.addShape(pptx.ShapeType.roundRect, { x: 6.82, y: 2.94, w: 6.06, h: 0.42, rectRadius: 0.18, fill: { color: t.primary }, line: { color: t.gold, width: 1 } });
        const rawPhotos = Array.isArray(a.photos) ? a.photos.slice(0, 6) : [];
        slide.addText(`ඡායාරූප එකතුව (${rawPhotos.length})`, { x: 6.9, y: 2.97, w: 5.9, h: 0.36, align: "center", fontFace: FONT, fontSize: 12.5, bold: true, color: "FFFFFF" });

        const loadedImgs = [];
        for (const p of rawPhotos) {
          const b64 = await this.fetchImageAsBase64(p);
          if (b64) loadedImgs.push(b64);
          else failedImages.push(`${a.id || idx + 1} (${a.gnNameSi || ""})`);
        }

        const photoArea = { x: 6.88, y: 3.48, w: 5.94, h: 3.06 };
        if (loadedImgs.length > 0) {
          const slots = this.getPhotoSlots(loadedImgs.length, photoArea);
          slots.forEach((slot, si) => {
            slide.addShape(pptx.ShapeType.roundRect, { x: slot.x, y: slot.y, w: slot.w, h: slot.h, rectRadius: 0.08, fill: { color: t.cardTint }, line: { color: t.primary, width: 1 } });
            slide.addImage({
              data: loadedImgs[si],
              x: slot.x + 0.03,
              y: slot.y + 0.03,
              w: slot.w - 0.06,
              h: slot.h - 0.06,
              sizing: { type: "contain", w: slot.w - 0.06, h: slot.h - 0.06 }
            });
          });
        } else {
          slide.addShape(pptx.ShapeType.roundRect, { x: photoArea.x, y: photoArea.y, w: photoArea.w, h: photoArea.h, rectRadius: 0.1, fill: { color: t.cardTint }, line: { color: "CBD5E1", width: 1 } });
          slide.addText("මෙම වැඩසටහන සඳහා ඡායාරූප ලබාගත නොහැකි විය / අමුණා නොමැත", { x: photoArea.x + 0.2, y: photoArea.y + 1.15, w: photoArea.w - 0.4, h: 0.7, align: "center", fontFace: FONT, fontSize: 12, color: t.muted });
        }

        // Bottom Footer (NO bottom-right slogan as requested)
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 6.84, w: 13.333, h: 0.05, fill: { color: t.gold }, line: { type: "none" } });
        slide.addShape(pptx.ShapeType.rect, { x: 0, y: 6.89, w: 13.333, h: 0.61, fill: { color: t.primaryDark }, line: { type: "none" } });
        slide.addText("අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය", { x: 1.5, y: 6.97, w: 10.333, h: 0.42, align: "center", fontFace: FONT, fontSize: 14, bold: true, color: "FFFFFF" });
        slide.addText(`${idx + 1} / ${acts.length}`, { x: 11.7, y: 7.0, w: 1.35, h: 0.36, align: "right", fontFace: FONT, fontSize: 11, bold: true, color: t.goldLight });

        const pct = Math.round(6 + ((idx + 1) / acts.length) * 88);
        this.updateProgress(true, pct, `PowerPoint ස්ලයිඩ් සකසමින්: ${idx + 1} / ${acts.length} (${a.gnNameSi || ""})`);
        // Yield to browser UI thread so page never freezes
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
      this.updateProgress(true, 35, `Word (.doc) ලේඛනය සකසමින්... (වැඩසටහන් ${acts.length})`);

      const wordHtml = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office"
      xmlns:w="urn:schemas-microsoft-com:office:word"
      xmlns="http://www.w3.org/TR/REC-html40" lang="si">
<head>
  <meta charset="UTF-8" />
  <title>${reportTitle}</title>
  <!--[if gte mso 9]>
  <xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml>
  <![endif]-->
  <style>
    @page Section1 { size: 595.3pt 841.9pt; margin: 36pt 36pt 42pt 36pt; }
    div.Section1 { page: Section1; }
    body { font-family: 'Noto Sans Sinhala', 'Iskoola Pota', sans-serif; color: #0F172A; background: #FFFFFF; font-size: 11pt; line-height: 1.5; }
    h1, h2, h3, h4 { color: #1E3A8A; font-weight: bold; }
    table { width: 100%; border-collapse: collapse; margin: 10pt 0; font-size: 10pt; }
    thead th, th { background-color: #1E3A8A; color: #FFFFFF; border: 1pt solid #1E3A8A; padding: 5pt 7pt; font-weight: bold; }
    tbody td, td { background-color: #FFFFFF; color: #0F172A; border: 1pt solid #94A3B8; padding: 5pt 7pt; }
    .report-program-block { border: 1pt solid #CBD5E1; padding: 10pt; margin-bottom: 12pt; page-break-inside: avoid; }
    .report-signatures { margin-top: 24pt; }
    img { max-width: 220pt; height: auto; }
  </style>
</head>
<body>
  <div class="Section1">
    ${reportDoc.innerHTML}
  </div>
</body>
</html>`;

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

      this.updateProgress(true, 100, `Word (.doc) ලේඛනය සාර්ථකව බාගත විය.`);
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
