/**

 * CDC Akmeemana — Voiceover Audio & PPTX Media Engine

 * Handles:

 *  1. Smart Division Auto-Matching for uploaded audio files/folders (Eng + Sinhala + sequence #)

 *  2. Web Audio decoding + Pause-Aware Multi-Slide Exact Timing Sync (0.001s sum match)

 *  3. Gemini TTS Auto-Generation with Multi-Key Rotation & Rate-Limit Backoff (24kHz WAV)

 *  4. PPTX OOXML builders for Slide 1 (Black + Full-Presentation BG Music), Division Swoosh, and Division Voiceover

 */

(function () {

  "use strict";



  // English / Romanized aliases + clean slug for all 63 Akmeemana GN divisions

  const DIV_EN_META = {

    "109_main": { slug: "109_Ihalagoda_West", aliases: ["ihalagoda west", "ihalagoda batahira", "ihalagoda b"] },

    "109_a": { slug: "109A_Ihalagoda_East", aliases: ["ihalagoda east", "ihalagoda nagenahira"] },

    "109_b": { slug: "109B_Ihalagoda_South", aliases: ["ihalagoda south", "ihalagoda dakuna"] },

    "109_c": { slug: "109C_Badungoda", aliases: ["badungoda"] },

    "109_d": { slug: "109D_Amalgama", aliases: ["amalgama"] },

    "109_e": { slug: "109E_Ambagahawila", aliases: ["ambagahawila", "ambagahavila"] },

    "109_f": { slug: "109F_Ihalagoda_Colony", aliases: ["ihalagoda colony", "ihalagoda janapadaya"] },

    "109_g": { slug: "109G_Atambagasmulla", aliases: ["atambagasmulla", "etambagasmulla", "atabagasmulla"] },

    "109_h": { slug: "109H_Badungoda_Colony", aliases: ["badungoda colony", "badungoda janapadaya"] },



    "110_main": { slug: "110_Ankokkawala", aliases: ["ankokkawala", "ankokkavala"] },

    "110_a": { slug: "110A_Pinnaduwa", aliases: ["pinnaduwa", "pinnaduva"] },

    "110_b": { slug: "110B_Weliketiya", aliases: ["weliketiya", "veliketiya", "waliketiya"] },

    "110_c": { slug: "110C_Pinnaduwa_Colony", aliases: ["pinnaduwa colony", "pinnaduwa janapadaya"] },



    "112_main": { slug: "112_Manawila", aliases: ["manawila", "manavila"] },

    "112_a": { slug: "112A_Walahanduwa", aliases: ["walahanduwa", "valahanduwa"] },

    "112_b": { slug: "112B_Yaggaha", aliases: ["yaggaha"] },

    "112_c": { slug: "112C_Kirindagoda", aliases: ["kirindagoda", "kirindegoda"] },



    "113_main": { slug: "113_Bataduwa", aliases: ["bataduwa", "bataduva"] },

    "113_a": { slug: "113A_Bataduwa_West", aliases: ["bataduwa west", "bataduwa batahira"] },

    "113_b": { slug: "113B_Nugaduwa", aliases: ["nugaduwa", "nugaduva"] },

    "113_c": { slug: "113C_Anangoda", aliases: ["anangoda"] },



    "118_main": { slug: "118_Ganegoda", aliases: ["ganegoda"] },

    "118_a": { slug: "118A_Thalgasyaya", aliases: ["thalgasyaya", "talgasyaya"] },

    "118_b": { slug: "118B_Niyagama", aliases: ["niyagama"] },

    "118_c": { slug: "118C_Akmeemana", aliases: ["akmeemana", "akmimana"] },

    "118_d": { slug: "118D_Ganegoda_West", aliases: ["ganegoda west", "ganegoda batahira"] },



    "130_a": { slug: "130A_Aththiligoda_North", aliases: ["aththiligoda", "atthiligoda", "attiligoda", "ethiligoda"] },

    "130_b": { slug: "130B_Haliwala", aliases: ["haliwala", "halivala"] },

    "130_c": { slug: "130C_Hinidumgoda", aliases: ["hinidumgoda"] },

    "130_d": { slug: "130D_Jambuketiya", aliases: ["jambuketiya", "jambukatiya"] },

    "130_e": { slug: "130E_Ambalanwatta", aliases: ["ambalanwatta", "ambalanwaththa"] },

    "130_f": { slug: "130F_Karanwila_Colony", aliases: ["karanwila", "karanvila", "keranwila"] },



    "133_main": { slug: "133_Metaramba", aliases: ["metaramba", "mataramba"] },

    "133_a": { slug: "133A_Thalpe_North", aliases: ["thalpe north", "talpe north", "thalpe uthura"] },

    "133_b": { slug: "133B_Yatagama", aliases: ["yatagama"] },

    "133_c": { slug: "133C_Nagahawatta", aliases: ["nagahawatta", "nagahawaththa"] },

    "133_d": { slug: "133D_Rathkindagoda", aliases: ["rathkindagoda", "ratkindagoda"] },

    "133_e": { slug: "133E_Thalpegoda", aliases: ["thalpegoda", "talpegoda"] },



    "134_main": { slug: "134_Kalahe", aliases: ["kalahe"] },

    "134_a": { slug: "134A_Panagamuwa", aliases: ["panagamuwa", "panagamuva"] },

    "134_b": { slug: "134B_Kaduruduwa", aliases: ["kaduruduwa", "kaduruduva"] },

    "134_c": { slug: "134C_Aththaragoda", aliases: ["aththaragoda", "attharagoda", "attaragoda"] },

    "134_d": { slug: "134D_Bambaragoda", aliases: ["bambaragoda", "babaragoda"] },

    "134_e": { slug: "134E_Wanchawala", aliases: ["wanchawala", "vanchawala", "wanchavala"] },



    "135_main": { slug: "135_Padinnoruwa", aliases: ["padinnoruwa", "pedinnoruwa", "padinnoruva"] },

    "135_a": { slug: "135A_Meegoda", aliases: ["meegoda", "migoda"] },

    "135_b": { slug: "135B_Malagoda", aliases: ["malagoda", "melagoda", "malaagoda"] },

    "135_c": { slug: "135C_Galgamuwa", aliases: ["galgamuwa", "galgamuva"] },

    "135_d": { slug: "135D_Diwulana", aliases: ["diwulana", "divulana"] },

    "135_e": { slug: "135E_Handugoda", aliases: ["handugoda", "hadugoda"] },



    "152_main": { slug: "152_Pilana", aliases: ["pilana"] },

    "152_a": { slug: "152A_Amukotuwa", aliases: ["amukotuwa", "amukotuva"] },

    "152_b": { slug: "152B_Thalahitiyawa", aliases: ["thalahitiyawa", "talahitiyawa"] },

    "152_c": { slug: "152C_Niwithipitigoda", aliases: ["niwithipitigoda", "nivithipitigoda", "niwitipitigoda"] },



    "155_main": { slug: "155_Hiyare_North", aliases: ["hiyare north", "hiyare uthura"] },

    "155_a": { slug: "155A_Hiyare_South", aliases: ["hiyare south", "hiyare dakuna"] },

    "155_b": { slug: "155B_Halgasmulla", aliases: ["halgasmulla"] },

    "155_c": { slug: "155C_Katandola", aliases: ["katandola", "ketandola"] },

    "155_d": { slug: "155D_Hiyare_East", aliases: ["hiyare east", "hiyare nagenahira"] },

    "155_e": { slug: "155E_Hiyare_Upper", aliases: ["hiyare upper", "hiyare ihala", "hiyare top"] },

    "155_f": { slug: "155F_Kadurugashena", aliases: ["kadurugashena", "kandurugashena"] },

    "155_g": { slug: "155G_Welihena", aliases: ["welihena", "velihena", "walihena"] },

    "155_h": { slug: "155H_Kandahena", aliases: ["kandahena", "kadahena"] }

  };



  const VALID_DIV_CODES = new Set(["109", "110", "112", "113", "118", "130", "133", "134", "135", "152", "155"]);



  const SI_LETTER_TO_EN = {

    "ඒච්": "h", "එච්": "h",

    "ඒෆ්": "f", "එෆ්": "f",

    "ඒ": "a", "බී": "b", "සී": "c", "ඩී": "d", "ඊ": "e", "ජී": "g"

  };



  const DEFAULT_TTS_PROXY_URL = "https://script.google.com/macros/s/AKfycbxi4_KCTIzxPY7W0dxOAEHch9uYk9jU1yC4jo1CFZiXk3W-H4ZnqZT8mb69tB4B-sBE/exec";

  const DEFAULT_TTS_STYLE_PROMPT =

    "Native Sri Lankan female television news anchor reading a mainstream TV news bulletin. Warm, clear, bright and confident female broadcast voice. Brisk, energetic television-news pace, lively and forward-moving, never slow or dragging, but never rushed. Pronounce every Sinhala word carefully and correctly, with clear syllables, correct long and short vowels, and natural reading of place names and numbers. Keep the same lively pace from start to finish, with brief natural pauses only at punctuation.";


  function sinhalaNumberWords(n) {
    const ones = ["බින්දුව", "එක", "දෙක", "තුන", "හතර", "පහ", "හය", "හත", "අට", "නවය", "දහය", "එකොළහ", "දොළහ", "දහතුන", "දාහතර", "පහළොව", "දාසය", "දාහත", "දහඅට", "දහනවය"];
    const tensWord = { 2: "විස්ස", 3: "තිහ", 4: "හතළිහ", 5: "පනහ", 6: "හැට", 7: "හැත්තෑව", 8: "අසූව", 9: "අනූව" };
    const tensPrefix = { 2: "විසි", 3: "තිස්", 4: "හතළිස්", 5: "පනස්", 6: "හැට", 7: "හැත්තෑ", 8: "අසූ", 9: "අනූ" };
    if (!Number.isFinite(n) || n < 0) return String(n);
    if (n < 20) return ones[n];
    if (n < 100) {
      const t = Math.floor(n / 10), r = n % 10;
      return r === 0 ? tensWord[t] : tensPrefix[t] + ones[r];
    }
    if (n < 1000) {
      const h = Math.floor(n / 100), r = n % 100;
      const hw = h === 1 ? "එකසිය" : ones[h] + "සිය";
      return r === 0 ? hw + "ය" : hw + " " + sinhalaNumberWords(r);
    }
    if (n < 10000) {
      const th = Math.floor(n / 1000), r = n % 1000;
      const tw = th === 1 ? "එකදහස" : ones[th] + "දහස්";
      return r === 0 ? tw : tw + " " + sinhalaNumberWords(r);
    }
    return String(n);
  }

  function cleanSinhalaForTts(rawText) {
    let txt = String(rawText || "").trim();
    if (!txt) return "";
    const rakPairs = [
      ["\u0DB4\u0DCA\u0DBB", "\u0DB4\u0DCA\u200D\u0DBB"],
      ["\u0D9A\u0DCA\u0DBB", "\u0D9A\u0DCA\u200D\u0DBB"],
      ["\u0D9C\u0DCA\u0DBB", "\u0D9C\u0DCA\u200D\u0DBB"],
      ["\u0DAD\u0DCA\u0DBB", "\u0DAD\u0DCA\u200D\u0DBB"],
      ["\u0DAF\u0DCA\u0DBB", "\u0DAF\u0DCA\u200D\u0DBB"],
      ["\u0DC1\u0DCA\u0DBB", "\u0DC1\u0DCA\u200D\u0DBB"],
      ["\u0DB6\u0DCA\u0DBB", "\u0DB6\u0DCA\u200D\u0DBB"],
      ["\u0DC0\u0DCA\u0DBB", "\u0DC0\u0DCA\u200D\u0DBB"],
      ["\u0DC3\u0DCA\u0DBB", "\u0DC3\u0DCA\u200D\u0DBB"]
    ];
    for (const [bad, good] of rakPairs) txt = txt.split(bad).join(good);
    txt = txt.replace(/(\d+)\s*\/\s*([\u0D80-\u0DFFa-zA-Z])/g, "$1 $2");
    txt = txt.replace(/[*#_`]+/g, " ");
    txt = txt.replace(/[\u2013\u2014]/g, ", ");
    const DAY_ORDINAL_SI = ["පළමුවනදා","දෙවනදා","තුන්වනදා","හතරවනදා","පස්වනදා","හයවනදා","හත්වනදා","අටවනදා","නවවනදා","දසවනදා","එකොලොස්වනදා","දොළොස්වනදා","දහතුන්වනදා","දාහතරවනදා","පසළොස්වනදා","දහසයවනදා","දාහත්වනදා","දහඅටවනදා","දහනවවනදා","විසිවනදා","විසිඑක්වනදා","විසිදෙවනදා","විසිතුන්වනදා","විසිහතරවනදා","විසිපස්වනදා","විසිහයවනදා","විසිහත්වනදා","විසිඅටවනදා","විසිනවවනදා","තිස්වනදා","තිස්එක්වනදා"];
    txt = txt.replace(/(\d{1,2})\s*(වනදා|වැනිදා)/g, (m, d) => DAY_ORDINAL_SI[parseInt(d, 10) - 1] || m);
    txt = txt.replace(/\d+/g, (m) => sinhalaNumberWords(parseInt(m, 10)));
    txt = txt.replace(/\s+/g, " ").trim();
    if (txt && !/[.!?]$/.test(txt)) txt += ".";
    return txt;
  }



  function suggestAudioFileName(num, info) {

    const pad = String(num || 1).padStart(2, "0");

    const meta = info && info.key ? DIV_EN_META[info.key] : null;

    if (meta && meta.slug) return `${pad}_${meta.slug}.wav`;

    const safe = String((info && info.l1) || "CDC").replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "");

    return `${pad}_${safe || "division"}.wav`;

  }



  function cleanFileStem(fileName) {

    return String(fileName || "")

      .replace(/^.*[\\/]/, "")

      .replace(/\.[^.]+$/, "")

      .trim();

  }



  function normMatchText(s) {

    return String(s || "")

      .toLowerCase()

      .replace(/[_\-/\\.,()[\]]+/g, " ")

      .replace(/\s+/g, " ")

      .trim();

  }



  /**

   * Smartly matches an uploaded audio filename to one of the active division groups.

   * Priority:

   *  1. Exact division code + sub-letter (Eng or Sinhala), e.g., 109A, 109_b, 109/බී, 01_155H_Kandahena

   *  2. Division code + village name disambiguation, e.g., 109_Ihalagoda_West, 109_Badungoda

   *  3. Exact Sinhala or English village name alias (longest match wins)

   *  4. 3-digit division code alone -> matches `<code_main>` or sole group with that code

   *  5. Leading sequence number (1..N), e.g., 01.wav, 2 - audio.mp3

   */

  function matchAudioFileToGroup(fileName, groups, usedGroupKeys) {

    const stem = cleanFileStem(fileName);

    const norm = normMatchText(stem);

    const available = (g) => !usedGroupKeys || !usedGroupKeys.has(g.groupKey);



    // Extract 3-digit Akmeemana code + optional sub-letter (Eng or Sinhala)

    // Match patterns like "109a", "109_a", "109-A", "109 A", "109/ඒ", "109බී", "155 ඒච්"

    let foundCode = null;

    let foundLetter = null;



    const siRe = /(?:^|[^0-9])(109|110|112|113|118|130|133|134|135|152|155)\s*[\/\-_ ]?\s*(ඒච්|එච්|ඒෆ්|එෆ්|ඒ|බී|සී|ඩී|ඊ|ජී)(?![\u0D80-\u0DFF])/;

    const siM = stem.match(siRe);

    if (siM) {

      foundCode = siM[1];

      foundLetter = SI_LETTER_TO_EN[siM[2]] || null;

    } else {

      const enRe = /(?:^|[^0-9])(109|110|112|113|118|130|133|134|135|152|155)\s*[\/\-_ ]?\s*([a-hA-H])(?=$|[^a-zA-Z])/;

      const enM = stem.match(enRe);

      if (enM) {

        foundCode = enM[1];

        foundLetter = enM[2].toLowerCase();

      } else {

        const numOnlyM = stem.match(/(?:^|[^0-9])(109|110|112|113|118|130|133|134|135|152|155)(?=$|[^0-9])/);

        if (numOnlyM && VALID_DIV_CODES.has(numOnlyM[1])) {

          foundCode = numOnlyM[1];

        }

      }

    }



    // 1. Exact code + letter

    if (foundCode && foundLetter) {

      const targetKey = `${foundCode}_${foundLetter}`;

      const hit = groups.find((g) => g.info && g.info.key === targetKey && available(g));

      if (hit) return { group: hit, confidence: "high", reason: `වසම් අංකය (${foundCode}/${foundLetter.toUpperCase()})` };

    }



    // Helper: score village name match (Sinhala + English aliases)

    let bestNameHit = null;

    let bestNameScore = 0;

    for (const g of groups) {

      if (!available(g)) continue;

      const key = g.info ? g.info.key : "";

      const meta = DIV_EN_META[key];

      const candidates = [];

      if (meta && Array.isArray(meta.aliases)) {

        meta.aliases.forEach((a) => candidates.push(a));

      }

      // Also include Sinhala village words from grp.gn and grp.info.match

      const gnClean = String(g.gn || "").replace(/\d{3}/g, "").replace(/[\/\-]/g, " ").replace(/\b(ඒච්|එච්|ඒෆ්|එෆ්|ඒ|බී|සී|ඩී|ඊ|ජී)\b/g, "").trim();

      if (gnClean.length >= 3) candidates.push(gnClean.toLowerCase());



      for (const cand of candidates) {

        const cn = normMatchText(cand);

        if (!cn || cn.length < 3) continue;

        if (norm.includes(cn)) {

          let score = cn.length * 10;

          if (foundCode && key.startsWith(foundCode + "_")) score += 100;

          if (score > bestNameScore) {

            bestNameScore = score;

            bestNameHit = { group: g, confidence: "high", reason: `වසමේ නම (${cand})` };

          }

        }

      }

    }

    if (bestNameHit) return bestNameHit;



    // 4. 3-digit code alone -> prefer `<code_main>`, or sole group with that code

    if (foundCode) {

      const mainHit = groups.find((g) => g.info && g.info.key === `${foundCode}_main` && available(g));

      if (mainHit) return { group: mainHit, confidence: "high", reason: `වසම් අංකය (${foundCode})` };

      const sameCode = groups.filter((g) => g.info && g.info.key.startsWith(`${foundCode}_`) && available(g));

      if (sameCode.length === 1) return { group: sameCode[0], confidence: "medium", reason: `වසම් අංකය (${foundCode})` };

    }



    // 5. Leading sequence number (e.g., "01.wav", "2_voice.mp3", "03 - track.wav")

    const seqM = stem.match(/^0*(\d{1,2})(?:$|[\s._\-()])/);

    if (seqM) {

      const idxNum = parseInt(seqM[1], 10);

      if (idxNum >= 1 && idxNum <= groups.length) {

        const hit = groups.find((g) => g.num === idxNum && available(g));

        if (hit) return { group: hit, confidence: "medium", reason: `අනුක්‍රමික අංකය (#${idxNum})` };

      }

    }



    return null;

  }



  /**

   * Encodes a Float32 mono PCM array (or AudioBuffer) into a 24kHz Mono 16-bit PCM WAV Uint8Array.

   */

  function encodePcm16ToWav(int16Data, sampleRate) {

    const numChannels = 1;

    const bitsPerSample = 16;

    const byteRate = sampleRate * numChannels * (bitsPerSample / 8);

    const blockAlign = numChannels * (bitsPerSample / 8);

    const dataSize = int16Data.byteLength;

    const buf = new ArrayBuffer(44 + dataSize);

    const v = new DataView(buf);

    const writeStr = (off, s) => {

      for (let i = 0; i < s.length; i++) v.setUint8(off + i, s.charCodeAt(i));

    };

    writeStr(0, "RIFF");

    v.setUint32(4, 36 + dataSize, true);

    writeStr(8, "WAVE");

    writeStr(12, "fmt ");

    v.setUint32(16, 16, true);

    v.setUint16(20, 1, true); // PCM

    v.setUint16(22, numChannels, true);

    v.setUint32(24, sampleRate, true);

    v.setUint32(28, byteRate, true);

    v.setUint16(32, blockAlign, true);

    v.setUint16(34, bitsPerSample, true);

    writeStr(36, "data");

    v.setUint32(40, dataSize, true);

    new Uint8Array(buf, 44).set(new Uint8Array(int16Data.buffer, int16Data.byteOffset, int16Data.byteLength));

    return new Uint8Array(buf);

  }



  function pcmBase64ToWavBytes(b64, sampleRate) {

    const sr = sampleRate || 24000;

    const bin = atob(b64);

    const raw = new Uint8Array(bin.length);

    for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);

    // If already starts with RIFF, return as-is

    if (raw.length > 44 && raw[0] === 0x52 && raw[1] === 0x49 && raw[2] === 0x46 && raw[3] === 0x46) {

      return raw;

    }

    const alignedLen = raw.length - (raw.length % 2);

    const int16 = new Int16Array(raw.buffer, 0, alignedLen / 2);

    return encodePcm16ToWav(int16, sr);

  }



  function audioBufferToWavBytes(audioBuffer, targetSr) {

    const outSr = targetSr || 24000;

    const inSr = audioBuffer.sampleRate;

    const nCh = audioBuffer.numberOfChannels;

    const inLen = audioBuffer.length;

    // Downmix to mono

    const mono = new Float32Array(inLen);

    for (let ch = 0; ch < nCh; ch++) {

      const chData = audioBuffer.getChannelData(ch);

      for (let i = 0; i < inLen; i++) mono[i] += chData[i] / nCh;

    }

    // Linear resample to targetSr

    const ratio = inSr / outSr;

    const outLen = Math.max(1, Math.round(inLen / ratio));

    const int16 = new Int16Array(outLen);

    for (let i = 0; i < outLen; i++) {

      const pos = i * ratio;

      const idx = Math.floor(pos);

      const frac = pos - idx;

      const s0 = mono[idx] || 0;

      const s1 = mono[Math.min(inLen - 1, idx + 1)] || s0;

      const sample = Math.max(-1, Math.min(1, s0 + (s1 - s0) * frac));

      int16[i] = sample < 0 ? Math.round(sample * 32768) : Math.round(sample * 32767);

    }

    return encodePcm16ToWav(int16, outSr);

  }



  /**

   * Computes pause-aware exact slide durations for a division with `itemCount` slides,

   * summing to the EXACT millisecond of `totalDurationSec` (just like CDC October 2026.pptx).

   */

  function computeSyncedSlideDurations(channelData, sampleRate, totalDurationSec, sentences, itemCount) {

    const totalMs = Math.max(2000, Math.round(totalDurationSec * 1000));

    if (!itemCount || itemCount <= 1) {

      return [Number((totalMs / 1000).toFixed(2))];

    }



    // Weight each slide by Sinhala non-space character length of its sentence

    const weights = [];

    let totalW = 0;

    for (let i = 0; i < itemCount; i++) {

      const s = String((sentences && sentences[i]) || "").replace(/\s+/g, "");

      const w = Math.max(12, s.length);

      weights.push(w);

      totalW += w;

    }



    // Initial estimated boundary times (in seconds)

    const boundaries = [0];

    let accW = 0;

    for (let i = 0; i < itemCount - 1; i++) {

      accW += weights[i];

      boundaries.push((accW / totalW) * totalDurationSec);

    }

    boundaries.push(totalDurationSec);



    // Refine each internal boundary by finding the deepest pause valley in PCM waveform

    if (channelData && channelData.length > 0 && sampleRate > 0) {

      const hopSec = 0.02; // 20ms steps

      const hopSamples = Math.max(1, Math.floor(sampleRate * hopSec));

      const winSamples = Math.max(1, Math.floor(sampleRate * 0.16)); // 160ms RMS pause window

      const nFrames = Math.max(1, Math.floor((channelData.length - winSamples) / hopSamples));

      const rms = new Float32Array(nFrames);

      for (let f = 0; f < nFrames; f++) {

        const start = f * hopSamples;

        let sumSq = 0;

        const step = Math.max(1, Math.floor(winSamples / 64));

        let cnt = 0;

        for (let j = 0; j < winSamples; j += step) {

          const v = channelData[start + j] || 0;

          sumSq += v * v;

          cnt++;

        }

        rms[f] = Math.sqrt(sumSq / Math.max(1, cnt));

      }



      const minSegSec = Math.min(2.4, totalDurationSec / (itemCount * 1.5));

      for (let i = 1; i < itemCount; i++) {

        const est = boundaries[i];

        const leftSpace = est - boundaries[i - 1];

        const rightSpace = boundaries[i + 1] - est;

        const radius = Math.min(2.2, 0.36 * Math.min(leftSpace, rightSpace));

        const loSec = Math.max(boundaries[i - 1] + minSegSec, est - radius);

        const hiSec = Math.min(boundaries[i + 1] - minSegSec, est + radius);

        if (hiSec <= loSec) continue;



        const loF = Math.max(0, Math.floor(loSec / hopSec));

        const hiF = Math.min(nFrames - 1, Math.ceil(hiSec / hopSec));

        let bestF = Math.round(est / hopSec);

        let bestScore = Infinity;

        for (let f = loF; f <= hiF; f++) {

          const t = (f * hopSamples + winSamples * 0.5) / sampleRate;

          const distNorm = radius > 0 ? (t - est) / radius : 0;

          const score = rms[f] * (1 + 0.45 * distNorm * distNorm) + 0.0005 * distNorm * distNorm;

          if (score < bestScore) {

            bestScore = score;

            bestF = f;

          }

        }

        boundaries[i] = (bestF * hopSamples + winSamples * 0.5) / sampleRate;

      }

    }



    // Convert boundaries to millisecond-exact slide durations summing to totalMs

    const dursMs = [];

    let sumMs = 0;

    for (let i = 0; i < itemCount; i++) {

      if (i === itemCount - 1) {

        dursMs.push(Math.max(1500, totalMs - sumMs));

      } else {

        const ms = Math.max(1500, Math.round((boundaries[i + 1] - boundaries[i]) * 1000));

        dursMs.push(ms);

        sumMs += ms;

      }

    }

    return dursMs.map((ms) => Number((ms / 1000).toFixed(2)));

  }



  let _sharedAudioCtx = null;

  function getAudioContext() {

    if (!_sharedAudioCtx) {

      const Ctx = window.AudioContext || window.webkitAudioContext;

      if (!Ctx) throw new Error("Browser AudioContext unavailable");

      _sharedAudioCtx = new Ctx();

    }

    return _sharedAudioCtx;

  }



  /**

   * Decodes uploaded or generated audio bytes, calculates exact duration + synced slide durations,

   * and guarantees PPTX-compatible bytes (.wav / .mp3 / .m4a).

   */

  async function decodeAndAnalyzeAudio(arrayBuffer, fileName, sentences, itemCount, sourceTag) {

    const extMatch = String(fileName || "").toLowerCase().match(/\.([a-z0-9]+)$/);

    const origExt = extMatch ? extMatch[1] : "wav";

    const ctx = getAudioContext();

    const copyBuf = arrayBuffer.slice(0);

    const audioBuf = await ctx.decodeAudioData(copyBuf);

    const durationSec = audioBuf.duration;

    const ch0 = audioBuf.getChannelData(0);

    const slideDurations = computeSyncedSlideDurations(ch0, audioBuf.sampleRate, durationSec, sentences, itemCount);



    let finalBytes;

    let finalExt;

    let mimeType;

    if (origExt === "wav" || origExt === "mp3" || origExt === "m4a") {

      finalBytes = new Uint8Array(arrayBuffer);

      finalExt = origExt;

      mimeType = origExt === "mp3" ? "audio/mpeg" : origExt === "m4a" ? "audio/mp4" : "audio/wav";

    } else {

      // Convert .ogg / .webm / .flac / .aac to 24kHz WAV so PowerPoint plays it natively

      finalBytes = audioBufferToWavBytes(audioBuf, 24000);

      finalExt = "wav";

      mimeType = "audio/wav";

    }



    const blob = new Blob([finalBytes], { type: mimeType });

    const objectUrl = URL.createObjectURL(blob);



    return {

      name: fileName,

      source: sourceTag || "upload",

      ext: finalExt,

      mimeType,

      bytes: finalBytes,

      objectUrl,

      durationSec: Number(durationSec.toFixed(2)),

      durationMs: Math.round(durationSec * 1000),

      slideDurations,

      customEdited: false

    };

  }



  function parseApiKeys(rawText) {

    return String(rawText || "")

      .split(/[\n,;]+/)

      .map((k) => k.trim())

      .filter((k) => k.length >= 20);

  }



  function sleepMs(ms, cancelCheck) {

    return new Promise((resolve, reject) => {

      const end = Date.now() + ms;

      const tick = () => {

        if (cancelCheck && cancelCheck()) {

          reject(new Error("__CANCELLED__"));

          return;

        }

        const rem = end - Date.now();

        if (rem <= 0) resolve();

        else setTimeout(tick, Math.min(250, rem));

      };

      tick();

    });

  }



  /**

   * Generates a 24kHz Mono 16-bit WAV voiceover using Gemini TTS API

   * with automatic multi-key rotation and 429 rate-limit backoff.

   */

  async function generateProxyTtsWav(opts) {
    const proxyUrl = String(opts.proxyUrl || DEFAULT_TTS_PROXY_URL || "").trim();
    if (!proxyUrl) {
      throw new Error("Cloud AI Proxy URL සකසා නැත.");
    }
    let model = opts.model || "gemini-3.8-flash-tts";
    if (model === "gemini-2.5-flash-preview-tts" || model === "gemini-2.5-flash-tts" || model === "gemini-2.5-pro-preview-tts" || model === "gemini-2.5-pro-tts") {
      model = "gemini-3.8-flash-tts";
    }
    const voiceName = opts.voiceName || "Leda";
    const cleanText = cleanSinhalaForTts(opts.text);
    const stylePrompt = (opts.stylePrompt || DEFAULT_TTS_STYLE_PROMPT).trim();
    const onStatus = opts.onStatus || (() => {});
    const isCancelled = opts.isCancelled || (() => false);

    const reqBody = JSON.stringify({
      action: "tts",
      text: cleanText,
      voiceName,
      model,
      stylePrompt
    });

    let lastErr = null;
    for (let attempt = 0; attempt < 3; attempt++) {
      if (isCancelled()) throw new Error("__CANCELLED__");
      if (attempt > 0) {
        onStatus(`Cloud AI Proxy — නැවත උත්සාහ කරමින් (${attempt + 1}/3)...`);
        await sleepMs(3500 * attempt, isCancelled);
      }
      try {
        const resp = await fetch(proxyUrl, {
          method: "POST",
          headers: { "Content-Type": "text/plain;charset=UTF-8" },
          body: reqBody,
          redirect: "follow"
        });
        if (!resp.ok) {
          lastErr = new Error(`Cloud AI Proxy HTTP ${resp.status}`);
          continue;
        }
        const data = await resp.json();
        if (!data || !data.ok || !data.audioBase64) {
          const errText = (data && data.error) ? String(data.error) : "Cloud AI Proxy වෙතින් Audio ලැබී නැත.";
          lastErr = new Error(errText);
          if (/429|rate|limit/i.test(errText)) {
            onStatus("Cloud AI Proxy — Rate Limit, තත්පර 8ක් රැඳී නැවත උත්සාහ කරයි...");
            await sleepMs(8000, isCancelled);
          }
          continue;
        }
        const mime = String(data.mimeType || "audio/wav");
        const rawB64 = String(data.audioBase64);
        if (/audio\/(wav|x-wav|wave)/i.test(mime)) {
          const bin = atob(rawB64);
          const out = new Uint8Array(bin.length);
          for (let bi = 0; bi < bin.length; bi++) out[bi] = bin.charCodeAt(bi);
          return out;
        }
        const rateM = mime.match(/rate=(\d+)/i);
        const sr = rateM ? parseInt(rateM[1], 10) : 24000;
        return pcmBase64ToWavBytes(rawB64, sr);
      } catch (err) {
        if (err && err.message === "__CANCELLED__") throw err;
        lastErr = err;
      }
    }
    throw lastErr || new Error("Cloud AI Proxy මගින් Audio සෑදීම අසාර්ථක විය.");
  }

  async function generateGeminiTtsWav(opts) {
    const keys = parseApiKeys(opts.apiKeysText || "");
    const proxyUrl = opts.proxyUrl === false ? "" : (opts.proxyUrl || DEFAULT_TTS_PROXY_URL || "");
    if (!keys.length) {
      if (proxyUrl) {
        return generateProxyTtsWav({ ...opts, proxyUrl });
      }
      throw new Error("කරුණාකර වලංගු Gemini API Key එකක් (හෝ කිහිපයක්) ඇතුළත් කරන්න.");
    }

    let model = opts.model || "gemini-3.8-flash-tts";

    if (model === "gemini-2.5-flash-preview-tts" || model === "gemini-2.5-flash-tts" || model === "gemini-2.5-pro-preview-tts" || model === "gemini-2.5-pro-tts") {
      model = "gemini-3.8-flash-tts";
    }

    const voiceName = opts.voiceName || "Leda";

    const cleanText = cleanSinhalaForTts(opts.text);

    const stylePrompt = (opts.stylePrompt || DEFAULT_TTS_STYLE_PROMPT).trim();

    const keyState = opts.keyState || { idx: 0, cooldownUntil: {} };

    const onStatus = opts.onStatus || (() => {});

    const isCancelled = opts.isCancelled || (() => false);

    const partObj = { text: cleanText };
    if (stylePrompt && !/^Read the following/i.test(stylePrompt)) {
      partObj.speechMetadata = { style: stylePrompt };
    }

    const payload = {

      contents: [

        {

          role: "user",

          parts: [partObj]

        }

      ],

      generationConfig: {

        temperature: 0,

        responseModalities: ["AUDIO"],

        speechConfig: {

          voiceConfig: {

            prebuiltVoiceConfig: {

              voiceName

            }

          }

        }

      }

    };



    if (!keyState.workingEndpoint) keyState.workingEndpoint = {};

    function getEndpointsForKey(apiKey, chosenIdx) {

      const fallbackModel = model === "gemini-3.8-flash-tts" ? "gemini-3.8-flash-lite-tts" : "gemini-3.8-flash-tts";

      const aiStudioPrimary = {

        id: "aistudio_primary",

        url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`,

        headers: { "Content-Type": "application/json" }

      };

      const aiStudioFallback = {

        id: "aistudio_fallback",

        url: `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(fallbackModel)}:generateContent?key=${encodeURIComponent(apiKey)}`,

        headers: { "Content-Type": "application/json" }

      };

      const vtxPrimary = {

        id: "vertex_ga",

        url: `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(model)}:generateContent`,

        headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey }

      };

      const list = [aiStudioPrimary, vtxPrimary];

      const pref = keyState.workingEndpoint[chosenIdx];

      if (pref) {

        const hit = list.find((e) => e.id === pref);

        if (hit) return [hit, ...list.filter((e) => e.id !== pref)];

      }

      return list;

    }



    const maxAttempts = Math.max(4, keys.length * 3);

    let lastErr = null;



    for (let attempt = 0; attempt < maxAttempts; attempt++) {

      if (isCancelled()) throw new Error("__CANCELLED__");



      // Pick next available key (respecting per-key cooldowns)

      const now = Date.now();

      let chosenIdx = -1;

      let soonestWait = Infinity;

      for (let step = 0; step < keys.length; step++) {

        const ki = (keyState.idx + step) % keys.length;

        const until = keyState.cooldownUntil[ki] || 0;

        if (until <= now) {

          chosenIdx = ki;

          break;

        }

        soonestWait = Math.min(soonestWait, until - now);

      }



      if (chosenIdx === -1) {

        const waitSec = Math.max(2, Math.ceil(soonestWait / 1000));

        onStatus(`API Rate Limit — තත්පර ${waitSec} ක් රැඳී නැවත උත්සාහ කරයි...`);

        await sleepMs(soonestWait + 300, isCancelled);

        chosenIdx = keyState.idx % keys.length;

      }



      const apiKey = keys[chosenIdx];

      keyState.idx = (chosenIdx + 1) % keys.length;



      const endpoints = getEndpointsForKey(apiKey, chosenIdx);

      let handledKeyAttempt = false;

      for (let ei = 0; ei < endpoints.length; ei++) {

        const ep = endpoints[ei];

        try {

          const resp = await fetch(ep.url, {

            method: "POST",

            headers: ep.headers,

            body: JSON.stringify(payload)

          });



          if (resp.status === 429) {

            const errTxt = await resp.text().catch(() => "");

            const isDaily = /per\s*day|daily|quota\s*exceeded/i.test(errTxt);

            const backoffMs = isDaily && keys.length > 1 ? 600000 : (16000 + attempt * 8000);

            keyState.cooldownUntil[chosenIdx] = Date.now() + backoffMs;

            lastErr = new Error(

              isDaily

                ? `API Key #${chosenIdx + 1} දෛනික Limit (429) අවසන් වී ඇත.`

                : `API Key #${chosenIdx + 1} Rate Limit (429) — ඊළඟ Key/වටයට මාරු වෙමින්...`

            );

            onStatus(lastErr.message);

            handledKeyAttempt = true;

            break;

          }



          if (!resp.ok) {

            const errJson = await resp.json().catch(() => null);

            const msg = (errJson && errJson.error && errJson.error.message) || `HTTP ${resp.status}`;

            // On 403/404, try next endpoint (e.g., Vertex AI Express <-> AI Studio) before failing

            if ((resp.status === 403 || resp.status === 404 || resp.status === 401) && ei < endpoints.length - 1) {

              lastErr = new Error(`Gemini TTS දෝෂය (${resp.status}): ${msg}`);

              continue;

            }

            if (resp.status === 400 || resp.status === 401 || resp.status === 403 || resp.status === 404) {

              // If multiple keys exist, rotate to next key on 401/403 before giving up

              if (keys.length > 1 && (resp.status === 401 || resp.status === 403)) {

                keyState.cooldownUntil[chosenIdx] = Date.now() + 600000;

                lastErr = new Error(`API Key #${chosenIdx + 1} දෝෂය (${resp.status}): ${msg}`);

                onStatus(lastErr.message);

                handledKeyAttempt = true;

                break;

              }

              throw new Error(`Gemini TTS දෝෂය (${resp.status}): ${msg}`);

            }

            lastErr = new Error(`Gemini TTS දෝෂය (${resp.status}): ${msg}`);

            await sleepMs(3000, isCancelled);

            handledKeyAttempt = true;

            break;

          }



          const data = await resp.json();

          const parts = (data && data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];

          const audioPart = parts.find((p) => p.inlineData && p.inlineData.data);

          if (!audioPart) {

            throw new Error("Gemini TTS වෙතින් Audio දත්ත ලැබී නැත.");

          }



          keyState.workingEndpoint[chosenIdx] = ep.id;

          const mime = String(audioPart.inlineData.mimeType || "audio/L16;codec=pcm;rate=24000");

          const rawB64 = audioPart.inlineData.data;

          if (/audio\/(wav|x-wav|wave)/i.test(mime)) {

            const bin = atob(rawB64);

            const out = new Uint8Array(bin.length);

            for (let bi = 0; bi < bin.length; bi++) out[bi] = bin.charCodeAt(bi);

            return out;

          }

          const rateM = mime.match(/rate=(\d+)/i);

          const sr = rateM ? parseInt(rateM[1], 10) : 24000;

          return pcmBase64ToWavBytes(rawB64, sr);

        } catch (err) {

          if (err && err.message === "__CANCELLED__") throw err;

          if (/Gemini TTS දෝෂය \((400|401|403|404)\)/.test(String(err.message || ""))) throw err;

          lastErr = err;

          if (ei < endpoints.length - 1) continue;

          await sleepMs(2500, isCancelled);

        }

      }

      if (handledKeyAttempt) continue;

    }



    if (proxyUrl && opts.allowProxyFallback !== false) {
      onStatus("පෞද්ගලික API Key අසාර්ථකයි — ස්ථිර Cloud AI Proxy වෙත මාරු වෙමින්...");
      return generateProxyTtsWav({ ...opts, proxyUrl });
    }
    throw lastErr || new Error("Gemini TTS Voiceover සෑදීම අසාර්ථක විය.");

  }



  // ==================== PPTX OOXML AUDIO BUILDERS ====================



  /**

   * Builds Slide 1: Pure Black opening slide (2.2s) with full-presentation looping

   * background music (cdc_bg_music.mp3, numSld=999, hidden during show).
   * The asset itself is attenuated -22 dB (mean -13.2 -> -35.7 dB, about 8% of
   * the original amplitude) because some players ignore cMediaNode vol -- the
   * old vol="3030" (3.03%, 100000 = 100%) still played loud for the user.
   * vol stays 100000 so compliant players do not attenuate it twice; the
   * woosh (100000) and voiceovers (80000) are unchanged.

   * Matches CDC October 2026.pptx Slide 1 exactly (without Slide 2 video!).

   */

  function buildIntroBlackSlideXml() {

    return (

      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +

      `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">` +

      `<p:cSld>` +

      `<p:bg><p:bgPr><a:solidFill><a:srgbClr val="000000"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>` +

      `<p:spTree>` +

      `<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>` +

      `<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>` +

      `<p:pic>` +

      `<p:nvPicPr>` +

      `<p:cNvPr id="3" name="CDC Background News Music"><a:hlinkClick r:id="" action="ppaction://media"/></p:cNvPr>` +

      `<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr>` +

      `<p:nvPr><a:audioFile r:link="rId2"/><p:extLst><p:ext uri="{DAA4B4D4-6D71-4841-9C94-3DE7FCFB9230}"><p14:media xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" r:embed="rId1"/></p:ext></p:extLst></p:nvPr>` +

      `</p:nvPicPr>` +

      `<p:blipFill><a:blip r:embed="rId4"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>` +

      `<p:spPr><a:xfrm><a:off x="413084" y="6133432"/><a:ext cx="609600" cy="609600"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>` +

      `</p:pic>` +

      `</p:spTree>` +

      `</p:cSld>` +

      `<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr>` +

      `<mc:AlternateContent xmlns:mc="http://schemas.openxmlformats.org/markup-compatibility/2006" xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main">` +

      `<mc:Choice Requires="p14"><p:transition p14:dur="10" advTm="2200"/></mc:Choice>` +

      `<mc:Fallback xmlns=""><p:transition advTm="2200"/></mc:Fallback>` +

      `</mc:AlternateContent>` +

      `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst>` +

      `<p:seq concurrent="1" nextAc="seek"><p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>` +

      `<p:par><p:cTn id="3" fill="hold"><p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst><p:childTnLst>` +

      `<p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>` +

      `<p:par><p:cTn id="5" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="withEffect"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>` +

      `<p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="6" dur="1" fill="hold"/><p:tgtEl><p:spTgt spid="3"/></p:tgtEl></p:cBhvr></p:cmd>` +

      `</p:childTnLst></p:cTn></p:par>` +

      `</p:childTnLst></p:cTn></p:par>` +

      `</p:childTnLst></p:cTn></p:par>` +

      `</p:childTnLst></p:cTn><p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst><p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst></p:seq>` +

      `<p:audio><p:cMediaNode vol="100000" numSld="999" showWhenStopped="0"><p:cTn id="7" dur="indefinite" repeatCount="indefinite" restart="always" fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:endCondLst><p:cond evt="onStopAudio" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:endCondLst></p:cTn><p:tgtEl><p:spTgt spid="3"/></p:tgtEl></p:cMediaNode></p:audio>` +

      `</p:childTnLst></p:cTn></p:par></p:tnLst></p:timing>` +

      `<p:extLst><p:ext uri="{E180D4A7-C9FB-4DFB-919C-405C955672EB}"><p14:showEvtLst xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main"><p14:playEvt time="3" objId="3"/></p14:showEvtLst></p:ext></p:extLst>` +

      `</p:sld>`

    );

  }



  function buildIntroBlackSlideRels() {

    return (

      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +

      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +

      `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slideLayout" Target="../slideLayouts/slideLayout7.xml"/>` +

      `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/audio" Target="../media/cdc_bg_music.mp3"/>` +

      `<Relationship Id="rId1" Type="http://schemas.microsoft.com/office/2007/relationships/media" Target="../media/cdc_bg_music.mp3"/>` +

      `<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/cdc_audio_icon.png"/>` +

      `</Relationships>`

    );

  }



  /**

   * Injects the division title slide Woosh sound (cdc_title_swoosh.mp3) cleanly into tplTitleXml & rels.

   * Uses spid="5", cTn ids 19/20/21, rIds rId11/rId12/rId13 (zero collision with slide1.xml).

   */

  function injectTitleSwooshXml(slideXml, slideRels) {

    const picXml =

      `<p:pic>` +

      `<p:nvPicPr>` +

      `<p:cNvPr id="5" name="CDC Division Swoosh"><a:hlinkClick r:id="" action="ppaction://media"/></p:cNvPr>` +

      `<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr>` +

      `<p:nvPr><a:audioFile r:link="rId12"/><p:extLst><p:ext uri="{DAA4B4D4-6D71-4841-9C94-3DE7FCFB9230}"><p14:media xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" r:embed="rId11"/></p:ext></p:extLst></p:nvPr>` +

      `</p:nvPicPr>` +

      `<p:blipFill><a:blip r:embed="rId13"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>` +

      `<p:spPr><a:xfrm><a:off x="472320" y="6150698"/><a:ext cx="609600" cy="609600"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>` +

      `</p:pic>`;



    const cmdParXml =

      `<p:par><p:cTn id="19" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="withEffect">` +

      `<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>` +

      `<p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="20" dur="1900" fill="hold"/><p:tgtEl><p:spTgt spid="5"/></p:tgtEl></p:cBhvr></p:cmd>` +

      `</p:childTnLst></p:cTn></p:par>`;



    const audioNodeXml =

      `<p:audio><p:cMediaNode vol="100000" showWhenStopped="0">` +

      `<p:cTn id="21" fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst>` +

      `<p:endCondLst><p:cond evt="onStopAudio" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:endCondLst></p:cTn>` +

      `<p:tgtEl><p:spTgt spid="5"/></p:tgtEl></p:cMediaNode></p:audio>`;



    const chainAnchor = `</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn><p:prevCondLst>`;

    // 2026-12-16: remove any transition sound or pre-existing audio node
    // from the template title slide so only the woosh is heard.
    let xml = slideXml
      .replace(/<p:sndAc>[\s\S]*?<\/p:sndAc>/g, "")
      .replace(/<p:snd[^>]*\/>/g, "")
      .replace(/<p:audio>[\s\S]*?<\/p:audio>/g, "")
      // 2026-12-17: template title slide carries a stale p14:showEvtLst
      // (playEvt/stopEvt for objId="3", a shape that no longer exists on the
      // slide). Some players fire that leftover media event on slide entry,
      // heard as an extra "tos" pop beside the woosh. Strip it; the woosh /
      // voiceover timing nodes added below are the only media triggers.
      .replace(/<p:extLst>[\s\S]*?<\/p:extLst>/g, (m) => m.includes("showEvtLst") ? "" : m);
    xml = xml.replace("</p:spTree>", `${picXml}</p:spTree>`);

    xml = xml.replace(chainAnchor, `${cmdParXml}${chainAnchor}`);

    xml = xml.replace("</p:seq>", `</p:seq>${audioNodeXml}`);



    const extraRels =

      `<Relationship Id="rId11" Type="http://schemas.microsoft.com/office/2007/relationships/media" Target="../media/cdc_title_swoosh.mp3"/>` +

      `<Relationship Id="rId12" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/audio" Target="../media/cdc_title_swoosh.mp3"/>` +

      `<Relationship Id="rId13" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/cdc_audio_icon.png"/>`;

    const rels = slideRels.replace("</Relationships>", `${extraRels}</Relationships>`);

    return { xml, rels };

  }



  /**

   * Injects division voiceover audio onto the first program slide of a division.

   * Uses spid="90", cTn ids 91/92/93, rIds rId41/rId42/rId43 (zero collision with slide2.xml).

   * Plays across `numSlidesInDiv` slides at 80% volume (vol="80000"), hidden during show.

   */

  function injectVoiceoverAudioXml(slideXml, slideRels, mediaFileName, displayName, numSlidesInDiv) {

    const safeName = String(displayName || "CDC_Voiceover").replace(/[<>&"']/g, "_");

    const spanSlides = Math.max(1, parseInt(numSlidesInDiv, 10) || 1);



    const picXml =

      `<p:pic>` +

      `<p:nvPicPr>` +

      `<p:cNvPr id="90" name="${safeName}"><a:hlinkClick r:id="" action="ppaction://media"/></p:cNvPr>` +

      `<p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr>` +

      `<p:nvPr><a:audioFile r:link="rId42"/><p:extLst><p:ext uri="{DAA4B4D4-6D71-4841-9C94-3DE7FCFB9230}"><p14:media xmlns:p14="http://schemas.microsoft.com/office/powerpoint/2010/main" r:embed="rId41"/></p:ext></p:extLst></p:nvPr>` +

      `</p:nvPicPr>` +

      `<p:blipFill><a:blip r:embed="rId43"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>` +

      `<p:spPr><a:xfrm><a:off x="11422296" y="85177"/><a:ext cx="609600" cy="609600"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>` +

      `</p:pic>`;



    const cmdParXml =

      `<p:par><p:cTn id="91" presetID="1" presetClass="mediacall" presetSubtype="0" fill="hold" nodeType="withEffect">` +

      `<p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>` +

      `<p:cmd type="call" cmd="playFrom(0.0)"><p:cBhvr><p:cTn id="92" dur="1" fill="hold"/><p:tgtEl><p:spTgt spid="90"/></p:tgtEl></p:cBhvr></p:cmd>` +

      `</p:childTnLst></p:cTn></p:par>`;



    const audioNodeXml =

      `<p:audio><p:cMediaNode vol="80000" numSld="${spanSlides}" showWhenStopped="0">` +

      `<p:cTn id="93" fill="hold" display="0"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst>` +

      `<p:endCondLst><p:cond evt="onStopAudio" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:endCondLst></p:cTn>` +

      `<p:tgtEl><p:spTgt spid="90"/></p:tgtEl></p:cMediaNode></p:audio>`;



    const chainAnchor = `</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn><p:prevCondLst>`;

    // 2026-12-16: remove any transition sound or pre-existing audio node
    // from the template title slide so only the woosh is heard.
    let xml = slideXml
      .replace(/<p:sndAc>[\s\S]*?<\/p:sndAc>/g, "")
      .replace(/<p:snd[^>]*\/>/g, "")
      .replace(/<p:audio>[\s\S]*?<\/p:audio>/g, "")
      // 2026-12-17: template title slide carries a stale p14:showEvtLst
      // (playEvt/stopEvt for objId="3", a shape that no longer exists on the
      // slide). Some players fire that leftover media event on slide entry,
      // heard as an extra "tos" pop beside the woosh. Strip it; the woosh /
      // voiceover timing nodes added below are the only media triggers.
      .replace(/<p:extLst>[\s\S]*?<\/p:extLst>/g, (m) => m.includes("showEvtLst") ? "" : m);
    xml = xml.replace("</p:spTree>", `${picXml}</p:spTree>`);

    xml = xml.replace(chainAnchor, `${cmdParXml}${chainAnchor}`);

    xml = xml.replace("</p:seq>", `</p:seq>${audioNodeXml}`);



    const extraRels =

      `<Relationship Id="rId41" Type="http://schemas.microsoft.com/office/2007/relationships/media" Target="../media/${mediaFileName}"/>` +

      `<Relationship Id="rId42" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/audio" Target="../media/${mediaFileName}"/>` +

      `<Relationship Id="rId43" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/cdc_audio_icon.png"/>`;

    const rels = slideRels.replace("</Relationships>", `${extraRels}</Relationships>`);

    return { xml, rels };

  }




  // ---- Sentence-exact voiceover generation (2026-12-27) ----
  // Each programme sentence is synthesised on its own (same voice, model
  // and style prompt, so pace/pronunciation stay uniform) and the clips
  // are joined with a short natural pause. The connector word
  // (එදිනම / ඊට අමතරව / ඒ වගේම / ඒ හා සමගාමීව) stays at the START
  // of its own sentence clip, so the pause falls BEFORE the connector
  // and the programme switch lands together with the connector. Because
  // we assemble the audio ourselves, every sentence start time is known
  // exactly: slideDurations are measured, not estimated, and the entry
  // is flagged timingsExact so the video app can use them verbatim.
  // Older audios (no flag) keep the pause-alignment estimate path.
  const EXACT_PAUSE_SEC = 0.45;
  const EXACT_SR = 24000;

  function splitScriptSentences(text) {
    return String(text || "")
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  // Sentence texts for exact generation. The edited voiceover wins: if it
  // still matches the generated sentences, use those; if the user edited
  // it, split the edited text and use it only when the sentence count
  // still lines up 1:1 with the programmes. Otherwise return null and
  // the caller falls back to one-shot generation (no exact timings).
  function deriveSentenceTexts(voiceover, sentences, itemCount) {
    const n = Number(itemCount) || 0;
    if (!n) return null;
    const norm = (s) => String(s || "").replace(/\s+/g, " ").trim();
    const base = Array.isArray(sentences) ? sentences.map(norm).filter(Boolean) : [];
    if (base.length === n && norm(voiceover) === norm(base.join(" "))) return base;
    const edited = splitScriptSentences(voiceover).map(norm).filter(Boolean);
    if (edited.length === n) return edited;
    if (base.length === n && !norm(voiceover)) return base;
    return null;
  }

  function _monoResampled(audioBuffer, targetSr) {
    const inSr = audioBuffer.sampleRate;
    const nCh = audioBuffer.numberOfChannels;
    const inLen = audioBuffer.length;
    const mono = new Float32Array(inLen);
    for (let ch = 0; ch < nCh; ch++) {
      const d = audioBuffer.getChannelData(ch);
      for (let i = 0; i < inLen; i++) mono[i] += d[i] / nCh;
    }
    if (inSr === targetSr) return mono;
    const ratio = inSr / targetSr;
    const outLen = Math.max(1, Math.round(inLen / ratio));
    const out = new Float32Array(outLen);
    for (let i = 0; i < outLen; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = mono[idx] || 0;
      const s1 = mono[Math.min(inLen - 1, idx + 1)] || s0;
      out[i] = s0 + (s1 - s0) * frac;
    }
    return out;
  }

  // Trim leading/trailing silence from one sentence clip, keeping a small
  // pad so soft onsets are never clipped. This makes the clip start the
  // real speech start (the connector word), not TTS lead-in silence.
  function trimClipSilence(samples, sampleRate) {
    const sr = sampleRate || EXACT_SR;
    const win = Math.max(1, Math.floor(sr * 0.01)); // 10ms RMS windows
    const thresh = 0.008;
    const nWin = Math.floor(samples.length / win);
    let first = -1, last = -1;
    for (let w = 0; w < nWin; w++) {
      let sum = 0;
      for (let i = w * win; i < (w + 1) * win; i++) sum += samples[i] * samples[i];
      if (Math.sqrt(sum / win) > thresh) { if (first < 0) first = w; last = w; }
    }
    if (first < 0) return samples;
    const headPad = Math.floor(sr * 0.04);
    const tailPad = Math.floor(sr * 0.06);
    const start = Math.max(0, first * win - headPad);
    const end = Math.min(samples.length, (last + 1) * win + tailPad);
    return samples.slice(start, end);
  }

  // Join trimmed sentence clips with a fixed natural pause. Pure: takes
  // Float32Array clips, returns joined samples + exact timings.
  // slideDurations[i] includes the pause AFTER sentence i (except last),
  // so a slide advances exactly when the next sentence (connector first)
  // starts speaking.
  function joinSentenceClips(clips, sampleRate, pauseSec) {
    const sr = sampleRate || EXACT_SR;
    const pause = Math.round(sr * (pauseSec === undefined ? EXACT_PAUSE_SEC : pauseSec));
    const fade = Math.min(Math.floor(sr * 0.005), 240);
    let total = 0;
    clips.forEach((c, i) => { total += c.length + (i < clips.length - 1 ? pause : 0); });
    const out = new Float32Array(total);
    const starts = [];
    const durations = [];
    let pos = 0;
    clips.forEach((clip, i) => {
      starts.push(pos / sr);
      const seg = new Float32Array(clip);
      for (let f = 0; f < fade && f < seg.length; f++) {
        const g = f / fade;
        seg[f] *= g;
        seg[seg.length - 1 - f] *= g;
      }
      out.set(seg, pos);
      pos += seg.length;
      const segDur = (seg.length + (i < clips.length - 1 ? pause : 0)) / sr;
      durations.push(Math.round(segDur * 1000) / 1000);
      if (i < clips.length - 1) pos += pause;
    });
    return {
      samples: out,
      sampleRate: sr,
      durationSec: Math.round((total / sr) * 1000) / 1000,
      sentenceStarts: starts.map((s) => Math.round(s * 1000) / 1000),
      slideDurations: durations
    };
  }

  function floatToWavBytes(samples, sampleRate) {
    const int16 = new Int16Array(samples.length);
    for (let i = 0; i < samples.length; i++) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      int16[i] = s < 0 ? Math.round(s * 32768) : Math.round(s * 32767);
    }
    return encodePcm16ToWav(int16, sampleRate || EXACT_SR);
  }

  /**
   * Generate a division voiceover sentence by sentence and join the clips
   * with a natural pause before each connector. Returns exact timings.
   * opts: same as generateGeminiTtsWav, plus sentences[] and pauseSec.
   */
  async function generateSentenceExactTtsWav(opts) {
    const sentences = (opts.sentences || []).map((s) => String(s || "").trim()).filter(Boolean);
    if (!sentences.length) throw new Error("Exact audio: වාක්‍ය නැත.");
    const onStatus = opts.onStatus || (() => {});
    const isCancelled = opts.isCancelled || (() => false);
    const ctx = getAudioContext();
    const clips = [];
    for (let i = 0; i < sentences.length; i++) {
      if (isCancelled()) throw new Error("__CANCELLED__");
      onStatus(`වාක්‍යය ${i + 1}/${sentences.length} සාදමින්...`);
      const wavBytes = await generateGeminiTtsWav({ ...opts, text: sentences[i] });
      const buf = wavBytes.buffer.slice(wavBytes.byteOffset, wavBytes.byteOffset + wavBytes.byteLength);
      const audioBuf = await ctx.decodeAudioData(buf);
      const mono = _monoResampled(audioBuf, EXACT_SR);
      clips.push(trimClipSilence(mono, EXACT_SR));
    }
    const joined = joinSentenceClips(clips, EXACT_SR, opts.pauseSec);
    return {
      bytes: floatToWavBytes(joined.samples, EXACT_SR),
      slideDurations: joined.slideDurations,
      sentenceStarts: joined.sentenceStarts,
      durationSec: joined.durationSec,
      timingsExact: true
    };
  }

  /**
   * Applies a short raised-cosine fade-in to 16-bit PCM WAV bytes so the
   * narration does not start at full amplitude on the slide change
   * (heard as a "tos" pop). Duration is unchanged, so slide timings and
   * crawl sync are unaffected. Non-WAV / non-PCM16 input is returned as-is.
   */
  function softenWavOnset(bytes, fadeMs) {
    try {
      const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
      if (u8.length < 44) return bytes;
      const tag = (o) => String.fromCharCode(u8[o], u8[o + 1], u8[o + 2], u8[o + 3]);
      if (tag(0) !== "RIFF" || tag(8) !== "WAVE") return bytes;
      const dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
      let fmt = null, dataOff = -1, dataLen = 0;
      for (let o = 12; o + 8 <= u8.length;) {
        const id = tag(o), len = dv.getUint32(o + 4, true);
        if (id === "fmt ") fmt = { audioFormat: dv.getUint16(o + 8, true), channels: dv.getUint16(o + 10, true), sampleRate: dv.getUint32(o + 12, true), bits: dv.getUint16(o + 22, true) };
        if (id === "data") { dataOff = o + 8; dataLen = Math.min(len, u8.length - dataOff); break; }
        o += 8 + len + (len % 2);
      }
      if (!fmt || dataOff < 0 || fmt.audioFormat !== 1 || fmt.bits !== 16 || !fmt.channels || !fmt.sampleRate) return bytes;
      const out = new Uint8Array(u8);
      const odv = new DataView(out.buffer, out.byteOffset, out.byteLength);
      const fadeFrames = Math.min(Math.floor(fmt.sampleRate * (fadeMs || 45) / 1000), Math.floor(dataLen / (2 * fmt.channels)));
      for (let i = 0; i < fadeFrames; i++) {
        const g = 0.5 - 0.5 * Math.cos(Math.PI * i / fadeFrames);
        for (let c = 0; c < fmt.channels; c++) {
          const pos = dataOff + (i * fmt.channels + c) * 2;
          odv.setInt16(pos, Math.round(odv.getInt16(pos, true) * g), true);
        }
      }
      return out;
    } catch (_) { return bytes; }
  }

  window.CDCPptxAudio = {

    DIV_EN_META,

    DEFAULT_TTS_PROXY_URL,
    DEFAULT_TTS_STYLE_PROMPT,
    generateProxyTtsWav,

    suggestAudioFileName,

    matchAudioFileToGroup,

    computeSyncedSlideDurations,

    decodeAndAnalyzeAudio,

    pcmBase64ToWavBytes,

    audioBufferToWavBytes,

    parseApiKeys,

    generateGeminiTtsWav,

    generateSentenceExactTtsWav,

    deriveSentenceTexts,

    splitScriptSentences,

    joinSentenceClips,

    trimClipSilence,

    buildIntroBlackSlideXml,

    buildIntroBlackSlideRels,

    injectTitleSwooshXml,

    injectVoiceoverAudioXml,

    softenWavOnset

  };

})();

