/**

 * CDC Akmeemana — Standard Format PPTX Generator Tab (Standalone Add-on)

 * Zero changes to existing dashboard tabs or scripts.

 * Injects one sidebar tab ("CDC ප්‍රවෘත්ති PPTX") and generates authentic CDC format .pptx

 * directly from window.PSS_DATA + assets/cdc-pptx-template.pptx (100% client-side).

 */

(function () {

  "use strict";



  if (window.__CDC_PPTX_TAB_LOADED__) return;

  const IS_ADMIN = new URLSearchParams(window.location.search).get("admin") === "1";

  if (!IS_ADMIN) return;

  window.__CDC_PPTX_TAB_LOADED__ = true;



  const TAB_ID = "cdc-pptx";

  const TAB_TITLE = "CDC ප්‍රවෘත්ති PPTX";

  const TEMPLATE_URL = "assets/cdc-pptx-template.pptx";

  const JSZIP_CDNS = [

    "https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js",

    "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js"

  ];



  // Exact CDC constants matching CDC October 2026.pptx & design rules

  const COLLAGE_LEFT_PT = 22.2;

  const COLLAGE_TOP_PT = 102.5;

  const COLLAGE_W_PT = 915.6;

  const COLLAGE_H_PT = 265.0;

  const EMU_PER_PT = 12700;

  const BORDER_EMU = 28575; // 2.25pt white border

  const CRAWL_SPEED = 0.0261714; // exact CDC crawl units/sec

  const CRAWL_END_X = 0.02631; // fixed end X



  // 100% verified 4u-Ananda legacy Sinhala mappings for all 63 Akmeemana GN divisions

  const DIV_63_LIST = [

    { key: "109_main", sort: "109_00", match: ["109 ඉහළගොඩ බටහිර", "109 ඉහලගොඩ බටහිර"], l1: "109", l2: "by,f.dv ngysr" },

    { key: "109_a", sort: "109_01", match: ["109/ ඒ ඉහළගොඩ නැගෙනහිර", "109/ඒ ඉහළගොඩ නැගෙනහිර", "109/ඒ ඉහලගොඩ නැගෙනහිර"], l1: "109 tA", l2: "by,f.dv kef.kysr" },

    { key: "109_b", sort: "109_02", match: ["109/බී ඉහළගොඩ දකුණ", "109/බී ඉහලගොඩ දකුණ"], l1: "109 î", l2: "by,f.dv ol=K" },

    { key: "109_c", sort: "109_03", match: ["109 බදුන්ගොඩ", "109/සී බදුන්ගොඩ"], l1: "109 iS", l2: "nÿkaf.dv" },

    { key: "109_d", sort: "109_04", match: ["109 /ඩී අමල්ගම", "109/ඩී අමල්ගම"], l1: "109 ã", l2: "wu,a.u" },

    { key: "109_e", sort: "109_05", match: ["109 /ඊ අඹගහවිල", "109/ඊ අඹගහවිල"], l1: "109 B", l2: "wU.yú," },

    { key: "109_f", sort: "109_06", match: ["109/ එෆ් ඉහළගොඩ ජනපදය", "109/එෆ් ඉහළගොඩ ජනපදය", "109/ඒෆ් ඉහළගොඩ ජනපදය"], l1: "109 t*a", l2: "by,f.dv ckmoh" },

    { key: "109_g", sort: "109_07", match: ["109/ ජී ඇටඹගස්මුල්ල", "109/ජී ඇටඹගස්මුල්ල"], l1: "109 Ô", l2: "wegU.iauq,a," },

    { key: "109_h", sort: "109_08", match: ["109/ඒච් බදුන්ගොඩ ජනපදය", "109/ එච් බදුන්ගොඩ ජනපදය"], l1: "109 tAÉ", l2: "nÿkaf.dv ckmoh" },



    { key: "110_main", sort: "110_00", match: ["110 අංකොක්කාවල"], l1: "110", l2: "wxfldlaldj," },

    { key: "110_a", sort: "110_01", match: ["110 /ඒ පින්නදූව", "110/ඒ පින්නදූව"], l1: "110 tA", l2: "mskak¥j" },

    { key: "110_b", sort: "110_02", match: ["110/ බී වැලිකැටිය", "110/බී වැලිකැටිය"], l1: "110 î", l2: "je,sleáh" },

    { key: "110_c", sort: "110_03", match: ["110/ සී පින්නදූව ජනපදය", "110/සී පින්නදූව ජනපදය"], l1: "110 iS", l2: "mskak¥j ckmoh" },



    { key: "112_main", sort: "112_00", match: ["112 මානවිල"], l1: "112", l2: "udkú," },

    { key: "112_a", sort: "112_01", match: ["112 වලහන්දූව", "112/ඒ වලහන්දූව"], l1: "112 tA", l2: "j,yka¥j" },

    { key: "112_b", sort: "112_02", match: ["112 යග්ගහ", "112/බී යග්ගහ"], l1: "112 î", l2: "h.a.y" },

    { key: "112_c", sort: "112_03", match: ["112/සී කිරින්දගොඩ", "112/සී කිරින්ඳගොඩ"], l1: "112 iS", l2: "lsßkaof.dv" },



    { key: "113_main", sort: "113_00", match: ["113 බටදූව"], l1: "113", l2: "ng¥j" },

    { key: "113_a", sort: "113_01", match: ["113/ ඒ බටදූව බටහිර", "113/ඒ බටදූව බටහිර"], l1: "113 tA", l2: "ng¥j ngysr" },

    { key: "113_b", sort: "113_02", match: ["113/බී නුගදූව"], l1: "113 î", l2: "kq.¥j" },

    { key: "113_c", sort: "113_03", match: ["113 /සී ආනන්ගොඩ", "113/සී ආනන්ගොඩ"], l1: "113 iS", l2: "wdkkaf.dv" },



    { key: "118_main", sort: "118_00", match: ["118 ගනේගොඩ"], l1: "118", l2: ".fkaf.dv" },

    { key: "118_a", sort: "118_01", match: ["118 /ඒ තල්ගස්යාය", "118/ඒ තල්ගස්යාය"], l1: "118 tA", l2: ";,a.iahdh" },

    { key: "118_b", sort: "118_02", match: ["118/බී නියාගම"], l1: "118 î", l2: "kshd.u" },

    { key: "118_c", sort: "118_03", match: ["118 /සී අක්මීමන", "118/සී අක්මීමන"], l1: "118 iS", l2: "wlaóuk" },

    { key: "118_d", sort: "118_04", match: ["118/ ඩී ගනේගොඩ බටහිර", "118/ඩී ගනේගොඩ බටහිර"], l1: "118 ã", l2: ".fkaf.dv ngysr" },



    { key: "130_a", sort: "130_01", match: ["130 ඒ/ ඇත්තිලිගොඩ උතුර", "130/ඒ ඇත්තිලිගොඩ උතුර"], l1: "130 tA", l2: "we;a;s,sf.dv W;=r" },

    { key: "130_b", sort: "130_02", match: ["130 හාලිවල", "130/බී හාලිවල"], l1: "130 î", l2: "yd,sj," },

    { key: "130_c", sort: "130_03", match: ["130/ සී හිනිදුම්ගොඩ", "130/සී හිනිදුම්ගොඩ"], l1: "130 iS", l2: "ysksÿïf.dv" },

    { key: "130_d", sort: "130_04", match: ["130 /ඩී ජම්බුකැටිය", "130/ඩී ජම්බුකැටිය"], l1: "130 ã", l2: "cïnqleáh" },

    { key: "130_e", sort: "130_05", match: ["130/ ඊ අම්බලන්වත්ත", "130/ඊ අම්බලන්වත්ත"], l1: "130 B", l2: "wïn,kaj;a;" },

    { key: "130_f", sort: "130_06", match: ["130 කැරැන්විල ජනපදය", "130/එෆ් කැරැන්විල ජනපදය"], l1: "130 t*a", l2: "le/kaú, ckmoh" },



    { key: "133_main", sort: "133_00", match: ["133 මැටරඹ"], l1: "133", l2: "uegrU" },

    { key: "133_a", sort: "133_01", match: ["133/ ඒ තල්පෙ උතුර", "133/ඒ තල්පෙ උතුර", "133/ඒ තල්පේ උතුර"], l1: "133 tA", l2: ";,afm W;=r" },

    { key: "133_b", sort: "133_02", match: ["133/ බී යටගම", "133/බී යටගම"], l1: "133 î", l2: "hg.u" },

    { key: "133_c", sort: "133_03", match: ["133/සී නාගහවත්ත"], l1: "133 iS", l2: "kd.yj;a;" },

    { key: "133_d", sort: "133_04", match: ["133 /ඩී රත්කිඳගොඩ", "133/ඩී රත්කිඳගොඩ", "133/ඩී රත්කිදගොඩ"], l1: "133 ã", l2: "r;als|f.dv" },

    { key: "133_e", sort: "133_05", match: ["133 /ඊ තල්පෙගොඩ", "133/ඊ තල්පෙගොඩ", "133/ඊ තල්පේගොඩ"], l1: "133 B", l2: ";,afmf.dv" },



    { key: "134_main", sort: "134_00", match: ["134 කළහෙ", "134 කළහේ", "134 කලහෙ"], l1: "134", l2: "l<fya" },

    { key: "134_a", sort: "134_01", match: ["134/ ඒ පනාගමුව", "134/ඒ පනාගමුව"], l1: "134 tA", l2: "mkd.uqj" },

    { key: "134_b", sort: "134_02", match: ["134/ බී කදුරුදූව", "134/බී කදුරුදූව"], l1: "134 î", l2: "lÿre¥j" },

    { key: "134_c", sort: "134_03", match: ["134/ සී අත්තරගොඩ", "134/සී අත්තරගොඩ"], l1: "134 iS", l2: "w;a;rf.dv" },

    { key: "134_d", sort: "134_04", match: ["134/ ඩී බඹරගොඩ", "134/ඩී බඹරගොඩ"], l1: "134 ã", l2: "nUrf.dv" },

    { key: "134_e", sort: "134_05", match: ["134/ඊ වංචාවල"], l1: "134 B", l2: "jxpdj," },



    { key: "135_main", sort: "135_00", match: ["135 පැදින්නෝරුව"], l1: "135", l2: "meÈkafkdarej" },

    { key: "135_a", sort: "135_01", match: ["135 මීගොඩ", "135/ඒ මීගොඩ"], l1: "135 tA", l2: "óf.dv" },

    { key: "135_b", sort: "135_02", match: ["135 මැලෑගොඩ", "135/බී මැලෑගොඩ"], l1: "135 î", l2: "ue,Ef.dv" },

    { key: "135_c", sort: "135_03", match: ["135 ගල්ගමුව", "135/සී ගල්ගමුව"], l1: "135 iS", l2: ".,a.uqj" },

    { key: "135_d", sort: "135_04", match: ["135 දිවුලාන", "135/ඩී දිවුලාන"], l1: "135 ã", l2: "osjq,dk" },

    { key: "135_e", sort: "135_05", match: ["135/ ඊ හඳුගොඩ", "135/ඊ හඳුගොඩ", "135/ඊ හදුගොඩ"], l1: "135 B", l2: "y÷f.dv" },



    { key: "152_main", sort: "152_00", match: ["152 පිලාන"], l1: "152", l2: "ms,dk" },

    { key: "152_a", sort: "152_01", match: ["152 ඒ අමුකොටුව", "152/ඒ අමුකොටුව"], l1: "152 tA", l2: "wuqfldgqj" },

    { key: "152_b", sort: "152_02", match: ["152 /බී තලහිටියාව", "152/බී තලහිටියාව"], l1: "152 î", l2: ";,ysáhdj" },

    { key: "152_c", sort: "152_03", match: ["152 /සී නිවිතිපිටිගොඩ", "152/සී නිවිතිපිටිගොඩ"], l1: "152 iS", l2: "ksú;smsáf.dv" },



    { key: "155_main", sort: "155_00", match: ["155 හියාරේ උතුර"], l1: "155", l2: "yshdfra W;=r" },

    { key: "155_a", sort: "155_01", match: ["155 /ඒ හියාරේ දකුණ", "155/ඒ හියාරේ දකුණ"], l1: "155 tA", l2: "yshdfra ol=K" },

    { key: "155_b", sort: "155_02", match: ["155/ බී හල්ගස්මුල්ල", "155/බී හල්ගස්මුල්ල"], l1: "155 î", l2: "y,a.iauq,a," },

    { key: "155_c", sort: "155_03", match: ["155/සී කැටැන්දොළ", "155/සී කැටැන්දොල"], l1: "155 iS", l2: "legekafod<" },

    { key: "155_d", sort: "155_04", match: ["155 /ඩී හියාරේ නැගෙනහිර", "155/ඩී හියාරේ නැගෙනහිර"], l1: "155 ã", l2: "yshdfra kef.kysr" },

    { key: "155_e", sort: "155_05", match: ["155/ ඊ හියාරේ ඉහළ", "155/ඊ හියාරේ ඉහළ", "155/ඊ හියාරේ ඉහල"], l1: "155 B", l2: "yshdfra by<" },

    { key: "155_f", sort: "155_06", match: ["155/ඒෆ් කදුරුගස්හේන", "155/එෆ් කදුරුගස්හේන", "155/ඒෆ් කඳුරුගස්හේන"], l1: "155 t*a", l2: "lÿre.iafyak" },

    { key: "155_g", sort: "155_07", match: ["155/ ජී වැලිහේන", "155/ජී වැලිහේන"], l1: "155 Ô", l2: "je,sfyak" },

    { key: "155_h", sort: "155_08", match: ["155/ඒච් කඳහේන", "155/ඒච් කදහේන"], l1: "155 tAÉ", l2: "l|fyak" }

  ];



  const MONTH_NAMES_SI = {

    "01": "ජනවාරි", "02": "පෙබරවාරි", "03": "මාර්තු", "04": "අප්‍රේල්",

    "05": "මැයි", "06": "ජූනි", "07": "ජූලි", "08": "අගෝස්තු",

    "09": "සැප්තැම්බර්", "10": "ඔක්තෝබර්", "11": "නොවැම්බර්", "12": "දෙසැම්බර්"

  };



  function normKey(str) {

    return String(str || "")

      .replace(/[\/\\\-–—.,()]/g, "")

      .replace(/\s+/g, "")

      .trim()

      .toLowerCase();

  }



  const DIV_LOOKUP = new Map();

  DIV_63_LIST.forEach((d) => {

    d.match.forEach((m) => DIV_LOOKUP.set(normKey(m), d));

  });



  function resolveDivision4u(rawName) {

    const clean = String(rawName || "").trim();

    const nk = normKey(clean);

    if (DIV_LOOKUP.has(nk)) return DIV_LOOKUP.get(nk);

    // Fuzzy fallback by number + partial village name

    const numMatch = clean.match(/\d{3}/);

    const num = numMatch ? numMatch[0] : "";

    for (const d of DIV_63_LIST) {

      if (num && d.l1.startsWith(num)) {

        for (const m of d.match) {

          const words = m.replace(/\d{3}/g, "").replace(/[\/ඒබීසීඩීඊඑෆ්ජීඒච්]/g, "").trim().split(/\s+/).filter((w) => w.length >= 3);

          if (words.length && words.every((w) => clean.includes(w))) return d;

        }

      }

    }

    return { key: nk || "other", sort: "999_" + clean, l1: num || "CDC", l2: clean.replace(/^\d+\s*[\/\-]?\s*/, "").slice(0, 22) };

  }



  function escapeXml(str) {

    return String(str || "")

      .replace(/&/g, "&amp;")

      .replace(/</g, "&lt;")

      .replace(/>/g, "&gt;")

      .replace(/"/g, "&quot;")

      .replace(/'/g, "&apos;");

  }



  function stripEmojis(str) {

    return String(str || "")

      .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, "")

      .replace(/\s+/g, " ")

      .trim();

  }



  function formatBadgeLines(info) {

    const l1Raw = String((info && info.l1) || "").trim();

    const l2Raw = String((info && info.l2) || "").trim();

    const parts = l2Raw.split(/\s+/).filter(Boolean);

    // Top parallelogram (Parallelogram 12) is shifted +9.7pt right relative to bottom (Parallelogram 13).

    // 2 leading spaces on Line 1 + 2 trailing spaces on Line 2 align each line dead-center inside its parallelogram.

    // For 2+ word division names (15 divisions), move the first village word to Line 1 so neither line ever overflows.

    if (parts.length >= 2) {

      return {

        l1: `  ${l1Raw} ${parts[0]}`,

        l2: `${parts.slice(1).join(" ")}  `

      };

    }

    return {

      l1: `  ${l1Raw}`,

      l2: `${l2Raw}  `

    };

  }



  function stripDivisionDatePrefix(text, gn) {

    let s = String(text || "").replace(/\s+/g, " ").trim();

    if (!s) return "";

    // Remove leading "<division> වසමේදී <month> <day> වනදා " produced by AI news descriptions

    s = s.replace(/^[\d/\s\u0D80-\u0DFF\-]+වසමේදී\s+/, "");

    s = s.replace(/^(?:\d{4}\s+)?(?:ජනවාරි|පෙබරවාරි|මාර්තු|අප්‍රේල්|මැයි|ජූනි|ජූලි|අගෝස්තු|සැප්තැම්බර්|ඔක්තෝබර්|ඔක්තෝම්බර්|නොවැම්බර්|දෙසැම්බර්)\s+(?:\d{1,2}\s*වන\s*දින|\d{1,2}\s*වනදා|පළමුවනදා)\s*/, "");

    if (gn && s.startsWith(gn)) {

      s = s.slice(gn.length).replace(/^[\s.,\-–—:]+/, "").trim();

    }

    s = s.replace(/^අක්මීමන\s+ප්‍රාදේශීය\s+ලේකම්\s+කොට්ඨාස\S*[\s\S]*?මෙහෙයවීමෙන්[,\s]*/, "");

    s = s.replace(/\s+\d{4}\s+\S+\s+\d{1,2}\s+වන\s+දින\s+සාර්ථකව\s+(?:පැවැත්විණි|පවත්වන\s+ලදී)\.?$/, ".");

    return s.trim();

  }



  function extractCoreDescription(act) {

    const gn = String(act.gnNameSi || act.gnDivision || "").trim();

    let desc = String(act.descriptionSi || "").trim();

    if (desc) {

      desc = desc.replace(/^අක්මීමන\s+ප්‍රාදේශීය\s+ලේකම්\s+කොට්ඨාස\S*[\s\S]*?මෙහෙයවීමෙන්[,\s]*/, "");

      desc = desc.replace(/^\d{4}\s+\S+\s+\d{1,2}\s+වන\s+දින\s+අක්මීමන\s+ප්‍රාදේශීය\s+ලේකම්\s+කොට්ඨාස\S*[\s\S]*?සභාව(?:ේ|(?:\s+විසින්\s+මෙම\s+වැඩසටහන\s+සාර්ථකව\s+සංවිධානය\s+කරන\s+ලදී\.?))\s*/, "");

      desc = desc.replace(/\s*වැඩසටහන\s+\d{4}\s+\S+\s+\d{1,2}\s+වන\s+දින\s+සාර්ථකව\s+පැවැත්විණි\.?[\s\S]*$/, "");

      desc = desc.replace(/\s*[^\s.]+\s+අංශය\s+යටතේ\s+වැඩසටහන\s+සාර්ථකව[\s\S]*$/, "");

      desc = desc.replace(/^\[[^\]]+\]\s*/, "");

      desc = stripEmojis(desc).replace(/\s*\n+\s*/g, " ").replace(/^[\s.,\-–—:]+/, "").trim();

    }

    let actText = String(act.actionsSi || act.titleSi || act.title || "").trim();

    if (gn && actText.startsWith(gn)) {

      actText = actText.slice(gn.length).replace(/^\s*[–—\-:]+\s*/, "");

    }

    actText = stripEmojis(actText.replace(/^\[[^\]]+\]\s*/, "")).replace(/\s*\n+\s*/g, " ").replace(/^[\s.,\-–—:]+/, "").trim();

    // If AI-polished, prefer cleaned description body (without repeated division/date prefix)

    if (act.aiPolished && desc) {

      const stripped = stripDivisionDatePrefix(desc, gn);

      if (stripped.length >= 12) return stripped;

    }

    return desc && desc.length >= actText.length ? desc : (actText || desc);

  }



  // Measures exact rendered width of Sinhala text in Iskoola Pota Bold / Regular

  let _measureCtx = null;

  function measureSinhalaPt(text, fontPt, bold) {

    try {

      if (!_measureCtx) {

        const c = document.createElement("canvas");

        _measureCtx = c.getContext("2d");

      }

      const pxSize = (fontPt * 96) / 72;

      const weight = bold ? "700" : "400";

      _measureCtx.font = `${weight} ${pxSize.toFixed(2)}px "Iskoola Pota", "Nirmala UI", "Noto Sans Sinhala", sans-serif`;

      const pxW = _measureCtx.measureText(String(text || "")).width;

      // 1.12x safety buffer accounts for slight Iskoola Pota shaping width differences in Microsoft PowerPoint

      return pxW * 0.75 * 1.04;

    } catch (_) {

      return String(text || "").length * fontPt * (bold ? 0.60 : 0.54);

    }

  }



  function measureBoldSinhalaPt(text, fontPt) {

    return measureSinhalaPt(text, fontPt, true);

  }



  function trimCleanSinhala(text, maxPt, fontPt, bold) {

    let s = String(text || "").replace(/\s+/g, " ").trim();

    if (!s) return "";

    if (measureSinhalaPt(s, fontPt, bold) <= maxPt) return s;

    const words = s.split(" ");

    let acc = "";

    for (const w of words) {

      const cand = acc ? `${acc} ${w}` : w;

      if (measureSinhalaPt(cand, fontPt, bold) <= maxPt) {

        acc = cand;

      } else {

        break;

      }

    }

    if (!acc) {

      // Never slice mid-word: keep the first complete word whole.
      acc = words[0] || "";

    }

    return acc

      .replace(/[,;:\-–—]+$/, "")

      .replace(/\s+(හා|සහ|සඳහා|වෙනුවෙන්|මගින්|මඟින්|වන|වූ|පිළිබඳ|පිලිබඳ|අංශය|යටතේ|තුළ|දී|ලදී|කිරීමේ|වනදා|දින|මේ|සිට|පමණ|සිදු|කර|කරවා|කරන|කිරීමට|සහභාගී|ගැනීමේ|ආශ්‍රිතව|අයත්|ග්‍රාම|නිලධාරී)$/u, "")

      .trim();

  }




// Short written news line (2026-12-16 user correction; completeness
  // rule 2026-12-17): TV-news ticker style, WRITTEN register, SHORT
  // (35-60 chars preferred, up to ~80 when needed to preserve the
  // count / beneficiaries / programme type), complete meaningful
  // phrase. Completeness over brevity: a line must never lose an
  // essential word or number to fit. NOT spoken language: no
  // පැවැත්වුණා / කළා / දුන්නා / වුණා endings. Nominal endings
  // instead: කිරීම, දීම, පැවැත්වීම, ප්‍රදානය, ශ්‍රමදානය, වැඩසටහන.
  // Geometry (template slide2.xml, slide 960x540pt): news TextBox 21
  // off x=2788920 EMU = 219.6pt, ext cx=9080500 EMU = 715pt wide,
  // wrap="none". Crawl animMotion ends at CRAWL_END_X=0.02631
  // (relative to slide width) = +25.3pt, so at rest the text starts
  // at 244.9pt. Text width <= 690pt => right edge <= 934.9pt, fully
  // inside the 960pt slide / white bar after movement finishes.
  // Crawl may START off-slide (user confirmed that is fine).
  const NEWS_PREFERRED_CHARS = 60;
  const NEWS_MAX_CHARS = 80; // completeness over brevity; font/crawl fit below
  const NEWS_MAX_WIDTH_PT = 690;
  const NEWS_END_LEFT_PT = 244.9;
  const SLIDE_W_PT = 960;
  const SPOKEN_TO_WRITTEN = [
    [/සාර්ථකව\s+/g, ""],
    [/පැවැත්වුණා$/u, "පැවැත්වීම"], [/පැවැත්වුවා$/u, "පැවැත්වීම"],
    [/පැවැත්විණි$/u, "පැවැත්වීම"], [/පවත්වන ලදී$/u, "පැවැත්වීම"],
    [/ලබා දුන්නා$/u, "ලබා දීම"], [/බෙදා දුන්නා$/u, "බෙදා දීම"],
    [/පිරිසිදු කළා$/u, "පිරිසිදු කිරීම"], [/සමාලෝචනය කළා$/u, "සමාලෝචනය"],
    [/විවෘත කෙරුණා$/u, "විවෘත කිරීම"], [/සංවිධානය කෙරුණා$/u, "සංවිධානය කිරීම"],
    [/ආරම්භ කෙරුණා$/u, "ආරම්භ කිරීම"], [/ක්‍රියාත්මක වුණා$/u, "ක්‍රියාත්මක කිරීම"],
    [/\sසිදු කළා$/u, ""], [/\sසිදු කෙරුණා$/u, ""], [/කරන ලදී$/u, "කිරීම"], [/කෙරුණා$/u, "කිරීම"], [/කළා$/u, "කිරීම"],
    [/දුන්නා$/u, "දීම"], [/පිරිනැමුණා$/u, "පිරිනැමීම"],
    [/ලැබුණා$/u, "ලැබීම"], [/එක්වුණා$/u, "එක්වීම"], [/වුණා$/u, "වීම"],
    [/වැඩසටහනක් පැවැත්වීම$/u, "වැඩසටහන"], [/වැඩසටහන පැවැත්වීම$/u, "වැඩසටහන"],
    [/පුහුණුවක් පැවැත්වීම$/u, "පුහුණුව"], [/සායනයක් පැවැත්වීම$/u, "සායනය"],
    [/දේශනාවක් පැවැත්වීම$/u, "දේශනාව"], [/රැස්වීමක් පැවැත්වීම$/u, "රැස්වීම"],
    [/ශ්‍රමදානයක් ක්‍රියාත්මක කිරීම$/u, "ශ්‍රමදානය"],
    [/වැඩසටහනක් ක්‍රියාත්මක කිරීම$/u, "වැඩසටහන"],
    [/සේවාවක් ක්‍රියාත්මක කිරීම$/u, "සේවාව"],
    [/ශ්‍රමදානයකින්$/u, "ශ්‍රමදානයකින් පිරිසිදු කිරීම"],
    [/දැනුවත්$/u, "දැනුවත් කිරීම"], [/ලබා$/u, "ලබා දීම"], [/බෙදා$/u, "බෙදා දීම"],
    [/විවෘත කර සුබ පැතීම$/u, "විවෘත කිරීම"],
    [/\sසිදු කිරීම$/u, " කිරීම"], [/සිදු$/u, "කිරීම"], [/කර$/u, "කිරීම"]
  ];
  const DANGLING_END = /(කින්|දී|සඳහා|වෙත|පිළිබඳ|පිලිබඳ|අතර|කරමින්|වෙමින්|මගින්|මඟින්|යටතේ|තුළ|හා|සහ|වෙනුවෙන්|උදෙසා|ගැන|ආකාරය)$/u;
  const WRITTEN_ENDING = /(කිරීම|ලබා දීම|බෙදා දීම|සැපයීම|බෙදාදීම|දීම|පැවැත්වීම|ප්‍රදානය|ශ්‍රමදානය|වැඩසටහන|පුහුණුව|සායනය|සේවය|සේවාව|රැස්වීම|දේශනාව|සල්පිල|සමාලෝචනය|පිරිනැමීම|ආරක්ෂාව|පැවැත්ම)$/u;
  function toWrittenNewsStyle(text) {
    let t = String(text || "").replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");
    t = t.replace(/^(✦|●|•)\s*/, "");
    t = t.replace(/යේදී(\s|$)/gu, "යේ$1").replace(/^සිදුකළ\s+/u, "");
    for (const [re, rep] of SPOKEN_TO_WRITTEN) t = t.replace(re, rep);
    // Drop dangling connector words, then re-apply ending repair.
    let words = t.split(" ").filter(Boolean);
    while (words.length > 3 && DANGLING_END.test(words[words.length - 1])) words.pop();
    t = words.join(" ");
    for (const [re, rep] of SPOKEN_TO_WRITTEN) t = t.replace(re, rep);
    return t.trim();
  }
  // --- Essential-fact validation (2026-12-17) -----------------------
  // The stored AI news line / script clause sometimes dropped the
  // count or the beneficiaries (e.g. "අගාවුඩ් පැළ 23ක් ... බෙදා
  // දුන්නා" became "... පැළ ලබා"), changing the meaning. Before a
  // polished clause/line is used, check it against the fuller
  // original description/title: every essential number and key noun
  // present there must survive, and the phrase must not end
  // incomplete. Otherwise fall back to the fuller original cleaned
  // text. Nothing is invented: fallback text is source text only.
  const KEY_NOUN_STEMS_SI = ["ප්‍රතිලාභී", "සාමාජික", "ශිල්පී", "ගොවි", "සිසු",
    "ශිෂ්‍ය", "දරුව", "ළම", "මව්වරු", "වැඩිහිටි", "කාන්තා", "තරුණ",
    "ප්‍රදේශවාසී", "මහන මැෂින්", "මැෂින්", "පැළ", "පැල", "මාර්ගය", "සායනය",
    "ශ්‍රමදානය", "පුහුණුව", "වැඩමුළුව", "රැස්වීම", "දේශනාව", "පිංකම",
    "පින්කම", "තරගාවලිය", "සල්පිල", "දැනුවත්", "බෙදා", "ප්‍රදානය",
    "විහාරස්ථානය", "පන්සල", "ශාලාව", "පාසල", "කාර්යාලය", "මධ්‍යස්ථානය"];
  function normalizeDigitsSi(text) {
    return String(text || "").replace(/[\u0DE6-\u0DEF]/g,
      (c) => String(c.charCodeAt(0) - 0x0DE6));
  }
  function numbersInSi(text) {
    return (normalizeDigitsSi(text).match(/\d+(?:[.,]\d+)?/g) || [])
      .map((n) => n.replace(/,/g, ""));
  }
  function essentialNumbersSi(act) {
    act = act || {};
    const exclude = new Set();
    const gnNum = String(act.gnNameSi || act.gnDivision || "").match(/\d+/);
    if (gnNum) exclude.add(gnNum[0]);
    const d = String(act.date || act.activityDate || "");
    if (/^\d{4}-\d{2}-\d{2}/.test(d)) {
      exclude.add(d.slice(0, 4));
      exclude.add(String(parseInt(d.slice(5, 7), 10)));
      exclude.add(String(parseInt(d.slice(8, 10), 10)));
    }
    const titleCore = String(act.titleSi || act.title || "")
      .split(/\s*[–—-]\s*/).slice(1).join(" - ");
    const src = [titleCore, act.descriptionSi, act.actionsSi,
      act.purposeSi, act.resultsSi,
      act.participantCount ? String(act.participantCount) : ""].join(" ");
    const out = [];
    for (const n of numbersInSi(src)) {
      if (exclude.has(n)) continue;
      if (/^\d{4}$/.test(n) && +n >= 1900 && +n <= 2100) continue; // year
      if (!out.includes(n)) out.push(n);
    }
    return out;
  }
  function missingNumbersSi(text, numbers) {
    const have = new Set(numbersInSi(text));
    return (numbers || []).filter((n) => !have.has(n));
  }
  function sourceKeyNounsSi(act) {
    act = act || {};
    const src = [act.titleSi, act.descriptionSi, act.actionsSi,
      act.purposeSi, act.venueSi, act.participatingOfficersSi].join(" ");
    return KEY_NOUN_STEMS_SI.filter((k) => src.includes(k));
  }
  function missingKeyNounsSi(text, act) {
    const t = String(text || "");
    return sourceKeyNounsSi(act).filter((k) => !t.includes(k));
  }
  // Title content words name the programme topic (බිම්මල්, මත්ද්‍රව්‍ය,
  // ස්වයං රැකියා...). A line/clause missing them has lost the meaning
  // even when no digit count is involved, so they are checked too.
  const TITLE_GENERIC_SI = ["වැඩසටහන", "වැඩසටහනක්", "කිරීම", "කිරීමේ",
    "පැවැත්වීම", "ලබා", "බෙදා", "දීම", "සිදු", "සඳහා", "පිළිබඳ", "විශේෂ"];
  function titleContentStemsSi(act) {
    const core = String((act || {}).titleSi || (act || {}).title || "")
      .split(/\s*[–—-]\s*/).slice(1).join(" - ");
    const stems = [];
    for (const w of core.replace(/[.,;:()]/g, " ").split(/\s+/)) {
      if (w.length < 5 || TITLE_GENERIC_SI.includes(w)) continue;
      const stem = w.slice(0, Math.max(4, w.length - 3));
      if (!stems.includes(stem)) stems.push(stem);
    }
    return stems;
  }
  function missingTitleStemsSi(text, act) {
    const t = String(text || "");
    return titleContentStemsSi(act).filter((k) => !t.includes(k));
  }
  // Counts written as words (ප්‍රදේශවාසීන් විස්සක්) are essential too.
  const NUMBER_WORD_STEMS_SI = ["එකක්", "දෙකක්", "තුනක්", "හතරක්", "පහක්",
    "හයක්", "හතක්", "අටක්", "නවයක්", "දහයක්", "එකොළහක්", "දොළහක්",
    "විස්සක්", "තිහක්", "හතළිහක්", "පනහක්", "හැටක්", "සියයක්", "දෙසියයක්"];
  function sourceNumberWordsSi(act) {
    act = act || {};
    const src = [act.descriptionSi, act.actionsSi, act.purposeSi,
      act.resultsSi].join(" ");
    return NUMBER_WORD_STEMS_SI.filter((k) => src.includes(k));
  }
  function missingNumberWordsSi(text, act) {
    const t = String(text || "");
    return sourceNumberWordsSi(act).filter((k) => !t.includes(k));
  }
  // Incomplete phrase: dangling postposition/connector, bare verb stem
  // (ලබා/බෙදා/දැනුවත්...), genitive tail, or too short to mean anything.
  const INCOMPLETE_END_SI = /(කින්|දී|සඳහා|වෙත|පිළිබඳ|පිලිබඳ|අතර|කරමින්|වෙමින්|මගින්|මඟින්|යටතේ|තුළ|හා|සහ|වෙනුවෙන්|උදෙසා|ගැන|ගේ|වන්ගේ|යන්ගේ|ලබා|බෙදා|දැනුවත්|විවෘත|ආරම්භ|පිරිසිදු|සිදු|කර)$/u;
  function isIncompletePhraseSi(text) {
    const t = String(text || "").replace(/\s+/g, " ").trim().replace(/[.!?]+$/, "");
    if (t.length < 15) return true;
    return INCOMPLETE_END_SI.test(t);
  }
  // Fuller original sentence(s) holding the essential numbers, from
  // the description/actions/purpose/title. Source text only.
  function fullerOriginalTextSi(act, numbers) {
    act = act || {};
    const gn = String(act.gnNameSi || act.gnDivision || "").trim();
    let best = "", bestScore = -1;
    const _extraFacts = [act.venueSi ? `පැවැත්වූ ස්ථානය ${act.venueSi}.` : "",
      act.participantCount ? `ඒ සඳහා ${act.participantCount} දෙනෙකු සහභාගී වුණා.` : "",
      act.participatingOfficersSi ? `සහභාගී වූ නිලධාරීන්: ${act.participatingOfficersSi}.` : ""]
      .filter(Boolean).join(" ");
    const fields = [[act.descriptionSi, 25], [act.actionsSi, 15],
      [act.purposeSi, 10], [act.resultsSi, 5],
      // Venue/count/officers as a fallback sentence holding the count,
      // so a clause that dropped it can be replaced without inventing.
      [_extraFacts, 20],
      [String(act.titleSi || act.title || "").split(/\s*[–—-]\s*/).slice(1).join(" - "), 0]];
    for (const [f, fieldBonus] of fields) {
      let raw = stripEmojis(String(f || "")).replace(/\s+/g, " ").trim();
      if (!raw) continue;
      raw = stripDivisionDatePrefix(raw, gn);
      const sents = raw.split(/(?<=[.!?])\s+/).filter((x) => x.trim().length >= 15);
      for (let i = 0; i < sents.length; i++) {
        // Single sentence, or it joined with the next when the count
        // sits in the following sentence. Score by how many essential
        // facts (numbers, title topic words, key nouns) it holds.
        for (const cand of [sents[i], (sents[i] + " " + (sents[i + 1] || "")).trim()]) {
          if (numbers && numbers.length && missingNumbersSi(cand, numbers).length) continue;
          if (cand.length > 320) continue;
          const score = fieldBonus + titleContentStemsSi(act)
              .filter((k) => cand.includes(k)).length * 12 +
            sourceKeyNounsSi(act).filter((k) => cand.includes(k)).length * 8 +
            Math.min(cand.length, 200) / 10;
          if (score > bestScore) { bestScore = score; best = cand; }
        }
      }
    }
    return best.trim();
  }
  function shortenNewsLine(text, act) {
    let t = toWrittenNewsStyle(text);
    // 35-60 preferred, up to ~80 (and beyond if the complete phrase
    // needs it): completeness over brevity. Font/crawl fitting in
    // fitNewsLineWithFont keeps the crawl end inside the slide.
    if (t.length <= NEWS_MAX_CHARS) return t;
    // Compress verbose filler only; no clause is removed.
    t = t.replace(/\s+විශේෂ\s+/g, " ").replace(/^විශේෂ\s+/u, "")
         .replace(/නිවැරදිව සිදු කරන ආකාරය පිළිබඳ\s*/u, "පිළිබඳ ")
         .replace(/සිදු කරන ආකාරය පිළිබඳ\s*/u, "පිළිබඳ ")
         .replace(/කරන ආකාරය පිළිබඳ\s*/u, "පිළිබඳ ");
    t = toWrittenNewsStyle(t);
    if (t.length <= NEWS_MAX_CHARS) return t;
    // No clause is dropped here: a leading agent/beneficiary clause
    // carries the organiser/beneficiary name, and tail-only keeping
    // dropped the subject/count. Both changed the meaning.
    return t; // complete meaning wins; builder fits font/crawl
  }
  function repairIncompleteEnding(text, act) {
    return shortenNewsLine(text);
  }
  // Subheading/sub-topic: says WHAT the programme is, short complete
  // noun phrase for the red bar. Never a spoken sentence.
  function repairSubheading(text) {
    let t = toWrittenNewsStyle(text);
    const rules = [[/දැනුවත්$/u, "දැනුවත් කිරීම"], [/ලබා$/u, "ලබා දීම"], [/බෙදා$/u, "බෙදා දීම"],
      [/විවෘත$/u, "විවෘත කිරීම"], [/ආරම්භ$/u, "ආරම්භ කිරීම"], [/පිරිසිදු$/u, "පිරිසිදු කිරීම"]];
    for (const [re, rep] of rules) if (re.test(t)) { t = t.replace(re, rep); break; }
    return t;
  }
  // Build the short written news line: prefer stored AI news line,
  // then title core, then description first sentence. Score for
  // 35-60 chars, written nominal ending, concrete numbers, and not
  // merely repeating the subheading.
  function buildShortNewsLine(act, rawNews) {
    act = act || {};
    // User correction 2026-12-16, this one programme only
    // (109/බී ඉහළගොඩ දකුණ, 2026-11-17, මැහුම් සමිතිය): exact news
    // line as given by the user. Kept exactly (2026-12-17).
    const gnText = String(act.gnNameSi || act.gnDivision || "");
    const topicText = String(act.pptxSubheadingSi || "") + " " +
      String(act.titleSi || act.title || "");
    if (String(act.date || "").startsWith("2026-11-17") &&
        gnText.includes("ඉහළගොඩ දකුණ") &&
        (topicText.includes("මැහුම් සමිතිය") || topicText.includes("මැහුම් සමිති"))) {
      return "මැහුම් සමිති සාමාජිකයින් දැනුවත් කිරීමේ වැඩසටහන";
    }
    const sub = repairSubheading(act.pptxSubheadingSi || "");
    const essential = essentialNumbersSi(act);
    const candidates = [];
    if (rawNews) candidates.push(String(rawNews));
    if (act.pptxNewsLineSi) candidates.push(String(act.pptxNewsLineSi));
    const titleCore = String(act.titleSi || act.title || "").split(/\s*[–—-]\s*/).slice(1).join(" - ");
    if (titleCore) candidates.push(titleCore);
    if (act.actionsSi) candidates.push(String(act.actionsSi).split(/(?<=[.!?])\s+/)[0]);
    const desc = extractCoreDescription(act);
    if (desc) candidates.push(desc.split(/(?<=[.!?])\s+/)[0]);
    // Fuller original fallback: the sentence that actually holds the
    // count/beneficiaries, so a lossy stored line can be outscored.
    const fuller = fullerOriginalTextSi(act, essential);
    if (fuller) candidates.push(fuller);
    let best = "", bestScore = -Infinity;
    candidates.forEach((c, idx) => {
      const t = shortenNewsLine(stripEmojis(c), act);
      if (!t || t.length < 15) return;
      let score = Math.max(0, 12 - idx * 4);
      if (t.length >= 35 && t.length <= NEWS_PREFERRED_CHARS) score += 40;
      else if (t.length > NEWS_PREFERRED_CHARS && t.length <= NEWS_MAX_CHARS) score += 34;
      else if (t.length > NEWS_MAX_CHARS && t.length <= 110) score += 14;
      else if (t.length >= 25 && t.length < 35) score += 25;
      if (WRITTEN_ENDING.test(t)) score += 30;
      // Essential facts dominate length: a complete 75-char line
      // beats a short line that dropped the count or beneficiaries.
      score += (essential.length - missingNumbersSi(t, essential).length) * 30;
      score -= missingNumbersSi(t, essential).length * 45;
      score -= missingKeyNounsSi(t, act).length * 12;
      score -= Math.min(missingTitleStemsSi(t, act).length, 3) * 20;
      score -= missingNumberWordsSi(t, act).length * 25;
      if (t.length > 110) score -= (t.length - 110) * 1.5;
      if (isIncompletePhraseSi(t)) score -= 70;
      if (/(ලබා දීම|බෙදා දීම|පිරිසිදු කිරීම|දැනුවත් කිරීම)$/u.test(t)) score += 8;
      if (/\sදීම$/u.test(t) && !/(ලබා|බෙදා) දීම$/u.test(t)) score -= 15;
      if (sub && t === sub) score -= 20;
      if (/(පැවැත්වුණා|කළා|දුන්නා|වුණා|කෙරුණා)$/u.test(t)) score -= 50;
      if (score > bestScore) { bestScore = score; best = t; }
    });
    if (!best) best = sub || "ප්‍රජා සංවර්ධන වැඩසටහන";
    return best;
  }
  function buildCompleteNewsLine(act, rawNews) {
    return buildShortNewsLine(act, rawNews);
  }
  // Fit inside white bar at crawl END: shrink font only if the short
  // line still exceeds 690pt (right edge would pass 934.9pt).
  function fitNewsLineWithFont(rawText, act) {
    let news = buildShortNewsLine(act || {}, rawText);
    const MIN_NEWS_PT = 12;
    let pt = 18;
    while (pt > MIN_NEWS_PT && measureSinhalaPt("✦ " + news, pt, false) > NEWS_MAX_WIDTH_PT) pt -= 0.5;
    if (measureSinhalaPt("✦ " + news, pt, false) > NEWS_MAX_WIDTH_PT) {
      // Still too wide at minimum font: remove only whole clauses
      // that carry no essential number and no key noun (agent /
      // purpose filler), checking completeness after each removal.
      // Never truncate mid-phrase and never drop the count.
      const essential = essentialNumbersSi(act || {});
      const clauses = news.split(/\s+(?=සහ\s|හා\s)/u);
      for (let i = 0; i < clauses.length && clauses.length > 1; i++) {
        const cand = clauses.filter((_, j) => j !== i).join(" ");
        if (/\d/.test(clauses[i])) continue;
        if (KEY_NOUN_STEMS_SI.some((k) => clauses[i].includes(k))) continue;
        if (isIncompletePhraseSi(cand)) continue;
        if (missingNumbersSi(cand, essential).length) continue;
        news = toWrittenNewsStyle(cand);
        break;
      }
      pt = 18;
      while (pt > MIN_NEWS_PT && measureSinhalaPt("✦ " + news, pt, false) > NEWS_MAX_WIDTH_PT) pt -= 0.5;
    }
    const textWidthPt = measureSinhalaPt("✦ " + news, pt, false);
    return { text: news, szHundredths: Math.round(pt * 100), fontPt: pt,
             textWidthPt, endLeftPt: NEWS_END_LEFT_PT,
             endRightPt: NEWS_END_LEFT_PT + textWidthPt, slideWPt: SLIDE_W_PT };
  }
  function fitNewsLineToWhiteBar(rawText, act) {
    return fitNewsLineWithFont(rawText, act).text;
  }

  function cleanProgramTitleAndNews(act) {

    // 1. Subheading: prefer AI-generated pptxSubheadingSi (fits red bar at full 20pt without shrinking!)

    let sub = stripEmojis(String(act.pptxSubheadingSi || "")).trim();

    if (!sub && act.aiPolished && act.titleSi) {

      const mDash = String(act.titleSi).split(/\s*[–—\-]\s*/);

      if (mDash.length >= 2) {

        sub = stripEmojis(mDash.slice(1).join(" - ")).trim();

      }

    }

    if (!sub) {

      const rawFirst = extractCoreDescription(act).split(/[.!?\n]/)[0].trim();

      // Complete first clause only (font shrinks to fit); never cut
      // the programme name mid-phrase to a fixed width.
      sub = rawFirst.split(/[,;]/)[0].trim() || rawFirst;

    }
    // 2026-12-16: never trim the subheading here. fitSubheadingToRedBar
    // shrinks the font so the complete words stay on the slide.

    sub = repairSubheading(sub);
    if (!sub) sub = act.categoryNameSi || "ප්‍රජා සංවර්ධන වැඩසටහන";



    // 2. News Line: short written TV-news style (35-60 preferred, up to ~80 to preserve facts), fits white bar at crawl end

    let news = stripEmojis(String(act.pptxNewsLineSi || "")).trim();

    if (!news) {

      const core = extractCoreDescription(act);

      news = core || sub;

    }

    news = buildCompleteNewsLine(act, news);



    return { subheading: sub, newsline: news };

  }



  function formatMonthSi(ym) {

    const [y, m] = String(ym || "").split("-");

    if (!y || !m) return ym;

    return `${y} ${MONTH_NAMES_SI[m] || m}`;

  }



  function fitSubheadingToRedBar(rawText) {

    let text = repairSubheading(String(rawText || "").replace(/\s+/g, " ").trim());

    if (!text) text = "ප්‍රජා සංවර්ධන වැඩසටහන";

    const MAX_RED_BAR_PT = 304; // Safe inner width inside red Parallelogram 10 (330pt box minus slanted edge padding)

    const MAX_PT = 20;

    const MIN_PT = 9; // shrink font before ever touching the words



    // Keep full 20pt whenever possible; ONLY reduce font size if text truly exceeds the red bar width

    let chosenPt = MAX_PT;

    const w20 = measureBoldSinhalaPt(text, MAX_PT);

    if (w20 > MAX_RED_BAR_PT) {

      chosenPt = Math.max(MIN_PT, Math.floor((MAX_PT * MAX_RED_BAR_PT) / w20));

      while (chosenPt > MIN_PT && measureBoldSinhalaPt(text, chosenPt) > MAX_RED_BAR_PT) {

        chosenPt -= 0.5;

      }

    }



    // Complete subheading words are never trimmed away; at MIN_PT a
    // normal programme name fits the red bar. Keeping the full text
    // preserves the programme type even for an unusually long name.



    return { text, szHundredths: Math.round(chosenPt * 100) };

  }



  function computePeriodLabelSi() {

    if (state.mode === "month") {

      const ms = Array.from(state.selectedMonths).sort();

      if (ms.length === 1) return formatMonthSi(ms[0]);

      if (ms.length > 1) return `${formatMonthSi(ms[0])} – ${formatMonthSi(ms[ms.length - 1])}`;

      return "සියලු මාස";

    }

    const s = state.startDate || "";

    const e = state.endDate || "";

    if (s && e) return `${s} සිට ${e} දක්වා`;

    return s || e || "තෝරාගත් කාල සීමාව";

  }



  function formatDateSiShort(dateStr) {

    const m = String(dateStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!m) return String(dateStr || "");

    const monthName = MONTH_NAMES_SI[m[2]] || m[2];

    return `${monthName} ${m[3]}`;

  }



  function sinhalaCardinalSi(n) {
    const ones = ["බින්දුව", "එක", "දෙක", "තුන", "හතර", "පහ", "හය", "හත", "අට", "නවය", "දහය", "එකොළහ", "දොළහ", "දහතුන", "දාහතර", "පහළොව", "දාසය", "දාහත", "දහඅට", "දහනවය"];
    const tensWord = { 2: "විස්ස", 3: "තිහ", 4: "හතළිහ", 5: "පනහ", 6: "හැට", 7: "හැත්තෑව", 8: "අසූව", 9: "අනූව" };
    const tensPrefix = { 2: "විසි", 3: "තිස්", 4: "හතළිස්", 5: "පනස්", 6: "හැට", 7: "හැත්තෑ", 8: "අසූ", 9: "අනූ" };
    if (!Number.isFinite(n) || n < 0) return String(n);
    if (n < 20) return ones[n];
    if (n < 100) { const tt = Math.floor(n / 10), r = n % 10; return r === 0 ? tensWord[tt] : tensPrefix[tt] + ones[r]; }
    if (n < 1000) { const h = Math.floor(n / 100), r = n % 100; const hw = h === 1 ? "එකසිය" : ones[h] + "සිය"; return r === 0 ? hw + "ය" : hw + " " + sinhalaCardinalSi(r); }
    return String(n);
  }

  function spokenDivisionSi(name) {
    return String(name || "").replace(/\//g, " ").replace(/\d+/g, (m) => sinhalaCardinalSi(parseInt(m, 10))).replace(/\s+/g, " ").trim();
  }

  function formatDateSiSpoken(dateStr, omitMonth) {

    const m = String(dateStr || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);

    if (!m) return String(dateStr || "");

    const monthName = MONTH_NAMES_SI[m[2]] || m[2];

    const dayNum = parseInt(m[3], 10);

    const DAY_ORDINAL_SI = ["පළමුවනදා","දෙවනදා","තුන්වනදා","හතරවනදා","පස්වනදා","හයවනදා","හත්වනදා","අටවනදා","නවවනදා","දසවනදා","එකොලොස්වනදා","දොළොස්වනදා","දහතුන්වනදා","දාහතරවනදා","පසළොස්වනදා","දහසයවනදා","දාහත්වනදා","දහඅටවනදා","දහනවවනදා","විසිවනදා","විසිඑක්වනදා","විසිදෙවනදා","විසිතුන්වනදා","විසිහතරවනදා","විසිපස්වනදා","විසිහයවනදා","විසිහත්වනදා","විසිඅටවනදා","විසිනවවනදා","තිස්වනදා","තිස්එක්වනදා"];
    const dayStr = DAY_ORDINAL_SI[dayNum - 1] || `${dayNum} වනදා`;

    return omitMonth ? dayStr : `${monthName} ${dayStr}`;

  }



  const VARIED_ENDINGS_INDEF = [

    { text: "පැවැත්වුණා.", tag: "pawathwuna" },

    { text: "ක්‍රියාත්මක වුණා.", tag: "kriyawuna" },

    { text: "සංවිධානය කෙරුණා.", tag: "sanwidhana_k" },

    { text: "ක්‍රියාත්මක කෙරුණා.", tag: "kriyak" },

    { text: "සිදු වුණා.", tag: "siduwuna" },

    { text: "සංවිධානය වුණා.", tag: "sanwidhana_w" }

  ];



  const VARIED_ENDINGS_DEF = [

    { text: "පැවැත්වුණා.", tag: "pawathwuna" },

    { text: "සංවිධානය කෙරුණා.", tag: "sanwidhana_k" },

    { text: "ක්‍රියාත්මක කෙරුණා.", tag: "kriyak" },

    { text: "ඉවර වුණා.", tag: "iwarawuna" }

  ];



  function pickVariedEnding(pool, seedIdx, lastTag) {

    for (let step = 0; step < pool.length; step++) {

      const cand = pool[(seedIdx + step) % pool.length];

      if (cand.tag !== lastTag) return cand;

    }

    return pool[seedIdx % pool.length];

  }



  function spokenRegisterSi(text) {

    let t = String(text || "");

    const rules = [

      [/සංවිධානය\s*කරන\s*ලදී/g, "සංවිධානය කළා"],

      [/පවත්වන\s*ලදී/g, "පැවැත්වුණා"],

      [/සිදු\s*කරන\s*ලදී/g, "කළා"],

      [/ලබා\s*දෙන\s*ලදී/g, "ලබා දුන්නා"],

      [/බෙදා\s*දෙන\s*ලදී/g, "බෙදා දුන්නා"],

      [/කරන\s*ලදී/g, "කළා"],

      [/දෙන\s*ලදී/g, "දුන්නා"],

      [/පැවැත්විණි/g, "පැවැත්වුණා"],

      [/ලැබිණි/g, "ලැබුණා"],

      [/පිරිනැමිණි/g, "පිරිනැමුණා"],

      [/ආරම්භ විණි/g, "ආරම්භ වුණා"],

      [/සිදු විණි/g, "සිදු වුණා"],

      [/අවසන් විණි/g, "අවසන් වුණා"],

      [/පිරිනමන\s*ලදී/g, "පිරිනැමුණා"],

      [/කෙරුණි/g, "කෙරුණා"],

      [/සිදු\s*විය/g, "සිදු වුණා"],

      [/අවසන්\s*විය/g, "අවසන් වුණා"],

      [/කළේය/g, "කළා"],

      [/(^|\s)විය(?=[\s.,]|$)/g, "$1වුණා"],

      [/ලදී(?=[\s.,]|$)/g, "දුන්නා"]

    ];

    for (const [re, rep] of rules) t = t.replace(re, rep);

    return t;

  }



  function polishBroadcastClause(rawText, seedIdx, lastTag) {

    let txt = stripEmojis(String(rawText || ""))

      .replace(/^\[[^\]]+\]\s*/, "")

      .replace(/\s*\n+\s*/g, " ")

      .replace(/^[✦●•\-*\s.,:;–—]+/, "")

      .replace(/[.!?]+$/, "")

      .trim();

    txt = spokenRegisterSi(txt);
    // 2026-12-16: "සාර්ථකව" was repeated for nearly every programme.
    // Keep it at most occasionally (every 5th clause), never consecutively.
    if (seedIdx % 5 !== 4 || lastTag === "sarthakawa") {
      txt = txt.replace(/සාර්ථකව\s+/g, "").replace(/\s+/g, " ").trim();
    }

    txt = txt

      .replace(/\s*\d{4}\s+(?:ජනවාරි|පෙබරවාරි|මාර්තු|අප්‍රේල්|මැයි|ජූනි|ජූලි|අගෝස්තු|සැප්තැම්බර්|ඔක්තෝබර්|ඔක්තෝම්බර්|නොවැම්බර්|දෙසැම්බර්)\s+\d{1,2}\s+වන\s+දින\s*/g, " ")

      .replace(/\s+/g, " ")

      .trim();

    if (!txt) {

      const pick = pickVariedEnding(VARIED_ENDINGS_INDEF, seedIdx, lastTag);

      return { text: `ප්‍රජා සංවර්ධන වැඩසටහනක් ${pick.text}`, tag: pick.tag };

    }



    // 1. Action-matched natural Sri Lankan TV news verbs (fixes awkward "විවෘත කිරීම සිදු කෙරුණා" etc.)

    const actionRules = [

      { re: /විවෘත\s*කිරීම(?:\s*(?:සිදු\s*කෙරුණා|සිදු\s*කරන\s*ලදී|සිදු\s*විය))?$/, rep: "විවෘත කෙරුණා.", tag: "open" },

      { re: /ආරම්භ\s*කිරීම(?:\s*(?:සිදු\s*කෙරුණා|සිදු\s*කරන\s*ලදී|සිදු\s*විය))?$/, rep: "ආරම්භ කෙරුණා.", tag: "start" },

      { re: /බෙදා\s*දීම(?:\s*(?:සිදු\s*කෙරුණා|සිදු\s*කරන\s*ලදී|සිදු\s*විය))?$/, rep: lastTag === "beda" ? "පිරිනැමුණා." : "බෙදා දුන්නා.", tag: lastTag === "beda" ? "piri" : "beda" },

      { re: /ලබා\s*දීම(?:\s*(?:සිදු\s*කෙරුණා|සිදු\s*කරන\s*ලදී|සිදු\s*විය))?$/, rep: lastTag === "laba" ? "පිරිනැමුණා." : "ලබා දුන්නා.", tag: lastTag === "laba" ? "piri" : "laba" },

      { re: /පිරිනැමීම(?:\s*(?:සිදු\s*කෙරුණා|සිදු\s*කරන\s*ලදී))?$/, rep: "පිරිනැමුණා.", tag: "piri" },

      { re: /සහය(?:ෝගය)?\s*දැක්වීම(?:\s*(?:සිදු\s*කෙරුණා|සිදු\s*කරන\s*ලදී))?$/, rep: "සහයෝගය ලබා දුන්නා.", tag: "support" },

      { re: /(?:සවි|ස්ථාපනය|පිහිටුව)\s*කිරීම(?:\s*සිදු\s*කෙරුණා)?$/, rep: "ස්ථාපිත කෙරුණා.", tag: "install" },

      { re: /පරීක්ෂා\s*කිරීම(?:\s*සිදු\s*කෙරුණා)?$/, rep: "පරීක්ෂාවට ලක් කෙරුණා.", tag: "inspect" },

      { re: /සංවිධානය(?:\s*කිරීම)?(?:\s*සිදු\s*කෙරුණා)?$/, rep: "සංවිධානය කෙරුණා.", tag: "sanwidhana_k" },

      { re: /පිරිසිදු\s*කිරීම(?:\s*සිදු\s*කෙරුණා)?$/, rep: lastTag === "clean" ? "පිරිසිදු කෙරුණා." : "පිරිසිදු කළා.", tag: "clean" },

      { re: /දැනුවත්\s*කිරීම(?:\s*සිදු\s*කෙරුණා)?$/, rep: "දැනුවත් කෙරුණා.", tag: "aware" },

      { re: /පැ[ලළ]\s*සිටුවීම(?:\s*සිදු\s*කෙරුණා)?$/, rep: "පැළ සිටුවීමේ වැඩසටහනක් ක්‍රියාත්මක වුණා.", tag: "kriyawuna" }

    ];

    for (const r of actionRules) {

      if (r.re.test(txt)) {

        return { text: txt.replace(r.re, r.rep), tag: r.tag };

      }

    }



    // 2. Replace monotonous repetitive "සිදු කෙරුණා" / "සිදු කරන ලදී" endings with rich varied TV broadcast verbs

    const monoTailRe = /\s+(?:සිදු\s*කෙරුණා|සිදු\s*කරන\s*ලදී|පවත්වන\s*ලදී|පැවැත්වුණා|පැවැත්විණි|ක්‍රියාත්මක\s*වුණා|ක්‍රියාත්මක\s*කෙරුණා|සංවිධානය\s*කෙරුණා)$/;

    if (monoTailRe.test(txt)) {

      const stem = txt.replace(monoTailRe, "").trim();

      if (!stem) {

        const pick = pickVariedEnding(VARIED_ENDINGS_INDEF, seedIdx, lastTag);

        return { text: `ප්‍රජා සංවර්ධන වැඩසටහනක් ${pick.text}`, tag: pick.tag };

      }

      const isDefinite = /(?:වැඩසටහන|ශ්‍රමදානය|සායනය|පුහුණුව|රැස්වීම|සැමරුම|පිංකම|පින්කම|තරගාවලිය|වැඩමුළුව)$/.test(stem);

      const isIndef = /(?:වැඩසටහනක්|ශ්‍රමදානයක්|සායනයක්|පුහුණුවක්|රැස්වීමක්|සැමරුමක්|පිංකමක්|පින්කමක්|තරගාවලියක්|වැඩමුළුවක්|වැඩසටහන්|ශ්‍රමදාන)$/.test(stem);

      if (isDefinite || isIndef) {

        const pick = pickVariedEnding(isDefinite ? VARIED_ENDINGS_DEF : VARIED_ENDINGS_INDEF, seedIdx, lastTag);

        return { text: `${stem} ${pick.text}`, tag: pick.tag };

      }

      // If it already has a distinct natural ending different from lastTag, keep it

      if (!/සිදු\s*කෙරුණා$/.test(txt)) {

        const tag = txt.slice(-8);

        if (tag !== lastTag) return { text: txt + ".", tag };

      }

      const pick = pickVariedEnding(VARIED_ENDINGS_INDEF, seedIdx, lastTag);

      return { text: `${stem} ${pick.text}`, tag: pick.tag };

    }



    // 3. Keep other genuinely distinct natural Sinhala finite verbs (දුන්නා, පිරිනැමුණා, විවෘත කෙරුණා, කළා, විය, etc.)

    const distinctFinite = /(පිරිනැමුණා|බෙදා\s*දුන්නා|ලබා\s*දුන්නා|කෙරුණා|පැවැත්වුවා|වුණා|කළා|දුන්නා|ගත්තා|තැබුවා)$/;

    if (distinctFinite.test(txt)) {

      return { text: txt + ".", tag: txt.slice(-8) };

    }



    // 4. Clean dangling nominalizers (පැවැත්වීම / සිදු කිරීම / ක්‍රියාත්මක කිරීම) and add a varied broadcast verb

    let cleanStem = txt.replace(/(?:පැවැත්වීම|පැවැත්විම|සිදු\s*කිරීම|සිදු\s*කිරිම|ක්‍රියාත්මක\s*කිරීම|ක්‍රියාත්මක\s*කිරිම)$/, "").trim();

    cleanStem = cleanStem.replace(/ශ්‍රමදාන$/, "ශ්‍රමදානයක්").replace(/වැඩටහන$/, "වැඩසටහනක්").replace(/(?:දීමේ|කිරීමේ)$/, "$& වැඩසටහනක්");

    const isDef = /(?:වැඩසටහන|ශ්‍රමදානය|සායනය|පුහුණුව|රැස්වීම|සැමරුම|පිංකම|පින්කම|තරගාවලිය|වැඩමුළුව)$/.test(cleanStem);

    const pick = pickVariedEnding(isDef ? VARIED_ENDINGS_DEF : VARIED_ENDINGS_INDEF, seedIdx, lastTag);

    return { text: `${cleanStem} ${pick.text}`, tag: pick.tag };

  }



  function buildNewsScriptItems(activities) {

    const groups = [];

    const groupMap = new Map();

    activities.forEach((act) => {

      const gn = String(act.gnNameSi || act.gnDivision || "වෙනත්").trim();

      if (state.sortBy === "division") {

        if (!groupMap.has(gn)) {

          const g = { gn, items: [] };

          groupMap.set(gn, g);

          groups.push(g);

        }

        groupMap.get(gn).items.push(act);

      } else {

        const last = groups[groups.length - 1];

        if (last && last.gn === gn) last.items.push(act);

        else groups.push({ gn, items: [act] });

      }

    });



    const connectors = ["ඊට අමතරව", "ඒ වගේම", "ඊළඟට", "තවත් වැඩසටහනක් විදිහට"];

    let lastEndingTag = "";

    let sentenceCounter = 0;



    return groups.map((grp, gIdx) => {

      const summaryParts = [];

      const sentences = [];

      let prevDate = "";

      let prevYM = "";



      // Sort items chronologically within the division for natural Sri Lankan TV news storytelling

      const sortedItems = [...grp.items].sort((a, b) => String(a.date || "").localeCompare(String(b.date || "")));



      sortedItems.forEach((act, pIdx) => {

        const defaults = cleanProgramTitleAndNews(act);

        const edit = state.edits[act.id] || defaults;

        const dStr = String(act.date || act.activityDate || "").trim();

        const ym = dStr.slice(0, 7);

        const shortDate = formatDateSiShort(dStr);

        const spokenDate = formatDateSiSpoken(dStr, pIdx > 0 && ym && ym === prevYM);



        summaryParts.push(`${shortDate ? shortDate + " – " : ""}${edit.subheading}`);



        const userEdited = Boolean(state.edits[act.id] && state.edits[act.id].newsline && state.edits[act.id].newsline !== defaults.newsline);



        // Choose the highest-quality clause: user edit > AI
        // newsScriptClauseSi > AI descriptionSi body > core desc.
        // Validation (2026-12-17): an AI clause that dropped an
        // essential number / key noun from the original description
        // or title, or ends incomplete, is replaced by the fuller
        // original cleaned text so the spoken script keeps the
        // count, beneficiaries, place and programme type. A user
        // edit is always respected exactly as typed.

        let body = "";

        if (userEdited) {

          body = String(state.edits[act.id].newsline).trim();

        } else if (act.newsScriptClauseSi && String(act.newsScriptClauseSi).trim().length >= 12) {

          body = String(act.newsScriptClauseSi).trim();

          const essential = essentialNumbersSi(act);
          const lossy = missingNumbersSi(body, essential).length > 0 ||
            missingKeyNounsSi(body, act).length >= 1 ||
            missingTitleStemsSi(body, act).length > 0 ||
            missingNumberWordsSi(body, act).length > 0 ||
            isIncompletePhraseSi(body);
          if (lossy) {
            const fuller = fullerOriginalTextSi(act, essential);
            if (fuller && !isIncompletePhraseSi(fuller) &&
                !missingNumbersSi(fuller, essential).length) {
              body = fuller;
            } else if (act.descriptionSi) {
              body = stripDivisionDatePrefix(act.descriptionSi, grp.gn);
            }
          }

        } else if (act.aiPolished && act.descriptionSi) {

          body = stripDivisionDatePrefix(act.descriptionSi, grp.gn);

        } else {

          body = extractCoreDescription(act);

        }



        if (grp.gn && body.startsWith(grp.gn)) {

          body = body.slice(grp.gn.length).replace(/^[\s.,\-–—:]+/, "").trim();

        }

        if (!userEdited) {

          body = stripDivisionDatePrefix(body, grp.gn).replace(/^මෙහිදී\s+/, "").trim();

        }

        if (!userEdited) {

          // Keep whole sentences only, never slice mid-phrase. The
          // first sentence is kept, plus any later sentence that
          // holds an essential number the first one lacks; only
          // non-essential trailing sentences are left out.
          const sents = body.split(/(?<=[.!?])\s+/).filter(Boolean);
          if (sents.length > 1 && sents[0].length >= 25) {
            const essential = essentialNumbersSi(act);
            const kept = [sents[0]];
            for (const extra of sents.slice(1)) {
              const keptText = kept.join(" ");
              if ((missingNumbersSi(keptText, essential).length &&
                    numbersInSi(extra).some((n) => essential.includes(n))) ||
                  (missingNumberWordsSi(keptText, act).length &&
                    NUMBER_WORD_STEMS_SI.some((k) => extra.includes(k)))) {
                kept.push(extra);
              }
            }
            body = kept.join(" ");
          }

        }



        const polished = polishBroadcastClause(body, sentenceCounter++, lastEndingTag);

        lastEndingTag = polished.tag;

        const clause = polished.text;



        const cleanGn = grp.gn.replace(/\s*\/\s*/g, "/");

        const divDisplay = spokenDivisionSi(cleanGn.endsWith("වසම") ? cleanGn : `${cleanGn} වසම`);



        if (pIdx === 0) {

          // Rotate natural Sri Lankan TV news anchor lead-ins (varying division at start vs after date!)

          const styleIdx = gIdx % 5;

          if (!spokenDate) {

            sentences.push(`${divDisplay}ේදී ${clause}`);

          } else if (styleIdx === 0) {

            sentences.push(`${divDisplay}ේදී ${spokenDate} ${clause}`);

          } else if (styleIdx === 1) {

            sentences.push(`${spokenDate} ${divDisplay}ේදී ${clause}`);

          } else if (styleIdx === 2) {

            sentences.push(`${divDisplay}ේ ${spokenDate} ${clause}`);

          } else if (styleIdx === 3) {

            sentences.push(`${spokenDate} ${divDisplay} තුළ ${clause}`);

          } else if (!clause.includes("ප්‍රජා සංවර්ධන සභා")) {

            sentences.push(`${divDisplay}ේ ප්‍රජා සංවර්ධන සභාවේ මැදිහත්වීමෙන් ${spokenDate} ${clause}`);

          } else {

            sentences.push(`${divDisplay}ේදී ${spokenDate} ${clause}`);

          }

        } else if (dStr && dStr === prevDate) {

          sentences.push(`එදිනම ${clause}`);

        } else {

          const conn = connectors[(pIdx - 1) % connectors.length];

          const datePart = spokenDate ? ` ${spokenDate}` : "";

          sentences.push(`${conn}${datePart} ${clause}`);

        }

        prevDate = dStr;

        prevYM = ym;

      });



      const info = resolveDivision4u(grp.gn);

      const groupKey = state.sortBy === "division" ? info.key : `${info.key}__${gIdx}`;

      const defaultVoiceover = sentences.join(" ");

      const scriptKey = `${info.key}::${sortedItems.map((i) => i.id || "").filter(Boolean).sort().join(",")}`;
      const override = state.scriptOverrides && (state.scriptOverrides[scriptKey] !== undefined ? state.scriptOverrides[scriptKey] : state.scriptOverrides[groupKey]);

      const suggestedFile = window.CDCPptxAudio

        ? window.CDCPptxAudio.suggestAudioFileName(gIdx + 1, info)

        : `${String(gIdx + 1).padStart(2, "0")}_${info.key}.wav`;

      return {

        num: gIdx + 1,

        groupKey,

        scriptKey,

        info,

        gn: grp.gn,

        name: grp.gn,

        items: sortedItems,

        sentences,

        summary: summaryParts.join(" | "),

        defaultVoiceover,

        voiceover: override !== undefined ? override : defaultVoiceover,

        suggestedFile,

        programCount: sortedItems.length,

        aiCount: sortedItems.filter((x) => x.aiPolished).length

      };

    });

  }



  async function downloadNewsScriptDocx(periodLabel, scriptItems) {

    const JSZip = await loadJSZip();

    const zip = new JSZip();



    const docTitle = `CDC ${periodLabel} — ප්‍රවෘත්ති නිවේදන පිටපත් (News Voiceover Scripts)`;

    const docSub = "අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය | ප්‍රජා සංවර්ධන සභා (CDC) වැඩසටහන් | ප්‍රවෘත්ති නිවේදන ශෛලිය";



    const makePara = (text, opts) => {

      const align = opts.align ? `<w:jc w:val="${opts.align}"/>` : "";

      const spacing = `<w:spacing w:before="${opts.before || 0}" w:after="${opts.after || 120}"${opts.line ? ` w:line="${opts.line}" w:lineRule="auto"` : ""}/>`;

      const bold = opts.bold ? "<w:b/><w:bCs/>" : "";

      const italic = opts.italic ? "<w:i/><w:iCs/>" : "";

      const color = opts.color ? `<w:color w:val="${opts.color}"/>` : "";

      const sz = opts.sz || 24;

      return (

        `<w:p>` +

        `<w:pPr>${align}${spacing}</w:pPr>` +

        `<w:r>` +

        `<w:rPr><w:rFonts w:ascii="Iskoola Pota" w:hAnsi="Iskoola Pota" w:cs="Iskoola Pota"/>${bold}${italic}${color}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr>` +

        `<w:t xml:space="preserve">${escapeXml(text)}</w:t>` +

        `</w:r>` +

        `</w:p>`

      );

    };



    const bodyParts = [

      makePara(docTitle, { align: "center", sz: 40, bold: true, color: "0F172A", before: 0, after: 100 }),

      makePara(docSub, { align: "center", sz: 24, italic: true, color: "475569", before: 0, after: 260 })

    ];



    scriptItems.forEach((item) => {

      bodyParts.push(

        makePara(`${item.num}. ${item.name}`, { sz: 26, bold: true, color: "0E7490", before: 200, after: 60 }),

        makePara(item.summary, { sz: 21, bold: true, color: "64748B", before: 0, after: 80 }),

        makePara(item.voiceover, { sz: 24, color: "1E293B", before: 40, after: 220, line: 300 })

      );

    });



    const contentTypesXml =

      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +

      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +

      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +

      `<Default Extension="xml" ContentType="application/xml"/>` +

      `<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>` +

      `</Types>`;



    const rootRelsXml =

      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +

      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +

      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>` +

      `</Relationships>`;



    const docRelsXml =

      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +

      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>`;



    const documentXml =

      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +

      `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">` +

      `<w:body>` +

      bodyParts.join("") +

      `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>` +

      `</w:body>` +

      `</w:document>`;



    zip.file("[Content_Types].xml", contentTypesXml);

    zip.file("_rels/.rels", rootRelsXml);

    zip.file("word/_rels/document.xml.rels", docRelsXml);

    zip.file("word/document.xml", documentXml);



    const blob = await zip.generateAsync({

      type: "blob",

      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",

      compression: "DEFLATE"

    });



    const baseName = computeSuggestedFileName().replace(/\.pptx$/i, "").replace(/^CDC_Presentation_/, "CDC_News_Script_");

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = `${baseName}.docx`;

    document.body.appendChild(a);

    a.click();

    setTimeout(() => {

      document.body.removeChild(a);

      URL.revokeObjectURL(url);

    }, 2000);

  }



  function downloadNewsScriptTxt(periodLabel, scriptItems) {

    const lines = [

      `CDC ${periodLabel} — ප්‍රවෘත්ති නිවේදන පිටපත් (News Voiceover Scripts)`,

      `අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසය | ප්‍රජා සංවර්ධන සභා (CDC) වැඩසටහන්`,

      "=".repeat(64),

      ""

    ];

    scriptItems.forEach((item) => {

      lines.push(`${item.num}. ${item.name}`);

      lines.push(`[${item.summary}]`);

      lines.push(item.voiceover);

      lines.push("");

    });

    const blob = new Blob(["\uFEFF" + lines.join("\n")], { type: "text/plain;charset=utf-8" });

    const baseName = computeSuggestedFileName().replace(/\.pptx$/i, "").replace(/^CDC_Presentation_/, "CDC_News_Script_");

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = `${baseName}.txt`;

    document.body.appendChild(a);

    a.click();

    setTimeout(() => {

      document.body.removeChild(a);

      URL.revokeObjectURL(url);

    }, 2000);

  }



  function getActivities() {

    const appData = window.pssApp && window.pssApp.data && Array.isArray(window.pssApp.data.activities) ? window.pssApp.data.activities : null;

    const globalData = window.PSS_DATA && Array.isArray(window.PSS_DATA.activities) ? window.PSS_DATA.activities : null;

    return appData || globalData || [];

  }



  let _savedTtsKeys = "";

  let _savedTtsVoice = "Leda";

  let _savedTtsModel = "gemini-3.8-flash-tts";

  try {

    _savedTtsKeys = localStorage.getItem("cdc_gemini_tts_keys_v1") || "";

    _savedTtsVoice = localStorage.getItem("cdc_gemini_tts_voice_v2") || "Leda";

    _savedTtsModel = localStorage.getItem("cdc_gemini_tts_model_v2") || "gemini-3.8-flash-tts";

    if (_savedTtsModel === "gemini-2.5-flash-preview-tts" || _savedTtsModel === "gemini-2.5-flash-tts" || _savedTtsModel === "gemini-2.5-pro-preview-tts" || _savedTtsModel === "gemini-2.5-pro-tts") _savedTtsModel = "gemini-3.8-flash-tts";

  } catch (_) {}



  // State for the new tab

  const state = {

    mode: "month", // "month" | "range"

    selectedMonths: new Set(),

    startDate: "",

    endDate: "",

    selectedDivision: "__ALL__",

    searchText: "",

    includeIntroBlackSlide: true,

    includeProgressSlides: true, // append monthly + cumulative progress slides at the end

    includeDivTitles: true,

    includeTitleSwoosh: true,

    slideDurationSec: 8,

    sortBy: "division", // "division" | "date"

    maxPhotosPerSlide: 5,

    fileName: "",

    excludedIds: new Set(),

    edits: {}, // { [actId]: { subheading, newsline } }

    scriptOverrides: (() => { try { return JSON.parse(localStorage.getItem("cdc_script_overrides_v1") || "{}"); } catch (_) { return {}; } })(), // { [scriptKey]: customVoiceoverText }

    audioMode: "upload", // "upload" | "auto"

    divisionAudios: {}, // { [groupKey]: analyzedAudioEntry }

    excludedAudioKeys: new Set(), // groupKeys whose loaded audio is left out of the PPTX

    unmatchedAudios: [], // [{ id, fileName, arrayBuffer, size }]

    ttsApiKeys: _savedTtsKeys,

    ttsModel: _savedTtsModel,

    ttsVoice: _savedTtsVoice,

    ttsStylePrompt: "",

    isTtsGenerating: false,

    ttsCancelRequested: false,

    templateBuffer: null,

    isGenerating: false,

    cancelRequested: false

  };



  let _audioUI = null;

  function getAudioUI() {

    if (!_audioUI && window.CDCPptxAudioUI) {

      _audioUI = window.CDCPptxAudioUI.createController({

        state,

        getActiveGroups: () => buildNewsScriptItems(getFilteredActivities(false)),

        refreshTabUI: () => refreshTabUI(),

        flushScriptEdits: () => flushScriptEdits(),

        openScriptEditor: (scriptKey, groupKey) => openNewsScriptModal(scriptKey, groupKey),

        loadJSZip

      });

    }

    return _audioUI;

  }



  function loadJSZip() {

    if (typeof window.JSZip === "function") return Promise.resolve(window.JSZip);

    return new Promise((resolve, reject) => {

      let idx = 0;

      function tryNext() {

        if (idx >= JSZIP_CDNS.length) {

          reject(new Error("JSZip library load failed"));

          return;

        }

        const s = document.createElement("script");

        s.src = JSZIP_CDNS[idx++];

        s.async = true;

        s.onload = () => (typeof window.JSZip === "function" ? resolve(window.JSZip) : tryNext());

        s.onerror = () => tryNext();

        document.head.appendChild(s);

      }

      tryNext();

    });

  }




  // ===== Original fonts, embedded from the user's own device =====
  // The template look is the original one: legacy 4u-Ananda / 4u-Emanee +
  // Iskoola Pota, original sizes and encoding (the Noto/Unicode change was
  // reverted at the user's request). Those faces are copyright with no
  // licence we can host them under, and putting font files in this public
  // repo would be redistribution -- so no font file is hosted here.
  // Instead the user picks the font files already on his own computer once;
  // they are kept only in this browser's IndexedDB (never uploaded) and
  // embedded into the generated PPTX as EOT .fntdata parts (the format
  // PowerPoint itself writes), honouring each font's OS/2 fsType: a font
  // marked restricted / bitmap-only is refused. No fonts picked = the PPTX
  // is generated exactly as before, without embedding.
  const PPTX_FONT_SLOTS = ["4u-Ananda", "4u-Emanee", "Iskoola Pota"];
  async function fetchBase64Bytes(url, version) {
    const resp = await fetch(url + "?v=" + (version || "20261211fonts1"));
    if (!resp.ok) throw new Error(`Asset load failed ${url} (${resp.status})`);
    const bin = atob((await resp.text()).replace(/\s+/g, ""));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  // 2026-12-17 woosh v2: soft-onset swoosh only. The template swoosh burst
  // (the "doa/tos" hit) must NEVER be used as a fallback. Try the page-relative
  // asset path, then the dist/root alternates (admin page may be served from
  // either), with a fresh cache-bust version so a cached soft-v1 copy is not
  // reused. Validate the bytes really are an MP3 (guards an HTML error page
  // served with 200). Returns null if every path fails; the caller then omits
  // the woosh entirely and warns in the Done message.
  const WOOSH_SOFT_VERSION = "20261217woosh2";
  async function fetchSoftSwooshBytes() {
    const paths = [
      "assets/cdc-title-swoosh-soft.mp3.b64",
      "dist/assets/cdc-title-swoosh-soft.mp3.b64",
      "../assets/cdc-title-swoosh-soft.mp3.b64"
    ];
    for (const path of paths) {
      try {
        const bytes = await fetchBase64Bytes(path, WOOSH_SOFT_VERSION);
        const isMp3 = bytes.length > 10000 &&
          ((bytes[0] === 0x49 && bytes[1] === 0x44 && bytes[2] === 0x33) || // "ID3"
           (bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0)); // MPEG frame sync
        if (isMp3) return bytes;
        console.warn("[CDC PPTX Tab] Woosh asset not MP3, trying next path:", path, bytes.length);
      } catch (err) {
        console.warn("[CDC PPTX Tab] Woosh asset load failed, trying next path:", path, err && err.message);
      }
    }
    return null;
  }
  function fontIdb(mode, fn) {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) { reject(new Error("no idb")); return; }
      const req = indexedDB.open("cdc_pptx_fonts_v1", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("fonts", { keyPath: "typeface" });
      req.onerror = () => reject(req.error);
      req.onsuccess = () => {
        const tx = req.result.transaction("fonts", mode);
        const r = fn(tx.objectStore("fonts"));
        tx.oncomplete = () => resolve(r && r.result);
        tx.onerror = () => reject(tx.error);
      };
    });
  }
  // Read the bits of a TrueType file we need: family/style/full/version names,
  // panose, weight, fsType embedding permission, unicode/codepage ranges.
  function parseTtf(bytes) {
    const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const tag = (o) => String.fromCharCode(bytes[o], bytes[o + 1], bytes[o + 2], bytes[o + 3]);
    const sfnt = v.getUint32(0);
    if (sfnt !== 0x00010000 && tag(0) !== "true") throw new Error("TrueType (.ttf) ගොනුවක් නෙවෙයි");
    const tables = {};
    const n = v.getUint16(4);
    for (let i = 0; i < n; i++) {
      const o = 12 + i * 16;
      tables[tag(o)] = { off: v.getUint32(o + 8), len: v.getUint32(o + 12) };
    }
    if (!tables["OS/2"] || !tables.head || !tables.name) throw new Error("font ගොනුව අසම්පූර්ණයි");
    const os2 = tables["OS/2"].off, head = tables.head.off, nm = tables.name.off;
    const names = {};
    const count = v.getUint16(nm + 2), storage = nm + v.getUint16(nm + 4);
    for (let i = 0; i < count; i++) {
      const o = nm + 6 + i * 12;
      const platform = v.getUint16(o), id = v.getUint16(o + 6);
      const len = v.getUint16(o + 8), off = storage + v.getUint16(o + 10);
      if (![1, 2, 4, 5, 13, 16].includes(id) || (names[id] && platform !== 3)) continue;
      let s = "";
      if (platform === 3 || platform === 0) { for (let j = 0; j + 1 < len; j += 2) s += String.fromCharCode(v.getUint16(off + j)); }
      else { for (let j = 0; j < len; j++) s += String.fromCharCode(bytes[off + j]); }
      if (s.trim()) names[id] = s.trim();
    }
    return {
      family: names[16] || names[1] || "", style: names[2] || "Regular",
      full: names[4] || names[1] || "", version: names[5] || "", licence: names[13] || "",
      panose: Array.from(bytes.slice(os2 + 32, os2 + 42)),
      weight: v.getUint16(os2 + 4), fsType: v.getUint16(os2 + 8),
      italic: (v.getUint16(head + 44) & 2) ? 1 : 0,
      checkSumAdjustment: v.getUint32(head + 8),
      unicodeRanges: [0, 1, 2, 3].map((i) => v.getUint32(os2 + 42 + i * 4)),
      codePageRanges: tables["OS/2"].len >= 86 ? [v.getUint32(os2 + 78), v.getUint32(os2 + 82)] : [0, 0]
    };
  }
  function fsTypeAllowsEmbedding(fsType) {
    return !(fsType & 0x0002) && !(fsType & 0x0200); // restricted / bitmap-only
  }
  // Uncompressed EOT v0x00020001 around the full TTF, as PowerPoint writes.
  function eotWrap(ttf, m) {
    const parts = [];
    const u16 = (x) => { const b = new Uint8Array(2); new DataView(b.buffer).setUint16(0, x, true); parts.push(b); };
    const u32 = (x) => { const b = new Uint8Array(4); new DataView(b.buffer).setUint32(0, x >>> 0, true); parts.push(b); };
    u32(ttf.length); u32(0x00020001); u32(0);
    parts.push(new Uint8Array(m.panose));
    parts.push(new Uint8Array([1, m.italic])); // charset DEFAULT, italic
    u32(m.weight); u16(m.fsType); u16(0x504C);
    m.unicodeRanges.forEach(u32); m.codePageRanges.forEach(u32);
    u32(m.checkSumAdjustment); [0, 0, 0, 0].forEach(u32); u16(0);
    [m.family, m.style, m.version, m.full].forEach((s) => {
      const b = new Uint8Array(String(s || "").length * 2);
      const dv = new DataView(b.buffer);
      for (let i = 0; i < String(s || "").length; i++) dv.setUint16(i * 2, String(s).charCodeAt(i), true);
      u16(b.length); parts.push(b); u16(0);
    });
    u16(0); // no root string
    parts.push(ttf);
    const bodyLen = parts.reduce((a, b) => a + b.length, 0);
    const out = new Uint8Array(bodyLen + 4);
    new DataView(out.buffer).setUint32(0, bodyLen + 4, true);
    let o = 4; parts.forEach((b) => { out.set(b, o); o += b.length; });
    return out;
  }
  async function loadLocalEmbeddedFonts() {
    try {
      const rows = (await fontIdb("readonly", (s) => s.getAll())) || [];
      return PPTX_FONT_SLOTS.map((t) => rows.find((r) => r.typeface === t)).filter(Boolean)
        .filter((r) => fsTypeAllowsEmbedding(r.meta.fsType))
        .map((r) => ({ typeface: r.typeface, meta: r.meta, bytes: eotWrap(new Uint8Array(r.bytes), r.meta) }));
    } catch (_) { return []; }
  }
  async function refreshFontSlotStatus() {
    let rows = [];
    try { rows = (await fontIdb("readonly", (s) => s.getAll())) || []; } catch (_) {}
    PPTX_FONT_SLOTS.forEach((t, i) => {
      const el = document.getElementById(`cdcFontStatus${i}`);
      if (!el) return;
      const r = rows.find((x) => x.typeface === t);
      el.innerHTML = r
        ? `<span style="color:#15803d;font-weight:700;">සුරැකුණා ✓</span> ${r.fileName} (${Math.round(r.bytes.byteLength / 1024)} KB)${r.meta.family && r.meta.family !== t ? ` <span style="color:#b45309;">— ගොනුවේ නම: ${r.meta.family}</span>` : ""}`
        : `<span style="color:#64748b;">තෝරා නැහැ — මේ font එක embed වෙන්නේ නැහැ</span>`;
      const del = document.getElementById(`cdcFontRemove${i}`);
      if (del) del.style.display = r ? "" : "none";
    });
  }
  function bindFontSlotEvents(sec) {
    // Defensive: the font card must never be able to kill the whole tab.
    // (2026-12-11 bug: refreshTabUI called this with an undefined `sec`,
    //  so every refresh threw before the audio/preview tables rendered.)
    try {
    sec = sec || document.getElementById(`view-${TAB_ID}`) || document;
    if (sec.dataset && sec.dataset.cdcFontsBound) { refreshFontSlotStatus(); return; }
    if (sec.dataset) sec.dataset.cdcFontsBound = "1";
    PPTX_FONT_SLOTS.forEach((t, i) => {
      const input = sec.querySelector(`#cdcFontInput${i}`);
      const pick = sec.querySelector(`#cdcFontPick${i}`);
      const del = sec.querySelector(`#cdcFontRemove${i}`);
      if (pick && input) pick.addEventListener("click", () => input.click());
      if (del) del.addEventListener("click", async () => {
        try { await fontIdb("readwrite", (s) => s.delete(t)); } catch (_) {}
        refreshFontSlotStatus();
      });
      if (input) input.addEventListener("change", async () => {
        const file = input.files && input.files[0];
        input.value = "";
        if (!file) return;
        const el = document.getElementById(`cdcFontStatus${i}`);
        try {
          const bytes = new Uint8Array(await file.arrayBuffer());
          const meta = parseTtf(bytes);
          if (!fsTypeAllowsEmbedding(meta.fsType)) {
            if (el) el.innerHTML = `<span style="color:#b91c1c;font-weight:700;">මේ font එක embed කරන්න එහි නිර්මාතෘ අවසර දීලා නැහැ (fsType) — සුරැකුණේ නැහැ</span>`;
            return;
          }
          await fontIdb("readwrite", (s) => s.put({ typeface: t, fileName: file.name, meta, bytes: bytes.buffer }));
          refreshFontSlotStatus();
        } catch (e) {
          if (el) el.innerHTML = `<span style="color:#b91c1c;font-weight:700;">ගොනුව කියවන්න බැරි වුණා: ${e.message || e}</span>`;
        }
      });
    });
    refreshFontSlotStatus();
    } catch (e) { console.warn("[CDC PPTX] font card:", e); }
  }

  async function loadTemplateBuffer() {

    if (state.templateBuffer) return state.templateBuffer;

    const resp = await fetch(TEMPLATE_URL + "?v=6");

    if (!resp.ok) throw new Error(`Template load failed (${resp.status})`);

    state.templateBuffer = await resp.arrayBuffer();

    return state.templateBuffer;

  }



  // Photo quality presets (user-selectable in the PPTX tab, persisted).
  // The user converts the PPTX to MP4, so photo quality is the priority:
  // the default is now උපරිම (original). Root causes of the earlier low
  // quality, all fixed below:
  //  1) the old default was හොඳ (w2560 fetch, crop capped at slotW*3), so
  //     anyone who never touched the selector never got originals;
  //  2) fetchPhotoBlob accepted ANY image blob over 1000 bytes, so a failed
  //     or capped full-size fetch silently fell through to the w800-h600
  //     thumbnail URL stored in the data (url/thumbnailUrl/fullUrl) and that
  //     thumbnail was then upscaled into the collage slot;
  //  3) the fetch timeout was cleared as soon as response headers arrived,
  //     before the body downloaded, so a stalled original never timed out
  //     into the next fallback;
  //  4) an original that the browser cannot decode (e.g. HEIC via =s0)
  //     was accepted at fetch time and then threw inside the crop, losing
  //     the whole generation instead of trying the transcoded fallback.
  // Now every candidate is decode-probed, its real pixel size is recorded,
  // a thumbnail-sized result is treated as suspect and the next candidate
  // is tried (best-so-far is kept), and the Done message reports the
  // quality, the embedded photo MB and how many photos used a fallback.
  //
  // Versioned storage key: v1's default was හොඳ, so a stored v1 "good"
  // cannot be told apart from "never really chose" and is migrated to the
  // new උපරිම default once. A stored v1 සාමාන්‍ය/උපරිම was an unambiguous
  // explicit choice and is kept. From now on choices are stored under v2
  // and are always honoured.
  const PHOTO_QUALITY_KEY = "cdc_pptx_photo_quality_v2";
  const PHOTO_QUALITY_KEY_V1 = "cdc_pptx_photo_quality_v1";
  const PHOTO_QUALITY_DEFAULT = "max";
  const PHOTO_QUALITY_PRESETS = {
    normal: { label: "සාමාන්‍ය", scale: 1.85, capW: 1600, jpeg: 0.9, timeoutMs: 12000, minLongEdge: 900,
      note: "සාමාන්‍ය: file එක පොඩියි, ඉක්මනින් download වෙනවා. MP4 එකට නම් උපරිම හොඳයි." },
    good: { label: "හොඳ (projector)", scale: 3, capW: 2560, jpeg: 0.95, timeoutMs: 20000, minLongEdge: 1100,
      note: "හොඳ (projector): projector/TV එකට පැහැදිලියි. File එක ටිකක් ලොකු වෙනවා (photo 100ක් නම් ~30MB විතර)." },
    max: { label: "උපරිම", scale: Infinity, capW: Infinity, jpeg: 0.97, timeoutMs: 60000, minLongEdge: 1100,
      note: "උපරිම (default): original photo quality එකමයි — MP4 එකට හොඳම එක. File එක ගොඩක් ලොකු වෙන්න පුළුවන් (photo 100ක් නම් 100MB+), හදන්නත් වෙලා යනවා." }
  };
  let _resolvedPhotoQuality = null; // cached stored choice for this page load
  let _activePhotoQuality = null;   // snapshot for the running generation
  let _photoStats = null;           // per-generation photo accounting

  function getPhotoQuality() {
    if (_activePhotoQuality) return _activePhotoQuality;
    if (_resolvedPhotoQuality) return _resolvedPhotoQuality;
    let resolved = PHOTO_QUALITY_DEFAULT;
    try {
      const v2 = localStorage.getItem(PHOTO_QUALITY_KEY);
      if (v2 && PHOTO_QUALITY_PRESETS[v2]) {
        resolved = v2;
      } else {
        const v1 = localStorage.getItem(PHOTO_QUALITY_KEY_V1);
        // Keep an explicit v1 සාමාන්‍ය/උපරිම; v1 "good" was the old
        // default, so it migrates to the new උපරිම default (see above).
        if (v1 === "normal" || v1 === "max") resolved = v1;
        try { localStorage.setItem(PHOTO_QUALITY_KEY, resolved); } catch (_) {}
      }
    } catch (_) {}
    _resolvedPhotoQuality = resolved;
    return resolved;
  }
  function photoQualityPreset() { return PHOTO_QUALITY_PRESETS[getPhotoQuality()]; }

  function freshPhotoStats() {
    return { fetched: 0, failed: 0, fallbacks: 0, lowRes: 0,
      fetchedBytes: 0, embeddedBytes: 0, embedded: 0,
      minLongEdge: Infinity, maxLongEdge: 0, sources: {} };
  }
  // Snapshot the quality for the whole generation (changing the selector
  // mid-run must not mix qualities) and reset the photo accounting.
  function beginPhotoQualityRun() {
    _activePhotoQuality = getPhotoQuality();
    _photoStats = freshPhotoStats();
    return _activePhotoQuality;
  }
  function endPhotoQualityRun() { _activePhotoQuality = null; }
  function noteEmbeddedPhoto(bytes) {
    if (!_photoStats) _photoStats = freshPhotoStats();
    _photoStats.embedded += 1;
    _photoStats.embeddedBytes += (bytes && bytes.length) || 0;
  }
  function photoStatsSummary() {
    const st = _photoStats || freshPhotoStats();
    const photoMb = st.embeddedBytes / (1024 * 1024);
    let warn = "";
    if (st.fallbacks > 0 || st.failed > 0) {
      warn = ` ⚠️ Photo ${st.fetched + st.failed}න් ${st.fallbacks}කට තෝරපු quality එකේ size එක ලැබුණේ නැහැ (fallback / කුඩා size එකක් පාවිච්චි වුණා)` +
        (st.failed > 0 ? `, ${st.failed}ක් download වුණේම නැහැ` : "") +
        ` — ඒ photo ටිකේ quality එක අඩු වෙන්න පුළුවන්. Internet එක හොඳ වෙලාවක ආයෙත් හදලා බලන්න.`;
    }
    const sizeText = st.maxLongEdge > 0
      ? ` • ලැබුණු photo size එක ${st.minLongEdge === Infinity ? st.maxLongEdge : st.minLongEdge}–${st.maxLongEdge}px (දිග පැත්ත)`
      : "";
    return { stats: st, photoMb, warn,
      text: `ඡායාරූප ${st.embedded}ක් • Photo MB: ${photoMb.toFixed(1)}MB${sizeText}` };
  }

  // Ordered fetch candidates for one photo at the selected quality.
  // උපරිම: original (=s0) -> Drive thumbnail sz=w4096 -> lh3 =w2560 ->
  // the stored data URL (w800-h600, last resort only, always a fallback).
  function photoFetchCandidates(photo, fileId, qualityKey) {
    const list = [];
    if (fileId) {
      if (qualityKey === "max") {
        list.push({ url: `https://lh3.googleusercontent.com/d/${fileId}=s0`, source: "original =s0", timeoutMs: 60000 });
        list.push({ url: `https://drive.google.com/thumbnail?id=${fileId}&sz=w4096`, source: "sz=w4096", timeoutMs: 30000 });
        list.push({ url: `https://lh3.googleusercontent.com/d/${fileId}=w2560`, source: "=w2560", timeoutMs: 20000 });
      } else if (qualityKey === "good") {
        list.push({ url: `https://lh3.googleusercontent.com/d/${fileId}=w2560`, source: "=w2560", timeoutMs: 20000 });
        list.push({ url: `https://drive.google.com/thumbnail?id=${fileId}&sz=w2560`, source: "sz=w2560", timeoutMs: 20000 });
        list.push({ url: `https://lh3.googleusercontent.com/d/${fileId}=w1600`, source: "=w1600", timeoutMs: 15000 });
      } else {
        list.push({ url: `https://lh3.googleusercontent.com/d/${fileId}=w1600`, source: "=w1600", timeoutMs: 12000 });
        list.push({ url: `https://drive.google.com/thumbnail?id=${fileId}&sz=w1600`, source: "sz=w1600", timeoutMs: 12000 });
      }
    }
    const rawUrl = typeof photo === "string" ? photo : (photo.url || photo.thumbnailUrl || photo.fullUrl || "");
    if (rawUrl && !list.some((c) => c.url === rawUrl)) {
      list.push({ url: rawUrl, source: "stored thumbnail URL", timeoutMs: 12000 });
    }
    return list;
  }

  // Decode-probe a fetched blob: returns its real (EXIF-oriented) pixel
  // size, or null when the browser cannot decode it at all (e.g. HEIC
  // originals) — such a candidate must not be accepted.
  async function probeImageSize(blob) {
    if (typeof createImageBitmap !== "function") return { width: 0, height: 0 };
    let bmp = null;
    try {
      try { bmp = await createImageBitmap(blob, { imageOrientation: "from-image" }); }
      catch (_) { bmp = await createImageBitmap(blob); }
      return { width: bmp.width || 0, height: bmp.height || 0 };
    } catch (_) {
      return null;
    } finally {
      if (bmp && typeof bmp.close === "function") bmp.close();
    }
  }

  function extractDriveId(photo) {

    if (!photo) return null;

    if (typeof photo === "object" && photo.driveFileId) return photo.driveFileId;

    const u = typeof photo === "string" ? photo : (photo.driveUrl || photo.url || photo.fullUrl || photo.thumbnailUrl || "");

    const m = u.match(/\/d\/([a-zA-Z0-9_-]{20,})/) || u.match(/[?&]id=([a-zA-Z0-9_-]{20,})/);

    return m ? m[1] : null;

  }



  // Fetches one photo at the selected quality. Returns
  // { blob, width, height, longEdge, bytes, source, fallbackUsed } or null.
  // A candidate is only accepted outright when it decodes AND is not
  // thumbnail-sized; otherwise the next candidate is tried and the largest
  // decodable result so far is kept, so a capped/failed original can no
  // longer silently become the w800-h600 stored thumbnail.
  async function fetchPhotoBlob(photo) {
    const fileId = extractDriveId(photo);
    const qualityKey = getPhotoQuality();
    const preset = PHOTO_QUALITY_PRESETS[qualityKey];
    const candidates = photoFetchCandidates(photo, fileId, qualityKey);
    let best = null;

    for (let i = 0; i < candidates.length; i++) {
      const cand = candidates[i];
      try {
        const ctrl = new AbortController();
        // The timer must cover the body download too, not just the headers:
        // clearing it early meant a stalled original never fell back.
        const timer = setTimeout(() => ctrl.abort(), cand.timeoutMs || preset.timeoutMs);
        let blob = null;
        try {
          const resp = await fetch(cand.url, { mode: "cors", referrerPolicy: "no-referrer", signal: ctrl.signal });
          if (!resp.ok) continue;
          const ct = (resp.headers.get("content-type") || "").toLowerCase();
          if (!ct.startsWith("image/")) continue;
          blob = await resp.blob();
        } finally {
          clearTimeout(timer);
        }
        if (!blob || blob.size <= 1000) continue;
        const size = await probeImageSize(blob);
        if (!size) continue; // undecodable here (e.g. HEIC original): try transcoded fallback
        const longEdge = Math.max(size.width, size.height);
        const result = { blob, width: size.width, height: size.height, longEdge,
          bytes: blob.size, source: cand.source, fallbackUsed: i > 0 };
        if (!best || longEdge > best.longEdge) best = result;
        // Good enough: decodable and not thumbnail-sized. (A native photo
        // smaller than minLongEdge still ends up used via `best`, it just
        // also tries the remaining candidates first.)
        if (longEdge >= preset.minLongEdge) break;
      } catch (_) {
        // CORS failure, timeout or network error: try the next candidate.
      }
    }

    if (!_photoStats) _photoStats = freshPhotoStats();
    if (!best) {
      _photoStats.failed += 1;
      return null;
    }
    if (best.longEdge > 0 && best.longEdge < preset.minLongEdge) {
      best.fallbackUsed = true;
      _photoStats.lowRes += 1;
    }
    _photoStats.fetched += 1;
    _photoStats.fetchedBytes += best.bytes;
    if (best.fallbackUsed) _photoStats.fallbacks += 1;
    if (best.longEdge > 0) {
      _photoStats.minLongEdge = Math.min(_photoStats.minLongEdge, best.longEdge);
      _photoStats.maxLongEdge = Math.max(_photoStats.maxLongEdge, best.longEdge);
    }
    _photoStats.sources[best.source] = (_photoStats.sources[best.source] || 0) + 1;
    return best;
  }



  // Decodes photo upright (EXIF auto-orientation via createImageBitmap) and
  // center-crops to exact slot aspect ratio. Accepts a Blob or the
  // fetchPhotoBlob result object. Rendered at the selected quality and
  // NEVER upscaled past the native cropped pixels (upscaling a small
  // original only adds blur + size); at උපරිම the native cropped pixels
  // are embedded as-is, subject only to a canvas-safety guard so a very
  // large original cannot crash the generation.
  async function cropBlobToSlotJpeg(photoOrBlob, slotWpt, slotHpt) {
    const blob = photoOrBlob && photoOrBlob.blob ? photoOrBlob.blob : photoOrBlob;
    let bmp = null;
    try {
      bmp = await createImageBitmap(blob, { imageOrientation: "from-image" });
    } catch (_) {
      bmp = await createImageBitmap(blob);
    }
    try {
      const natW = bmp.width;
      const natH = bmp.height;
      const targetRatio = slotWpt / slotHpt;
      const origRatio = natW / natH;

      let sx = 0, sy = 0, sw = natW, sh = natH;
      if (origRatio > targetRatio) {
        sw = Math.round(natH * targetRatio);
        sx = Math.round((natW - sw) / 2);
      } else if (origRatio < targetRatio) {
        sh = Math.round(natW / targetRatio);
        // Slight top-bias (0.32) keeps people's heads/faces nicely framed
        sy = Math.round((natH - sh) * 0.32);
      }

      const preset = photoQualityPreset();
      let outW = Math.max(1, Math.min(preset.capW, Math.round(slotWpt * preset.scale), sw));
      let outH = Math.max(1, Math.min(sh, Math.round(outW / targetRatio)));
      // Canvas-safety guard only (not a quality cap): typical phone
      // originals stay well under this; it stops a 40MP+ original from
      // exceeding browser canvas limits and failing the whole deck.
      const MAX_CANVAS_PIXELS = 24000000;
      const MAX_CANVAS_DIM = 8192;
      if (outW > MAX_CANVAS_DIM || outH > MAX_CANVAS_DIM || outW * outH > MAX_CANVAS_PIXELS) {
        const k = Math.min(MAX_CANVAS_DIM / outW, MAX_CANVAS_DIM / outH,
          Math.sqrt(MAX_CANVAS_PIXELS / (outW * outH)));
        outW = Math.max(1, Math.floor(outW * k));
        outH = Math.max(1, Math.floor(outH * k));
      }

      const render = async (w, h, quality) => {
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.fillStyle = "#0F172A";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(bmp, sx, sy, sw, sh, 0, 0, w, h);
        return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
      };

      let outBlob = await render(outW, outH, preset.jpeg);
      if (!outBlob) {
        // Canvas encode failed (memory): retry smaller instead of losing
        // the whole generation. Still far above the slot's display size.
        outW = Math.max(1, Math.round(outW * 0.7));
        outH = Math.max(1, Math.round(outH * 0.7));
        outBlob = await render(outW, outH, Math.min(preset.jpeg, 0.92));
      }
      if (!outBlob) throw new Error("Photo crop failed (canvas encode)");
      const arrayBuf = await outBlob.arrayBuffer();
      return { bytes: new Uint8Array(arrayBuf), natRatio: origRatio,
        natW, natH, outW, outH };
    } finally {
      if (bmp && typeof bmp.close === "function") bmp.close();
    }
  }



  function buildPicXml(picId, rId, xEmu, yEmu, cxEmu, cyEmu, idx) {

    return (

      `<p:pic>` +

      `<p:nvPicPr>` +

      `<p:cNvPr id="${picId}" name="CDCCollagePic_${idx}"/>` +

      `<p:cNvPicPr><a:picLocks noChangeAspect="0"/></p:cNvPicPr>` +

      `<p:nvPr/>` +

      `</p:nvPicPr>` +

      `<p:blipFill>` +

      `<a:blip r:embed="${rId}"/>` +

      `<a:stretch><a:fillRect/></a:stretch>` +

      `</p:blipFill>` +

      `<p:spPr>` +

      `<a:xfrm><a:off x="${xEmu}" y="${yEmu}"/><a:ext cx="${cxEmu}" cy="${cyEmu}"/></a:xfrm>` +

      `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>` +

      `<a:ln w="${BORDER_EMU}"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln>` +

      `</p:spPr>` +

      `</p:pic>`

    );

  }



  function getFilteredActivities(includeExcluded = false, ignoreSearch = false) {

    const all = getActivities();

    const search = state.searchText.trim().toLowerCase();



    const filtered = all.filter((act) => {

      const d = String(act.date || act.activityDate || "").trim();

      const ym = d.length >= 7 ? d.slice(0, 7) : String(act.month || act.yearMonth || "");

      if (state.mode === "month") {

        if (state.selectedMonths.size > 0 && !state.selectedMonths.has(ym)) return false;

      } else {

        if (state.startDate && d && d < state.startDate) return false;

        if (state.endDate && d && d > state.endDate) return false;

        if ((state.startDate || state.endDate) && !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;

      }

      const gn = String(act.gnNameSi || act.gnDivision || "").trim();

      if (state.selectedDivision !== "__ALL__" && gn !== state.selectedDivision) return false;

      if (search && !ignoreSearch) {

        const hay = `${gn} ${d} ${act.titleSi || ""} ${act.actionsSi || ""} ${act.categoryNameSi || ""}`.toLowerCase();

        if (!hay.includes(search)) return false;

      }

      if (!includeExcluded && state.excludedIds.has(act.id)) return false;

      return true;

    });



    // Sort cleanly

    filtered.sort((a, b) => {

      if (state.sortBy === "date") {

        const dc = String(a.date || "").localeCompare(String(b.date || ""));

        if (dc !== 0) return dc;

      }

      const da = resolveDivision4u(a.gnNameSi || a.gnDivision);

      const db = resolveDivision4u(b.gnNameSi || b.gnDivision);

      const sc = da.sort.localeCompare(db.sort);

      if (sc !== 0) return sc;

      return String(a.date || "").localeCompare(String(b.date || ""));

    });



    return filtered;

  }



  function computeSuggestedFileName() {

    if (state.mode === "month") {

      const ms = Array.from(state.selectedMonths).sort();

      if (ms.length === 1) return `CDC_Presentation_${ms[0]}.pptx`;

      if (ms.length > 1) return `CDC_Presentation_${ms[0]}_to_${ms[ms.length - 1]}.pptx`;

      return "CDC_Presentation_All.pptx";

    }

    const s = state.startDate || "start";

    const e = state.endDate || "end";

    return `CDC_Presentation_${s}_to_${e}.pptx`;

  }



  function injectStyles() {

    if (document.getElementById("cdc-pptx-tab-style")) return;

    const style = document.createElement("style");

    style.id = "cdc-pptx-tab-style";

    style.textContent = `

      #view-cdc-pptx .cdc-grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 1rem; margin-bottom: 1rem; }

      #view-cdc-pptx .cdc-card { background: rgba(15, 23, 42, 0.72); border: 1px solid rgba(148, 163, 184, 0.18); border-radius: 16px; padding: 1.15rem 1.25rem; backdrop-filter: blur(14px); }

      #view-cdc-pptx .cdc-card-title { font-size: 0.95rem; font-weight: 700; color: #12233f; margin: 0 0 0.8rem 0; display: flex; align-items: center; gap: 0.5rem; }

      #view-cdc-pptx .cdc-mode-pills { display: flex; gap: 0.5rem; margin-bottom: 0.9rem; flex-wrap: wrap; }

      #view-cdc-pptx .cdc-mode-btn { padding: 0.45rem 0.9rem; border-radius: 10px; border: 1px solid rgba(148, 163, 184, 0.25); background: rgba(30, 41, 59, 0.7); color: #334155; font-size: 0.84rem; font-weight: 600; cursor: pointer; transition: all 0.2s; }

      #view-cdc-pptx .cdc-mode-btn.active { background: linear-gradient(135deg, #0ea5e9, #2563eb); color: #fff; border-color: rgba(56, 189, 248, 0.6); box-shadow: 0 4px 14px rgba(14, 165, 233, 0.3); }

      #view-cdc-pptx .cdc-month-grid { display: flex; flex-wrap: wrap; gap: 0.45rem; }

      #view-cdc-pptx .cdc-month-pill { padding: 0.38rem 0.72rem; border-radius: 999px; border: 1px solid rgba(148, 163, 184, 0.22); background: rgba(30, 41, 59, 0.65); color: #334155; font-size: 0.79rem; font-weight: 600; cursor: pointer; transition: all 0.18s; display: inline-flex; align-items: center; gap: 0.35rem; }

      #view-cdc-pptx .cdc-month-pill:hover { border-color: rgba(56, 189, 248, 0.55); color: #fff; }

      #view-cdc-pptx .cdc-month-pill.selected { background: linear-gradient(135deg, #10b981, #059669); color: #fff; border-color: rgba(52, 211, 153, 0.7); }

      #view-cdc-pptx .cdc-month-pill .cnt { background: rgba(0,0,0,0.28); padding: 0.08rem 0.4rem; border-radius: 999px; font-size: 0.72rem; }

      #view-cdc-pptx .cdc-field-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(175px, 1fr)); gap: 0.75rem; margin-bottom: 0.75rem; }

      #view-cdc-pptx label.cdc-lbl { display: block; font-size: 0.78rem; color: #475569; margin-bottom: 0.3rem; font-weight: 600; }

      #view-cdc-pptx input.cdc-input, #view-cdc-pptx select.cdc-select { width: 100%; background: rgba(15, 23, 42, 0.9); border: 1px solid rgba(148, 163, 184, 0.28); color: #12233f; border-radius: 10px; padding: 0.5rem 0.75rem; font-size: 0.85rem; outline: none; box-sizing: border-box; }

      #view-cdc-pptx input.cdc-input:focus, #view-cdc-pptx select.cdc-select:focus { border-color: #0369a1; box-shadow: 0 0 0 2px rgba(56, 189, 248, 0.22); }

      #view-cdc-pptx .cdc-kpi-row { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 0.85rem; margin-bottom: 1rem; }

      #view-cdc-pptx .cdc-kpi { background: linear-gradient(145deg, rgba(30, 41, 59, 0.82), rgba(15, 23, 42, 0.92)); border: 1px solid rgba(148, 163, 184, 0.18); border-radius: 14px; padding: 0.9rem 1rem; }

      #view-cdc-pptx .cdc-kpi-val { font-size: 1.65rem; font-weight: 800; color: #12233f; line-height: 1.15; }

      #view-cdc-pptx .cdc-kpi-lbl { font-size: 0.78rem; color: #475569; margin-top: 0.25rem; }

      #view-cdc-pptx .cdc-action-bar { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.8rem; margin-bottom: 1rem; padding: 1rem 1.2rem; border-radius: 16px; background: linear-gradient(135deg, rgba(14, 165, 233, 0.16), rgba(16, 185, 129, 0.14)); border: 1px solid rgba(56, 189, 248, 0.32); }




      #view-cdc-pptx .cdc-sec-btn { background: rgba(30, 41, 59, 0.8); color: #12233f; border: 1px solid rgba(148, 163, 184, 0.28); border-radius: 10px; padding: 0.45rem 0.85rem; font-size: 0.8rem; font-weight: 600; cursor: pointer; }

      #view-cdc-pptx .cdc-sec-btn:hover { border-color: #0369a1; color: #fff; }

      #view-cdc-pptx .cdc-table-wrap { overflow-x: auto; max-height: 520px; overflow-y: auto; border-radius: 12px; border: 1px solid rgba(148, 163, 184, 0.16); }

      #view-cdc-pptx table.cdc-tbl { width: 100%; border-collapse: collapse; font-size: 0.82rem; color: #12233f; }

      #view-cdc-pptx table.cdc-tbl thead th { position: sticky; top: 0; background: #0f172a; color: #475569; font-weight: 700; text-align: left; padding: 0.65rem 0.65rem; border-bottom: 1px solid rgba(148, 163, 184, 0.2); z-index: 2; white-space: nowrap; }

      #view-cdc-pptx table.cdc-tbl tbody td { padding: 0.55rem 0.65rem; border-bottom: 1px solid rgba(148, 163, 184, 0.1); vertical-align: top; }

      #view-cdc-pptx table.cdc-tbl tbody tr:hover { background: rgba(56, 189, 248, 0.06); }

      #view-cdc-pptx table.cdc-tbl tbody tr.excluded { opacity: 0.42; }

      #view-cdc-pptx .cdc-inline-edit { width: 100%; min-width: 170px; background: rgba(15, 23, 42, 0.7); border: 1px solid rgba(148, 163, 184, 0.22); color: #12233f; border-radius: 8px; padding: 0.35rem 0.5rem; font-size: 0.8rem; font-family: inherit; box-sizing: border-box; }

      #view-cdc-pptx .cdc-inline-edit:focus { border-color: #0369a1; outline: none; background: rgba(15, 23, 42, 0.98); }

      #view-cdc-pptx .cdc-photo-badge { display: inline-flex; align-items: center; gap: 0.25rem; padding: 0.2rem 0.55rem; border-radius: 999px; font-size: 0.74rem; font-weight: 700; background: rgba(16, 185, 129, 0.16); color: #0d7a38; border: 1px solid rgba(52, 211, 153, 0.3); white-space: nowrap; }

      #view-cdc-pptx .cdc-photo-badge.zero { background: rgba(248, 113, 113, 0.15); color: #b91c1c; border-color: rgba(248, 113, 113, 0.3); }

      #view-cdc-pptx .cdc-check-wrap { display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.83rem; color: #12233f; cursor: pointer; user-select: none; }

      #view-cdc-pptx .cdc-spec-tags { display: flex; flex-wrap: wrap; gap: 0.45rem; margin-top: 0.5rem; }

      #view-cdc-pptx .cdc-spec-tag { font-size: 0.74rem; padding: 0.22rem 0.6rem; border-radius: 999px; background: rgba(56, 189, 248, 0.12); color: #0369a1; border: 1px solid rgba(56, 189, 248, 0.25); }

      #cdcPptxProgressModal { position: fixed; inset: 0; background: rgba(2, 6, 23, 0.78); backdrop-filter: blur(8px); z-index: 99999; display: none; align-items: center; justify-content: center; padding: 1rem; }

      #cdcPptxProgressModal.open { display: flex; }

      #cdcPptxProgressModal .cdc-modal-box { width: 100%; max-width: 480px; background: linear-gradient(160deg, #0f172a, #1e293b); border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 20px; padding: 1.5rem; color: #12233f; box-shadow: 0 24px 60px rgba(0,0,0,0.65); }

      #cdcPptxProgressModal .cdc-bar-track { width: 100%; height: 12px; background: rgba(148, 163, 184, 0.18); border-radius: 999px; overflow: hidden; margin: 1rem 0 0.6rem 0; }

      #cdcPptxProgressModal .cdc-bar-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #0ea5e9, #10b981, #f59e0b); border-radius: 999px; transition: width 0.22s ease; }

      #view-cdc-pptx .cdc-action-btns { display: flex; flex-wrap: wrap; gap: 0.65rem; align-items: center; }




      #view-cdc-pptx .cdc-action-btns { display:flex; gap:0.7rem; flex-wrap:wrap; }
      #view-cdc-pptx .cdc-script-btn, #view-cdc-pptx .cdc-gen-btn, #view-cdc-pptx .cdc-video-btn { position:relative; border:none; border-radius:18px; padding:0.65rem 1.25rem 0.65rem 0.7rem; min-height:58px; color:#fff; font-family:inherit; font-size:0.96rem; font-weight:800; line-height:1.25; cursor:pointer; display:inline-flex; align-items:center; gap:0.7rem; text-align:left; transition:transform .15s, box-shadow .15s, opacity .15s; -webkit-tap-highlight-color:transparent; }
      #view-cdc-pptx .cdc-script-btn { background:linear-gradient(135deg,#9b5cf0 0%,#7b3fe4 55%,#5e27bd 100%); box-shadow:0 10px 22px rgba(123,63,228,.32), inset 0 1px 0 rgba(255,255,255,.45); }
      #view-cdc-pptx .cdc-gen-btn { background:linear-gradient(135deg,#3d8bf5 0%,#1565d8 58%,#0d3b96 100%); box-shadow:0 10px 22px rgba(21,101,216,.34), inset 0 1px 0 rgba(255,255,255,.45); }
      #view-cdc-pptx .cdc-video-btn { background:linear-gradient(135deg,#a855f7 0%,#7c3aed 58%,#4c1d95 100%); box-shadow:0 10px 22px rgba(124,58,237,.34), inset 0 1px 0 rgba(255,255,255,.45); }
      #view-cdc-pptx .cdc-script-btn i, #view-cdc-pptx .cdc-gen-btn i, #view-cdc-pptx .cdc-video-btn i { flex:0 0 auto; width:40px; height:40px; border-radius:13px; display:flex; align-items:center; justify-content:center; font-size:1.15rem; background:rgba(255,255,255,.22); box-shadow:inset 0 1px 0 rgba(255,255,255,.5), 0 3px 8px rgba(10,42,107,.18); }
      #view-cdc-pptx .cdc-script-btn small, #view-cdc-pptx .cdc-gen-btn small, #view-cdc-pptx .cdc-video-btn small { display:block; font-size:0.72rem; font-weight:600; opacity:.88; margin-top:1px; }
      #view-cdc-pptx .cdc-script-btn:hover:not(:disabled), #view-cdc-pptx .cdc-gen-btn:hover:not(:disabled), #view-cdc-pptx .cdc-video-btn:hover:not(:disabled) { transform:translateY(-2px); }
      #view-cdc-pptx .cdc-script-btn:active:not(:disabled), #view-cdc-pptx .cdc-gen-btn:active:not(:disabled), #view-cdc-pptx .cdc-video-btn:active:not(:disabled) { transform:translateY(1px) scale(.99); }
      #view-cdc-pptx .cdc-script-btn:focus-visible, #view-cdc-pptx .cdc-gen-btn:focus-visible, #view-cdc-pptx .cdc-video-btn:focus-visible { outline:3px solid #93c5fd; outline-offset:2px; }
      #view-cdc-pptx .cdc-script-btn:disabled, #view-cdc-pptx .cdc-gen-btn:disabled, #view-cdc-pptx .cdc-video-btn:disabled { opacity:.45; cursor:not-allowed; box-shadow:none; }
      @media (max-width:768px){ #view-cdc-pptx .cdc-action-btns{ width:100%; } #view-cdc-pptx .cdc-script-btn, #view-cdc-pptx .cdc-gen-btn, #view-cdc-pptx .cdc-video-btn{ flex:1 1 100%; min-height:62px; font-size:1rem; } }
      #cdcNewsScriptModal { position: fixed; inset: 0; background: rgba(2, 6, 23, 0.82); backdrop-filter: blur(8px); z-index: 99998; display: none; align-items: center; justify-content: center; padding: 1rem; }

      #cdcNewsScriptModal.open { display: flex; }

      #cdcNewsScriptModal .cdc-script-dialog { width: 100%; max-width: 920px; max-height: 88vh; display: flex; flex-direction: column; background: linear-gradient(160deg, #0f172a, #1e293b); border: 1px solid rgba(56, 189, 248, 0.35); border-radius: 20px; color: #12233f; box-shadow: 0 24px 64px rgba(0,0,0,0.7); overflow: hidden; }

      #cdcNewsScriptModal .cdc-script-head { padding: 1.1rem 1.35rem; border-bottom: 1px solid rgba(148, 163, 184, 0.18); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.75rem; }

      #cdcNewsScriptModal .cdc-script-toolbar { padding: 0.75rem 1.35rem; background: rgba(15, 23, 42, 0.65); border-bottom: 1px solid rgba(148, 163, 184, 0.15); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.6rem; }

      #cdcNewsScriptModal .cdc-script-body { padding: 1.1rem 1.35rem; overflow-y: auto; display: flex; flex-direction: column; gap: 0.9rem; }

      #cdcNewsScriptModal .cdc-script-card { background: rgba(15, 23, 42, 0.75); border: 1px solid rgba(148, 163, 184, 0.2); border-radius: 14px; padding: 0.9rem 1rem; }

      #cdcNewsScriptModal .cdc-script-card-head { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; margin-bottom: 0.35rem; }

      #cdcNewsScriptModal .cdc-script-div { font-weight: 700; color: #0369a1; font-size: 0.94rem; }

      #cdcNewsScriptModal .cdc-script-sum { font-size: 0.78rem; color: #475569; margin-bottom: 0.5rem; }

      #cdcNewsScriptModal textarea.cdc-script-ta { width: 100%; min-height: 82px; resize: vertical; background: rgba(2, 6, 23, 0.55); border: 1px solid rgba(148, 163, 184, 0.22); border-radius: 10px; color: #12233f; padding: 0.65rem 0.8rem; font-size: 0.88rem; line-height: 1.55; font-family: inherit; box-sizing: border-box; }

      #cdcNewsScriptModal textarea.cdc-script-ta:focus { outline: none; border-color: #0d7a38; }

      #cdcNewsScriptModal .cdc-sbtn { border: none; border-radius: 10px; padding: 0.5rem 0.95rem; font-size: 0.82rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 0.4rem; }

      #cdcNewsScriptModal .cdc-sbtn-docx { background: linear-gradient(135deg, #2563eb, #0ea5e9); color: #fff; }

      #cdcNewsScriptModal .cdc-sbtn-txt { background: rgba(56, 189, 248, 0.16); color: #0369a1; border: 1px solid rgba(56, 189, 248, 0.35); }

      #cdcNewsScriptModal .cdc-sbtn-copy { background: rgba(16, 185, 129, 0.18); color: #0d7a38; border: 1px solid rgba(52, 211, 153, 0.35); }

      #cdcNewsScriptModal .cdc-sbtn-close { background: rgba(148, 163, 184, 0.16); color: #12233f; }

      #view-cdc-pptx .cdc-audio-card { margin-bottom: 1rem; border-color: rgba(16, 185, 129, 0.28); }

      #view-cdc-pptx .cdc-audio-dropzone { border: 2px dashed rgba(56, 189, 248, 0.38); border-radius: 14px; padding: 1rem 1.15rem; background: rgba(14, 165, 233, 0.06); display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.85rem; transition: all 0.2s; margin-bottom: 0.85rem; }

      #view-cdc-pptx .cdc-audio-dropzone.dragover { border-color: #0d7a38; background: rgba(16, 185, 129, 0.14); }

      #view-cdc-pptx .cdc-audio-btn { background: linear-gradient(135deg, #0ea5e9, #2563eb); color: #fff; border: none; border-radius: 10px; padding: 0.55rem 1rem; font-size: 0.83rem; font-weight: 700; cursor: pointer; display: inline-flex; align-items: center; gap: 0.45rem; }

      #view-cdc-pptx .cdc-audio-btn.green { background: linear-gradient(135deg, #10b981, #059669); }

      #view-cdc-pptx .cdc-audio-btn.purple { background: linear-gradient(135deg, #8b5cf6, #6366f1); }

      #view-cdc-pptx .cdc-audio-btn.danger { background: rgba(239, 68, 68, 0.2); color: #b91c1c; border: 1px solid rgba(239, 68, 68, 0.4); }

      #view-cdc-pptx .cdc-audio-btn:disabled { opacity: 0.48; cursor: not-allowed; }

      #view-cdc-pptx .cdc-audio-pill { display: inline-flex; align-items: center; gap: 0.3rem; padding: 0.22rem 0.58rem; border-radius: 999px; font-size: 0.73rem; font-weight: 700; white-space: nowrap; }

      #view-cdc-pptx .cdc-audio-pill.ok { background: rgba(16, 185, 129, 0.18); color: #0d7a38; border: 1px solid rgba(52, 211, 153, 0.35); }

      #view-cdc-pptx .cdc-audio-pill.ai { background: rgba(139, 92, 246, 0.2); color: #5e27bd; border: 1px solid rgba(167, 139, 250, 0.4); }

      #view-cdc-pptx .cdc-audio-pill.none { background: rgba(148, 163, 184, 0.12); color: #475569; border: 1px solid rgba(148, 163, 184, 0.22); }

      #view-cdc-pptx .cdc-slide-sec-wrap { display: flex; flex-wrap: wrap; gap: 0.32rem; align-items: center; }

      #view-cdc-pptx .cdc-slide-sec-chip { display: inline-flex; align-items: center; gap: 0.2rem; background: rgba(15, 23, 42, 0.85); border: 1px solid rgba(56, 189, 248, 0.28); border-radius: 8px; padding: 0.16rem 0.35rem; font-size: 0.72rem; color: #0369a1; }

      #view-cdc-pptx .cdc-slide-sec-inp { width: 48px; background: transparent; border: none; color: #12233f; font-size: 0.74rem; font-weight: 700; text-align: right; outline: none; font-variant-numeric: tabular-nums; }

      #view-cdc-pptx .cdc-mini-btn { background: rgba(30, 41, 59, 0.85); color: #12233f; border: 1px solid rgba(148, 163, 184, 0.28); border-radius: 8px; padding: 0.26rem 0.48rem; font-size: 0.74rem; cursor: pointer; display: inline-flex; align-items: center; gap: 0.25rem; }

      #view-cdc-pptx .cdc-mini-btn:hover:not(:disabled) { border-color: #0369a1; color: #fff; }

      #view-cdc-pptx .cdc-mini-btn:disabled { opacity: 0.45; cursor: not-allowed; }

      #view-cdc-pptx .cdc-mini-btn.play { color: #0d7a38; border-color: rgba(52, 211, 153, 0.35); }

      #view-cdc-pptx .cdc-mini-btn.del { color: #b91c1c; border-color: rgba(248, 113, 113, 0.32); }

      #view-cdc-pptx .cdc-fname-copy { display: inline-flex; align-items: center; gap: 0.25rem; font-size: 0.69rem; color: #475569; background: rgba(15, 23, 42, 0.65); border: 1px solid rgba(148, 163, 184, 0.2); border-radius: 6px; padding: 0.1rem 0.4rem; cursor: pointer; margin-top: 0.2rem; font-family: monospace; }

      #view-cdc-pptx .cdc-fname-copy:hover { color: #0369a1; border-color: rgba(56, 189, 248, 0.45); }

      #view-cdc-pptx .cdc-unmatched-box { background: rgba(245, 158, 11, 0.1); border: 1px solid rgba(245, 158, 11, 0.35); border-radius: 12px; padding: 0.75rem 0.9rem; margin-bottom: 0.85rem; }

      #view-cdc-pptx .cdc-tts-bar-track { width: 100%; height: 8px; background: rgba(148, 163, 184, 0.2); border-radius: 999px; overflow: hidden; margin-top: 0.45rem; }

      #view-cdc-pptx .cdc-tts-bar-fill { height: 100%; width: 0%; background: linear-gradient(90deg, #8b5cf6, #0ea5e9, #10b981); transition: width 0.25s; }

      #view-cdc-pptx textarea.cdc-keys-ta { width: 100%; min-height: 58px; resize: vertical; background: rgba(15, 23, 42, 0.92); border: 1px solid rgba(148, 163, 184, 0.28); color: #12233f; border-radius: 10px; padding: 0.48rem 0.7rem; font-size: 0.8rem; font-family: monospace; box-sizing: border-box; }

      #view-cdc-pptx textarea.cdc-keys-ta.masked { -webkit-text-security: disc; }

    `;

    document.head.appendChild(style);

  }



  // Progress lives outside the tab DOM (module state + body-level modal/pill),
  // so minimising and using other tabs cannot stop or lose a generation.
  const _pptxProgress = { pct: 0, stage: "", detail: "", status: "running", filename: "", minimized: false, visible: false, kind: "PPTX" };
  function renderPptxProgress() {
    try {
    injectProgressModal();
    const m = document.getElementById("cdcPptxProgressModal");
    const pill = document.getElementById("cdcPptxProgressPill");
    const g = _pptxProgress, done = g.status === "done", bad = g.status === "error";
    m.classList.toggle("open", g.visible && !g.minimized);
    pill.style.display = g.visible && g.minimized ? "flex" : "none";
    m.querySelector("#cdcPptxPct").textContent = done ? "ඉවරයි ✓" : bad ? "දෝෂය ✗" : `${Math.round(g.pct)}%`;
    m.querySelector("#cdcPptxPct").style.color = done ? "#0d7a38" : bad ? "#b91c1c" : "#0369a1";
    const fill = m.querySelector("#cdcPptxBarFill");
    fill.style.width = `${Math.min(100, Math.max(0, g.pct))}%`;
    fill.style.background = done ? "#1db954" : bad ? "#e53935" : "";
    m.querySelector("#cdcPptxStage").textContent = g.stage;
    m.querySelector("#cdcPptxDetail").textContent = g.detail;
    m.querySelector("#cdcPptxCancelBtn").style.display = g.status === "running" ? "" : "none";
    m.querySelector("#cdcPptxCloseBtn").style.display = g.status === "running" ? "none" : "";
    pill.style.background = done ? "#e8f8ee" : bad ? "#fdecec" : "#ffffff";
    pill.style.borderColor = done ? "#1db954" : bad ? "#e53935" : "#7dd3fc";
    const kind = g.kind || "PPTX";
    pill.querySelector("span").textContent = done
      ? `${kind} ඉවරයි ✓ Done — ${g.filename} බාගත වුණා`
      : bad ? `${kind} දෝෂය ✗ — බලන්න ඔබන්න` : `${kind} සකසමින්... ${Math.round(g.pct)}%`;
    } catch (e) { console.warn("[CDC PPTX] progress:", e); }
  }
  function injectProgressModal() {
    if (document.getElementById("cdcPptxProgressModal")) return;
    const modal = document.createElement("div");
    modal.id = "cdcPptxProgressModal";
    modal.innerHTML = `
      <div class="cdc-modal-box">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
          <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:0.5rem;">
            <i class="bi bi-easel2-fill" style="color:#92400e;"></i>
            <span>CDC PowerPoint</span>
          </h3>
          <span id="cdcPptxPct" style="font-weight:800;font-size:1.05rem;color:#0369a1;">0%</span>
        </div>
        <div class="cdc-bar-track"><div class="cdc-bar-fill" id="cdcPptxBarFill"></div></div>
        <div id="cdcPptxStage" style="font-size:0.84rem;color:#334155;min-height:1.3rem;">සූදානම් වෙමින්...</div>
        <div id="cdcPptxDetail" style="font-size:0.76rem;color:#475569;margin-top:0.35rem;min-height:1.1rem;word-break:break-word;"></div>
        <div style="margin-top:1.1rem;display:flex;justify-content:flex-end;gap:0.5rem;flex-wrap:wrap;">
          <button type="button" id="cdcPptxMinBtn" style="background:#e8f1ff;color:#0d3b96;border:1px solid #93c5fd;border-radius:10px;padding:0.42rem 0.9rem;font-size:0.8rem;font-weight:700;cursor:pointer;">පොඩි කරන්න — වෙන වැඩ කරන්න</button>
          <button type="button" id="cdcPptxCancelBtn" style="background:rgba(239,68,68,0.16);color:#b91c1c;border:1px solid rgba(239,68,68,0.35);border-radius:10px;padding:0.42rem 0.9rem;font-size:0.8rem;font-weight:600;cursor:pointer;">අවලංගු කරන්න</button>
          <button type="button" id="cdcPptxCloseBtn" style="display:none;background:linear-gradient(135deg,#1db954,#0d7a38);color:#fff;border:none;border-radius:10px;padding:0.42rem 1.1rem;font-size:0.8rem;font-weight:700;cursor:pointer;">වසන්න ✕</button>
        </div>
      </div>`;
    document.body.appendChild(modal);
    const pill = document.createElement("button");
    pill.id = "cdcPptxProgressPill"; pill.type = "button";
    pill.style.cssText = "display:none;position:fixed;left:50%;transform:translateX(-50%);bottom:14px;z-index:99999;max-width:94vw;align-items:center;gap:0.45rem;background:#fff;color:#12233f;border:2px solid #7dd3fc;border-radius:999px;padding:0.6rem 1rem;font-size:0.82rem;font-weight:800;box-shadow:0 10px 28px rgba(10,42,107,0.35);cursor:pointer;";
    pill.innerHTML = `<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;"></span><i class="bi bi-arrows-angle-expand"></i>`;
    document.body.appendChild(pill);
    modal.querySelector("#cdcPptxCancelBtn").addEventListener("click", () => {
      state.cancelRequested = true;
      _pptxProgress.stage = "අවලංගු කරමින් පවතී..."; renderPptxProgress();
    });
    modal.querySelector("#cdcPptxMinBtn").addEventListener("click", () => { _pptxProgress.minimized = true; renderPptxProgress(); });
    modal.querySelector("#cdcPptxCloseBtn").addEventListener("click", () => { _pptxProgress.visible = false; renderPptxProgress(); });
    pill.addEventListener("click", () => { _pptxProgress.minimized = false; renderPptxProgress(); });
  }
  function setProgress(pct, stage, detail, status) {
    Object.assign(_pptxProgress, { pct, visible: true, status: status || "running" });
    if (stage !== undefined) _pptxProgress.stage = stage;
    if (detail !== undefined) _pptxProgress.detail = detail;
    renderPptxProgress();
  }
  let _currentScriptItems = [];

  let _currentScriptPeriod = "";




  const _scriptSaveTimers = {};
  const _scriptDirty = new Set();

  function _scriptStatusEl(i) { return document.querySelector(`.cdc-script-save-status[data-idx="${i}"]`); }
  function _setScriptStatus(i, text, colour) {
    const el = _scriptStatusEl(i);
    if (el) { el.textContent = text; el.style.color = colour || "#0d7a38"; }
  }
  // Persist one edited script: localStorage always; Drive only if that
  // month's opt-in Drive save is already on (never forced here).
  function saveScriptEdit(i) {
    const it = _currentScriptItems[i];
    if (!it) return false;
    const ta = document.querySelector(`.cdc-script-ta[data-idx="${i}"]`);
    if (ta) it.voiceover = ta.value;
    const key = it.scriptKey || it.groupKey;
    state.scriptOverrides[key] = it.voiceover;
    let ok = true;
    try { localStorage.setItem("cdc_script_overrides_v1", JSON.stringify(state.scriptOverrides)); } catch (_) { ok = false; }
    if (window.CdcDriveWork) {
      const d = (it.items && it.items[0] && (it.items[0].date || it.items[0].activityDate)) || "";
      const ym = String(d).slice(0, 7);
      try {
        const map = JSON.parse(localStorage.getItem("cdc_script_months") || "{}");
        if (ym && key) { map[key] = ym; localStorage.setItem("cdc_script_months", JSON.stringify(map)); }
        const months = JSON.parse(localStorage.getItem("cdc_drive_save_months") || "[]");
        if (ym && months.indexOf(ym) !== -1) {
          const out = {};
          Object.keys(state.scriptOverrides).forEach((k) => { if (map[k] === ym) out[k] = state.scriptOverrides[k]; });
          CdcDriveWork.queueScriptsMonthSync(ym, out);
        }
      } catch (_) {}
    }
    _scriptDirty.delete(i);
    if (_scriptSaveTimers[i]) { clearTimeout(_scriptSaveTimers[i]); delete _scriptSaveTimers[i]; }
    _setScriptStatus(i, ok ? "සුරැකුණා ✓" : "සුරැකීමට නොහැකි විය", ok ? "#0d7a38" : "#b91c1c");
    return ok;
  }
  // Audio generation calls this first, so a just-typed edit (still inside
  // its debounce) is in storage before the script is rebuilt.
  function flushScriptEdits() { Array.from(_scriptDirty).forEach((i) => saveScriptEdit(i)); }

  function openNewsScriptModal(onlyScriptKey, onlyGroupKey) {

    const activities = getFilteredActivities(false);

    if (!activities.length) return;



    _currentScriptPeriod = computePeriodLabelSi();

    _currentScriptItems = buildNewsScriptItems(activities);
    // Per-division button in the audio table: show ONLY that exact
    // division/programme set, so no hunting through the full script.
    if (onlyScriptKey || onlyGroupKey) {
      const one = _currentScriptItems.filter((it) =>
        (onlyScriptKey && it.scriptKey === onlyScriptKey) || (!onlyScriptKey && it.groupKey === onlyGroupKey));
      if (!one.length) return;
      _currentScriptItems = one;
    }
    const _single = Boolean(onlyScriptKey || onlyGroupKey);
    const _shownActivities = _currentScriptItems.reduce((a, it) => a + (it.items || []).length, 0);



    let modal = document.getElementById("cdcNewsScriptModal");

    if (!modal) {

      modal = document.createElement("div");

      modal.id = "cdcNewsScriptModal";

      modal.innerHTML = `

        <div class="cdc-script-dialog">

          <div class="cdc-script-head">

            <div>

              <h3 style="margin:0;font-size:1.05rem;display:flex;align-items:center;gap:0.5rem;">

                <i class="bi bi-mic-fill" style="color:#0d7a38;"></i>

                <span id="cdcScriptModalTitle">ප්‍රවෘත්ති නිවේදන පිටපත (News Script)</span>

              </h3>

              <div id="cdcScriptModalMeta" style="font-size:0.78rem;color:#475569;margin-top:0.2rem;"></div>

            </div>

            <button type="button" class="cdc-sbtn cdc-sbtn-close" id="cdcScriptCloseBtn"><i class="bi bi-x-lg"></i> වසන්න</button>

          </div>

          <div class="cdc-script-toolbar">

            <span style="font-size:0.78rem;color:#334155;">අවශ්‍ය නම් ඕනෑම වසමක වාක්‍ය මෙහි සංස්කරණය කර Word / Text බාගත හෝ Copy කරගන්න.</span>

            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">

              <button type="button" class="cdc-sbtn cdc-sbtn-docx" id="cdcScriptDocxBtn"><i class="bi bi-file-earmark-word-fill"></i> Word (.DOCX) බාගත කරන්න</button>

              <button type="button" class="cdc-sbtn cdc-sbtn-txt" id="cdcScriptTxtBtn"><i class="bi bi-file-earmark-text"></i> Text (.TXT)</button>

              <button type="button" class="cdc-sbtn cdc-sbtn-copy" id="cdcScriptCopyAllBtn"><i class="bi bi-clipboard-check"></i> සම්පූර්ණ Script Copy</button>

            </div>

          </div>

          <div class="cdc-script-body" id="cdcScriptBody"></div>

        </div>

      `;

      document.body.appendChild(modal);



      modal.querySelector("#cdcScriptCloseBtn").addEventListener("click", () => { flushScriptEdits(); modal.classList.remove("open"); refreshTabUI(); });

      modal.addEventListener("click", (e) => {

        if (e.target === modal) { flushScriptEdits(); modal.classList.remove("open"); refreshTabUI(); }

      });



      modal.querySelector("#cdcScriptDocxBtn").addEventListener("click", async () => {

        const btn = modal.querySelector("#cdcScriptDocxBtn");

        const orig = btn.innerHTML;

        btn.disabled = true;

        btn.innerHTML = `<i class="bi bi-hourglass-split"></i> සකසමින්...`;

        try {

          await downloadNewsScriptDocx(_currentScriptPeriod, _currentScriptItems);

        } catch (err) {

          alert("Word ගොනුව සෑදීමේදී දෝෂයක් ඇතිවිය: " + (err ? err.message : err));

        } finally {

          btn.disabled = false;

          btn.innerHTML = orig;

        }

      });



      modal.querySelector("#cdcScriptTxtBtn").addEventListener("click", () => {

        downloadNewsScriptTxt(_currentScriptPeriod, _currentScriptItems);

      });



      modal.querySelector("#cdcScriptCopyAllBtn").addEventListener("click", async () => {

        const btn = modal.querySelector("#cdcScriptCopyAllBtn");

        const fullText = _currentScriptItems.map((it) => `${it.num}. ${it.name}\n${it.voiceover}`).join("\n\n");

        try {

          await navigator.clipboard.writeText(fullText);

          const orig = btn.innerHTML;

          btn.innerHTML = `<i class="bi bi-check2-circle"></i> Copy වුණා!`;

          setTimeout(() => { btn.innerHTML = orig; }, 1800);

        } catch (_) {

          alert("Copy කිරීමට නොහැකි විය.");

        }

      });

    }



    const totalWords = _currentScriptItems.reduce((acc, it) => acc + it.voiceover.split(/\s+/).filter(Boolean).length, 0);

    const estSec = Math.max(5, Math.round((totalWords / 115) * 60));

    const estMinTxt = estSec >= 60 ? `${Math.floor(estSec / 60)} මිනි. ${estSec % 60} තත්.` : `${estSec} තත්.`;



    modal.querySelector("#cdcScriptModalTitle").textContent = _single ? `${_currentScriptItems[0].name} — Script එක හදන්න` : `CDC ${_currentScriptPeriod} — ප්‍රවෘත්ති නිවේදන පිටපත`;

    modal.querySelector("#cdcScriptModalMeta").textContent = `වසම් ${_currentScriptItems.length} | වැඩසටහන් ${_shownActivities} | වචන ~${totalWords} | ඇස්තමේන්තු කියවීමේ කාලය: ~${estMinTxt}`;



    const body = modal.querySelector("#cdcScriptBody");

    body.innerHTML = _currentScriptItems

      .map(

        (it, idx) => `

        <div class="cdc-script-card">

          <div class="cdc-script-card-head">

            <div>

              <div class="cdc-script-div">${it.num}. ${escapeXml(it.name)}</div>

              <div style="font-size:0.7rem;color:#475569;font-family:monospace;margin-top:0.15rem;">Audio ගොනු නම: <span style="color:#0369a1;">${escapeXml(it.suggestedFile)}</span></div>

            </div>

            <div style="display:flex;gap:0.4rem;align-items:center;">

              <button type="button" class="cdc-sbtn cdc-sbtn-txt cdc-copy-fname-btn" data-fname="${escapeXml(it.suggestedFile)}" style="padding:0.28rem 0.55rem;font-size:0.72rem;" title="Audio ගොනු නම Copy කරන්න"><i class="bi bi-file-earmark-music"></i> නම Copy</button>

              <button type="button" class="cdc-sbtn cdc-sbtn-copy cdc-copy-one-btn" data-idx="${idx}" style="padding:0.3rem 0.65rem;font-size:0.75rem;"><i class="bi bi-clipboard"></i> Copy</button>

            </div>

          </div>

          <div class="cdc-script-sum">${escapeXml(it.summary)}</div>

          <textarea class="cdc-script-ta" data-idx="${idx}">${escapeXml(it.voiceover)}</textarea>

          <div style="display:flex;align-items:center;gap:0.6rem;flex-wrap:wrap;margin-top:0.55rem;">
            <button type="button" class="cdc-sbtn cdc-script-save-btn" data-idx="${idx}" style="background:linear-gradient(135deg,#1db954,#0d7a38);color:#fff;padding:0.42rem 0.9rem;"><i class="bi bi-save"></i> Script එක සුරකින්න</button>
            <span class="cdc-script-save-status" data-idx="${idx}" style="font-size:0.78rem;font-weight:700;color:#0d7a38;">${state.scriptOverrides[it.scriptKey] !== undefined ? "සුරැකූ සංස්කරණය ✓" : "ස්වයංක්‍රීය පිටපත"}</span>
          </div>

        </div>

      `

      )

      .join("");



    body.querySelectorAll(".cdc-script-ta").forEach((ta) => {
      ta.addEventListener("input", () => {
        const i = parseInt(ta.getAttribute("data-idx"), 10);
        if (!_currentScriptItems[i]) return;
        _currentScriptItems[i].voiceover = ta.value;
        _scriptDirty.add(i);
        _setScriptStatus(i, "සුරකිමින්...", "#b35c00");
        if (_scriptSaveTimers[i]) clearTimeout(_scriptSaveTimers[i]);
        _scriptSaveTimers[i] = setTimeout(() => saveScriptEdit(i), 500);
      });
      ta.addEventListener("blur", () => {
        const i = parseInt(ta.getAttribute("data-idx"), 10);
        if (_scriptDirty.has(i)) saveScriptEdit(i);
      });
    });

    body.querySelectorAll(".cdc-script-save-btn").forEach((b) => {
      b.addEventListener("click", () => {
        const i = parseInt(b.getAttribute("data-idx"), 10);
        _scriptDirty.add(i);
        saveScriptEdit(i);
        refreshTabUI();
      });
    });



    body.querySelectorAll(".cdc-copy-fname-btn").forEach((b) => {

      b.addEventListener("click", async () => {

        const fn = (b.getAttribute("data-fname") || "").replace(/\.wav$/i, "");

        try {

          await navigator.clipboard.writeText(fn);

          const orig = b.innerHTML;

          b.innerHTML = `<i class="bi bi-check2"></i> Copied`;

          setTimeout(() => { b.innerHTML = orig; }, 1400);

        } catch (_) {}

      });

    });



    body.querySelectorAll(".cdc-copy-one-btn").forEach((b) => {

      b.addEventListener("click", async () => {

        const i = parseInt(b.getAttribute("data-idx"), 10);

        if (!_currentScriptItems[i]) return;

        try {

          await navigator.clipboard.writeText(_currentScriptItems[i].voiceover);

          const orig = b.innerHTML;

          b.innerHTML = `<i class="bi bi-check2"></i> Copied`;

          setTimeout(() => { b.innerHTML = orig; }, 1500);

        } catch (_) {}

      });

    });



    modal.classList.add("open");
    if (_single) { const ta = body.querySelector(".cdc-script-ta"); if (ta) setTimeout(() => ta.focus(), 60); }

  }



  function renderViewShell() {

    const reportsView = document.getElementById("view-reports") || document.querySelector(".tab-view");

    if (!reportsView || !reportsView.parentElement) return false;

    if (document.getElementById(`view-${TAB_ID}`)) return true;



    const section = document.createElement("section");

    section.className = "tab-view admin-only";

    section.id = `view-${TAB_ID}`;

    section.innerHTML = `

      <div class="tab-header-box">

        <div class="tab-title-wrap">

          <span class="tab-kicker"><i class="bi bi-easel2-fill"></i> අක්මීමන CDC සම්මත ප්‍රවෘත්ති ආකෘතිය (TV Frame &amp; News Ticker)</span>

          <h1 class="tab-main-title">CDC ප්‍රවෘත්ති PowerPoint (.PPTX) සකසනය</h1>

          <p class="tab-subtitle">ඔබට අවශ්‍ය මාසය, දින පරාසය හෝ වසම් පමණක් තෝරා, සම්මත CDC PowerPoint ආකෘතියටම ස්වයංක්‍රීයව ඉදිරිපත් කිරීමක් නිර්මාණය කර බාගත කරගන්න.</p>

          <div class="cdc-spec-tags">

            <span class="cdc-spec-tag"><i class="bi bi-tv"></i> TV Frame + Auto-Cropped Collage</span>

            <span class="cdc-spec-tag"><i class="bi bi-award"></i> 4u-Ananda 20pt වසම් Badge (වසම් 63ම)</span>

            <span class="cdc-spec-tag"><i class="bi bi-calendar-event"></i> 4u-Emanee 18pt දින පෙට්ටිය</span>

            <span class="cdc-spec-tag"><i class="bi bi-broadcast"></i> News Line 18pt + Crawl Animation</span>

            <span class="cdc-spec-tag"><i class="bi bi-music-note-beamed"></i> Slide 1 කළු පසුබිම + BG සංගීතය + වසම් Woosh</span>

            <span class="cdc-spec-tag"><i class="bi bi-mic-fill"></i> Auto TTS + Folder Upload Exact Sync</span>

          </div>

        </div>

      </div>



      <div class="cdc-grid-2">

        <div class="cdc-card">

          <h3 class="cdc-card-title"><i class="bi bi-calendar-range" style="color:#0369a1;"></i> 1. කාල සීමාව තෝරන්න</h3>

          <div class="cdc-mode-pills">

            <button type="button" class="cdc-mode-btn active" id="cdcModeMonthBtn"><i class="bi bi-calendar-month"></i> මාසය අනුව</button>

            <button type="button" class="cdc-mode-btn" id="cdcModeRangeBtn"><i class="bi bi-calendar3"></i> නිශ්චිත දින පරාසය</button>

          </div>

          <div id="cdcMonthPickerWrap">

            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.5rem;">

              <span style="font-size:0.78rem;color:#475569;">මාස එකක් හෝ කිහිපයක් click කර තෝරන්න:</span>

              <div style="display:flex;gap:0.4rem;">

                <button type="button" class="cdc-sec-btn" id="cdcSelectLatestMonthBtn">අලුත්ම මාසය</button>

                <button type="button" class="cdc-sec-btn" id="cdcSelectAllMonthsBtn">සියල්ල</button>

              </div>

            </div>

            <div class="cdc-month-grid" id="cdcMonthGrid"></div>

          </div>

          <div id="cdcRangePickerWrap" style="display:none;">

            <div class="cdc-field-row">

              <div>

                <label class="cdc-lbl" for="cdcStartDate">ආරම්භක දිනය (From)</label>

                <input type="date" id="cdcStartDate" class="cdc-input">

              </div>

              <div>

                <label class="cdc-lbl" for="cdcEndDate">අවසාන දිනය (To)</label>

                <input type="date" id="cdcEndDate" class="cdc-input">

              </div>

            </div>

          </div>

        </div>



        <div class="cdc-card">

          <h3 class="cdc-card-title"><i class="bi bi-sliders" style="color:#0d7a38;"></i> 2. වසම් සහ Slide සැකසුම්</h3>

          <div class="cdc-field-row">

            <div>

              <label class="cdc-lbl" for="cdcDivisionSelect">ග්‍රාම නිලධාරී වසම</label>

              <select id="cdcDivisionSelect" class="cdc-select"></select>

            </div>

            <div>

              <label class="cdc-lbl" for="cdcSortSelect">අනුපිළිවෙළ (Order)</label>

              <select id="cdcSortSelect" class="cdc-select">

                <option value="division">වසම් අංක පිළිවෙළට (109 → 155)</option>

                <option value="date">දින පිළිවෙළට (Date)</option>

              </select>

            </div>

          </div>

          <div class="cdc-field-row">

            <div>

              <label class="cdc-lbl" for="cdcDurationInput">Slide ධාවන කාලය / Crawl (තත්පර)</label>

              <input type="number" id="cdcDurationInput" class="cdc-input" min="3" max="25" step="0.5" value="8">

            </div>

            <div>

              <label class="cdc-lbl" for="cdcFileNameInput">ගොනුවේ නම (.pptx)</label>

              <input type="text" id="cdcFileNameInput" class="cdc-input" placeholder="CDC_Presentation.pptx">

            </div>

          </div>

          <div style="display:flex;flex-direction:column;gap:0.45rem;margin-top:0.45rem;">

            <label class="cdc-check-wrap">

              <input type="checkbox" id="cdcIncludeIntroBlack" checked>

              <span>මුල් කළු Slide එක + සම්පූර්ණ ඉදිරිපත් කිරීම පුරාම යන පසුබිම් සංගීතය (Slide 1)</span>

            </label>

            <label class="cdc-check-wrap">

              <input type="checkbox" id="cdcIncludeDivTitles" checked>

              <span>වසම් නාම Title Slides එක් කරන්න (තත්පර 2)</span>

            </label>

            <label class="cdc-check-wrap" style="padding-left:1.35rem;">

              <input type="checkbox" id="cdcIncludeTitleSwoosh" checked>

              <span>වසම් නාම Slides වලට Woosh ශබ්දය එක් කරන්න</span>

            </label>

          </div>

        </div>

      </div>



      <div class="cdc-kpi-row">

        <div class="cdc-kpi"><div class="cdc-kpi-val" id="cdcKpiDivs">0</div><div class="cdc-kpi-lbl">තෝරාගත් වසම් ගණන</div></div>

        <div class="cdc-kpi"><div class="cdc-kpi-val" id="cdcKpiProgs">0</div><div class="cdc-kpi-lbl">තෝරාගත් වැඩසටහන්</div></div>

        <div class="cdc-kpi"><div class="cdc-kpi-val" id="cdcKpiPhotos">0</div><div class="cdc-kpi-lbl">සත්‍ය ඡායාරූප ගණන</div></div>

        <div class="cdc-kpi"><div class="cdc-kpi-val" id="cdcKpiSlides" style="color:#0369a1;">0</div><div class="cdc-kpi-lbl">සෑදෙන මුළු Slides</div></div>

        <div class="cdc-kpi"><div class="cdc-kpi-val" id="cdcKpiAudio" style="color:#0d7a38;">0/0</div><div class="cdc-kpi-lbl">සූදානම් Voiceover Audio</div></div>

      </div>



      <div class="cdc-card cdc-audio-card" id="cdcAudioStudioCard">

        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:0.85rem;">

          <h3 class="cdc-card-title" style="margin:0;">

            <i class="bi bi-soundwave" style="color:#0d7a38;"></i>

            <span>3. ප්‍රවෘත්ති Voiceover Audio &amp; Exact Timing Sync (ක්‍රම 2න්ම)</span>

          </h3>

          <div class="cdc-mode-pills" style="margin:0;">

            <button type="button" class="cdc-mode-btn active" id="cdcAudioModeUploadBtn"><i class="bi bi-folder2-open"></i> Audio Folder / ගොනු Upload</button>

            <button type="button" class="cdc-mode-btn" id="cdcAudioModeAutoBtn"><i class="bi bi-stars"></i> AI Auto-Generate (Gemini TTS)</button>

          </div>

        </div>



        <div id="cdcAudioUploadPane">

          <div class="cdc-audio-dropzone" id="cdcAudioDropzone">

            <div style="flex:1;min-width:240px;">

              <div style="font-weight:700;color:#12233f;font-size:0.88rem;">වසම් අනුව සැකසූ Audio ෆෝල්ඩරයම හෝ ගොනු සියල්ල එකවර Upload කරන්න</div>

              <div style="font-size:0.76rem;color:#475569;margin-top:0.2rem;line-height:1.45;">

                <code>.wav</code> / <code>.mp3</code> / <code>.m4a</code> ගොනු වසම් අංකය (<code>109</code>, <code>109A</code>, <code>109/ඒ</code>), වසමේ නම (<code>Ihalagoda</code>, <code>පිලාන</code>) හෝ අනුක්‍රමික අංකය (<code>01.wav</code>) අනුව ස්වයංක්‍රීයව හඳුනාගෙන, එක් එක් slide එකේ කාලය (<code>advTm</code>) හා News Line වේගය exact sync කරයි.

              </div>

            </div>

            <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">

              <button type="button" class="cdc-audio-btn green" id="cdcAudioFolderBtn"><i class="bi bi-folder-plus"></i> Audio ෆෝල්ඩරයම තෝරන්න</button>

              <button type="button" class="cdc-audio-btn" id="cdcAudioFilesBtn"><i class="bi bi-file-earmark-music"></i> Audio ගොනු තෝරන්න</button>

              <input type="file" id="cdcAudioFolderInput" webkitdirectory directory multiple style="display:none;">

              <input type="file" id="cdcAudioFilesInput" multiple accept="audio/*,.wav,.mp3,.m4a,.ogg,.webm,.aac,.flac" style="display:none;">

            </div>

          </div>

          <div id="cdcUnmatchedWrap" style="display:none;" class="cdc-unmatched-box"></div>

        </div>



        <div id="cdcAudioAutoPane" style="display:none;">

          <div style="background:rgba(139,92,246,0.08);border:1px solid rgba(139,92,246,0.28);border-radius:14px;padding:0.9rem 1rem;margin-bottom:0.85rem;">
            <div style="background:rgba(16,185,129,0.12);border:1px solid rgba(52,211,153,0.35);border-radius:10px;padding:0.55rem 0.8rem;margin-bottom:0.75rem;display:flex;align-items:center;gap:0.55rem;font-size:0.79rem;color:#0d7a38;">
              <i class="bi bi-shield-check" style="font-size:1.05rem;color:#0d7a38;"></i>
              <span><b>ස්ථිර Cloud AI Proxy සක්‍රීයයි:</b> කිසිම API Key එකක් නොදා ඕනෑම Browser / පරිගණකයකින් සෘජුවම <b>🎙️ සාදන්න</b> හෝ <b>සියලුම වසම් එකවර සාදන්න</b> භාවිතා කළ හැක. (අවශ්‍ය නම් පමණක් පහතින් අමතර පෞද්ගලික API Key එකක් එක් කළ හැක.)</span>
            </div>

            <div class="cdc-field-row" style="margin-bottom:0.65rem;">

              <div style="grid-column:span 2;">

                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:0.3rem;">

                  <label class="cdc-lbl" style="margin:0;" for="cdcTtsKeysInput">අමතර පෞද්ගලික API Key(s) (විකල්පයි) <span id="cdcTtsKeyCount" style="color:#0d7a38;margin-left:0.35rem;"></span></label>

                  <div style="display:flex;gap:0.4rem;flex-wrap:wrap;">

                    <button type="button" class="cdc-mini-btn play" id="cdcSaveKeysBtn" title="API Keys Browser එකේ ස්ථිරව සුරකින්න"><i class="bi bi-floppy-fill"></i> සුරකින්න</button>

                    <button type="button" class="cdc-mini-btn" id="cdcImportKeysBtn" title="ඕනෑම Browser එකකට Keys .txt ගොනුව Upload කරන්න"><i class="bi bi-upload"></i> Key Upload</button>

                    <button type="button" class="cdc-mini-btn" id="cdcExportKeysBtn" title="Keys Backup .txt ගොනුවක් ලෙස බාගත කරන්න"><i class="bi bi-download"></i> Backup</button>

                    <button type="button" class="cdc-mini-btn" id="cdcToggleKeysBtn"><i class="bi bi-eye"></i> පෙන්වන්න</button>

                    <button type="button" class="cdc-mini-btn del" id="cdcClearKeysBtn"><i class="bi bi-trash"></i> මකන්න</button>

                    <input type="file" id="cdcImportKeysInput" accept=".txt,.json,text/plain" style="display:none;">

                  </div>

                </div>

                <textarea id="cdcTtsKeysInput" class="cdc-keys-ta masked" placeholder="හිස්ව තැබුවොත් ස්ථිර Cloud AI Proxy ස්වයංක්‍රීයව භාවිතා වේ. (අවශ්‍ය නම් පමණක් අමතර Gemini API Key එකක් හෝ කිහිපයක් මෙහි paste කරන්න හෝ Key Upload කරන්න.)"></textarea>

              </div>

            </div>

            <div class="cdc-field-row" style="margin-bottom:0.75rem;">

              <div>

                <label class="cdc-lbl" for="cdcTtsVoiceSelect">නිවේදන හඬ (Voice)</label>

                <select id="cdcTtsVoiceSelect" class="cdc-select">

                  <option value="Kore">Kore — කාන්තා ප්‍රවෘත්ති නිවේදිකා</option>

                  <option value="Aoede">Aoede — කාන්තා (මෘදු ප්‍රවෘත්ති හඬ)</option>

                  <option value="Leda" selected>Leda — ශ්‍රී ලංකා කාන්තා ප්‍රවෘත්ති නිවේදිකා (නිර්දේශිත)</option>

                  <option value="Zephyr">Zephyr — කාන්තා (ප්‍රබෝධමත් හඬ)</option>

                  <option value="Charon">Charon — පිරිමි (ගැඹුරු ප්‍රවෘත්ති හඬ)</option>

                  <option value="Puck">Puck — පිරිමි (ස්වභාවික හඬ)</option>

                </select>

              </div>

              <div>

                <label class="cdc-lbl" for="cdcTtsModelSelect">Gemini TTS මොඩලය</label>

                <select id="cdcTtsModelSelect" class="cdc-select">

                  <option value="gemini-3.8-flash-tts" selected>Gemini 3.8 Flash TTS (Studio Quality / නිර්දේශිත)</option>

                  <option value="gemini-3.8-flash-lite-tts">Gemini 3.8 Flash Lite TTS (වේගවත්)</option>

                </select>

              </div>

            </div>

            <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.65rem;">

              <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">

                <button type="button" class="cdc-audio-btn purple" id="cdcTtsGenAllBtn"><i class="bi bi-mic-fill"></i> සියලුම වසම් සඳහා එකවර සාදන්න</button>

                <button type="button" class="cdc-audio-btn" id="cdcTtsRegenAllBtn" style="display:none;"><i class="bi bi-arrow-repeat"></i> සියල්ලම මුල සිට නැවත සාදන්න</button>

                <button type="button" class="cdc-audio-btn danger" id="cdcTtsStopBtn" style="display:none;"><i class="bi bi-stop-circle"></i> නවත්වන්න</button>

              </div>

              <span style="font-size:0.74rem;color:#334155;">එක Key එකකදී Auto-Delay + 429 Retry මගින් Limit වීම අවම කරයි. දැනටමත් සැකසූ වසම් නැවත නොසාදා ඉතිරි ඒවා පමණක් සාදයි.</span>

            </div>

          </div>

        </div>



        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.55rem;">

          <div style="font-size:0.8rem;color:#334155;font-weight:600;" id="cdcAudioSummaryText">වසම් අනුව Audio සහ Slide කාල සැකැස්ම:</div>

          <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">

            <button type="button" class="cdc-sec-btn" id="cdcAudioLoadServerBtn" style="color:#0d7a38;border-color:rgba(52,211,153,0.4);"><i class="bi bi-cloud-arrow-down-fill"></i> සූදානම් Audio Load කරන්න</button>

            <button type="button" class="cdc-sec-btn" id="cdcDriveConnectBtn"><i class="bi bi-google"></i> Drive එකට Connect කරන්න</button>

            <button type="button" class="cdc-sec-btn" id="cdcDriveSaveBtn"><i class="bi bi-cloud-arrow-up"></i> Drive එකේ Save කරන්න</button>

            <button type="button" class="cdc-sec-btn" id="cdcDriveFinishBtn" style="color:#b91c1c;"><i class="bi bi-trash"></i> වැඩ ඉවරයි — Drive එකෙන් Delete කරන්න</button>

            <button type="button" class="cdc-sec-btn" id="cdcAudioDownloadZipBtn" disabled><i class="bi bi-file-zip"></i> සියලුම Audio (.ZIP) බාගත කරන්න</button>

            <button type="button" class="cdc-sec-btn" id="cdcAudioClearAllBtn" style="color:#b91c1c;"><i class="bi bi-x-circle"></i> සියලු Audio ඉවත් කරන්න</button>

          </div>

        </div>

        <div id="cdcDriveInProgress" style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;margin-bottom:0.55rem;font-size:0.78rem;color:#475569;"></div>

        <div id="cdcDriveSaveStatus" role="status" style="display:none;margin-bottom:0.55rem;padding:0.55rem 0.75rem;border-radius:10px;font-size:0.85rem;font-weight:700;"></div>

        <div id="cdcTtsProgressWrap" style="display:none;margin:0 0 0.55rem;background:rgba(15,23,42,0.9);border:1px solid rgba(56,189,248,0.4);border-radius:12px;padding:0.6rem 0.75rem;">

          <div style="display:flex;justify-content:space-between;font-size:0.78rem;color:#12233f;">

            <span id="cdcTtsStatusText">සූදානම් වෙමින්...</span>

            <span id="cdcTtsPctText" style="font-weight:700;color:#0369a1;">0%</span>

          </div>

          <div class="cdc-tts-bar-track"><div class="cdc-tts-bar-fill" id="cdcTtsBarFill"></div></div>

        </div>

        <div class="cdc-table-wrap" style="max-height:310px;">

          <table class="cdc-tbl">

            <thead>

              <tr>

                <th style="width:34px;">#</th>

                <th style="width:210px;">වසම (වැඩසටහන්)</th>

                <th style="width:205px;">Voiceover Audio තත්ත්වය</th>

                <th style="width:92px;"><label style="display:flex;align-items:center;gap:0.3rem;cursor:pointer;"><input type="checkbox" id="cdcAudioIncludeAllChk" checked> PPTX එකට</label></th>

                <th style="min-width:210px;">Slide කාලයන් (Exact Sync තත්.)</th>

                <th style="width:155px;">ක්‍රියා</th>

              </tr>

            </thead>

            <tbody id="cdcAudioMapTbody"></tbody>

          </table>

        </div>

        <input type="file" id="cdcAudioSingleInput" accept="audio/*,.wav,.mp3,.m4a,.ogg,.webm,.aac,.flac" style="display:none;">

      </div>




      <div class="cdc-card">
        <h3 class="cdc-card-title"><i class="bi bi-fonts" style="color:#7b3fe4;"></i> Fonts PPTX එක ඇතුළටම දාන්න (එක පාරක් විතරයි)</h3>
        <p style="font-size:0.82rem;color:#475569;line-height:1.6;margin:0.3rem 0 0.4rem;">Slide ටිකේ තියෙන්නේ කලින් fonts ටිකමයි. ඒ fonts නැති computer එකකත් ඒ විදිහටම පේන්න නම්, ඔයාගේ computer එකේ තියෙන font ගොනු තුන එක පාරක් මෙතනින් තෝරන්න (Windows වල සාමාන්‍යයෙන් C:\Windows\Fonts ඇතුළේ). ගොනු සුරැකෙන්නේ මේ device එකේ browser එකේ විතරයි — website එකට upload වෙන්නේ නැහැ. ඊට පස්සේ හදන හැම PPTX එකකටම ඒවා ඇතුළටම embed වෙනවා. තෝරලා නැත්නම් PPTX එක කලින් විදිහටම හැදෙනවා.</p>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;padding:0.45rem 0;border-top:1px solid #dde6f2;">
            <span style="font-weight:700;color:#12233f;min-width:110px;">4u-Ananda</span>
            <span id="cdcFontStatus0" style="flex:1;font-size:0.8rem;color:#475569;">බලමින්...</span>
            <button type="button" class="cdc-sec-btn" id="cdcFontPick0">font ගොනුව තෝරන්න</button>
            <button type="button" class="cdc-sec-btn" id="cdcFontRemove0" style="display:none;">අයින් කරන්න</button>
            <input type="file" id="cdcFontInput0" accept=".ttf,font/ttf" style="display:none;">
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;padding:0.45rem 0;border-top:1px solid #dde6f2;">
            <span style="font-weight:700;color:#12233f;min-width:110px;">4u-Emanee</span>
            <span id="cdcFontStatus1" style="flex:1;font-size:0.8rem;color:#475569;">බලමින්...</span>
            <button type="button" class="cdc-sec-btn" id="cdcFontPick1">font ගොනුව තෝරන්න</button>
            <button type="button" class="cdc-sec-btn" id="cdcFontRemove1" style="display:none;">අයින් කරන්න</button>
            <input type="file" id="cdcFontInput1" accept=".ttf,font/ttf" style="display:none;">
          </div>
          <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;padding:0.45rem 0;border-top:1px solid #dde6f2;">
            <span style="font-weight:700;color:#12233f;min-width:110px;">Iskoola Pota</span>
            <span id="cdcFontStatus2" style="flex:1;font-size:0.8rem;color:#475569;">බලමින්...</span>
            <button type="button" class="cdc-sec-btn" id="cdcFontPick2">font ගොනුව තෝරන්න</button>
            <button type="button" class="cdc-sec-btn" id="cdcFontRemove2" style="display:none;">අයින් කරන්න</button>
            <input type="file" id="cdcFontInput2" accept=".ttf,font/ttf" style="display:none;">
          </div>
      </div>

      <div class="cdc-action-bar">

        <div>

          <div style="font-weight:700;color:#12233f;font-size:0.92rem;" id="cdcSummaryLine">වැඩසටහන් තෝරා Generate click කරන්න</div>

          <div style="font-size:0.78rem;color:#475569;margin-top:0.15rem;">පහත වගුවෙන් අවශ්‍ය නම් ඕනෑම වැඩසටහනක Subheading / News Line වෙනස් කර හෝ ඉවත් කර Generate කළ හැක.</div>

        </div>

        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;margin-top:0.6rem;">

          <label for="cdcPhotoQuality" style="font-weight:700;color:#12233f;font-size:0.88rem;">ඡායාරූප Quality (MP4 එකට උපරිම):</label>

          <select id="cdcPhotoQuality" class="cdc-input" style="flex:0 0 auto;min-width:170px;padding:0.42rem 0.65rem;font-size:0.88rem;font-weight:700;color:#12233f;background:#ffffff;border:1.5px solid #2563eb;border-radius:10px;">

            <option value="normal">සාමාන්‍ය</option>

            <option value="good">හොඳ (projector)</option>

            <option value="max">උපරිම (original)</option>

          </select>

          <span id="cdcPhotoQualityNote" style="flex:1 1 280px;font-size:0.78rem;color:#475569;line-height:1.5;"></span>

        </div>

        <div class="cdc-action-btns">

          <button type="button" class="cdc-script-btn" id="cdcGenerateScriptBtn">

            <i class="bi bi-mic-fill"></i>

            <span>News Script<small>පිටපත බලන්න • වෙනස් කරන්න • DOCX</small></span>

          </button>

          <button type="button" class="cdc-gen-btn" id="cdcGeneratePptxBtn">

            <i class="bi bi-file-earmark-slides-fill"></i>

            <span>CDC PPTX සාදන්න<small>ප්‍රවෘත්ති PPTX එක සාදා බාගත කරන්න</small></span>

          </button>

          <button type="button" class="cdc-video-btn" id="cdcVideoDataBtn" title="Video app එකට: තෝරාගත් මාසයේ audio + original ඡායාරූප + stats එක ZIP එකක් විදිහට බාගත කරන්න. PPTX එක වෙනමම තියෙනවා.">

            <i class="bi bi-camera-reels-fill"></i>

            <span>Video දත්ත Download<small>Video app එකට data package (.ZIP) — audio + original photo + stats</small></span>

          </button>

        </div>

      </div>



      <div class="cdc-card">

        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.6rem;margin-bottom:0.8rem;">

          <h3 class="cdc-card-title" style="margin:0;"><i class="bi bi-list-check" style="color:#92400e;"></i> 4. ඇතුළත් වන වැඩසටහන් පෙරදසුන (Preview &amp; Quick Edit)</h3>

          <div style="display:flex;gap:0.5rem;align-items:center;flex-wrap:wrap;">

            <input type="text" id="cdcSearchInput" class="cdc-input" style="width:220px;padding:0.38rem 0.65rem;font-size:0.8rem;" placeholder="වසම හෝ වැඩසටහන සොයන්න...">

            <button type="button" class="cdc-sec-btn" id="cdcCheckAllBtn">සියල්ල තෝරන්න</button>

            <button type="button" class="cdc-sec-btn" id="cdcUncheckAllBtn">සියල්ල ඉවත් කරන්න</button>

          </div>

        </div>

        <div class="cdc-table-wrap">

          <table class="cdc-tbl">

            <thead>

              <tr>

                <th style="width:36px;">✓</th>

                <th style="width:84px;">Audio</th>

                <th style="width:170px;">වසම</th>

                <th style="width:96px;">දිනය</th>

                <th style="width:74px;">ඡායාරූප</th>

                <th style="min-width:200px;">Subheading (20pt)</th>

                <th style="min-width:260px;">පහළ News Line (18pt)</th>

              </tr>

            </thead>

            <tbody id="cdcPreviewTbody"></tbody>

          </table>

        </div>

      </div>

    `;



    // Insert right after the last .tab-view so footer stays at bottom

    const allViews = document.querySelectorAll(".tab-view");

    const lastView = allViews[allViews.length - 1];

    lastView.insertAdjacentElement("afterend", section);



    bindViewEvents(section);

    return true;

  }



  function injectSidebarButton() {

    if (document.querySelector(`.nav-tab-btn[data-tab="${TAB_ID}"]`)) return true;

    const reportsBtn = document.querySelector('.nav-tab-btn[data-tab="reports"]');

    const nav = reportsBtn ? reportsBtn.parentElement : document.querySelector(".sidebar-nav");

    if (!nav) return false;



    const btn = document.createElement("button");

    btn.className = "nav-tab-btn admin-only";

    btn.setAttribute("data-tab", TAB_ID);

    btn.id = "navBtnCdcPptx";

    btn.innerHTML = `

      <span class="nav-icon-badge" style="background:linear-gradient(135deg,rgba(245,158,11,0.28),rgba(234,88,12,0.22));color:#92400e;"><i class="bi bi-easel2-fill"></i></span>

      <span class="nav-label">CDC ප්‍රවෘත්ති PPTX</span>

    `;

    nav.appendChild(btn);



    btn.addEventListener("click", () => {

      openCdcTab();

    });

    return true;

  }



  function openCdcTab() {

    if (window.pssApp && window.pssApp.tabTitles) {

      window.pssApp.tabTitles[TAB_ID] = TAB_TITLE;

      if (typeof window.pssApp.switchTab === "function") {

        window.pssApp.switchTab(TAB_ID);

      }

    } else {

      document.querySelectorAll(".nav-tab-btn").forEach((b) => b.classList.toggle("active", b.getAttribute("data-tab") === TAB_ID));

      document.querySelectorAll(".tab-view").forEach((v) => v.classList.toggle("active", v.id === `view-${TAB_ID}`));

      const t = document.getElementById("currentViewTitle");

      if (t) t.textContent = TAB_TITLE;

    }

    // Close mobile sidebar if open

    document.querySelector(".app-sidebar")?.classList.remove("open");

    document.querySelector(".sidebar-backdrop")?.classList.remove("active");

    refreshTabUI();

  }



  function populateMonthPillsAndDivisions() {

    const acts = getActivities();

    const monthCounts = {};

    const divCounts = {};

    let minDate = "", maxDate = "";



    acts.forEach((a) => {

      const d = String(a.date || a.activityDate || "").trim();

      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) {

        if (!minDate || d < minDate) minDate = d;

        if (!maxDate || d > maxDate) maxDate = d;

        const ym = d.slice(0, 7);

        monthCounts[ym] = (monthCounts[ym] || 0) + 1;

      }

      const gn = String(a.gnNameSi || a.gnDivision || "").trim();

      if (gn) divCounts[gn] = (divCounts[gn] || 0) + 1;

    });



    const sortedMonths = Object.keys(monthCounts).sort().reverse();

    if (state.selectedMonths.size === 0 && sortedMonths.length > 0) {

      state.selectedMonths.add(sortedMonths[0]); // Default to latest month

    }

    if (!state.startDate && maxDate) {

      state.startDate = maxDate.slice(0, 7) + "-01";

      state.endDate = maxDate;

    }



    const startInp = document.getElementById("cdcStartDate");

    const endInp = document.getElementById("cdcEndDate");

    if (startInp && !startInp.value && state.startDate) startInp.value = state.startDate;

    if (endInp && !endInp.value && state.endDate) endInp.value = state.endDate;



    const monthGrid = document.getElementById("cdcMonthGrid");

    if (monthGrid) {

      monthGrid.innerHTML = sortedMonths

        .map((ym) => {

          const sel = state.selectedMonths.has(ym) ? " selected" : "";

          return `<button type="button" class="cdc-month-pill${sel}" data-ym="${ym}"><span>${formatMonthSi(ym)}</span><span class="cnt">${monthCounts[ym]}</span></button>`;

        })

        .join("");



      monthGrid.querySelectorAll(".cdc-month-pill").forEach((pill) => {

        pill.addEventListener("click", () => {

          const ym = pill.getAttribute("data-ym");

          if (state.selectedMonths.has(ym)) {

            if (state.selectedMonths.size > 1) state.selectedMonths.delete(ym);

          } else {

            state.selectedMonths.add(ym);

          }

          state.fileName = "";

          refreshTabUI();

        });

      });

    }



    const divSel = document.getElementById("cdcDivisionSelect");

    if (divSel) {

      const sortedDivs = Object.keys(divCounts).sort((a, b) => resolveDivision4u(a).sort.localeCompare(resolveDivision4u(b).sort));

      const cur = state.selectedDivision;

      divSel.innerHTML =

        `<option value="__ALL__">සියලුම වසම් (${sortedDivs.length})</option>` +

        sortedDivs.map((gn) => `<option value="${escapeXml(gn)}">${escapeXml(gn)} (${divCounts[gn]})</option>`).join("");

      divSel.value = sortedDivs.includes(cur) ? cur : "__ALL__";

    }

  }



  function refreshTabUI() {

    populateMonthPillsAndDivisions();

    const allMatched = getFilteredActivities(true);

    const activeMatched = getFilteredActivities(false, true);



    const divSet = new Set();

    let totalPhotos = 0;

    activeMatched.forEach((a) => {

      divSet.add(String(a.gnNameSi || a.gnDivision || "").trim());

      const pArr = Array.isArray(a.photos) ? a.photos : [];

      totalPhotos += Math.min(state.maxPhotosPerSlide, pArr.length);

    });



    const divGroups = buildNewsScriptItems(activeMatched);

    const aui = getAudioUI();

    const audioReadyCount = aui ? divGroups.filter((g) => Boolean(aui.getDivisionAudio(g)) && !state.excludedAudioKeys.has(g.groupKey)).length : 0;

    const totalSlides =

      activeMatched.length +

      (state.includeDivTitles ? divGroups.length : 0) +

      (state.includeIntroBlackSlide && activeMatched.length > 0 ? 1 : 0);



    const setTxt = (id, v) => {

      const el = document.getElementById(id);

      if (el) el.textContent = String(v);

    };

    setTxt("cdcKpiDivs", divGroups.length);

    setTxt("cdcKpiProgs", activeMatched.length);

    setTxt("cdcKpiPhotos", totalPhotos);

    setTxt("cdcKpiSlides", totalSlides);

    setTxt("cdcKpiAudio", `${audioReadyCount}/${divGroups.length}`);

    if (aui) {

      aui.renderAudioMappingTable(divGroups);

      if (typeof aui.maybeAutoLoadServerAudios === "function") aui.maybeAutoLoadServerAudios(divGroups);

    }



    const fnInput = document.getElementById("cdcFileNameInput");

    if (fnInput && !state.fileName) {

      fnInput.value = computeSuggestedFileName();

    }



    const summaryEl = document.getElementById("cdcSummaryLine");

    if (summaryEl) {

      if (activeMatched.length === 0) {

        summaryEl.textContent = "තෝරාගත් කාල සීමාවට වැඩසටහන් හමු නොවීය — වෙනත් කාල සීමාවක් තෝරන්න.";

      } else {

        summaryEl.textContent = `වසම් ${divGroups.length} ක වැඩසටහන් ${activeMatched.length} ක් (සමස්ත Slides ${totalSlides} ක්${audioReadyCount > 0 ? ` • 🎙️ Sync Voiceover ${audioReadyCount}/${divGroups.length}` : ""}) සෑදීමට සූදානම්.`;

      }

    }



    const genBtn = document.getElementById("cdcGeneratePptxBtn");

    if (genBtn) genBtn.disabled = activeMatched.length === 0 || state.isGenerating;

    const videoBtn = document.getElementById("cdcVideoDataBtn");

    if (videoBtn) videoBtn.disabled = activeMatched.length === 0 || state.isGenerating;

    const scriptBtn = document.getElementById("cdcGenerateScriptBtn");

    if (scriptBtn) scriptBtn.disabled = activeMatched.length === 0;



    const tbody = document.getElementById("cdcPreviewTbody");

    if (!tbody) return;



    if (allMatched.length === 0) {

      tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:2rem;color:#475569;">තෝරාගත් කාල සීමාවට වැඩසටහන් කිසිවක් නොමැත.</td></tr>`;

      return;

    }



    tbody.innerHTML = allMatched

      .map((act) => {

        const isExcl = state.excludedIds.has(act.id);

        const defaults = cleanProgramTitleAndNews(act);

        const edit = state.edits[act.id] || defaults;

        const pCount = Array.isArray(act.photos) ? act.photos.length : 0;

        const gn = String(act.gnNameSi || act.gnDivision || "");

        const dStr = String(act.date || act.activityDate || "");

        return `

          <tr class="${isExcl ? "excluded" : ""}" data-act-id="${escapeXml(act.id)}">

            <td><input type="checkbox" class="cdc-row-chk" data-id="${escapeXml(act.id)}" ${isExcl ? "" : "checked"}></td>

            <td>${(() => { const g = divGroups.find((x) => (x.items || []).some((i) => i.id === act.id)); const a = g && aui ? aui.getDivisionAudio(g) : null; return a ? (state.excludedAudioKeys.has(g.groupKey) ? '<span style="font-size:0.7rem;color:#b91c1c;white-space:nowrap;">PPTX නෑ</span>' : '<span style="font-size:0.7rem;padding:0.15rem 0.45rem;border-radius:999px;background:rgba(16,185,129,0.2);color:#0d7a38;border:1px solid rgba(16,185,129,0.38);font-weight:700;white-space:nowrap;">🎙️ තියෙනවා</span>') : '<span style="font-size:0.7rem;color:#64748b;white-space:nowrap;">නැත</span>'; })()}</td>

            <td><div style="font-weight:700;color:#12233f;display:flex;align-items:center;gap:0.35rem;flex-wrap:wrap;"><span>${escapeXml(gn)}</span>${act.aiPolished ? '<span style="font-size:0.62rem;padding:0.08rem 0.35rem;border-radius:999px;background:rgba(16,185,129,0.2);color:#0d7a38;border:1px solid rgba(16,185,129,0.38);font-weight:700;" title="AI මගින් පිරිසිදු කළ වැඩසටහනකි">AI</span>' : ""}</div><div style="font-size:0.72rem;color:#475569;">${escapeXml(act.categoryNameSi || "")}</div></td>

            <td style="white-space:nowrap;font-variant-numeric:tabular-nums;">${escapeXml(dStr)}</td>

            <td><span class="cdc-photo-badge ${pCount === 0 ? "zero" : ""}"><i class="bi bi-images"></i> ${pCount}</span></td>

            <td><input type="text" class="cdc-inline-edit cdc-edit-sub" data-id="${escapeXml(act.id)}" value="${escapeXml(edit.subheading)}"></td>

            <td><input type="text" class="cdc-inline-edit cdc-edit-news" data-id="${escapeXml(act.id)}" value="${escapeXml(edit.newsline)}"></td>

          </tr>

        `;

      })

      .join("");



    tbody.querySelectorAll(".cdc-row-chk").forEach((chk) => {

      chk.addEventListener("change", () => {

        const id = chk.getAttribute("data-id");

        if (chk.checked) state.excludedIds.delete(id);

        else state.excludedIds.add(id);

        refreshTabUI();

      });

    });



    tbody.querySelectorAll(".cdc-edit-sub").forEach((inp) => {

      inp.addEventListener("input", () => {

        const id = inp.getAttribute("data-id");

        const act = allMatched.find((a) => a.id === id);

        if (!state.edits[id]) state.edits[id] = cleanProgramTitleAndNews(act || {});

        state.edits[id].subheading = inp.value;

      });

    });



    tbody.querySelectorAll(".cdc-edit-news").forEach((inp) => {

      inp.addEventListener("input", () => {

        const id = inp.getAttribute("data-id");

        const act = allMatched.find((a) => a.id === id);

        if (!state.edits[id]) state.edits[id] = cleanProgramTitleAndNews(act || {});

        state.edits[id].newsline = inp.value;

      });

    });

  }



  function bindViewEvents(sec) {

    const modeMonth = sec.querySelector("#cdcModeMonthBtn");

    const modeRange = sec.querySelector("#cdcModeRangeBtn");

    const mWrap = sec.querySelector("#cdcMonthPickerWrap");

    const rWrap = sec.querySelector("#cdcRangePickerWrap");



    modeMonth.addEventListener("click", () => {

      state.mode = "month";

      state.fileName = "";

      modeMonth.classList.add("active");

      modeRange.classList.remove("active");

      mWrap.style.display = "";

      rWrap.style.display = "none";

      refreshTabUI();

    });



    modeRange.addEventListener("click", () => {

      state.mode = "range";

      const _ms = Array.from(state.selectedMonths).sort();

      if (_ms.length) {

        state.startDate = _ms[0] + "-01";

        const _p = _ms[_ms.length - 1].split("-").map(Number);

        const _last = new Date(_p[0], _p[1], 0).getDate();

        state.endDate = _ms[_ms.length - 1] + "-" + String(_last).padStart(2, "0");

        const _si = document.getElementById("cdcStartDate");

        const _ei = document.getElementById("cdcEndDate");

        if (_si) _si.value = state.startDate;

        if (_ei) _ei.value = state.endDate;

      }

      state.fileName = "";

      modeRange.classList.add("active");

      modeMonth.classList.remove("active");

      mWrap.style.display = "none";

      rWrap.style.display = "";

      refreshTabUI();

    });



    sec.querySelector("#cdcSelectLatestMonthBtn").addEventListener("click", () => {

      const pills = Array.from(sec.querySelectorAll(".cdc-month-pill"));

      state.selectedMonths.clear();

      if (pills.length > 0) state.selectedMonths.add(pills[0].getAttribute("data-ym"));

      state.fileName = "";

      refreshTabUI();

    });



    sec.querySelector("#cdcSelectAllMonthsBtn").addEventListener("click", () => {

      state.selectedMonths.clear();

      sec.querySelectorAll(".cdc-month-pill").forEach((p) => state.selectedMonths.add(p.getAttribute("data-ym")));

      state.fileName = "";

      refreshTabUI();

    });



    sec.querySelector("#cdcStartDate").addEventListener("change", (e) => {

      state.startDate = e.target.value;

      state.fileName = "";

      refreshTabUI();

    });



    sec.querySelector("#cdcEndDate").addEventListener("change", (e) => {

      state.endDate = e.target.value;

      state.fileName = "";

      refreshTabUI();

    });



    sec.querySelector("#cdcDivisionSelect").addEventListener("change", (e) => {

      state.selectedDivision = e.target.value;

      refreshTabUI();

    });



    sec.querySelector("#cdcSortSelect").addEventListener("change", (e) => {

      state.sortBy = e.target.value;

      refreshTabUI();

    });



    sec.querySelector("#cdcDurationInput").addEventListener("change", (e) => {

      const v = parseFloat(e.target.value);

      state.slideDurationSec = Number.isFinite(v) && v >= 3 && v <= 25 ? v : 8;

    });



    sec.querySelector("#cdcFileNameInput").addEventListener("input", (e) => {

      state.fileName = e.target.value.trim();

    });



    sec.querySelector("#cdcIncludeDivTitles").addEventListener("change", (e) => {

      state.includeDivTitles = e.target.checked;

      refreshTabUI();

    });



    sec.querySelector("#cdcSearchInput").addEventListener("input", (e) => {

      state.searchText = e.target.value;

      refreshTabUI();

    });



    sec.querySelector("#cdcCheckAllBtn").addEventListener("click", () => {

      getFilteredActivities(true).forEach((a) => state.excludedIds.delete(a.id));

      refreshTabUI();

    });



    sec.querySelector("#cdcUncheckAllBtn").addEventListener("click", () => {

      getFilteredActivities(true).forEach((a) => state.excludedIds.add(a.id));

      refreshTabUI();

    });



    sec.querySelector("#cdcGeneratePptxBtn").addEventListener("click", () => {

      generateCdcPptx();

    });

    const videoDataBtn = sec.querySelector("#cdcVideoDataBtn");

    if (videoDataBtn) videoDataBtn.addEventListener("click", () => {

      exportVideoDataPackage();

    });

    const qualitySel = sec.querySelector("#cdcPhotoQuality");

    if (qualitySel) {

      const qualityNote = sec.querySelector("#cdcPhotoQualityNote");

      const showQualityNote = () => {

        if (qualityNote) qualityNote.textContent = PHOTO_QUALITY_PRESETS[qualitySel.value].note;

      };

      qualitySel.value = getPhotoQuality();

      showQualityNote();

      qualitySel.addEventListener("change", () => {

        _resolvedPhotoQuality = qualitySel.value;
        try { localStorage.setItem(PHOTO_QUALITY_KEY, qualitySel.value); } catch (_) {}

        showQualityNote();

      });

    }

    sec.querySelector("#cdcGenerateScriptBtn").addEventListener("click", () => {

      openNewsScriptModal();

    });

    const aui = getAudioUI();

    if (aui) aui.bindAudioEvents(sec);

    bindFontSlotEvents(sec);

  }




  // === CDC progress slides (start) ===
  // Three closing slides appended after the programme slides:
  //   1) selected-month progress   2) cumulative progress (up to that month)
  //   3) cumulative detail: top divisions, busiest days, weekday split, diversity
  // Figures always come from ALL activities (getActivities()), never from the
  // filtered/excluded selection, so excluding a programme from the deck does
  // not change the reported progress. Bars/cards are plain shapes in the
  // slide XML (no chart parts). Background is clean shapes in the dashboard
  // white theme (no news-template image); rId1 is the
  // same slideLayout2 the division-title slide uses. All text is Unicode
  // Sinhala, so it is set in Iskoola Pota (bold for headings) like the
  // programme subheading/news line — 4u-Ananda/4u-Emanee in the template
  // only carry legacy-encoded division names and would garble Unicode.
  const PROGRESS_SECTORS = [
    "ප්‍රජා දැනුවත් කිරීම්",
    "ඩෙංගු මර්ධන",
    "ආගමික හා සංස්කෘතික",
    "කෘෂිකාර්මික/ගෙවතු",
    "පරිසර හා ශ්‍රමදාන",
    "ස්වයං රැකියා/ජීවනෝපාය",
    "අධ්‍යාපන/ළමා/ක්‍රීඩා",
    "සෞඛ්‍ය සායන",
    "සමාජ සුභසාධන",
    "යටිතල පහසුකම්"
  ];
  const PROGRESS_SECTOR_COLORS = ["0284C7", "059669", "D97706", "65A30D", "0891B2", "EA580C", "DB2777", "DC2626", "7C3AED", "64748B"];
  const PROGRESS_MONTH_SHORT_SI = {
    "01": "ජන", "02": "පෙබ", "03": "මාර්", "04": "අප්‍රේ", "05": "මැයි", "06": "ජූනි",
    "07": "ජූලි", "08": "අගෝ", "09": "සැප්", "10": "ඔක්", "11": "නොවැ", "12": "දෙසැ"
  };
  const PROGRESS_WEEKDAY_SI = ["සඳුදා", "අඟහරුවාදා", "බදාදා", "බ්‍රහස්පතින්දා", "සිකුරාදා", "සෙනසුරාදා", "ඉරිදා"]; // Mon..Sun
  const PROGRESS_WEEKDAY_SHORT_SI = ["සඳු", "අඟ", "බදා", "බ්‍රහස්", "සිකු", "සෙන", "ඉරි"];
  const PROGRESS_SLIDE_RELS =
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
    `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
    `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout2.xml"/>` +
    `</Relationships>`;

  function progressDateOf(act) {
    const d = String((act && (act.date || act.activityDate)) || "").trim();
    const m = d.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (!m) return null;
    return { date: `${m[1]}-${m[2]}-${m[3]}`, ym: `${m[1]}-${m[2]}`, year: m[1], month: m[2], day: m[3] };
  }

  function progressPrevYm(ym) {
    let y = Number(ym.slice(0, 4));
    let mo = Number(ym.slice(5, 7)) - 1;
    if (mo < 1) { mo = 12; y -= 1; }
    return `${y}-${String(mo).padStart(2, "0")}`;
  }

  function progressNextYm(ym) {
    let y = Number(ym.slice(0, 4));
    let mo = Number(ym.slice(5, 7)) + 1;
    if (mo > 12) { mo = 1; y += 1; }
    return `${y}-${String(mo).padStart(2, "0")}`;
  }

  // allActivities: every activity in the dashboard.
  // filteredActivities: the programmes going into this deck (only used to
  // pick the month in date-range mode). selectedMonths/mode mirror `state`.
  function computeProgressStats(allActivities, filteredActivities, selectedMonths, mode) {
    const dated = [];
    (Array.isArray(allActivities) ? allActivities : []).forEach((act) => {
      const p = progressDateOf(act);
      if (p) dated.push({ act, ...p });
    });
    if (!dated.length) return null;
    dated.sort((a, b) => a.date.localeCompare(b.date));

    const sel = Array.from(selectedMonths || []).filter((ym) => /^\d{4}-\d{2}$/.test(String(ym))).sort();
    let monthYm = "";
    if (mode !== "range" && sel.length) {
      monthYm = sel[sel.length - 1]; // latest selected month
    } else {
      (Array.isArray(filteredActivities) ? filteredActivities : []).forEach((act) => {
        const p = progressDateOf(act);
        if (p && p.ym > monthYm) monthYm = p.ym;
      });
      if (!monthYm) monthYm = dated[dated.length - 1].ym;
    }
    const multiMonth = mode !== "range" && sel.length > 1;

    const inMonth = dated.filter((r) => r.ym === monthYm);
    const prevYm = progressPrevYm(monthYm);
    const prevCount = dated.filter((r) => r.ym === prevYm).length;
    // Cumulative = everything up to the end of the selected month, so an
    // October deck regenerated later still reports October's cumulative.
    const cum = dated.filter((r) => r.ym <= monthYm);
    if (!cum.length) return null;

    const gnOf = (r) => String(r.act.gnNameSi || r.act.gnDivision || "").trim();
    const sectorRows = (rows) => {
      const counts = {};
      rows.forEach((r) => {
        const s = String(r.act.sector || "").trim();
        if (s) counts[s] = (counts[s] || 0) + 1;
      });
      // Only sectors with data are shown (user 2026-12-16): zero-count
      // sectors are omitted from the slide entirely. Any unexpected
      // sector value in the data is kept rather than silently dropped.
      const names = PROGRESS_SECTORS.concat(Object.keys(counts).filter((s) => !PROGRESS_SECTORS.includes(s)));
      return names
        .map((name) => ({
          name,
          count: counts[name] || 0,
          color: PROGRESS_SECTOR_COLORS[PROGRESS_SECTORS.indexOf(name)] || "64748B"
        }))
        .filter((r) => r.count > 0)
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
    };

    const weekday = [0, 0, 0, 0, 0, 0, 0]; // Mon..Sun
    inMonth.forEach((r) => {
      const dow = new Date(Date.UTC(Number(r.year), Number(r.month) - 1, Number(r.day))).getUTCDay(); // 0=Sun
      weekday[(dow + 6) % 7] += 1;
    });

    const divCounts = {};
    inMonth.forEach((r) => { const g = gnOf(r); if (g) divCounts[g] = (divCounts[g] || 0) + 1; });
    const topCount = Object.values(divCounts).reduce((mx, n) => Math.max(mx, n), 0);
    const topDivisions = Object.keys(divCounts).filter((g) => divCounts[g] === topCount).sort();

    const monthCounts = {};
    cum.forEach((r) => { monthCounts[r.ym] = (monthCounts[r.ym] || 0) + 1; });
    const months = [];
    for (let ym = cum[0].ym; ym <= monthYm; ym = progressNextYm(ym)) {
      months.push({
        ym,
        count: monthCounts[ym] || 0,
        shortLabel: PROGRESS_MONTH_SHORT_SI[ym.slice(5, 7)] || ym.slice(5, 7),
        yearShort: ym.slice(2, 4),
        label: `${MONTH_NAMES_SI[ym.slice(5, 7)] || ym.slice(5, 7)} ${ym.slice(0, 4)}`
      });
    }
    const peakMonth = months.reduce((best, m) => (m.count > (best ? best.count : -1) ? m : best), null);

    // Cumulative detail (sample slide 3): top divisions overall, busiest
    // days, weekday split and sector diversity per division.
    const cumDiv = {};
    cum.forEach((r) => {
      const g = gnOf(r); if (!g) return;
      if (!cumDiv[g]) cumDiv[g] = { name: g, count: 0, sectors: new Set() };
      cumDiv[g].count += 1;
      const sec = String(r.act.sector || "").trim(); if (sec) cumDiv[g].sectors.add(sec);
    });
    const cumDivList = Object.values(cumDiv).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name));
    let lastCount=-1, lastRank=0;
    const topDivisionsCum = cumDivList.slice(0,10).map((d,i)=>{
      if(d.count!==lastCount){lastRank=i+1;lastCount=d.count;}
      return {rank:lastRank,name:d.name,count:d.count,sectors:d.sectors.size};
    });
    const diversityTop = cumDivList.slice().sort((a,b)=>b.sectors.size-a.sectors.size||b.count-a.count||a.name.localeCompare(b.name)).slice(0,5)
      .map(d=>({name:d.name,sectors:d.sectors.size,count:d.count}));
    const dayCounts={}; cum.forEach(r=>{dayCounts[r.date]=(dayCounts[r.date]||0)+1;});
    const busiestDays=Object.entries(dayCounts).map(([date,count])=>({date,count,
      label:`${MONTH_NAMES_SI[date.slice(5,7)]||date.slice(5,7)} ${Number(date.slice(8,10))}`}))
      .sort((a,b)=>b.count-a.count||a.date.localeCompare(b.date)).slice(0,4);
    const weekdayCum=[0,0,0,0,0,0,0];
    cum.forEach(r=>{const dow=new Date(Date.UTC(Number(r.year),Number(r.month)-1,Number(r.day))).getUTCDay();weekdayCum[(dow+6)%7]+=1;});
    const weekendCount=weekdayCum[5]+weekdayCum[6];
    const weekdayPct=cum.length?((cum.length-weekendCount)/cum.length)*100:0;
    const weekendPct=cum.length?(weekendCount/cum.length)*100:0;

    return {
      monthYm,
      multiMonth,
      year: monthYm.slice(0, 4),
      monthName: MONTH_NAMES_SI[monthYm.slice(5, 7)] || monthYm.slice(5, 7),
      monthCount: inMonth.length,
      monthDivisions: new Set(inMonth.map(gnOf).filter(Boolean)).size,
      monthActiveDays: new Set(inMonth.map((r) => r.date)).size,
      prevYm,
      prevMonthName: MONTH_NAMES_SI[prevYm.slice(5, 7)] || prevYm.slice(5, 7),
      prevCount,
      pctChange: prevCount > 0 ? ((inMonth.length - prevCount) / prevCount) * 100 : null,
      weekday,
      sectorsMonth: sectorRows(inMonth),
      topDivisions,
      topCount,
      cumTotal: cum.length,
      cumDivisions: new Set(cum.map(gnOf).filter(Boolean)).size,
      cumActiveDays: new Set(cum.map((r) => r.date)).size,
      cumStart: cum[0].date,
      cumEnd: cum[cum.length - 1].date,
      months,
      peakMonth,
      sectorsCum: sectorRows(cum),
      topDivisionsCum, diversityTop, busiestDays, weekdayCum, weekdayPct, weekendPct
    };
  }

  function buildProgressSlides(allActivities, filteredActivities, selectedMonths, mode) {
    const st = computeProgressStats(allActivities, filteredActivities, selectedMonths, mode);
    if (!st) return null;

    const emu = (pt) => Math.round(pt * EMU_PER_PT);
    const fillXml = (color, alpha) =>
      `<a:solidFill><a:srgbClr val="${color}">${alpha != null ? `<a:alpha val="${Math.round(alpha * 1000)}"/>` : ""}</a:srgbClr></a:solidFill>`;

    // One slide builder per slide so shape ids restart and stay unique.
    function makeSlide() {
      let sid = 1;
      const parts = [];
      const shape = (x, y, w, h, geom, fill, alpha, lineColor, linePt) => {
        sid += 1;
        const adj = geom === "roundRect" ? `<a:avLst><a:gd name="adj" fmla="val 6000"/></a:avLst>` : "<a:avLst/>";
        const line = lineColor
          ? `<a:ln w="${emu(linePt || 1)}">${fillXml(lineColor)}</a:ln>`
          : "<a:ln><a:noFill/></a:ln>";
        parts.push(
          `<p:sp><p:nvSpPr><p:cNvPr id="${sid}" name="CDCProgress${sid}"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +
          `<p:spPr><a:xfrm><a:off x="${emu(x)}" y="${emu(y)}"/><a:ext cx="${emu(w)}" cy="${emu(h)}"/></a:xfrm>` +
          `<a:prstGeom prst="${geom}">${adj}</a:prstGeom>${fill ? fillXml(fill, alpha) : "<a:noFill/>"}${line}</p:spPr></p:sp>`
        );
      };
      const text = (x, y, w, h, str, opts) => {
        const o = Object.assign({ size: 12, bold: false, color: "0F172A", align: "l", anchor: "t" }, opts || {});
        sid += 1;
        const paras = String(str == null ? "" : str).split("\n").map((lineText) =>
          `<a:p><a:pPr algn="${o.align}"><a:lnSpc><a:spcPct val="105000"/></a:lnSpc></a:pPr>` +
          `<a:r><a:rPr lang="si-LK" sz="${Math.round(o.size * 100)}"${o.bold ? ' b="1"' : ""} dirty="0">${fillXml(o.color)}` +
          `<a:latin typeface="Iskoola Pota" panose="020B0502040204020203" pitchFamily="34" charset="0"/>` +
          `<a:ea typeface="Iskoola Pota" panose="02020603050405020304" pitchFamily="18" charset="0"/>` +
          `<a:cs typeface="Iskoola Pota" panose="020B0502040204020203" pitchFamily="34" charset="0"/></a:rPr>` +
          `<a:t>${escapeXml(lineText)}</a:t></a:r></a:p>`
        ).join("");
        parts.push(
          `<p:sp><p:nvSpPr><p:cNvPr id="${sid}" name="CDCProgressText${sid}"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr>` +
          `<p:spPr><a:xfrm><a:off x="${emu(x)}" y="${emu(y)}"/><a:ext cx="${emu(w)}" cy="${emu(h)}"/></a:xfrm>` +
          `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/></p:spPr>` +
          `<p:txBody><a:bodyPr wrap="square" anchor="${o.anchor}" lIns="0" tIns="0" rIns="0" bIns="0"><a:noAutofit/></a:bodyPr>` +
          `<a:lstStyle/>${paras}</p:txBody></p:sp>`
        );
      };
      const chrome = (title, subtitle, footer) => {
        // Dashboard white/light theme: whitish background, light cards,
        // dark text, coloured section accents (user 2026-12-16).
        shape(0, 0, 960, 540, "rect", "F4F7FB");
        // Clean own background (no news-template image): soft dashboard
        // circles top-right + light header band.
        shape(790, -90, 260, 260, "ellipse", "DBEAFE", 55);
        shape(870, -60, 170, 170, "ellipse", "BFDBFE", 45);
        shape(-70, 440, 190, 190, "ellipse", "E0F2FE", 50);
        shape(0, 0, 960, 92, "rect", "EAF2FE", 88);
        shape(0, 92, 960, 2, "rect", "BFDBFE");
        shape(0, 0, 960, 6, "rect", "2563EB");
        shape(0, 0, 300, 6, "rect", "DC2626");
        shape(300, 0, 90, 6, "rect", "F59E0B");
        text(560, 18, 364, 20, "ප්‍රජා සංවර්ධන සභා • අක්මීමන", { size: 11, bold: true, color: "B45309", align: "r" });
        text(36, 16, 700, 44, title, { size: 30, bold: true, color: "0F2A5C" });
        text(36, 62, 780, 26, subtitle, { size: 14, color: "475569" });
        text(36, 510, 888, 18, footer, { size: 9.5, color: "64748B" });
      };
      const kpiCards = (cards) => {
        cards.forEach((card, i) => {
          const x = 36 + i * 226;
          shape(x + 3, 100, 210, 78, "roundRect", "D9E2F0"); // soft shadow
          shape(x, 96, 210, 78, "roundRect", "FFFFFF", null, "CBD5E1", 1.25);
          shape(x, 96, 210, 6, "roundRect", card.accent || "0284C7");
          text(x + 8, 108, 194, 38, card.value, { size: 29, bold: true, color: card.valueColor || "0F2A5C", align: "ctr" });
          text(x + 8, 148, 194, 22, card.label, { size: 11.5, color: "475569", align: "ctr" });
        });
      };
      const panel = (x, y, w, h, title) => {
        shape(x + 3, y + 4, w, h, "roundRect", "D9E2F0"); // soft shadow
        shape(x, y, w, h, "roundRect", "FFFFFF", null, "CBD5E1", 1.25);
        shape(x + 16, y + 14, 4, 18, "rect", "DC2626");
        text(x + 28, y + 11, w - 44, 24, title, { size: 15, bold: true, color: "0F2A5C" });
      };
      // Horizontal sector bars with the label on the left (wide panel).
      const sectorBarsWide = (x, y, w, rows) => {
        if (!rows.length) { text(x + 16, y + 52, w - 32, 24, "මෙම මාසයේ වැඩසටහන් වාර්තා වී නැත", { size: 13, color: "64748B" }); return; }
        const max = Math.max(1, ...rows.map((r) => r.count));
        const labelW = 182;
        const barX = x + 14 + labelW + 8;
        const barW = w - 14 - labelW - 8 - 52;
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
      // Compact sector rows: label + value on one line, thin bar below.
      const sectorBarsCompact = (x, y, w, rows) => {
        if (!rows.length) { text(x + 16, y + 52, w - 32, 24, "දත්ත වාර්තා වී නැත", { size: 13, color: "64748B" }); return; }
        const max = Math.max(1, ...rows.map((r) => r.count));
        const rowH = Math.min(40, Math.max(25, 256 / rows.length));
        const font = rowH >= 34 ? 12 : 10.5;
        rows.forEach((r, i) => {
          const ry = y + 44 + i * rowH;
          text(x + 14, ry, w - 72, 18, r.name, { size: font, color: "1E293B" });
          text(x + w - 56, ry - 1, 42, 18, String(r.count), { size: font + 1, bold: true, align: "r", color: "0F2A5C" });
          shape(x + 14, ry + 19, w - 28, 7, "roundRect", "E2E8F0");
          shape(x + 14, ry + 19, Math.max(4, ((w - 28) * r.count) / max), 7, "roundRect", r.color);
        });
      };
      const xml = () =>
        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" ` +
        `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ` +
        `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">` +
        `<p:cSld><p:spTree>` +
        `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>` +
        `<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>` +
        parts.join("") +
        `</p:spTree></p:cSld>` +
        // 10s each, click does not advance (same as programme slides), so the
        // background music started on the intro slide keeps playing over them.
        `<p:transition advClick="0" advTm="10000"><p:fade thruBlk="0"/></p:transition>` +
        `</p:sld>`;
      return { shape, text, chrome, kpiCards, panel, sectorBarsWide, sectorBarsCompact, xml };
    }

    const sourceNote = "සියලුම දත්ත ඇසුරින් සකසා ඇත";
    const pctText = st.pctChange == null ? "—" : `${st.pctChange > 0 ? "+" : ""}${st.pctChange.toFixed(1)}%`;

    // ---- Slide 1: selected month ----
    const s1 = makeSlide();
    s1.chrome(
      `${st.year} ${st.monthName} මාසික ප්‍රගතිය`,
      `ග්‍රාම නිලධාරී වසම් ${st.monthDivisions} • වැඩසටහන් ${st.monthCount}`,
      st.multiMonth
        ? `${sourceNote} • තෝරාගත් මාස කිහිපයෙන් අලුත්ම මාසය (${st.monthName}) පෙන්වයි`
        : sourceNote
    );
    s1.kpiCards([
      { value: String(st.monthCount), label: `${st.monthName} වැඩසටහන්`, accent: "0284C7" },
      { value: String(st.monthDivisions), label: "වැඩසටහන් පැවැති වසම්", accent: "059669" },
      { value: String(st.monthActiveDays), label: "ක්‍රියාකාරී දින ගණන", accent: "D97706" },
      {
        value: pctText,
        label: `${st.prevMonthName} (${st.prevCount}) හා සසඳන විට`,
        accent: "DB2777",
        valueColor: st.pctChange == null ? "0F2A5C" : st.pctChange < 0 ? "DC2626" : "059669"
      }
    ]);
    s1.panel(36, 188, 556, 312, `ක්ෂේත්‍ර අනුව වැඩසටහන් (${st.monthCount})`);
    s1.sectorBarsWide(36, 188, 556, st.sectorsMonth);

    s1.panel(608, 188, 316, 312, `සතියේ දින අනුව (${st.monthName})`);
    {
      const max = Math.max(1, ...st.weekday);
      const baseY = 188 + 196;
      const colW = (316 - 32) / 7;
      st.weekday.forEach((n, i) => {
        const cx = 608 + 16 + i * colW;
        const barH = n > 0 ? Math.max(5, (118 * n) / max) : 0;
        if (n > 0) s1.shape(cx + (colW - 22) / 2, baseY - barH, 22, barH, "roundRect", i >= 5 ? "EA580C" : "0284C7");
        s1.text(cx, baseY - barH - 20, colW, 16, String(n), { size: 11, bold: true, align: "ctr", color: n ? "0F2A5C" : "94A3B8" });
        s1.text(cx - 4, baseY + 6, colW + 8, 16, PROGRESS_WEEKDAY_SHORT_SI[i], { size: 10, align: "ctr", color: "475569" });
      });
      s1.shape(608 + 16, baseY, 316 - 32, 1.2, "rect", "CBD5E1");
      s1.shape(608 + 16, 188 + 234, 316 - 32, 1, "rect", "E2E8F0");
      const shown = st.topDivisions.slice(0, 4).join(" • ");
      const extra = st.topDivisions.length > 4 ? ` ඇතුළු වසම් ${st.topDivisions.length}ක්` : "";
      const topText = st.topCount > 0
        ? (st.topDivisions.length > 1
          ? `වැඩිම වැඩසටහන් (${st.topCount} බැගින්): ${shown}${extra}`
          : `වැඩිම වැඩසටහන් පැවැති වසම: ${shown} (${st.topCount})`)
        : "මෙම මාසයේ වැඩසටහන් වාර්තා වී නැත";
      s1.text(608 + 16, 188 + 242, 316 - 32, 62, topText, { size: 12, bold: true, color: "92400E" });
    }

    // ---- Slide 2: cumulative ----
    const s2 = makeSlide();
    s2.chrome(
      "සමුච්චිත ප්‍රගතිය",
      `${st.cumStart} සිට ${st.cumEnd} දක්වා • මාස ${st.months.length}ක්`,
      sourceNote
    );
    s2.kpiCards([
      { value: String(st.cumTotal), label: "මුළු වැඩසටහන්", accent: "0284C7" },
      {
        value: `${st.cumDivisions}/63`,
        label: `ආවරණය කළ වසම් (${Math.round((st.cumDivisions / 63) * 100)}%)`,
        accent: "059669"
      },
      { value: String(st.cumActiveDays), label: "ක්‍රියාකාරී දින ගණන", accent: "D97706" },
      {
        value: st.peakMonth ? String(st.peakMonth.count) : "—",
        label: st.peakMonth ? `උපරිම මාසය: ${st.peakMonth.label}` : "උපරිම මාසය",
        accent: "DB2777"
      }
    ]);
    s2.panel(36, 188, 556, 312, "මාසික ප්‍රගතිය");
    {
      const months = st.months;
      const max = Math.max(1, ...months.map((m) => m.count));
      const areaX = 36 + 16;
      const areaW = 556 - 32;
      const colW = areaW / months.length;
      const barW = Math.min(26, Math.max(8, colW - 10));
      const baseY = 188 + 240;
      const labelStep = Math.ceil(months.length / 16);
      months.forEach((m, i) => {
        const cx = areaX + i * colW;
        const barH = m.count > 0 ? Math.max(4, (168 * m.count) / max) : 0;
        const isSelected = m.ym === st.monthYm;
        if (m.count > 0) {
          s2.shape(cx + (colW - barW) / 2, baseY - barH, barW, barH, "roundRect", isSelected ? "F59E0B" : "0284C7");
        }
        s2.text(cx - 6, baseY - barH - 19, colW + 12, 15, String(m.count),
          { size: 10, bold: true, align: "ctr", color: m.count ? (isSelected ? "92400E" : "0F2A5C") : "94A3B8" });
        if (i % labelStep === 0 || isSelected) {
          s2.text(cx - 8, baseY + 6, colW + 16, 30, `${m.shortLabel}\n'${m.yearShort}`,
            { size: 9, align: "ctr", color: isSelected ? "92400E" : "475569" });
        }
      });
      s2.shape(areaX, baseY, areaW, 1.2, "rect", "CBD5E1");
    }
    s2.panel(608, 188, 316, 312, "ක්ෂේත්‍ර අනුව සමුච්චිත එකතුව");
    s2.sectorBarsCompact(608, 188, 316, st.sectorsCum);

    // ---- Slide 3: cumulative detail ----
    const s3 = makeSlide();
    s3.chrome(
      "සමුච්චිත විස්තරය: වසම්, දින හා විවිධත්වය",
      `${st.cumStart} සිට ${st.cumEnd} දක්වා • මුළු වැඩසටහන් ${st.cumTotal}`,
      sourceNote
    );
    // Left: top 10 divisions table
    s3.panel(36, 108, 430, 392, "වැඩිම වැඩසටහන් පැවැති වසම්");
    {
      const x=36,y=108,w=430;
      s3.text(x+16,y+42,36,18,"#",{size:11,bold:true,color:"64748B",align:"ctr"});
      s3.text(x+56,y+42,250,18,"වසම",{size:11,bold:true,color:"64748B"});
      s3.text(x+w-96,y+42,80,18,"එකතුව",{size:11,bold:true,color:"64748B",align:"r"});
      s3.shape(x+16,y+62,w-32,1,"rect","E2E8F0");
      const max=Math.max(1,...st.topDivisionsCum.map(d=>d.count));
      st.topDivisionsCum.forEach((d,i)=>{
        const ry=y+70+i*31;
        if(i%2===0) s3.shape(x+10,ry-3,w-20,28,"roundRect","F1F5F9");
        s3.shape(x+16,ry,30,22,"roundRect",i<3?"F59E0B":"DBEAFE");
        s3.text(x+16,ry+1,30,20,String(d.rank),{size:12,bold:true,align:"ctr",color:i<3?"FFFFFF":"0F2A5C"});
        s3.text(x+56,ry+1,238,20,d.name,{size:12.5,color:"1E293B"});
        s3.shape(x+56,ry+21,238,4,"roundRect","E2E8F0");
        s3.shape(x+56,ry+21,Math.max(4,238*d.count/max),4,"roundRect","0284C7");
        s3.text(x+w-96,ry,80,22,String(d.count),{size:15,bold:true,align:"r",color:"0F2A5C"});
      });
    }
    // Right top: weekday programme counts (Mon..Sun)
    s3.panel(482,108,442,188,"සතියේ දින අනුව වැඩසටහන්");
    {
      s3.text(498,108+40,410,20,`රාජකාරි දින ${st.weekdayPct.toFixed(1)}% • සති අන්ත ${st.weekendPct.toFixed(1)}%`,{size:11.5,color:"64748B"});
      const max=Math.max(1,...st.weekdayCum); const colW=410/7; const baseY=108+158;
      st.weekdayCum.forEach((n,i)=>{
        const cx=498+i*colW; const bh=n?Math.max(4,72*n/max):0;
        if(n) s3.shape(cx+(colW-26)/2,baseY-bh,26,bh,"roundRect",i>=5?"EA580C":"0284C7");
        s3.text(cx-4,baseY-bh-22,colW+8,18,String(n),{size:14,bold:true,align:"ctr",color:i>=5?"9A3412":"0F2A5C"});
        s3.text(cx-6,baseY+4,colW+12,16,PROGRESS_WEEKDAY_SI[i],{size:9.5,align:"ctr",color:"475569"});
      });
      s3.shape(498,baseY,410,1.2,"rect","CBD5E1");
    }
    // Right bottom: diversity
    s3.panel(482,312,442,188,"වැඩිම ක්‍රියාකාරකම් විවිධත්වය");
    {
      const x=482,y=312,w=442;
      s3.text(x+16,y+42,250,18,"වසම",{size:11,bold:true,color:"64748B"});
      s3.text(x+w-170,y+42,70,18,"ක්ෂේත්‍ර",{size:11,bold:true,color:"64748B",align:"ctr"});
      s3.text(x+w-96,y+42,80,18,"වැඩසටහන්",{size:11,bold:true,color:"64748B",align:"r"});
      st.diversityTop.forEach((d,i)=>{
        const ry=y+66+i*23;
        if(i%2===0) s3.shape(x+10,ry-2,w-20,21,"roundRect","F1F5F9");
        s3.text(x+16,ry,250,18,d.name,{size:12,color:"1E293B"});
        s3.text(x+w-170,ry,70,18,String(d.sectors),{size:12,bold:true,align:"ctr",color:"059669"});
        s3.text(x+w-96,ry,80,18,String(d.count),{size:12,bold:true,align:"r",color:"0F2A5C"});
      });
    }

    return {
      stats: st,
      slides: [
        { xml: s1.xml(), rels: PROGRESS_SLIDE_RELS },
        { xml: s2.xml(), rels: PROGRESS_SLIDE_RELS },
        { xml: s3.xml(), rels: PROGRESS_SLIDE_RELS }
      ]
    };
  }
  // === CDC progress slides (end) ===


  async function generateCdcPptx() {

    if (state.isGenerating) return;

    const activities = getFilteredActivities(false);

    if (!activities.length) return;



    state.isGenerating = true;

    state.cancelRequested = false;

    // Snapshot photo quality + reset photo stats for this generation.
    const genPhotoQualityKey = beginPhotoQualityRun();
    const genPhotoQualityPreset = PHOTO_QUALITY_PRESETS[genPhotoQualityKey];

    injectProgressModal();

    const modal = document.getElementById("cdcPptxProgressModal");

    Object.assign(_pptxProgress, { minimized: false, filename: "", status: "running", visible: true, kind: "PPTX" });
    const _genBtn0 = document.getElementById("cdcGeneratePptxBtn");
    if (_genBtn0) _genBtn0.disabled = true;

    setProgress(2, "CDC Template ගොනුව පූරණය කරමින්...", "assets/cdc-pptx-template.pptx");



    try {

      const JSZip = await loadJSZip();

      const tplBuf = await loadTemplateBuffer();

      const tplZip = await JSZip.loadAsync(tplBuf);



      const tplTitleXml = await tplZip.file("ppt/slides/slide1.xml").async("string");

      const tplTitleRels = await tplZip.file("ppt/slides/_rels/slide1.xml.rels").async("string");

      const tplProgXml = await tplZip.file("ppt/slides/slide2.xml").async("string");

      const tplProgRels = await tplZip.file("ppt/slides/_rels/slide2.xml.rels").async("string");

      const origPresXml = await tplZip.file("ppt/presentation.xml").async("string");

      const origPresRels = await tplZip.file("ppt/_rels/presentation.xml.rels").async("string");

      const origContentTypes = await tplZip.file("[Content_Types].xml").async("string");



      const AudioEngine = window.CDCPptxAudio;

      const aui = getAudioUI();

      const useIntroBlack = Boolean(state.includeIntroBlackSlide && AudioEngine);

      let useSwoosh = Boolean(state.includeDivTitles && state.includeTitleSwoosh && AudioEngine);
      let wooshWarn = "";



      // Build clean output zip copying all shared non-slide files from template

      const outZip = new JSZip();

      const copyTasks = [];

      tplZip.forEach((relPath, entry) => {

        if (entry.dir) return;

        if (relPath.startsWith("ppt/slides/")) return;

        if (relPath === "ppt/media/image6.jpg") return;

        if (relPath === "ppt/media/cdc_bg_music.mp3") return; // attenuated copy added below

        if (relPath === "ppt/media/cdc_title_swoosh.mp3") return; // soft-onset copy added below (template burst starts with a "tos" hit)

        if (relPath === "ppt/presentation.xml" || relPath === "ppt/_rels/presentation.xml.rels" || relPath === "[Content_Types].xml" || relPath === "docProps/app.xml") return;

        copyTasks.push(entry.async("uint8array").then((bytes) => outZip.file(relPath, bytes)));

      });

      await Promise.all(copyTasks);

      const embeddedFonts = await loadLocalEmbeddedFonts();
      embeddedFonts.forEach((f, i) => outZip.file(`ppt/fonts/font${i + 1}.fntdata`, f.bytes));
      if (useIntroBlack) outZip.file("ppt/media/cdc_bg_music.mp3", await fetchBase64Bytes("assets/cdc-bg-music-low.mp3.b64"));
      // 2026-12-17 woosh v2: the template swoosh is two sounds -- a percussive
      // burst (peak -7dBFS at ~110ms, the "doa/tos" hit) then the real woosh
      // swell peaking at ~1.27s. Soft-v1's 160ms fade only cut the burst peak
      // to -11dBFS, still clearly heard. Soft-v2 trims the leading silence,
      // fades in raised-cosine over 400ms and is -6dB overall: burst peak
      // -35dBFS (below the BG music), swell peak -9.6dBFS, still audible.
      // If the soft asset cannot be loaded from any path, omit the woosh and
      // warn -- never fall back to the template burst (excluded from the copy
      // above), and never fail the whole PPTX for the woosh.
      if (useSwoosh) {
        const swooshBytes = await fetchSoftSwooshBytes();
        if (swooshBytes) {
          outZip.file("ppt/media/cdc_title_swoosh.mp3", swooshBytes);
        } else {
          useSwoosh = false;
          wooshWarn = " ⚠️ Woosh ශබ්දය load වුණේ නැහැ, ඒ නිසා Woosh එක නැතුව PPTX එක හැදුවා (පරණ tos ශබ්දය දාලා නැහැ).";
          console.warn("[CDC PPTX Tab] Soft woosh unavailable; generating without woosh.");
        }
      }



      // Unified division grouping (exact same order as News Script & Audio Mapping Table!)

      const groups = buildNewsScriptItems(activities);



      let slideNum = 0;

      let doneProgs = 0;

      const totalProgs = activities.length;



      // 0. Optional Slide 1: Pure Black Opening Slide + Full-Presentation Background Music (NO video slide!)

      if (useIntroBlack) {

        slideNum++;

        outZip.file(`ppt/slides/slide${slideNum}.xml`, AudioEngine.buildIntroBlackSlideXml());

        outZip.file(`ppt/slides/_rels/slide${slideNum}.xml.rels`, AudioEngine.buildIntroBlackSlideRels());

      }



      for (const grp of groups) {

        if (state.cancelRequested) throw new Error("__CANCELLED__");



        // 1. Optional Division Title Slide (+ optional Woosh sound!)

        if (state.includeDivTitles) {

          slideNum++;

          let sXml = tplTitleXml

            .replace("{{DIV_TITLE_L1}}", escapeXml(grp.info.l1))

            .replace("{{DIV_TITLE_L2}}", escapeXml(grp.info.l2));

          let sRels = tplTitleRels;

          if (useSwoosh) {

            const injected = AudioEngine.injectTitleSwooshXml(sXml, sRels);

            sXml = injected.xml;

            sRels = injected.rels;

          }

          outZip.file(`ppt/slides/slide${slideNum}.xml`, sXml);

          outZip.file(`ppt/slides/_rels/slide${slideNum}.xml.rels`, sRels);

        }



        // Lookup attached / auto-generated division voiceover audio & exact synced per-slide timings

        const divAudioRaw = aui ? aui.getDivisionAudio(grp) : null;

        const divAudio = divAudioRaw && !state.excludedAudioKeys.has(grp.groupKey) ? divAudioRaw : null;

        if (divAudio && aui) aui.ensureSlideDurationsMatchCount(divAudio, grp);



        // 2. Program Slides

        for (let pIdx = 0; pIdx < grp.items.length; pIdx++) {

          const act = grp.items[pIdx];

          const durSec = (divAudio && Array.isArray(divAudio.slideDurations) && divAudio.slideDurations[pIdx])

            ? divAudio.slideDurations[pIdx]

            : (state.slideDurationSec || 8);

          const durMs = Math.round(durSec * 1000);

          const crawlStartX = (CRAWL_END_X + CRAWL_SPEED * durSec).toFixed(5);

          if (state.cancelRequested) throw new Error("__CANCELLED__");

          slideNum++;

          doneProgs++;



          const pct = 8 + (doneProgs / totalProgs) * 82;

          setProgress(

            pct,

            `Slide ${slideNum} සකසමින් (${doneProgs}/${totalProgs}) — ${grp.gn}`,

            `${act.date || ""} • ඡායාරූප බාගත කර crop කරමින්... • Quality: ${genPhotoQualityPreset.label}`

          );



          const defaults = cleanProgramTitleAndNews(act);

          const textData = state.edits[act.id] || defaults;

          const dateStr = String(act.date || act.activityDate || "").trim();



          // Fetch real photos (strictly NO AI images!)

          const rawPhotos = (Array.isArray(act.photos) ? act.photos : []).slice(0, state.maxPhotosPerSlide);

          const fetchedPhotos = [];

          if (rawPhotos.length > 0) {

            const fetched = await Promise.all(rawPhotos.map((p) => fetchPhotoBlob(p)));

            fetched.forEach((f) => {

              if (f) fetchedPhotos.push(f);

            });

          }



          // Compute exact collage slots inside TV Frame bounds

          const picXmlParts = [];

          const extraRels = [];

          const nImgs = fetchedPhotos.length;



          if (nImgs === 0) {

            const xEmu = Math.round(COLLAGE_LEFT_PT * EMU_PER_PT);

            const yEmu = Math.round(COLLAGE_TOP_PT * EMU_PER_PT);

            const cxEmu = Math.round(COLLAGE_W_PT * EMU_PER_PT);

            const cyEmu = Math.round(COLLAGE_H_PT * EMU_PER_PT);

            picXmlParts.push(

              `<p:sp><p:nvSpPr><p:cNvPr id="1001" name="CDCEmptyFrame"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>` +

              `<p:spPr><a:xfrm><a:off x="${xEmu}" y="${yEmu}"/><a:ext cx="${cxEmu}" cy="${cyEmu}"/></a:xfrm>` +

              `<a:prstGeom prst="rect"><a:avLst/></a:prstGeom>` +

              `<a:solidFill><a:srgbClr val="0F172A"/></a:solidFill>` +

              `<a:ln w="${BORDER_EMU}"><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill></a:ln></p:spPr></p:sp>`

            );

          } else if (nImgs === 1) {

            // Single real photo: keep natural upright look without distorting or duplicating.
            // The probed pixel size decides the slot width first, so the
            // photo is cropped once at full quality (no test crop + recrop).
            const only = fetchedPhotos[0];
            const onlyRatio = only.width > 0 && only.height > 0 ? only.width / only.height : 1.33;
            let slotW = COLLAGE_W_PT;
            let slotLeft = COLLAGE_LEFT_PT;
            if (onlyRatio < 1.25) {
              // Portrait or near-square single photo -> center nicely inside TV frame
              slotW = Math.min(COLLAGE_W_PT, Math.max(300, Math.round(COLLAGE_H_PT * Math.max(0.95, onlyRatio))));
              slotLeft = COLLAGE_LEFT_PT + (COLLAGE_W_PT - slotW) / 2;
            }
            const singleCrop = await cropBlobToSlotJpeg(only, slotW, COLLAGE_H_PT);
            const finalBytes = singleCrop.bytes;
            noteEmbeddedPhoto(finalBytes);

            const mName = `cdc_s${slideNum}_p1.jpg`;

            outZip.file(`ppt/media/${mName}`, finalBytes, { compression: "STORE" });

            const rId = "rId21";

            extraRels.push(`<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${mName}"/>`);

            picXmlParts.push(

              buildPicXml(

                1001,

                rId,

                Math.round(slotLeft * EMU_PER_PT),

                Math.round(COLLAGE_TOP_PT * EMU_PER_PT),

                Math.round(slotW * EMU_PER_PT),

                Math.round(COLLAGE_H_PT * EMU_PER_PT),

                1

              )

            );

          } else if (nImgs > 1) {

            const slotW = COLLAGE_W_PT / nImgs;

            for (let i = 0; i < nImgs; i++) {

              const slotLeft = COLLAGE_LEFT_PT + i * slotW;

              const cropped = await cropBlobToSlotJpeg(fetchedPhotos[i], slotW, COLLAGE_H_PT);

              noteEmbeddedPhoto(cropped.bytes);

              const mName = `cdc_s${slideNum}_p${i + 1}.jpg`;

              outZip.file(`ppt/media/${mName}`, cropped.bytes, { compression: "STORE" });

              const rId = `rId${21 + i}`;

              extraRels.push(`<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${mName}"/>`);

              picXmlParts.push(

                buildPicXml(

                  1001 + i,

                  rId,

                  Math.round(slotLeft * EMU_PER_PT),

                  Math.round(COLLAGE_TOP_PT * EMU_PER_PT),

                  Math.round(slotW * EMU_PER_PT),

                  Math.round(COLLAGE_H_PT * EMU_PER_PT),

                  i + 1

                )

              );

            }

          }



          // Fit Subheading strictly inside red Parallelogram 10 (keeps 20pt; only scales down if genuinely too long)

          const fittedSub = fitSubheadingToRedBar(textData.subheading);

          // Fit News Line strictly inside bottom white strip at 18pt so it NEVER overflows

          const fittedNewsObj = fitNewsLineWithFont(textData.newsline, act);
          const fittedNews = fittedNewsObj.text;

          // Space-align top-left division badge inside both slanted parallelograms without clipping

          const badgeLines = formatBadgeLines(grp.info);



          // Replace placeholders in Program Slide XML

          let pXml = tplProgXml

            .replace("{{BADGE_L1}}", escapeXml(badgeLines.l1))

            .replace("{{BADGE_L2}}", escapeXml(badgeLines.l2))

            .replace("{{PROG_DATE}}", escapeXml(dateStr))

            .replace("{{PROG_NEWSLINE}}", escapeXml(fittedNews));
          // News line font: shrink to fit full sentence in white bar
          pXml = pXml.replace(
            new RegExp("(<a:rPr[^>]*\\ssz=\")\\d+(\"[\\s\\S]{0,200}?<a:t>" + fittedNews.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").slice(0, 30) + ")"),
            "$1" + fittedNewsObj.szHundredths + "$2"
          );



          // Update shape id="3" (Subheading inside red Parallelogram 10) with fitted text & exact font size

          pXml = pXml.replace(

            /(<p:sp><p:nvSpPr><p:cNvPr id="3" name="Content Placeholder 2"[\s\S]*?<a:rPr[^>]*\ssz=")\d+("[\s\S]*?<a:t>)\s*\{\{PROG_SUBHEADING\}\}(<\/a:t>[\s\S]*?<a:endParaRPr[^>]*\ssz=")\d+(")/,

            `$1${fittedSub.szHundredths}$2${escapeXml(fittedSub.text)}$3${fittedSub.szHundredths}$4`

          );

          // Fallback token replace in case XML attributes ever differ

          pXml = pXml.replace("{{PROG_SUBHEADING}}", escapeXml(fittedSub.text));



          // Update News Line crawl animation path & duration (exact fixed end point & speed)

          pXml = pXml.replace(

            /(<p:animMotion[^>]*\spath=")[^"]+("[\s\S]*?<p:cTn\s+id="30"\s+dur=")\d+(")/,

            `$1M ${crawlStartX} 0.00139 L ${CRAWL_END_X} 0.00139 $2${durMs}$3`

          );



          // Update slide transition advance time to match duration

          pXml = pXml.replace(/advTm="\d+"/g, `advTm="${durMs}"`);



          // Replace placeholder <p:pic> inside Group 32 (id="29") with real cropped collage pics

          pXml = pXml.replace(

            /(<p:grpSp><p:nvGrpSpPr><p:cNvPr id="29" name="Group 32"[\s\S]*?<\/p:grpSpPr>)[\s\S]*?(<\/p:grpSp>)/,

            `$1${picXmlParts.join("")}$2`

          );



          // Build clean slide rels (remove placeholder rId7, add new real photo rels)

          let pRels = tplProgRels.replace(/<Relationship[^>]*Id="rId7"[^>]*\/>/g, "");

          pRels = pRels.replace("</Relationships>", `${extraRels.join("")}</Relationships>`);



          // Embed division Voiceover Audio on the FIRST program slide of this division (plays across all slides of this division!)

          if (pIdx === 0 && divAudio && divAudio.bytes && AudioEngine) {

            const voExt = divAudio.ext || "wav";

            const voMediaName = `cdc_vo_${String(grp.num).padStart(2, "0")}_${grp.info.key}.${voExt}`;

            outZip.file(`ppt/media/${voMediaName}`, (voExt === "wav" && AudioEngine.softenWavOnset) ? AudioEngine.softenWavOnset(divAudio.bytes, 45) : divAudio.bytes);

            const injectedVo = AudioEngine.injectVoiceoverAudioXml(

              pXml,

              pRels,

              voMediaName,

              divAudio.name || voMediaName,

              grp.items.length

            );

            pXml = injectedVo.xml;

            pRels = injectedVo.rels;

          }



          // No transition sound / stale media event on programme slides:
          // only the division woosh and narration should ever be heard.
          pXml = pXml
            .replace(/<p:sndAc>[\s\S]*?<\/p:sndAc>/g, "")
            .replace(/<p:snd[^>]*\/>/g, "")
            .replace(/<p:extLst>[\s\S]*?<\/p:extLst>/g, (m) => m.includes("showEvtLst") ? "" : m);

          outZip.file(`ppt/slides/slide${slideNum}.xml`, pXml);

          outZip.file(`ppt/slides/_rels/slide${slideNum}.xml.rels`, pRels);

        }

      }



      // Closing progress slides: selected month + cumulative, computed from
      // ALL activities (not the filtered/excluded selection). A failure here
      // must never lose the programme deck, so it only warns.
      if (state.includeProgressSlides !== false && !state.cancelRequested) {
        try {
          const progress = buildProgressSlides(getActivities(), activities, state.selectedMonths, state.mode);
          if (progress) {
            progress.slides.forEach((slide) => {
              slideNum++;
              outZip.file(`ppt/slides/slide${slideNum}.xml`, slide.xml);
              outZip.file(`ppt/slides/_rels/slide${slideNum}.xml.rels`, slide.rels);
            });
            setProgress(92, "ප්‍රගති Slides එකතු කරමින්...", `${progress.stats.monthName} ${progress.stats.year} • සමුච්චිත ${progress.stats.cumTotal}`);
          }
        } catch (progressErr) {
          console.warn("[CDC PPTX Tab] Progress slides skipped:", progressErr);
        }
      }



      if (state.cancelRequested) throw new Error("__CANCELLED__");

      setProgress(93, "PowerPoint ගොනුව අසුරමින් (Packaging .PPTX)...", `සමස්ත Slides ${slideNum} ක්`);



      // Update presentation.xml <p:sldIdLst>

      const sldIdsXml = [];

      const presSlideRels = [];

      const ctOverrides = [];

      for (let i = 1; i <= slideNum; i++) {

        const sldId = 255 + i;

        const rId = `rId${100 + i}`;

        sldIdsXml.push(`<p:sldId id="${sldId}" r:id="${rId}"/>`);

        presSlideRels.push(

          `<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${i}.xml"/>`

        );

        ctOverrides.push(

          `<Override PartName="/ppt/slides/slide${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`

        );

      }



      const fontRels = [];
      const embeddedFontLst = embeddedFonts.length ? `<p:embeddedFontLst>${embeddedFonts.map((f, i) => {
        fontRels.push(`<Relationship Id="rId${901 + i}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/font" Target="fonts/font${i + 1}.fntdata"/>`);
        const panose = f.meta.panose.map((b) => b.toString(16).padStart(2, "0").toUpperCase()).join("");
        // Match the slide runs exactly (4u faces are pitchFamily 2 in the
        // template, Iskoola Pota 34) and point the bold slot at the same
        // face: the title/footer runs are b="1" but these legacy fonts have
        // only one face, and a regular-only entry lets some readers fall
        // back for bold runs instead of using the embedded face.
        const pitch = f.typeface === "Iskoola Pota" ? 34 : 2;
        return `<p:embeddedFont><p:font typeface="${f.typeface}" panose="${panose}" pitchFamily="${pitch}" charset="0"/><p:regular r:id="rId${901 + i}"/><p:bold r:id="rId${901 + i}"/></p:embeddedFont>`;
      }).join("")}</p:embeddedFontLst>` : "";
      const newPresXml = origPresXml
        .replace(/<p:sldIdLst>[\s\S]*?<\/p:sldIdLst>/, `<p:sldIdLst>${sldIdsXml.join("")}</p:sldIdLst>`)
        .replace(/saveSubsetFonts="1"/, embeddedFonts.length ? `embedTrueTypeFonts="1" saveSubsetFonts="0"` : `saveSubsetFonts="1"`)
        .replace(/(<p:notesSz[^>]*\/>)/, `$1${embeddedFontLst}`);

      let newPresRels = origPresRels.replace(/<Relationship[^>]*Type="[^"]*\/slide"[^>]*\/>/g, "");

      newPresRels = newPresRels.replace("</Relationships>", `${presSlideRels.join("")}${fontRels.join("")}</Relationships>`);



      let newContentTypes = origContentTypes.replace(/<Override[^>]*PartName="\/ppt\/slides\/slide\d+\.xml"[^>]*\/>/g, "");

      if (embeddedFonts.length && !newContentTypes.includes('Extension="fntdata"')) newContentTypes = newContentTypes.replace("</Types>", `<Default Extension="fntdata" ContentType="application/x-fontdata"/></Types>`);
      newContentTypes = newContentTypes.replace("</Types>", `${ctOverrides.join("")}</Types>`);



      const newAppXml =

        `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +

        `<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties">` +

        `<Application>Microsoft Office PowerPoint</Application>` +

        `<Slides>${slideNum}</Slides>` +

        `</Properties>`;



      outZip.file("ppt/presentation.xml", newPresXml);

      outZip.file("ppt/_rels/presentation.xml.rels", newPresRels);

      outZip.file("[Content_Types].xml", newContentTypes);

      outZip.file("docProps/app.xml", newAppXml);



      const blob = await outZip.generateAsync(

        {

          type: "blob",

          mimeType: "application/vnd.openxmlformats-officedocument.presentationml.presentation",

          compression: "DEFLATE",

          compressionOptions: { level: 6 }

        },

        (meta) => {

          setProgress(93 + (meta.percent || 0) * 0.06, "PowerPoint ගොනුව අසුරමින්...", `${Math.round(meta.percent || 0)}%`);

        }

      );



      setProgress(99, "ගොනුව බාගත කරමින්...", `Slides ${slideNum} ක් සැකසුණා.`);



      let fname = (state.fileName || computeSuggestedFileName()).trim();

      if (!fname.toLowerCase().endsWith(".pptx")) fname += ".pptx";



      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");

      a.href = url;

      a.download = fname;

      document.body.appendChild(a);

      a.click();
      _pptxProgress.filename = fname;
      const sizeMb = blob.size / (1024 * 1024);

      const photoSummary = photoStatsSummary();

      const sizeWarn = sizeMb > 80 ? ` ⚠️ File එක ලොකුයි (${sizeMb.toFixed(0)}MB) — pen එකට දාන්න/අරන් යන්න වෙලා යන්න පුළුවන්.` +
        (genPhotoQualityKey === "max" ? ` ඕන නම් Quality එක "හොඳ" කරලා ආයෙත් හදන්න (එතකොට photo quality එක ටිකක් අඩු වෙනවා).` : "") : "";

      setProgress(100, "ඉවරයි ✓ Done — PPTX එක බාගත වුණා", `${fname} • ${sizeMb.toFixed(1)}MB • Photo Quality: ${genPhotoQualityPreset.label} • ${photoSummary.text} • Slides ${slideNum} ක් • Fonts embed: ${embeddedFonts.length ? embeddedFonts.map((f) => f.typeface).join(", ") : "නැහැ"}. Audio ටික අයින් කරනකම් තියෙනවා, ඕන වෙලාවක ආයෙත් download කරන්න පුළුවන්.${useSwoosh ? " • Woosh soft-v2" : ""}${photoSummary.warn}${sizeWarn}${wooshWarn}`, "done");

      setTimeout(() => {

        document.body.removeChild(a);

        URL.revokeObjectURL(url);

      }, 2000);




      setTimeout(() => {
        if (window.CdcDriveWork && CdcDriveWork.isConnected() && confirm("PPT එක හදලා ඉවරද? Drive එකේ audio සහ script delete කරන්නද?")) {
          window.__cdcDriveFinishConfirmed = true;
          const fb = document.getElementById("cdcDriveFinishBtn");
          if (fb) fb.click();
        }
      }, 1600);

    } catch (err) {

      if (err && err.message === "__CANCELLED__") {

        _pptxProgress.visible = false; renderPptxProgress();

      } else {

        console.error("[CDC PPTX Tab] Error:", err);

        setProgress(0, "දෝෂයක් ඇතිවිය ✗: " + (err ? err.message : "Unknown error"), "නැවත උත්සාහ කරන්න.", "error");

      }

    } finally {

      endPhotoQualityRun();

      state.isGenerating = false;

      const genBtn = document.getElementById("cdcGeneratePptxBtn");

      if (genBtn) genBtn.disabled = false;

    }

  }



  // === CDC video data export (start) ===
  // Separate "Video දත්ත Download" package for the Windows video app
  // (decision 2026-12-26). PPTX generation is NOT changed by this section:
  // it only reads the same selection/audio/photo state and exports a zip
  // (data.json + audio/<code>.<ext> + images/<code>/<programme>/<n>.<ext>
  // at උපරිම original quality). data.json also carries history rows
  // (all activities up to month end, included divisions only) so the app
  // can compute subset progress/ticker for a combined MP4. Package schema
  // v1 (additive) is documented in cdc-video-app/PACKAGE-FORMAT.md.
  // The pure builders between the
  // "pure builders" markers take plain data only (no DOM/state), so they
  // can be unit-tested in Node by extracting this section.
  // --- pure builders (start) ---
  const VIDEO_PACKAGE_SCHEMA_VERSION = 1;
  const VIDEO_DIVISIONS_TOTAL = 63;
  const VIDEO_SECTORS_TOTAL = 10;

  function videoRound3(n) {
    const v = Number(n);
    return Number.isFinite(v) ? Math.round(v * 1000) / 1000 : null;
  }

  function videoMonthNameSi(ym) {
    const m = String(ym || "").slice(5, 7);
    return MONTH_NAMES_SI[m] || m;
  }

  // Per-programme timings from the audio entry's slideDurations (the exact
  // sync durations the PPTX uses). Returns null when the durations do not
  // line up 1:1 with the programmes, so the app never guesses a sync.
  function videoTimingsFromSlideDurations(slideDurations, programmeCount) {
    if (!Array.isArray(slideDurations) || slideDurations.length !== programmeCount || programmeCount === 0) return null;
    let acc = 0;
    const out = [];
    for (const d of slideDurations) {
      const dur = Number(d);
      if (!Number.isFinite(dur) || dur <= 0) return null;
      out.push({ startSec: videoRound3(acc), endSec: videoRound3(acc + dur), durationSec: videoRound3(dur) });
      acc += dur;
    }
    return out;
  }

  // All 10 canonical sectors (zero counts kept, canonical order), plus any
  // unexpected sector value found in the data, appended rather than dropped.
  function videoSectorRows(sectorNames, sectorList) {
    const counts = {};
    (sectorList || []).forEach((s) => {
      const name = String(s || "").trim();
      if (name) counts[name] = (counts[name] || 0) + 1;
    });
    const names = (sectorNames || []).concat(Object.keys(counts).filter((s) => !(sectorNames || []).includes(s)));
    return names.map((name) => ({ nameSi: name, count: counts[name] || 0 }));
  }

  // Sidebar figures for one wasam. monthSectors/diversity are counts of
  // distinct canonical sectors; sectors[] is the cumulative per-sector
  // count for the glass sector buttons, monthSectorList[] the same for the
  // selected month only.
  function buildVideoSidebar(monthSectors, cumSectors, sectorNames) {
    const monthRows = videoSectorRows(sectorNames, monthSectors);
    const cumRows = videoSectorRows(sectorNames, cumSectors);
    const monthActive = monthRows.filter((r) => r.count > 0).length;
    const cumActive = cumRows.filter((r) => r.count > 0).length;
    return {
      monthCount: (monthSectors || []).length,
      monthSectors: monthActive,
      monthSectorsTotal: VIDEO_SECTORS_TOTAL,
      totalCount: (cumSectors || []).length,
      diversity: cumActive,
      diversityTotal: VIDEO_SECTORS_TOTAL,
      diversityPct: Math.round((cumActive / VIDEO_SECTORS_TOTAL) * 100),
      sectors: cumRows,
      monthSectorList: monthRows
    };
  }

  // Group every activity's sector by resolved division code, split into
  // selected-month rows and cumulative (up to month end) rows. Division
  // identity comes only from resolveCode(gnNameSi), so 155/ඒ, 155/ඒෆ් and
  // 155/ඒච් stay three different divisions and are never merged.
  function collectVideoDivisionRows(allActivities, monthYm, resolveCode) {
    const byCode = {};
    (Array.isArray(allActivities) ? allActivities : []).forEach((act) => {
      const d = String((act && (act.date || act.activityDate)) || "").trim();
      const ym = /^\d{4}-\d{2}/.test(d) ? d.slice(0, 7) : "";
      if (!ym || ym > monthYm) return;
      const gn = String(act.gnNameSi || act.gnDivision || "").trim();
      if (!gn) return;
      const code = resolveCode(gn);
      if (!code) return;
      if (!byCode[code]) byCode[code] = { month: [], cum: [] };
      byCode[code].cum.push(String(act.sector || "").trim());
      if (ym === monthYm) byCode[code].month.push(String(act.sector || "").trim());
    });
    return byCode;
  }

  // Validate/sort history rows: only divisions included in the package,
  // only full YYYY-MM-DD dates up to the end of the package month, sorted
  // by date (then code/sector so the order is deterministic). Rows are
  // kept exactly as counted — duplicates included, nothing deduplicated —
  // so per-division history counts match the sidebar totalCount.
  function videoHistoryRows(rows, monthYm, divisionCodes) {
    const allowed = new Set(Array.from(divisionCodes || []).map((c) => String(c || "")).filter(Boolean));
    const out = [];
    (Array.isArray(rows) ? rows : []).forEach((r) => {
      const m = String((r && r.date) || "").trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
      if (!m) return;
      const date = `${m[1]}-${m[2]}-${m[3]}`;
      if (date.slice(0, 7) > monthYm) return;
      const divisionCode = String((r && r.divisionCode) || "").trim();
      if (!allowed.has(divisionCode)) return;
      out.push({ date, sectorSi: String((r && r.sectorSi) || "").trim(), divisionCode });
    });
    out.sort((a, b) => a.date.localeCompare(b.date)
      || a.divisionCode.localeCompare(b.divisionCode)
      || a.sectorSi.localeCompare(b.sectorSi));
    return out;
  }

  // History for combined-MP4 subset stats (additive schema v1, phase 2B):
  // EVERY activity (not just the selected month's programmes, and unticked
  // programmes included — same basis as ticker/progress/sidebar) up to the
  // end of the package month, for the divisions included in the package
  // only. The Windows app filters these rows to the wasam subset the user
  // selects there and computes the final 3 progress slides + ticker for
  // that subset exactly, with denominators = selected wasam count.
  // divisionCode is the resolved division key, identical to
  // divisions[].code, so 155/ඒ (155_a), 155/ඒෆ් (155_f) and 155/ඒච්
  // (155_h) stay three different divisions and are never merged.
  // sectorSi is the activity's sector as stored (one of the 10 canonical
  // sectors; an unexpected value is kept rather than dropped, matching
  // computeProgressStats/sidebar behaviour, so counts never silently shrink).
  function buildVideoHistory(allActivities, monthYm, divisionCodes, resolveCode) {
    const rows = [];
    (Array.isArray(allActivities) ? allActivities : []).forEach((act) => {
      const gn = String((act && (act.gnNameSi || act.gnDivision)) || "").trim();
      if (!gn || typeof resolveCode !== "function") return;
      const resolved = resolveCode(gn);
      const code = String((resolved && typeof resolved === "object" ? resolved.key : resolved) || "").trim();
      if (!code) return;
      rows.push({
        date: String((act && (act.date || act.activityDate)) || "").trim(),
        sectorSi: String((act && (act.sector || act.sectorSi)) || "").trim(),
        divisionCode: code
      });
    });
    return { activities: videoHistoryRows(rows, String(monthYm || ""), divisionCodes) };
  }

  function videoWeekdayRows(countsMonSun) {
    return PROGRESS_WEEKDAY_SI.map((name, i) => ({
      nameSi: name,
      shortSi: PROGRESS_WEEKDAY_SHORT_SI[i],
      count: Number((countsMonSun || [])[i]) || 0
    }));
  }

  function videoProgressSectorRows(rows) {
    return (rows || []).map((r) => ({
      nameSi: r.name,
      count: r.count,
      colorHex: "#" + String(r.color || "64748B").replace(/^#/, "")
    }));
  }

  // Map computeProgressStats() output (the exact figures behind the 3 PPTX
  // progress slides) into the package progress object. Previous-month
  // figures are included for the ticker/comparison, with displayRules
  // telling the app never to show a previous-month decrease.
  function buildVideoProgress(st, sectorNames) {
    if (!st) return null;
    const monthAll = videoSectorRows(sectorNames, []);
    const cumAll = videoSectorRows(sectorNames, []);
    (st.sectorsMonth || []).forEach((r) => {
      const row = monthAll.find((x) => x.nameSi === r.name);
      if (row) row.count = r.count; else monthAll.push({ nameSi: r.name, count: r.count });
    });
    (st.sectorsCum || []).forEach((r) => {
      const row = cumAll.find((x) => x.nameSi === r.name);
      if (row) row.count = r.count; else cumAll.push({ nameSi: r.name, count: r.count });
    });
    const monthsAll = (st.months || []).map((m) => ({
      ym: m.ym,
      year: Number(m.ym.slice(0, 4)),
      month: Number(m.ym.slice(5, 7)),
      monthNameSi: videoMonthNameSi(m.ym),
      shortSi: m.shortLabel,
      count: m.count
    }));
    const weekendCount = (Number((st.weekdayCum || [])[5]) || 0) + (Number((st.weekdayCum || [])[6]) || 0);
    return {
      monthly: {
        ym: st.monthYm,
        year: Number(st.year),
        month: Number(st.monthYm.slice(5, 7)),
        monthNameSi: st.monthName,
        programmes: st.monthCount,
        divisions: st.monthDivisions,
        divisionsTotal: VIDEO_DIVISIONS_TOTAL,
        activeDays: st.monthActiveDays,
        prevYm: st.prevYm,
        prevMonthNameSi: st.prevMonthName,
        prevProgrammes: st.prevCount,
        sectors: videoProgressSectorRows(st.sectorsMonth),
        sectorsAll: monthAll,
        weekday: videoWeekdayRows(st.weekday),
        topDivision: { count: st.topCount, namesSi: (st.topDivisions || []).slice() }
      },
      cumulative: {
        totalProgrammes: st.cumTotal,
        divisions: st.cumDivisions,
        divisionsTotal: VIDEO_DIVISIONS_TOTAL,
        activeDays: st.cumActiveDays,
        startDate: st.cumStart,
        endDate: st.cumEnd,
        peakMonth: st.peakMonth ? {
          ym: st.peakMonth.ym,
          year: Number(st.peakMonth.ym.slice(0, 4)),
          month: Number(st.peakMonth.ym.slice(5, 7)),
          monthNameSi: videoMonthNameSi(st.peakMonth.ym),
          count: st.peakMonth.count
        } : null,
        months13: monthsAll.slice(-13),
        monthsAll,
        sectors: videoProgressSectorRows(st.sectorsCum),
        sectorsAll: cumAll
      },
      detail: {
        topDivisions: (st.topDivisionsCum || []).map((d) => ({
          rank: d.rank, nameSi: d.name, count: d.count, sectors: d.sectors
        })),
        weekday: videoWeekdayRows(st.weekdayCum),
        weekdayPct: videoRound3(st.weekdayPct),
        weekendPct: videoRound3(st.weekendPct),
        weekendCount,
        diversityTop5: (st.diversityTop || []).map((d) => ({
          nameSi: d.name,
          sectors: d.sectors,
          sectorsTotal: VIDEO_SECTORS_TOTAL,
          diversityPct: Math.round((d.sectors / VIDEO_SECTORS_TOTAL) * 100),
          count: d.count
        })),
        busiestDays: (st.busiestDays || []).map((d) => ({
          date: d.date, count: d.count, labelSi: d.label
        }))
      },
      displayRules: {
        hidePreviousMonthDecrease: true,
        shineOnlyHighestValues: true,
        shineOnNegativeValues: false,
        noteSi: "කලින් මාසයට වඩා අඩු වුණු ගාණ පෙන්වන්න එපා. Shine එක වැඩිම අගයන් උඩ විතරයි; ඍණ අගයන් උඩ එපා."
      }
    };
  }

  function buildVideoTicker(st) {
    if (!st) return null;
    return {
      monthYm: st.monthYm,
      year: Number(st.year),
      month: Number(st.monthYm.slice(5, 7)),
      monthNameSi: st.monthName,
      monthTotal: st.monthCount,
      prevMonthYm: st.prevYm,
      prevMonthNameSi: st.prevMonthName,
      prevMonthTotal: st.prevCount,
      totalProgrammes: st.cumTotal,
      divisionsActive: st.monthDivisions,
      divisionsTotal: VIDEO_DIVISIONS_TOTAL,
      cumulativeDivisionsActive: st.cumDivisions,
      monthActiveDays: st.monthActiveDays,
      cumulativeActiveDays: st.cumActiveDays,
      monthSectorsActive: (st.sectorsMonth || []).length,
      sectorsTotal: VIDEO_SECTORS_TOTAL,
      displayRules: { hidePreviousMonthDecrease: true }
    };
  }

  function videoAudioExt(audio) {
    const raw = String((audio && (audio.ext || audio.originalName)) || "").toLowerCase();
    const m = raw.match(/\.?([a-z0-9]+)$/);
    const ext = m ? m[1] : "wav";
    return ["wav", "mp3", "m4a", "ogg", "aac", "flac", "webm"].includes(ext) ? ext : "wav";
  }

  // Assemble data.json (schema v1) from prepared plain input. Photo paths
  // are planned here (images/<code>/<programmeIndex>/<n>.jpg); the export
  // glue rewrites them with the real extension / drops failures through
  // applyVideoPhotoResults before data.json is written into the zip, so
  // the paths in the shipped data.json are always the real zip entries.
  function buildVideoPackageData(input) {
    const monthYm = String(input.monthYm || "");
    const sectorNames = input.sectorNames || PROGRESS_SECTORS;
    const divisions = (input.groups || []).map((grp) => {
      const programmes = (grp.programmes || []).map((p, pIdx) => {
        const photoCount = Math.max(0, Number(p.photoCount) || 0);
        const photos = [];
        for (let n = 1; n <= photoCount; n++) {
          photos.push(`images/${grp.code}/${pIdx + 1}/${n}.jpg`);
        }
        return {
          id: p.id || "",
          index: pIdx + 1,
          date: p.date || "",
          dateSi: p.dateSi || "",
          dateSpokenSi: p.dateSpokenSi || "",
          sectorSi: p.sectorSi || "",
          categorySi: p.categorySi || "",
          titleSi: p.titleSi || "",
          subheadingSi: p.subheadingSi || "",
          descriptionSi: p.descriptionSi || "",
          newsLineSi: p.newsLineSi || "",
          voiceoverSentenceSi: p.voiceoverSentenceSi || "",
          venueSi: p.venueSi || "",
          participantCount: (p.participantCount === undefined ? null : p.participantCount),
          photoCount,
          photos
        };
      });
      const audio = grp.audio ? {
        file: `audio/${grp.code}.${videoAudioExt(grp.audio)}`,
        ext: videoAudioExt(grp.audio),
        mimeType: grp.audio.mimeType || "",
        durationSec: videoRound3(grp.audio.durationSec),
        originalName: grp.audio.originalName || "",
        source: grp.audio.source || "",
        programmeTimings: videoTimingsFromSlideDurations(grp.audio.slideDurations, programmes.length),
        timingsExact: grp.audio.timingsExact === true
      } : null;
      return {
        code: grp.code,
        codeSi: grp.codeSi || "",
        nameSi: grp.nameSi || "",
        sortKey: grp.sortKey || "",
        selectedProgrammeCount: programmes.length,
        audio,
        audioMissingReason: grp.audio ? "" : (grp.audioMissingReason || "missing"),
        scriptSi: grp.scriptSi || "",
        sidebar: buildVideoSidebar(grp.monthSectors || [], grp.cumSectors || [], sectorNames),
        programmes
      };
    });
    return {
      schemaVersion: VIDEO_PACKAGE_SCHEMA_VERSION,
      packageType: "cdc-video-data",
      generatedAt: input.generatedAt || "",
      source: {
        app: "CDC-Progress-Dashboard PPTX tab — Video දත්ත Download",
        selection: input.selection || {}
      },
      month: {
        ym: monthYm,
        year: Number(monthYm.slice(0, 4)) || null,
        month: Number(monthYm.slice(5, 7)) || null,
        monthNameSi: videoMonthNameSi(monthYm)
      },
      ticker: buildVideoTicker(input.progressStats),
      progress: buildVideoProgress(input.progressStats, sectorNames),
      // Additive v1 (phase 2B): history rows for subset progress/ticker
      // in the app. Re-validated here against the divisions actually in
      // this package and the package month, so history can never carry a
      // division the package does not include or a date after month end.
      // Callers that pass no history (older code) get an empty list.
      history: {
        activities: videoHistoryRows(
          (input.history && input.history.activities) || input.historyActivities || [],
          monthYm,
          divisions.map((d) => d.code))
      },
      divisions,
      exportReport: null
    };
  }

  // Apply real photo fetch results: keep only exported photos, with their
  // real zip paths. results: [{code, programmeIndex, photoIndex, ok, path,
  // failure}] using 1-based indexes. Returns {data, failures}.
  function applyVideoPhotoResults(data, results) {
    const byKey = {};
    (results || []).forEach((r) => {
      byKey[`${r.code}|${r.programmeIndex}|${r.photoIndex}`] = r;
    });
    const failures = [];
    (data.divisions || []).forEach((div) => {
      (div.programmes || []).forEach((p) => {
        const kept = [];
        for (let n = 1; n <= p.photoCount; n++) {
          const r = byKey[`${div.code}|${p.index}|${n}`];
          if (r && r.ok && r.path) {
            kept.push(r.path);
          } else {
            failures.push({
              divisionCode: div.code,
              divisionNameSi: div.nameSi,
              programmeIndex: p.index,
              programmeId: p.id,
              photoIndex: n,
              reason: (r && r.failure) || "download-failed"
            });
          }
        }
        p.photos = kept;
        p.photosExported = kept.length;
      });
    });
    return { data, failures };
  }

  function videoExtFromMime(mimeType) {
    const ct = String(mimeType || "").toLowerCase();
    if (ct.includes("png")) return "png";
    if (ct.includes("webp")) return "webp";
    if (ct.includes("gif")) return "gif";
    if (ct.includes("avif")) return "avif";
    if (ct.includes("heic")) return "heic";
    if (ct.includes("heif")) return "heif";
    return "jpg";
  }
  // --- pure builders (end) ---

  // Browser glue: read the current PPTX-tab selection (selected month,
  // division filter, excluded programmes, already-generated audio) and
  // download CDC-Video-Data-YYYY-MM.zip. Nothing is uploaded anywhere.
  async function exportVideoDataPackage() {
    if (state.isGenerating) return;
    const alertSi = (msg) => { try { alert(msg); } catch (_) {} };

    if (state.mode !== "month") {
      alertSi("Video දත්ත package එක හදන්න පුළුවන් මාසය අනුව තෝරලා තියෙද්දී විතරයි.\nඋඩින් \"මාසය අනුව\" තෝරලා, එක මාසයක් විතරක් තෝරන්න.");
      return;
    }
    const months = Array.from(state.selectedMonths).sort();
    if (months.length !== 1) {
      alertSi(`Video දත්ත package එකට එක මාසයක් විතරක් තෝරන්න (දැන් මාස ${months.length}ක් තෝරලා තියෙනවා).\nPackage එකේ නමයි stats ටිකයි ඒ එක මාසයටයි හැදෙන්නේ.`);
      return;
    }
    const monthYm = months[0];
    if (state.sortBy !== "division") {
      alertSi("Video දත්ත package එකට අනුපිළිවෙළ \"වසම් අංක පිළිවෙළට (109 → 155)\" කරලා තියෙන්න ඕනේ.\nඑතකොටයි වසමකට එක audio එකක් හරියටම ගැලපෙන්නේ.");
      return;
    }
    // Search text is ignored on purpose: the package selection is the
    // month + division filter + unticked (excluded) programmes.
    const activities = getFilteredActivities(false, true);
    if (!activities.length) {
      alertSi("තෝරාගත් මාසයට වැඩසටහන් නැහැ — Video දත්ත package එක හදන්න බැහැ.");
      return;
    }

    const groups = buildNewsScriptItems(activities);
    const aui = getAudioUI();
    const rowsByCode = collectVideoDivisionRows(getActivities(), monthYm, (gn) => resolveDivision4u(gn).key);
    const progressStats = computeProgressStats(getActivities(), activities, state.selectedMonths, state.mode);
    if (!progressStats || progressStats.monthYm !== monthYm) {
      alertSi("මේ මාසයේ progress stats හදන්න බැරි වුණා — Video දත්ත package එක නැවැත්තුවා. PPTX එකට මේකෙන් බලපෑමක් නැහැ.");
      return;
    }

    const preparedGroups = [];
    const audioBytesByCode = {};
    const missingAudio = [];
    const excludedAudio = [];
    for (const grp of groups) {
      const code = grp.info.key;
      const rawAudio = aui ? aui.getDivisionAudio(grp) : null;
      const isExcluded = Boolean(rawAudio && state.excludedAudioKeys.has(grp.groupKey));
      const audio = rawAudio && !isExcluded ? rawAudio : null;
      if (audio && aui) aui.ensureSlideDurationsMatchCount(audio, grp);
      if (!audio) {
        const entry = { code, nameSi: grp.gn };
        if (isExcluded) excludedAudio.push(entry); else missingAudio.push(entry);
      } else {
        audioBytesByCode[code] = audio.bytes;
      }
      const rows = rowsByCode[code] || { month: [], cum: [] };
      preparedGroups.push({
        code,
        codeSi: String(grp.gn || "").split(/\s+/)[0] || "",
        nameSi: grp.gn,
        sortKey: grp.info.sort || "",
        scriptSi: grp.voiceover || "",
        audio: audio ? {
          ext: audio.ext,
          mimeType: audio.mimeType,
          durationSec: audio.durationSec,
          originalName: audio.name || "",
          source: audio.source || "",
          slideDurations: audio.slideDurations,
          timingsExact: audio.timingsExact === true
        } : null,
        audioMissingReason: audio ? "" : (isExcluded ? "excluded-from-pptx" : "missing"),
        monthSectors: rows.month,
        cumSectors: rows.cum,
        programmes: grp.items.map((act, pIdx) => {
          const defaults = cleanProgramTitleAndNews(act);
          const edit = state.edits[act.id] || defaults;
          const dStr = String(act.date || act.activityDate || "").trim();
          return {
            id: act.id || "",
            date: dStr,
            dateSi: formatDateSiShort(dStr),
            dateSpokenSi: formatDateSiSpoken(dStr, false),
            sectorSi: String(act.sector || act.sectorSi || "").trim(),
            categorySi: String(act.categoryNameSi || "").trim(),
            titleSi: String(act.titleSi || act.title || "").trim(),
            subheadingSi: edit.subheading || "",
            descriptionSi: extractCoreDescription(act) || String(act.descriptionSi || "").trim(),
            newsLineSi: edit.newsline || "",
            voiceoverSentenceSi: (grp.sentences && grp.sentences[pIdx]) || "",
            venueSi: String(act.venueSi || act.locationSi || "").trim(),
            participantCount: (act.participantCount !== undefined && act.participantCount !== null)
              ? act.participantCount : null,
            photoCount: Array.isArray(act.photos) ? act.photos.length : 0
          };
        })
      });
    }

    // Safer behaviour for missing audio: never export silently. List every
    // division without audio and let the user choose; only after an
    // explicit OK does the package go out with audio:null for them.
    const noAudio = missingAudio.concat(excludedAudio);
    if (noAudio.length) {
      const lines = noAudio.map((d) =>
        `• ${d.nameSi}${excludedAudio.some((x) => x.code === d.code) ? " (PPTX එකෙන් අයින් කරලා තියෙන audio එක)" : ""}`);
      const ok = confirm(
        `මේ වසම් ${noAudio.length}ට voice audio නැහැ:\n${lines.join("\n")}\n\n` +
        "එහෙම වුණත් Video දත්ත package එක හදන්නද?\n" +
        "හරි ඔබුවොත් ඒ වසම්වලට audio නැතුව (audio: null) package එක හැදෙනවා. " +
        "නැත්නම් අවලංගු කරලා කලින් audio ටික හදලා/දාගෙන එන්න.");
      if (!ok) return;
    }

    const data = buildVideoPackageData({
      monthYm,
      generatedAt: new Date().toISOString(),
      sectorNames: PROGRESS_SECTORS,
      progressStats,
      selection: {
        mode: state.mode,
        selectedMonths: months,
        selectedDivision: state.selectedDivision,
        excludedProgrammeCount: state.excludedIds.size,
        programmeCount: activities.length,
        divisionCount: groups.length,
        photoQuality: "max (උපරිම original, forced for video package)"
      },
      // All activities up to month end for the included divisions only,
      // so the app can compute progress/ticker for any wasam subset the
      // user selects there (combined MP4). Unticked programmes count.
      history: buildVideoHistory(getActivities(), monthYm,
        preparedGroups.map((g) => g.code),
        (gn) => resolveDivision4u(gn).key),
      groups: preparedGroups
    });

    state.isGenerating = true;
    state.cancelRequested = false;
    // Force උපරිම original photos for the package whatever the PPTX
    // quality selector says; restored in finally. No crop/compress here:
    // the fetched original blob goes into the zip as-is.
    _activePhotoQuality = "max";
    _photoStats = freshPhotoStats();
    injectProgressModal();
    Object.assign(_pptxProgress, { minimized: false, filename: "", status: "running", visible: true, kind: "Video දත්ත" });
    const videoBtn = document.getElementById("cdcVideoDataBtn");
    const genBtn = document.getElementById("cdcGeneratePptxBtn");
    if (videoBtn) videoBtn.disabled = true;
    if (genBtn) genBtn.disabled = true;
    setProgress(2, "Video දත්ත package එක සකසමින්...", `${formatMonthSi(monthYm)} • වසම් ${groups.length} • වැඩසටහන් ${activities.length}`);

    try {
      const JSZip = await loadJSZip();
      const zip = new JSZip();
      const manifestFiles = [];

      data.divisions.forEach((div) => {
        if (div.audio && audioBytesByCode[div.code]) {
          zip.file(div.audio.file, audioBytesByCode[div.code], { compression: "STORE" });
          manifestFiles.push(div.audio.file);
        }
      });

      const photoJobs = [];
      groups.forEach((grp, gIdx) => {
        grp.items.forEach((act, pIdx) => {
          (Array.isArray(act.photos) ? act.photos : []).forEach((photo, nIdx) => {
            photoJobs.push({ code: grp.info.key, nameSi: grp.gn, programmeIndex: pIdx + 1, photoIndex: nIdx + 1, photo });
          });
        });
      });

      const results = [];
      const photoWarnings = [];
      let donePhotos = 0;
      for (const job of photoJobs) {
        if (state.cancelRequested) throw new Error("__CANCELLED__");
        const fetched = await fetchPhotoBlob(job.photo);
        donePhotos++;
        setProgress(5 + (photoJobs.length ? (donePhotos / photoJobs.length) * 85 : 85),
          `Original ඡායාරූප බාගත කරමින් (${donePhotos}/${photoJobs.length}) — ${job.nameSi}`,
          "උපරිම quality (original =s0) • crop/compress කරන්නේ නැහැ");
        if (!fetched || !fetched.blob) {
          results.push({ code: job.code, programmeIndex: job.programmeIndex, photoIndex: job.photoIndex, ok: false, failure: "download-failed" });
          continue;
        }
        const ext = videoExtFromMime(fetched.blob.type);
        const path = `images/${job.code}/${job.programmeIndex}/${job.photoIndex}.${ext}`;
        zip.file(path, await fetched.blob.arrayBuffer(), { compression: "STORE" });
        manifestFiles.push(path);
        results.push({ code: job.code, programmeIndex: job.programmeIndex, photoIndex: job.photoIndex, ok: true, path });
        if (fetched.fallbackUsed) {
          photoWarnings.push({
            divisionCode: job.code, divisionNameSi: job.nameSi,
            programmeIndex: job.programmeIndex, photoIndex: job.photoIndex,
            path, source: fetched.source, longEdgePx: fetched.longEdge || null,
            reason: "original =s0 ලැබුණේ නැහැ — ඊළඟ හොඳම size එක දැම්මා"
          });
        }
      }

      const applied = applyVideoPhotoResults(data, results);
      const failures = applied.failures;
      data.exportReport = {
        photoTotal: photoJobs.length,
        photoExported: photoJobs.length - failures.length,
        photoFailed: failures.length,
        photoFailures: failures,
        photoWarnings,
        audioMissing: missingAudio,
        audioExcludedFromPptx: excludedAudio,
        audioExported: data.divisions.filter((d) => d.audio).length,
        divisionCount: data.divisions.length,
        programmeCount: activities.length,
        historyActivityCount: data.history.activities.length
      };
      zip.file("data.json", JSON.stringify(data, null, 2));
      zip.file("manifest.json", JSON.stringify({
        packageType: "cdc-video-data",
        schemaVersion: VIDEO_PACKAGE_SCHEMA_VERSION,
        monthYm,
        generatedAt: data.generatedAt,
        historyActivityCount: data.history.activities.length,
        files: ["data.json", "manifest.json"].concat(manifestFiles),
        exportReport: data.exportReport
      }, null, 2));

      if (state.cancelRequested) throw new Error("__CANCELLED__");
      setProgress(93, "Video දත්ත ZIP එක අසුරමින්...", `ඡායාරූප ${data.exportReport.photoExported}/${photoJobs.length} • Audio ${data.exportReport.audioExported}/${data.divisions.length}`);
      const blob = await zip.generateAsync(
        { type: "blob", mimeType: "application/zip", compression: "DEFLATE", compressionOptions: { level: 6 } },
        (meta) => setProgress(93 + (meta.percent || 0) * 0.06, "Video දත්ත ZIP එක අසුරමින්...", `${Math.round(meta.percent || 0)}%`)
      );

      const fname = `CDC-Video-Data-${monthYm}.zip`;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      _pptxProgress.filename = fname;
      const sizeMb = blob.size / (1024 * 1024);
      const failText = failures.length
        ? ` ⚠️ ඡායාරූප ${failures.length}ක් download වුණේ නැහැ (manifest.json එකේ ලැයිස්තුව තියෙනවා).`
        : "";
      const warnText = photoWarnings.length
        ? ` ⚠️ ඡායාරූප ${photoWarnings.length}කට original size එක ලැබුණේ නැහැ, ඊළඟ හොඳම එක දැම්මා.`
        : "";
      const audioText = noAudio.length
        ? ` ⚠️ වසම් ${noAudio.length}කට audio නැහැ (audio: null).`
        : "";
      setProgress(100, "ඉවරයි ✓ Done — Video දත්ත package එක බාගත වුණා",
        `${fname} • ${sizeMb.toFixed(1)}MB • වසම් ${data.divisions.length} • වැඩසටහන් ${activities.length} • ` +
        `ඡායාරූප ${data.exportReport.photoExported}/${photoJobs.length} (උපරිම original) • Audio ${data.exportReport.audioExported}/${data.divisions.length}.${failText}${warnText}${audioText}`,
        "done");
      setTimeout(() => {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }, 2000);
    } catch (err) {
      if (err && err.message === "__CANCELLED__") {
        _pptxProgress.visible = false;
        renderPptxProgress();
      } else {
        console.error("[CDC Video Data Export] Error:", err);
        setProgress(0, "දෝෂයක් ඇතිවිය ✗: " + (err ? err.message : "Unknown error"), "නැවත උත්සාහ කරන්න. PPTX එකට මේකෙන් බලපෑමක් නැහැ.", "error");
      }
    } finally {
      _activePhotoQuality = null;
      state.isGenerating = false;
      refreshTabUI();
    }
  }
  // === CDC video data export (end) ===


  function init() {

    injectStyles();

    const okBtn = injectSidebarButton();

    const okView = renderViewShell();

    if (!okBtn || !okView) return;



    if (window.pssApp && window.pssApp.tabTitles) {

      window.pssApp.tabTitles[TAB_ID] = TAB_TITLE;

    }



    refreshTabUI();



    // If page loaded directly with #cdc-pptx hash

    if (window.location.hash === `#${TAB_ID}`) {

      setTimeout(openCdcTab, 300);

    }

  }



  // Wait cleanly for dashboard DOM & pssApp to initialize without modifying app.js

  function boot() {

    init();

    setTimeout(init, 600);

    setTimeout(() => {

      if (window.pssApp && window.pssApp.tabTitles) {

        window.pssApp.tabTitles[TAB_ID] = TAB_TITLE;

      }

      refreshTabUI();

    }, 1500);

  }



  if (document.readyState === "loading") {

    document.addEventListener("DOMContentLoaded", boot);

  } else {

    boot();

  }

})();

