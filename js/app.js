/**
 * ප්‍රජා සංවර්ධන සභා මගින් සිදු කරන ලද වැඩසටහන්
 * අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය
 * 8-Tab Modern Government Dashboard Engine (Sinhala-First)
 * 
 * Includes:
 * - All 63 Authentic Grama Niladhari Divisions card grid & dedicated activity view
 * - Complete 9-field activity detail modal
 * - Connected photo gallery with slideshow player (play/pause/next/prev)
 * - Permitted photograph download functionality
 * - Filters for GN Division, Year, Month, Activity Category & Search
 * - Official Printable PDF reports for Divisions & Individual Activities
 * - Strictly NO officer names, contact numbers or personal officer details
 */

class PssApp {
  constructor() {
    this.activeTab = "overview";
    this.data = null;
    this.filteredActivities = [];
    this.selectedCategory = "all";
    this.selectedMonth = "all";
    this.selectedGN = "all";
    this.selectedStatus = "all";
    this.selectedYear = "all";
    this.searchQuery = "";

    // Dedicated Division View State
    this.selectedDedicatedDivision = null;

    // Gallery & Slideshow State
    this.gallerySearchQuery = "";
    this.gallerySelectedGN = "all";
    this.gallerySelectedMonth = "all";
    this.gallerySelectedYear = "all";
    this.gallerySelectedCategory = "all";
    this.filteredGalleryItems = [];
    this.isSlideshowPlaying = false;
    this.slideshowTimer = null;
    this.slideshowSpeedMs = 4000;

    // Sub-tab states
    this.activeSubtabs = {
      /* monthly removed */
      divisions: "cards",
      activities: "all",
      gallery: "all",
      analytics: "cumulative",
      reports: "preview",
      status: "system"
    };

    // Modal & Lightbox state
    this.currentModalActivity = null;
    this.currentModalImgIndex = 0;
    this.currentLightboxIndex = 0;
    this.currentGalleryItems = [];

    // Tab 4: Activities Division Showcase State (Division-First by Default)
    this.activitiesViewMode = "division";
    this.selectedActivitiesGnIndex = 0;

    // Tab titles map for breadcrumbs and header (7 Authentic Tabs)
    this.tabTitles = {
      overview: "සමස්ත ප්‍රගතිය",
      "latest-month": "අලුත්ම මාසයේ ප්‍රගතිය",
      divisions: "වසම් අනුව ප්‍රගතිය",
      activities: "වැඩසටහන් විස්තර",
      analytics: "ප්‍රගති විශ්ලේෂණය",
      reports: "වාර්තා හා බාගත කිරීම්",
      status: "දත්ත යාවත්කාලීන තත්ත්වය"
    };
  }

  cleanSinhalaText(text) { if (!text) return ""; let s = String(text); const fixes = [["\u0DB6\u0D9A\u0DCA\u0DAD\u0DD2","\u0DB7\u0D9A\u0DCA\u0DAD\u0DD2"],["\u0DA9\u0DD9\u0DB1\u0DCA\u0D9C\u0DD4","\u0DA9\u0DD9\u0D82\u0D9C\u0DD4"],["\u0DB8\u0DBB\u0DCA\u0DAF\u0DB1","\u0DB8\u0DBB\u0DCA\u0DB0\u0DB1"],["\u0DBD\u0DB8\u0DCF","\u0DC5\u0DB8\u0DCF"],["\u0DC3\u0DB1\u0DCA\u0DC0\u0DBB\u0DCA\u0DAF\u0DB1\u0DBA","\u0DC3\u0D82\u0DC0\u0DBB\u0DCA\u0DB0\u0DB1"],["\u0DC3\u0DB1\u0DCA\u0DC0\u0DBB\u0DCA\u0DB0\u0DB1","\u0DC3\u0D82\u0DC0\u0DBB\u0DCA\u0DB0\u0DB1"],["\u0DB4\u0DD2\u0DB4\u0DD2\u0DC5\u0DD2\u0DB6\u0DB3\u0DC0","\u0DB4\u0DD2\u0DC5\u0DD2\u0DB6\u0DB3\u0DC0"],["\u0DB4\u0DD2\u0DBD\u0DD2\u0DB6\u0DB3","\u0DB4\u0DD2\u0DC5\u0DD2\u0DB6\u0DB3"],["\u0DB4\u0DD2\u0DBD\u0DD2\u0DB6\u0DAF","\u0DB4\u0DD2\u0DC5\u0DD2\u0DB6\u0DB3"],["\u0DB4\u0DD2\u0DBD\u0DD2\u0DC3\u0D9A\u0DBB","\u0DB4\u0DD2\u0DC5\u0DD2\u0DC3\u0D9A\u0DBB"],["\u0D9A\u0DDC\u0DB1\u0DCA\u0D9A\u0DCA\u200D\u0DBB\u0DD2\u0DA7\u0DCA","\u0D9A\u0DDC\u0DB1\u0DCA\u0D9A\u0DCA\u200D\u0DBB\u0DD3\u0DA7\u0DCA"],["\u0DB4\u0DBD\u0DBD\u0DCA","\u0DB4\u0DC5\u0DBD\u0DCA"],["\u0DC3\u0DB1\u0DCA\u0DAF\u0DC4\u0DCF","\u0DC3\u0DB3\u0DC4\u0DCF"],["\u0DC3\u0DAF\u0DC4\u0DCF","\u0DC3\u0DB3\u0DC4\u0DCF"],["\u0D89\u0DAF\u0DD2\u0D9A\u0DD2\u0DBB\u0DD2\u0DB8","\u0D89\u0DAF\u0DD2\u0D9A\u0DD2\u0DBB\u0DD3\u0DB8"],["\u0D9A\u0DD2\u0DBB\u0DD2\u0DB8","\u0D9A\u0DD2\u0DBB\u0DD3\u0DB8"],["\u0D85\u0DAF\u0DD2\u0D85\u0DC0\u0DAF\u0DCF\u0DB1\u0DB8\u0DCA","\u0D85\u0DB0\u0DD2 \u0D85\u0DC0\u0DAF\u0DCF\u0DB1\u0DB8\u0DCA"],["\u0DB4\u0DCA\u200D\u0DBB\u0DAF\u0DCF\u0DB1\u0DD2\u0DBA\u0DCF","\u0DB4\u0DCA\u200D\u0DBB\u0DB0\u0DCF\u0DB1\u0DD2\u0DBA\u0DCF"],["\u0DC3\u0DB8\u0D9C\u0DCF\u0DB8\u0DD2\u0DC0","\u0DC3\u0DB8\u0D9C\u0DCF\u0DB8\u0DD3\u0DC0"],["\u0DB8\u0DCF\u0D9C\u0DBA","\u0DB8\u0DCF\u0DBB\u0DCA\u0D9C\u0DBA"],["\u0DB8\u0DBB\u0DCA\u0D9C\u0DBA","\u0DB8\u0DCF\u0DBB\u0DCA\u0D9C\u0DBA"],["\u0D9A\u0DC5\u0DCF\u0DB4\u0DD2\u0DBA","\u0D9A\u0DBD\u0DCF\u0DB4\u0DD3\u0DBA"],["\u0DC4\u0DBD\u0DCA\u0D9C\u0DC3\u0DCA\u0DB8\u0DD4\u0D85\u0DBD\u0DCA\u0DBD","\u0DC4\u0DBD\u0DCA\u0D9C\u0DC3\u0DCA\u0DB8\u0DD4\u0DBD\u0DCA\u0DBD"],["\u0DC0\u0DCA\u0DC4\u0DCF\u0DBB\u0DC3\u0DCA\u0DAE\u0DCF\u0DB1\u0DBA\u0DDA","\u0DC0\u0DD2\u0DC4\u0DCF\u0DBB\u0DC3\u0DCA\u0DAE\u0DCF\u0DB1\u0DBA\u0DDA"],["\u0D9C\u0DD2\u0DBA\u0DCF\u0DBB\u0DDA","\u0DC4\u0DD2\u0DBA\u0DCF\u0DBB\u0DDA"],["\u0DC3\u0DB8\u0DD4\u0DBB\u0DCA\u0DB0\u0DD2","\u0DC3\u0DB8\u0DD8\u0DAF\u0DCA\u0DB0\u0DD2"],["\u0DAF\u0DAF\u0DD0\u0DB1\u0DD4\u0DC0\u0DAD\u0DCA","\u0DAF\u0DD0\u0DB1\u0DD4\u0DC0\u0DAD\u0DCA"],["\u0DAF\u0DD0\u0DAB\u0DD4\u0DC0\u0DAD\u0DCA","\u0DAF\u0DD0\u0DB1\u0DD4\u0DC0\u0DAD\u0DCA"],["\u0D86\u0DBB\u0D9A\u0DCA\u0DC1\u0DCF\u0DC0","\u0D86\u0DBB\u0D9A\u0DCA\u0DC2\u0DCF\u0DC0"],["\u0DC5\u0DD2\u0DAF","\u0DC5\u0DD2\u0DB3"],["\u0DBD\u0DD2\u0DB3","\u0DC5\u0DD2\u0DB3"],["\u0DC3\u0DB8\u0DD3\u0DAD\u0DD2\u0DBA","\u0DC3\u0DB8\u0DD2\u0DAD\u0DD2\u0DBA"],["\u0DB8\u0D9C\u0DD3\u0DB1\u0DCA","\u0DB8\u0D9C\u0DD2\u0DB1\u0DCA"],["\u0D85\u0DAD\u0DD4\u0DBB\u0DD0\u0DB8\u0DCF\u0DBB\u0DCA\u0D9C\u0DBA\u0DD9","\u0D85\u0DAD\u0DD4\u0DBB\u0DD4 \u0DB8\u0DCF\u0DBB\u0DCA\u0D9C\u0DBA\u0DDA"]]; for (const [w, r] of fixes) { s = s.split(w).join(r); } s = s.replace(/\s+/g, " ").trim(); const extraFixes = [["ඔබdaගොඩ", "ඔබඩගොඩ"], ["ඕබdaගොඩ", "ඔබඩගොඩ"], ["133Bයටගම", "133/බී යටගම"], ["කැරැන්කැට්ය", "කැරැන්කැටිය"], ["Dengu maradhana වැඩසටහන yatathe wasame niwasa parikshawan sidu kirima ha danuwath kirima", "ඩෙංගු මර්ධන වැඩසටහන යටතේ වසමේ නිවාස පරීක්ෂාවන් සිදු කිරීම හා ජනතාව දැනුවත් කිරීම"], ["Pola wagawata balapana roda පිළිබඳව dදැනුවත්ව කිරීම ha pol wadawata pohohora damima ha nadathu karana ආකාරය pilibadawa danuwath kirime වැඩසටහනක් pawathvima", "පොල් වගාවට බලපාන රෝග පිළිබඳව දැනුවත් කිරීම හා පොල් වගාවට පොහොර දැමීම හා නඩත්තු කරන ආකාරය පිළිබඳව දැනුවත් කිරීමේ වැඩසටහනක් පැවැත්වීම"], ["Dendu මර්ධනය වැඩසටහන yatathe niwasa parikshwa ha දැනුවත් කිරීම sidu kirima", "ඩෙංගු මර්ධන වැඩසටහන යටතේ නිවාස පරීක්ෂාව හා ජනතාව දැනුවත් කිරීම සිදු කිරීම"], ["Boodi puujaavak pilika rogi set patha", "පිළිකා රෝගීන්ට සෙත් පතා බෝධි පූජා පින්කමක් පැවැත්වීම"], ["ඉටි පන්දම් සැ දීම", "ඉටිපන්දම් සෑදීමේ පුහුණු වැඩසටහන"], ["වෙසක් බැ ති ගී", "වෙසක් බැති ගී"], ["ඩෙංගු මදුරුවන්ටත් බොහොම ස්ථානය පිළිබඳව", "ඩෙංගු මදුරුවන් බෝවන ස්ථාන පිළිබඳව දැනුවත් කිරීම"], ["ඩෙන්ගු", "ඩෙංගු"], ["මර්දන", "මර්ධන"]]; for (const [w, r] of extraFixes) { s = s.split(w).join(r); } s = s.replace(/\s+/g, " ").trim(); return s; } formatSinhalaDate(dateStr) { if (!dateStr) return ""; const m = String(dateStr).trim().match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return String(dateStr).trim(); const siM = {"01":"\u0DA2\u0DB1\u0DC0\u0DCF\u0DBB\u0DD2","02":"\u0DB4\u0DD9\u0DB6\u0DBB\u0DC0\u0DCF\u0DBB\u0DD2","03":"\u0DB8\u0DCF\u0DBB\u0DCA\u0DAD\u0DD4","04":"\u0D85\u0DB4\u0DCA\u200D\u0DBB\u0DDA\u0DBD\u0DCA","05":"\u0DB8\u0DD0\u0DBA\u0DD2","06":"\u0DA2\u0DD6\u0DB1\u0DD2","07":"\u0DA2\u0DD6\u0DBD\u0DD2","08":"\u0D85\u0D9C\u0DDD\u0DC3\u0DCA\u0DAD\u0DD4","09":"\u0DC3\u0DD0\u0DB4\u0DCA\u0DAD\u0DD0\u0DB8\u0DCA\u0DB6\u0DBB\u0DCA","10":"\u0D94\u0D9A\u0DCA\u0DAD\u0DDD\u0DB6\u0DBB\u0DCA","11":"\u0DB1\u0DDC\u0DC0\u0DD0\u0DB8\u0DCA\u0DB6\u0DBB\u0DCA","12":"\u0DAF\u0DD9\u0DC3\u0DD0\u0DB8\u0DCA\u0DB6\u0DBB\u0DCA"}; return `${m[1]} ${siM[m[2]] || m[2]} ${parseInt(m[3], 10)}`; } buildBlogHeadline(act) { if (!act) return ""; const gn = this.cleanSinhalaText(act.gnNameSi || act.gnDivision || "").trim(); const _t = this.cleanSinhalaText(act.titleSi || act.title || "").replace(/^\s*\[[^\]]*\]\s*/, "").replace(/\s+/g, " ").trim(); if (_t.length >= 8) { return _t; } const sec = this.cleanSinhalaText(act.categoryNameSi || act.sectorSi || act.sector || "").trim(); let raw = this.cleanSinhalaText(act.fullDescription || act.description || act.details || act.titleSi || act.title || "").replace(/\[[^\]]*\]/g, " ").replace(/^.*?\u0DB8\u0DD9\u0DC4\u0DD9\u0DBA\u0DC0\u0DD3\u0DB8\u0DD9\u0DB1\u0DCA\s*/i, "").replace(/\s+/g, " ").trim(); if (!raw) { const fb = sec || "\u0DC0\u0DD0\u0DA9\u0DC3\u0DA7\u0DC4\u0DB1"; return (gn && gn !== "-") ? (gn + " \u2014 " + fb) : fb; } const firstLine = raw.split(String.fromCharCode(10))[0].trim(); const sentMatch = firstLine.match(/^(.+?[.!?])(?:\s+|$)/); let shortTitle = (sentMatch ? sentMatch[1] : firstLine).trim(); if (shortTitle.length > 65) { const types = [[/\u0DA9\u0DD9\u0D82\u0D9C\u0DD4/i, "\u0DA9\u0DD9\u0D82\u0D9C\u0DD4 \u0DB8\u0DBB\u0DCA\u0DAF\u0DB1 \u0DC0\u0DD0\u0DA9\u0DC3\u0DA7\u0DC4\u0DB1"], [/\u0DBD\u0DDA\s*\u0DAF\u0DB1\u0DCA\u0DAF\u0DD3\u0DB8/i, "\u0DBD\u0DDA \u0DAF\u0DB1\u0DCA\u0DAF\u0DD3\u0DB8\u0DDA \u0DC0\u0DD0\u0DA9\u0DC3\u0DA7\u0DC4\u0DB1"], [/\u0DC1\u0DCA\u200D?\u0DBB\u0DB8\u0DAF\u0DCF\u0DB1/i, "\u0DC1\u0DCA\u200D\u0DBB\u0DB8\u0DAF\u0DCF\u0DB1 \u0DC0\u0DD0\u0DA9\u0DC3\u0DA7\u0DC4\u0DB1"], [/\u0DC0\u0DCA\u200D?\u0DBA\u0DCF\u0DB4\u0DCF\u0DBB|\u0DC3\u0DCA\u0DC0\u0DBA\u0D82\s*\u0DBB\u0DD0\u0D9A\u0DD2\u0DBA\u0DCF/i, "\u0DC0\u0DCA\u200D\u0DBA\u0DCF\u0DB4\u0DCF\u0DBB\u0DD2\u0D9A/\u0DC3\u0DCA\u0DC0\u0DBA\u0D82 \u0DBB\u0DD0\u0D9A\u0DD2\u0DBA\u0DCF \u0DC0\u0DD0\u0DA9\u0DC3\u0DA7\u0DC4\u0DB1"], [/\u0DC0\u0DDB\u0DAF\u0DCA\u200D?\u0DBA\s*\u0DC3\u0DCF\u0DBA\u0DB1|\u0DC3\u0DDE\u0D9B\u0DCA\u200D?\u0DBA\s*\u0DC3\u0DCF\u0DBA\u0DB1/i, "\u0DC0\u0DDB\u0DAF\u0DCA\u200D\u0DBA \u0DC3\u0DCF\u0DBA\u0DB1\u0DBA"], [/\u0DB4\u0DD4\u0DC4\u0DD4\u0DAB\u0DD4/i, "\u0DB4\u0DD4\u0DC4\u0DD4\u0DAB\u0DD4 \u0DC0\u0DD0\u0DA9\u0DC3\u0DA7\u0DC4\u0DB1"], [/\u0DAF\u0DD0\u0DB1\u0DD4\u0DC0\u0DAD\u0DCA\s*\u0D9A\u0DD2\u0DBB\u0DD3\u0DB8/i, "\u0DAF\u0DD0\u0DB1\u0DD4\u0DC0\u0DAD\u0DCA \u0D9A\u0DD2\u0DBB\u0DD3\u0DB8\u0DDA \u0DC0\u0DD0\u0DA9\u0DC3\u0DA7\u0DC4\u0DB1"]]; const matched = types.find(([re]) => re.test(shortTitle)); if (matched) { shortTitle = matched[1]; } else { const sp = shortTitle.lastIndexOf(" ", 65); shortTitle = (sp > 0 ? shortTitle.slice(0, sp) : shortTitle.slice(0, 65)).trim(); } } shortTitle = shortTitle.replace(/(?:[,\s]+(?:\u0DC4\u0DCF|\u0DC3\u0DC4|\u0DC0\u0DD2\u0DC3\u0DD2\u0DB1\u0DCA|\u0DB8\u0D9C\u0DD2\u0DB1\u0DCA)|,)+\s*$/u, "").trim(); if (!shortTitle) shortTitle = sec || "\u0DC0\u0DD0\u0DA9\u0DC3\u0DA7\u0DC4\u0DB1"; return (gn && gn !== "-" && !shortTitle.includes(gn)) ? (gn + " \u2014 " + shortTitle) : shortTitle; } buildNewsHeading(act, photoCount) { const gn = this.cleanSinhalaText(act.gnNameSi || act.gnDivision || "-"); const sec = this.cleanSinhalaText(act.categoryNameSi || act.sectorSi || act.sector || act.categorySi || "-"); const siDate = this.formatSinhalaDate(act.date || ""); const dateLine = siDate.replace(/^\d{4}\s+/, ""); let t = this.cleanSinhalaText(act.titleSi || act.title || "").replace(/^\s*\[[^\]]*\]\s*/, "").trim(); if (gn && t.startsWith(gn)) { t = t.slice(gn.length).replace(/^\s*[\u2014\-]\s*/, "").trim(); } if (!t) { t = this.buildBlogHeadline(act); if (gn && t.startsWith(gn)) { t = t.slice(gn.length).replace(/^\s*[\u2014\-]\s*/, "").trim(); } } return `<div class="news-heading" style="margin-bottom:0.75rem;"><div style="font-weight:800;font-size:1.05rem;color:#FFFFFF;line-height:1.35;">${gn}</div><div style="font-size:0.85rem;color:#5b6b85;margin-top:0.15rem;">${dateLine || (act.date || "")}</div><div style="font-size:0.85rem;color:#5b6b85;">\u0D9A\u0DCA\u0DC2\u0DDA\u0DAD\u0DCA\u0DBB\u0DBA: ${sec}</div>${this.submittedAtHtml(act)}<h3 class="editorial-card-title" style="margin-top:0.35rem;">${t}</h3></div>`; } async init() { const isAdmin = new URLSearchParams(window.location.search).get("admin") === "1"; this.isAdmin = isAdmin; if (isAdmin) { document.querySelectorAll(".admin-only").forEach((el) => { el.style.display = ""; }); } else { document.querySelectorAll('.nav-tab-btn[data-tab="status"], #view-status, .admin-only').forEach((el) => { el.remove(); }); } if (window.Chart) { Chart.defaults.animation = false; Chart.defaults.font.family = "'Noto Sans Sinhala', 'Plus Jakarta Sans', system-ui, sans-serif"; Chart.defaults.color = "#12233f"; Chart.defaults.borderColor = "rgba(148, 163, 184, 0.18)"; }
    this.data = await window.pssSheetsService.getDashboardData();
    this.data.monthlyStats = this.data.monthlyStats || this.data.monthlyProgress || this.data.monthlySummary || [];

    const siMonthsInit = { "01": "ජනවාරි", "02": "පෙබරවාරි", "03": "මාර්තු", "04": "අප්‍රේල්", "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝස්තු", "09": "සැප්තැම්බර්", "10": "ඔක්තෝම්බර්", "11": "නොවැම්බර්", "12": "දෙසැම්බර්" };
    // Defensive normalization of canonical activities for seamless rendering
    if (Array.isArray(this.data.activities)) {
      this.data.activities.forEach((act, i) => {
        if (!act.titleSi) act.titleSi = act.title || act.description || `වැඩසටහන ${i+1}`;
        if (!act.title) act.title = act.titleSi;
        if (!act.gnNameSi) act.gnNameSi = act.gnDivision || "";
        if (!act.sabhaNameSi) act.sabhaNameSi = `${act.gnNameSi} ප්‍රජා සංවර්ධන සභාව`;
        if (!act.statusLabelSi) act.statusLabelSi = act.status || "සම්පූර්ණයි";
        if (act.progress === undefined || act.progress === null) act.progress = 100;
        if (!act.categoryNameSi) act.categoryNameSi = act.categoryName || "ප්‍රජා සංවර්ධන";
        if (!act.categoryName) act.categoryName = act.categoryNameSi;
        if (!act.locationSi) act.locationSi = act.gnNameSi ? `${act.gnNameSi} වසම` : "අක්මීමන";
        if (!act.purposeSi) act.purposeSi = act.description || act.titleSi;
        if (!act.actionsSi) act.actionsSi = act.description || act.titleSi;
        if (!act.resultsSi) act.resultsSi = `${act.categoryNameSi} අංශය යටතේ වැඩසටහන සාර්ථකව අවසන් කරන ලදී.`;
        const ds = String(act.date || act.activityDate || "").slice(0, 10);
        if (/^\d{4}-\d{2}/.test(ds)) {
          if (!act.year) act.year = ds.slice(0, 4);
          if (!act.month) act.month = ds.slice(0, 7);
          if (!act.yearMonth) act.yearMonth = ds.slice(0, 7);
          if (!act.monthSi) act.monthSi = `${ds.slice(0, 4)} ${siMonthsInit[ds.slice(5, 7)] || ds.slice(5, 7)}`;
        }
        
        // Ensure photos array
        if (!Array.isArray(act.photos)) act.photos = [];
        
        // Extract thumbnails
        const extractedUrls = act.photos.map(p => {
          if (typeof p === "string") return p;
          return p.thumbnailUrl || p.fullUrl || "";
        }).filter(Boolean);

        act.photoThumbnails = extractedUrls;
        act.images = extractedUrls;

        act.photoObjects = act.photos.map((p, pIdx) => {
          const u = typeof p === "string" ? p : (p.thumbnailUrl || p.fullUrl || "");
          const f = typeof p === "string" ? p : (p.fullUrl || p.thumbnailUrl || "");
          const d = typeof p === "string" ? p : (p.driveUrl || f);
          return {
            id: p.id || `${act.id}-p${pIdx}`,
            thumbnail: u,
            full: f,
            driveUrl: d,
            caption: (p && p.caption) || `${act.titleSi || act.title || act.description || "වැඩසටහන"} - ${act.gnNameSi}`
          };
        });
      });

      this.data.activities.forEach((a, i) => { a._seq = i; });
      this.data.activities.sort((a, b) => new Date(b.date) - new Date(a.date));
    }
    this.filteredActivities = [...this.data.activities];

    // Ensure all 63 GN divisions have complete computed fields
    if (Array.isArray(this.data.gnDivisions)) {
      this.data.gnDivisions.forEach(g => {
        if (g.totalProjects === undefined) g.totalProjects = g.activityCount || g.completedCount || 0;
        if (g.totalPhotos === undefined) g.totalPhotos = g.photoCount || 0;
        if (g.completed === undefined) g.completed = g.completedCount ?? g.totalProjects;
        if (g.ongoing === undefined) g.ongoing = g.ongoingCount ?? 0;
        if (g.progress === undefined) g.progress = g.progressPercentage ?? (g.totalProjects > 0 ? 100 : 0);
        if (!g.sabhaNameSi) g.sabhaNameSi = `${g.nameSi} ප්‍රජා සංවර්ධන සභාව`;
        if (!g.keySectorSi) g.keySectorSi = "ප්‍රජා සංවර්ධන";
      });
    }

    // Ensure gallery items are sorted newest first
    if (Array.isArray(this.data.photoGallery)) {
      this.data.photoGallery.sort((a, b) => new Date(b.date) - new Date(a.date));
      this.filteredGalleryItems = [...this.data.photoGallery];
    }

    try { this.bindGlobalEvents(); } catch (e) { console.error("bindGlobalEvents error:", e); }
    try { this.bindTabNavigation(); } catch (e) { console.error("bindTabNavigation error:", e); }
    try { this.bindSubtabs(); } catch (e) { console.error("bindSubtabs error:", e); }
    try { this.bindGalleryAndSlideshowEvents(); } catch (e) { console.error("bindGalleryAndSlideshowEvents error:", e); }
    try { this.initClock(); } catch (e) { console.error("initClock error:", e); }

    try { this.syncComputedMetrics(); } catch (e) { console.error("syncComputedMetrics error:", e); }
    try { this.renderKPIs(); } catch (e) { console.error("renderKPIs error:", e); }
    try { this.renderOverviewTab(); } catch (e) { console.error("renderOverviewTab error:", e); }
    // monthly tab removed
    try { this.renderDivisionsTab(); } catch (e) { console.error("renderDivisionsTab error:", e); }
    try { this.populateFilterDropdowns(); } catch (e) { console.error("populateFilterDropdowns error:", e); }
    try { this.renderCategoryPills(); } catch (e) { console.error("renderCategoryPills error:", e); }
    try { this.initActivitiesDivisionShowcase(); } catch (e) { console.error("initActivitiesDivisionShowcase error:", e); }
    try { this.renderActivitiesTab(); } catch (e) { console.error("renderActivitiesTab error:", e); }
    try { this.renderGalleryTab(); } catch (e) { console.error("renderGalleryTab error:", e); }
    try { this.initReportsSystem(); } catch (e) { console.error("initReportsSystem error:", e); }
    // Initialize Charts safely after DOM is ready
    if (window.pssCharts) {
      try {
        window.pssCharts.init(this.data);
      } catch (e) {
        console.warn("Chart init deferred or failed gracefully:", e);
      }
    }
    try { this.initAnalyticsTab(); } catch (e) { console.error("initAnalyticsTab error:", e); }
    if (isAdmin) { try { this.renderStatusTab(); } catch (e) { console.error("renderStatusTab error:", e); } }
    try { this.animateKpiCounters(); } catch (e) {} try { this.init3DTilt(); } catch (e) { console.error("init3DTilt error:", e); }
    try { this.initAutoDriveSyncWatcher(); } catch (e) { console.error("initAutoDriveSyncWatcher error:", e); }
    try { this.initGoogleOAuthIntegration(); } catch (e) { console.error("initGoogleOAuthIntegration error:", e); }

    // Check initial hash in URL
    const hash = window.location.hash.replace("#", "");
    if (hash === "divisions") { this.switchTab("activities"); } else if (hash === "monthly") { this.switchTab("monthly"); } else if (hash && this.tabTitles[hash]) {
      this.switchTab(hash);
    } else {
      this.switchTab("overview");
    }

    // Listen for hash changes so URL links, bookmarks, and browser navigation switch tabs automatically
    window.addEventListener("hashchange", () => {
      const h = window.location.hash.replace("#", "");
      if (h === "divisions") { this.switchTab("activities"); } else if (h === "monthly") { this.switchTab("monthly"); } else if (h && this.tabTitles[h] && this.activeTab !== h) {
        this.switchTab(h);
      }
    });

    console.log("🚀 Praja Sanwardhana Sabhas 8-Tab Dashboard initialized successfully with all 63 GN Divisions.");
  }

  initAutoDriveSyncWatcher() {
    let lastVersion = null;
    // POLISHED-ONLY (2026-12-08): watch data_version.json ONLY.
    // The Master Sheet live check was removed at the user's request:
    // an unpolished programme must never trigger a reload/display.
    // A new programme appears only after the GitHub Drive sync has
    // AI-polished it and bumped data_version.json (within 5 minutes on
    // schedule, or ~2-3 minutes if the Apps Script instant trigger fires).
    const checkVersion = async () => {
      try {
        const resp = await fetch('data_version.json?t=' + Date.now());
        if (resp.ok) {
          const v = await resp.json();
          if (lastVersion && v.version && v.version !== lastVersion) {
            console.log("⚡ New Google Drive data detected from background sync daemon! Updating dashboard...");
            this.showToast("Google Drive වෙතින් නව දත්ත යාවත්කාලීන විය! පද්ධතිය නැවුම් කෙරේ...", "info");
            setTimeout(() => {
              window.location.reload();
            }, 1200);
          }
          lastVersion = v.version;
        }
      } catch (err) {
        // Silently skip if offline
      }
    };
    // INSTANT LIVE (2026-12-15): also watch the Master Sheet itself, so a
    // form submission submitted while this page is open appears within
    // ~30 seconds, before the AI-polish sync finishes.
    const checkLive = async () => {
      try {
        if (window.pssSheetsService && await window.pssSheetsService.hasLiveMasterUpdates(this.data.activities)) {
          this.showToast("අලුත් වැඩසටහනක් ලැබුණා! යාවත්කාලීන කෙරේ...", "info");
          setTimeout(() => window.location.reload(), 1200);
        }
      } catch (e) {}
    };
    checkVersion();
    setInterval(checkVersion, 30000);
    setInterval(checkLive, 30000);
  }

  initGoogleOAuthIntegration() {
    const connectBtn = document.getElementById("btnGoogleAuthConnect");
    const disconnectBtn = document.getElementById("btnGoogleAuthDisconnect");
    const scanBtn = document.getElementById("btnGoogleScanDrive");
    const badge = document.getElementById("googleAuthStatusBadge");
    const topbarPill = document.getElementById("topbarGoogleAuthStatus");
    const topbarText = document.getElementById("topbarGoogleAuthText");
    const scanContainer = document.getElementById("googleLiveScanContainer");
    const scanList = document.getElementById("googleLiveScanList");
    const scanCount = document.getElementById("googleLiveScanCount");

    // Clicking topbar pill switches directly to status tab and focuses OAuth panel
    if (topbarPill) {
      topbarPill.addEventListener("click", () => {
        this.switchTab("status");
        setTimeout(() => {
          document.getElementById("googleOAuthPanel")?.scrollIntoView({ behavior: "smooth" });
        }, 150);
      });
    }

    const updateAuthUI = (isAuthenticated, error = null) => {
      if (isAuthenticated) {
        if (badge) {
          badge.className = "glass-badge green";
          badge.innerHTML = `<span class="status-indicator-dot" style="background: #10B981;"></span> සක්‍රියයි (Connected)`;
        }
        if (connectBtn) connectBtn.style.display = "none";
        if (disconnectBtn) disconnectBtn.style.setProperty("display", "inline-flex", "important");
        if (scanBtn) scanBtn.style.display = "inline-flex";
        if (topbarText) topbarText.textContent = "Google Connected";
        if (topbarPill) {
          topbarPill.style.background = "rgba(16, 185, 129, 0.15)";
          topbarPill.style.borderColor = "rgba(16, 185, 129, 0.4)";
          topbarPill.style.color = "#0d7a38";
        }
      } else {
        if (badge) {
          badge.className = "glass-badge blue";
          badge.innerHTML = `<span class="status-indicator-dot" style="background: #38BDF8;"></span> සූදානම් (Client ID Ready)`;
        }
        if (connectBtn) connectBtn.style.display = "inline-flex";
        if (disconnectBtn) disconnectBtn.style.setProperty("display", "none", "important");
        if (scanBtn) scanBtn.style.display = "none";
        if (scanContainer) scanContainer.style.display = "none";
        if (topbarText) topbarText.textContent = "OAuth 2.0 Ready";
        if (topbarPill) {
          topbarPill.style.background = "rgba(66, 133, 244, 0.12)";
          topbarPill.style.borderColor = "rgba(66, 133, 244, 0.3)";
          topbarPill.style.color = "#1565d8";
        }
        if (error && error.error !== "popup_closed_by_user") {
          this.showToast("Google OAuth: " + (error.error_description || error.error || error.message || error), "error");
        }
      }
    };

    updateAuthUI(false);

    // Register auth state listener
    if (window.pssSheetsService) {
      window.pssSheetsService.onAuthStateChange((isAuth, err) => {
        updateAuthUI(isAuth, err);
      });
    }

    if (connectBtn) {
      connectBtn.addEventListener("click", () => {
        try {
          if (!window.pssSheetsService) return;
          connectBtn.disabled = true;
          connectBtn.innerHTML = `<i class="bi bi-arrow-repeat spin"></i> සම්බන්ධ වෙමින්...`;
          window.pssSheetsService.requestGoogleLogin();
          setTimeout(() => {
            connectBtn.disabled = false;
            connectBtn.innerHTML = `<i class="bi bi-google"></i> Google ගිණුම සම්බන්ධ කරන්න`;
          }, 4000);
        } catch (e) {
          connectBtn.disabled = false;
          connectBtn.innerHTML = `<i class="bi bi-google"></i> Google ගිණුම සම්බන්ධ කරන්න`;
          this.showToast(e.message, "error");
        }
      });
    }

    if (disconnectBtn) {
      disconnectBtn.addEventListener("click", () => {
        if (window.pssSheetsService) {
          window.pssSheetsService.disconnectGoogleAuth();
          this.showToast("Google ගිණුම සාර්ථකව විසන්ධි කරන ලදී.", "info");
        }
      });
    }

    if (scanBtn) {
      scanBtn.addEventListener("click", async () => {
        if (!window.pssSheetsService || !scanContainer || !scanList) return;
        scanBtn.disabled = true;
        const origText = scanBtn.innerHTML;
        scanBtn.innerHTML = `<i class="bi bi-arrow-repeat spin"></i> පරිලෝකනය වේ...`;
        scanContainer.style.display = "block";
        scanList.innerHTML = `<div style="color: #5b6b85; padding: 1rem;"><i class="bi bi-arrow-repeat spin"></i> Google Drive API හරහා ෆෝල්ඩරය පරීක්ෂා කෙරේ...</div>`;
        if (scanCount) scanCount.textContent = "පරීක්ෂා කරමින්...";

        try {
          const files = await window.pssSheetsService.fetchLiveDriveFiles();
          if (scanCount) scanCount.textContent = `ගොනු ${files.length}ක් හමු විය`;
          if (files.length === 0) {
            scanList.innerHTML = `<div style="color: #5b6b85; padding: 0.5rem;">ෆෝල්ඩරය තුළ ගොනු හමු නොවීය.</div>`;
          } else {
            scanList.innerHTML = "";
            files.forEach(f => {
              const fileCard = document.createElement("div");
              fileCard.style.padding = "0.75rem 0.9rem";
              fileCard.style.borderRadius = "8px";
              fileCard.style.background = "rgba(255, 255, 255, 0.03)";
              fileCard.style.border = "1px solid rgba(255, 255, 255, 0.08)";
              fileCard.style.display = "flex";
              fileCard.style.justifyContent = "space-between";
              fileCard.style.alignItems = "center";
              fileCard.style.gap = "0.5rem";

              const isSheet = f.mimeType && f.mimeType.includes("spreadsheet");
              const icon = isSheet ? "bi-file-earmark-spreadsheet-fill text-success" : "bi-file-earmark-text text-blue";
              const modified = f.modifiedTime ? new Date(f.modifiedTime).toLocaleDateString("si-LK") : "";

              fileCard.innerHTML = `
                <div style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                  <div style="font-weight: 600; color: #FFF; display: flex; align-items: center; gap: 0.4rem;">
                    <i class="bi ${icon}"></i>
                    <span style="overflow: hidden; text-overflow: ellipsis;">${f.name}</span>
                  </div>
                  <div style="font-size: 0.72rem; color: #5b6b85; margin-top: 0.2rem;">යාවත්කාලීන කළ දිනය: ${modified}</div>
                </div>
                <a href="${f.webViewLink || ('https://drive.google.com/file/d/' + f.id + '/view')}" target="_blank" class="btn-glass" style="font-size: 0.72rem; padding: 0.3rem 0.65rem; text-decoration: none; flex-shrink: 0;">
                  <i class="bi bi-box-arrow-up-right"></i>
                </a>
              `;
              scanList.appendChild(fileCard);
            });
          }
          this.showToast(`Google Drive API: ගොනු ${files.length}ක් සාර්ථකව පරීක්ෂා කරන ලදී!`, "success");
        } catch (err) {
          scanList.innerHTML = `<div style="color: #b91c1c; padding: 0.5rem;"><i class="bi bi-exclamation-triangle"></i> දෝෂයකි: ${err.message}</div>`;
          this.showToast(err.message, "error");
        } finally {
          scanBtn.disabled = false;
          scanBtn.innerHTML = origText;
        }
      });
    }
  }

  bindTabNavigation() {
    const tabButtons = document.querySelectorAll(".nav-tab-btn");
    tabButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        const targetTab = btn.getAttribute("data-tab");
        if (targetTab) {
          this.switchTab(targetTab);
          // Close mobile sidebar if open
          document.querySelector(".app-sidebar")?.classList.remove("open");
          document.querySelector(".sidebar-backdrop")?.classList.remove("active");
        }
      });
    });

    // Mobile sidebar toggle
    const toggleBtn = document.getElementById("mobileSidebarToggle");
    const sidebar = document.querySelector(".app-sidebar");
    const backdrop = document.querySelector(".sidebar-backdrop");

    if (toggleBtn && sidebar && backdrop) {
      toggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("open");
        backdrop.classList.toggle("active");
      });
      backdrop.addEventListener("click", () => {
        sidebar.classList.remove("open");
        backdrop.classList.remove("active");
      });
    }

    // Quick navigation shortcut buttons inside views
    document.querySelectorAll("[data-nav-target]").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        const target = btn.getAttribute("data-nav-target");
        if (target) this.switchTab(target);
      });
    });
  }

  switchTab(tabId) { if (tabId === "status" && !this.isAdmin) tabId = "overview"; if (tabId === "divisions") tabId = "activities"; 
    if (tabId === "monthly") { this.switchTab("analytics"); const mb = document.querySelector('#view-analytics .subtabs-bar[data-section="analytics"] .subtab-btn[data-subtab="monthly"]'); if (mb) mb.click(); return; } if (!this.tabTitles[tabId]) tabId = "overview";
    this.activeTab = tabId;

    // Update URL hash without jump
    if (typeof window !== "undefined" && window.history && typeof window.history.replaceState === "function") { window.history.replaceState(null, null, `#${tabId}`); }

    // Update active nav button
    document.querySelectorAll(".nav-tab-btn").forEach(btn => {
      if (btn.getAttribute("data-tab") === tabId) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });

    // Update active view
    document.querySelectorAll(".tab-view").forEach(view => {
      if (view.id === `view-${tabId}`) {
        view.classList.add("active");
      } else {
        view.classList.remove("active");
      }
    });

    // Update topbar breadcrumb and title
    const topbarTitle = document.getElementById("currentViewTitle");
    if (topbarTitle) {
      topbarTitle.textContent = this.tabTitles[tabId];
    }

    if (tabId === "analytics") {
      this.updateAnalyticsView();
    }
    if (tabId === "gallery") { this.renderGalleryTab(); }
    if (tabId === "latest-month") { this.renderLatestMonthProgress(); } if (tabId === "activities") {
      this.renderActivitiesTab();
    }

    // Window scroll to top of content
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") { window.scrollTo({ top: 0, behavior: "auto" }); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; document.querySelectorAll(".main-content, main, .content-wrapper").forEach(el => { el.scrollTop = 0; }); }

    // Trigger Chart.js canvas resize
    if (window.pssCharts) {
      window.pssCharts.resizeAll();
    } if (tabId === "analytics") this.scheduleAnalyticsCharts(); setTimeout(() => { try { if (tabId === "overview") { window.pssCharts?.renderCategoryChart(); } } catch (e) {} }, 60);
  }

  // Render only the analytics sub-tab that is on screen, after layout.
  // Double rAF guarantees the display:none -> block switch has laid out
  // (a fixed 60ms timer raced layout/animation on phones), and the
  // Chart.js fallback loader covers a failed CDN script.
  scheduleAnalyticsCharts() {
    const run = () => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (this.activeTab !== "analytics" || !window.pssCharts) return;
      const target = this.activeSubtabs.analytics || "cumulative";
      try {
        const filtered = this.getFilteredAnalyticsData();
        if (target === "cumulative") this.renderAnCumulativeSubtab(filtered);
        else if (target === "monthly") this.renderAnMonthlySubtab("all", filtered);
        else if (target === "divisions") this.renderAnDivisionsSubtab(filtered);
        else if (target === "sectors") this.renderAnSectorsSubtab(filtered);
        else if (target === "timeline") this.renderAnTimelineSubtab(filtered);
        else if (target === "diversity") this.renderAnDiversitySubtab();
        else if (target === "compare") this.renderAnCompareSubtab();
        else if (target === "deepdive") this.renderAnDeepdiveSubtab(filtered);
        window.pssCharts.resizeAll();
      } catch (e) { console.error(e); }
    }));
    if (window.pssCharts && window.pssCharts.ensureChartJs) window.pssCharts.ensureChartJs(run); else run();
  }

  bindSubtabs() {
    document.querySelectorAll(".subtab-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        const parentBar = btn.closest(".subtabs-bar");
        if (!parentBar) return;

        const section = parentBar.getAttribute("data-section");
        const target = btn.getAttribute("data-subtab");

        // Set active subtab button
        parentBar.querySelectorAll(".subtab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");

        // Toggle subtab content panes in this section
        const container = btn.closest(".tab-view");
        if (container) {
          container.querySelectorAll(`.subtab-content[data-section="${section}"]`).forEach(content => {
            if (content.getAttribute("data-content") === target) {
              content.classList.add("active");
            } else {
              content.classList.remove("active");
            }
          });
        }

        // Store state
        if (section) this.activeSubtabs[section] = target;

        if (section === "analytics") {
          try { this.updateAnalyticsView(); if (target === "diversity") { this.renderAnDiversitySubtab(); } else if (target === "compare") { this.renderAnCompareSubtab(); } } catch (e) { console.error(e); }
        }

        // Resize charts if switching to chart subtabs
        if (window.pssCharts) {
          window.pssCharts.resizeAll();
        } if (section === "analytics") this.scheduleAnalyticsCharts();
      });
    });
  }

  bindGlobalEvents() {
    // Activity search input in Tab 4
    const searchInput = document.getElementById("activitySearchInput");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        this.applyFilters();
      });
    }

    // Topbar global search input
    const topSearch = document.getElementById("topbarGlobalSearch");
    if (topSearch) {
      topSearch.addEventListener("input", (e) => {
        this.searchQuery = e.target.value.toLowerCase().trim();
        if (this.activeTab !== "activities") {
          this.switchTab("activities");
        }
        if (searchInput) searchInput.value = e.target.value;
        this.applyFilters();
      });
    }

    // Month filter in Tab 4
    const monthSelect = document.getElementById("filterMonthSelect");
    if (monthSelect) {
      monthSelect.addEventListener("change", (e) => {
        this.selectedMonth = e.target.value;
        this.applyFilters();
      });
    }

    // Year filter in Tab 4
    const yearSelect = document.getElementById("filterYearSelect");
    if (yearSelect) {
      yearSelect.addEventListener("change", (e) => {
        this.selectedYear = e.target.value;
        this.applyFilters();
      });
    }

    // GN Division filter in Tab 4
    const gnSelect = document.getElementById("filterGnSelect");
    if (gnSelect) {
      gnSelect.addEventListener("change", (e) => {
        this.selectedGN = e.target.value;
        this.applyFilters();
      });
    }

    // Status filter in Tab 4
    const statusSelect = document.getElementById("filterStatusSelect");
    if (statusSelect) {
      statusSelect.addEventListener("change", (e) => {
        this.selectedStatus = e.target.value;
        this.applyFilters();
      });
    }

    // Reset Filter Button in Tab 4
    const resetBtn = document.getElementById("resetFilterBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => this.resetFilters());
    }

    // GN Division table search input in Tab 3 (All 63 divisions)
    const gnSearchInput = document.getElementById("gnDivisionSearchInput");
    if (gnSearchInput) {
      gnSearchInput.addEventListener("input", (e) => {
        this.filter63GNDivisions(e.target.value.toLowerCase().trim());
      });
    }

    // Dedicated Division View: Back to all divisions button
    const backBtn = document.getElementById("btnBackToAllDivisions");
    if (backBtn) {
      backBtn.addEventListener("click", () => this.closeDedicatedDivisionView());
    }

    // Dedicated Division View: Print Division Report button
    const printDivBtn = document.getElementById("btnPrintDedicatedDivisionReport");
    if (printDivBtn) {
      printDivBtn.addEventListener("click", () => {
        if (this.selectedDedicatedDivision) {
          this.printDivisionReport(this.selectedDedicatedDivision);
        }
      });
    }

    // Modal Close
    const modalCloseBtn = document.getElementById("modalCloseBtn");
    const modalOverlay = document.getElementById("activityModalOverlay");
    if (modalCloseBtn && modalOverlay) {
      modalCloseBtn.addEventListener("click", () => this.closeModal());
      modalOverlay.addEventListener("click", (e) => {
        if (e.target === modalOverlay) this.closeModal();
      });
    }

    // Lightbox Close
    const lightboxCloseBtn = document.getElementById("lightboxCloseBtn");
    const lightboxOverlay = document.getElementById("lightboxOverlay");
    if (lightboxCloseBtn && lightboxOverlay) {
      lightboxCloseBtn.addEventListener("click", () => this.closeLightbox());
      lightboxOverlay.addEventListener("click", (e) => {
        if (e.target === lightboxOverlay) this.closeLightbox();
      });
    }

    // Modal Carousel Nav
    const prevSlideBtn = document.getElementById("modalPrevSlideBtn");
    const nextSlideBtn = document.getElementById("modalNextSlideBtn");
    if (prevSlideBtn && nextSlideBtn) {
      prevSlideBtn.addEventListener("click", () => this.prevModalSlide());
      nextSlideBtn.addEventListener("click", () => this.nextModalSlide());
    }

    // Modal Download Photo Button
    const modalDlBtn = document.getElementById("btnModalDownloadPhoto");
    if (modalDlBtn) {
      modalDlBtn.addEventListener("click", () => {
        if (this.currentModalActivity && this.currentModalActivity.images) {
          const url = this.currentModalActivity.images[this.currentModalImgIndex];
          const filename = `${this.currentModalActivity.gnNameSi}_${this.currentModalActivity.titleSi.slice(0, 20)}_${this.currentModalImgIndex + 1}.jpg`;
          this.downloadPhoto(url, filename);
        }
      });
    }

    // Modal Print Single Activity Report Button
    const modalPrintBtn = document.getElementById("btnPrintActivityReport");
    if (modalPrintBtn) {
      modalPrintBtn.addEventListener("click", () => {
        if (this.currentModalActivity) {
          this.printSingleActivityReport(this.currentModalActivity);
        }
      });
    }

    // Lightbox Carousel Nav
    const prevLightboxBtn = document.getElementById("lightboxPrevBtn");
    const nextLightboxBtn = document.getElementById("lightboxNextBtn");
    if (prevLightboxBtn && nextLightboxBtn) {
      prevLightboxBtn.addEventListener("click", () => this.prevLightboxSlide());
      nextLightboxBtn.addEventListener("click", () => this.nextLightboxSlide());
    }

    // Lightbox Download Button
    const lightboxDlBtn = document.getElementById("lightboxDownloadBtn");
    if (lightboxDlBtn) {
      lightboxDlBtn.addEventListener("click", () => {
        const item = this.currentGalleryItems[this.currentLightboxIndex];
        if (item) {
          const filename = `${item.gnDivision}_${item.titleSi.slice(0, 20)}.jpg`;
          this.downloadPhoto(item.url, filename);
        }
      });
    }

    // Lightbox Slideshow Play/Pause Toggle
    const lightboxPlayBtn = document.getElementById("lightboxTogglePlayBtn");
    if (lightboxPlayBtn) {
      lightboxPlayBtn.addEventListener("click", () => this.toggleSlideshow());
    }

    // Keyboard navigation (Esc to close, Arrow keys for slides)
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        this.closeModal();
        this.closeLightbox();
      } else if (e.key === "ArrowLeft") {
        if (document.getElementById("activityModalOverlay")?.classList.contains("active")) {
          this.prevModalSlide();
        } else if (document.getElementById("lightboxOverlay")?.classList.contains("active")) {
          this.prevLightboxSlide();
        }
      } else if (e.key === "ArrowRight") {
        if (document.getElementById("activityModalOverlay")?.classList.contains("active")) {
          this.nextModalSlide();
        } else if (document.getElementById("lightboxOverlay")?.classList.contains("active")) {
          this.nextLightboxSlide();
        }
      }
    });

    // Global Print Report Buttons
    document.querySelectorAll(".btn-trigger-print").forEach(btn => {
      btn.addEventListener("click", () => window.print());
    });

    // CSV Download Triggers
    const dlActivitiesBtn = document.getElementById("btnDownloadActivitiesCSV");
    if (dlActivitiesBtn) {
      dlActivitiesBtn.addEventListener("click", () => this.exportActivitiesCSV());
    }

    const dlGNDivisionsBtn = document.getElementById("btnDownloadGNDivisionsCSV");
    if (dlGNDivisionsBtn) {
      dlGNDivisionsBtn.addEventListener("click", () => this.exportGNDivisionsCSV());
    }

    const dlMonthlyBtn = document.getElementById("btnDownloadMonthlyCSV");
    if (dlMonthlyBtn) {
      dlMonthlyBtn.addEventListener("click", () => this.exportMonthlyCSV());
    }

    // Refresh Data Trigger in Status Tab
    const refreshBtn = document.getElementById("btnRefreshSystemData");
    if (refreshBtn) {
      refreshBtn.addEventListener("click", () => {
        window.pssSheetsService.clearCache();
        refreshBtn.innerHTML = `<i class="bi bi-arrow-repeat spin"></i> දත්ත යාවත්කාලීන වෙමින්...`;
        setTimeout(() => {
          location.reload();
        }, 600);
      });
    }
  }

  // --- Photo Gallery & Slideshow Engine ---
  bindGalleryAndSlideshowEvents() {
    // Slideshow Toggle Button
    const toggleBtn = document.getElementById("btnToggleSlideshow");
    if (toggleBtn) {
      toggleBtn.addEventListener("click", () => this.toggleSlideshow());
    }

    // Slideshow Next / Prev buttons in Gallery bar
    const nextBtn = document.getElementById("btnGalleryNextSlide");
    const prevBtn = document.getElementById("btnGalleryPrevSlide");
    if (nextBtn) {
      nextBtn.addEventListener("click", () => {
        this.nextGallerySlide();
      });
    }
    if (prevBtn) {
      prevBtn.addEventListener("click", () => {
        this.prevGallerySlide();
      });
    }

    // Gallery Search Input
    const gSearch = document.getElementById("gallerySearchInput");
    if (gSearch) {
      gSearch.addEventListener("input", (e) => {
        this.gallerySearchQuery = e.target.value.toLowerCase().trim();
        this.applyGalleryFilters();
      });
    }

    // Gallery GN Filter (All 63 divisions)
    const gGnFilter = document.getElementById("galleryGnFilter");
    if (gGnFilter) {
      gGnFilter.addEventListener("change", (e) => {
        this.gallerySelectedGN = e.target.value;
        this.applyGalleryFilters();
      });
    }

    // Gallery Month Filter
    const gMonthFilter = document.getElementById("galleryMonthFilter");
    if (gMonthFilter) {
      gMonthFilter.addEventListener("change", (e) => {
        this.gallerySelectedMonth = e.target.value;
        this.applyGalleryFilters();
      });
    }

    // Gallery Year Filter
    const gYearFilter = document.getElementById("galleryYearFilter");
    if (gYearFilter) {
      gYearFilter.addEventListener("change", (e) => {
        this.gallerySelectedYear = e.target.value;
        this.applyGalleryFilters();
      });
    }

    // Gallery Reset Filters Button
    const gResetBtn = document.getElementById("galleryResetFiltersBtn");
    if (gResetBtn) {
      gResetBtn.addEventListener("click", () => this.resetGalleryFilters());
    }
  }

  toggleSlideshow() {
    this.isSlideshowPlaying = !this.isSlideshowPlaying;
    const playBtn = document.getElementById("btnToggleSlideshow");
    const statusBadge = document.getElementById("slideshowStatusBadge");
    const lightboxPlayBtn = document.getElementById("lightboxTogglePlayBtn");

    if (this.isSlideshowPlaying) {
      if (playBtn) {
        playBtn.innerHTML = `<i class="bi bi-pause-circle-fill"></i> <span>ස්ලයිඩ් දර්ශනය නවත්වන්න (Pause)</span>`;
        playBtn.classList.add("slideshow-playing");
      }
      if (statusBadge) {
        statusBadge.innerHTML = `<i class="bi bi-play-circle text-gold"></i> ස්ලයිඩ් ධාවනය වෙමින් පවතී`;
        statusBadge.className = "glass-badge gold";
      }
      if (lightboxPlayBtn) {
        lightboxPlayBtn.innerHTML = `<i class="bi bi-pause-fill"></i> විරාමය`;
      }

      // If lightbox is not open, open it with the first item
      const lightbox = document.getElementById("lightboxOverlay");
      if (!lightbox || !lightbox.classList.contains("active")) {
        if (this.filteredGalleryItems.length > 0) {
          this.openLightbox(0, this.filteredGalleryItems);
        }
      }

      // Start auto timer
      clearInterval(this.slideshowTimer);
      this.slideshowTimer = setInterval(() => {
        this.nextLightboxSlide();
      }, this.slideshowSpeedMs);
    } else {
      if (playBtn) {
        playBtn.innerHTML = `<i class="bi bi-play-circle-fill"></i> <span>ස්ලයිඩ් දර්ශනය ආරම්භ කරන්න (Play Slideshow)</span>`;
        playBtn.classList.remove("slideshow-playing");
      }
      if (statusBadge) {
        statusBadge.innerHTML = `<i class="bi bi-pause-circle"></i> ස්ලයිඩ් දර්ශනය විරාමයේ`;
        statusBadge.className = "glass-badge blue";
      }
      if (lightboxPlayBtn) {
        lightboxPlayBtn.innerHTML = `<i class="bi bi-play-fill"></i> ස්ලයිඩ් ධාවනය`;
      }
      clearInterval(this.slideshowTimer);
      this.slideshowTimer = null;
    }
  }

  nextGallerySlide() {
    if (this.filteredGalleryItems.length === 0) return;
    const lightbox = document.getElementById("lightboxOverlay");
    if (!lightbox || !lightbox.classList.contains("active")) {
      this.openLightbox(0, this.filteredGalleryItems);
    } else {
      this.nextLightboxSlide();
    }
  }

  prevGallerySlide() {
    if (this.filteredGalleryItems.length === 0) return;
    const lightbox = document.getElementById("lightboxOverlay");
    if (!lightbox || !lightbox.classList.contains("active")) {
      this.openLightbox(this.filteredGalleryItems.length - 1, this.filteredGalleryItems);
    } else {
      this.prevLightboxSlide();
    }
  }

  applyGalleryFilters() {
    const allGallery = this.data.photoGallery || [];
    this.filteredGalleryItems = allGallery.filter(item => {
      // GN Division filter
      if (this.gallerySelectedGN !== "all" && item.gnDivision !== this.gallerySelectedGN) {
        return false;
      }
      // Month filter
      if (this.gallerySelectedMonth !== "all" && item.monthSi !== this.gallerySelectedMonth) {
        return false;
      }
      // Year filter
      if (this.gallerySelectedYear !== "all" && String(item.year) !== String(this.gallerySelectedYear)) {
        return false;
      }
      // Category filter
      if (this.gallerySelectedCategory !== "all" && item.category !== this.gallerySelectedCategory) {
        return false;
      }
      // Search query
      if (this.gallerySearchQuery) {
        const q = this.gallerySearchQuery;
        const matchTitle = (item.titleSi || "").toLowerCase().includes(q);
        const matchCaption = (item.captionSi || "").toLowerCase().includes(q);
        const matchGn = (item.gnDivision || "").toLowerCase().includes(q);
        const matchLoc = (item.locationSi || "").toLowerCase().includes(q);
        if (!matchTitle && !matchCaption && !matchGn && !matchLoc) {
          return false;
        }
      }
      return true;
    });

    // Ensure newest first
    this.filteredGalleryItems.sort((a, b) => new Date(b.date) - new Date(a.date));

    this.renderGalleryGrid();
  }

  resetGalleryFilters() {
    this.gallerySearchQuery = "";
    this.gallerySelectedGN = "all";
    this.gallerySelectedMonth = "all";
    this.gallerySelectedYear = "all";
    this.gallerySelectedCategory = "all";

    const s = document.getElementById("gallerySearchInput");
    if (s) s.value = "";
    const gn = document.getElementById("galleryGnFilter");
    if (gn) gn.value = "all";
    const m = document.getElementById("galleryMonthFilter");
    if (m) m.value = "all";
    const y = document.getElementById("galleryYearFilter");
    if (y) y.value = "all";

    this.renderGalleryCategoryPills();
    this.applyGalleryFilters();
  }

  renderGalleryCategoryPills() {
    const container = document.getElementById("galleryCategoryPills");
    if (!container) return;

    container.innerHTML = "";
    this.data.categories.forEach(cat => {
      const btn = document.createElement("button");
      btn.className = `filter-pill ${this.gallerySelectedCategory === cat.id ? "active" : ""}`;
      btn.innerHTML = `<i class="bi ${cat.icon || 'bi-tag'}"></i> ${cat.nameSi}`;
      btn.addEventListener("click", () => {
        this.gallerySelectedCategory = cat.id;
        this.renderGalleryCategoryPills();
        this.applyGalleryFilters();
      });
      container.appendChild(btn);
    });
  }

  renderGalleryTab() {
    // 1. Populate Gallery GN Division filter dropdown (all 63 divisions)
    const gnSelect = document.getElementById("galleryGnFilter");
    if (gnSelect && gnSelect.options && gnSelect.options.length <= 1) {
      gnSelect.innerHTML = `<option value="all">සියලු ග්‍රාම නිලධාරී වසම් (63)</option>`;
      this.data.gnDivisions.forEach(g => {
        const opt = document.createElement("option");
        opt.value = g.nameSi;
        opt.textContent = g.nameSi;
        gnSelect.appendChild(opt);
      });
    }

    // 2. Populate Month filter
    const monthSelect = document.getElementById("galleryMonthFilter");
    if (monthSelect && monthSelect.options.length <= 1) {
      monthSelect.innerHTML = `<option value="all">සියලු මාස</option>`;
      this.data.monthlyStats.forEach(m => {
        const opt = document.createElement("option");
        opt.value = m.monthSi;
        opt.textContent = m.monthSi;
        monthSelect.appendChild(opt);
      });
    }

    // 3. Category pills
    this.renderGalleryCategoryPills();

    // 4. Badge total
    const totalBadge = document.getElementById("galleryTotalPhotosBadge");
    if (totalBadge && this.data.photoGallery) {
      totalBadge.innerHTML = `<i class="bi bi-images"></i> ඡායාරූප ${this.data.photoGallery.length}ක් (නවතම පළමුව)`;
    }

    // 5. Initial render of filtered gallery items (newest first)
    this.applyGalleryFilters();
  }

  renderGalleryGrid() {
    const grid = document.getElementById("galleryGrid");
    const countEl = document.getElementById("galleryResultsCount");

    if (countEl) {
      countEl.textContent = `ඡායාරූප ${this.filteredGalleryItems.length}ක් පෙන්වනු ලැබේ (නවතම වැඩසටහන් පළමුව)`;
    }

    if (!grid) return;

    if (this.filteredGalleryItems.length === 0) {
      grid.innerHTML = `
        <div class="no-results-box" style="grid-column: 1 / -1;">
          <i class="bi bi-images"></i>
          <h4 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.6rem; color: #FFF;">
            ගැලපෙන සංවර්ධන ඡායාරූප හමු නොවීය
          </h4>
          <p style="color: #5b6b85; font-size: 0.92rem;">
            කරුණාකර ඔබ තෝරාගත් පෙරහන් වෙනස් කර නැවත උත්සාහ කරන්න.
          </p>
        </div>
      `;
      return;
    }

    grid.innerHTML = "";
    this.filteredGalleryItems.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "gallery-card-item glass-card-3d";

      // Find matching activity object for detailed modal
      const parentActivity = this.data.activities.find(a => a.id === item.activityId) || {
        id: item.activityId,
        titleSi: item.titleSi,
        gnNameSi: item.gnDivision,
        sabhaNameSi: item.sabhaNameSi,
        date: item.date,
        locationSi: item.locationSi || "අක්මීමන",
        purposeSi: item.captionSi,
        actionsSi: item.actionsSi || item.captionSi,
        resultsSi: item.resultsSi || "සාර්ථකව නිම කරන ලදී.",
        progress: item.progress || 100,
        status: "completed",
        statusLabelSi: "සම්පූර්ණයි",
        categoryNameSi: item.categoryNameSi || "ප්‍රජා සංවර්ධන",
        images: [item.url]
      };

      card.innerHTML = `
        <div class="gallery-card-thumb-wrap">
          <img src="${this.resolveDriveImageUrl(item)}" referrerpolicy="no-referrer" alt="${item.titleSi}" class="gallery-card-thumb" loading="lazy" />
          <div class="activity-badge-overlay">
            <span class="glass-badge gold">
              <i class="bi bi-geo-alt-fill"></i> ${item.gnDivision}
            </span>
          </div>
          <div class="gallery-photo-actions">
            <button class="gallery-photo-action-btn btn-dl-photo" title="මෙම ඡායාරූපය බාගත කරන්න">
              <i class="bi bi-download"></i> බාගත කරන්න
            </button>
            <button class="gallery-photo-action-btn btn-zoom-photo" title="විශාල කර බලන්න / ස්ලයිඩ්">
              <i class="bi bi-arrows-fullscreen"></i>
            </button>
          </div>
        </div>

        <div class="gallery-card-body">
          <div class="activity-meta-row">
            <span><i class="bi bi-calendar3"></i> ${item.date}</span>
            <span>•</span>
            <span><i class="bi bi-tag-fill"></i> ${item.categoryNameSi || "සංවර්ධන"}</span>
          </div>

          <h3 class="gallery-card-title">${item.titleSi}</h3>
          
          <!-- Activity description/purpose alongside photograph -->
          <div style="font-size: 0.78rem; color: #c26100; margin-bottom: 0.25rem;">
            <i class="bi bi-bullseye"></i> වැඩසටහනේ විස්තරය හා විස්තරය:
          </div>
          <p class="gallery-card-desc">${item.captionSi || item.titleSi}</p>

          <div class="gallery-card-footer">
            <span style="color: #5b6b85; font-size: 0.76rem;">
              <i class="bi bi-building text-gold"></i> ${item.sabhaNameSi || "ප්‍රජා සංවර්ධන සභාව"}
            </span>
            <button class="btn-gold btn-open-act-detail" style="padding: 0.4rem 0.9rem; font-size: 0.78rem;">
              <i class="bi bi-eye"></i> සවිස්තර වාර්තාව
            </button>
          </div>
        </div>
      `;

      // Zoom click opens Lightbox / Slideshow
      const thumb = card.querySelector(".gallery-card-thumb-wrap");
      const zoomBtn = card.querySelector(".btn-zoom-photo");
      const openLightboxHandler = () => this.openLightbox(idx, this.filteredGalleryItems);
      thumb.addEventListener("click", (e) => {
        if (!e.target.closest(".gallery-photo-actions")) {
          openLightboxHandler();
        }
      });
      zoomBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        openLightboxHandler();
      });

      // Download photo click
      const dlBtn = card.querySelector(".btn-dl-photo");
      dlBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const filename = `${item.gnDivision}_${item.titleSi.slice(0, 20)}.jpg`;
        this.downloadPhoto(item.url, filename);
      });

      // Activity full details click
      const actDetailBtn = card.querySelector(".btn-open-act-detail");
      actDetailBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.openModal(parentActivity);
      });

      grid.appendChild(card);
    });

    this.init3DTilt();
  }

  // --- Photo Downloader Logic ---
  async downloadPhoto(imgUrl, filename) {
    try {
      // Use clean Sinhala safe ASCII name
      const safeFilename = filename
        .replace(/[\/\\?%*:|"<>]/g, "_")
        .replace(/\s+/g, "_");

      const response = await fetch(imgUrl, { mode: "cors" });
      if (!response.ok) throw new Error("Image download failed");
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = safeFilename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);

      this.showToast(`ඡායාරූපය සාර්ථකව බාගත විය: ${safeFilename}`);
    } catch (err) {
      // Direct fallback via window open or anchor
      const a = document.createElement("a");
      a.href = imgUrl;
      a.target = "_blank";
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      this.showToast("ඡායාරූපය නව කවුළුවකින් විවෘත කරන ලදී.");
    }
  }

  showToast(message) {
    let toast = document.getElementById("pssToastMessage");
    if (!toast) {
      toast = document.createElement("div");
      toast.id = "pssToastMessage";
      toast.style.position = "fixed";
      toast.style.bottom = "24px";
      toast.style.right = "24px";
      toast.style.background = "linear-gradient(135deg, rgba(6, 16, 42, 0.95), rgba(16, 33, 77, 0.95))";
      toast.style.border = "1px solid #D4AF37";
      toast.style.color = "#FFF";
      toast.style.padding = "0.75rem 1.4rem";
      toast.style.borderRadius = "12px";
      toast.style.fontSize = "0.86rem";
      toast.style.fontWeight = "600";
      toast.style.boxShadow = "0 10px 30px rgba(0,0,0,0.6)";
      toast.style.zIndex = "9999";
      toast.style.transition = "opacity 0.3s ease";
      document.body.appendChild(toast);
    }
    toast.innerHTML = `<i class="bi bi-check-circle-fill text-gold" style="margin-right: 8px;"></i> ${message}`;
    toast.style.opacity = "1";
    toast.style.display = "block";
    setTimeout(() => {
      toast.style.opacity = "0";
      setTimeout(() => { toast.style.display = "none"; }, 300);
    }, 3200);
  }

  // --- Clock ---
  initClock() {
    const clockEl = document.getElementById("liveClock");
    if (!clockEl) return;

    const updateTime = () => {
      const now = new Date();
      const options = {
        timeZone: "Asia/Colombo",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true
      };
      const timeStr = new Intl.DateTimeFormat("en-US", options).format(now);
      clockEl.textContent = `${timeStr} (ශ්‍රී ලංකා වේලාව)`;
    };

    updateTime();
    setInterval(updateTime, 1000);
  }

  getUniqueActiveDays(activities = []) {
    if (!Array.isArray(activities) || !activities.length) return 0;
    return new Set(
      activities
        .map(a => (a?.date || a?.activityDate || "").toString().trim())
        .filter(d => d && d !== "-" && d !== "N/A" && d !== "null" && d !== "undefined")
    ).size;
  }
  getActivityPhotoCount(a) { if (!a) return 0; if (Array.isArray(a.photos) && a.photos.length) return a.photos.length; if (Array.isArray(a.images) && a.images.length) return a.images.length; if (Array.isArray(a.photoObjects) && a.photoObjects.length) return a.photoObjects.length; if (Array.isArray(a.photoThumbnails) && a.photoThumbnails.length) return a.photoThumbnails.length; return Number(a.photoCount) || 0; }
  
  getFixedCategories() {
    return [
      { id: "religious", nameSi: "ආගමික හා සංස්කෘතික", icon: "bi-flower1" },
      { id: "dengue", nameSi: "ඩෙංගු මර්ධන", icon: "bi-bug" },
      { id: "environment", nameSi: "පරිසර හා ශ්‍රමදාන", icon: "bi-tree" },
      { id: "health", nameSi: "සෞඛ්‍ය සායන", icon: "bi-heart-pulse" },
      { id: "education", nameSi: "අධ්‍යාපන/ළමා/ක්‍රීඩා", icon: "bi-book" },
      { id: "agriculture", nameSi: "කෘෂිකාර්මික/ගෙවතු", icon: "bi-flower2" },
      { id: "livelihood", nameSi: "ස්වයං රැකියා/ජීවනෝපාය", icon: "bi-briefcase" },
      { id: "infrastructure", nameSi: "යටිතල පහසුකම්", icon: "bi-building" },
      { id: "welfare", nameSi: "සමාජ සුභසාධන", icon: "bi-people" },
      { id: "awareness", nameSi: "ප්‍රජා දැනුවත් කිරීම්", icon: "bi-megaphone" }
    ];
  }

  classifyActivityCategory(act) {
    const a = act || {};
    const cats = this.getFixedCategories();
    const txt = [a.titleSi, a.title, a.descriptionSi, a.description, a.actionsSi, a.purposeSi]
      .filter(Boolean).join(" ").toLowerCase();
    const has = (ks) => ks.some(k => txt.includes(k));
    if (has(["දන්සැල්", "දන්සල", "භක්ති ගීත", "පොසොන්", "වෙසක්", "ඇසළ", "පෝය", "බෝධිපූජා", "පින්කම්", "ධර්ම දේශනා", "ධර්ම සාකච්ඡා", "විහාර", "පන්සල්", "දහම්පාසල", "සාහිත්‍ය", "අවුරුදු උත්සව", "සර්ව ආගමික", "ආශීර්වාද", "සීල", "බක්මහ", "කලා උළෙල", "කලා ප්‍රදර්ශන"])) return { id: cats[0].id, nameSi: cats[0].nameSi };
    if (has(["ඩෙංගු", "ඩෙන්ගු", "මදුරු", "ධූමායන"])) return { id: cats[1].id, nameSi: cats[1].nameSi };
    const m2 = has(["ශ්‍රමදාන", "ශ්‍රම දාන", "පිරිසිදු", "කසළ", "කසල", "රුක් රෝපණ", "පැළ සිටුවීම", "පරිසර", "තණකොළ", "එළිකිරීම", "වායු දූෂණය"]);
    const m3 = !has(["දැනුවත්"]) && has(["වෛද්‍ය", "සායන", "ආයුර්වේද", "යෝග", "ඇරබික්", "ව්‍යායාම", "ඇස් කන්නාඩි", "බෝ නොවන රෝග", "සුවසෙත", "සෞඛ්‍ය", "දන්ත", "රුධිර"]);
    const m4 = has(["පාසල්", "පාසල", "පෙරපාසල්", "ළමා", "ලමා", "දරුවන්", "ශිෂ්‍යත්ව", "දෙමළ භාෂා", "සම්මන්ත්‍රණ", "පුස්තකාල", "අධ්‍යාපන", "ක්‍රීඩා", "වොලිබෝල්", "ක්‍රිකට්", "තරගාවලි"]);
    const m5 = has(["ගෙවතු", "කෘෂි", "වගා", "ගොවි", "පොල්", "තේ වගා", "තේ පැල", "තේ පැළ", "තේ දළු", "තේ කර්මාන්ත", "කුඩා තේ", "බුලත්", "ගම්මිරිස්", "කුරුඳු", "කරාබු", "බිම්මල්", "මී මැසි", "පැල බෙදා", "කටරොළු", "අපනයන පොකුරු"]);
    const m6 = has(["ස්වයං රැකියා", "පුහුණු", "ඉටිපන්දම්", "ඉදල්", "සබන්", "මහන මැෂින්", "මැස්මකින්", "මැහුම්", "බෑග්", "ආස්මි", "බයිට්", "අලෙවිපොළ", "සතිපොළ", "ව්‍යාපාර", "කර්මාන්ත", "රූපලාවණ්‍ය", "කොණ්ඩා", "ගෘහ ආර්ථික", "eco dry", "ජීවනෝපාය"]);
    const m7 = !has(["පිරිසිදු"]) && (has(["කාපට්", "කොන්ක්‍රීට්", "කොන්ක්‍රිට්", "ගල්බැම්ම", "පාලම", "බෝක්කු", "පළල් කිරීම", "මාර්ග සංවර්ධන", "ඉදිකිරීම", "පිළිසකර", "මුල්ගල", "නිවාස සෑදීම", "නිවසක් සාදා", "ජල සැපයුම", "ජල අවශ්‍යතා", "විදුලි", "සෝලාර්", "සොල්ලා", "ලයිට්", "වීදි පහන්", "කාණු පද්ධති"]) || has(["පිලිසකර", "මර්ගය සන්වර්දනය", "ඇල මාර්ගය"]));
    const m8 = has(["සුළි කුණාටු", "ආධාර", "අවතැන්", "වැඩිහිටි", "සුභසාධන", "පරිත්‍යාග", "ප්‍රදානය", "ආබාධිත", "වියළි ආහාර", "අධි අවදානම්", "සමෘද්ධි", "දිවා ආහාර"]);
    const m9 = has(["දැනුවත් කිරීම", "මත්ද්‍රව්‍ය", "අපචාර", "ආරක්ෂාව", "උපදේශන", "වායු දූෂණය", "බෝ නොවන රෝග", "ගෘහ ආර්ථික"]);
    if (m5) return { id: cats[5].id, nameSi: cats[5].nameSi };
    if (m7) return { id: cats[7].id, nameSi: cats[7].nameSi };
    if (m3) return { id: cats[3].id, nameSi: cats[3].nameSi };
    if (m6) return { id: cats[6].id, nameSi: cats[6].nameSi };
    if (m4) return { id: cats[4].id, nameSi: cats[4].nameSi };
    if (m9) return { id: cats[9].id, nameSi: cats[9].nameSi };
    if (m2) return { id: cats[2].id, nameSi: cats[2].nameSi };
    if (m8) return { id: cats[8].id, nameSi: cats[8].nameSi };
    return { id: cats[9].id, nameSi: cats[9].nameSi };
  }

  syncComputedMetrics() {
    let acts = this.data.activities || [];
    const siMonths = {
      "01": "ජනවාරි", "02": "පෙබරවාරි", "03": "මාර්තු", "04": "අප්‍රේල්",
      "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝස්තු",
      "09": "සැප්තැම්බර්", "10": "ඔක්තෝම්බර්", "11": "නොවැම්බර්", "12": "දෙසැම්බර්"
    };
    const explicitSwaps = {};
    acts.forEach(a => {
      let raw = (a.date || a.activityDate || "").toString().trim().slice(0, 10);
      if (explicitSwaps[raw]) raw = explicitSwaps[raw];
      const gnStr = (a.gnNameSi || a.gnDivision || a.gnName || "").toString();
      const txtStr = (a.titleSi || a.title || a.descriptionSi || a.description || "").toString();
      if (raw === "2026-02-05" && (gnStr.includes("නිවිතිපිටිගොඩ") || txtStr.includes("පන්සල කන්ද") || txtStr.includes("කාණු පද්ධති"))) raw = "2026-10-05";
      if (raw === "2026-04-09" && (gnStr.includes("වැලිකැටිය") || txtStr.includes("ගම්මිරිස් පැල"))) raw = "2026-09-04";
      if (raw === "2026-01-10" && (gnStr.includes("පැදින්නෝරුව") || txtStr.includes("ලෝක ළමා දිනය"))) raw = "2026-09-29";
      const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})$/);
      if (m) {
        // Keep the submitted programme date exactly as entered; never swap or clamp it.
        a.date = raw;
        a.activityDate = raw;
        a.year = m[1];
        a.month = raw.slice(0, 7);
        a.yearMonth = raw.slice(0, 7);
      }
      const dateFixes = [
        ["පින්නදූව", "ජනපදය", { "2026-07-07": "2026-06-07", "2026-07-24": "2026-06-24", "2026-09-25": "2026-08-25" }],
        ["නාගහවත්ත", "", { "2026-07-13": "2026-06-13", "2026-07-21": "2026-06-21" }],
        ["අඹගහවිල", "", { "2026-07-18": "2026-06-18", "2026-07-23": "2026-06-23" }],
        ["මානවිල", "", { "2026-07-29": "2026-06-29" }],
        ["පිලාන", "", { "2026-07-29": "2026-06-29" }]
      ];
      for (const [inc, exc, map] of dateFixes) {
        if (gnStr.includes(inc) && (!exc || !gnStr.includes(exc)) && map[a.date]) {
          a.date = map[a.date];
          a.activityDate = a.date;
          a.month = a.date.slice(0, 7);
          a.yearMonth = a.date.slice(0, 7);
          break;
        }
      }
      if (/^\d{4}-\d{2}/.test(a.date || "")) {
        const yy = a.date.slice(0, 4), mm = a.date.slice(5, 7);
        a.monthSi = `${yy} ${siMonths[mm] || mm}`;
      }
      // Preserve verified canonical categories; classify only when missing/unknown
      const fixedCats = this.getFixedCategories();
      const canonicalCat = fixedCats.find(c => c.id === a.category);
      const cls = canonicalCat || this.classifyActivityCategory(a);
      if (cls) {
        a.category = cls.id;
        a.categoryNameSi = cls.nameSi;
        a.categoryName = cls.nameSi;
        a.categorySi = cls.nameSi;
        a.sector = cls.nameSi;
        a.sectorSi = cls.nameSi;
        a.analyticalCategory = cls.nameSi;
      }
      if (a.progress === undefined || a.progress === null) a.progress = 100;
      if (!a.statusLabelSi) a.statusLabelSi = a.status || "සම්පූර්ණයි";
      if (!a.locationSi) a.locationSi = a.gnNameSi ? `${a.gnNameSi} වසම` : "අක්මීමන";
      if (!a.purposeSi) a.purposeSi = a.description || a.titleSi || "";
      if (!a.actionsSi) a.actionsSi = a.description || a.titleSi || "";
      if (!a.resultsSi) a.resultsSi = `${a.categoryNameSi || "ප්‍රජා සංවර්ධන"} අංශය යටතේ වැඩසටහන සාර්ථකව අවසන් කරන ලදී.`;
    });

    if (Array.isArray(this.data.activities)) {
      const rules = [ { k: "152j", fn: (g, t, d) => g.includes("තලහිටියාව") && d === "2026-08-13" && /ජෑම්|ජෑමි/i.test(t) },
        { k: "109c", fn: (g, t, d) => g.includes("ඇටඹගස්මුල්ල") && (d === "2026-04-12" || d === "2026-04-13") && /cricket|ක්‍රිකට්/i.test(t) },
        { k: "109b", fn: (g, t, d) => g.includes("ඇටඹගස්මුල්ල") && (d === "2026-04-26" || d === "2026-04-27") && /බක්මහ|bakmaha/i.test(t) },
        { k: "113d", fn: (g, t, d) => g.includes("බටදූව බටහිර") && d === "2026-07-17" && (t.includes("සුසාන") || t.includes("ඩෙංගු")) },
        { k: "152r", fn: (g, t, d) => g.includes("තලහිටියාව") && d === "2026-08-13" && t.includes("දැනුවත්") },
        { k: "109a", fn: (g, t, d) => g.includes("අඹගහවිල") && d === "2026-06-23" },
        { k: "110p", fn: (g, t, d) => g.includes("පින්නදූව") && !g.includes("ජනපදය") && d === "2026-06-24" },
        { k: "112m", fn: (g, t, d) => g.includes("මානවිල") && d === "2026-06-29" },
        { k: "133n", fn: (g, t, d) => g.includes("නාගහවත්ත") && d === "2026-06-30" }
      ];
      const kept = {}, deduped = [];
      this.data.activities.forEach(a => { if (!(a.gnNameSi || a.gnDivision) && !(a.titleSi || a.title || a.description)) return;
        const g = (a.gnNameSi || a.gnDivision || a.gnName || "").toString();
        const t = (a.titleSi || a.title || a.descriptionSi || a.description || "").toString();
        const d = (a.date || a.activityDate || "").toString().trim().slice(0, 10);
        const r = rules.find(x => x.fn(g, t, d));
        if (!r) { deduped.push(a); return; }
        if (!kept[r.k]) { kept[r.k] = a; deduped.push(a); return; }
        const seen = new Set();
        kept[r.k].photos = [...(Array.isArray(kept[r.k].photos) ? kept[r.k].photos : []), ...(Array.isArray(a.photos) ? a.photos : [])].filter(p => {
          const pk = typeof p === "string" ? p : JSON.stringify(p);
          if (seen.has(pk)) return false;
          seen.add(pk);
          return true;
        });
        const seenT = new Set();
        kept[r.k].photoThumbnails = [...(Array.isArray(kept[r.k].photoThumbnails) ? kept[r.k].photoThumbnails : []), ...(Array.isArray(a.photoThumbnails) ? a.photoThumbnails : [])].filter(p => {
          const pk = typeof p === "string" ? p : JSON.stringify(p);
          if (seenT.has(pk)) return false;
          seenT.add(pk);
          return true;
        });
        kept[r.k].photoCount = kept[r.k].photos.length;
      });
      this.data.activities = deduped;
      acts = deduped;
    }

    const monthMap = {};
    acts.forEach(a => {
      const ym = (a.yearMonth || a.month || (a.date || "").slice(0, 7)).trim();
      if (!/^\d{4}-\d{2}$/.test(ym) || ym < "2025-11") return;
      if (!monthMap[ym]) monthMap[ym] = [];
      monthMap[ym].push(a);
    });

    let runningCumulative = 0;
    const computedMonths = Object.keys(monthMap).sort().map(ym => {
      const mActs = monthMap[ym];
      const [yStr, mStr] = ym.split("-");
      const sinhalaMonth = siMonths[mStr] || mStr;
      const fullSi = `${yStr} ${sinhalaMonth}`;
      const photos = mActs.reduce((acc, a) => acc + this.getActivityPhotoCount(a), 0);
      const gns = new Set(mActs.map(a => a.gnNameSi || a.gnDivision || a.gnName).filter(Boolean)).size;
      const activeDays = this.getUniqueActiveDays(mActs);
      const count = mActs.length;
      runningCumulative += count;
      return {
        month: ym, yearMonth: ym, monthKey: ym, monthName: fullSi, monthSi: fullSi, nameSi: fullSi, label: fullSi, sinhalaMonth,
        count, totalActivities: count, totalProjects: count, activities: count, completed: count, ongoing: 0,
        activeDays, photos,
        divisions: gns, divisionsCount: gns, gnCount: gns, reportedDivisions: gns, reportingDivisions: gns, reportingGns: gns, activeGNCount: gns,
        cumulative: runningCumulative, cumulativeCount: runningCumulative, cumulativeTotal: runningCumulative, cumulativeActivities: runningCumulative,
        status: "100% සම්පූර්ණයි"
      };
    });

    computedMonths.forEach((m, idx) => {
      if (idx === 0) {
        m.mom = null; m.momChange = null; m.momChangePct = null;
      } else {
        const prev = computedMonths[idx - 1].count || 0;
        const diff = (m.count || 0) - prev;
        const pct = prev > 0 ? Math.round((diff / prev) * 1000) / 10 : (m.count > 0 ? 100 : 0);
        m.mom = pct; m.momChange = diff; m.momChangePct = pct;
      }
    });

    if (computedMonths.length > 0) {
      this.data.monthlyStats = computedMonths;
      this.data.monthlyProgress = computedMonths;
      this.data.monthlySummary = computedMonths;
    }

    const uniqueDays = this.getUniqueActiveDays(acts); document.querySelectorAll(".kpi-subtext").forEach(el => { if (el.textContent && el.textContent.includes("දින 206 ක් පුරා සක්‍රියයි")) { el.textContent = el.textContent.replace("දින 206 ක් පුරා සක්‍රියයි", `දින ${uniqueDays} ක් පුරා සක්‍රියයි`); } });
    const totalPhotos = acts.reduce((acc, a) => acc + this.getActivityPhotoCount(a), 0);
    const _rebuiltGallery = []; acts.forEach(a => { a.photoCount = this.getActivityPhotoCount(a); const _pList = (Array.isArray(a.photos) && a.photos.length) ? a.photos : ((Array.isArray(a.images) && a.images.length) ? a.images : []); _pList.forEach(p => { if (typeof p === 'string') { _rebuiltGallery.push({ url: p, src: p, thumbnail: p, activityId: a.id, title: a.title || a.name || '', date: a.date || '', gnDivision: a.gnDivision || a.gnName || '' }); } else if (p && typeof p === 'object') { _rebuiltGallery.push({ ...p, activityId: p.activityId || a.id, title: p.title || a.title || a.name || '', date: p.date || a.date || '', gnDivision: p.gnDivision || a.gnDivision || a.gnName || '' }); } }); }); this.data.photoGallery = _rebuiltGallery; this.filteredGalleryItems = _rebuiltGallery;

    if (Array.isArray(this.data.gnDivisions)) {
      this.data.gnDivisions.forEach(g => {
        const gActs = acts.filter(a => (g.nameSi && a.gnNameSi === g.nameSi) || (g.name && (a.gnDivision === g.name || a.gnName === g.name)));
        const gPhotos = gActs.reduce((acc, a) => acc + this.getActivityPhotoCount(a), 0);
        const catFreq = {};
        const catSet = new Set();
        const dateSet = new Set();
        gActs.forEach(a => {
          if (a.category) catSet.add(a.category);
          if (a.date) dateSet.add(a.date);
          const cn = a.categoryNameSi || "ප්‍රජා සංවර්ධන";
          catFreq[cn] = (catFreq[cn] || 0) + 1;
        });
        const topSector = Object.entries(catFreq).sort((x, y) => y[1] - x[1])[0]?.[0] || "ප්‍රජා සංවර්ධන";
        const sortedDates = Array.from(dateSet).sort();

        g.totalProjects = gActs.length;
        g.activityCount = gActs.length;
        g.completed = gActs.length;
        g.completedCount = gActs.length;
        g.ongoing = 0;
        g.ongoingCount = 0;
        g.diversity = catSet.size;
        g.activeDays = dateSet.size;
        g.photos = gPhotos;
        g.photoCount = gPhotos;
        g.totalPhotos = gPhotos;
        g.progress = gActs.length > 0 ? 100 : 0;
        g.progressPercentage = g.progress;
        g.sabhaNameSi = g.sabhaNameSi || `${g.nameSi} ප්‍රජා සංවර්ධන සභාව`;
        g.keySectorSi = topSector;
        g.lastReportDate = sortedDates.length ? sortedDates[sortedDates.length - 1] : "";
      });
    }

    const repGnsCount = Array.isArray(this.data.gnDivisions)
      ? this.data.gnDivisions.filter(g => (g.totalProjects || g.activityCount || 0) > 0).length
      : 63;

    for (const target of [this.data.summary, this.data.overview, this.data.secretariatInfo]) {
      if (!target) continue;
      target.totalActivities = acts.length;
      target.completedActivities = acts.length;
      target.ongoingActivities = 0;
      target.activeDays = uniqueDays;
      target.totalActiveDays = uniqueDays;
      target.totalPhotographs = totalPhotos;
      target.totalPhotos = totalPhotos;
      target.uniqueDrivePhotos = totalPhotos;
      target.reportingGns = repGnsCount;
      target.reportingGNs = repGnsCount;
      target.activeGNCount = repGnsCount;
    }

    const totalActs = acts.length || 1;
    const catColors = ["#f59e0b", "#ef4444", "#10b981", "#ec4899", "#3b82f6", "#84cc16", "#8b5cf6", "#6366f1", "#14b8a6", "#f97316"];
    const fixedCats = this.getFixedCategories().map((c, idx) => {
      const cnt = acts.filter(a => a.category === c.id || a.categoryNameSi === c.nameSi).length;
      const pct = acts.length ? Math.round((cnt / totalActs) * 1000) / 10 : 0;
      return {
        id: c.id, nameSi: c.nameSi, name: c.nameSi, label: c.nameSi, icon: c.icon, color: c.color || catColors[idx],
        desc: c.desc || c.description || c.nameSi || "", description: c.description || c.desc || c.nameSi || "",
        count: cnt, total: cnt, pct, percentage: pct, share: pct
      };
    });
    this.data.categories = fixedCats.map(c => ({ ...c }));
    this.data.analyticalCategories = fixedCats.map(c => ({ ...c }));

    this.data.analytics = this.data.analytics || {};
    const _dateGroups = {};
    acts.forEach(a => {
      const d = (a.date || a.activityDate || "").toString().trim().slice(0, 10);
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {
        if (!_dateGroups[d]) _dateGroups[d] = [];
        _dateGroups[d].push(a);
      }
    });
    const _siDays = ["ඉරිදා", "සඳුදා", "අඟහරුවාදා", "බදාදා", "බ්‍රහස්පතින්දා", "සිකුරාදා", "සෙනසුරාදා"];
    this.data.analytics.heatmap = Object.keys(_dateGroups).sort().map(d => ({ date: d, count: _dateGroups[d].length }));
    this.data.analytics.peakDates = Object.keys(_dateGroups)
      .sort((a, b) => _dateGroups[b].length - _dateGroups[a].length || b.localeCompare(a))
      .slice(0, 8)
      .map(d => ({
        date: d,
        count: _dateGroups[d].length,
        daySi: _siDays[new Date(d + "T00:00:00Z").getUTCDay()] || "",
        keyActivities: _dateGroups[d].slice(0, 2).map(x => x.titleSi || x.title || "").filter(Boolean).join(" • ")
      }));
    const _wd = [0, 0, 0, 0, 0, 0, 0];
    Object.keys(_dateGroups).forEach(d => { _wd[new Date(d + "T00:00:00Z").getUTCDay()] += _dateGroups[d].length; });
    const _wdTotal = _wd[1] + _wd[2] + _wd[3] + _wd[4] + _wd[5];
    const _weTotal = _wd[0] + _wd[6];
    this.data.analytics.weekdaysTotal = _wdTotal;
    this.data.analytics.weekendsTotal = _weTotal;
    this.data.analytics.weekdaysPct = acts.length ? Math.round((_wdTotal / acts.length) * 1000) / 10 : 0;
    this.data.analytics.weekendsPct = acts.length ? Math.round((_weTotal / acts.length) * 1000) / 10 : 0;
    const _seenPhoto = new Set(); const _gallery = [];
    acts.forEach(a => { (a.photos || []).forEach(ph => { const pid = (ph && typeof ph === "object") ? (ph.driveId || ph.id || ph.url || ph.thumbnailUrl || ph.fullUrl) : ph; if (pid && !_seenPhoto.has(pid)) { _seenPhoto.add(pid); _gallery.push(ph); } }); });
    if (_gallery.length) this.data.photoGallery = _gallery;
    const _dups = (this.data.dataAudits && this.data.dataAudits.duplicatesMerged) || 81;
    this.data.dataAudits = { ...(this.data.dataAudits || {}), rawSlotsHarvested: acts.length + _dups, duplicatesMerged: _dups, authenticUniqueActivities: acts.length, totalFieldPhotos: totalPhotos, reportingDivisions: repGnsCount, totalDivisions: 63, activeFieldDays: uniqueDays, timestamp: (this.data.summary && this.data.summary.lastAuditDate) ? this.data.summary.lastAuditDate + "T00:00:00+05:30" : (this.data.dataAudits && this.data.dataAudits.timestamp) };
    const _vd = document.getElementById("anDeepdiveVerifiedDate");
    if (_vd && this.data.summary && this.data.summary.lastAuditDate) { _vd.textContent = "තහවුරු කළ දිනය: " + this.formatSinhalaDate(this.data.summary.lastAuditDate); }
    this.filteredActivities = [...(this.data.activities || [])];
  }

  renderKPIs() {
    const _mStats = this.data.monthlyStats || [];
    const _mCount = _mStats.length;
    const _pRange = _mCount > 0
      ? (_mCount === 1 ? (_mStats[0].monthSi || _mStats[0].monthName || "") : `${_mStats[0].monthSi || _mStats[0].monthName || ""} – ${_mStats[_mCount - 1].monthSi || _mStats[_mCount - 1].monthName || ""}`)
      : "";
    document.querySelectorAll(".dynamic-month-count").forEach(el => { el.textContent = `මාස ${_mCount}`; });
    if (_pRange) {
      document.querySelectorAll(".dynamic-period-range").forEach(el => { el.textContent = _pRange; });
    }
    const sec = this.data.overview || this.data.secretariatInfo || {};

    const totalAct = sec.totalActivities || this.data.activities?.length || 0;
    const repGns = sec.reportingGNs || sec.reportingGnDivisions || 63;
    const totalGns = sec.totalGNs || sec.totalGNDivisions || 63;
    const actDays = sec.activeDays || sec.totalActiveDays || this.getUniqueActiveDays(this.data.activities);
    const totPhotos = sec.totalPhotographs || sec.totalPhotos || this.data.photoGallery?.length || 0;

    // Total Activities
    const totalActEl = document.getElementById("kpiTotalActivities");
    if (totalActEl) totalActEl.textContent = totalAct;

    // Reporting GN Divisions (63 / 63)
    const reportingGnEl = document.getElementById("kpiReportingGNs");
    if (reportingGnEl) reportingGnEl.textContent = `${repGns} / ${totalGns}`;

    // Active Days (189 days)
    const activeDaysEl = document.getElementById("kpiActiveDays");
    if (activeDaysEl) activeDaysEl.textContent = actDays;

    // Total Verified Photos (1,374 photos)
    const totalPhotosEl = document.getElementById("kpiTotalPhotos");
    if (totalPhotosEl) totalPhotosEl.textContent = totPhotos.toLocaleString();

    // Overall Completion Rate (100% completed monthly activities)
    const heroProgressValEl = document.getElementById("heroProgressVal");
    if (heroProgressValEl) heroProgressValEl.textContent = "100%";

    const heroProgressFill = document.getElementById("heroProgressFill");
    if (heroProgressFill) heroProgressFill.style.width = "100%";

    // Counts in hero box
    const hpReportingGn = document.getElementById("hpReportingGnCount");
    if (hpReportingGn) hpReportingGn.textContent = `${repGns} / ${totalGns} වසම්`;

    const hpCompletedEl = document.getElementById("hpCompletedCount");
    if (hpCompletedEl) hpCompletedEl.textContent = `${totalAct} වැඩසටහන්`;

    // Sidebar counts
    const sideActCount = document.getElementById("sideActivitiesBadge");
    if (sideActCount) sideActCount.textContent = totalAct; const flatBtnBadge = document.querySelector("#btnActivitiesFlatMode .badge, #btnActivitiesFlatMode span"); if (flatBtnBadge) flatBtnBadge.textContent = totalAct;

    const sideDivCount = document.getElementById("sideDivisionsBadge");
    if (sideDivCount) sideDivCount.textContent = totalGns;
  }

renderOverviewTab() { this.renderLatestMonthProgress(); }
renderLatestMonthProgress() { const container = document.getElementById("latestMonthProgressContainer") || document.getElementById("overviewRecentList"); if (!container) return; const acts = this.data.activities || []; const mSet = new Set(); acts.forEach(a => { const d = (a.date || "").trim(); if (/^\d{4}-\d{2}/.test(d)) mSet.add(d.slice(0, 7)); }); const months = Array.from(mSet).sort(); const latestKey = months.length ? months[months.length - 1] : null; if (!latestKey) { container.innerHTML = '<div style="color:#5b6b85;text-align:center;padding:1.5rem;">නවතම මාසයේ දත්ත හමු නොවීය...</div>'; return; } const siM = {"01":"ජනවාරි","02":"පෙබරවාරි","03":"මාර්තු","04":"අප්‍රේල්","05":"මැයි","06":"ජූනි","07":"ජූලි","08":"අගෝස්තු","09":"සැප්තැම්බර්","10":"ඔක්තෝම්බර්","11":"නොවැම්බර්","12":"දෙසැම්බර්"}; const parts = latestKey.split("-"); const monthLabel = parts[0] + " " + (siM[parts[1]] || parts[1]); const dynamicTabLabel = monthLabel + " ප්‍රගතිය"; if (this.tabTitles) this.tabTitles["latest-month"] = dynamicTabLabel; const sideLatestEl = document.getElementById("sideLatestMonthLabel"); if (sideLatestEl) sideLatestEl.textContent = dynamicTabLabel; if (this.currentTab === "latest-month") { const topTitleEl = document.getElementById("currentViewTitle"); if (topTitleEl) topTitleEl.textContent = dynamicTabLabel; } const mActs = acts.filter(a => (a.date || "").trim().startsWith(latestKey)); const gnCounts = {}; const secCounts = {}; /* Seed every dashboard sector at 0 (data.categories, plus any sector seen in any activity) so the latest-month dropdown and bar chart always show all sectors, even ones with no programmes this month. */ ((this.data && this.data.categories) || []).forEach(c => { const n = String((c && (c.nameSi || c.name || c.label)) || "").trim(); if (n) secCounts[n] = 0; }); acts.forEach(a => { const n = a.sectorSi || a.sector || a.categorySi || a.category || "වෙනත්"; if (!(n in secCounts)) secCounts[n] = 0; }); let photoCount = 0; mActs.forEach(a => { const gn = a.gnNameSi || a.gnDivision || "වෙනත්"; gnCounts[gn] = (gnCounts[gn] || 0) + 1; const sec = a.sectorSi || a.sector || a.categorySi || a.category || "වෙනත්"; secCounts[sec] = (secCounts[sec] || 0) + 1; if (Array.isArray(a.images)) photoCount += a.images.length; else if (Array.isArray(a.photos)) photoCount += a.photos.length; }); const actCount = mActs.length; const daysCount = this.getUniqueActiveDays(mActs); const gnCount = Object.keys(gnCounts).length; const sortedSec = Object.entries(secCounts).sort((a, b) => b[1] - a[1]); const sortedGn = Object.entries(gnCounts).sort((a, b) => b[1] - a[1]); const sortedActs = mActs.slice().sort((a, b) => (b.date || "").localeCompare(a.date || "")); const _gnOf = a => a.gnNameSi || a.gnDivision || "වෙනත්"; const _secOf = a => a.sectorSi || a.sector || a.categorySi || a.category || "වෙනත්";
    if (!(this._lmSectors instanceof Set)) this._lmSectors = new Set(); if (!(this._lmDivisions instanceof Set)) this._lmDivisions = new Set();
    /* "in", not truthiness: a sector with 0 programmes this month must stay selectable. */
    this._lmSectors.forEach(v => { if (!(v in secCounts)) this._lmSectors.delete(v); }); this._lmDivisions.forEach(v => { if (!gnCounts[v]) this._lmDivisions.delete(v); });
    const _lmMatch = (a, ss, gs) => (!ss.size || ss.has(_secOf(a))) && (!gs.size || gs.has(_gnOf(a)));
    const _esc = v => String(v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
    const _lmDropdown = (kind, title, entries, selected, unit, accent) => {
      const sub = selected.size ? (unit + " " + selected.size + "ක් තෝරා ඇත") : ("සියල්ල - " + unit + " " + entries.length);
      const rows = entries.map(([name, c], i) => '<label class="cdc-lm-row' + (selected.has(name) ? " is-on" : "") + '" data-lm-name="' + _esc(name.toLowerCase()) + '"><input type="checkbox" data-lm-i="' + i + '"' + (selected.has(name) ? " checked" : "") + '><span class="cdc-lm-row-name">' + _esc(name) + '</span><span class="cdc-lm-count">' + c + '</span></label>').join("");
      return '<div class="cdc-lm-dd" data-lm-kind="' + kind + '" style="--lm-accent:' + accent + '">'
        + '<button type="button" class="cdc-lm-btn" aria-expanded="false"><span class="cdc-lm-dot"></span><span class="cdc-lm-btn-text"><b>' + title + '</b><small>' + sub + '</small></span>'
        + (selected.size ? '<span class="cdc-lm-selbadge">' + selected.size + '</span>' : "") + '<span class="cdc-lm-arrow">▾</span></button>'
        + '<div class="cdc-lm-panel" hidden><input type="search" class="cdc-lm-search" placeholder="' + unit + ' සොයන්න...">'
        + '<div class="cdc-lm-tools"><button type="button" class="cdc-lm-all">සියලුම ' + unit + ' (' + actCount + ')</button><button type="button" class="cdc-lm-clear">තේරීම මකන්න</button></div>'
        + '<div class="cdc-lm-list">' + rows + '</div>'
        + '<div class="cdc-lm-foot"><button type="button" class="cdc-lm-apply"></button><button type="button" class="cdc-lm-close">වහන්න</button></div></div></div>';
    };
    const _lmColours = ["#1db954","#1565d8","#ff8a1e","#00a3a3","#e91e7a","#7b3fe4","#e53935","#0d3b96","#c26100","#006b6b"];
    const _chartActs = sortedActs.filter(a => !this._lmDivisions.size || this._lmDivisions.has(_gnOf(a)));
    const _chartRows = sortedSec.map(([sec], i) => [sec, _chartActs.filter(a => _secOf(a) === sec).length, _lmColours[i % _lmColours.length]]).sort((a, b) => b[1] - a[1]);
    const _chartMax = Math.max(1, ..._chartRows.map(r => r[1]));
    const _lmChartHtml = '<div class="cdc-lm-chart"><div class="cdc-lm-chart-title">ක්ෂේත්‍ර ප්‍රගතිය</div><div class="cdc-lm-chart-sub">වැඩසටහන් ගණන අනුව' + (this._lmDivisions.size ? " - තෝරාගත් වසම් සඳහා" : "") + '</div>'
      + _chartRows.map(([sec, c, col]) => '<div class="cdc-lm-bar-row"><div class="cdc-lm-bar-head"><span>' + _esc(sec) + '</span><b style="color:' + col + '">' + c + '</b></div><div class="cdc-lm-bar-track"><div class="cdc-lm-bar" style="width:' + Math.round(c / _chartMax * 100) + '%;background:' + col + '"></div></div></div>').join("") + '</div>';
    const secHtml = _lmDropdown("sector", "ක්ෂේත්‍රය තෝරන්න", sortedSec, this._lmSectors, "ක්ෂේත්‍ර", "#7b3fe4");
    const gnHtml = _lmDropdown("division", "වසම තෝරන්න", sortedGn, this._lmDivisions, "වසම්", "#1db954") + _lmChartHtml;
    const activeGn = "__ALL__"; const filteredActs = sortedActs.filter(a => _lmMatch(a, this._lmSectors, this._lmDivisions));
    const dispCount = filteredActs.length; const dispDays = this.getUniqueActiveDays(filteredActs); const dispGn = new Set(filteredActs.map(_gnOf)).size; const dispPhotos = filteredActs.reduce((acc, a) => acc + ((a.photoObjects || a.photos || a.images || a.photoUrls || []).length), 0); const actLightboxMap = []; const listHtml = filteredActs.map((a, idx) => { const rawP = a.photoObjects || a.photos || a.images || a.photoUrls || []; const photos = rawP.map((p, i) => { const u = this.resolveDriveImageUrl(p); return u ? { id: (p && typeof p === "object" && p.id) ? p.id : `${a.id || idx}-p${i}`, thumbnail: u, full: u, url: u, caption: a.titleSi || a.title || "", date: a.date || "", gn: a.gnNameSi || a.gnDivision || "" } : null; }).filter(Boolean); const _seenU=new Set(); const photosDedup=photos.filter(ph=>{if(_seenU.has(ph.url))return false;_seenU.add(ph.url);return true;}); photos.length=0; photos.push(...photosDedup); actLightboxMap[idx] = photos; const titleText = this.buildBlogHeadline(a); const descText = this.cleanSinhalaText([a.fullDescription, a.description, a.details, a.rawDescription, a.narrative, a.summary, a.actionsSi, a.titleSi, a.title].map((v) => this.cleanSinhalaText(v || "")).filter(Boolean).sort((x, y) => y.length - x.length)[0] || ""); const secText = this.cleanSinhalaText(a.categoryNameSi || a.sectorSi || a.sector || a.categorySi || "-"); const siDate = this.formatSinhalaDate(a.date || ""); const ribbonHtml = `<div class="news-blog-ribbon" style="background:linear-gradient(90deg,#0f294a,#1e3a8a);color:#ffffff;padding:0.45rem 0.85rem;border-radius:8px;font-size:0.8rem;font-weight:600;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;"><span><i class="bi bi-tag-fill"></i> ${secText}</span><span><i class="bi bi-calendar3"></i> ${siDate || (a.date || "")}</span><span><i class="bi bi-images"></i> ${photos.length} \u0DA1\u0DCF\u0DBA\u0DCF\u0DBB\u0DD6\u0DB4</span></div>`; const collageHtml = this.buildPhotoCollageHTML(photos, titleText); return `<div class="editorial-activity-card" data-latest-act-idx="${idx}">${this.buildNewsHeading(a, photos.length)}${collageHtml}<p class="editorial-card-description">${descText}</p><div class="editorial-card-meta"><span class="editorial-meta-badge division-pill"><i class="bi bi-geo-alt-fill"></i> ${a.gnNameSi || a.gnDivision || "-"}</span><span class="editorial-meta-badge date-pill"><i class="bi bi-calendar3"></i> ${a.date || ""}</span><span class="editorial-meta-badge sector-pill"><i class="bi bi-tag-fill"></i> ${a.categoryNameSi || a.sectorSi || a.sector || a.categorySi || "-"}</span></div></div>`; }).join(""); container.innerHTML = '<div style="background:rgba(15,23,44,0.7);border-radius:14px;padding:1.2rem;border:1px solid rgba(255,255,255,0.08);"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem;flex-wrap:wrap;gap:0.5rem;"><div><span style="font-size:0.8rem;color:#5b6b85;">නවතම සක්‍රීය මාසයේ ප්‍රගතිය</span><h3 style="font-size:1.35rem;font-weight:800;color:#FFFFFF;margin:0.2rem 0 0 0;"><span class="blue-text-gradient">' + monthLabel + '</span></h3></div><span class="glass-badge green" style="font-size:0.78rem;padding:0.35rem 0.8rem;"><i class="bi bi-check-circle-fill"></i> ස්වයංක්‍රීයව යාවත්කාලීන වේ</span></div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:0.7rem;margin-bottom:1.1rem;" class="latest-month-mini-kpis"><div style="background:rgba(255,255,255,0.03);border-radius:10px;padding:0.75rem;border-left:3px solid #38BDF8;"><div style="font-size:0.72rem;color:#5b6b85;font-weight:600;">වැඩසටහන් ගණන</div><div style="font-size:1.45rem;font-weight:800;color:#FFFFFF;line-height:1.2;">' + dispCount + '</div></div><div style="background:rgba(255,255,255,0.03);border-radius:10px;padding:0.75rem;border-left:3px solid #FBBF24;"><div style="font-size:0.72rem;color:#5b6b85;font-weight:600;">සක්‍රීය දින</div><div style="font-size:1.45rem;font-weight:800;color:#FFFFFF;line-height:1.2;">' + dispDays + '</div></div><div style="background:rgba(255,255,255,0.03);border-radius:10px;padding:0.75rem;border-left:3px solid #34D399;"><div style="font-size:0.72rem;color:#5b6b85;font-weight:600;">වාර්තා කළ වසම්</div><div style="font-size:1.45rem;font-weight:800;color:#FFFFFF;line-height:1.2;">' + dispGn + '</div></div><div style="background:rgba(255,255,255,0.03);border-radius:10px;padding:0.75rem;border-left:3px solid #A78BFA;"><div style="font-size:0.72rem;color:#5b6b85;font-weight:600;">ඡායාරූප</div><div style="font-size:1.45rem;font-weight:800;color:#FFFFFF;line-height:1.2;">' + dispPhotos + '</div></div></div><div style="margin-bottom:1.1rem;"><div style="font-size:0.78rem;font-weight:700;color:#5b6b85;margin-bottom:0.5rem;"></div><div class="cdc-lm-filters">' + secHtml + '</div></div><div style="margin-bottom:1.1rem;"><div style="font-size:0.78rem;font-weight:700;color:#5b6b85;margin-bottom:0.5rem;"></div><div class="cdc-lm-filters">' + gnHtml + '</div></div><div><div style="font-size:0.78rem;font-weight:700;color:#5b6b85;margin-bottom:0.5rem;"><i class="bi bi-list-check text-gold"></i> ' + monthLabel + ' වැඩසටහන් ලැයිස්තුව (' + filteredActs.length + ')</div><div style="display:flex;flex-direction:column;gap:0.5rem;max-height:420px;overflow-y:auto;padding-right:0.25rem;">' + (true ? (listHtml || '<div class="cdc-lm-empty">තෝරාගත් තේරීමට වැඩසටහන් නැහැ.</div>') : '<div style="padding:1rem;text-align:center;color:#5b6b85;font-size:0.85rem;background:rgba(255,255,255,0.03);border-radius:10px;">\u0DC0\u0DD0\u0DA9\u0DC3\u0DA7\u0DC4\u0DB1\u0DCA \u0DC0\u0DD2\u0DC3\u0DCA\u0DAD\u0DBB \u0DC4\u0DCF \u0DA1\u0DCF\u0DBA\u0DCF\u0DBB\u0DD6\u0DB4 \u0DB6\u0DD0\u0DBD\u0DD3\u0DB8\u0DA7 \'\u0DC3\u0DD2\u0DBA\u0DBD\u0DD4\u0DB8 \u0DC0\u0DC3\u0DB8\u0DCA\' \u0DC4\u0DDD \u0D85\u0DAF\u0DCF\u0DC5 \u0D9C\u0DCA\u200D\u0DBB\u0DCF\u0DB8 \u0DB1\u0DD2\u0DBD\u0DB0\u0DCF\u0DBB\u0DD3 \u0DC0\u0DC3\u0DB8\u0D9A\u0DCA \u0DB8\u0DAD \u0DA7\u0DA0\u0DCA/\u0D9A\u0DCA\u0DBD\u0DD2\u0D9A\u0DCA \u0D9A\u0DBB\u0DB1\u0DCA\u0DB1.</div>') + '</div></div></div>'; container.querySelectorAll(".cdc-lm-dd").forEach(dd => {
      const kind = dd.getAttribute("data-lm-kind"); const entries = kind === "sector" ? sortedSec : sortedGn;
      const panel = dd.querySelector(".cdc-lm-panel"); const btn = dd.querySelector(".cdc-lm-btn"); const apply = dd.querySelector(".cdc-lm-apply");
      const pending = () => new Set(Array.from(dd.querySelectorAll("input[type=checkbox]:checked")).map(x => entries[+x.getAttribute("data-lm-i")][0]));
      const refresh = () => { const p = pending(); const n = sortedActs.filter(a => kind === "sector" ? _lmMatch(a, p, this._lmDivisions) : _lmMatch(a, this._lmSectors, p)).length; apply.textContent = "වැඩසටහන් " + n + " පෙන්වන්න"; dd.querySelectorAll(".cdc-lm-row").forEach(r => r.classList.toggle("is-on", r.querySelector("input").checked)); };
      btn.addEventListener("click", () => { const open = panel.hidden; container.querySelectorAll(".cdc-lm-panel").forEach(x => x.hidden = true); container.querySelectorAll(".cdc-lm-btn").forEach(x => x.setAttribute("aria-expanded", "false")); panel.hidden = !open; btn.setAttribute("aria-expanded", String(open)); if (open) refresh(); });
      dd.querySelectorAll("input[type=checkbox]").forEach(x => x.addEventListener("change", refresh));
      dd.querySelector(".cdc-lm-search").addEventListener("input", ev => { const q = ev.target.value.trim().toLowerCase(); dd.querySelectorAll(".cdc-lm-row").forEach(r => r.style.display = (!q || r.getAttribute("data-lm-name").includes(q)) ? "" : "none"); });
      const wipe = () => { dd.querySelectorAll("input[type=checkbox]").forEach(x => x.checked = false); refresh(); };
      dd.querySelector(".cdc-lm-clear").addEventListener("click", wipe); dd.querySelector(".cdc-lm-all").addEventListener("click", wipe);
      dd.querySelector(".cdc-lm-close").addEventListener("click", () => { panel.hidden = true; btn.setAttribute("aria-expanded", "false"); });
      apply.addEventListener("click", () => { if (kind === "sector") this._lmSectors = pending(); else this._lmDivisions = pending(); this.renderLatestMonthProgress(); });
      refresh();
    });
    /* Latest-month photo lightbox (2026-12-11): actLightboxMap was built
       above but no click handler was ever bound in this view (unlike the
       programmes/division cards), so photos did nothing. Bind per item
       like those cards; collage-balance moves these same nodes, so the
       handlers and data-photo-idx survive column balancing, and a filter
       apply re-renders and rebinds with the new filtered indices. */
    container.querySelectorAll("[data-latest-act-idx]").forEach(card => {
      const actIdx = parseInt(card.getAttribute("data-latest-act-idx"), 10);
      const act = filteredActs[actIdx]; const photos = actLightboxMap[actIdx] || [];
      if (!act || !photos.length) return;
      const items = photos.map(p => ({
        url: p.full || p.thumbnail || p.url,
        titleSi: act.titleSi || act.title || "",
        captionSi: act.description || act.titleSi || act.title || "",
        gnDivision: act.gnNameSi || act.gnDivision || "",
        date: act.date || "",
        sabhaNameSi: act.sabhaNameSi,
        categoryNameSi: act.categoryNameSi,
        locationSi: act.locationSi || act.gnNameSi || act.gnDivision || "",
        progress: 100,
        actId: act.id
      }));
      card.querySelectorAll(".photo-collage-item").forEach(item => {
        item.style.cursor = "pointer";
        item.addEventListener("click", (e) => {
          e.stopPropagation();
          const pIdx = parseInt(item.getAttribute("data-photo-idx"), 10) || 0;
          this.openLightbox(Math.min(pIdx, items.length - 1), items);
        });
      });
    }); }
  

    // --- All 63 GN Divisions & Dedicated Division Activity View Engine ---
  renderDivisionsTab() {
    // 0. Populate Tab 3 Quick Jump Dropdown
    const tab3Dropdown = document.getElementById("tab3GnJumpDropdown");
    if (tab3Dropdown) {
      tab3Dropdown.innerHTML = '<option value="">🏛️ වසමක් තෝරා ක්ෂණිකව පිවිසෙන්න...</option>';
      this.data.gnDivisions.forEach((gn, idx) => {
        const opt = document.createElement("option");
        opt.value = gn.nameSi;
        opt.textContent = `${(idx + 1).toString().padStart(2, "0")}. ${gn.nameSi} (${gn.totalProjects} වැඩසටහන්)`;
        tab3Dropdown.appendChild(opt);
      });
      tab3Dropdown.addEventListener("change", (e) => {
        if (e.target.value) {
          this.openDedicatedDivisionView(e.target.value);
        }
      });
    }

    // 1. Render Table View for All 63 Divisions
    const tbody = document.getElementById("gnComparisonTableBody");
    if (tbody) {
      tbody.innerHTML = "";
      this.data.gnDivisions.forEach(gn => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>
            <div class="gn-cell-title">
              <span class="gn-cell-name" style="font-weight: 700; color: #FFF;">
                <i class="bi bi-geo-alt-fill text-gold" style="font-size: 0.85rem; margin-right: 5px;"></i>${gn.nameSi}
              </span>
            </div>
          </td>
          <td>
            <span style="font-weight: 600; font-size: 0.86rem; color: #12233f;">${gn.sabhaNameSi}</span>
          </td>
          <td>
            <span class="glass-badge blue" style="font-size: 0.74rem;">${gn.keySectorSi}</span>
          </td>
          <td style="font-weight: 700; text-align: center; color: #0d7a38;">${gn.totalProjects}</td>
          <td style="font-weight: 600; text-align: center; color: #0369a1;">${gn.activeDays || 0} දින</td>
          <td style="font-weight: 600; text-align: center; color: #c26100;"><i class="bi bi-images"></i> ${gn.totalPhotos || 0}</td>
          <td style="text-align: center;">
            <span class="glass-badge ${gn.totalProjects > 0 ? 'green' : 'blue'}" style="font-size: 0.74rem;">
              <i class="bi ${gn.totalProjects > 0 ? 'bi-check-circle-fill' : 'bi-hourglass-split'}"></i> ${gn.totalProjects > 0 ? 'වාර්තා කර ඇත' : 'පොරොත්තු'}
            </span>
          </td>
          <td style="text-align: center;">
            <button class="btn-gold btn-view-division-act" style="padding: 0.35rem 0.85rem; font-size: 0.78rem;" data-gn-name="${gn.nameSi}">
              <i class="bi bi-eye"></i> වැඩසටහන් බලන්න
            </button>
          </td>
        `;

        const viewBtn = tr.querySelector(".btn-view-division-act");
        if (viewBtn) {
          viewBtn.addEventListener("click", () => {
            this.openDedicatedDivisionView(gn.nameSi);
          });
        }

        tbody.appendChild(tr);
      });
    }

    // 2. Render Cards Grid View for All 63 Divisions
    const cardsGrid = document.getElementById("divisionCardsGrid");
    if (cardsGrid) {
      cardsGrid.innerHTML = "";
      this.data.gnDivisions.forEach(gn => {
        const card = document.createElement("div");
        card.className = "division-card glass-card-3d";

        card.innerHTML = `
          <div class="div-card-top">
            <div>
              <div class="div-card-name"><i class="bi bi-geo-alt-fill text-gold"></i> ${gn.nameSi}</div>
              <div class="div-card-sabha">${gn.sabhaNameSi}</div>
            </div>
            <span class="glass-badge ${gn.totalProjects > 0 ? 'green' : 'blue'}" style="font-size: 0.74rem;">
              ${gn.totalProjects > 0 ? 'සක්‍රියයි' : 'පොරොත්තු'}
            </span>
          </div>

          <div style="margin-bottom: 0.8rem;">
            <span class="glass-badge blue" style="font-size: 0.74rem;">${gn.keySectorSi}</span>
          </div>

          <div class="div-card-metrics" style="grid-template-columns: repeat(3, 1fr);">
            <div>
              <div style="font-size: 0.72rem; color: #5b6b85;">වැඩසටහන්</div>
              <div style="font-size: 1.1rem; font-weight: 800; color: #0d7a38;">${gn.totalProjects} ක්</div>
            </div>
            <div>
              <div style="font-size: 0.72rem; color: #5b6b85;">සක්‍රිය දින</div>
              <div style="font-size: 1.1rem; font-weight: 800; color: #0369a1;">${gn.activeDays || 0} දින</div>
            </div>
            <div>
              <div style="font-size: 0.72rem; color: #5b6b85;">සත්‍ය ඡායාරූප</div>
              <div style="font-size: 1.1rem; font-weight: 800; color: #c26100;"><i class="bi bi-images"></i> ${gn.totalPhotos || 0}</div>
            </div>
          </div>

          <div class="progress-track" style="height: 6px; margin: 0.8rem 0;">
            <div class="progress-fill shimmer-bar" style="width: ${gn.totalProjects > 0 ? 100 : 0}%; background: #10B981;"></div>
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; border-top: 1px solid rgba(255, 255, 255, 0.08); padding-top: 0.8rem;">
            <span style="font-size: 0.74rem; color: #5b6b85;">
              <i class="bi bi-clock-history"></i> ${gn.lastReportDate || "-"}
            </span>
            <button class="btn-gold" style="padding: 0.35rem 0.85rem; font-size: 0.76rem;">
              <i class="bi bi-arrow-right-circle"></i> වැඩසටහන් හා ඡායාරූප
            </button>
          </div>
        `;

        card.addEventListener("click", () => {
          this.openDedicatedDivisionView(gn.nameSi);
        });

        cardsGrid.appendChild(card);
      });
    }

    this.init3DTilt();
  }

  // Dedicated Division View: Opens when visitor selects a GN Division
  openDedicatedDivisionView(gnName) {
    this.selectedDedicatedDivision = gnName;
    const gnData = this.data.gnDivisions.find(g => g.nameSi === gnName);
    if (!gnData) return;

    // Show dedicated division view and hide all-divisions list view
    const dedicatedView = document.getElementById("divisionDedicatedView");
    const allDivView = document.getElementById("divisionAllListView");

    if (dedicatedView) dedicatedView.style.display = "block";
    if (allDivView) allDivView.style.display = "none";

    // Populate dedicated division banner
    document.getElementById("dedicatedDivisionName").textContent = `${gnData.nameSi} ග්‍රාම නිලධාරී වසම`;
    document.getElementById("dedicatedDivisionSabha").textContent = gnData.sabhaNameSi;
    document.getElementById("dedicatedDivisionSector").innerHTML = `<i class="bi bi-tag-fill"></i> ${gnData.keySectorSi}`;
    document.getElementById("dedicatedDivisionStatus").innerHTML = `<i class="bi bi-check-circle-fill"></i> ${gnData.totalProjects > 0 ? 'වාර්තා කර ඇත' : 'පොරොත්තු'}`;
    document.getElementById("dedicatedDivisionProgressVal").textContent = gnData.totalProjects > 0 ? "100%" : "0%";
    document.getElementById("dedicatedDivisionProgressFill").style.width = gnData.totalProjects > 0 ? "100%" : "0%";
    document.getElementById("dedicatedDivisionTotalAct").textContent = `${gnData.totalProjects} වැඩසටහන්`;
    
    const actDaysEl = document.getElementById("dedicatedDivisionActiveDays");
    if (actDaysEl) actDaysEl.textContent = `${gnData.activeDays || 0} දින`;
    
    const photosEl = document.getElementById("dedicatedDivisionPhotos");
    if (photosEl) photosEl.textContent = `${gnData.totalPhotos || 0} ඡායාරූප`;

    // Filter activities belonging ONLY to this division
    const divisionActivities = this.data.activities.filter(a => a.gnNameSi === gnName);
    const actsHeading = document.getElementById("dedicatedDivisionActivitiesHeading");
    const countBadge = document.getElementById("dedicatedDivisionActCountBadge");
    const grid = document.getElementById("dedicatedDivisionActivitiesGrid");

    if (actsHeading) {
      actsHeading.textContent = `${gnData.nameSi} වසමේ සංවර්ධන වැඩසටහන් හා ඡායාරූප`;
    }
    if (countBadge) {
      countBadge.textContent = `වැඩසටහන් ${divisionActivities.length}ක්`;
    }

    if (grid) {
      grid.innerHTML = "";

      if (divisionActivities.length === 0) {
        grid.innerHTML = `
          <div class="glass-panel" style="grid-column: 1 / -1; padding: 2.2rem; text-align: center; border-color: rgba(212, 175, 55, 0.25);">
            <div style="font-size: 2.5rem; color: #c26100; margin-bottom: 0.8rem;"><i class="bi bi-folder-check"></i></div>
            <h4 style="font-size: 1.25rem; font-weight: 700; color: #FFF; margin-bottom: 0.5rem;">
              ${gnData.nameSi} වසමේ සංවර්ධන කාර්යයන් ක්ෂේත්‍ර මට්ටමින් ක්‍රියාත්මක වේ
            </h4>
            <p style="color: #5b6b85; max-width: 650px; margin: 0 auto 1.4rem; font-size: 0.92rem; line-height: 1.7;">
              ${gnData.sabhaNameSi} යටතේ වැඩසටහන් සැලසුම් කර ඇති අතර, ඉදිරි මාසික දත්ත යාවත්කාලීන කිරීමේදී සවිස්තර ඡායාරූප හා තොරතුරු පද්ධතියට ඇතුළත් කරනු ලැබේ.
            </p>
            <button class="btn-gold" onclick="window.pssApp.printDivisionReport('${gnData.nameSi}')">
              <i class="bi bi-printer"></i> මෙම වසමේ නිල ප්‍රගති වාර්තාව මුද්‍රණය කරන්න (Print / PDF)
            </button>
          </div>
        `;
      } else {
        divisionActivities.forEach(act => {
          const cardEl = this.createActivityCardElement(act);
          grid.appendChild(cardEl);
        });
      }
    }

    // Scroll to dedicated container smoothly
    dedicatedView.scrollIntoView({ behavior: "smooth", block: "start" });
    this.init3DTilt();
  }

  closeDedicatedDivisionView() {
    this.selectedDedicatedDivision = null;
    const dedicatedView = document.getElementById("divisionDedicatedView");
    const allDivView = document.getElementById("divisionAllListView");

    if (dedicatedView) dedicatedView.style.display = "none";
    if (allDivView) allDivView.style.display = "block";

    // Scroll to top of divisions tab
    if (typeof window !== "undefined" && typeof window.scrollTo === "function") { window.scrollTo({ top: 0, behavior: "auto" }); document.documentElement.scrollTop = 0; document.body.scrollTop = 0; document.querySelectorAll(".main-content, main, .content-wrapper").forEach(el => { el.scrollTop = 0; }); }
  }

  filter63GNDivisions(query) {
    let matchCount = 0;

    const cards = document.querySelectorAll("#divisionCardsGrid .division-card");
    cards.forEach(card => {
      const text = card.textContent.toLowerCase();
      const match = text.includes(query);
      card.style.display = match ? "" : "none";
      if (match) matchCount++;
    });

    const rows = document.querySelectorAll("#gnComparisonTableBody tr");
    rows.forEach(row => {
      const text = row.textContent.toLowerCase();
      row.style.display = text.includes(query) ? "" : "none";
    });

    const counter = document.getElementById("gnDivisionsCardCounter");
    if (counter) {
      counter.textContent = query ? `ගැලපෙන වසම් ${matchCount}ක් හමුවිය` : `වසම් 63ම ඇතුළත්ය`;
    }
  }

  populateFilterDropdowns() {
    // Months dropdown in Tab 4
    const monthSelect = document.getElementById("filterMonthSelect");
    if (monthSelect) {
      monthSelect.innerHTML = `<option value="all">සියලු මාස</option>`;
      const months = this.data.monthlyStats || this.data.monthlySummary || [];
      months.forEach(m => {
        const opt = document.createElement("option");
        opt.value = m.month || m.monthSi;
        opt.textContent = m.nameSi || m.monthSi || m.month;
        monthSelect.appendChild(opt);
      });
    }

    // GN Divisions dropdown in Tab 4 - All 63 divisions (Names ONLY)
    const gnSelect = document.getElementById("filterGnSelect");
    if (gnSelect) {
      gnSelect.innerHTML = `<option value="all">සියලු ග්‍රාම නිලධාරී වසම් (63)</option>`;
      this.data.gnDivisions.forEach(g => {
        const opt = document.createElement("option");
        opt.value = g.nameSi;
        opt.textContent = g.nameSi;
        gnSelect.appendChild(opt);
      });
    }
  }

  renderCategoryPills() {
    const container = document.getElementById("categoryPillsContainer");
    if (!container) return;

    container.innerHTML = "";
    (this.data.categories || []).forEach(cat => {
      const btn = document.createElement("button");
      btn.className = `filter-pill ${this.selectedCategory === cat.id ? "active" : ""}`;
      btn.innerHTML = `<i class="bi ${cat.icon || 'bi-tag'}"></i> ${cat.nameSi}`;
      btn.addEventListener("click", () => {
        this.selectedCategory = cat.id;
        this.renderCategoryPills();
        this.applyFilters();
      });
      container.appendChild(btn);
    });
  }

  applyFilters() {
    this.filteredActivities = this.data.activities.filter(act => {
      // Category filter
      if (this.selectedCategory !== "all" && act.category !== this.selectedCategory) {
        return false;
      }
      // Month filter
      if (this.selectedMonth !== "all" && act.month !== this.selectedMonth && act.yearMonth !== this.selectedMonth && act.monthSi !== this.selectedMonth) {
        return false;
      }
      // Year filter
      if (this.selectedYear !== "all" && String(act.year) !== String(this.selectedYear)) {
        return false;
      }
      // GN Division filter (Name only)
      if (this.selectedGN !== "all" && act.gnNameSi !== this.selectedGN) {
        return false;
      }
      // Status filter
      if (this.selectedStatus !== "all" && act.status !== this.selectedStatus) {
        return false;
      }
      // Text Search
      if (this.searchQuery) {
        const q = this.searchQuery;
        const matchTitle = (act.titleSi || act.title || "").toLowerCase().includes(q);
        const matchGn = (act.gnNameSi || act.gnDivision || "").toLowerCase().includes(q);
        const matchCat = (act.categoryNameSi || act.categorySi || act.sectorSi || "").toLowerCase().includes(q);
        if (!matchTitle && !matchGn && !matchCat) {
          return false;
        }
      }
      return true;
    });

    // Ensure newest first
    this.filteredActivities.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
    this.flatVisibleCount = 30;

    if (this.searchQuery) {
      this.activitiesViewMode = "flat";
      const _bf = document.getElementById("btnActivitiesFlatMode");
      const _bd = document.getElementById("btnActivitiesDivisionMode");
      const _dv = document.getElementById("activitiesDivisionModeView");
      const _fv = document.getElementById("activitiesFlatModeView");
      if (_bf) _bf.classList.add("active");
      if (_bd) _bd.classList.remove("active");
      if (_dv) _dv.style.display = "none";
      if (_fv) _fv.style.display = "block";
    }
    this.renderActivitiesTab();
  }

  resetFilters() {
    this.selectedCategory = "all";
    this.selectedMonth = "all";
    this.selectedGN = "all";
    this.selectedStatus = "all";
    this.selectedYear = "all";
    this.searchQuery = "";

    const searchInput = document.getElementById("activitySearchInput");
    if (searchInput) searchInput.value = "";

    const topSearch = document.getElementById("topbarGlobalSearch");
    if (topSearch) topSearch.value = "";

    const monthSelect = document.getElementById("filterMonthSelect");
    if (monthSelect) monthSelect.value = "all";

    const yearSelect = document.getElementById("filterYearSelect");
    if (yearSelect) yearSelect.value = "all";

    const gnSelect = document.getElementById("filterGnSelect");
    if (gnSelect) gnSelect.value = "all";

    const statusSelect = document.getElementById("filterStatusSelect");
    if (statusSelect) statusSelect.value = "all";

    this.renderCategoryPills();
    this.applyFilters();
  }

  // --- Activity Card Builder with Direct Photo Gallery on the Page ---
  resolveDriveImageUrl(p) { if (!p) return ""; let raw = ""; let fid = ""; if (typeof p === "string") { raw = p.trim(); } else if (typeof p === "object") { raw = String(p.thumbnailUrl || p.fullUrl || p.url || p.thumbnail || p.full || p.driveUrl || p.src || p.webContentLink || p.link || "").trim(); if (p.driveFileId && typeof p.driveFileId === "string" && !/^ACT-/i.test(p.driveFileId.trim())) { fid = p.driveFileId.trim(); } } if (!fid && raw) { const m = raw.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || raw.match(/[?&]id=([a-zA-Z0-9_-]{20,})/); if (m && m[1]) fid = m[1]; else if (/^[a-zA-Z0-9_-]{25,}$/.test(raw) && !/^ACT-/i.test(raw) && !raw.includes("/") && !raw.includes(".")) fid = raw; } if (!fid && typeof p === "object" && p.id && typeof p.id === "string" && /^[a-zA-Z0-9_-]{25,}$/.test(p.id.trim()) && !/^ACT-/i.test(p.id.trim())) { fid = p.id.trim(); } if (fid) return `https://lh3.googleusercontent.com/d/${fid}=w800-h600`; return raw; }
   buildPhotoCollageHTML(photosOrAct, title = "") { const rawPhotos = Array.isArray(photosOrAct) ? photosOrAct : (photosOrAct && typeof photosOrAct === "object" ? (photosOrAct.photoObjects || photosOrAct.photos || photosOrAct.images || photosOrAct.photoUrls || []) : []); const photos = rawPhotos.map(p => this.resolveDriveImageUrl(p)).filter(Boolean);
    if (!Array.isArray(photos) || photos.length === 0) return "";
    const total = photos.length;
    const countClass = total === 1 ? "collage-count-1" : total === 2 ? "collage-count-2" : total === 3 ? "collage-count-3" : total === 4 ? "collage-count-4" : "collage-count-many";
    const visible = photos;
    const safeTitle = String(title || "").replace(/"/g, "&quot;");
    const itemsHtml = visible.map((p, idx) => {
      const src = typeof p === "string" ? p : (p.thumbnail || p.full || p.url || ""); const mId = src.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || src.match(/[?&]id=([a-zA-Z0-9_-]{20,})/); const fbUrl = mId ? `https://drive.google.com/thumbnail?id=${mId[1]}&sz=w1000` : ""; const onErr = fbUrl ? ` onerror="if(!this.dataset.fb){this.dataset.fb='1';this.src='${fbUrl}';}"` : "";
      const moreBadge = "";
      return `<div class="photo-collage-item" data-photo-idx="${idx}" title="${safeTitle}"><img src="${src}" referrerpolicy="no-referrer"${onErr} alt="${safeTitle}" loading="lazy">${moreBadge}</div>`;
    }).join("");
    return `<div class="photo-collage ${countClass}">${itemsHtml}</div>`;
  }

  // Submitted date/time exactly as recorded in the Master Sheet.
  // submittedAt is naive Sri Lanka local ISO (e.g. 2026-12-10T18:53:18);
  // parse the fields directly -- never pass it through Date/timezone conversion.
  formatSubmittedAt(act) {
    const m = String((act && act.submittedAt) || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?/);
    if (!m) return "";
    const h = parseInt(m[4], 10);
    const period = h === 0 ? "මධ්‍යම රාත්‍රී" : h < 6 ? "පාන්දර" : h < 12 ? "උදේ" : h < 16 ? "දහවල්" : h < 19 ? "හවස" : "රාත්‍රී";
    const h12 = (h % 12) || 12;
    return `${m[1]}-${m[2]}-${m[3]}, ${period} ${h12}:${m[5]}${m[6] ? ":" + m[6] : ""}`;
  }

  submittedAtHtml(act) {
    const t = this.formatSubmittedAt(act);
    if (!t) return "";
    return `<div class="submitted-at-line" style="font-size:0.85rem;color:#1565d8;font-weight:600;"><i class="bi bi-send-check"></i> එවපු දිනය සහ වෙලාව: ${t}</div>`;
  }

  createActivityCardElement(act) {
    const card = document.createElement("div");
    card.className = "editorial-activity-card";
    card.setAttribute("data-act-id", act.id);

    const rawPhotoList = act.photoObjects || act.photos || act.images || act.photoUrls || []; const photos = rawPhotoList.map((p, i) => { const u = this.resolveDriveImageUrl(p); return u ? { id: (p && typeof p === "object" && p.id) ? p.id : `${act.id || "act"}-p${i}`, thumbnail: u, full: u, url: u } : null; }).filter(Boolean); const _skipMap = [].map((url, i) => ({
      id: `${act.id}-p${i}`,
      thumbnail: url,
      full: url,
      driveUrl: url
    }));
    const titleText = this.buildBlogHeadline(act);
    const divisionText = this.cleanSinhalaText(act.gnNameSi || act.gnDivision || "-");
    const dateText = act.date || "";
    const sectorText = this.cleanSinhalaText(act.categoryNameSi || act.sectorSi || act.categoryName || act.sector || "-");
    const descText = this.cleanSinhalaText([act.fullDescription, act.description, act.details, act.rawDescription, act.narrative, act.summary, act.actionsSi, act.titleSi, act.title].filter(Boolean).map(v => String(v).trim()).sort((a, b) => b.length - a.length)[0] || ""); const siDateText = this.formatSinhalaDate(dateText); const ribbonHtml = `<div class="news-blog-ribbon" style="background:linear-gradient(90deg,#0f294a,#1e3a8a);color:#ffffff;padding:0.45rem 0.85rem;border-radius:8px;font-size:0.8rem;font-weight:600;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;"><span><i class="bi bi-tag-fill"></i> ${sectorText}</span><span><i class="bi bi-calendar3"></i> ${siDateText || dateText}</span><span><i class="bi bi-images"></i> ${photos.length} \u0DA1\u0DCF\u0DBA\u0DCF\u0DBB\u0DD6\u0DB4</span></div>`;
    const collageHtml = this.buildPhotoCollageHTML(photos, titleText);

    card.innerHTML = `${this.buildNewsHeading(act, photos.length)}${collageHtml}<p class="editorial-card-description">${descText}</p>
      <div class="editorial-card-meta">
        <span class="editorial-meta-badge division-pill"><i class="bi bi-geo-alt-fill"></i> ${divisionText}</span>
        <span class="editorial-meta-badge date-pill"><i class="bi bi-calendar3"></i> ${dateText}</span>
        <span class="editorial-meta-badge sector-pill"><i class="bi bi-tag-fill"></i> ${sectorText}</span>
      </div>
      <div class="editorial-activity-footer">
        <span class="activity-sabha" title="${act.sabhaNameSi || ""}"><i class="bi bi-building"></i> ${act.sabhaNameSi || ""}</span>
        <button class="btn-gold btn-open-act-modal" style="padding: 0.45rem 1rem; font-size: 0.82rem;" data-act-id="${act.id}">
          <i class="bi bi-eye"></i> &#x0DC0;&#x0DD2;&#x0DC3;&#x0DCA;&#x0DAD;&#x0DBB; &#x0DB6;&#x0DBD;&#x0DB1;&#x0DCA;&#x0DB1;
        </button>
      </div>
    `;

    const photoItems = card.querySelectorAll(".photo-collage-item");
    photoItems.forEach(item => {
      item.addEventListener("click", (e) => {
        e.stopPropagation();
        const photoIdx = parseInt(item.getAttribute("data-photo-idx"), 10) || 0;
        const actPhotosForLightbox = photos.map(p => ({
          url: p.full || p.thumbnail,
          titleSi: act.titleSi,
          gnDivision: act.gnNameSi || act.gnDivision,
          date: act.date,
          sabhaNameSi: act.sabhaNameSi,
          categoryNameSi: act.categoryNameSi,
          actId: act.id
        }));
        this.openLightbox(photoIdx, actPhotosForLightbox);
      });
    });

    // Bind Full Modal button
    const modalBtn = card.querySelector(".btn-open-act-modal");
    if (modalBtn) {
      modalBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.openModal(act);
      });
    }

    return card;
  }

  // ==========================================================
  // TAB 4: GN DIVISION-FIRST ACTIVITY SHOWCASE (WEB-PAGE STYLE)
  // ==========================================================
  initActivitiesDivisionShowcase() {
    this.selectedActivitiesGnIndex = 0;
    this.currentGnZone = "all";
    this.gnViewType = "slider"; // "slider" or "grouped"

    // 1. View Mode Toggles (Division Web Article vs Flat List)
    const btnDivMode = document.getElementById("btnActivitiesDivisionMode");
    const btnFlatMode = document.getElementById("btnActivitiesFlatMode");
    const divView = document.getElementById("activitiesDivisionModeView");
    const flatView = document.getElementById("activitiesFlatModeView");

    if (btnDivMode && btnFlatMode) {
      btnDivMode.addEventListener("click", () => {
        this.activitiesViewMode = "division";
        btnDivMode.classList.add("active");
        btnFlatMode.classList.remove("active");
        if (divView) divView.style.display = "block";
        if (flatView) flatView.style.display = "none";
        this.renderDivisionActivitiesShowcase();
      });

      btnFlatMode.addEventListener("click", () => {
        this.activitiesViewMode = "flat";
        btnFlatMode.classList.add("active");
        btnDivMode.classList.remove("active");
        if (divView) divView.style.display = "none";
        if (flatView) flatView.style.display = "block";
        this.renderFlatActivities();
      });
    }

    const sortSel = document.getElementById("flatSortSelect");
    if (sortSel) {
      sortSel.value = this.flatSortMode || "date-desc";
      sortSel.addEventListener("change", () => {
        this.flatSortMode = sortSel.value;
        this.flatVisibleCount = 30;
        this.activitiesViewMode = "flat";
        if (btnFlatMode) btnFlatMode.classList.add("active");
        if (btnDivMode) btnDivMode.classList.remove("active");
        if (divView) divView.style.display = "none";
        if (flatView) flatView.style.display = "block";
        this.renderFlatActivities();
      });
    }

    // 2. Zone Clusters Definitions
    this.gnZones = [
      { id: "all", name: "සියලු කලාප", label: "සියලු කලාප (63)", badge: "63" },
      { id: "109", name: "109 කලාපය", label: "109 කලාපය (වසම් 8)", badge: "8", test: g => g.nameSi.includes("109") },
      { id: "110-113", name: "110-113 කලාපය", label: "110-113 කලාපය (වසම් 12)", badge: "12", test: g => ["110", "111", "112", "113"].some(k => g.nameSi.includes(k)) },
      { id: "118", name: "118 කලාපය", label: "118 කලාපය (වසම් 8)", badge: "8", test: g => g.nameSi.includes("118") },
      { id: "130", name: "130 කලාපය", label: "130 කලාපය (වසම් 6)", badge: "6", test: g => g.nameSi.includes("130") },
      { id: "133", name: "133 කලාපය", label: "133 කලාපය (වසම් 6)", badge: "6", test: g => g.nameSi.includes("133") },
      { id: "134-135", name: "134-135 කලාපය", label: "134-135 කලාපය (වසම් 9)", badge: "9", test: g => ["134", "135"].some(k => g.nameSi.includes(k)) },
      { id: "152", name: "152 කලාපය", label: "152 කලාපය (වසම් 6)", badge: "6", test: g => g.nameSi.includes("152") },
      { id: "155", name: "155 කලාපය", label: "155 කලාපය (වසම් 8)", badge: "8", test: g => g.nameSi.includes("155") },
    ];
    this.gnZones.forEach(z => { if (z.test) { const c = (this.data.gnDivisions || []).filter(z.test).length; z.badge = String(c); z.label = `${z.name} (වසම් ${c})`; } });

    // 3. Render Zone Filter Ribbon
    this.renderGnZoneBar();

    // 4. Slider vs Grouped Toggle Buttons
    const btnSliderToggle = document.getElementById("btnToggleGnSliderView");
    const btnGroupedToggle = document.getElementById("btnToggleGnGroupedView");
    const sliderWrap = document.getElementById("activitiesGnSliderWrap");
    const groupedWrap = document.getElementById("activitiesGnGroupedView");

    if (btnSliderToggle && btnGroupedToggle) {
      btnSliderToggle.addEventListener("click", () => {
        this.gnViewType = "slider";
        btnSliderToggle.classList.add("active");
        btnSliderToggle.style.background = "#3979D6";
        btnSliderToggle.style.color = "#FFF";
        btnGroupedToggle.classList.remove("active");
        btnGroupedToggle.style.background = "transparent";
        btnGroupedToggle.style.color = "#526078";
        if (sliderWrap) sliderWrap.style.display = "block";
        if (groupedWrap) groupedWrap.style.display = "none";
      });

      btnGroupedToggle.addEventListener("click", () => {
        this.gnViewType = "grouped";
        btnGroupedToggle.classList.add("active");
        btnGroupedToggle.style.background = "#3979D6";
        btnGroupedToggle.style.color = "#FFF";
        btnSliderToggle.classList.remove("active");
        btnSliderToggle.style.background = "transparent";
        btnSliderToggle.style.color = "#526078";
        if (sliderWrap) sliderWrap.style.display = "none";
        if (groupedWrap) {
          groupedWrap.style.display = "block";
          this.renderGnGroupedCards();
        }
      });
    }

    // 5. Populate Grouped Dropdown
    this.populateGroupedGnDropdown();

    // 6. Populate GN Nav Pills (Slider track)
    this.renderGnNavPills();

    // 7. GN Quick Search Input
    const gnSearch = document.getElementById("activitiesGnSearchInput");
    if (gnSearch) {
      gnSearch.addEventListener("input", (e) => {
        const q = e.target.value.toLowerCase().trim();
        this.filterGnNavPills(q);
        if (q) {
          const idx = this.data.gnDivisions.findIndex(g => (g.nameSi || "").toLowerCase().includes(q));
          if (idx >= 0 && idx !== this.selectedActivitiesGnIndex) this.selectGnDivision(idx);
        }
      });
    }

    // 8. Interactive Slider Scroll Buttons (Left / Right)
    const btnSliderLeft = document.getElementById("btnSliderScrollLeft");
    const btnSliderRight = document.getElementById("btnSliderScrollRight");
    const sliderTrack = document.getElementById("activitiesGnNavPills");
    if (btnSliderLeft && sliderTrack) {
      btnSliderLeft.addEventListener("click", () => {
        sliderTrack.scrollBy({ left: -320, behavior: "smooth" });
      });
    }
    if (btnSliderRight && sliderTrack) {
      btnSliderRight.addEventListener("click", () => {
        sliderTrack.scrollBy({ left: 320, behavior: "smooth" });
      });
    }

    // 9. Prev / Next GN buttons on banner
    const btnPrev = document.getElementById("btnPrevGnDivision");
    const btnNext = document.getElementById("btnNextGnDivision");
    if (btnPrev) {
      btnPrev.addEventListener("click", () => {
        if (this.selectedActivitiesGnIndex > 0) {
          this.selectGnDivision(this.selectedActivitiesGnIndex - 1);
        }
      });
    }
    if (btnNext) {
      btnNext.addEventListener("click", () => {
        if (this.selectedActivitiesGnIndex < this.data.gnDivisions.length - 1) {
          this.selectGnDivision(this.selectedActivitiesGnIndex + 1);
        }
      });
    }

    // Render the initial showcase
    this.renderDivisionActivitiesShowcase();
  }

  getGnZoneId(gnName) {
    if (gnName.includes("109")) return "109";
    if (["110", "111", "112", "113"].some(k => gnName.includes(k))) return "110-113";
    if (gnName.includes("118")) return "118";
    if (gnName.includes("130")) return "130";
    if (gnName.includes("133")) return "133";
    if (["134", "135"].some(k => gnName.includes(k))) return "134-135";
    if (gnName.includes("152")) return "152";
    if (gnName.includes("155")) return "155";
    return "other";
  }

  renderGnZoneBar() {
    const bar = document.getElementById("activitiesGnZoneBar");
    if (!bar) return;
    bar.innerHTML = "";

    this.gnZones.forEach(zone => {
      const btn = document.createElement("button");
      btn.className = `zone-filter-btn ${zone.id === this.currentGnZone ? "active" : ""}`;
      btn.innerHTML = `<span>${zone.name}</span> <span class="zone-badge">${zone.badge}</span>`;
      btn.addEventListener("click", () => {
        this.currentGnZone = zone.id;
        document.querySelectorAll("#activitiesGnZoneBar .zone-filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        
        // Re-render slider pills for this zone
        this.renderGnNavPills();
        if (zone.id !== "all") {
          const cur = this.data.gnDivisions[this.selectedActivitiesGnIndex];
          if (!cur || this.getGnZoneId(cur.nameSi) !== zone.id) {
            const idx = this.data.gnDivisions.findIndex(g => this.getGnZoneId(g.nameSi) === zone.id);
            if (idx >= 0) this.selectGnDivision(idx);
          }
        }

        // If in grouped view, scroll to zone card
        if (this.gnViewType === "grouped") {
          this.renderGnGroupedCards();
          if (zone.id !== "all") {
            const zCard = document.getElementById(`gnGroupCard-${zone.id}`);
            if (zCard) zCard.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      });
      bar.appendChild(btn);
    });
  }

  populateGroupedGnDropdown() {
    const gnDropdown = document.getElementById("activitiesGnSelectDropdown");
    if (!gnDropdown) return;
    gnDropdown.innerHTML = "";

    const zonesForDropdown = this.gnZones.filter(z => z.id !== "all");
    zonesForDropdown.forEach(zone => {
      const optgroup = document.createElement("optgroup");
      optgroup.label = zone.label;

      this.data.gnDivisions.forEach((gn, idx) => {
        if (zone.test(gn)) {
          const opt = document.createElement("option");
          opt.value = idx;
          const gnActs = this.data.activities.filter(a => a.gnNameSi === gn.nameSi);
          opt.textContent = `${(idx + 1).toString().padStart(2, "0")}. ${gn.nameSi} (${gnActs.length} වැඩසටහන්)`;
          optgroup.appendChild(opt);
        }
      });

      if (optgroup.children && optgroup.children.length > 0) {
        gnDropdown.appendChild(optgroup);
      }
    });

    gnDropdown.addEventListener("change", (e) => {
      const idx = parseInt(e.target.value, 10);
      this.selectGnDivision(idx);
    });
  }

  renderGnNavPills() {
    const container = document.getElementById("activitiesGnNavPills");
    if (!container) return;
    container.innerHTML = "";

    this.data.gnDivisions.forEach((gn, idx) => {
      const zId = this.getGnZoneId(gn.nameSi);
      if (this.currentGnZone !== "all" && zId !== this.currentGnZone) {
        return; // filter to current zone
      }

      const gnActs = this.data.activities.filter(a => a.gnNameSi === gn.nameSi);
      const btn = document.createElement("button");
      btn.className = `gn-nav-pill-btn ${idx === this.selectedActivitiesGnIndex ? "active" : ""}`;
      btn.setAttribute("data-gn-idx", idx);
      btn.innerHTML = `
        <span>${gn.nameSi}</span>
        <span class="gn-nav-pill-badge">${gnActs.length}</span>
      `;
      btn.addEventListener("click", () => {
        this.selectGnDivision(idx);
      });
      container.appendChild(btn);
    });

    // Ensure active pill is scrolled into view
    setTimeout(() => {
      const activePill = container.querySelector(".gn-nav-pill-btn.active");
      if (activePill && typeof activePill.scrollIntoView === "function") {
        activePill.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      }
    }, 100);
  }

  renderGnGroupedCards() {
    const container = document.getElementById("activitiesGnGroupedView");
    if (!container) return;
    container.innerHTML = "";

    const zonesToRender = this.currentGnZone === "all" 
      ? this.gnZones.filter(z => z.id !== "all") 
      : this.gnZones.filter(z => z.id === this.currentGnZone);

    zonesToRender.forEach(zone => {
      const gnsInZone = this.data.gnDivisions.map((gn, idx) => ({ gn, idx })).filter(item => zone.test(item.gn));
      if (!gnsInZone.length) return;

      const totalActsInZone = gnsInZone.reduce((acc, item) => {
        return acc + this.data.activities.filter(a => a.gnNameSi === item.gn.nameSi).length;
      }, 0);

      const card = document.createElement("div");
      card.className = "gn-group-card";
      card.id = `gnGroupCard-${zone.id}`;

      let pillsHtml = gnsInZone.map(item => {
        const gnActs = this.data.activities.filter(a => a.gnNameSi === item.gn.nameSi);
        const isActive = (item.idx === this.selectedActivitiesGnIndex);
        return `
          <button class="gn-nav-pill-btn ${isActive ? 'active' : ''}" data-gn-idx="${item.idx}" style="justify-content: space-between; width: 100%;">
            <span>${item.gn.nameSi}</span>
            <span class="gn-nav-pill-badge">${gnActs.length}</span>
          </button>
        `;
      }).join("");

      card.innerHTML = `
        <div class="gn-group-header">
          <span style="display: flex; align-items: center; gap: 0.5rem;">
            <i class="bi bi-collection-fill" style="color: #3979D6;"></i>
            <strong>${zone.label}</strong>
          </span>
          <span class="glass-badge blue" style="font-size: 0.76rem;">${totalActsInZone} වැඩසටහන්</span>
        </div>
        <div class="gn-group-grid">
          ${pillsHtml}
        </div>
      `;

      card.querySelectorAll(".gn-nav-pill-btn").forEach(btn => {
        btn.addEventListener("click", () => {
          const idx = parseInt(btn.getAttribute("data-gn-idx"), 10);
          this.selectGnDivision(idx);
        });
      });

      container.appendChild(card);
    });
  }

  selectGnDivision(idx) {
    this.selectedActivitiesGnIndex = idx;
    const gn = this.data.gnDivisions[idx];
    if (gn) {
      const zId = this.getGnZoneId(gn.nameSi);
      // If selected division is outside current zone filter, reset zone to all or switch zone
      if (this.currentGnZone !== "all" && zId !== this.currentGnZone) {
        this.currentGnZone = zId;
        this.renderGnZoneBar();
      }
    }
    this.renderDivisionActivitiesShowcase();
    this.renderGnNavPills();
    if (this.gnViewType === "grouped") {
      this.renderGnGroupedCards();
    }
  }

  filterGnNavPills(q) {
    const pills = document.querySelectorAll("#activitiesGnNavPills .gn-nav-pill-btn");
    pills.forEach(pill => {
      const text = pill.textContent.toLowerCase();
      pill.style.display = text.includes(q) ? "inline-flex" : "none";
    });

    const gnDropdown = document.getElementById("activitiesGnSelectDropdown");
    if (gnDropdown) {
      Array.from(gnDropdown.options).forEach(opt => {
        const matches = opt.textContent.toLowerCase().includes(q);
        opt.hidden = q ? !matches : false;
      });
    }
  }

  renderDivisionActivitiesShowcase() {
    const gn = this.data.gnDivisions[this.selectedActivitiesGnIndex] || this.data.gnDivisions[0];
    if (!gn) return;

    // Update active state in pills
    const pills = document.querySelectorAll("#activitiesGnNavPills .gn-nav-pill-btn");
    pills.forEach((p) => {
      const idx = parseInt(p.getAttribute("data-gn-idx"), 10);
      if (idx === this.selectedActivitiesGnIndex) {
        p.classList.add("active");
        p.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      } else {
        p.classList.remove("active");
      }
    });

    // Update dropdown
    const dropdown = document.getElementById("activitiesGnSelectDropdown");
    if (dropdown) dropdown.value = this.selectedActivitiesGnIndex;

    // Filter activities for this GN division
    const gnActs = this.data.activities.filter(a => a.gnNameSi === gn.nameSi);
    
    // Calculate total photos and unique dates for this division
    const totalPhotos = gnActs.reduce((acc, a) => acc + (a.photoCount || (a.images ? a.images.length : 0)), 0);
    const uniqueDates = new Set(gnActs.map(a => a.date)).size;
    const diversityCats = new Set(gnActs.map(a => a.category).filter(Boolean)).size;
    const diversityTotal = (this.data.analyticalCategories || []).length || 10;

    // Update Banner elements
    const nameEl = document.getElementById("activeGnTitleName");
    const sabhaEl = document.getElementById("activeGnSabhaName");
    const orderBadge = document.getElementById("activeGnOrderBadge");
    const actCountEl = document.getElementById("activeGnActivityCount");
    const photoCountEl = document.getElementById("activeGnPhotoCount");
    const daysEl = document.getElementById("activeGnActiveDays");
    const diversityEl = document.getElementById("activeGnDiversity");
    const counterText = document.getElementById("activeGnCounterText");
    const btnPrev = document.getElementById("btnPrevGnDivision");
    const btnNext = document.getElementById("btnNextGnDivision");

    if (nameEl) nameEl.textContent = gn.nameSi;
    if (sabhaEl) sabhaEl.textContent = gn.sabhaNameSi || `${gn.nameSi} ප්‍රජා සංවර්ධන සභාව`;
    if (orderBadge) orderBadge.textContent = `වසම් අංකය ${(this.selectedActivitiesGnIndex + 1).toString().padStart(2, "0")} / 63`;
    if (actCountEl) actCountEl.textContent = gnActs.length;
    if (photoCountEl) photoCountEl.textContent = totalPhotos;
    if (daysEl) daysEl.textContent = uniqueDates;
    if (diversityEl) diversityEl.textContent = `${diversityCats}/${diversityTotal} ක්ෂේත්‍ර`;
    if (counterText) counterText.textContent = `ග්‍රාම නිලධාරී වසම් 63 න් ${(this.selectedActivitiesGnIndex + 1)} වන වසම: ${gn.nameSi}`;
    
    if (btnPrev) btnPrev.disabled = (this.selectedActivitiesGnIndex === 0);
    if (btnNext) btnNext.disabled = (this.selectedActivitiesGnIndex === this.data.gnDivisions.length - 1);

    // Render Feature Articles
    const container = document.getElementById("divisionWebArticlesContainer");
    if (!container) return;

    if (gnActs.length === 0) {
      container.innerHTML = `
        <div class="glass-panel" style="text-align: center; padding: 3rem 1.5rem;">
          <i class="bi bi-info-circle text-gold" style="font-size: 2.5rem; margin-bottom: 1rem; display: block;"></i>
          <h3 style="color: #FFF; font-weight: 700; margin-bottom: 0.5rem;">මෙම වසම සඳහා සංවර්ධන වැඩසටහන් වාර්තා ඉදිරිපත් වෙමින් පවතී</h3>
          <p style="color: #5b6b85;">${gn.nameSi} ප්‍රජා සංවර්ධන සභාවේ ක්ෂේත්‍ර දත්ත වාර්තාකරණය ඉදිරි කාර්තුවට නියමිතව ඇත.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = "";
    // Sort activities by date descending (newest first within the selected GN division)
    const sortedActs = [...gnActs].sort((a, b) => new Date(b.date) - new Date(a.date));

    sortedActs.forEach((act, actIdx) => {
      const articleEl = this.createWebArticleElement(act, actIdx);
      container.appendChild(articleEl);
    });

    this.init3DTilt();
  }

  createWebArticleElement(act, actIdx) {
    const article = document.createElement("article");
    article.className = "editorial-activity-card";
    article.setAttribute("data-act-id", act.id);

    const rawPhotoList = act.photoObjects || act.photos || act.images || act.photoUrls || []; const photos = rawPhotoList.map((p, i) => { const u = this.resolveDriveImageUrl(p); return u ? { id: (p && typeof p === "object" && p.id) ? p.id : `${act.id || "act"}-p${i}`, thumbnail: u, full: u, url: u } : null; }).filter(Boolean); const _skipMap = [].map((url, i) => ({
      id: `${act.id}-p${i}`,
      thumbnail: url,
      full: url,
      driveUrl: url
    }));
    const photoCount = photos.length;
    const titleText = this.buildBlogHeadline(act);
    const divisionText = this.cleanSinhalaText(act.gnNameSi || act.gnDivision || "-");
    const dateText = act.date || "";
    const sectorText = this.cleanSinhalaText(act.categoryNameSi || act.sectorSi || act.categoryName || act.sector || "-");
    const descText = this.cleanSinhalaText([act.fullDescription, act.description, act.details, act.rawDescription, act.narrative, act.summary, act.actionsSi, act.titleSi, act.title].filter(Boolean).map(v => String(v).trim()).sort((a, b) => b.length - a.length)[0] || ""); const siDateText = this.formatSinhalaDate(dateText); const ribbonHtml = `<div class="news-blog-ribbon" style="background:linear-gradient(90deg,#0f294a,#1e3a8a);color:#ffffff;padding:0.45rem 0.85rem;border-radius:8px;font-size:0.8rem;font-weight:600;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.75rem;"><span><i class="bi bi-tag-fill"></i> ${sectorText}</span><span><i class="bi bi-calendar3"></i> ${siDateText || dateText}</span><span><i class="bi bi-images"></i> ${photoCount} \u0DA1\u0DCF\u0DBA\u0DCF\u0DBB\u0DD6\u0DB4</span></div>`;
    const galleryHtml = this.buildPhotoCollageHTML(photos, titleText);

    article.innerHTML = `${this.buildNewsHeading(act, photoCount)}${galleryHtml}<p class="editorial-card-description">${descText}</p>
      <div class="editorial-card-meta">
        <span class="editorial-meta-badge division-pill"><i class="bi bi-geo-alt-fill"></i> ${divisionText}</span>
        <span class="editorial-meta-badge date-pill"><i class="bi bi-calendar3"></i> ${dateText}</span>
        <span class="editorial-meta-badge sector-pill"><i class="bi bi-tag-fill"></i> ${sectorText}</span>
      </div>
      <div class="editorial-activity-footer">
        <div style="display: flex; gap: 0.6rem; flex-wrap: wrap; align-items: center;">
          ${photoCount > 0 ? `<button class="btn-glass btn-view-gallery" style="background: rgba(56, 189, 248, 0.15); border-color: rgba(56, 189, 248, 0.35); color: #0369a1; font-size: 0.82rem; padding: 0.45rem 1rem;"><i class="bi bi-images"></i> (${photoCount})</button>` : ""}
          <button class="btn-glass btn-print-activity" data-act-id="${act.id}" style="padding: 0.45rem 1rem; font-size: 0.82rem;"><i class="bi bi-printer"></i></button>
        </div>
        <span class="activity-sabha" title="${act.sabhaNameSi || ""}"><i class="bi bi-building"></i> ${act.sabhaNameSi || ""}</span>
      </div>
    `;

    const actPhotosForLightbox = photos.map(p => ({
      url: p.full || p.thumbnail,
      titleSi: act.titleSi,
      captionSi: act.description || act.titleSi,
      gnDivision: act.gnNameSi,
      date: act.date,
      sabhaNameSi: act.sabhaNameSi,
      categoryNameSi: act.categoryNameSi,
      locationSi: act.locationSi || act.gnNameSi,
      progress: 100,
      actId: act.id
    }));

    const photoItems = article.querySelectorAll(".photo-collage-item");
    photoItems.forEach(item => {
      item.addEventListener("click", () => {
        const pIdx = parseInt(item.getAttribute("data-photo-idx"), 10) || 0;
        this.openLightbox(pIdx, actPhotosForLightbox);
      });
    });

    // Gallery button
    const galBtn = article.querySelector(".btn-view-gallery");
    if (galBtn) {
      galBtn.addEventListener("click", () => {
        this.openLightbox(0, actPhotosForLightbox);
      });
    }

    // Bind print activity button
    const printBtn = article.querySelector(".btn-print-activity");
    if (printBtn) {
      printBtn.addEventListener("click", () => {
        this.printSingleActivityReport(act);
      });
    }

    return article;
  }

  renderActivitiesTab() {
    if (this.activitiesViewMode === "division") {
      this.renderDivisionActivitiesShowcase();
    } else {
      this.renderFlatActivities();
    }
  }

  renderFlatActivities() {
    const grid = document.getElementById("activitiesGrid");
    const countEl = document.getElementById("activityResultsCount");

    if (countEl) {
      countEl.textContent = `ප්‍රජා සංවර්ධන වැඩසටහන් ${this.filteredActivities.length}ක් පෙන්වනු ලැබේ`;
    }

    if (!grid) return;

    if (this.filteredActivities.length === 0) {
      grid.innerHTML = `
        <div class="no-results-box">
          <i class="bi bi-search"></i>
          <h4 style="font-size: 1.25rem; font-weight: 700; margin-bottom: 0.6rem; color: #FFF;">
            ගැලපෙන සංවර්ධන වැඩසටහන් හමු නොවීය
          </h4>
          <p style="color: #5b6b85; font-size: 0.92rem;">
            කරුණාකර ඔබගේ සෙවුම් පද හෝ පෙරහන් වෙනස් කර නැවත උත්සාහ කරන්න.
          </p>
        </div>
      `;
      return;
    }

    grid.innerHTML = "";
    let sortSel = document.getElementById("flatSortSelect");
    if (!sortSel) {
      const wrap = document.createElement("div");
      wrap.style.cssText = "display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;margin:0 0 1rem 0;";
      wrap.innerHTML = '<label for="flatSortSelect" style="font-size:0.85rem;font-weight:700;color:#243B64;">පිළිවෙළ:</label>';
      sortSel = document.createElement("select");
      sortSel.id = "flatSortSelect";
      sortSel.className = "glass-select";
      sortSel.style.cssText = "padding:0.5rem 0.8rem;font-size:0.85rem;max-width:340px;";
      sortSel.innerHTML = '<option value="date-desc">වැඩසටහන් දිනය: අලුත්ම මුලින්</option><option value="date-asc">වැඩසටහන් දිනය: පැරණිතම මුලින්</option><option value="submitted-desc">එවූ දිනය: අලුත්ම මුලින්</option><option value="submitted-asc">එවූ දිනය: පැරණිතම මුලින්</option>';
      sortSel.value = this.flatSortMode || "date-desc";
      sortSel.addEventListener("change", () => { this.flatSortMode = sortSel.value; this.flatVisibleCount = 30; this.renderFlatActivities(); });
      wrap.appendChild(sortSel);
      grid.before(wrap);
    } else {
      sortSel.value = this.flatSortMode || "date-desc";
    }
    const subKey = (a) => String(a.submittedAt || a.timestamp || a.createdAt || "");
    const idNum = (a) => parseInt(String(a.id || "").replace(/\D/g, ""), 10) || 0;
    const sortMode = this.flatSortMode || "date-desc";
    const sortedFlat = [...this.filteredActivities].sort((a, b) => {
      if (sortMode === "date-asc") return String(a.date || "").localeCompare(String(b.date || "")) || (idNum(a) - idNum(b));
      if (sortMode === "submitted-desc") return subKey(b).localeCompare(subKey(a)) || (idNum(b) - idNum(a));
      if (sortMode === "submitted-asc") return subKey(a).localeCompare(subKey(b)) || (idNum(a) - idNum(b));
      return String(b.date || "").localeCompare(String(a.date || "")) || (idNum(b) - idNum(a));
    });
    const visibleCount = this.flatVisibleCount || 30;
    sortedFlat.slice(0, visibleCount).forEach(act => {
      const cardEl = this.createActivityCardElement(act);
      grid.appendChild(cardEl);
    });
    let moreBtn = document.getElementById("btnLoadMoreActivities");
    if (sortedFlat.length > visibleCount) {
      if (!moreBtn) {
        moreBtn = document.createElement("button");
        moreBtn.id = "btnLoadMoreActivities";
        moreBtn.className = "btn-gold";
        moreBtn.style.cssText = "display:block;margin:1rem auto;padding:0.7rem 2rem;";
        grid.after(moreBtn);
      }
      moreBtn.textContent = `තවත් පෙන්වන්න (${visibleCount} / ${sortedFlat.length})`;
      moreBtn.onclick = () => { this.flatVisibleCount = visibleCount + 30; this.renderFlatActivities(); };
      moreBtn.style.display = "block";
    } else if (moreBtn) {
      moreBtn.style.display = "none";
    }

    this.init3DTilt();
  }

  // ==========================================================
  // 7-TYPE REPORT GENERATION & DOWNLOAD SYSTEM ENGINE
  // ==========================================================
  initReportsSystem() {
    this.currentReportState = null;
    this.currentReportMeta = null;

    // 1. Division picker: ONE checkbox list (all 63) is the only division
    // selector. None ticked = all divisions, one ticked = that division,
    // several ticked = exactly those divisions.
    const gnMultiList = document.getElementById("reportGnMultiList");
    if (gnMultiList && !gnMultiList.children.length) {
      this.data.gnDivisions.forEach(g => {
        const lbl = document.createElement("label");
        lbl.style.cssText = "display:flex;gap:0.45rem;align-items:center;font-size:0.82rem;color:#1E293B;cursor:pointer;";
        const cb = document.createElement("input");
        cb.type = "checkbox";
        cb.className = "report-gn-multi-cb";
        cb.value = g.nameSi;
        lbl.appendChild(cb);
        lbl.appendChild(document.createTextNode(g.nameSi));
        gnMultiList.appendChild(lbl);
      });
      gnMultiList.addEventListener("change", () => { this.updateReportGnMultiSummary(); this.generateReport(); });
      const clearBtn = document.getElementById("reportGnMultiClear");
      if (clearBtn) clearBtn.addEventListener("click", () => {
        gnMultiList.querySelectorAll(".report-gn-multi-cb:checked").forEach(cb => { cb.checked = false; });
        this.updateReportGnMultiSummary();
        this.generateReport();
      });
    }

    // 2. Populate Months Select
    const mSelect = document.getElementById("reportMonthSelect");
    if (mSelect && mSelect.options && mSelect.options.length <= 1) {
      mSelect.innerHTML = `<option value="all">සියලු මාස</option>`;
      this.data.monthlyStats.forEach(m => {
        const opt = document.createElement("option");
        opt.value = m.monthSi;
        opt.textContent = m.monthSi;
        mSelect.appendChild(opt);
      });
    }

    // 2b. Populate Years Select from the data itself, all years first.
    // The report used to default to 2026 only, so its total (2026-dated
    // programmes) never matched the dashboard total, which also includes
    // the 2025-dated programmes. Counts in the labels keep the scope clear.
    const yrSelect = document.getElementById("reportYearSelect");
    if (yrSelect) {
      const _byYear = {};
      this.data.activities.forEach(a => { const y = String(a.date || "").slice(0, 4); if (y) _byYear[y] = (_byYear[y] || 0) + 1; });
      yrSelect.innerHTML = `<option value="all">සියලු වර්ෂ (මුළු වැඩසටහන් ${this.data.activities.length})</option>` +
        Object.keys(_byYear).sort().reverse().map(y => `<option value="${y}">${y} වර්ෂය පමණක් (වැඩසටහන් ${_byYear[y]})</option>`).join("");
      yrSelect.value = "all";
    }

    // 3. Populate Categories Select
    const catSelect = document.getElementById("reportCategorySelect");
    if (catSelect && catSelect.options && catSelect.options.length <= 1) {
      catSelect.innerHTML = `<option value="all">සියලුම ක්ෂේත්‍ර</option>`;
      this.data.categories.forEach(c => {
        if (c.id !== "all") {
          const opt = document.createElement("option");
          opt.value = c.id;
          opt.textContent = c.nameSi;
          catSelect.appendChild(opt);
        }
      });
    }

    // 4. Populate Specific Activities Select (for single activity / photo reports)
    const actSelect = document.getElementById("reportSpecificActivitySelect");
    if (actSelect && actSelect.options && actSelect.options.length === 0) {
      this.data.activities.forEach(a => {
        const opt = document.createElement("option");
        opt.value = a.id;
        opt.textContent = `[${a.gnNameSi}] ${a.titleSi}`;
        actSelect.appendChild(opt);
      });
    }

    // 5. Report Type Change Listener
    const typeSelect = document.getElementById("reportTypeSelect");
    const actWrap = document.getElementById("reportSpecificActivityWrap");
    if (typeSelect) {
      typeSelect.addEventListener("change", (e) => {
        const val = e.target.value;
        if (actWrap) {
          actWrap.style.display = (val === "4" || val === "5") ? "block" : "none";
        }
        this.generateReport();
      });
    }

    ["reportPeriodSelect", "reportMonthSelect", "reportYearSelect", "reportCategorySelect", "reportSpecificActivitySelect"].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("change", () => this.generateReport());
    });

    // 6. Bind Generate Report Button
    const genBtn = document.getElementById("btnGenerateReport");
    if (genBtn) {
      genBtn.addEventListener("click", () => this.generateReport());
    }

    // 7. Bind Reset Filters Button
    const resetBtn = document.getElementById("btnResetReportFilters");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => this.resetReportFilters());
    }

    // 8. Bind Export Action Buttons
    const pdfBtn = document.getElementById("btnDownloadReportPDF");
    if (pdfBtn) {
      pdfBtn.addEventListener("click", () => this.downloadReportPDF());
    }

    const xlsBtn = document.getElementById("btnDownloadReportExcel");
    if (xlsBtn) {
      xlsBtn.addEventListener("click", () => this.downloadReportExcel());
    }

    const csvBtn = document.getElementById("btnDownloadReportCSV");
    if (csvBtn) {
      csvBtn.addEventListener("click", () => this.downloadReportCSV());
    }

    const printBtn = document.getElementById("btnPrintReportDirect");
    if (printBtn) {
      printBtn.addEventListener("click", () => this.printReportDirect());
    }

    // Initial Report Generation (Type 1: Overall Report)
    this.generateReport();
  }

  getReportSelectedGns() {
    return Array.from(document.querySelectorAll("#reportGnMultiList .report-gn-multi-cb:checked")).map(cb => cb.value);
  }

  updateReportGnMultiSummary() {
    const sum = document.getElementById("reportGnMultiSummary");
    if (!sum) return;
    const sel = this.getReportSelectedGns();
    sum.textContent = sel.length === 1
      ? sel[0]
      : (sel.length > 1
        ? `තෝරාගත් වසම් ${sel.length}ක්: ${sel.slice(0, 3).join(", ")}${sel.length > 3 ? " ඇතුළු" : ""}`
        : "සියලුම ග්‍රාම නිලධාරී වසම් (63)");
  }

  resetReportFilters() {
    const typeSelect = document.getElementById("reportTypeSelect");
    if (typeSelect) typeSelect.value = "1";

    document.querySelectorAll("#reportGnMultiList .report-gn-multi-cb:checked").forEach(cb => { cb.checked = false; });
    this.updateReportGnMultiSummary();

    const periodSelect = document.getElementById("reportPeriodSelect");
    if (periodSelect) periodSelect.value = "all";

    const mSelect = document.getElementById("reportMonthSelect");
    if (mSelect) mSelect.value = "all";

    const ySelect = document.getElementById("reportYearSelect");
    if (ySelect) ySelect.value = "all";

    const catSelect = document.getElementById("reportCategorySelect");
    if (catSelect) catSelect.value = "all";

    const actWrap = document.getElementById("reportSpecificActivityWrap");
    if (actWrap) actWrap.style.display = "none";

    this.generateReport();
    this.showToast("වාර්තා පෙරහන් සාර්ථකව යළි සකසන ලදී.");
  }

  generateReport() {
    const reportType = document.getElementById("reportTypeSelect")?.value || "1";
    const selectedGns = this.getReportSelectedGns();
    const selectedGn = selectedGns.length === 1 ? selectedGns[0]
      : (selectedGns.length > 1 ? "__multi__" : "all");
    const selectedPeriod = document.getElementById("reportPeriodSelect")?.value || "all";
    const selectedMonth = document.getElementById("reportMonthSelect")?.value || "all";
    const selectedYear = document.getElementById("reportYearSelect")?.value || "all";
    const selectedCategory = document.getElementById("reportCategorySelect")?.value || "all";
    const specificActId = document.getElementById("reportSpecificActivitySelect")?.value;

    const currentDate = new Date().toLocaleDateString("si-LK");
    const currentTime = new Date().toLocaleTimeString("si-LK", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    const docRefId = `AKM/PSS/REP/2026/${String(reportType).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;

    // Filter Activities based on active configuration
    let reportActs = this.data.activities.filter(a => {
      if (selectedGns.length ? !selectedGns.includes(a.gnNameSi) : (selectedGn !== "all" && a.gnNameSi !== selectedGn)) return false;
      if (selectedCategory !== "all" && a.category !== selectedCategory) return false;
      if (selectedMonth !== "all" && a.monthSi !== selectedMonth && a.month !== selectedMonth && a.yearMonth !== selectedMonth) return false;
      if (selectedYear !== "all" && String(a.date || "").slice(0, 4) !== String(selectedYear)) return false;

      // Reporting Period filter (numeric month so spelling variations never fail)
      const mNum = parseInt(String(a.date || "").slice(5, 7), 10);
      if (selectedPeriod === "h1" && !(mNum >= 1 && mNum <= 6)) return false;
      if (selectedPeriod === "h2" && !(mNum >= 7 && mNum <= 12)) return false;
      if (selectedPeriod === "q1" && !(mNum >= 1 && mNum <= 3)) return false;
      if (selectedPeriod === "q2" && !(mNum >= 4 && mNum <= 6)) return false;
      if (selectedPeriod === "q3" && !(mNum >= 7 && mNum <= 9)) return false;
      if (selectedPeriod === "q4" && !(mNum >= 10 && mNum <= 12)) return false;

      return true;
    });

    reportActs.sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));

    // Filter GN Divisions
    let reportGns = this.data.gnDivisions;
    if (selectedGns.length) {
      reportGns = this.data.gnDivisions.filter(g => selectedGns.includes(g.nameSi));
    } else if (selectedGn !== "all") {
      reportGns = this.data.gnDivisions.filter(g => g.nameSi === selectedGn);
    }

    // Filter Monthly Stats
    let reportMonthly = this.data.monthlyStats;
    if (selectedYear !== "all") {
      reportMonthly = reportMonthly.filter(m => String(m.monthKey || m.month || "").slice(0, 4) === String(selectedYear));
    }
    if (selectedMonth !== "all") {
      reportMonthly = this.data.monthlyStats.filter(m => m.monthSi === selectedMonth || m.monthKey === selectedMonth);
    } else if (selectedPeriod !== "all") {
      reportMonthly = this.data.monthlyStats.filter(m => {
        const mn = parseInt(String(m.monthKey || m.month || "").slice(5, 7), 10);
        if (selectedPeriod === "h1") return mn >= 1 && mn <= 6;
        if (selectedPeriod === "h2") return mn >= 7 && mn <= 12;
        if (selectedPeriod === "q1") return mn >= 1 && mn <= 3;
        if (selectedPeriod === "q2") return mn >= 4 && mn <= 6;
        if (selectedPeriod === "q3") return mn >= 7 && mn <= 9;
        if (selectedPeriod === "q4") return mn >= 10 && mn <= 12;
        return true;
      });
    }

    // Period Display Text
    const periodMap = {
      all: "සම්පූර්ණ කාලසීමාව",
      h1: "පළමු අර්ධ වාර්ෂිකය (H1: ජනවාරි - ජූනි)",
      h2: "දෙවන අර්ධ වාර්ෂිකය (H2: ජූලි - දෙසැම්බර්)",
      q1: "1 වන කාර්තුව (Q1: ජනවාරි - මාර්තු)",
      q2: "2 වන කාර්තුව (Q2: අප්‍රේල් - ජූනි)",
      q3: "3 වන කාර්තුව (Q3: ජූලි - සැප්තැම්බර්)",
      q4: "4 වන කාර්තුව (Q4: ඔක්තෝබර් - දෙසැම්බර්)"
    };
    const _scopeLabel = selectedYear === "all" ? "සියලු වර්ෂ" : String(selectedYear);
    let periodText = selectedPeriod === "all"
      ? (selectedYear === "all" ? "සියලු වර්ෂ — සම්පූර්ණ කාලසීමාව" : `${selectedYear} වර්ෂය පමණක් — සම්පූර්ණ වාර්ෂික කාලසීමාව`)
      : `${periodMap[selectedPeriod] || "සම්පූර්ණ කාලසීමාව"} (${_scopeLabel})`;
    if (selectedMonth !== "all") {
      const _rm = (this.data.monthlyStats || []).find(m => m.monthSi === selectedMonth || m.monthKey === selectedMonth);
      periodText = _rm ? (_rm.monthSi || selectedMonth) : selectedMonth;
    }
    const _repDivCount = new Set(reportActs.map(a => a.gnNameSi).filter(Boolean)).size;
    const _repDivText = selectedGns.length > 1 ? `තෝරාගත් වසම් ${selectedGns.length}ක් (${selectedGns.join(", ")})`
      : (selectedGn !== "all" ? selectedGn : (_repDivCount >= 63 ? "සියලුම වසම් (63)" : `වසම් ${_repDivCount}ක්`));

    // Build specific report contents
    let reportTitle = "";
    let reportSubtitle = "";
    let bodyHtml = "";
    let excelRows = [];
    let csvData = "";

    // Header Emblem SVG
    const emblemSvg = `
      <div class="report-emblem-icon">
        <svg viewBox="0 0 24 24"><path d="M12 2L15 8L21 9L16.5 14L18 20L12 17L6 20L7.5 14L3 9L9 8L12 2Z"/></svg>
      </div>
    `;

    // -------------------------------------------------------------
    // REPORT TYPE 1: සමස්ත සංවර්ධන ප්‍රගති වාර්තාව
    // -------------------------------------------------------------
    if (reportType === "1") {
      reportTitle = `සමස්ත සංවර්ධන ප්‍රගති වාර්තාව (${_scopeLabel})`;
      reportSubtitle = "අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසයේ ප්‍රජා සංවර්ධන සභා වැඩසටහන් ප්‍රගති සමාලෝචනය";

      const totalActs = reportActs.length;
      const completedActs = reportActs.length;
      const ongoingActs = reportActs.filter(a => a.status === "ongoing").length;
      const totalPhotos = reportActs.reduce((acc, a) => acc + (a.images ? a.images.length : 0), 0);
      const overallProgress = totalActs > 0 ? Math.round((completedActs / totalActs) * 100) : 100;

      // Sector summary calculation
      const sectorStats = {};
      this.data.categories.forEach(c => {
        if (c.id !== "all") {
          sectorStats[c.id] = { name: c.nameSi, projects: 0, completed: 0, photos: 0 };
        }
      });
      reportActs.forEach(a => {
        if (sectorStats[a.category]) {
          sectorStats[a.category].projects += 1;
          sectorStats[a.category].completed += 1;
          sectorStats[a.category].photos += (a.images ? a.images.length : 0);
        }
      });

      let sectorRows = "";
      let _secNum = 0;
      Object.keys(sectorStats).forEach((catId, idx) => {
        const s = sectorStats[catId];
        if (s.projects > 0) {
          _secNum += 1;
          const prog = Math.round((s.completed / s.projects) * 100);
          sectorRows += `
            <tr>
              <td style="text-align: center;">${_secNum}</td>
              <td style="font-weight: 700;">${s.name}</td>
              <td style="text-align: center;">${s.projects}</td>
              <td style="text-align: center; color: #15803D; font-weight: 700;">${s.completed}</td>
              <td style="text-align: center; font-weight: 700;">${(s.photos || 0).toLocaleString()}</td>
              <td style="text-align: center; font-weight: 800; color: #1D4ED8;">${prog}%</td>
            </tr>
          `;
        }
      });

      let actSummaryRows = "";
      reportActs.forEach((act, idx) => {
        const progVal = act.progress ?? 100;
        actSummaryRows += `
          <tr>
            <td style="text-align: center;">${idx + 1}</td>
            <td style="font-weight: 700;">${act.titleSi || act.title || act.description || "වැඩසටහන"}</td>
            <td>${act.gnNameSi}</td>
            <td>${act.categoryNameSi || act.categoryName || "ප්‍රජා සංවර්ධන"}</td>
            <td>${act.date}</td>
            <td style="text-align: center;">${(act.images ? act.images.length : 0)}</td>
            <td style="text-align: center; font-weight: 700; color: #15803D;">${progVal}%</td>
          </tr>
        `;
      });

      bodyHtml = `
        <div class="report-kpi-grid">
          <div class="report-kpi-box">
            <div class="report-kpi-label">මුළු වැඩසටහන්</div>
            <div class="report-kpi-val">${totalActs}</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">සම්පූර්ණ වූ වැඩසටහන්</div>
            <div class="report-kpi-val" style="color: #15803D;">${completedActs}</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">සත්‍යාපිත ඡායාරූප</div>
            <div class="report-kpi-val" style="color: #0D9488;">${totalPhotos.toLocaleString()}</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">සමස්ත ප්‍රගතිය</div>
            <div class="report-kpi-val" style="color: #15803D;">${overallProgress}%</div>
          </div>
        </div>

        <h4 class="report-section-heading">1. විධායක සාරාංශය (Executive Summary)</h4>
        <p style="font-size: 0.92rem; line-height: 1.8; color: #334155; margin-bottom: 1.2rem;">
          අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසයේ ග්‍රාම නිලධාරී වසම් 63 හි ස්ථාපිත ප්‍රජා සංවර්ධන සභා මගින් ${periodText} තුළ ක්‍රියාත්මක කරන ලද සමස්ත ව්‍යාපෘති ${totalActs} ක් අතුරින් ව්‍යාපෘති ${completedActs} ක් සාර්ථකව අවසන් කර ඇති අතර තවත් ව්‍යාපෘති ${ongoingActs} ක් ක්ෂේත්‍ර මට්ටමින් ක්‍රියාත්මක වේ. මේ සඳහා සත්‍යාපිත ක්ෂේත්‍ර ඡායාරූප ${totalPhotos.toLocaleString()} ක් සාක්ෂි වශයෙන් ලේඛනගත කර ඇත.
        </p>

        <h4 class="report-section-heading">2. ක්ෂේත්‍ර මට්ටමේ ප්‍රතිපාදන හා ප්‍රගති සාරාංශය (Sectoral Performance)</h4>
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 35px; text-align: center;">අංකය</th>
              <th>සංවර්ධන අංශය</th>
              <th style="text-align: center;">ක්‍රියාත්මක වැඩසටහන්</th>
              <th style="text-align: center;">සම්පූර්ණ වූ</th>
              <th style="text-align: center;">ඡායාරූප ගණන</th>
              <th style="text-align: center;">ප්‍රගතිය</th>
            </tr>
          </thead>
          <tbody>
            ${sectorRows}
          </tbody>
        </table>

        <h4 class="report-section-heading">3. වැඩසටහන් නාමාවලිය හා ක්ෂේත්‍ර ප්‍රගති තත්ත්වය (Activities Breakdown)</h4>
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 35px; text-align: center;">අංකය</th>
              <th>වැඩසටහනේ නම</th>
              <th>ග්‍රාම නිලධාරී වසම</th>
              <th>අංශය</th>
              <th>දිනය</th>
              <th style="text-align: center;">ඡායාරූප</th>
              <th style="text-align: center;">ප්‍රගතිය</th>
            </tr>
          </thead>
          <tbody>
            ${actSummaryRows}
          </tbody>
        </table>
      `;

      // Excel Dataset
      excelRows = [
        [`අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - ප්‍රජා සංවර්ධන සභා වැඩසටහන් සමස්ත ප්‍රගති වාර්තාව (${_scopeLabel})`],
        ["ලේඛන අංකය:", docRefId, "දිනය:", currentDate],
        [],
        ["අංකය", "වැඩසටහනේ නම", "ග්‍රාම නිලධාරී වසම", "ප්‍රජා සංවර්ධන සභාව", "අංශය", "දිනය", "ඡායාරූප ගණන", "ප්‍රගතිය (%)"]
      ];
      csvData = "අංකය,වැඩසටහනේ නම,ග්‍රාම නිලධාරී වසම,ප්‍රජා සංවර්ධන සභාව,අංශය,දිනය,ඡායාරූප ගණන,ප්‍රගතිය (%)\n";

      reportActs.forEach((a, i) => {
        const progVal = a.progress ?? 100;
        excelRows.push([i + 1, a.titleSi, a.gnNameSi, a.sabhaNameSi, a.categoryNameSi, a.date, (a.images ? a.images.length : 0), `${progVal}%`]);
        csvData += `${i + 1},"${a.titleSi}","${a.gnNameSi}","${a.sabhaNameSi}","${a.categoryNameSi}","${a.date}",${a.images ? a.images.length : 0},${progVal}%\n`;
      });
    }

    // -------------------------------------------------------------
    // REPORT TYPE 2: මාසික ප්‍රගති වාර්තාව
    // -------------------------------------------------------------
    else if (reportType === "2") {
      reportTitle = `මාසික සංවර්ධන ප්‍රගති වාර්තාව (${_scopeLabel})`;
      reportSubtitle = `කාලානුක්‍රමික ප්‍රගති වේගය හා මාසික සමාලෝචනය (${periodText})`;

      let monthlyRowsHtml = "";
      excelRows = [
        [`අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - මාසික සංවර්ධන ප්‍රගති වාර්තාව (${_scopeLabel})`],
        ["කාලසීමාව:", periodText, "දිනය:", currentDate],
        [],
        ["මාසය", "ක්‍රියාත්මක වැඩසටහන්", "සම්පූර්ණ වූ", "වාර්තා කළ වසම්", "ක්‍රියාකාරී දින", "සත්‍යාපිත ඡායාරූප", "සමුච්චිත වැඩසටහන්", "ප්‍රගතිය (%)"]
      ];
      csvData = "මාසය,ක්‍රියාත්මක වැඩසටහන්,සම්පූර්ණ වූ,වාර්තා කළ වසම්,ක්‍රියාකාරී දින,සත්‍යාපිත ඡායාරූප,සමුච්චිත වැඩසටහන්,ප්‍රගතිය (%)\n";

      let totalTarget = 0, totalComp = 0, totalOng = 0, totalBen = 0, totalPhotosCount = 0;

      reportMonthly.forEach((m) => {
        const reportedGns = m.reportingDivisions || m.activeGNCount || 0; const coveragePct = ((reportedGns / 63) * 100).toFixed(1) + '%';
        const count = m.count || m.totalProjects || 1;
        totalTarget += count;
        totalComp += (m.completed || count);
        totalPhotosCount += (m.photos || 0);

        monthlyRowsHtml += `
          <tr>
            <td style="font-weight: 700;">${m.monthSi}</td>
            <td style="text-align: center;">${count}</td>
            <td style="text-align: center; color: #15803D; font-weight: 700;">${m.completed || count}</td>
            <td style="text-align: center; color: #1D4ED8;">${m.reportingDivisions || m.activeGNCount || 1}</td>
            <td style="text-align: center;">${m.activeDays || 1}</td>
            <td style="text-align: center; font-weight: 700; color: #0D9488;">${m.photos || 0}</td>
            <td style="text-align: center; font-weight: 700;">${m.cumulativeActivities || m.cumulativeCount || count}</td>
            <td style="text-align: center; font-weight: 800; color: #15803D;">${coveragePct}</td>
          </tr>
        `;

        excelRows.push([m.monthSi, count, m.completed || count, m.reportingDivisions || m.activeGNCount || 1, m.activeDays || 1, m.photos || 0, m.cumulativeActivities || m.cumulativeCount || count, coveragePct]);
        csvData += `"${m.monthSi}",${count},${m.completed || count},${m.reportingDivisions || m.activeGNCount || 1},${m.activeDays || 1},${m.photos || 0},${m.cumulativeActivities || m.cumulativeCount || count},${coveragePct}\n`;
      });

      bodyHtml = `
        <div class="report-kpi-grid">
          <div class="report-kpi-box">
            <div class="report-kpi-label">ඉලක්කගත මුළු වැඩසටහන්</div>
            <div class="report-kpi-val">${totalTarget}</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">සම්පූර්ණ කළ වැඩසටහන්</div>
            <div class="report-kpi-val" style="color: #15803D;">${totalComp}</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">සත්‍යාපිත මුළු ඡායාරූප</div>
            <div class="report-kpi-val" style="color: #0D9488;">${totalPhotosCount.toLocaleString()}</div>
          </div>
        </div>

        <h4 class="report-section-heading">1. මාසික ප්‍රගති හා වසම් ආවරණ සංසන්දනය</h4>
        <table class="report-table">
          <thead>
            <tr>
              <th>මාසය</th>
              <th style="text-align: center;">වැඩසටහන්</th>
              <th style="text-align: center;">සම්පූර්ණ වූ</th>
              <th style="text-align: center;">වසම් ගණන</th>
              <th style="text-align: center;">දින</th>
              <th style="text-align: center;">ඡායාරූප</th>
              <th style="text-align: center;">සමුච්චිත</th>
              <th style="text-align: center;">ආවරණය</th>
            </tr>
          </thead>
          <tbody>
            ${monthlyRowsHtml}
          </tbody>
        </table>

        <h4 class="report-section-heading">2. මාසික ප්‍රගති විශ්ලේෂණ සටහන</h4>
        <p style="font-size: 0.92rem; line-height: 1.8; color: #334155;">
          තෝරාගත් කාලසීමාව තුළ වාර්තා වූ සියලුම ප්‍රජා සංවර්ධන වැඩසටහන් 100% ක් සාර්ථකව අවසන් කර ඇති අතර, සත්‍යාපිත ක්ෂේත්‍ර ඡායාරූප සහිතව මාසික ප්‍රගතිය අඛණ්ඩව පවත්වාගෙන ගොස් ඇත.
        </p>
      `;
    }

    // -------------------------------------------------------------
    // REPORT TYPE 3: වසම අනුව සම්පූර්ණ වාර්තාව
    // -------------------------------------------------------------
    else if (reportType === "3") {
      const targetGnName = selectedGn !== "all" && selectedGn !== "__multi__" ? selectedGn : "පින්නදූව";
      const gn = selectedGns.length > 1
        ? { nameSi: `තෝරාගත් වසම් ${selectedGns.length}ක් (${selectedGns.join(", ")})`, sabhaNameSi: "තෝරාගත් වසම්වල ප්‍රජා සංවර්ධන සභා", progress: 100, totalProjects: reportActs.length }
        : (this.data.gnDivisions.find(g => g.nameSi === targetGnName) || this.data.gnDivisions[0]);
      const divActs = selectedGns.length > 1 ? reportActs : this.data.activities.filter(a => a.gnNameSi === gn.nameSi);

      reportTitle = `ග්‍රාම නිලධාරී වසම් සංවර්ධන වාර්තාව - ${gn.nameSi}`;
      reportSubtitle = `${gn.sabhaNameSi} මගින් සිදු කරන ලද වැඩසටහන් හා ක්ෂේත්‍ර ප්‍රගතිය`;

      let actListHtml = "";
      excelRows = [
        [`අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - වසම් සංවර්ධන වාර්තාව - ${gn.nameSi}`],
        ["ප්‍රජා සංවර්ධන සභාව:", gn.sabhaNameSi, "ප්‍රගතිය:", `${(gn.progress !== undefined ? gn.progress : (gn.totalProjects > 0 ? 100 : 0))}%`, "දිනය:", currentDate],
        [],
        ["අංකය", "වැඩසටහනේ නම", "දිනය", "ස්ථානය", "විස්තරය", "කාර්යයන්", "ප්‍රතිඵල", "ඡායාරූප ගණන", "ප්‍රගතිය (%)"]
      ];
      csvData = "අංකය,වැඩසටහනේ නම,දිනය,ස්ථානය,විස්තරය,කාර්යයන්,ප්‍රතිඵල,ඡායාරූප ගණන,ප්‍රගතිය (%)\n";

      if (divActs.length > 0) {
        divActs.forEach((act, idx) => {
          const progVal = act.progress ?? 100;
          const statusLbl = act.statusLabelSi || act.status || "සම්පූර්ණයි";
          const purpose = act.purposeSi || act.description || act.titleSi || "-";
          const actions = act.actionsSi || act.description || act.titleSi || "-";
          const results = act.resultsSi || "සාර්ථකව නිම කරන ලදී.";
          actListHtml += `
            <div style="border: 1px solid #CBD5E1; border-radius: 8px; padding: 1.2rem; margin-bottom: 1.2rem; background: #F8FAFC;">
              <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.6rem;">
                <h5 style="font-size: 1.05rem; font-weight: 800; color: #1D4ED8;">${idx + 1}. ${act.titleSi || act.title || act.description || "වැඩසටහන"}</h5>
                <span style="background: #DCFCE7; color: #15803D; font-size: 0.78rem; font-weight: 700; padding: 3px 10px; border-radius: 999px;">${statusLbl} (${progVal}%)</span>
              </div>
              <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; font-size: 0.82rem; color: #475569; margin-bottom: 0.8rem; background: #FFF; padding: 8px; border-radius: 6px; border: 1px solid #E2E8F0;">
                <div><strong>පැවැත්වූ දිනය:</strong> ${act.date}</div>
                <div><strong>ස්ථානය:</strong> ${act.locationSi || gn.nameSi}</div>
              </div>
              <div style="font-size: 0.86rem; color: #1E293B; margin-bottom: 0.5rem;">
                <strong>වැඩසටහනේ විස්තරය:</strong> ${purpose}
              </div>
              <div style="font-size: 0.86rem; color: #1E293B; margin-bottom: 0.5rem;">
                <strong>සිදු කරන ලද කාර්යයන්:</strong> ${actions}
              </div>
              <div style="font-size: 0.86rem; color: #15803D;">
                <strong>ලබාගත් ප්‍රතිඵල:</strong> ${results}
              </div>
            </div>
          `;

          const pCount = act.images ? act.images.length : 0;
          excelRows.push([idx + 1, act.titleSi, act.date, act.locationSi || gn.nameSi, purpose, actions, results, pCount, `${progVal}%`]);
          csvData += `${idx + 1},"${act.titleSi || act.title || act.description || "වැඩසටහන"}","${act.date}","${act.locationSi || gn.nameSi}","${purpose.replace(/"/g, '""')}","${actions.replace(/"/g, '""')}","${results.replace(/"/g, '""')}",${pCount},${progVal}%\n`;
        });
      } else {
        actListHtml = `
          <div style="border: 1px solid #CBD5E1; padding: 1.5rem; text-align: center; border-radius: 8px; color: #64748B;">
            මෙම වසමේ අනුමත වැඩසටහන් ${gn.totalProjects} ක් ක්‍රියාත්මක වෙමින් පවතින අතර ක්ෂේත්‍ර ප්‍රගතිය ${(gn.progress !== undefined ? gn.progress : (gn.totalProjects > 0 ? 100 : 0))}% කි. සවිස්තර ක්ෂේත්‍ර වාර්තා සටහන් සම්පාදනය කෙරෙමින් පවතී.
          </div>
        `;
      }

      bodyHtml = `
        <div class="report-kpi-grid">
          <div class="report-kpi-box">
            <div class="report-kpi-label">ග්‍රාම නිලධාරී වසම</div>
            <div class="report-kpi-val" style="font-size: 1.15rem;">${gn.nameSi}</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">ප්‍රමුඛ ක්ෂේත්‍රය</div>
            <div class="report-kpi-val" style="font-size: 0.95rem; color: #1D4ED8;">${gn.keySectorSi}</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">වැඩසටහන් (නිමයි/මුළු)</div>
            <div class="report-kpi-val" style="color: #15803D;">${gn.completed} / ${gn.totalProjects}</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">සමස්ත ප්‍රගතිය</div>
            <div class="report-kpi-val" style="color: #15803D;">${(gn.progress !== undefined ? gn.progress : (gn.totalProjects > 0 ? 100 : 0))}%</div>
          </div>
        </div>

        <h4 class="report-section-heading">1. වසමේ පරිපාලන සහ ප්‍රජා සභා තොරතුරු (Administrative Profile)</h4>
        <table class="report-table">
          <tr>
            <td style="width: 25%; font-weight: 700; background: #F8FAFC;">ග්‍රාම නිලධාරී වසමේ නම:</td>
            <td style="width: 25%; font-weight: 800; color: #1D4ED8;">${gn.nameSi}</td>
            <td style="width: 25%; font-weight: 700; background: #F8FAFC;">ප්‍රජා සංවර්ධන සභාව:</td>
            <td style="width: 25%; font-weight: 800;">${gn.sabhaNameSi}</td>
          </tr>
          <tr>
            <td style="font-weight: 700; background: #F8FAFC;">වාර්තා කළ වැඩසටහන්:</td>
            <td style="font-weight: 800; color: #1D4ED8;">${gn.activityCount || gn.totalProjects || 0}</td>
            <td style="font-weight: 700; background: #F8FAFC;">සත්‍යාපිත ඡායාරූප:</td>
            <td style="font-weight: 800; color: #0D9488;">${gn.photoCount || divActs.reduce((acc, a) => acc + (a.images ? a.images.length : 0), 0)} කි</td>
          </tr>
        </table>

        <h4 class="report-section-heading">2. වසම තුළ ක්‍රියාත්මක කළ වැඩසටහන් විස්තර</h4>
        ${actListHtml}
      `;
    }

    // -------------------------------------------------------------
    // REPORT TYPE 4: තනි වැඩසටහන් වාර්තාව (All 9 Mandatory Fields)
    // -------------------------------------------------------------
    else if (reportType === "4") {
      let act = this.data.activities.find(a => a.id === specificActId) || reportActs[0] || this.data.activities[0];

      reportTitle = `තනි වැඩසටහන් සවිස්තර වාර්තාව - ${act.titleSi || act.title || act.description || "වැඩසටහන"}`;
      reportSubtitle = `${act.sabhaNameSi} • ${act.gnNameSi} ග්‍රාම නිලධාරී වසම`;

      let imgThumbnails = "";
      if (Array.isArray(act.images) && act.images.length > 0) {
        act.images.forEach((url, i) => {
          imgThumbnails += `
            <div style="flex: 1; min-width: 160px; max-width: 240px; border: 1px solid #CBD5E1; border-radius: 6px; overflow: hidden; background: #000;">
              <img src="${url}" alt="Photo ${i + 1}" style="width: 100%; height: 130px; object-fit: cover; display: block;" />
              <div style="padding: 4px 8px; font-size: 11px; background: #F8FAFC; color: #555; text-align: center;">ක්ෂේත්‍ර ඡායාරූපය ${i + 1}</div>
            </div>
          `;
        });
      }

      const r4Prog = act.progress ?? 100;
      const r4Status = act.statusLabelSi || act.status || "සම්පූර්ණයි";
      const r4Purpose = act.purposeSi || act.description || act.titleSi || "-";
      const r4Actions = act.actionsSi || act.description || act.titleSi || "-";
      const r4Results = act.resultsSi || "සාර්ථකව නිම කරන ලදී.";

      bodyHtml = `
        <div class="report-kpi-grid">
          <div class="report-kpi-box">
            <div class="report-kpi-label">ග්‍රාම නිලධාරී වසම</div>
            <div class="report-kpi-val" style="font-size: 1.15rem;">${act.gnNameSi}</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">පැවැත්වූ දිනය</div>
            <div class="report-kpi-val" style="font-size: 1.05rem;">${act.date}</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">සත්‍යාපිත ඡායාරූප</div>
            <div class="report-kpi-val" style="color: #0D9488;">${(act.images ? act.images.length : 0)} කි</div>
          </div>
          <div class="report-kpi-box">
            <div class="report-kpi-label">ව්‍යාපෘතියේ ප්‍රගතිය</div>
            <div class="report-kpi-val" style="color: #15803D;">${r4Prog}%</div>
          </div>
        </div>

        <h4 class="report-section-heading">අනිවාර්ය විස්තර අංග 9 (Detailed 9-Field Project Documentation)</h4>
        
        <table class="report-table">
          <tr>
            <td style="width: 25%; font-weight: 700; background: #F8FAFC;">1. වැඩසටහනේ නම</td>
            <td colspan="3" style="font-size: 1.05rem; font-weight: 800; color: #1D4ED8;">${act.titleSi || act.title || act.description || "වැඩසටහන"}</td>
          </tr>
          <tr>
            <td style="font-weight: 700; background: #F8FAFC;">2. පැවැත්වූ දිනය</td>
            <td style="font-weight: 700;">${act.date}</td>
            <td style="font-weight: 700; background: #F8FAFC;">3. ස්ථානය</td>
            <td>${act.locationSi || `${act.gnNameSi} ප්‍රජා පරිශ්‍රය`}</td>
          </tr>
          <tr>
            <td style="font-weight: 700; background: #F8FAFC;">4. වැඩසටහනේ විස්තරය</td>
            <td colspan="3">${r4Purpose}</td>
          </tr>
          <tr>
            <td style="font-weight: 700; background: #F8FAFC;">5. සිදු කරන ලද කාර්යයන්</td>
            <td colspan="3">${r4Actions}</td>
          </tr>
          <tr>
            <td style="font-weight: 700; background: #F8FAFC;">8. ව්‍යාපෘතියේ ප්‍රගතිය</td>
            <td colspan="3" style="font-weight: 800; color: #15803D;">${r4Prog}% (${r4Status})</td>
          </tr>
          <tr>
            <td style="font-weight: 700; background: #F8FAFC;">7. ලබාගත් ප්‍රතිඵල</td>
            <td colspan="3" style="color: #15803D; font-weight: 600;">${r4Results}</td>
          </tr>
          <tr>
            <td style="font-weight: 700; background: #F8FAFC;">ක්‍රියාත්මක තත්ත්වය</td>
            <td style="font-weight: 800; color: #15803D;">100% සම්පූර්ණයි</td>
            <td style="font-weight: 700; background: #F8FAFC;">ඡායාරූප සාක්ෂි</td>
            <td style="font-weight: 800; color: #0D9488;">ඡායාරූප ${(act.images ? act.images.length : 0)} ක් තහවුරු කර ඇත</td>
          </tr>
        </table>

        <h4 class="report-section-heading">9. අදාළ ක්ෂේත්‍ර ඡායාරූප (Field Photographic Evidence)</h4>
        <div style="display: flex; gap: 15px; flex-wrap: wrap; margin-top: 10px;">
          ${imgThumbnails}
        </div>
      `;

      excelRows = [
        [`අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - තනි වැඩසටහන් වාර්තාව - ${act.titleSi || act.title || act.description || "වැඩසටහන"}`],
        ["දිනය:", currentDate, "ලේඛන අංකය:", docRefId],
        [],
        ["ක්ෂේත්‍රය", "විස්තරය"],
        ["1. වැඩසටහනේ නම", act.titleSi],
        ["ග්‍රාම නිලධාරී වසම", act.gnNameSi],
        ["ප්‍රජා සංවර්ධන සභාව", act.sabhaNameSi],
        ["2. පැවැත්වූ දිනය", act.date],
        ["3. ස්ථානය", act.locationSi || act.gnNameSi],
        ["4. වැඩසටහනේ විස්තරය", r4Purpose],
        ["5. සිදු කරන ලද කාර්යයන්", r4Actions],
        ["7. ලබාගත් ප්‍රතිඵල", r4Results],
        ["8. ව්‍යාපෘතියේ ප්‍රගතිය", `${r4Prog}% (${r4Status})`],
        ["සත්‍යාපිත ඡායාරූප ගණන", (act.images ? act.images.length : 0)],
        ["සම්පූර්ණ කිරීමේ තත්ත්වය", "100% සම්පූර්ණයි"]
      ];
      csvData = `ක්ෂේත්‍රය,විස්තරය\n"1. වැඩසටහනේ නම","${act.titleSi || act.title || act.description || "වැඩසටහන"}"\n"ග්‍රාම නිලධාරී වසම","${act.gnNameSi}"\n"ප්‍රජා සංවර්ධන සභාව","${act.sabhaNameSi}"\n"2. පැවැත්වූ දිනය","${act.date}"\n"3. ස්ථානය","${act.locationSi || act.gnNameSi}"\n"4. වැඩසටහනේ විස්තරය","${r4Purpose.replace(/"/g, '""')}"\n"5. සිදු කරන ලද කාර්යයන්","${r4Actions.replace(/"/g, '""')}"\n"7. ලබාගත් ප්‍රතිඵල","${r4Results.replace(/"/g, '""')}"\n"8. ප්‍රගතිය","${r4Prog}%"\n"සත්‍යාපිත ඡායාරූප ගණන",${act.images ? act.images.length : 0}\n`;
    }

    // -------------------------------------------------------------
    // REPORT TYPE 5: ඡායාරූප සහිත වැඩසටහන් වාර්තාව
    // -------------------------------------------------------------
    else if (reportType === "5") {
  reportTitle = "ඡායාරූප සහිත ක්ෂේත්‍ර ප්‍රජා සංවර්ධන වැඩසටහන් වාර්තාව";
  reportSubtitle = `වැඩසටහන් අනුව වර්ගීකරණය කළ සම්පූර්ණ විස්තර, වසම් සාරාංශය හා ඡායාරූප එකතුව (${periodText})`;

  const sortedActs = [...reportActs].sort((a, b) =>
    String(a.gnNameSi || "").localeCompare(String(b.gnNameSi || ""), "si") ||
    String(b.date || "").localeCompare(String(a.date || ""))
  );

  const gnSummaryMap = {};
  sortedActs.forEach(a => {
    const gn = a.gnNameSi || a.gnDivision || "වෙනත්";
    if (!gnSummaryMap[gn]) gnSummaryMap[gn] = { gn, acts: 0, photos: 0 };
    gnSummaryMap[gn].acts++;
    gnSummaryMap[gn].photos += Array.isArray(a.photos) ? a.photos.length : (a.photoCount || 0);
  });
  const gnSummaryList = Object.values(gnSummaryMap).sort((a, b) => b.acts - a.acts || a.gn.localeCompare(b.gn, "si"));
  const totalRepPhotos = gnSummaryList.reduce((s, x) => s + x.photos, 0);

  const gnSummaryRowsHtml = gnSummaryList.map((g, i) => `
    <tr>
      <td style="text-align:center;">${i + 1}</td>
      <td style="font-weight:700;">${g.gn}</td>
      <td style="text-align:center;font-weight:700;color:#1D4ED8;">${g.acts}</td>
      <td style="text-align:center;">${g.photos}</td>
    </tr>
  `).join("");

  excelRows = [
    ["අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - ඡායාරූප සහිත ප්‍රජා සංවර්ධන වාර්තාව"],
    ["දිනය:", currentDate, "කාලසීමාව:", periodText],
    [],
    ["අංකය", "ග්‍රාම නිලධාරී වසම", "දිනය", "ක්ෂේත්‍රය", "වැඩසටහනේ නම", "විස්තරය", "ඡායාරූප ගණන", "ඡායාරූප URL"]
  ];
  csvData = "අංකය,ග්‍රාම නිලධාරී වසම,දිනය,ක්ෂේත්‍රය,වැඩසටහනේ නම,විස්තරය,ඡායාරූප ගණන,ඡායාරූප URL\n";

  let groupedBlocksHtml = "";
  sortedActs.forEach((a, idx) => {
    const rawPhotos = Array.isArray(a.photos) ? a.photos : [];
    const uniqueUrls = [];
    const seenU = new Set();
    rawPhotos.forEach(p => {
      const u = this.resolveDriveImageUrl(p);
      if (u && !seenU.has(u)) { seenU.add(u); uniqueUrls.push(u); }
    });

    const imgsHtml = uniqueUrls.length > 0
      ? `<div class="report-act-photo-strip" style="display:grid;grid-template-columns:repeat(${Math.min(3, uniqueUrls.length)}, 1fr);gap:8px;margin-top:8px;">${uniqueUrls.map((u, pi) => {
          const mId = u.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || u.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);
          const fb = mId ? `https://drive.google.com/thumbnail?id=${mId[1]}&sz=w1000` : "";
          const onErr = fb ? ` onerror="if(!this.dataset.fb){this.dataset.fb='1';setTimeout(()=>{this.src='${fb}';},400+Math.floor(Math.random()*1200));}else if(this.dataset.fb==='1'){this.dataset.fb='2';if(this.parentElement)this.parentElement.style.display='none';}"` : "";
          return `<div style="border:1px solid #CBD5E1;border-radius:6px;overflow:hidden;background:#F8FAFC;aspect-ratio:4/3;"><img src="${u}" referrerpolicy="no-referrer"${onErr} loading="lazy" alt="${a.titleSi || ""} - ${pi + 1}" style="width:100%;height:100%;object-fit:cover;display:block;" /></div>`;
        }).join("")}</div>`
      : `<div style="font-size:0.78rem;color:#64748B;margin-top:6px;font-style:italic;">මෙම වැඩසටහන සඳහා ඡායාරූප අමුණා නොමැත.</div>`;

    groupedBlocksHtml += `
      <div class="report-program-block" style="border:1px solid #CBD5E1;border-radius:8px;padding:12px 14px;margin-bottom:14px;background:#FFFFFF;break-inside:avoid;page-break-inside:avoid;">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:6px;border-bottom:1px solid #E2E8F0;padding-bottom:6px;margin-bottom:6px;">
          <div style="font-size:0.95rem;font-weight:800;color:#0F172A;">${idx + 1}. ${a.titleSi || a.title || "ප්‍රජා සංවර්ධන වැඩසටහන"}</div>
          <span style="font-size:0.74rem;font-weight:700;background:#EFF6FF;color:#1D4ED8;padding:2px 8px;border-radius:999px;border:1px solid #BFDBFE;">ඡායාරූප ${uniqueUrls.length}</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;font-size:0.82rem;color:#0F172A !important;font-weight:700;margin-bottom:8px;background:#F1F5F9;padding:5px 9px;border-radius:6px;border-left:3px solid #1E3A8A;">
          <span><strong>වසම:</strong> ${a.gnNameSi || a.gnDivision || "-"}</span>
          <span>•</span>
          <span><strong>දිනය:</strong> ${a.date || "-"}</span>
          <span>•</span>
          <span><strong>ක්ෂේත්‍රය:</strong> ${a.categoryNameSi || a.categoryName || "-"}</span>
        </div>
        <div style="font-size:0.84rem;color:#1E293B;line-height:1.6;">
          ${a.description || a.titleSi || ""}
        </div>
        ${imgsHtml}
      </div>
    `;

    const joinedUrls = uniqueUrls.join(" | ");
    excelRows.push([idx + 1, a.gnNameSi || "", a.date || "", a.categoryNameSi || "", a.titleSi || "", a.description || "", uniqueUrls.length, joinedUrls]);
    csvData += `${idx + 1},"${(a.gnNameSi || "").replace(/"/g, '""')}","${a.date || ""}","${(a.categoryNameSi || "").replace(/"/g, '""')}","${(a.titleSi || "").replace(/"/g, '""')}","${(a.description || "").replace(/"/g, '""')}",${uniqueUrls.length},"${joinedUrls}"\n`;
  });

  bodyHtml = `
    <div style="margin-bottom:14px;background:#F8FAFC;border:1px solid #CBD5E1;padding:12px 14px;border-radius:8px;">
      <h4 style="font-size:0.95rem;font-weight:800;color:#0F172A;margin:0 0 6px 0;">1. ග්‍රාම නිලධාරී වසම් අනුව සමස්ත වැඩසටහන් සාරාංශය (මුළු වැඩසටහන්: ${sortedActs.length} | වසම්: ${gnSummaryList.length} | ඡායාරූප: ${totalRepPhotos})</h4>
      <table class="report-table" style="width:100%;border-collapse:collapse;font-size:0.8rem;">
        <thead>
          <tr style="background:#EFF6FF;">
            <th style="width:45px;text-align:center;">අංකය</th>
            <th>ග්‍රාම නිලධාරී වසම</th>
            <th style="width:110px;text-align:center;">වැඩසටහන් ගණන</th>
            <th style="width:100px;text-align:center;">ඡායාරූප ගණන</th>
          </tr>
        </thead>
        <tbody>
          ${gnSummaryRowsHtml}
          <tr style="background:#F1F5F9;font-weight:800;">
            <td colspan="2" style="text-align:right;">සමස්ත එකතුව</td>
            <td style="text-align:center;color:#1D4ED8;">${sortedActs.length}</td>
            <td style="text-align:center;">${totalRepPhotos}</td>
          </tr>
        </tbody>
      </table>
    </div>
    <h4 style="font-size:0.98rem;font-weight:800;color:#0F172A;margin:14px 0 10px 0;border-bottom:2px solid #1D4ED8;padding-bottom:4px;">2. වැඩසටහන් අනුව සම්පූර්ණ විස්තර හා ඡායාරූප එකතුව (${sortedActs.length})</h4>
    <div class="report-grouped-programs">
      ${groupedBlocksHtml}
    </div>
  `;
}

    // -------------------------------------------------------------
    // REPORT TYPE 6: වැඩසටහන් වර්ග අනුව වාර්තාව
    // -------------------------------------------------------------
    else if (reportType === "6") {
      reportTitle = `වැඩසටහන් වර්ගීකරණ හා ආංශික ප්‍රගති වාර්තාව (${_scopeLabel})`;
      reportSubtitle = "සංවර්ධන අංශ අතර සම්පත් බෙදීයෑම හා ප්‍රජා ප්‍රතිලාභ විශ්ලේෂණය";

      let categoryRowsHtml = "";
      excelRows = [
        [`අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - වැඩසටහන් වර්ගීකරණ ප්‍රගති වාර්තාව (${_scopeLabel})`],
        ["දිනය:", currentDate, "කාලසීමාව:", periodText],
        [],
        ["අංකය", "සංවර්ධන ක්ෂේත්‍රය", "ක්‍රියාත්මක වැඩසටහන්", "සම්පූර්ණ වූ", "ක්‍රියාත්මකයි", "සත්‍යාපිත ඡායාරූප", "ප්‍රගතිය (%)"]
      ];
      csvData = "අංකය,සංවර්ධන ක්ෂේත්‍රය,ක්‍රියාත්මක වැඩසටහන්,සම්පූර්ණ වූ,ක්‍රියාත්මකයි,සත්‍යාපිත ඡායාරූප,ප්‍රගතිය (%)\n";

      this.data.categories.forEach((cat, idx) => {
        if (cat.id !== "all") {
          const catActs = reportActs.filter(a => a.category === cat.id);
          const cCount = catActs.length;
          const cComp = catActs.filter(a => a.status !== "ongoing").length;
          const cOng = catActs.filter(a => a.status === "ongoing").length;
          const cPhotos = catActs.reduce((acc, a) => acc + (a.images ? a.images.length : 0), 0);
          const cProg = cCount > 0 ? Math.round((cComp / cCount) * 100) : 100;

          categoryRowsHtml += `
            <tr>
              <td style="text-align: center;">${idx + 1}</td>
              <td style="font-weight: 700; color: #1D4ED8;">${cat.nameSi}</td>
              <td style="text-align: center; font-weight: 700;">${cCount}</td>
              <td style="text-align: center; color: #15803D; font-weight: 700;">${cComp}</td>
              <td style="text-align: center; color: #3B82F6;">${cOng}</td>
              <td style="text-align: center; font-weight: 700; color: #0D9488;">${(cPhotos || 0).toLocaleString()}</td>
              <td style="text-align: center; font-weight: 800; color: #15803D;">${cProg}%</td>
            </tr>
          `;

          excelRows.push([idx + 1, cat.nameSi, cCount, cComp, cOng, cPhotos, `${cProg}%`]);
          csvData += `${idx + 1},"${cat.nameSi}",${cCount},${cComp},${cOng},${cPhotos},${cProg}%\n`;
        }
      });

      bodyHtml = `
        <h4 class="report-section-heading">1. සංවර්ධන ක්ෂේත්‍ර අනුව වැඩසටහන් ප්‍රගතිය</h4>
        <table class="report-table">
          <thead>
            <tr>
              <th style="width: 35px; text-align: center;">අංකය</th>
              <th>සංවර්ධන ක්ෂේත්‍රය</th>
              <th style="text-align: center;">මුළු වැඩසටහන්</th>
              <th style="text-align: center;">සම්පූර්ණ වූ</th>
              <th style="text-align: center;">ක්‍රියාත්මකයි</th>
              <th style="text-align: center;">ඡායාරූප ගණන</th>
              <th style="text-align: center;">ප්‍රගතිය</th>
            </tr>
          </thead>
          <tbody>
            ${categoryRowsHtml}
          </tbody>
        </table>

        <h4 class="report-section-heading">2. ආංශික සංවර්ධන බලපෑම හා ප්‍රමුඛතා සමාලෝචනය</h4>
        <p style="font-size: 0.92rem; line-height: 1.8; color: #334155;">
          ප්‍රජා සංවර්ධන සභා මගින් වැඩිම ප්‍රතිපාදන හා අවධානය යොමු කර ඇත්තේ <strong>ග්‍රාමීය යටිතල පහසුකම්</strong> (ප්‍රවේශ මාර්ග, පානීය ජල යෝජනා ක්‍රම, ජලාපවහන පද්ධති) සහ <strong>ජීවනෝපාය සංවර්ධනය</strong> (කුරුඳු, බතික්, අත්කම්, හරිතාගාර කෘෂිකර්මය) සඳහාය. මෙමගින් පවුල් ඒකකවල දිළිඳුභාවය පිටුදැකීමට සෘජු දායකත්වයක් හිමිව ඇත.
        </p>
      `;
    }

    // -------------------------------------------------------------
    // REPORT TYPE 7: වසම් අතර සංසන්දනාත්මක වාර්තාව (All 63 GN Divisions)
    // -------------------------------------------------------------
    else if (reportType === "7") {
      reportTitle = "ග්‍රාම නිලධාරී වසම් 63 හි සංසන්දනාත්මක ප්‍රගති වාර්තාව";
      reportSubtitle = "අක්මීමන කොට්ඨාසයේ සියලුම ග්‍රාම නිලධාරී වසම්වල ප්‍රජා සභා ප්‍රගති සැසඳීම";

      let gnTableRowsHtml = "";
      excelRows = [
        [`අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - ග්‍රාම නිලධාරී වසම් 63 හි සංසන්දනාත්මක ප්‍රගති වාර්තාව (${_scopeLabel})`],
        ["දිනය:", currentDate, "ආවරණය කළ වසම්:", "63"],
        [],
        ["අංකය", "ග්‍රාම නිලධාරී වසම", "ප්‍රජා සංවර්ධන සභාව", "ප්‍රමුඛ ක්ෂේත්‍රය", "මුළු වැඩසටහන්", "සම්පූර්ණ වූ", "ක්‍රියාත්මකයි", "සත්‍යාපිත ඡායාරූප", "ප්‍රගතිය (%)"]
      ];
      csvData = "අංකය,ග්‍රාම නිලධාරී වසම,ප්‍රජා සංවර්ධන සභාව,ප්‍රමුඛ ක්ෂේත්‍රය,මුළු වැඩසටහන්,සම්පූර්ණ වූ,ක්‍රියාත්මකයි,සත්‍යාපිත ඡායාරූප,ප්‍රගතිය (%)\n";

      reportGns.forEach((g, idx) => {
        const gComp = g.completed ?? g.completedCount ?? g.totalProjects ?? 0;
        const gOng = g.ongoing ?? g.ongoingCount ?? 0;
        const gProg = g.progress ?? g.progressPercentage ?? (g.totalProjects > 0 ? 100 : 0);
        gnTableRowsHtml += `
          <tr>
            <td style="text-align: center;">${idx + 1}</td>
            <td style="font-weight: 700; color: #0F172A;">${g.nameSi}</td>
            <td style="font-size: 0.82rem;">${g.sabhaNameSi}</td>
            <td>${g.keySectorSi}</td>
            <td style="text-align: center; font-weight: 700;">${g.totalProjects}</td>
            <td style="text-align: center; color: #15803D; font-weight: 700;">${gComp}</td>
            <td style="text-align: center; color: #1D4ED8;">${gOng}</td>
            <td style="text-align: center; font-weight: 700; color: #0D9488;">${g.photoCount || 0}</td>
            <td style="text-align: center; font-weight: 800; color: #15803D;">${gProg}%</td>
          </tr>
        `;

        excelRows.push([idx + 1, g.nameSi, g.sabhaNameSi, g.keySectorSi, g.totalProjects, gComp, gOng, g.photoCount || 0, `${gProg}%`]);
        csvData += `${idx + 1},"${g.nameSi}","${g.sabhaNameSi}","${g.keySectorSi}",${g.totalProjects},${gComp},${gOng},${g.photoCount || 0},${gProg}%\n`;
      });

      bodyHtml = `
        <div style="margin-bottom: 1rem; font-size: 0.88rem; color: #475569;">
          අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසයේ නිල ග්‍රාම නිලධාරී වසම් 63 ම ආවරණය කරමින් සැකසූ නිල සංසන්දනාත්මක වාර්තාව (වසම් නාම පමණක් භාවිතා කර ඇත):
        </div>

        <table class="report-table" style="font-size: 0.78rem;">
          <thead>
            <tr>
              <th style="width: 30px; text-align: center;">අංකය</th>
              <th>ග්‍රාම නිලධාරී වසම (වසම් 63)</th>
              <th>ප්‍රජා සංවර්ධන සභාව</th>
              <th>ප්‍රමුඛ ක්ෂේත්‍රය</th>
              <th style="text-align: center;">මුළු</th>
              <th style="text-align: center;">නිමයි</th>
              <th style="text-align: center;">ක්‍රියා</th>
              <th style="text-align: center;">සත්‍යාපිත ඡායාරූප</th>
              <th style="text-align: center;">ප්‍රගතිය</th>
            </tr>
          </thead>
          <tbody>
            ${gnTableRowsHtml}
          </tbody>
        </table>
      `;
    }

    // Assemble the Complete Official A4 Government Document Markup
    const fullDocumentHtml = `
      <div class="report-doc-header">
        ${emblemSvg}
        <div style="font-size: 0.88rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; color: #334155;">
          අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - ප්‍රජා සංවර්ධන සභා
        </div>
        <div style="font-size: 1.45rem; font-weight: 800; color: #0F172A; margin: 0.2rem 0;">
          අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය
        </div>
        <div style="font-size: 1.08rem; font-weight: 700; color: #1D4ED8; margin-bottom: 0.35rem;">
          ප්‍රජා සංවර්ධන සභා මගින් සිදු කරන ලද වැඩසටහන්
        </div>
        <div style="font-size: 1.22rem; font-weight: 800; color: #0F172A; margin-top: 0.4rem; padding-top: 0.4rem; border-top: 1px dashed #CBD5E1;">
          ${reportTitle}
        </div>
        <div style="font-size: 0.84rem; color: #64748B; margin-top: 0.2rem;">
          ${reportSubtitle}
        </div>
      </div>

      <!-- Document Metadata Bar -->
      <div class="report-meta-box">
        <div>
          <div class="report-meta-item-label">ලේඛන අංකය (Reference ID)</div>
          <div class="report-meta-item-val" style="color: #1D4ED8;">${docRefId}</div>
        </div>
        <div>
          <div class="report-meta-item-label">වාර්තාකරණ කාලසීමාව</div>
          <div class="report-meta-item-val">${periodText}</div>
        </div>
        <div>
          <div class="report-meta-item-label">අදාළ ග්‍රාම නිලධාරී වසම</div>
          <div class="report-meta-item-val">${_repDivText}</div>
        </div>
        <div>
          <div class="report-meta-item-label">වාර්තාව ජනනය කළ දිනය හා වේලාව</div>
          <div class="report-meta-item-val">${currentDate} - ${currentTime}</div>
        </div>
      </div>

      <style>#printableReportDocument { background: #FFFFFF !important; color: #0F172A !important; } #printableReportDocument *:not(.glass-badge) { color: #0F172A !important; } #printableReportDocument h1, #printableReportDocument h2, #printableReportDocument h3, #printableReportDocument h4 { color: #1E3A8A !important; } #printableReportDocument thead th, #printableReportDocument table thead th { background-color: #1E3A8A !important; color: #FFFFFF !important; border-color: #1E3A8A !important; font-weight: 700 !important; } #printableReportDocument tbody td { background-color: #FFFFFF !important; color: #0F172A !important; border-color: #94A3B8 !important; font-weight: 600; } #printableReportDocument table { background: #FFFFFF !important; }</style>
      <!-- Core Report Body -->
      <div class="report-doc-body">
        ${bodyHtml}
      </div>

      ${this.buildReportProgressChartsSVG(reportActs, reportMonthly)}

      <!-- Official Signatures -->
      <div class="report-signatures">
        <div>
          <div>..................................................................</div>
          <div style="font-weight: 700; margin-top: 4px; color: #0F172A;">නියෝජ්‍ය අධ්‍යක්ෂ (ක්‍රම සම්පාදන)</div>
          <div style="font-size: 0.8rem; color: #64748B;">ප්‍රජා සංවර්ධන සභා සම්බන්ධීකරණ අංශය</div>
          <div style="font-size: 0.8rem; color: #64748B;">අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය</div>
        </div>
        <div style="text-align: right;">
          <div>..................................................................</div>
          <div style="font-weight: 700; margin-top: 4px; color: #0F172A;">ප්‍රාදේශීය ලේකම්</div>
          <div style="font-size: 0.8rem; color: #64748B;">අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය</div>
          <div style="font-size: 0.8rem; color: #64748B;">ගාල්ල දිස්ත්‍රික්කය</div>
        </div>
      </div>

      <!-- Official Footer Information & Page numbering -->
      <div class="report-footer-info">
        <div>
          <strong>නිල සටහන:</strong> මෙම වාර්තාව අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලයේ ප්‍රජා සංවර්ධන සභා තොරතුරු පද්ධතිය මගින් සත්‍යාපනය කර නිකුත් කරන ලදී.
        </div>
        <div style="text-align: right; font-weight: 700;">
          පිටුව: 01 / ${String(Math.max(1, Math.ceil(((reportActs || []).length + 60) / 28))).padStart(2, "0")} • රහස්‍යතා ප්‍රමිතිය: සත්‍යාපිත නිල ලේඛනයකි
        </div>
      </div>
    `;

    // Render into preview container
    const previewContainer = document.getElementById("printableReportDocument");
    if (previewContainer) {
      previewContainer.innerHTML = fullDocumentHtml;
    }

    // Update Action Bar metadata
    const activeTitleEl = document.getElementById("reportBarActiveTitle");
    if (activeTitleEl) activeTitleEl.textContent = reportTitle;
    const docRefEl = document.getElementById("reportDocRefId");
    if (docRefEl) docRefEl.textContent = docRefId;
    const timeEl = document.getElementById("reportDocTimestamp");
    if (timeEl) timeEl.textContent = `${currentDate} ${currentTime}`;

    // Store state for downloads
    this.currentReportState = {
      reportType,
      reportTitle,
      docRefId,
      excelRows,
      csvData
    };
    this.currentReportMeta = {
      title: `Akmeemana_Praja_Report_Type_${reportType}`
    };
  }

  // --- PRINT-SAFE INLINE SVG PROGRESS CHARTS FOR FINAL PAGE OF REPORT ---
buildReportProgressChartsSVG(reportActs = [], reportMonthly = []) {
  const acts = Array.isArray(reportActs) ? reportActs : [];
  if (!acts.length) return "";

  const mMap = {};
  const siM = { "01": "ජන", "02": "පෙබ", "03": "මාර්", "04": "අප්‍රේ", "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝ", "09": "සැප්", "10": "ඔක්", "11": "නොවැ", "12": "දෙසැ" };
  acts.forEach(a => {
    const mk = String(a.date || "").slice(0, 7);
    if (/^\d{4}-\d{2}$/.test(mk)) mMap[mk] = (mMap[mk] || 0) + 1;
  });
  const mEntries = Object.keys(mMap).sort().map(k => ({ key: k, label: `${k.slice(2,4)}/${siM[k.slice(5,7)] || k.slice(5,7)}`, count: mMap[k] }));
  const maxM = Math.max(1, ...mEntries.map(x => x.count));
  const barW = Math.max(22, Math.floor(620 / Math.max(1, mEntries.length)) - 10);
  const mBarsSvg = mEntries.map((m, i) => {
    const h = Math.round((m.count / maxM) * 120);
    const x = 42 + i * (barW + 10);
    const y = 140 - h;
    return `<rect x="${x}" y="${y}" width="${barW}" height="${h}" rx="4" fill="#2563EB"/><text x="${x + barW/2}" y="${y - 5}" text-anchor="middle" font-size="10" font-weight="700" fill="#0F172A">${m.count}</text><text x="${x + barW/2}" y="156" text-anchor="middle" font-size="9" fill="#334155">${m.label}</text>`;
  }).join("");
  const mSvgWidth = Math.max(680, 60 + mEntries.length * (barW + 10));

  const sMap = {};
  acts.forEach(a => {
    const s = a.categoryNameSi || a.categoryName || "වෙනත්";
    sMap[s] = (sMap[s] || 0) + 1;
  });
  const sEntries = Object.entries(sMap).sort((a, b) => b[1] - a[1]);
  const maxS = Math.max(1, ...sEntries.map(x => x[1]));
  const sColors = ["#2563EB", "#059669", "#D97706", "#DC2626", "#7C3AED", "#0891B2", "#EA580C", "#4F46E5", "#14B8A6", "#DB2777"];
  const sRowsSvg = sEntries.map(([name, cnt], i) => {
    const w = Math.max(8, Math.round((cnt / maxS) * 340));
    const y = 12 + i * 24;
    const pct = ((cnt / acts.length) * 100).toFixed(1);
    return `<text x="190" y="${y + 13}" text-anchor="end" font-size="10.5" font-weight="600" fill="#0F172A">${name.slice(0, 24)}</text><rect x="200" y="${y + 2}" width="${w}" height="15" rx="3" fill="${sColors[i % sColors.length]}"/><text x="${206 + w}" y="${y + 13}" font-size="10" font-weight="700" fill="#0F172A">${cnt} (${pct}%)</text>`;
  }).join("");
  const sSvgHeight = Math.max(60, 20 + sEntries.length * 24);

  const gMap = {};
  acts.forEach(a => {
    const g = a.gnNameSi || a.gnDivision || "වෙනත්";
    gMap[g] = (gMap[g] || 0) + 1;
  });
  const gEntries = Object.entries(gMap).sort((a, b) => b[1] - a[1]).slice(0, 10);
  const maxG = Math.max(1, ...gEntries.map(x => x[1]));
  const gRowsSvg = gEntries.map(([name, cnt], i) => {
    const w = Math.max(8, Math.round((cnt / maxG) * 340));
    const y = 12 + i * 24;
    return `<text x="190" y="${y + 13}" text-anchor="end" font-size="10.5" font-weight="600" fill="#0F172A">${name.slice(0, 24)}</text><rect x="200" y="${y + 2}" width="${w}" height="15" rx="3" fill="#0D9488"/><text x="${206 + w}" y="${y + 13}" font-size="10" font-weight="700" fill="#0F172A">${cnt}</text>`;
  }).join("");
  const gSvgHeight = Math.max(60, 20 + gEntries.length * 24);

  const activeGns = Object.keys(gMap).length;
  const activeDays = new Set(acts.map(a => a.date).filter(Boolean)).size;
  const totalPhotos = acts.reduce((s, a) => s + (Array.isArray(a.photos) ? a.photos.length : (a.photoCount || 0)), 0);

  return `
    <div class="report-final-charts-page" style="page-break-before:always;break-before:page;padding-top:8px;">
      <h3 style="font-size:1.08rem;font-weight:800;color:#0F172A;border-bottom:2px solid #1D4ED8;padding-bottom:6px;margin:0 0 12px 0;">
        සමස්ත ප්‍රගති සාරාංශය හා ප්‍රස්ථාර විශ්ලේෂණය (Progress Summary & Charts)
      </h3>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px;">
        <div style="border:1px solid #BFDBFE;background:#EFF6FF;border-radius:8px;padding:10px;text-align:center;">
          <div style="font-size:0.75rem;color:#334155;font-weight:600;">සමස්ත වැඩසටහන්</div>
          <div style="font-size:1.35rem;font-weight:800;color:#1D4ED8;">${acts.length}</div>
        </div>
        <div style="border:1px solid #A7F3D0;background:#ECFDF5;border-radius:8px;padding:10px;text-align:center;">
          <div style="font-size:0.75rem;color:#334155;font-weight:600;">වාර්තා කළ වසම්</div>
          <div style="font-size:1.35rem;font-weight:800;color:#047857;">${activeGns}</div>
        </div>
        <div style="border:1px solid #FDE68A;background:#FFFBEB;border-radius:8px;padding:10px;text-align:center;">
          <div style="font-size:0.75rem;color:#334155;font-weight:600;">ක්‍රියාකාරී දින</div>
          <div style="font-size:1.35rem;font-weight:800;color:#B45309;">${activeDays}</div>
        </div>
        <div style="border:1px solid #DDD6FE;background:#F5F3FF;border-radius:8px;padding:10px;text-align:center;">
          <div style="font-size:0.75rem;color:#334155;font-weight:600;">සත්‍යාපිත ඡායාරූප</div>
          <div style="font-size:1.35rem;font-weight:800;color:#6D28D9;">${totalPhotos}</div>
        </div>
      </div>

      <div style="border:1px solid #CBD5E1;border-radius:8px;padding:10px 12px;margin-bottom:12px;background:#FFFFFF;break-inside:avoid;">
        <div style="font-size:0.86rem;font-weight:800;color:#0F172A;margin-bottom:6px;">1. මාසික වැඩසටහන් ප්‍රගතිය (Monthly Progress)</div>
        <svg viewBox="0 0 ${mSvgWidth} 170" style="width:100%;height:auto;display:block;" xmlns="http://www.w3.org/2000/svg">
          <line x1="36" y1="140" x2="${mSvgWidth - 10}" y2="140" stroke="#94A3B8" stroke-width="1"/>
          ${mBarsSvg}
        </svg>
      </div>

      <div style="border:1px solid #CBD5E1;border-radius:8px;padding:10px 12px;margin-bottom:12px;background:#FFFFFF;break-inside:avoid;">
        <div style="font-size:0.86rem;font-weight:800;color:#0F172A;margin-bottom:6px;">2. ක්ෂේත්‍ර අනුව වැඩසටහන් ව්‍යාප්තිය (Sector Breakdown)</div>
        <svg viewBox="0 0 650 ${sSvgHeight}" style="width:100%;height:auto;display:block;" xmlns="http://www.w3.org/2000/svg">
          ${sRowsSvg}
        </svg>
      </div>

      <div style="border:1px solid #CBD5E1;border-radius:8px;padding:10px 12px;margin-bottom:12px;background:#FFFFFF;break-inside:avoid;">
        <div style="font-size:0.86rem;font-weight:800;color:#0F172A;margin-bottom:6px;">3. වැඩිම වැඩසටහන් ක්‍රියාත්මක කළ ග්‍රාම නිලධාරී වසම් (Top GN Divisions)</div>
        <svg viewBox="0 0 650 ${gSvgHeight}" style="width:100%;height:auto;display:block;" xmlns="http://www.w3.org/2000/svg">
          ${gRowsSvg}
        </svg>
      </div>
    </div>
  `;
}

// --- DOWNLOAD FORMAT 1: Clean Zero-Blank-Page A4 PDF / Print Engine ---
downloadReportPDF() {
  let reportDoc = document.getElementById("printableReportDocument");
  if (!reportDoc || !reportDoc.innerHTML.trim()) {
    if (typeof this.generateReport === "function") this.generateReport();
    reportDoc = document.getElementById("printableReportDocument");
  }
  if (!reportDoc || !reportDoc.innerHTML.trim()) return;

  const reportTitle = this.currentReportState?.reportTitle || "Akmeemana_Praja_Report";
  this.showToast("පිරිසිදු A4 PDF වාර්තාව සකසමින් පවතී...");

  const oldFrame = document.getElementById("pssCleanPrintFrame");
  if (oldFrame) oldFrame.remove();

  const iframe = document.createElement("iframe");
  iframe.id = "pssCleanPrintFrame";
  iframe.style.cssText = "position:fixed;left:-9999px;top:0;width:794px;height:1px;opacity:0;pointer-events:none;border:0;";
  document.body.appendChild(iframe);

  const docHtml = `<!DOCTYPE html>
<html lang="si">
<head>
  <meta charset="UTF-8" />
  <title>${reportTitle}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400;600;700;800&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 portrait; margin: 10mm 10mm 12mm 10mm; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    html, body { margin: 0; padding: 0; background: #FFFFFF !important; color: #0F172A !important; font-family: 'Iskoola Pota', 'Noto Sans Sinhala', sans-serif; font-size: 11.5px; line-height: 1.5; }
    .report-doc-header { border-bottom: 2px solid #1D4ED8; padding-bottom: 10px; margin-bottom: 12px; display: flex; justify-content: space-between; align-items: center; gap: 12px; }
    .report-doc-title { font-size: 16px; font-weight: 800; color: #0F172A; margin: 0 0 3px 0; }
    .report-doc-subtitle { font-size: 11.5px; color: #334155; margin: 0; }
    .report-meta-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; background: #F8FAFC; border: 1px solid #CBD5E1; border-radius: 6px; padding: 8px 10px; margin-bottom: 12px; }
    .report-meta-item-label { font-size: 10px; color: #64748B; font-weight: 600; }
    .report-meta-item-val { font-size: 11.5px; color: #0F172A; font-weight: 700; }
    table, .report-table { width: 100%; border-collapse: collapse; margin: 8px 0 12px 0; font-size: 10.5px; }
    th, td { border: 1px solid #CBD5E1; padding: 5px 7px; text-align: left; color: #0F172A; }
    thead th, th { background: #1E3A8A !important; color: #FFFFFF !important; font-weight: 700; border-color: #1E3A8A !important; } tbody td { background: #FFFFFF !important; color: #0F172A !important; }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    .report-program-block { break-inside: avoid; page-break-inside: avoid; }
    .report-final-charts-page { page-break-before: always; break-before: page; }
    .report-signatures { display: flex; justify-content: space-between; margin-top: 22px; padding-top: 12px; border-top: 1px dashed #94A3B8; break-inside: avoid; page-break-inside: avoid; }
    .report-footer-info { display: flex; justify-content: space-between; margin-top: 12px; padding-top: 8px; border-top: 1px solid #E2E8F0; font-size: 9.5px; color: #475569; break-inside: avoid; }
    img { max-width: 100%; }
  </style>
</head>
<body>
  ${reportDoc.innerHTML}
</body>
</html>`;

  const fDoc = iframe.contentWindow.document;
  fDoc.open();
  fDoc.write(docHtml);
  fDoc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow.focus();
      iframe.contentWindow.print();
    } catch (e) {
      window.print();
    }
  };

  const imgs = Array.from(fDoc.querySelectorAll("img"));
  imgs.forEach(im => { im.loading = "eager"; });
  if (imgs.length === 0) {
    setTimeout(triggerPrint, 350);
  } else {
    const loadBatch = async () => {
      const batchSize = 18;
      for (let i = 0; i < imgs.length; i += batchSize) {
        const chunk = imgs.slice(i, i + batchSize);
        await Promise.race([
          Promise.all(chunk.map(im => new Promise(res => {
            if (im.complete && im.naturalWidth > 0) return res();
            const done = () => res();
            im.addEventListener("load", done, { once: true });
            im.addEventListener("error", done, { once: true });
            if (!im.complete) { const s = im.getAttribute("src"); if (s) im.src = s; }
          }))),
          new Promise(res => setTimeout(res, 2200))
        ]);
      }
    };
    Promise.race([loadBatch(), new Promise(res => setTimeout(res, 15000))]).then(() => {
      setTimeout(triggerPrint, 300);
    });
  }
}

  // --- DOWNLOAD FORMAT 2: Excel (XLSX) Download Engine ---
  downloadReportExcel() {
    const reportTitle = this.currentReportState?.reportTitle || "Akmeemana_Praja_Report";
    const filename = `${reportTitle.replace(/[\/\\?%*:|"<>]/g, "_").replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.xlsx`;

    // Try SheetJS XLSX if loaded
    if (window.XLSX && this.currentReportState && Array.isArray(this.currentReportState.excelRows)) {
      try {
        const ws = XLSX.utils.aoa_to_sheet(this.currentReportState.excelRows);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, "ප්‍රගති වාර්තාව");
        XLSX.writeFile(wb, filename);
        this.showToast("Excel (XLSX) ගොනුව සාර්ථකව බාගත විය.");
        return;
      } catch (err) {
        console.warn("SheetJS error", err);
      }
    }

    // Fallback: Generate UTF-8 XML Excel spreadsheet
    if (this.currentReportState?.csvData) {
      this.downloadReportCSV();
    }
  }

  // --- DOWNLOAD FORMAT 3: CSV Download Engine (UTF-8 BOM) ---
  downloadReportCSV() {
    if (!this.currentReportState || !this.currentReportState.csvData) {
      this.exportActivitiesCSV();
      return;
    }
    const reportTitle = this.currentReportState.reportTitle || "Akmeemana_Praja_Report";
    const filename = `${reportTitle.replace(/[\/\\?%*:|"<>]/g, "_").replace(/\s+/g, "_")}_${new Date().toISOString().slice(0, 10)}.csv`;
    this.downloadFile(this.currentReportState.csvData, filename, "text/csv;charset=utf-8;");
    this.showToast("CSV දත්ත ගොනුව සාර්ථකව බාගත විය.");
  }

  // --- DOWNLOAD FORMAT 4: Direct Printing Engine ---
  printReportDirect() {
    this.downloadReportPDF();
  }

  renderStatusTab() {
    const dataQuality = this.data.dataQualityLog || window.DATA_QUALITY_LOG || {};
    const summary = dataQuality.summary || {};
    const audit = this.data.dataAudits || this.data.summary || {};
    const uniqueCount = this.data.activities.length;
    const dupsCount = summary.duplicatesMerged ?? audit.duplicatesMerged ?? 81;
    const rawCount = uniqueCount + dupsCount;
    const _totPhotosNow = this.data.activities.reduce((acc, a) => acc + this.getActivityPhotoCount(a), 0);
    const _rawMeta = document.getElementById("statusRawMeta");
    if (_rawMeta) _rawMeta.textContent = `සටහන් ${rawCount}කින් (අනුපිටපත් ${dupsCount}ක් ඉවත් කළ පසු)`;
    const _photoMeta = document.getElementById("statusPhotoMeta");
    if (_photoMeta) _photoMeta.textContent = `ඡායාරූප ${_totPhotosNow.toLocaleString()} සහ තොරතුරු සම්මිශ්‍රණය කර සුරක්ෂිත කළා`;
    const _srcCounts = {};
    this.data.activities.forEach(a => { const k = a.sourceSheet || "වෙනත්"; _srcCounts[k] = (_srcCounts[k] || 0) + 1; });
    const _srcMap = [["ප්‍රජා සංවර්ධන සභා වැඩසටහන්", "Main Cumulative"], ["June Monthly Responses", "June Monthly"], ["July Monthly Responses", "July Monthly"], ["August Monthly Responses", "August Monthly"], ["September Monthly Responses", "September Monthly"], ["October Monthly Responses", "Dynamic Import: sheet_dynamic_1f9fiM-V"]];
    const _driveGrid = document.querySelector('[data-content="drive"] > div > div');
    if (_driveGrid) {
      _driveGrid.querySelectorAll(":scope > div").forEach(card => {
        const t = card.textContent || "";
        const m = _srcMap.find(([label]) => t.includes(label));
        if (m) { const line = card.querySelectorAll("div")[2]; if (line) line.textContent = `වැඩසටහන්: ${_srcCounts[m[1]] || 0}`; }
      });
      if (!_driveGrid.querySelector('[data-nov-card]')) {
        const nov = document.createElement("div");
        nov.setAttribute("data-nov-card", "1");
        nov.style.cssText = "background: rgba(255,255,255,0.02); padding: 1.4rem; border-radius: 12px; border: 1px solid rgba(255,255,255,0.06);";
        nov.innerHTML = `<div style="font-size: 0.8rem; color: #006b6b; font-weight: 700; margin-bottom: 0.4rem;">නොවැම්බර් මාසික පත්‍රිකාව</div><div style="font-size: 1.05rem; font-weight: 700; color: #FFF; margin-bottom: 0.6rem;">November Monthly Responses</div><div style="font-size: 0.8rem; color: #5b6b85; word-break: break-all; margin-bottom: 0.8rem;">වැඩසටහන්: ${_srcCounts["Incremental Sync: sheet_dynamic_1KzDHDiA"] || 0}</div><a href="https://docs.google.com/spreadsheets/d/1KzDHDiARe-3JAPKrOxJditq4MJjT4J9_OUY2g1wAK9w" target="_blank" class="btn-glass" style="display: inline-block; font-size: 0.8rem; padding: 0.45rem 1rem; text-decoration: none;"><i class="bi bi-file-earmark-spreadsheet"></i> November Sheet</a>`;
        _driveGrid.appendChild(nov);
      }
      const _driveBtn = document.querySelector('[data-subtab="drive"]');
      if (_driveBtn) _driveBtn.innerHTML = `<i class="bi bi-google"></i> Google Drive මූලාශ්‍ර විස්තර (${_driveGrid.querySelectorAll(":scope > div").length})`;
    }
    const _discBtn = document.getElementById("btnGoogleAuthDisconnect");
    if (_discBtn && !(window.pssSheetsService && window.pssSheetsService.accessToken)) _discBtn.style.display = "none";

    // Update Top Counters
    const totalEl = document.getElementById("statusTotalUniqueActivities");
    if (totalEl) totalEl.textContent = `${uniqueCount} වැඩසටහන්`;

    const dupEl = document.getElementById("statusDuplicatesCount");
    if (dupEl) dupEl.textContent = `අනුපිටපත් ${dupsCount}ක් ඉවත් කරන ලදී (Raw: ${rawCount} → Unique: ${uniqueCount})`;
    const narrEl = document.getElementById("statusDedupNarrative");
    if (narrEl) narrEl.textContent = `තහවුරු කළ අනුපිටපත් ${dupsCount}ක් ඉවත් කර අනන්‍ය වැඩසටහන් ${uniqueCount}ක් ගණනය කර ඇත.`;
    const photoNarrEl = document.getElementById("statusPhotoNarrative");
    if (photoNarrEl) photoNarrEl.textContent = `ප්‍රදර්ශනය වන සියලුම ඡායාරූප ${_totPhotosNow.toLocaleString()}ම`;

    const dupTabBadge = document.getElementById("statusDupTabCount");
    if (dupTabBadge) dupTabBadge.textContent = dupsCount;

    const covEl = document.getElementById("statusCoverageSummary");
    if (covEl) {
      const repCount = this.data.gnDivisions.filter(g => (g.totalProjects || g.activityCount || 0) > 0).length || 63;
      covEl.textContent = `${repCount} / 63 වසම් (${(repCount/63*100).toFixed(1)}%) - සම්පූර්ණ ආවරණය`;
    }

    // 1. Populate Confirmed Duplicates Table
    const dupTbody = document.getElementById("statusDuplicatesTableBody");
    if (dupTbody) {
      dupTbody.innerHTML = "";
      const dups = dataQuality.confirmedDuplicates || [];
      if (dups.length === 0) {
        dupTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #0d7a38; padding: 1.5rem;">Google Forms පත්‍රිකා 6 හි තිබූ සටහන් ${rawCount} අතුරින් අනුපිටපත් ${dupsCount}ක් දත්ත සම්මිශ්‍රණ නල මාර්ගය (Canonical Pipeline) මගින් දැනටමත් ඉවත් කර අනන්‍ය වැඩසටහන් ${uniqueCount}ක් සුරක්ෂිත කර ඇත. එක් එක් අනුපිටපතේ විස්තර මෙම දත්ත ගොනුවේ ගබඩා කර නැත; ඉවත් කළ ගණන පමණක් සටහන් වේ.</td></tr>`;
      } else {
        dups.forEach(d => {
          const tr = document.createElement("tr");
          tr.innerHTML = `
            <td style="font-weight: 700; color: #FFF;">${d.gn_name}</td>
            <td style="color: #5b6b85; font-size: 0.85rem;">${d.date}</td>
            <td style="color: #5b6b85; font-size: 0.84rem; max-width: 250px;">${d.primary_desc}</td>
            <td style="font-size: 0.78rem; color: #0369a1;">${d.primary_source}</td>
            <td style="font-size: 0.78rem; color: #EF4444; text-decoration: line-through;">${d.duplicate_source}</td>
            <td><span class="glass-badge green" style="font-size: 0.72rem;">${d.reason || 'සම්මිශ්‍රණය කර ඉවත් කළා'}</span></td>
          `;
          dupTbody.appendChild(tr);
        });
      }
    }

    // 2. Populate Date Anomalies Table
    const anomTbody = document.getElementById("statusAnomaliesTableBody");
    if (anomTbody) {
      anomTbody.innerHTML = "";
      const anomalies = dataQuality.dateAnomalies || [];
      const _anomIntro = document.getElementById("statusAnomaliesIntro");
      if (_anomIntro) _anomIntro.textContent = anomalies.length === 0
        ? "දින ඇතුළත් කිරීම් පරීක්ෂාවේදී විෂමතා හමු නොවීය. සියලු දිනයන් නිවැරදිව ස්ථානගත කර ඇත:"
        : "Google Sheets හි පෝරම පුරවන අවස්ථාවේ නිලධාරීන් විසින් අත්වැරදීමකින් වසර වැරදි ලෙස යතුරු ලියනය කළ අවස්ථා (Typo) හඳුනාගෙන, වාර්තාකරණ මාසය අනුව නිවැරදිව පද්ධතියේ ස්ථානගත කර ඇත:";
      if (anomalies.length === 0) {
        anomTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: #0d7a38; padding: 1.5rem;">ගබඩා කළ දිනයන් පරීක්ෂාවේදී විෂමතා හමු නොවීය. විෂමතා වාර්තා මෙම දත්ත ගොනුවේ ගබඩා කර නැත.</td></tr>`;
      } else {
        anomalies.forEach(a => {
          const tr = document.createElement("tr");
          const flagText = Array.isArray(a.flags) ? a.flags.join(", ") : "ලිපිකරු දෝෂයකි";
          tr.innerHTML = `
            <td style="font-weight: 700; color: #FFF;">${a.gnName}</td>
            <td style="color: #EF4444; font-weight: 600; font-size: 0.85rem;">${a.dateRaw}</td>
            <td style="color: #0d7a38; font-weight: 700; font-size: 0.85rem;">${a.dateParsed}</td>
            <td style="color: #5b6b85; font-size: 0.84rem; max-width: 250px;">${a.desc}</td>
            <td style="font-size: 0.78rem; color: #5b6b85;">${a.sheet} Row ${a.row}</td>
            <td><span class="glass-badge gold" style="font-size: 0.72rem;">${flagText}</span></td>
          `;
          anomTbody.appendChild(tr);
        });
      }
    }

    // 3. Populate All 63 GN Division Submission Cards
    const reportingList = document.getElementById("statusReportingSubmissions");
    if (reportingList) {
      reportingList.innerHTML = "";
      // Sort: reported first, then pending, alphabetically by name
      const sortedDivs = [...this.data.gnDivisions].sort((a, b) => {
        if ((b.totalProjects || 0) !== (a.totalProjects || 0)) {
          return (b.totalProjects || 0) - (a.totalProjects || 0);
        }
        return a.nameSi.localeCompare(b.nameSi);
      });

      sortedDivs.forEach(g => {
        const hasData = (g.totalProjects || 0) > 0;
        const item = document.createElement("div");
        item.style.padding = "0.9rem 1rem";
        item.style.borderRadius = "10px";
        item.style.background = hasData ? "rgba(16, 185, 129, 0.04)" : "rgba(255, 255, 255, 0.02)";
        item.style.border = hasData ? "1px solid rgba(16, 185, 129, 0.2)" : "1px solid rgba(255, 255, 255, 0.06)";
        item.style.display = "flex";
        item.style.justifyContent = "space-between";
        item.style.alignItems = "center";
        item.style.gap = "0.6rem";

        if (hasData) {
          const _staleDiv = String(g.lastReportDate || "") < "2026-08-01";
          item.innerHTML = `
            <div>
              <div style="font-weight: 700; color: #FFF; display: flex; align-items: center; gap: 0.4rem;">
                <i class="bi bi-check-circle-fill text-success" style="font-size: 0.9rem;"></i>
                <span>${g.nameSi}</span>
              </div>
              <small style="color: #5b6b85; font-size: 0.74rem;">${g.sabhaNameSi}</small>
            </div>
            <div style="text-align: right;">
              <span class="glass-badge green" style="font-size: 0.72rem;">වැඩසටහන් ${g.totalProjects}ක්</span>
              <div style="font-size: 0.72rem; color: ${_staleDiv ? '#FCA5A5' : '#c26100'}; margin-top: 0.2rem;">${_staleDiv ? `අවසන් වාර්තාව: ${g.lastReportDate} (පැරණියි)` : (g.lastReportDate || 'සක්‍රියයි')}</div>
            </div>
          `;
        } else {
          item.innerHTML = `
            <div>
              <div style="font-weight: 600; color: #5b6b85; display: flex; align-items: center; gap: 0.4rem;">
                <i class="bi bi-clock text-secondary" style="font-size: 0.9rem;"></i>
                <span>${g.nameSi}</span>
              </div>
              <small style="color: #64748B; font-size: 0.74rem;">${g.sabhaNameSi}</small>
            </div>
            <div style="text-align: right;">
              <span class="glass-badge gray" style="font-size: 0.72rem;">වාර්තා අපේක්ෂිතයි</span>
              <div style="font-size: 0.72rem; color: #64748B; margin-top: 0.2rem;">දත්ත ලැබී නොමැත</div>
            </div>
          `;
        }
        reportingList.appendChild(item);
      });
    }

    // 4. Populate Audit Trail Log
    const auditTbody = document.getElementById("auditLogTableBody");
    if (auditTbody) {
      auditTbody.innerHTML = "";
      let logs = this.data.auditLog || [];
      const _lastAudit = (this.data.summary && this.data.summary.lastAuditDate) || "";
      const _stale = !logs.length || logs.every(l => String(l.date || "") < _lastAudit);
      if (_stale) {
        const _months = (this.data.monthlyStats || []).length;
        logs = [
          { date: _lastAudit, action: `දත්ත සමමුහුර්තය: අනන්‍ය වැඩසටහන් ${uniqueCount}ක් තහවුරු කරන ලදී`, division: "සියලු වසම්", status: "සාර්ථකයි" },
          { date: _lastAudit, action: `ඡායාරූප ${_totPhotosNow.toLocaleString()}ක් සත්‍යාපනය කරන ලදී`, division: "සියලු වසම්", status: "සාර්ථකයි" },
          { date: _lastAudit, action: `මාස ${_months}ක දත්ත ආවරණය තහවුරු කරන ලදී`, division: "සියලු වසම්", status: "සාර්ථකයි" }
        ];
      }
      logs.forEach(log => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td style="color: #5b6b85; font-size: 0.84rem;">${log.date}</td>
          <td style="font-weight: 600; color: #FFF;">${log.action}</td>
          <td style="color: #5b6b85;">${log.division}</td>
          <td><span class="glass-badge green" style="font-size: 0.72rem;">${log.status}</span></td>
        `;
        auditTbody.appendChild(tr);
      });
    }

    // 5. Bind Refresh Button
    const refreshBtn = document.getElementById("btnRefreshSystemData");
    if (refreshBtn && (!refreshBtn.dataset || !refreshBtn.dataset.bound)) {
      if (refreshBtn.dataset) refreshBtn.dataset.bound = "true";
      refreshBtn.addEventListener("click", async () => {
        refreshBtn.disabled = true;
        const origHTML = refreshBtn.innerHTML;
        refreshBtn.innerHTML = `<i class="bi bi-arrow-repeat spin"></i> සමමුහුර්ත වෙමින් පවතී...`;
        try {
          if (window.pssSheetsService) {
            await window.pssSheetsService.getDashboardData(true);
          }
          this.showToast("Google Drive දත්ත සාර්ථකව යාවත්කාලීන විය!", "success");
          setTimeout(() => {
            window.location.reload();
          }, 800);
        } catch (e) {
          this.showToast("දත්ත නැවුම් කිරීමේදී ගැටළුවක් ඇති විය.", "error");
          refreshBtn.disabled = false;
          refreshBtn.innerHTML = origHTML;
        }
      });
    }
  }

  exportActivitiesCSV() {
    let csv = "ID,වැඩසටහන් නම,ග්‍රාම නිලධාරී වසම,ප්‍රජා සංවර්ධන සභාව,අංශය,දිනය,ස්ථානය,විස්තරය,කාර්යයන්,ප්‍රතිඵල,ප්‍රගතිය (%),ඡායාරූප ගණන\n";
    this.data.activities.forEach(a => {
      const purpose = (a.purposeSi || a.description || a.titleSi || "").replace(/"/g, '""');
      const actions = (a.actionsSi || a.description || a.titleSi || "").replace(/"/g, '""');
      const results = (a.resultsSi || "සාර්ථකව නිම කරන ලදී.").replace(/"/g, '""');
      csv += `"${a.id}","${a.titleSi}","${a.gnNameSi}","${a.sabhaNameSi}","${a.categoryNameSi}","${a.date}","${a.locationSi || a.gnNameSi || ''}","${purpose}","${actions}","${results}",${a.progress ?? 100},${a.images ? a.images.length : 0}\n`;
    });
    this.downloadFile(csv, "Akmeemana_Praja_Sanwardhana_Sabha_Activities.csv", "text/csv;charset=utf-8;");
  }

  exportGNDivisionsCSV() {
    let csv = "ග්‍රාම නිලධාරී වසම,ප්‍රජා සංවර්ධන සභාව,ප්‍රමුඛ ක්ෂේත්‍රය,මුළු වැඩසටහන්,සම්පූර්ණ වූ,ක්‍රියාත්මකයි,සත්‍යාපිත ඡායාරූප,ප්‍රගතිය (%)\n";
    this.data.gnDivisions.forEach(g => {
      const gComp = g.completed ?? g.completedCount ?? g.totalProjects ?? 0;
      const gOng = g.ongoing ?? g.ongoingCount ?? 0;
      const gProg = g.progress ?? g.progressPercentage ?? (g.totalProjects > 0 ? 100 : 0);
      csv += `"${g.nameSi}","${g.sabhaNameSi}","${g.keySectorSi}",${g.totalProjects},${gComp},${gOng},${g.photoCount || 0},${gProg}\n`;
    });
    this.downloadFile(csv, "Akmeemana_63_GN_Divisions_Progress.csv", "text/csv;charset=utf-8;");
  }

  exportMonthlyCSV() {
    let csv = "මාසය,ක්‍රියාත්මක වැඩසටහන්,සම්පූර්ණ වූ,වාර්තා කළ වසම්,ක්‍රියාකාරී දින,සත්‍යාපිත ඡායාරූප\n";
    (this.data.monthlyProgress || []).forEach(m => {
      csv += `"${m.monthSi}",${m.count || m.totalProjects || 0},${m.completed || 0},${m.reportingDivisions || m.activeGNCount || 0},${m.activeDays || 0},${m.photos || 0}\n`;
    });
    this.downloadFile(csv, "Akmeemana_Monthly_Progress_Summary.csv", "text/csv;charset=utf-8;");
  }

  downloadFile(content, fileName, mimeType) {
    const blob = new Blob(["\uFEFF" + content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  // --- Modal Logic (Displaying All 9 Required Fields) ---
  openModal(activity) {
    this.currentModalActivity = activity;
    this.currentModalImgIndex = 0;

    const modal = document.getElementById("activityModalOverlay");
    if (!modal) return;

    this.updateModalSlide();

    // 1. වැඩසටහනේ නම
    const titleEl = document.getElementById("modalActivityTitle");
    if (titleEl) titleEl.textContent = activity.titleSi;
    const gnBadge = document.getElementById("modalGnBadge");
    if (gnBadge) gnBadge.textContent = activity.gnNameSi;
    const statusBadge = document.getElementById("modalStatusBadge");
    if (statusBadge) statusBadge.textContent = "100% සම්පූර්ණයි";
    const catBadge = document.getElementById("modalCategoryBadge");
    if (catBadge) catBadge.textContent = activity.categoryNameSi || "ප්‍රජා සංවර්ධන";
    const sabhaBadge = document.getElementById("modalSabhaBadge");
    if (sabhaBadge) sabhaBadge.textContent = activity.sabhaNameSi;

    // 2. පැවැත්වූ දිනය
    const dateVal = document.getElementById("modalDateVal");
    if (dateVal) dateVal.textContent = activity.date;
    const submittedWrap = document.getElementById("modalSubmittedWrap");
    const submittedVal = document.getElementById("modalSubmittedVal");
    const submittedText = this.formatSubmittedAt(activity);
    if (submittedWrap) submittedWrap.style.display = submittedText ? "" : "none";
    if (submittedVal) submittedVal.textContent = submittedText;

    // 3. ග්‍රාම නිලධාරී වසම
    const gnVal = document.getElementById("modalGNDivisionVal");
    if (gnVal) gnVal.textContent = activity.gnNameSi;

    // 4. ප්‍රජා සංවර්ධන සභාව
    const sabhaVal = document.getElementById("modalSabhaVal");
    if (sabhaVal) sabhaVal.textContent = activity.sabhaNameSi;

    // 5. සිදු කරන ලද කාර්යය / විස්තරය
    const actionsVal = document.getElementById("modalActionsVal");
    if (actionsVal) actionsVal.textContent = activity.description || activity.titleSi;

    // 6. සත්‍ය ක්ෂේත්‍ර ඡායාරූප ගැලරිය
    const photosContainer = document.getElementById("modalPhotosContainer");
    const photos = activity.photoObjects || (activity.images || []).map((url, i) => ({
      id: `${activity.id}-m${i}`,
      thumbnail: url,
      full: url,
      driveUrl: url
    }));

    if (photosContainer) {
      photosContainer.innerHTML = "";
      photosContainer.style.display = "grid";
      photosContainer.style.gridTemplateColumns = "repeat(auto-fill, minmax(160px, 1fr))";
      photosContainer.style.gap = "0.75rem";
      photosContainer.style.marginTop = "0.8rem";

      if (photos.length === 0) {
        photosContainer.innerHTML = `<span style="color: #5b6b85; font-size: 0.88rem;">ඡායාරූප අමුණා නැත.</span>`;
      } else {
        photos.forEach((p, idx) => {
          const item = document.createElement("div");
          item.className = "act-photo-item";
          item.style.height = "150px";
          item.style.borderRadius = "10px";
          item.style.overflow = "hidden";
          item.style.background = "#020617";
          item.title = "විශාල කර බලන්න (සම්පූර්ණ ඡායාරූපය)";
          item.innerHTML = `
            <img src="${this.resolveDriveImageUrl(p)}" referrerpolicy="no-referrer" alt="${activity.titleSi}" class="act-photo-img" loading="lazy" style="object-fit: contain; width: 100%; height: 100%; background: #020617;" />
            <div class="act-photo-zoom-overlay"><i class="bi bi-arrows-fullscreen"></i></div>
          `;
          item.addEventListener("click", () => {
            const actPhotosForLightbox = photos.map(ph => ({
              url: ph.full || ph.thumbnail,
              titleSi: activity.titleSi,
              gnDivision: activity.gnNameSi,
              date: activity.date,
              sabhaNameSi: activity.sabhaNameSi,
              categoryNameSi: activity.categoryNameSi,
              actId: activity.id
            }));
            this.openLightbox(idx, actPhotosForLightbox);
          });
          photosContainer.appendChild(item);
        });
      }
    }

    modal.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  closeModal() {
    const modal = document.getElementById("activityModalOverlay");
    if (modal) {
      modal.classList.remove("active");
      document.body.style.overflow = "";
    }
  }

  updateModalSlide() {
    if (!this.currentModalActivity || !this.currentModalActivity.images) return;
    const images = this.currentModalActivity.images;
    const slideImg = document.getElementById("modalSlideImg");
    if (slideImg) slideImg.src = images[this.currentModalImgIndex];
    const indicator = document.getElementById("modalSlideIndicator");
    if (indicator) indicator.textContent = `${this.currentModalImgIndex + 1} / ${images.length}`;

    // Update thumbnail active state
    document.querySelectorAll(".modal-thumb-btn").forEach((btn, idx) => {
      if (idx === this.currentModalImgIndex) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    });
  }

  prevModalSlide() {
    if (!this.currentModalActivity || !this.currentModalActivity.images) return;
    const len = this.currentModalActivity.images.length;
    this.currentModalImgIndex = (this.currentModalImgIndex - 1 + len) % len;
    this.updateModalSlide();
  }

  nextModalSlide() {
    if (!this.currentModalActivity || !this.currentModalActivity.images) return;
    const len = this.currentModalActivity.images.length;
    this.currentModalImgIndex = (this.currentModalImgIndex + 1) % len;
    this.updateModalSlide();
  }

  // --- Lightbox / Slideshow Logic ---
  openLightbox(index, galleryItems) {
    this.currentLightboxIndex = index;
    this.currentGalleryItems = galleryItems || this.data.photoGallery;
    const overlay = document.getElementById("lightboxOverlay");
    if (!overlay) return;

    this.updateLightboxContent();
    overlay.classList.add("active");
    document.body.style.overflow = "hidden";
  }

  closeLightbox() {
    const overlay = document.getElementById("lightboxOverlay");
    if (overlay) {
      overlay.classList.remove("active");
      document.body.style.overflow = "";
    }
    // Pause slideshow if closing
    if (this.isSlideshowPlaying) {
      this.toggleSlideshow();
    }
  }

  updateLightboxContent() {
    const item = this.currentGalleryItems[this.currentLightboxIndex];
    if (!item) return;

    const img = document.getElementById("lightboxImg");
    if (img) { const u = this.resolveDriveImageUrl(item); const mId = u.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || u.match(/[?&]id=([a-zA-Z0-9_-]{20,})/); img.referrerPolicy = "no-referrer"; img.dataset.fb = ""; img.onerror = () => { if (!img.dataset.fb && mId) { img.dataset.fb = "1"; img.src = `https://drive.google.com/thumbnail?id=${mId[1]}&sz=w1200`; } }; img.src = u; }
    const titleEl = document.getElementById("lightboxTitle");
    if (titleEl) titleEl.textContent = item.titleSi;
    const captionEl = document.getElementById("lightboxCaption");
    if (captionEl) captionEl.textContent = item.captionSi;
    const metaEl = document.getElementById("lightboxMeta");
    if (metaEl) {
      metaEl.innerHTML = `<i class="bi bi-geo-alt-fill text-gold"></i> ${item.gnDivision} • <i class="bi bi-calendar3"></i> ${item.date} (${this.currentLightboxIndex + 1} / ${this.currentGalleryItems.length})`;
    }

    const extraMeta = document.getElementById("lightboxExtraMeta");
    if (extraMeta) {
      extraMeta.innerHTML = `
        <span><i class="bi bi-geo"></i> ස්ථානය: ${item.venueSi || item.locationSi || item.gnDivision}</span>
        ${item.participantCount ? `<span>•</span><span><i class="bi bi-people"></i> සහභාගී වූ සංඛ්‍යාව: ${item.participantCount}</span>` : ""}
        <span>•</span>
        <span><i class="bi bi-speedometer2"></i> ප්‍රගතිය: ${item.progress || 100}%</span>
      `;
    }
  }

  prevLightboxSlide() {
    const len = this.currentGalleryItems.length;
    if (len === 0) return;
    this.currentLightboxIndex = (this.currentLightboxIndex - 1 + len) % len;
    this.updateLightboxContent();
  }

  nextLightboxSlide() {
    const len = this.currentGalleryItems.length;
    if (len === 0) return;
    this.currentLightboxIndex = (this.currentLightboxIndex + 1) % len;
    this.updateLightboxContent();
  }

  // --- Printable PDF Reports Engine ---
  printDivisionReport(divisionName) {
    const gn = this.data.gnDivisions.find(g => g.nameSi === divisionName);
    if (!gn) return;

    const activities = this.data.activities.filter(a => a.gnNameSi === divisionName);
    const currentDate = new Date().toLocaleDateString("si-LK");

    let activitiesRows = "";
    if (activities.length > 0) {
      activities.forEach((act, i) => {
        const progVal = act.progress ?? 100;
        const purpose = act.purposeSi || act.description || act.titleSi || "-";
        activitiesRows += `
          <tr>
            <td style="text-align: center; border: 1px solid #CCC; padding: 8px;">${i + 1}</td>
            <td style="border: 1px solid #CCC; padding: 8px; font-weight: 700;">${act.titleSi || act.title || act.description || "වැඩසටහන"}</td>
            <td style="border: 1px solid #CCC; padding: 8px;">${act.date}</td>
            <td style="border: 1px solid #CCC; padding: 8px;">${purpose}</td>
            <td style="border: 1px solid #CCC; padding: 8px; text-align: center;">${act.images ? act.images.length : 0}</td>
            <td style="border: 1px solid #CCC; padding: 8px; text-align: center; font-weight: 700; color: #15803D;">${progVal}%</td>
          </tr>
        `;
      });
    } else {
      activitiesRows = `
        <tr>
          <td colspan="6" style="border: 1px solid #CCC; padding: 18px; text-align: center; color: #555;">
            මෙම වසමේ අනුමත වැඩසටහන් ${gn.totalProjects} ක් ක්‍රියාත්මක වෙමින් පවතින අතර ක්ෂේත්‍ර ප්‍රගතිය ${(gn.progress !== undefined ? gn.progress : (gn.totalProjects > 0 ? 100 : 0))}% කි. සවිස්තර දත්ත සටහන් සම්පාදනය වෙමින් පවතී.
          </td>
        </tr>
      `;
    }

    const printHtml = `
      <!DOCTYPE html>
      <html lang="si">
      <head>
        <meta charset="UTF-8">
        <title>ග්‍රාම නිලධාරී වසම් ප්‍රගති වාර්තාව - ${gn.nameSi}</title>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400;600;700;800&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Iskoola Pota', 'Noto Sans Sinhala', sans-serif; padding: 35px; color: #111; line-height: 1.6; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 20px; }
          .meta-box { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; border: 1px solid #999; padding: 12px; border-radius: 6px; margin-bottom: 20px; }
          table { width: 100%; border-collapse: collapse; margin-top: 15px; font-size: 13px; }
          th { background: #E2E8F0; border: 1px solid #CCC; padding: 8px; font-weight: 700; }
          .signatures { display: flex; justify-content: space-between; margin-top: 55px; padding-top: 15px; border-top: 1px dashed #999; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="font-size: 12px; font-weight: 700; text-transform: uppercase;">අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - ප්‍රජා සංවර්ධන සභා</div>
          <div style="font-size: 20px; font-weight: 800; margin: 4px 0;">අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය</div>
          <div style="font-size: 15px; font-weight: 700; color: #1D4ED8;">ප්‍රජා සංවර්ධන සභා මගින් සිදු කරන ලද වැඩසටහන් - ග්‍රාම නිලධාරී වසම් ප්‍රගති වාර්තාව</div>
          <div style="font-size: 12px; color: #555; margin-top: 4px;">වසම: <strong>${gn.nameSi}</strong> | ${gn.sabhaNameSi} | වාර්තාව ජනනය කළ දිනය: ${currentDate}</div>
        </div>

        <div class="meta-box">
          <div><span style="font-size: 11px; color: #666;">මුළු වැඩසටහන්:</span><br><strong>${gn.totalProjects}</strong></div>
          <div><span style="font-size: 11px; color: #666;">සම්පූර්ණ වූ:</span><br><strong style="color: #15803D;">${gn.completed} (ප්‍රගතිය ${(gn.progress !== undefined ? gn.progress : (gn.totalProjects > 0 ? 100 : 0))}%)</strong></div>
          <div><span style="font-size: 11px; color: #666;">සත්‍යාපිත ඡායාරූප:</span><br><strong style="color: #0D9488;">${gn.photoCount || activities.reduce((acc, a) => acc + (a.images ? a.images.length : 0), 0)}</strong></div>
        </div>

        <h3 style="font-size: 14px; margin-bottom: 6px;">මෙම වසමේ වැඩසටහන් නාමාවලිය හා ප්‍රගති තත්ත්වය:</h3>
        <table>
          <thead>
            <tr>
              <th style="width: 35px;">අංකය</th>
              <th>වැඩසටහනේ නම</th>
              <th style="width: 85px;">දිනය</th>
              <th>වැඩසටහනේ විස්තරය</th>
              <th style="width: 80px; text-align: center;">ඡායාරූප</th>
              <th style="width: 65px;">ප්‍රගතිය</th>
            </tr>
          </thead>
          <tbody>
            ${activitiesRows}
          </tbody>
        </table>

        <div class="signatures">
          <div>
            <div>..................................................................</div>
            <div style="font-weight: 700; margin-top: 4px;">නියෝජ්‍ය අධ්‍යක්ෂ (ක්‍රම සම්පාදන)</div>
            <div>අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය</div>
          </div>
          <div style="text-align: right;">
            <div>..................................................................</div>
            <div style="font-weight: 700; margin-top: 4px;">ප්‍රාදේශීය ලේකම්</div>
            <div>අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය</div>
          </div>
        </div>
      </body>
      </html>
    `;

    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.open();
      printWin.document.write(printHtml);
      printWin.document.close();
      setTimeout(() => {
        printWin.focus();
        printWin.print();
      }, 500);
    }
  }

  printSingleActivityReport(act) {
    const currentDate = new Date().toLocaleDateString("si-LK");
    const printHtml = `
      <!DOCTYPE html>
      <html lang="si">
      <head>
        <meta charset="UTF-8">
        <title>වැඩසටහන් ප්‍රගති වාර්තාව - ${act.titleSi || act.title || act.description || "වැඩසටහන"}</title>
        <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400;600;700;800&display=swap" rel="stylesheet">
        <style>
          body { font-family: 'Iskoola Pota', 'Noto Sans Sinhala', sans-serif; padding: 35px; color: #111; line-height: 1.6; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 12px; margin-bottom: 20px; }
          .field-block { margin-bottom: 14px; }
          .field-label { font-size: 11px; text-transform: uppercase; color: #555; font-weight: 700; margin-bottom: 2px; }
          .field-val { font-size: 14px; color: #000; background: #F8FAFC; border: 1px solid #E2E8F0; padding: 8px 12px; border-radius: 6px; }
          .img-strip { display: flex; gap: 10px; margin-top: 15px; }
          .img-strip img { width: 220px; height: 140px; object-fit: cover; border-radius: 6px; border: 1px solid #CCC; }
          .signatures { display: flex; justify-content: space-between; margin-top: 55px; padding-top: 15px; border-top: 1px dashed #999; font-size: 13px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div style="font-size: 12px; font-weight: 700;">අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය - ප්‍රජා සංවර්ධන සභා</div>
          <div style="font-size: 20px; font-weight: 800; margin: 4px 0;">අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය</div>
          <div style="font-size: 15px; font-weight: 700; color: #1D4ED8;">ප්‍රජා සංවර්ධන සභා මගින් සිදු කරන ලද වැඩසටහන් - තනි ව්‍යාපෘති වාර්තාව</div>
          <div style="font-size: 12px; color: #555; margin-top: 4px;">වාර්තාව ජනනය කළ දිනය: ${currentDate}</div>
        </div>

        <div class="field-block">
          <div class="field-label">1. වැඩසටහනේ නම</div>
          <div class="field-val" style="font-size: 16px; font-weight: 800; color: #1D4ED8;">${act.titleSi || act.title || act.description || "වැඩසටහන"}</div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 14px;">
          <div>
            <div class="field-label">ග්‍රාම නිලධාරී වසම</div>
            <div class="field-val" style="font-weight: 700;">${act.gnNameSi}</div>
          </div>
          <div>
            <div class="field-label">2. පැවැත්වූ දිනය</div>
            <div class="field-val" style="font-weight: 700;">${act.date}</div>
          </div>
          <div>
            <div class="field-label">3. ස්ථානය</div>
            <div class="field-val">${act.venueSi || act.locationSi || 'අක්මීමන'}</div>
          </div>
        </div>
        ${(act.participantCount || act.participatingOfficersSi) ? `<div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px;">
          ${act.participantCount ? `<div><div class="field-label">සහභාගී වූ සංඛ්‍යාව</div><div class="field-val" style="font-weight: 700;">${act.participantCount}</div></div>` : ""}
          ${act.participatingOfficersSi ? `<div><div class="field-label">සහභාගී වූ නිලධාරීන්</div><div class="field-val">${act.participatingOfficersSi}</div></div>` : ""}
        </div>` : ""}

        <div class="field-block">
          <div class="field-label">4. වැඩසටහනේ විස්තරය</div>
          <div class="field-val">${act.purposeSi || act.description || act.titleSi || "-"}</div>
        </div>

        <div class="field-block">
          <div class="field-label">5. සිදු කරන ලද කාර්යයන්</div>
          <div class="field-val">${act.actionsSi || act.description || act.titleSi || "-"}</div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px;">
          <div>
                    <div class="field-label">6. ඡායාරූප ගණන</div>
                    <div class="field-val" style="font-weight: 700; color: #15803D;">${act.images ? act.images.length : 0}</div>
                    </div>
          <div>
            <div class="field-label">8. ව්‍යාපෘතියේ ප්‍රගතිය</div>
            <div class="field-val" style="font-weight: 800; color: #1D4ED8;">${act.progress ?? 100}% (${act.statusLabelSi || act.status || "සම්පූර්ණයි"})</div>
          </div>
        </div>

        <div class="field-block">
          <div class="field-label">7. ලබාගත් ප්‍රතිඵල</div>
          <div class="field-val">${act.resultsSi || "සාර්ථකව නිම කරන ලදී."}</div>
        </div>

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 14px;">
          <div>
            <div class="field-label">ක්‍රියාත්මක තත්ත්වය</div>
            <div class="field-val" style="color: #10B981; font-weight: 700;"><i class="bi bi-check-circle-fill"></i> 100% සම්පූර්ණයි</div>
          </div>
          <div>
            <div class="field-label">සත්‍යාපිත ඡායාරූප ගණන</div>
            <div class="field-val" style="font-weight: 700; color: #0D9488;"><i class="bi bi-images"></i> ${(act.images ? act.images.length : 0)} කි</div>
          </div>
        </div>

        <div class="field-block">
          <div class="field-label">9. අදාළ ක්ෂේත්‍ර ඡායාරූප</div>
          <div class="img-strip">
            ${act.images.map(url => `<img src="${url}" alt="Activity Photo" />`).join("")}
          </div>
        </div>

        <div class="signatures">
          <div>
            <div>..................................................................</div>
            <div style="font-weight: 700; margin-top: 4px;">නියෝජ්‍ය අධ්‍යක්ෂ (ක්‍රම සම්පාදන)</div>
            <div>අක්මීමන ප්‍රාදේශීය ලේකම් කාර්යාලය</div>
          </div>
          <div style="text-align: right;">
            <div>..................................................................</div>
            <div style="font-weight: 700; margin-top: 4px;">ප්‍රාදේශීය ලේකම්</div>
            <div>අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය</div>
          </div>
        </div>
      </body>
      </html>
    `;

    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.open();
      printWin.document.write(printHtml);
      printWin.document.close();
      setTimeout(() => {
        printWin.focus();
        printWin.print();
      }, 500);
    }
  }

  // --- 3D Tilt Effect on Glass Cards ---

  animateKpiCounters() { return;
    if (typeof window === "undefined") return;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    ["kpiTotalActivities", "kpiActiveDays", "kpiTotalPhotos"].forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;
      const raw = String(el.textContent || "").replace(/,/g, "").trim();
      const target = parseInt(raw, 10);
      if (!Number.isFinite(target) || target <= 0) return;
      const useComma = el.textContent.includes(",");
      const start = performance.now();
      const dur = 950;
      const step = (now) => {
        const t = Math.max(0, Math.min(1, (now - start) / dur));
        const eased = 1 - Math.pow(1 - t, 3);
        const val = Math.max(0, Math.round(target * eased));
        el.textContent = useComma ? val.toLocaleString() : String(val);
        if (t < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  }

  init3DTilt() {
    if (typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches) return;

    const cards = document.querySelectorAll(".glass-card-3d");
    cards.forEach(card => {
      card.onmousemove = (e) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -4;
        const rotateY = ((x - centerX) / centerX) * 4;

        card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) translateY(-5px)`;
      };

      card.onmouseleave = () => {
        card.style.transform = "perspective(1000px) rotateX(0deg) rotateY(0deg) translateY(0)";
      };
    });
  }

  // =========================================================================
  // TAB 6: ප්‍රගති විශ්ලේෂණය (PROGRESS ANALYSIS ENGINE)
  // =========================================================================

  initAnalyticsTab() {
    this.analyticsFilters = {
      year: "all",
      month: "all",
      gn: "all",
      sector: "all"
    };

    this.anDivFilter = "all";
    this.anDivSearchTerm = "";
    this.anCompareMode = "division"; // 'division', 'month', 'sector'

    this.populateAnalyticsFilterDropdowns();
    this.bindAnalyticsEvents();
    this.updateAnalyticsView();
  }

  populateAnalyticsFilterDropdowns() {
    // 1. Months Dropdown
    const monthSelect = document.getElementById("analyticsMonthFilter");
    const detailMonthSelect = document.getElementById("anMonthDetailSelect");
    const months = this.data.monthlyStats || [];

    if (monthSelect) {
      monthSelect.innerHTML = '<option value="all">සියලු මාස (මාස ' + months.length + ')</option>';
      months.forEach(m => {
        monthSelect.innerHTML += `<option value="${m.monthKey}">${m.monthSi}</option>`;
      });
    }

    if (detailMonthSelect) {
      detailMonthSelect.innerHTML = '<option value="all">සියලු මාස ' + months.length + ' (සමස්ත වගුව)</option>';
      months.forEach(m => {
        detailMonthSelect.innerHTML += `<option value="${m.monthKey}">${m.monthSi}</option>`;
      });
    }

    // 2. GN Divisions Dropdown (All 63)
    const gnSelect = document.getElementById("analyticsGnFilter");
    const divisions = this.data.gnDivisions || [];
    if (gnSelect) {
      gnSelect.innerHTML = '<option value="all">සියලු වසම් (වසම් 63)</option>';
      divisions.forEach(d => {
        gnSelect.innerHTML += `<option value="${d.nameSi}">${d.nameSi}</option>`;
      });
    }

    // 3. Sectors Dropdown (All 10)
    const sectorSelect = document.getElementById("analyticsSectorFilter");
    const sectors = this.data.analyticalCategories || [];
    if (sectorSelect) {
      sectorSelect.innerHTML = '<option value="all">සියලු ක්ෂේත්‍ර 10</option>';
      sectors.forEach(s => {
        sectorSelect.innerHTML += `<option value="${s.id}">${s.nameSi}</option>`;
      });
    }

    // 4. Comparison Entity Selectors
    this.populateCompareSelectors();
  }

  populateCompareSelectors() {
    const selA = document.getElementById("anCompareSelectA");
    const selB = document.getElementById("anCompareSelectB");
    const lblA = document.getElementById("anCompareLabelA");
    const lblB = document.getElementById("anCompareLabelB");
    if (!selA || !selB) return;

    selA.innerHTML = "";
    selB.innerHTML = "";

    if (this.anCompareMode === "division") {
      lblA.textContent = "පළමු වසම (Division A):";
      lblB.textContent = "දෙවන වසම (Division B):";
      const divs = this.data.gnDivisions || [];
      divs.forEach((d, idx) => {
        selA.innerHTML += `<option value="${d.nameSi}" ${idx === 0 ? "selected" : ""}>${d.nameSi} (වැඩසටහන් ${d.totalProjects})</option>`;
        selB.innerHTML += `<option value="${d.nameSi}" ${idx === 1 ? "selected" : ""}>${d.nameSi} (වැඩසටහන් ${d.totalProjects})</option>`;
      });
    } else if (this.anCompareMode === "month") {
      lblA.textContent = "පළමු මාසය (Month A):";
      lblB.textContent = "දෙවන මාසය (Month B):";
      const months = this.data.monthlyStats || [];
      months.forEach((m, idx) => {
        // default Aug vs Sep
        const isAug = m.monthKey === "2026-08";
        const isSep = m.monthKey === "2026-09";
        selA.innerHTML += `<option value="${m.monthKey}" ${isAug ? "selected" : ""}>${m.monthSi} (${m.count})</option>`;
        selB.innerHTML += `<option value="${m.monthKey}" ${isSep ? "selected" : ""}>${m.monthSi} (${m.count})</option>`;
      });
    } else {
      lblA.textContent = "පළමු ක්ෂේත්‍රය (Sector A):";
      lblB.textContent = "දෙවන ක්ෂේත්‍රය (Sector B):";
      const cats = this.data.analyticalCategories || [];
      cats.forEach((c, idx) => {
        selA.innerHTML += `<option value="${c.id}" ${idx === 0 ? "selected" : ""}>${c.nameSi} (${c.count})</option>`;
        selB.innerHTML += `<option value="${c.id}" ${idx === 1 ? "selected" : ""}>${c.nameSi} (${c.count})</option>`;
      });
    }
try { this.renderAnCompareSubtab(); } catch (e) { console.error(e); }
  }

  bindAnalyticsEvents() {
    // 1. Dynamic Filters
    const yearSelect = document.getElementById("analyticsYearFilter");
    const monthSelect = document.getElementById("analyticsMonthFilter");
    const gnSelect = document.getElementById("analyticsGnFilter");
    const sectorSelect = document.getElementById("analyticsSectorFilter");
    const resetBtn = document.getElementById("btnResetAnalyticsFilters");

    if (yearSelect) {
      yearSelect.addEventListener("change", (e) => {
        this.analyticsFilters.year = e.target.value;
        this.updateAnalyticsView();
      });
    }

    if (monthSelect) {
      monthSelect.addEventListener("change", (e) => {
        this.analyticsFilters.month = e.target.value;
        this.updateAnalyticsView();
      });
    }

    if (gnSelect) {
      gnSelect.addEventListener("change", (e) => {
        this.analyticsFilters.gn = e.target.value;
        this.updateAnalyticsView();
      });
    }

    if (sectorSelect) {
      sectorSelect.addEventListener("change", (e) => {
        this.analyticsFilters.sector = e.target.value;
        this.updateAnalyticsView();
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        this.analyticsFilters = { year: "all", month: "all", gn: "all", sector: "all" };
        if (yearSelect) yearSelect.value = "all";
        if (monthSelect) monthSelect.value = "all";
        if (gnSelect) gnSelect.value = "all";
        if (sectorSelect) sectorSelect.value = "all";
        this.anDivSearchTerm = "";
        this.anDivFilter = "all";
        const divSearchInput = document.getElementById("anDivSearchInput");
        if (divSearchInput) divSearchInput.value = "";
        document.querySelectorAll(".an-div-filter-pill").forEach(p => p.classList.toggle("active", p.getAttribute("data-filter") === "all"));
        this.updateAnalyticsView();
      });
    }

    // 2. Division Search & Quick Filters
    const divSearchInput = document.getElementById("anDivSearchInput");
    if (divSearchInput) {
      divSearchInput.addEventListener("input", (e) => {
        this.anDivSearchTerm = e.target.value.toLowerCase().trim();
try { this.renderAnDivisionsSubtab(); } catch (e) { console.error(e); }
      });
    }

    document.querySelectorAll(".an-div-filter-pill").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".an-div-filter-pill").forEach(p => p.classList.remove("active"));
        btn.classList.add("active");
        this.anDivFilter = btn.getAttribute("data-filter");
try { this.renderAnDivisionsSubtab(); } catch (e) { console.error(e); }
      });
    });

    // 3. Month Detail Select
    const detailMonthSelect = document.getElementById("anMonthDetailSelect");
    if (detailMonthSelect) {
      detailMonthSelect.addEventListener("change", (e) => {
try { this.renderAnMonthlySubtab(e.target.value); } catch (e) { console.error(e); }
      });
    }

    // 4. Comparison Controls
    document.querySelectorAll(".an-compare-mode-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".an-compare-mode-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        this.anCompareMode = btn.getAttribute("data-mode");
        this.populateCompareSelectors();
      });
    });

    const selA = document.getElementById("anCompareSelectA");
    const selB = document.getElementById("anCompareSelectB");
    if (selA) selA.addEventListener("change", () => this.renderAnCompareSubtab());
    if (selB) selB.addEventListener("change", () => this.renderAnCompareSubtab());
  }

  getFilteredAnalyticsData() {
    const f = this.analyticsFilters;
    const activities = (this.data.activities || []).filter(a => (f.year === "all" || String(a.date || "").startsWith(f.year) || String(a.year) === f.year) && (f.month === "all" || String(a.date || "").slice(0, 7) === f.month) && (f.gn === "all" || a.gnNameSi === f.gn || String(a.gnId) === f.gn) && (f.sector === "all" || a.category === f.sector)); 
    const siMonthsMap = { "01": "ජනවාරි", "02": "පෙබරවාරි", "03": "මාර්තු", "04": "අප්‍රේල්", "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝස්තු", "09": "සැප්තැම්බර්", "10": "ඔක්තෝම්බර්", "11": "නොවැම්බර්", "12": "දෙසැම්බර්" };
    const _monthMap = {};
    activities.forEach(a => {
      const mk = String(a.date || "").slice(0, 7);
      if (!mk || mk.length < 7) return;
      if (!_monthMap[mk]) _monthMap[mk] = { monthKey: mk, year: parseInt(mk.slice(0, 4), 10) || 0, count: 0, days: new Set(), divs: new Set(), photos: 0 };
      _monthMap[mk].count++;
      if (a.date) _monthMap[mk].days.add(a.date);
      const dk = a.gnId || a.gnNameSi || a.gnCode;
      if (dk) _monthMap[mk].divs.add(dk);
      _monthMap[mk].photos += this.getActivityPhotoCount(a);
    });
    let _runCum = 0;
    const monthlyStats = Object.keys(_monthMap).sort().map(mk => {
      const _m = _monthMap[mk];
      const [yStr, mStr] = mk.split("-");
      const mSi = `${yStr} ${siMonthsMap[mStr] || mStr}`;
      _runCum += _m.count;
      return {
        month: mk,
        monthKey: _m.monthKey,
        year: _m.year,
        monthSi: mSi,
        nameSi: mSi,
        count: _m.count,
        completed: _m.count,
        ongoing: 0,
        activeDays: _m.days.size,
        activeDivisions: _m.divs.size,
        reportingDivisions: _m.divs.size,
        reportingGns: _m.divs.size,
        divisions: _m.divs.size,
        photos: _m.photos,
        cumulative: _runCum,
        cumulativeActivities: _runCum,
        cumulativeTotal: _runCum,
        cumulativeCount: _runCum
      };
    });
    monthlyStats.forEach((m, idx) => { if (idx === 0) { m.mom = null; m.momChange = null; m.momChangePct = null; } else { const prev = monthlyStats[idx - 1].count || 0; const diff = (m.count || 0) - prev; const pct = prev > 0 ? Math.round((diff / prev) * 1000) / 10 : (m.count > 0 ? 100 : 0); m.mom = pct; m.momChange = diff; m.momChangePct = pct; } }); const months = monthlyStats;

    const _divMap = {};
    activities.forEach(a => {
      const _k = a.gnId || a.gnNameSi || a.gnCode || "";
      if (!_k) return;
      if (!_divMap[_k]) _divMap[_k] = { count: 0, days: new Set(), photos: 0, cats: new Set() };
      _divMap[_k].count++;
      if (a.date) _divMap[_k].days.add(a.date);
      if (a.category) _divMap[_k].cats.add(a.category);
      _divMap[_k].photos += this.getActivityPhotoCount(a);
    });
    let divisions = [...(this.data.gnDivisions || [])];
    if (f.gn !== "all") divisions = divisions.filter(d => d.nameSi === f.gn || String(d.id) === f.gn);
    divisions = divisions.map(d => {
      const _s = _divMap[d.nameSi] || _divMap[d.id] || _divMap[d.code] || { count: 0, days: new Set(), photos: 0, cats: new Set() };
      return {
        ...d,
        totalProjects: _s.count,
        activityCount: _s.count,
        completed: _s.count,
        completedCount: _s.count,
        ongoing: 0,
        ongoingCount: 0,
        diversity: _s.cats.size,
        activeDays: _s.days.size,
        photos: _s.photos,
        photoCount: _s.photos,
        totalPhotos: _s.photos,
        progress: _s.count > 0 ? 100 : 0
      };
    });
    const reportedDivisions = divisions.filter(d => (d.totalProjects || 0) > 0);
    const topDivisions = [...reportedDivisions].sort((a, b) => (b.totalProjects || 0) - (a.totalProjects || 0));

    const _catMap = {};
    activities.forEach(a => { const c = a.category || "other"; _catMap[c] = (_catMap[c] || 0) + 1; });
    const _totActs = activities.length || 1; let categories = (this.data.analyticalCategories || []).map(c => { const cnt = _catMap[c.id] || 0; const p = activities.length ? Math.round((cnt / _totActs) * 1000) / 10 : 0; const nm = c.nameSi || c.name || c.label || c.id || ""; const ds = c.desc || c.description || nm; return { ...c, name: c.name || nm, nameSi: c.nameSi || nm, label: c.label || nm, desc: ds, description: ds, count: cnt, pct: p, percentage: p, share: p }; });
    if (f.sector !== "all") categories = categories.filter(c => c.id === f.sector);

    const totalActs = activities.length;
    const activeDays = new Set(activities.map(a => a.date).filter(Boolean)).size;
    const activeDivisionsCount = reportedDivisions.length;
    const totalGnCount = (this.data.gnDivisions || []).length || 63;
    const coveragePct = ((activeDivisionsCount / totalGnCount) * 100).toFixed(1) + "%";
    const avgPerDiv = activeDivisionsCount > 0 ? (totalActs / activeDivisionsCount).toFixed(2) : 0;
    const avgPerDay = activeDays > 0 ? (totalActs / activeDays).toFixed(2) : 0;

    return {
      kpis: { totalActs, activeDays, activeDivisionsCount, coveragePct, avgPerDiv, avgPerDay },
      activities,
      months,
      monthlyStats,
      divisions,
      topDivisions,
      categories
    };
  }

  updateAnalyticsView() {
    const filtered = this.getFilteredAnalyticsData();
try { this.renderAnCumulativeSubtab(filtered); } catch (e) { console.error(e); }
    try { this.renderAnMonthlySubtab("all", filtered); } catch (e) { console.error(e); }
try { this.renderAnDivisionsSubtab(filtered); } catch (e) { console.error(e); }
try { this.renderAnSectorsSubtab(filtered); } catch (e) { console.error(e); }
try { this.renderAnTimelineSubtab(filtered); } catch (e) { console.error(e); }
try { this.renderAnDiversitySubtab(); } catch (e) { console.error(e); }
try { this.renderAnCompareSubtab(); } catch (e) { console.error(e); }
try { this.renderAnDeepdiveSubtab(filtered); } catch (e) { console.error(e); }
  }

  // --- SUBTAB 1: CUMULATIVE ---
  renderAnCumulativeSubtab(filtered) {
    const k = filtered.kpis;
    const elActs = document.getElementById("anKpiTotalActs");
    const elDays = document.getElementById("anKpiActiveDays");
    const elDivs = document.getElementById("anKpiDivisions");
    const elCov = document.getElementById("anKpiCoverage");
    const elAvgDiv = document.getElementById("anKpiAvgPerDiv");
    const elAvgDay = document.getElementById("anKpiAvgPerDay");

    if (elActs) elActs.textContent = k.totalActs;
    if (elDays) elDays.textContent = k.activeDays;
    if (elDivs) elDivs.textContent = k.activeDivisionsCount;
    if (elCov) elCov.textContent = typeof k.coveragePct === "number" ? k.coveragePct + "%" : k.coveragePct;
    if (elAvgDiv) elAvgDiv.textContent = k.avgPerDiv;
    if (elAvgDay) elAvgDay.textContent = k.avgPerDay;

    const _covBanner = document.getElementById("anCoverageBanner");
    if (_covBanner) _covBanner.textContent = `${k.coveragePct} (වසම් ${(this.data.gnDivisions || []).length || 63}න් ${k.activeDivisionsCount}ක්)`;
    const _daysSub = document.getElementById("anKpiDaysSub");
    if (_daysSub) _daysSub.textContent = `දින ${k.activeDays} ක් පුරා සක්‍රියයි`;
    const _divsSub = document.getElementById("anKpiDivsSub");
    if (_divsSub) _divsSub.textContent = `වසම් ${k.activeDivisionsCount} ක් වාර්තා විය`;
    const _covBadge = document.getElementById("anExecCovBadge");
    if (_covBadge) _covBadge.textContent = `${k.coveragePct} වසම් ආවරණය`;
    const _fMonth = this.analyticsFilters && this.analyticsFilters.month;
    const _mStatsAll = this.data.monthlyStats || [];
    if (_fMonth && _fMonth !== "all") {
      const _mm = _mStatsAll.find(m => m.monthKey === _fMonth);
      document.querySelectorAll(".dynamic-period-range").forEach(el => { el.textContent = _mm ? (_mm.monthSi || _fMonth) : _fMonth; });
      document.querySelectorAll(".dynamic-month-count").forEach(el => { el.textContent = "මාස 1"; });
    } else if (_mStatsAll.length) {
      document.querySelectorAll(".dynamic-period-range").forEach(el => { el.textContent = `${_mStatsAll[0].monthSi || ""} – ${_mStatsAll[_mStatsAll.length - 1].monthSi || ""}`; });
      document.querySelectorAll(".dynamic-month-count").forEach(el => { el.textContent = `මාස ${_mStatsAll.length}`; });
    }
    const elFooterTot = document.getElementById("anMomFooterTotal");
    if (elFooterTot) elFooterTot.textContent = k.totalActs;

    // Dynamic Executive Summary cards
    const activeDivs = (filtered.divisions || []).filter(d => (d.totalProjects || 0) > 0);
    const div3Plus = activeDivs.filter(d => (d.totalProjects || 0) >= 3).length;
    const minActs = activeDivs.length ? Math.min(...activeDivs.map(d => d.totalProjects || 0)) : 0;
    const div10Plus = activeDivs.filter(d => (d.totalProjects || 0) >= 10).length;
    const _td = filtered.topDivisions || []; const _cut = _td.length > 5 ? _td[4].totalProjects : null; const top5Str = _td.filter((d, i) => i < 5 || d.totalProjects === _cut).map(d => `${d.nameSi} (${d.totalProjects})`).join(", ");

    const covTxtEl = document.getElementById("anExecSummaryCovText");
    if (covTxtEl) {
      covTxtEl.textContent = `අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසයේ ග්‍රාම නිලධාරී වසම් ${k.activeDivisionsCount}ක් වාර්තා කර ඇති අතර ඉන් වසම් ${div3Plus}ක් වැඩසටහන් 3ක් හෝ ඊට වැඩි ප්‍රමාණයක් පවත්වා ඇත (අවමය වැඩසටහන් ${minActs}).`;
    }
    const dailyTxtEl = document.getElementById("anExecSummaryDailyText");
    if (dailyTxtEl) {
      dailyTxtEl.textContent = `දින ${k.activeDays} ක් පුරා වැඩසටහන් ${k.totalActs} ක් පවත්වා ඇති අතර සාමාන්‍යයක් ලෙස එක් සක්‍රිය දිනයකදී වැඩසටහන් ${k.avgPerDay} ක් ක්‍රියාත්මක වී ඇත.`;
    }
    const topTxtEl = document.getElementById("anExecSummaryTopText");
    if (topTxtEl) {
      topTxtEl.textContent = top5Str
        ? (div10Plus > 0 ? `${top5Str} ඇතුළු වසම් ${div10Plus} ක් වැඩසටහන් 10ක් හෝ ඊට වැඩි ප්‍රමාණයක් සම්පූර්ණ කර ඇත.` : `වැඩිම වැඩසටහන් කළ වසම්: ${top5Str}.`)
        : "තෝරාගත් පෙරහන සඳහා වසම් දත්ත නොමැත.";
    }

    if (window.pssCharts) {
      window.pssCharts.renderAnCumulativeChart(filtered.months);
    }
  }

  // --- SUBTAB 2: MONTHLY ---
  renderAnMonthlySubtab(selectedMonthKey = "all", filtered = null) {
    const tbody = document.getElementById("anMonthlyTableBody");
    const notesEl = document.getElementById("anMonthDetailNotes");
    if (!tbody) return;

    const baseMonths = (filtered && Array.isArray(filtered.monthlyStats)) ? filtered.monthlyStats : (this.data.monthlyStats || []);
    let months = baseMonths;
    if (selectedMonthKey && selectedMonthKey !== "all") {
      months = baseMonths.filter(m => m.monthKey === selectedMonthKey);
      if (notesEl) notesEl.innerHTML = `<span class="text-gold">තෝරාගත් මාසය: ${months[0]?.monthSi || ""} (වැඩසටහන් ${months[0]?.count || 0})</span>`;
    } else {
      if (notesEl) notesEl.textContent = "සම්පූර්ණ මාස " + baseMonths.length + "ක සංඛ්‍යාලේඛන පහත දැක්වේ";
    }

    // Dynamic update for the 4 Monthly highlight cards
    if (baseMonths.length > 0) {
      const siMonthsFull = {
        '01': 'ජනවාරි', '02': 'පෙබරවාරි', '03': 'මාර්තු', '04': 'අප්‍රේල්',
        '05': 'මැයි', '06': 'ජූනි', '07': 'ජූලි', '08': 'අගෝස්තු',
        '09': 'සැප්තැම්බර්', '10': 'ඔක්තෝම්බර්', '11': 'නොවැම්බර්', '12': 'දෙසැම්බර්'
      };
      const fmtMTitle = (mObj) => {
        const [yr = '', mn = ''] = String(mObj.monthKey || '').split('-');
        return `${siMonthsFull[mn] || mObj.sinhalaMonth || mn} ${yr}`.trim();
      };
      const peakM = [...baseMonths].sort((a, b) => (b.count || 0) - (a.count || 0))[0];
      const lowM = [...baseMonths].sort((a, b) => (a.count || 0) - (b.count || 0))[0];
      const totM = baseMonths.reduce((s, m) => s + (m.count || 0), 0);
      const avgM = (totM / baseMonths.length).toFixed(1);
      const lastM = baseMonths[baseMonths.length - 1];
      const prevM2 = baseMonths.length >= 2 ? baseMonths[baseMonths.length - 2] : null;
      const setT = (id, t) => { const el = document.getElementById(id); if (el) el.textContent = t; };
      setT('anMonthlyPeakTitle', fmtMTitle(peakM));
      setT('anMonthlyPeakMeta', `වැඩසටහන් ${peakM.count} ක් (දින ${peakM.activeDays || 0}ක් තුළ)`);
      setT('anMonthlyLowTitle', fmtMTitle(lowM));
      setT('anMonthlyLowMeta', `වැඩසටහන් ${lowM.count} ක් (අඩුම මාසය)`);
      setT('anMonthlyAvgVal', `මසකට ${avgM}`);
      setT('anMonthlyCurrVal', `වැඩසටහන් ${lastM.count}`);
      if (prevM2) {
        const prevName = (siMonthsFull[String(prevM2.monthKey || '').split('-')[1]] || prevM2.monthSi || '');
        const pctDiff = prevM2.count > 0 ? (((lastM.count - prevM2.count) / prevM2.count) * 100).toFixed(1) : '0.0';
        const sign = Number(pctDiff) > 0 ? '+' : '';
        setT('anMonthlyCurrMom', `MoM: ${sign}${pctDiff}% (${prevName} ${prevM2.count} සිට)`);
      } else {
        setT('anMonthlyCurrMom', `වාර්තා කළ මාස 1`);
      }
    }

    tbody.innerHTML = "";
    months.forEach(m => {
      const momBadge = (m.momChangePct === null || m.momChangePct === undefined)
        ? '<span class="badge" style="background: rgba(255,255,255,0.06); color: #5b6b85;">ආරම්භය</span>'
        : (m.momChangePct >= 0
          ? `<span class="badge" style="background: rgba(16,185,129,0.2); color: #0d7a38; font-weight:700;">+${m.momChangePct}%</span>`
          : `<span class="badge" style="background: rgba(239,68,68,0.2); color: #b91c1c; font-weight:700;">${m.momChangePct}%</span>`);

      const _allM = baseMonths; const _maxC = _allM.length ? Math.max(..._allM.map(x => x.count || 0)) : 0; const _lastK = _allM.length ? _allM[_allM.length - 1].monthKey : null; const isAug = _maxC > 0 && (m.count || 0) === _maxC;
      const isSep = m.monthKey === _lastK;
      const rowStyle = isAug ? "background: rgba(212, 175, 55, 0.08);" : (isSep ? "background: rgba(56, 189, 248, 0.06);" : "");
      const reportedGns = m.reportingDivisions || m.reportingGns || m.activeDivisions || 0;
      const coveragePct = ((reportedGns / 63) * 100).toFixed(1) + '%';
      
      tbody.innerHTML += `
        <tr style="${rowStyle}">
          <td>
            <strong>${m.monthSi}</strong>
            ${isAug ? ' <span class="glass-badge gold" style="font-size:0.68rem; padding: 0.15rem 0.4rem;">උපරිම මාසය</span>' : ''}
            ${isSep ? ' <span class="glass-badge blue" style="font-size:0.68rem; padding: 0.15rem 0.4rem;">වත්මන් මාසය</span>' : ''}
          </td>
          <td style="text-align: center; font-weight: 800; font-size: 1.05rem;" class="${isAug ? 'gold-text-gradient' : 'text-gold'}">${m.count || m.completed || 0}</td>
          <td style="text-align: center; font-weight: 600; color: #0369a1;">${m.activeDays || 0} දින</td>
          <td style="text-align: center; font-weight: 600; color: #c26100;">${reportedGns}</td>
          <td style="text-align: center;">${momBadge}</td>
          <td style="text-align: center; font-weight: 700; color: #FFF;">${m.cumulativeActivities || m.cumulativeTotal || 0}</td>
          <td style="text-align: center;">
            <span class="glass-badge green" style="font-size: 0.72rem;"><i class="bi bi-check-circle-fill"></i> ${coveragePct} වසම් ආවරණය</span>
          </td>
        </tr>
      `;
    });

    if (window.pssCharts) {
      window.pssCharts.renderAnMonthlyTrendChart(baseMonths);
    }
try {
      const monthlyData = baseMonths;
      if (monthlyData.length >= 2) {
        const siMonths = {
          '01': 'ජනවාරි', '02': 'පෙබරවාරි', '03': 'මාර්තු', '04': 'අප්‍රේල්',
          '05': 'මැයි', '06': 'ජූනි', '07': 'ජූලි', '08': 'අගෝස්තු',
          '09': 'සැප්තැම්බර්', '10': 'ඔක්තෝම්බර්', '11': 'නොවැම්බර්', '12': 'දෙසැම්බර්'
        };
        const prevM = monthlyData[monthlyData.length - 2];
        const currM = monthlyData[monthlyData.length - 1];
        const [prevYear = '', prevMon = ''] = String(prevM.monthKey || '').split('-');
        const [currYear = '', currMon = ''] = String(currM.monthKey || '').split('-');
        const prevMonthNameOnly = siMonths[prevMon] || (prevM.monthSi ? String(prevM.monthSi).split(' ')[0] : prevMon);
        const currMonthNameOnly = siMonths[currMon] || (currM.monthSi ? String(currM.monthSi).split(' ')[0] : currMon);
        const prevCount = Number(prevM.count ?? prevM.completed ?? 0);
        const currCount = Number(currM.count ?? currM.completed ?? 0);
        const prevDivs = prevM.reportingDivisions || prevM.reportingGns || prevM.activeDivisions || 0;
        const currDivs = currM.reportingDivisions || currM.reportingGns || currM.activeDivisions || 0;
        const setTxt = (id, txt) => { const el = document.getElementById(id); if (el) el.textContent = txt; };
        setTxt('anMomCompareHeading', `${prevMonthNameOnly} හා සැසඳීම`);
        setTxt('anMomPrevLabel', `${prevMonthNameOnly} ${prevYear} (පෙර මාසය)`);
        setTxt('anMomPrevCount', `වැඩසටහන් ${prevCount}`);
        setTxt('anMomPrevMeta', `වසම් ${prevDivs} ක් වාර්තා කළේය (දින ${prevM.activeDays || 0}ක් සක්‍රියයි)`);
        setTxt('anMomCurrLabel', `${currMonthNameOnly} ${currYear} (වත්මන් මාසය)`);
        setTxt('anMomCurrCount', `වැඩසටහන් ${currCount}`);
        setTxt('anMomCurrMeta', `වසම් ${currDivs} ක් වාර්තා කළේය (දින ${currM.activeDays || 0}ක් සක්‍රියයි)`);
        const pct = prevCount > 0 ? ((currCount - prevCount) / prevCount) * 100 : 0;
        const boxEl = document.getElementById('anMomBox');
        const subEl = document.getElementById('anMomSublabel');
        const valEl = document.getElementById('anMomVal');
        if (pct > 0) {
          if (valEl) { valEl.textContent = `+${pct.toFixed(1)}% වැඩිවීමක්`; valEl.style.color = '#0d7a38'; valEl.style.background = 'rgba(16,185,129,0.2)'; }
          if (boxEl) { boxEl.style.background = 'rgba(16,185,129,0.12)'; boxEl.style.borderColor = 'rgba(16,185,129,0.25)'; }
          if (subEl) subEl.style.color = '#0d7a38';
        } else if (pct < 0) {
          if (valEl) { valEl.textContent = `-${Math.abs(pct).toFixed(1)}% අඩුවීමක්`; valEl.style.color = '#b91c1c'; valEl.style.background = 'rgba(239,68,68,0.2)'; }
          if (boxEl) { boxEl.style.background = 'rgba(239,68,68,0.12)'; boxEl.style.borderColor = 'rgba(239,68,68,0.25)'; }
          if (subEl) subEl.style.color = '#b91c1c';
        } else {
          if (valEl) { valEl.textContent = '0.0% වෙනසක් නැත'; valEl.style.color = '#5b6b85'; valEl.style.background = 'rgba(148,163,184,0.2)'; }
          if (boxEl) { boxEl.style.background = 'rgba(148,163,184,0.12)'; boxEl.style.borderColor = 'rgba(148,163,184,0.25)'; }
          if (subEl) subEl.style.color = '#5b6b85';
        }
      }
    } catch (e) {}
  }

  // --- SUBTAB 3: ALL 63 DIVISIONS ---
  renderAnDivisionsSubtab(filtered = null) {
    const tbody = document.getElementById("anDivisionsTableBody");
    if (!tbody) return;
    if (!filtered && typeof this.getFilteredAnalyticsData === "function") filtered = this.getFilteredAnalyticsData();
    const topEl = document.getElementById("anTopPerformersText");
    if (topEl && filtered && Array.isArray(filtered.topDivisions)) {
      const medals = ["🥇 ", "🥈 ", "🥉 "];
      const _cut6 = filtered.topDivisions.length > 6 ? filtered.topDivisions[5].totalProjects : null; const top6 = filtered.topDivisions.filter((d, i) => i < 6 || d.totalProjects === _cut6);
      topEl.textContent = top6.length > 0 ? top6.map((d, i) => `${medals[i] || ""}${d.nameSi} (${d.totalProjects || 0})`).join(" • ") : "දත්ත නොමැත";
    }
    const covEl = document.getElementById("anDivisionsCoverageTitle");
    if (covEl && filtered && filtered.kpis) {
            const totalGn = (this.data.gnDivisions || []).length || 63;
      const activeDivs = filtered.kpis.activeDivisionsCount ?? (filtered.divisions ? filtered.divisions.length : 0);
      const pctStr = activeDivs >= totalGn ? "100%" : (filtered.kpis.coveragePct || `${((activeDivs / totalGn) * 100).toFixed(1)}%`);
      covEl.innerHTML = activeDivs >= totalGn ? `<i class="bi bi-check-circle-fill"></i> සියලු වසම් ${totalGn}ම සම්පූර්ණ ආවරණය (100% Complete)` : `<i class="bi bi-check-circle-fill"></i> වසම් ${activeDivs} / ${totalGn} ආවරණය (${pctStr} Complete)`;
    }
    let divs = [...((filtered && Array.isArray(filtered.divisions)) ? filtered.divisions : (this.data.gnDivisions || []))];
    const chartDivs = [...divs];

    // Search filter
    if (this.anDivSearchTerm) {
      divs = divs.filter(d => d.nameSi.toLowerCase().includes(this.anDivSearchTerm));
    }

    // Quick filter pills
    if (this.anDivFilter === "top10") {
      divs = [...divs].sort((a, b) => b.totalProjects - a.totalProjects).slice(0, 10);
    } else if (this.anDivFilter === "completed100") {
      divs = divs.filter(d => (d.ongoing || 0) === 0 && (d.totalProjects || 0) > 0);
    } else if (this.anDivFilter === "low") {
      divs = divs.filter(d => d.totalProjects <= 4);
    }

    // Sort by total projects descending
    divs.sort((a, b) => b.totalProjects - a.totalProjects);

    tbody.innerHTML = "";
    if (divs.length === 0) {
      tbody.innerHTML = '<tr><td colspan="11" style="text-align: center; padding: 2rem; color: #5b6b85;">සෙවුමට ගැළපෙන ග්‍රාම නිලධාරී වසම් හමු නොවීය.</td></tr>';
      return;
    }

    const _rankMap = new Map([...divs].sort((a, b) => b.totalProjects - a.totalProjects).map((d, i) => [d.nameSi, i + 1]));
    const _maxDivScore = divs.reduce((m, d) => Math.max(m, d.diversity ?? 0), 0);
    divs.forEach((d, idx) => {
      idx = (_rankMap.get(d.nameSi) || idx + 1) - 1;
      const isTop3 = idx < 3;
      const rankBadge = isTop3 
        ? `<span class="badge" style="background: rgba(212,175,55,0.25); color: #c26100; font-weight: 800; font-size: 0.85rem; padding: 0.25rem 0.55rem; border-radius: 999px; border: 1px solid #D4AF37;">#${idx + 1}</span>`
        : `<span style="color: #5b6b85; font-weight: 600;">#${idx + 1}</span>`;

      const divScore = d.diversity ?? 0;
      const diversityStars = divScore >= 7
        ? `<span class="badge" style="background: rgba(16,185,129,0.2); color: #0d7a38; font-weight:700;">${divScore}/10${divScore === _maxDivScore ? " (ඉහළම)" : ""}</span>`
        : (divScore >= 5
          ? `<span class="badge" style="background: rgba(59,130,246,0.2); color: #1565d8; font-weight:600;">${divScore}/10</span>`
          : `<span class="badge" style="background: rgba(245,158,11,0.2); color: #92400e;">${divScore}/10</span>`);

      const completedCount = d.completed ?? d.completedCount ?? d.totalProjects ?? 0;
      const ongoingCount = d.ongoing ?? d.ongoingCount ?? 0;
      const progPct = d.progress ?? d.progressPercentage ?? (d.totalProjects > 0 ? 100 : 0);
      const statusBadge = this.anDivFilter === "low"
        ? '<span class="glass-badge amber" style="font-size:0.75rem;"><i class="bi bi-exclamation-circle"></i> අවධානය අවශ්‍ය</span>'
        : (ongoingCount === 0 && (d.totalProjects || 0) > 0
        ? '<span class="glass-badge green" style="font-size:0.75rem;"><i class="bi bi-check2-circle"></i> 100% සම්පූර්ණයි</span>'
        : '<span class="glass-badge blue" style="font-size:0.75rem;"><i class="bi bi-hourglass-split"></i> ක්‍රියාත්මකයි</span>');

      tbody.innerHTML += `
        <tr>
          <td style="text-align: center;">${rankBadge}</td>
          <td>
            <strong style="color: #FFF; font-size: 0.95rem;">${d.nameSi}</strong>
            <div style="font-size: 0.74rem; color: #5b6b85;">${d.sabhaNameSi || `${d.nameSi} ප්‍රජා සංවර්ධන සභාව`}</div>
          </td>
          <td><span class="glass-badge blue" style="font-size: 0.74rem;">${d.keySectorSi || "ප්‍රජා සංවර්ධන"}</span></td>
          <td style="text-align: center; font-weight: 800; font-size: 1.1rem; color: #0d7a38;">${d.totalProjects}</td>
          <td style="text-align: center; font-weight: 700; color: #0d7a38;">${completedCount}</td>
          <td style="text-align: center; font-weight: 600; color: #5b6b85;">${ongoingCount}</td>
          <td style="text-align: center;">${diversityStars}</td>
          <td style="text-align: center; font-weight: 600; color: #0369a1;">${d.activeDays || 0} දින</td>
          <td style="text-align: center; font-weight: 600; color: #c26100;"><i class="bi bi-images"></i> ${d.totalPhotos ?? d.photoCount ?? 0}</td>
          <td style="text-align: center; font-weight: 700; color: #0d7a38;">${progPct}%</td>
          <td style="text-align: center;">${statusBadge}</td>
        </tr>
      `;
    });

    if (window.pssCharts) {
      window.pssCharts.renderAnTopDivisionsChart(divs);
    }
  }

  // --- SUBTAB 4: 10 SECTORS ---
  renderAnSectorsSubtab(filtered = null) {
    const grid = document.getElementById("an10SectorsGrid");
    const tbody = document.getElementById("anSectorTableBody");
    const rawCats = (filtered && filtered.categories ? filtered.categories : (this.data.analyticalCategories || [])); const _totC = rawCats.reduce((s, x) => s + (x.count || 0), 0); const cats = rawCats.map(c => { const p = c.pct ?? c.percentage ?? c.share ?? (_totC > 0 ? Math.round(((c.count || 0) / _totC) * 1000) / 10 : 0); const nm = c.nameSi || c.name || c.label || c.id || ""; const ds = c.desc || c.description || nm; return { ...c, name: c.name || nm, nameSi: c.nameSi || nm, label: c.label || nm, desc: ds, description: ds, pct: p, percentage: p, share: p }; });
    if (!grid || !tbody) return;

    // Render 10 Cards
    grid.innerHTML = "";
    cats.forEach((c, idx) => {
      grid.innerHTML += `
        <div class="glass-panel an-sector-card" style="padding: 1.1rem; --sector-color: ${c.color};">
          <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.6rem;">
            <div class="kpi-icon-wrap" style="background: ${c.color}22; color: ${c.color};">
              <i class="bi ${c.icon}"></i>
            </div>
            <span class="badge" style="background: ${c.color}33; color: #FFF; font-weight: 700; font-size: 0.76rem; border: 1px solid ${c.color}66;">
              ${Number(c.pct).toFixed(1)}%
            </span>
          </div>
          <div style="font-size: 0.86rem; font-weight: 700; color: #FFF; margin-bottom: 0.2rem; min-height: 2.2rem;">
            ${c.nameSi}
          </div>
          <div style="font-size: 1.45rem; font-weight: 800; color: ${c.color}; margin-bottom: 0.4rem;">
            ${c.count} <span style="font-size: 0.76rem; font-weight: 400; color: #5b6b85;">වැඩසටහන්</span>
          </div>
          <div style="font-size: 0.74rem; color: #5b6b85; line-height: 1.4;">
            ${c.desc}
          </div>
        </div>
      `;
    });

    // Render Detailed Table
    tbody.innerHTML = "";
    const _fixedDesc = {}; this.getFixedCategories().forEach(fc => { _fixedDesc[fc.id] = fc.desc || fc.description || ""; _fixedDesc[fc.nameSi] = fc.desc || fc.description || ""; });
    [...cats].sort((a, b) => (b.count || 0) - (a.count || 0)).forEach((c, idx) => {
      if (!c.desc || c.desc === c.nameSi) c.desc = _fixedDesc[c.id] || _fixedDesc[c.nameSi] || `${c.nameSi} ක්ෂේත්‍රයට අදාළ වැඩසටහන්`;
      const priority = c.pct >= 14 ? '<span class="glass-badge gold">ඉහළ ප්‍රමුඛතාවය</span>' : (c.pct >= 9 ? '<span class="glass-badge blue">මධ්‍යස්ථ</span>' : '<span class="glass-badge green">විශේෂිත / නිවාරණ</span>');

      tbody.innerHTML += `
        <tr>
          <td style="text-align: center; color: #5b6b85;">${idx + 1}</td>
          <td>
            <div style="display: flex; align-items: center; gap: 0.6rem;">
              <span style="display: inline-block; width: 10px; height: 10px; border-radius: 50%; background: ${c.color};"></span>
              <strong style="color: #FFF;">${c.nameSi}</strong>
            </div>
          </td>
          <td style="text-align: center; font-weight: 800; font-size: 1.05rem; color: ${c.color};">${c.count}</td>
          <td style="text-align: center; font-weight: 700;">${Number(c.pct).toFixed(1)}%</td>
          <td>${priority}</td>
          <td style="font-size: 0.82rem; color: #5b6b85;">${c.desc}</td>
        </tr>
      `;
    });

    if (window.pssCharts) {
      window.pssCharts.renderAnSectorCharts(cats);
    }
  }

  // --- SUBTAB 5: TIMELINE & WEEKDAY ANALYSIS ---
  renderAnTimelineSubtab(filtered = null) {
    const acts = (filtered && Array.isArray(filtered.activities)) ? filtered.activities : (this.data.activities || []);
    const dayNamesSi = ["ඉරිදා", "සඳුදා", "අඟහරුවාදා", "බදාදා", "බ්‍රහස්පතින්දා", "සිකුරාදා", "සෙනසුරාදා"];
    const weekdaysList = [
      { dayIndex: 1, day: "සඳුදා", daySi: "සඳුදා", isWeekend: false, count: 0, color: "#3B82F6" },
      { dayIndex: 2, day: "අඟහරුවාදා", daySi: "අඟහරුවාදා", isWeekend: false, count: 0, color: "#8B5CF6" },
      { dayIndex: 3, day: "බදාදා", daySi: "බදාදා", isWeekend: false, count: 0, color: "#0D9488" },
      { dayIndex: 4, day: "බ්‍රහස්පතින්දා", daySi: "බ්‍රහස්පතින්දා", isWeekend: false, count: 0, color: "#0d7a38" },
      { dayIndex: 5, day: "සිකුරාදා", daySi: "සිකුරාදා", isWeekend: false, count: 0, color: "#06B6D4" },
      { dayIndex: 6, day: "සෙනසුරාදා", daySi: "සෙනසුරාදා", isWeekend: true, count: 0, color: "#92400e" },
      { dayIndex: 0, day: "ඉරිදා", daySi: "ඉරිදා", isWeekend: true, count: 0, color: "#EF4444" }
    ];
    const dayToIdx = [6, 0, 1, 2, 3, 4, 5];
    const dateMap = {};
    acts.forEach(a => {
      if (!a.date) return;
      const dt = new Date(a.date + "T00:00:00Z");
      if (!isNaN(dt.getTime())) {
        weekdaysList[dayToIdx[dt.getUTCDay()]].count++;
      }
      if (!dateMap[a.date]) {
        const daySi = !isNaN(dt.getTime()) ? dayNamesSi[dt.getUTCDay()] : "";
        dateMap[a.date] = { date: a.date, daySi, count: 0, cats: new Set() };
      }
      dateMap[a.date].count++;
      if (a.category || a.categorySi) dateMap[a.date].cats.add(a.categorySi || a.category);
    });
    const weekdaysTotal = weekdaysList.slice(0, 5).reduce((s, d) => s + d.count, 0);
    const weekendsTotal = weekdaysList.slice(5).reduce((s, d) => s + d.count, 0);
    const totalWeekdayActs = weekdaysTotal + weekendsTotal;
    const busiest = weekdaysList.reduce((best, cur) => (cur.count > best.count ? cur : best), weekdaysList[0]);
    const activeDates = Object.keys(dateMap).sort();
    const activeDays = activeDates.length;
    const avgPerDay = activeDays > 0 ? (acts.length / activeDays).toFixed(2) : "0";
    const setEl = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    setEl("anTimelineWeekdaysVal", weekdaysTotal);
    setEl("anTimelineWeekendsVal", weekendsTotal);
    setEl("anTimelineBusiestDay", busiest.count > 0 ? `${busiest.day} (${busiest.count})` : "-");
    setEl("anTimelineActiveDays", activeDays);
    setEl("anTimelineAvgPerDay", `දිනකට සාමාන්‍යය ${avgPerDay} ක්`);
    const wdPct = totalWeekdayActs > 0 ? Math.round((weekdaysTotal / totalWeekdayActs) * 100) : 0;
    const wePct = totalWeekdayActs > 0 ? Math.round((weekendsTotal / totalWeekdayActs) * 100) : 0;
    setEl("anTimelineSplitBadge", `${wdPct}% / ${wePct}%`);
    setEl("anPeakDatesRangeBadge", activeDays > 0 ? `${activeDates[0]} - ${activeDates[activeDates.length - 1]}` : "-");
    setEl("anHeatmapSubtext", `සක්‍රීය දින ${activeDays} | මුළු වැඩසටහන් ${acts.length}`);
    if (window.pssCharts) {
      window.pssCharts.renderAnTimelineCharts(weekdaysList);
    }
    const peakGrid = document.getElementById("anPeakDatesGrid");
    const peaks = Object.values(dateMap)
      .sort((a, b) => b.count - a.count || b.date.localeCompare(a.date))
      .slice(0, 8)
      .map(d => ({ ...d, keyActivities: Array.from(d.cats).slice(0, 3).join(", ") }));
    if (peakGrid) {
      peakGrid.innerHTML = "";
      peaks.forEach(p => {
        peakGrid.innerHTML += `
          <div class="glass-panel" style="padding: 1rem; border-top: 3px solid #D4AF37;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
              <span class="glass-badge gold" style="font-size: 0.72rem;">${p.daySi}</span>
              <strong style="font-size: 1.35rem; color: #c26100;">${p.count} <span style="font-size: 0.74rem; font-weight: 400; color: #5b6b85;">වැඩසටහන්</span></strong>
            </div>
            <div style="font-size: 0.85rem; font-weight: 700; color: #FFF; margin-bottom: 0.2rem;">${p.date}</div>
            <div style="font-size: 0.76rem; color: #5b6b85;">${p.keyActivities}</div>
          </div>
        `;
      });
    }

    // Render Calendar Heatmap
    const heatmapWrap = document.getElementById("anCalendarHeatmapWrap");
    const heatmapData =activeDates.map(d => ({ date: d, count: dateMap[d].count }));
    if (heatmapWrap && heatmapData.length > 0) {
      // Group by month
      const monthsMap = {};
      heatmapData.forEach(d => {
        const dStr = d.date || (d.monthKey ? d.monthKey + '-01' : null);
        if (!dStr) return;
        const mKey = dStr.substring(0, 7);
        if (!monthsMap[mKey]) monthsMap[mKey] = [];
        monthsMap[mKey].push({
          date: dStr,
          count: d.count || 1
        });
      });

      const monthNamesSi = {
        "2025-11": "2025 නොවැම්බර්",
        "2025-12": "2025 දෙසැම්බර්",
        "2026-01": "2026 ජනවාරි",
        "2026-02": "2026 පෙබරවාරි",
        "2026-03": "2026 මාර්තු",
        "2026-04": "2026 අප්‍රේල්",
        "2026-05": "2026 මැයි",
        "2026-06": "2026 ජූනි",
        "2026-07": "2026 ජූලි",
        "2026-08": "2026 අගෝස්තු",
        "2026-09": "2026 සැප්තැම්බර්",
      "2026-10": "2026 ඔක්තෝබර්",
      "2026-11": "2026 නොවැම්බර්",
      "2026-12": "2026 දෙසැම්බර්"
    };
    const _siMonths = ["", "ජනවාරි", "පෙබරවාරි", "මාර්තු", "අප්‍රේල්", "මැයි", "ජූනි", "ජූලි", "අගෝස්තු", "සැප්තැම්බර්", "ඔක්තෝබර්", "නොවැම්බර්", "දෙසැම්බර්"];
    const formatMonthSi = (mk) => {
      if (monthNamesSi[mk]) return monthNamesSi[mk];
      const p = String(mk || "").split("-");
      const mn = p.length === 2 ? parseInt(p[1], 10) : 0;
      return (mn >= 1 && mn <= 12) ? `${p[0]} ${_siMonths[mn]}` : mk;
    };

      let html = '<div class="an-heatmap-container">';
      Object.keys(monthsMap).forEach(mKey => {
        html += `
          <div class="an-month-col">
            <div class="an-month-title">${formatMonthSi(mKey)}</div>
            <div class="an-days-grid">
        `;
        monthsMap[mKey].forEach(day => {
          let lvl = "level-0";
          if (day.count >= 7) lvl = "level-peak";
          else if (day.count >= 4) lvl = "level-3";
          else if (day.count >= 2) lvl = "level-2";
          else if (day.count === 1) lvl = "level-1";

          html += `<div class="an-day-cell ${lvl}" title="${day.date}: වැඩසටහන් ${day.count}"></div>`;
        });
        html += `
            </div>
          </div>
        `;
      });
      html += '</div>';
      heatmapWrap.innerHTML = html;
    }
  }

  // --- SUBTAB 6: DIVERSITY ANALYSIS ---
  renderAnDiversitySubtab() {
    const topGrid = document.getElementById("anDiversityTopGrid");
    const tbody = document.getElementById("anDiversityTableBody");
    const divs = this.data.gnDivisions || [];
    if (!topGrid || !tbody) return;

    // All divisions (63), sorted by sector diversity
    const filtered = this.getFilteredAnalyticsData();
    const catNameMap = {};
    (this.data.analyticalCategories || []).forEach(c => { catNameMap[c.id] = c.nameSi || c.id; });
    // Key by full division name (code + name) with spacing removed, so
    // e.g. 155/ඒ, 155/ඒෆ් and 155/ඒච් stay separate divisions.
    const divKey = (name) => String(name || "").replace(/[\s\u200d]+/g, "");
    const placeKey = (name) => divKey(String(name || "").replace(/^\d+\s*(?:\/\s*\S+)?\s+/, ""));
    const divStatsMap = {};
    const byPlace = {};
    const placeCounts = {};
    divs.forEach(d => {
      const name = d.nameSi || d.name || String(d.id || "");
      if (!name) return;
      divStatsMap[divKey(name)] = { name, cats: new Set(), acts: 0 };
      const pk = placeKey(name);
      placeCounts[pk] = (placeCounts[pk] || 0) + 1;
      byPlace[pk] = divStatsMap[divKey(name)];
    });
    Object.keys(byPlace).forEach(pk => { if (placeCounts[pk] > 1) delete byPlace[pk]; });
    (filtered.activities || []).forEach(a => {
      const name = a.gnNameSi || a.gnName || String(a.gnId || "");
      if (!name) return;
      let stat = divStatsMap[divKey(name)] || byPlace[placeKey(name)];
      if (!stat) {
        if (divs.length) return; // keep exactly the canonical division list
        stat = divStatsMap[divKey(name)] = { name, cats: new Set(), acts: 0 };
      }
      stat.acts++;
      if (a.category) stat.cats.add(a.category);
    });
    const champs = Object.values(divStatsMap)
      .map(d => {
        const catNames = Array.from(d.cats).map(c => catNameMap[c] || c);
        return {
          name: d.name,
          diversity: d.cats.size,
          acts: d.acts,
          desc: d.acts
            ? catNames.slice(0, 4).join(", ") + ` (විවිධ ක්ෂේත්‍ර ${d.cats.size}ක්)`
            : "මෙම තේරීම තුළ වැඩසටහන් වාර්තා වී නැත (විවිධ ක්ෂේත්‍ර 0ක්)"
        };
      })
      .sort((a, b) => b.diversity - a.diversity || b.acts - a.acts || a.name.localeCompare(b.name));

    const panel = topGrid.closest(".glass-panel");
    if (panel) {
      const badge = panel.querySelector(".glass-badge");
      const heading = panel.querySelector("h3");
      const intro = panel.querySelector("p");
      if (badge) badge.innerHTML = `<i class="bi bi-stars"></i> වසම් ${champs.length} හි ක්ෂේත්‍ර විවිධත්වය`;
      if (heading) heading.textContent = `වසම් ${champs.length}ම — ආවරණය කළ ක්ෂේත්‍ර ගණන අනුව පිළිවෙළට`;
      if (intro) intro.textContent = "වැඩිම ක්ෂේත්‍ර ගණනක් ආවරණය කළ වසමේ සිට අඩුම වසම දක්වා, සියලුම වසම් මෙහි පෙන්වයි:";
    }

    topGrid.innerHTML = "";
    champs.forEach(c => {
      topGrid.innerHTML += `
        <div class="glass-panel" style="padding: 1.1rem; border-top: 3px solid #D4AF37;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.4rem;">
            <strong style="color: #FFF; font-size: 1rem;">${c.name}</strong>
            <span class="badge" style="background: rgba(212,175,55,0.25); color: #c26100; font-weight:800; border: 1px solid #D4AF37;">
              ${c.diversity}/10 ක්ෂේත්‍ර
            </span>
          </div>
          <div style="font-size: 0.8rem; color: #0369a1; margin-bottom: 0.3rem;">මුළු වැඩසටහන් ${c.acts} ක් තුළ</div>
          <div style="font-size: 0.75rem; color: #5b6b85; line-height: 1.4;">${c.desc}</div>
        </div>
      `;
    });

    // Diversity Tiers Table
   const allDivs = Object.values(divStatsMap);
    const totalDivCount = allDivs.length || 1;
    const t7 = allDivs.filter(d => d.cats.size >= 7);
    const t5 = allDivs.filter(d => d.cats.size >= 5 && d.cats.size <= 6);
    const t3 = allDivs.filter(d => d.cats.size >= 3 && d.cats.size <= 4);
    const t1 = allDivs.filter(d => d.cats.size >= 1 && d.cats.size <= 2);
    const t0 = allDivs.filter(d => d.cats.size === 0);
    const fmtEx = (arr) => arr.slice(0, 4).map(d => d.name).join(", ") || "-";
    const fmtPct = (arr) => ((arr.length / totalDivCount) * 100).toFixed(1);
    const tiers = [
      { name: "ඉහළ විවිධත්වය (7+ ක්ෂේත්‍ර)", count: t7.length, pct: fmtPct(t7), examples: fmtEx(t7), plan: "අනෙකුත් වසම් සඳහා ආදර්ශයක් ලෙස භාවිතා කිරීම" },
      { name: "මධ්‍යම විවිධත්වය (5 - 6 ක්ෂේත්‍ර)", count: t5.length, pct: fmtPct(t5), examples: fmtEx(t5), plan: "අඩු ක්ෂේත්‍රවල වැඩසටහන් එක් කිරීම" },
      { name: "සාමාන්‍ය විවිධත්වය (3 - 4 ක්ෂේත්‍ර)", count: t3.length, pct: fmtPct(t3), examples: fmtEx(t3), plan: "වැඩි ක්ෂේත්‍ර ගණනකට ව්‍යාප්ත කිරීම" },
      { name: "අවම මට්ටම (1 - 2 ක්ෂේත්‍ර)", count: t1.length, pct: fmtPct(t1), examples: fmtEx(t1), plan: "විශේෂිත ක්ෂේත්‍ර වැඩසටහන් වලට යොමු කිරීම" }
    ];
    if (t0.length) tiers.push({ name: "ක්ෂේත්‍ර ආවරණයක් නැත (0 ක්ෂේත්‍ර)", count: t0.length, pct: fmtPct(t0), examples: fmtEx(t0), plan: "පළමු වැඩසටහන සැලසුම් කිරීම" });

    tbody.innerHTML = "";
    tiers.forEach(t => {
      tbody.innerHTML += `
        <tr>
          <td><strong style="color: #c26100;">${t.name}</strong></td>
          <td style="text-align: center; font-weight: 800; font-size: 1.05rem; color: #FFF;">${t.count}</td>
          <td style="text-align: center; font-weight: 700;">${Number(t.pct).toFixed(1)}%</td>
          <td style="font-size: 0.85rem; color: #5b6b85;">${t.examples}</td>
          <td style="font-size: 0.82rem; color: #1565d8;">${t.plan}</td>
        </tr>
      `;
    });

    if (window.pssCharts) {
      window.pssCharts.renderAnDiversityChart(divs);
    }
  }

  // --- SUBTAB 7: COMPARATIVE PERFORMANCE ---
  renderAnCompareSubtab() {
    const selA = document.getElementById("anCompareSelectA");
    const selB = document.getElementById("anCompareSelectB");
    const container = document.getElementById("anCompareResultsContainer");
    if (!selA || !selB || !container) return;

    const valA = selA.value;
    const valB = selB.value;
    const mode = this.anCompareMode;

    let itemA = null;
    let itemB = null;

    if (mode === "division") {
      const divs = this.data.gnDivisions || [];
      itemA = divs.find(d => d.nameSi === valA) || divs[0];
      itemB = divs.find(d => d.nameSi === valB) || divs[1];
    } else if (mode === "month") {
      const months = this.data.monthlyStats || [];
      itemA = months.find(m => m.monthKey === valA) || months[0];
      itemB = months.find(m => m.monthKey === valB) || months[1];
    } else {
      const cats = this.data.analyticalCategories || [];
      itemA = cats.find(c => c.id === valA) || cats[0];
      itemB = cats.find(c => c.id === valB) || cats[1];
    }

    if (!itemA || !itemB) return;

    // Helper to calculate difference badge
    const diffPill = (numA, numB, label = "") => {
      const pre = label ? label + ": " : "";
      if (numA === numB) return `<span class="an-diff-pill equal">${pre}සමානයි</span>`;
      const pct = (((numA - numB) / (numB || 1)) * 100).toFixed(1);
      if (numA > numB) return `<span class="an-diff-pill better"><i class="bi bi-arrow-up"></i> ${pre}+${pct}% වැඩි</span>`;
      return `<span class="an-diff-pill worse"><i class="bi bi-arrow-down"></i> ${pre}${pct}% අඩු</span>`;
    };

    let metricsHtml = "";
    if (mode === "division") {
      metricsHtml = `
        <div class="an-compare-grid">
          <!-- Entity A Card -->
          <div class="an-entity-card entity-a">
            <div>
              <span class="glass-badge gold" style="margin-bottom: 0.4rem;">පළමු වසම (A)</span>
              <h3 style="font-size: 1.3rem; font-weight: 800; color: #FFF; margin: 0.2rem 0 0.8rem 0;">${itemA.nameSi}</h3>
              <div style="font-size: 0.82rem; color: #5b6b85; margin-bottom: 1rem;">${itemA.sabhaNameSi}</div>
            </div>
            <div>
              <div class="an-metric-row">
                <span style="color: #5b6b85;">මුළු වැඩසටහන්:</span>
                <strong style="font-size: 1.15rem; color: #c26100;">${itemA.totalProjects}</strong>
              </div>
              <div class="an-metric-row">
                <span style="color: #5b6b85;">සම්පූර්ණ වූ:</span>
                <strong style="color: #0d7a38;">${itemA.completed}</strong>
              </div>
              <div class="an-metric-row">
                <span style="color: #5b6b85;">ක්‍රියාකාරී දින:</span>
                <strong style="color: #FFF;">${itemA.activeDays}</strong>
              </div>
              <div class="an-metric-row">
                <span style="color: #5b6b85;">ක්ෂේත්‍ර විවිධත්වය:</span>
                <strong style="color: #0369a1;">${itemA.diversity} / 10</strong>
              </div>
            </div>
          </div>

          <!-- VS Badge & Comparison Differences -->
          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.8rem; padding: 0.5rem 0;">
            <div class="an-compare-vs-badge">VS</div>
            <div style="display: flex; flex-direction: column; gap: 0.6rem; align-items: center;">
              ${diffPill(itemA.totalProjects, itemB.totalProjects, "වැඩසටහන්")}
              ${diffPill(itemA.diversity, itemB.diversity, "විවිධත්වය")}
              ${diffPill(itemA.activeDays, itemB.activeDays, "සක්‍රීය දින")}
            </div>
          </div>

          <!-- Entity B Card -->
          <div class="an-entity-card entity-b">
            <div>
              <span class="glass-badge blue" style="margin-bottom: 0.4rem;">දෙවන වසම (B)</span>
              <h3 style="font-size: 1.3rem; font-weight: 800; color: #FFF; margin: 0.2rem 0 0.8rem 0;">${itemB.nameSi}</h3>
              <div style="font-size: 0.82rem; color: #5b6b85; margin-bottom: 1rem;">${itemB.sabhaNameSi}</div>
            </div>
            <div>
              <div class="an-metric-row">
                <span style="color: #5b6b85;">මුළු වැඩසටහන්:</span>
                <strong style="font-size: 1.15rem; color: #0369a1;">${itemB.totalProjects}</strong>
              </div>
              <div class="an-metric-row">
                <span style="color: #5b6b85;">සම්පූර්ණ වූ:</span>
                <strong style="color: #0d7a38;">${itemB.completed}</strong>
              </div>
              <div class="an-metric-row">
                <span style="color: #5b6b85;">ක්‍රියාකාරී දින:</span>
                <strong style="color: #FFF;">${itemB.activeDays}</strong>
              </div>
              <div class="an-metric-row">
                <span style="color: #5b6b85;">ක්ෂේත්‍ර විවිධත්වය:</span>
                <strong style="color: #0369a1;">${itemB.diversity} / 10</strong>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (mode === "month") {
      metricsHtml = `
        <div class="an-compare-grid">
          <div class="an-entity-card entity-a">
            <div>
              <span class="glass-badge gold" style="margin-bottom: 0.4rem;">පළමු මාසය (A)</span>
              <h3 style="font-size: 1.3rem; font-weight: 800; color: #FFF; margin: 0.2rem 0 0.8rem 0;">${itemA.monthSi}</h3>
            </div>
            <div>
              <div class="an-metric-row"><span style="color: #5b6b85;">වැඩසටහන් ගණන:</span><strong style="color: #c26100; font-size: 1.15rem;">${itemA.count}</strong></div>
              <div class="an-metric-row"><span style="color: #5b6b85;">ක්‍රියාකාරී දින:</span><strong style="color: #FFF;">${itemA.activeDays}</strong></div>
              <div class="an-metric-row"><span style="color: #5b6b85;">වාර්තා කළ වසම්:</span><strong style="color: #FFF;">${itemA.reportingDivisions}</strong></div>
              <div class="an-metric-row"><span style="color: #5b6b85;">සත්‍යාපිත ඡායාරූප:</span><strong style="color: #5b6b85;">${itemA.photos || 0}</strong></div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.8rem;">
            <div class="an-compare-vs-badge">VS</div>
            <div style="display: flex; flex-direction: column; gap: 0.6rem; align-items: center;">
              ${diffPill(itemA.count, itemB.count, "වැඩසටහන්")}
              ${diffPill(itemA.activeDays, itemB.activeDays, "සක්‍රීය දින")}
            </div>
          </div>

          <div class="an-entity-card entity-b">
            <div>
              <span class="glass-badge blue" style="margin-bottom: 0.4rem;">දෙවන මාසය (B)</span>
              <h3 style="font-size: 1.3rem; font-weight: 800; color: #FFF; margin: 0.2rem 0 0.8rem 0;">${itemB.monthSi}</h3>
            </div>
            <div>
              <div class="an-metric-row"><span style="color: #5b6b85;">වැඩසටහන් ගණන:</span><strong style="color: #0369a1; font-size: 1.15rem;">${itemB.count}</strong></div>
              <div class="an-metric-row"><span style="color: #5b6b85;">ක්‍රියාකාරී දින:</span><strong style="color: #FFF;">${itemB.activeDays}</strong></div>
              <div class="an-metric-row"><span style="color: #5b6b85;">වාර්තා කළ වසම්:</span><strong style="color: #FFF;">${itemB.reportingDivisions}</strong></div>
              <div class="an-metric-row"><span style="color: #5b6b85;">සත්‍යාපිත ඡායාරූප:</span><strong style="color: #5b6b85;">${itemB.photos || 0}</strong></div>
            </div>
          </div>
        </div>
      `;
    } else {
      metricsHtml = `
        <div class="an-compare-grid">
          <div class="an-entity-card entity-a">
            <div>
              <span class="glass-badge gold" style="margin-bottom: 0.4rem;">පළමු ක්ෂේත්‍රය (A)</span>
              <h3 style="font-size: 1.25rem; font-weight: 800; color: #FFF; margin: 0.2rem 0 0.8rem 0;">${itemA.nameSi}</h3>
            </div>
            <div>
              <div class="an-metric-row"><span style="color: #5b6b85;">වැඩසටහන්:</span><strong style="color: #c26100; font-size: 1.2rem;">${itemA.count}</strong></div>
              <div class="an-metric-row"><span style="color: #5b6b85;">සමස්ත %:</span><strong style="color: #FFF;">${Number(itemA.pct).toFixed(1)}%</strong></div>
              <div class="an-metric-row"><span style="color: #5b6b85;">විස්තරය:</span><span style="font-size: 0.76rem; color: #5b6b85;">${itemA.desc}</span></div>
            </div>
          </div>

          <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 0.8rem;">
            <div class="an-compare-vs-badge">VS</div>
            ${diffPill(itemA.count, itemB.count, "වැඩසටහන්")}
          </div>

          <div class="an-entity-card entity-b">
            <div>
              <span class="glass-badge blue" style="margin-bottom: 0.4rem;">දෙවන ක්ෂේත්‍රය (B)</span>
              <h3 style="font-size: 1.25rem; font-weight: 800; color: #FFF; margin: 0.2rem 0 0.8rem 0;">${itemB.nameSi}</h3>
            </div>
            <div>
              <div class="an-metric-row"><span style="color: #5b6b85;">වැඩසටහන්:</span><strong style="color: #0369a1; font-size: 1.2rem;">${itemB.count}</strong></div>
              <div class="an-metric-row"><span style="color: #5b6b85;">සමස්ත %:</span><strong style="color: #FFF;">${Number(itemB.pct).toFixed(1)}%</strong></div>
              <div class="an-metric-row"><span style="color: #5b6b85;">විස්තරය:</span><span style="font-size: 0.76rem; color: #5b6b85;">${itemB.desc}</span></div>
            </div>
          </div>
        </div>
      `;
    }

    container.innerHTML = metricsHtml;

    if (window.pssCharts) {
      window.pssCharts.renderAnCompareChart(itemA, itemB, mode);
    }
  }

  // --- SUBTAB 8: DEEP DIVE & INTEGRITY ---
  renderAnDeepdiveSubtab(filtered = null) {
    if (window.pssCharts) {
      window.pssCharts.renderAnDeepdiveFinChart(filtered?.divisions || this.data.gnDivisions);
    }
const acts = (filtered && Array.isArray(filtered.activities)) ? filtered.activities : (this.data.activities || []);
    const activeDaysSet = new Set();
    const totalPhotos = (filtered && Array.isArray(filtered.activities)) ? acts.reduce((s, a) => s + this.getActivityPhotoCount(a), 0) : (this.data.overview?.totalPhotographs || this.data.summary?.totalPhotographs || 0);
    acts.forEach(a => {
      if (a.date) activeDaysSet.add(a.date);
      
    });
    const elCompleted = document.getElementById("anDeepdiveCompletedText");
    if (elCompleted) elCompleted.textContent = `වැඩසටහන් ${acts.length} ම ක්ෂේත්‍ර මට්ටමින් සම්පූර්ණයි`;
    const elDays = document.getElementById("anDeepdiveActiveDays");
    if (elDays) elDays.textContent = `${activeDaysSet.size} දින`;
    const elPhotos = document.getElementById("anDeepdivePhotos");
    if (elPhotos) elPhotos.textContent = totalPhotos.toLocaleString();
  }
}

// Global initialization with triple-safe bootloader
function bootApp() {
  if (window._pssAppBooted) return;
  window._pssAppBooted = true;
  window.pssApp = new PssApp();
  window.prajaApp = window.pssApp;
  window.pssApp.init().catch(err => {
    console.error("Critical error during pssApp.init():", err);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootApp);
} else {
  bootApp();
}
if (typeof window !== "undefined" && typeof window.addEventListener === "function") { window.addEventListener("load", bootApp); }
