/**

 * CDC Akmeemana — Voiceover Audio Studio UI Controller

 * Connects Upload (Folder / Multi-File / Drag & Drop / Auto-Match) +

 * Auto-Generate (Gemini TTS with Multi-Key Rotation & Persistent Saved Keys) +

 * Exact Per-Slide Timing Editor cleanly to js/cdc-pptx-tab.js.

 */

(function () {

  "use strict";



  const TTS_KEYS_STORAGE = "cdc_gemini_tts_keys_v1";

  const TTS_VOICE_STORAGE = "cdc_gemini_tts_voice_v2";

  const TTS_MODEL_STORAGE = "cdc_gemini_tts_model_v2";

  let _activeAudioEl = null;

  let _activePlayKey = null;

  let _singleTargetGroupKey = null;

  const _checkedServerMonths = new Set();

  let _isLoadingServerAudio = false;



  function esc(str) {

    return String(str || "")

      .replace(/&/g, "&amp;")

      .replace(/</g, "&lt;")

      .replace(/>/g, "&gt;")

      .replace(/"/g, "&quot;")

      .replace(/'/g, "&apos;");

  }



  function formatSec(s) {

    const n = Number(s);

    return Number.isFinite(n) ? n.toFixed(2) : "0.00";

  }



  function stopPreviewPlayback() {

    if (_activeAudioEl) {

      try { _activeAudioEl.pause(); } catch (_) {}

      _activeAudioEl = null;

    }

    _activePlayKey = null;

  }



  const AUDIO_TOMBSTONE_STORAGE = "cdc_audio_deleted_v1";

  // A stored division audio is identified by division + month(s) + programme
  // IDs. The exact ID set is preferred, but removing/adding a programme
  // (e.g. deleting a duplicate) must not orphan the audio: a stored set that
  // is a subset/superset of the current set, or overlaps it by >= 50% of the
  // larger set, still matches. A different month never matches when both
  // months are known; legacy records without a month match on IDs alone.
  function parseAudioPersistKey(key) {
    const s = String(key || "");
    const i = s.indexOf("::");
    if (i < 0) return null;
    return { divKey: s.slice(0, i), ids: s.slice(i + 2).split(",").map((x) => x.trim()).filter(Boolean) };
  }

  function audioSetMatch(candidate, target) {
    if (!candidate || !target || !candidate.divKey || candidate.divKey !== target.divKey) return null;
    const candMonths = candidate.months || [];
    const tgtMonths = target.months || [];
    if (candMonths.length && tgtMonths.length && !candMonths.some((m) => tgtMonths.includes(m))) return null;
    const candIds = [...new Set(candidate.ids || [])];
    const tgtIds = [...new Set(target.ids || [])];
    if (!candIds.length || !tgtIds.length) {
      return candMonths.length && tgtMonths.length
        ? { exact: false, overlap: 0, ratio: 0, candidateSubset: true, candidateSuperset: true, monthOnly: true }
        : null;
    }
    const tgtSet = new Set(tgtIds);
    const overlap = candIds.filter((id) => tgtSet.has(id)).length;
    if (!overlap) return null;
    const candidateSubset = overlap === candIds.length; // stored set ⊆ current set (programme added)
    const candidateSuperset = overlap === tgtIds.length; // current set ⊆ stored set (programme removed)
    const exact = candidateSubset && candidateSuperset;
    const ratio = overlap / Math.max(candIds.length, tgtIds.length);
    if (!exact && !candidateSubset && !candidateSuperset && ratio < 0.5) return null;
    return { exact, overlap, ratio, candidateSubset, candidateSuperset, monthOnly: false };
  }

  function bestAudioMatch(candidates, target) {
    const scored = [];
    for (const c of candidates || []) {
      const match = audioSetMatch(c, target);
      if (match) scored.push({ ...c, match });
    }
    scored.sort((a, b) =>
      Number(b.match.exact) - Number(a.match.exact) ||
      b.match.overlap - a.match.overlap ||
      b.match.ratio - a.match.ratio ||
      Number(!!a.fromServer) - Number(!!b.fromServer) ||
      (b.savedAt || b.generatedAt || 0) - (a.savedAt || a.generatedAt || 0)
    );
    return scored[0] || null;
  }

  // Deleted audio must not resurrect through the fallback above: a tombstone
  // (division + months + IDs at deletion time) blocks any copy saved before
  // the deletion. Audio generated/uploaded after the deletion is newer and
  // is not blocked; explicit regenerate/upload also clears the tombstone.
  function tombstoneBlocksAudio(tombstones, candidate, target) {
    for (const tomb of tombstones || []) {
      if (!tomb || tomb.divKey !== target.divKey) continue;
      const tombMonths = tomb.months || [];
      const tgtMonths = target.months || [];
      if (tombMonths.length && tgtMonths.length && !tombMonths.some((m) => tgtMonths.includes(m))) continue;
      const candTime = candidate.savedAt || candidate.generatedAt || 0;
      if (candTime && tomb.deletedAt && candTime > tomb.deletedAt) continue;
      const tombTarget = { divKey: tomb.divKey, ids: tomb.ids || [], months: tombMonths };
      if (audioSetMatch(candidate, tombTarget) || audioSetMatch(target, tombTarget)) return true;
      if (candTime && tomb.deletedAt && candTime <= tomb.deletedAt) return true;
    }
    return false;
  }

  function createController(ctx) {

    const { state, getActiveGroups, refreshTabUI, loadJSZip, flushScriptEdits, openScriptEditor } = ctx;

    const AudioEngine = window.CDCPptxAudio;




    const _IDB_NAME = "cdc-voiceovers";
    const _IDB_STORE = "audios";
    const _restoredKeys = new Set();
    function _driveSaveMonths() {
      try { return new Set(JSON.parse(localStorage.getItem("cdc_drive_save_months") || "[]")); } catch (_) { return new Set(); }
    }
    function _isDriveSaveOn(ym) { return !!ym && _driveSaveMonths().has(ym); }
    function _setDriveSave(ym, on) {
      const s = _driveSaveMonths();
      if (on) s.add(ym); else s.delete(ym);
      try { localStorage.setItem("cdc_drive_save_months", JSON.stringify(Array.from(s))); } catch (_) {}
    }
    function _monthScriptOverrides(ym, groups) {
      const out = {};
      const ov = state.scriptOverrides || {};
      let map = {};
      try { map = JSON.parse(localStorage.getItem("cdc_script_months") || "{}"); } catch (_) {}
      Object.keys(ov).forEach((k) => { if (map[k] === ym) out[k] = ov[k]; });
      (groups || []).forEach((g) => {
        if (_grpYm(g) !== ym) return;
        if (ov[g.scriptKey] !== undefined) out[g.scriptKey] = ov[g.scriptKey];
        if (ov[g.groupKey] !== undefined) out[g.groupKey] = ov[g.groupKey];
      });
      return out;
    }
    function _grpYm(grp) {
      const d = (grp.items && grp.items[0] && (grp.items[0].date || grp.items[0].activityDate)) || "";
      return String(d).slice(0, 7);
    }
    function _grpDivKey(grp) {
      return (grp.info && grp.info.key) ? grp.info.key : grp.groupKey;
    }
    function _grpIds(grp) {
      return [...new Set((grp.items || []).map((i) => i.id || i.activityId || "").filter(Boolean))].sort();
    }
    function _grpMonths(grp) {
      return [...new Set((grp.items || []).map((i) => String(i.date || i.activityDate || "").slice(0, 7)).filter((m) => /^\d{4}-\d{2}$/.test(m)))].sort();
    }
    function _audioTarget(grp) {
      return { divKey: _grpDivKey(grp), ids: _grpIds(grp), months: _grpMonths(grp) };
    }
    function _persistKey(grp) {
      return `${_grpDivKey(grp)}::${_grpIds(grp).join(",")}`;
    }
    // Content time of an audio, in ms. generatedAt is when the audio itself
    // was made; _savedAt is only a fallback for manual uploads. A re-push /
    // re-restore must NEVER restamp this to Date.now(): that made an old
    // server/Drive copy look brand-new and overwrite the real newest audio
    // on the other PC.
    function _timeMs(v) {
      if (typeof v === "number" && Number.isFinite(v)) return v;
      const t = Date.parse(String(v || ""));
      return Number.isFinite(t) ? t : 0;
    }
    function _audioTime(entry) {
      if (!entry) return 0;
      return _timeMs(entry.generatedAt) || _timeMs(entry._savedAt) || 0;
    }
    function _driveMeta(grp, entry) {
      return {
        generatedAt: _audioTime(entry) || Date.now(),
        slideDurations: entry.slideDurations || null,
        timingsExact: entry.timingsExact === true,
        sentenceStarts: entry.sentenceStarts || null,
        name: entry.name || "voiceover.wav",
        ids: _grpIds(grp), months: _grpMonths(grp),
        source: entry._fromServer ? "server" : (entry._fromDrive ? "drive" : "local")
      };
    }
    function _readTombstones() {
      try {
        const v = JSON.parse(localStorage.getItem(AUDIO_TOMBSTONE_STORAGE) || "[]");
        return Array.isArray(v) ? v : [];
      } catch (_) { return []; }
    }
    function _writeTombstones(list) {
      try { localStorage.setItem(AUDIO_TOMBSTONE_STORAGE, JSON.stringify(list.slice(-200))); } catch (_) {}
    }
    function _addTombstone(grp) {
      const t = _audioTarget(grp);
      const list = _readTombstones().filter((x) => !(x.divKey === t.divKey && JSON.stringify(x.months || []) === JSON.stringify(t.months)));
      list.push({ ...t, deletedAt: Date.now() });
      _writeTombstones(list);
    }
    function _clearTombstone(grp) {
      const t = _audioTarget(grp);
      _writeTombstones(_readTombstones().filter((x) => !(x.divKey === t.divKey &&
        (!(x.months || []).length || !t.months.length || x.months.some((m) => t.months.includes(m))))));
    }
    function _isTombstoned(grp, candidate) {
      return tombstoneBlocksAudio(_readTombstones(), candidate, _audioTarget(grp));
    }
    function _idbOpen() {
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) { reject(new Error("no idb")); return; }
        const req = indexedDB.open(_IDB_NAME, 1);
        req.onupgradeneeded = () => { req.result.createObjectStore(_IDB_STORE, { keyPath: "key" }); };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    async function _idbPut(rec) {
      try { const db = await _idbOpen(); await new Promise((res, rej) => { const tx = db.transaction(_IDB_STORE, "readwrite"); tx.objectStore(_IDB_STORE).put(rec); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); db.close(); } catch (_) {}
    }
    async function _idbDelete(key) {
      try { const db = await _idbOpen(); await new Promise((res, rej) => { const tx = db.transaction(_IDB_STORE, "readwrite"); tx.objectStore(_IDB_STORE).delete(key); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); db.close(); } catch (_) {}
    }
    async function _idbDeleteMatching(grp, keepKey) {
      const target = _audioTarget(grp);
      const pk = _persistKey(grp);
      try {
        const db = await _idbOpen();
        await new Promise((res, rej) => {
          const tx = db.transaction(_IDB_STORE, "readwrite");
          const rq = tx.objectStore(_IDB_STORE).getAll();
          rq.onsuccess = () => {
            (rq.result || []).forEach((rec) => {
              if (!rec || rec.key === keepKey) return;
              const parsed = parseAudioPersistKey(rec.key);
              const cand = {
                divKey: rec.divKey || (parsed && parsed.divKey),
                ids: rec.ids || (parsed && parsed.ids) || [],
                months: rec.months || (rec.ym ? [rec.ym] : [])
              };
              if (rec.key === pk || audioSetMatch(cand, target)) {
                tx.objectStore(_IDB_STORE).delete(rec.key);
              }
            });
          };
          tx.oncomplete = res;
          tx.onerror = () => rej(tx.error);
        });
        db.close();
      } catch (_) {}
    }
    async function _idbClear() {
      try { const db = await _idbOpen(); await new Promise((res, rej) => { const tx = db.transaction(_IDB_STORE, "readwrite"); tx.objectStore(_IDB_STORE).clear(); tx.oncomplete = res; tx.onerror = () => rej(tx.error); }); db.close(); } catch (_) {}
    }
    async function restorePersistedAudios(groups) {
      if (!groups || !groups.length) return 0;
      let recs = [];
      try {
        const db = await _idbOpen();
        recs = await new Promise((res, rej) => { const tx = db.transaction(_IDB_STORE, "readonly"); const rq = tx.objectStore(_IDB_STORE).getAll(); rq.onsuccess = () => res(rq.result || []); rq.onerror = () => rej(rq.error); });
        db.close();
      } catch (_) { return 0; }
      if (!recs.length) return 0;
      const candidates = recs.filter((r) => r && r.key && r.bytes).map((r) => {
        const p = parseAudioPersistKey(r.key);
        return {
          key: r.key, rec: r,
          divKey: r.divKey || (p && p.divKey),
          ids: r.ids || (p && p.ids) || [],
          months: r.months || (r.ym ? [r.ym] : []),
          fromServer: !!(r.fromServer || String(r.matchReason || "").indexOf("Server Audio") === 0),
          savedAt: r.generatedAt || r.savedAt || 0
        };
      });
      const claimed = new Set();
      let loaded = 0;
      for (const grp of groups) {
        const key = _persistKey(grp);
        if (_restoredKeys.has(key) || getDivisionAudio(grp)) continue;
        const best = bestAudioMatch(candidates.filter((c) => !claimed.has(c.key)), _audioTarget(grp));
        if (!best) continue;
        if (_isTombstoned(grp, best)) continue;
        claimed.add(best.key);
        _restoredKeys.add(key);
        try {
          const rec = best.rec;
          const buf = rec.bytes instanceof ArrayBuffer ? rec.bytes : new Uint8Array(rec.bytes).buffer;
          const analyzed = await AudioEngine.decodeAndAnalyzeAudio(buf.slice(0), rec.name || "voiceover.wav", grp.sentences, grp.items.length, "auto");
          analyzed.matchReason = best.match.exact
            ? (rec.matchReason || "Save කළ Audio")
            : `${rec.matchReason || "Save කළ Audio"} • වැඩසටහන් ලැයිස්තුව වෙනස් වුණත් තියාගත් Audio — අවශ්‍ය නම් නැවත සාදන්න`;
          if (rec.timingsExact && Array.isArray(rec.slideDurations) && rec.slideDurations.length === grp.items.length) {
            analyzed.slideDurations = rec.slideDurations;
            analyzed.timingsExact = true;
            analyzed.sentenceStarts = rec.sentenceStarts || null;
          }
          if (rec.generatedAt) analyzed.generatedAt = rec.generatedAt;
          analyzed._savedAt = rec.generatedAt || rec.savedAt || 0;
          analyzed._fromDrive = !!rec.fromDrive;
          analyzed._fromServer = !!(rec.fromServer || String(rec.matchReason || "").indexOf("Server Audio") === 0);
          // setDivisionAudio writes the record under the current set key
          // (migration); untick state and any tombstone are preserved.
          setDivisionAudio(grp, analyzed, { restore: true, preserveExcluded: true, keepTombstone: true });
          if (!best.match.exact && (best.match.candidateSubset || best.match.candidateSuperset) && best.key !== key) {
            _idbDelete(best.key);
          }
          loaded++;
        } catch (_) { _restoredKeys.delete(key); }
      }
      if (loaded) refreshTabUI();
      return loaded;
    }

    function getDivisionAudio(grp) {
      if (!grp) return null;
      const pk = _persistKey(grp);
      if (state.divisionAudios[pk]) return state.divisionAudios[pk];
      const candidates = Object.keys(state.divisionAudios).map((k) => {
        const p = parseAudioPersistKey(k);
        const e = state.divisionAudios[k];
        return {
          key: k, entry: e,
          divKey: (p && p.divKey) || "",
          ids: (e && e._ids) || (p && p.ids) || [],
          months: (e && e._months) || [],
          fromServer: !!(e && e._fromServer),
          savedAt: _audioTime(e)
        };
      });
      const best = bestAudioMatch(candidates, _audioTarget(grp));
      if (!best || !best.entry) return null;
      // Re-key in memory to the current programme set so the audio stays
      // offered when the set changes mid-session. The IndexedDB record is
      // migrated on restore/set and fallback-matches until then.
      delete state.divisionAudios[best.key];
      state.divisionAudios[pk] = best.entry;
      best.entry._ids = _grpIds(grp);
      best.entry._months = _grpMonths(grp);
      if (!best.match.exact && best.entry.matchReason && !best.entry.matchReason.includes("වැඩසටහන් ලැයිස්තුව වෙනස්")) {
        best.entry.matchReason += " • වැඩසටහන් ලැයිස්තුව වෙනස් වුණත් තියාගත් Audio — අවශ්‍ය නම් නැවත සාදන්න";
      }
      return best.entry;
    }

    function setDivisionAudio(grp, entry, opts = {}) {
      const divKey = grp.info && grp.info.key ? grp.info.key : "";
      const pk = _persistKey(grp);
      const target = _audioTarget(grp);
      const wasExcluded = !!(state.excludedAudioKeys &&
        (state.excludedAudioKeys.has(grp.groupKey) || (divKey && state.excludedAudioKeys.has(divKey))));
      // Remove every in-memory copy matching this division+month+set, so a
      // deleted or replaced audio cannot reappear under an old set key.
      Object.keys(state.divisionAudios).forEach((k) => {
        const e = state.divisionAudios[k];
        if (entry && e === entry) return;
        const p = parseAudioPersistKey(k);
        const cand = {
          divKey: (p && p.divKey) || "",
          ids: (e && e._ids) || (p && p.ids) || [],
          months: (e && e._months) || []
        };
        if (k === pk || audioSetMatch(cand, target)) {
          if (e && e.objectUrl && e.objectUrl !== (entry && entry.objectUrl)) {
            try { URL.revokeObjectURL(e.objectUrl); } catch (_) {}
          }
          delete state.divisionAudios[k];
        }
      });
      if (state.excludedAudioKeys && !opts.preserveExcluded) {
        state.excludedAudioKeys.delete(grp.groupKey);
        if (divKey) state.excludedAudioKeys.delete(divKey);
      }
      if (!entry) {
        _addTombstone(grp);
        _idbDeleteMatching(grp, null);
        if (window.CdcDriveWork && CdcDriveWork.isConnected()) CdcDriveWork.removeAudio(_grpYm(grp), divKey).catch(() => {});
        return;
      }
      if (!opts.keepTombstone) _clearTombstone(grp);
      entry._ids = target.ids;
      entry._months = target.months;
      if (!entry._savedAt) entry._savedAt = Date.now();
      state.divisionAudios[pk] = entry;
      if (opts.preserveExcluded && wasExcluded && state.excludedAudioKeys) {
        state.excludedAudioKeys.add(grp.groupKey);
      }
      if (entry.bytes) {
        const b = entry.bytes;
        _idbPut({
          key: pk, divKey: target.divKey, ids: target.ids, months: target.months, ym: _grpYm(grp),
          name: entry.name || "voiceover.wav", matchReason: entry.matchReason || "",
          bytes: b instanceof ArrayBuffer ? b : b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
          savedAt: entry._savedAt, generatedAt: entry.generatedAt || 0,
          slideDurations: entry.slideDurations || null,
          timingsExact: entry.timingsExact === true,
          sentenceStarts: entry.sentenceStarts || null,
          fromDrive: !!entry._fromDrive, fromServer: !!entry._fromServer
        });
        // Explicit generate/upload replaces older matching records; restore
        // paths keep them (migration/pruning is handled by the caller).
        if (!opts.restore) _idbDeleteMatching(grp, pk);
        if (!opts.restore && !entry._fromServer && _isDriveSaveOn(_grpYm(grp)) && window.CdcDriveWork) {
          (async () => {
            if (!CdcDriveWork.isConnected()) await CdcDriveWork.trySilentConnect(true);
            await CdcDriveWork.pushAudio(_grpYm(grp), divKey, b, _driveMeta(grp, entry));
            entry._fromDrive = true;
          })().catch((err) => { alert("Audio එක Drive එකට save වුණේ නැහැ: " + (err && err.message ? err.message : err) + "\nDrive save button එක ආයෙත් ඔබන්න."); });
        }
      }
    }

    function ensureSlideDurationsMatchCount(entry, grp) {

      if (!entry || !grp) return;

      const n = grp.items.length;

      if (Array.isArray(entry.slideDurations) && entry.slideDurations.length === n) return;

      entry.slideDurations = AudioEngine.computeSyncedSlideDurations(

        null,

        0,

        entry.durationSec,

        grp.sentences,

        n

      );

      entry.customEdited = false;

      entry.timingsExact = false;

    }



    function persistTtsSettings(cleanKeys = false) {

      if (cleanKeys && AudioEngine) {

        const parsed = AudioEngine.parseApiKeys(state.ttsApiKeys);

        state.ttsApiKeys = parsed.join("\n");

        const ta = document.getElementById("cdcTtsKeysInput");

        if (ta) ta.value = state.ttsApiKeys;

      }

      try {

        if (state.ttsApiKeys && state.ttsApiKeys.trim()) {

          localStorage.setItem(TTS_KEYS_STORAGE, state.ttsApiKeys);

        } else {

          localStorage.removeItem(TTS_KEYS_STORAGE);

        }

        if (state.ttsVoice) localStorage.setItem(TTS_VOICE_STORAGE, state.ttsVoice);

        if (state.ttsModel) localStorage.setItem(TTS_MODEL_STORAGE, state.ttsModel);

      } catch (_) {}

    }



    function updateKeyCountBadge(justSaved = false) {

      const el = document.getElementById("cdcTtsKeyCount");

      if (!el || !AudioEngine) return;

      const keys = AudioEngine.parseApiKeys(state.ttsApiKeys);

      const hasProxy = Boolean(AudioEngine && AudioEngine.DEFAULT_TTS_PROXY_URL);
      if (keys.length > 0) {
        el.textContent = justSaved
          ? `(✓ පෞද්ගලික Keys ${keys.length} ක් සුරැකුණා!)`
          : `(✓ පෞද්ගලික Keys ${keys.length} ක් සක්‍රීයයි — Cloud Proxy ද සූදානම්)`;
        el.style.color = "#0d7a38";
      } else if (hasProxy) {
        el.textContent = "(✓ ස්ථිර Cloud AI Proxy සක්‍රීයයි — API Key නොදා වැඩ කරයි)";
        el.style.color = "#0d7a38";
      } else {
        el.textContent = "(API Key ඇතුළත් කර නැත)";
        el.style.color = "#92400e";
      }

    }



    let _ttsProgressTimer = null;
    // status: "running" (default) | "done" | "error" | "stopped"
    function setTtsProgress(show, pct, text, status) {
      const wrap = document.getElementById("cdcTtsProgressWrap");
      if (!wrap) return;
      clearTimeout(_ttsProgressTimer);
      wrap.style.display = show ? "" : "none";
      const txt = document.getElementById("cdcTtsStatusText");
      const pctEl = document.getElementById("cdcTtsPctText");
      const fill = document.getElementById("cdcTtsBarFill");
      if (txt && text !== undefined) txt.textContent = text;
      if (fill && pct !== undefined) fill.style.width = `${Math.min(100, Math.max(0, pct))}%`;
      const done = status === "done", bad = status === "error";
      wrap.style.borderColor = done ? "rgba(29,185,84,0.7)" : bad ? "rgba(239,68,68,0.7)" : "rgba(56,189,248,0.4)";
      wrap.style.background = done ? "#e8f8ee" : bad ? "#fdecec" : "";
      if (fill) fill.style.background = done ? "#1db954" : bad ? "#e53935" : "";
      if (pctEl) {
        pctEl.textContent = done ? "ඉවරයි ✓ Done" : bad ? "දෝෂය ✗" : status === "stopped" ? "නැවතුණා" : (pct !== undefined ? `${Math.round(pct)}%` : pctEl.textContent);
        pctEl.style.color = done ? "#0d7a38" : bad ? "#b91c1c" : "#0369a1";
        pctEl.style.whiteSpace = "nowrap";
      }
      let close = wrap.querySelector(".cdc-tts-progress-close");
      if (!close) {
        close = document.createElement("button");
        close.type = "button"; close.className = "cdc-tts-progress-close"; close.textContent = "වසන්න ✕";
        close.style.cssText = "margin-top:0.45rem;background:#fff;color:#12233f;border:1px solid #cbd5e1;border-radius:8px;padding:0.25rem 0.7rem;font-size:0.76rem;font-weight:700;cursor:pointer;";
        close.addEventListener("click", () => { clearTimeout(_ttsProgressTimer); wrap.style.display = "none"; });
        wrap.appendChild(close);
      }
      close.style.display = (done || bad || status === "stopped") ? "" : "none";
      // Done does not sit at a full bar forever: clear it shortly after.
      if (done) _ttsProgressTimer = setTimeout(() => { wrap.style.display = "none"; if (fill) fill.style.width = "0%"; }, 10000);
    }



    function updateBatchButtons(groups) {

      const genBtn = document.getElementById("cdcTtsGenAllBtn");

      const regenBtn = document.getElementById("cdcTtsRegenAllBtn");

      const total = groups.length;

      const ready = groups.filter((g) => Boolean(getDivisionAudio(g))).length;

      const missing = total - ready;



      if (genBtn) {

        genBtn.disabled = state.isTtsGenerating || total === 0 || missing === 0;

        if (total === 0) {

          genBtn.innerHTML = `<i class="bi bi-mic-fill"></i> සියලුම වසම් සඳහා එකවර සාදන්න`;

        } else if (ready === 0) {

          genBtn.innerHTML = `<i class="bi bi-mic-fill"></i> සියලුම වසම් (${total}) සඳහා එකවර සාදන්න`;

        } else if (missing > 0) {

          genBtn.innerHTML = `<i class="bi bi-mic-fill"></i> ඉතිරි වසම් (${missing}/${total}) සඳහා එකවර සාදන්න`;

        } else {

          genBtn.innerHTML = `<i class="bi bi-check-circle-fill"></i> වසම් ${total} ම සූදානම් ✓`;

        }

      }

      if (regenBtn) {

        regenBtn.style.display = ready > 0 && total > 0 ? "" : "none";

        regenBtn.disabled = state.isTtsGenerating;

        regenBtn.innerHTML = `<i class="bi bi-arrow-repeat"></i> සියලුම වසම් (${total}) මුල සිට නැවත සාදන්න`;

      }

    }



    function renderUnmatched(groups) {

      const box = document.getElementById("cdcUnmatchedWrap");

      if (!box) return;

      if (!state.unmatchedAudios.length) {

        box.style.display = "none";

        box.innerHTML = "";

        return;

      }

      const divOpts = groups

        .map((g) => `<option value="${esc(g.groupKey)}">${g.num}. ${esc(g.gn)}</option>`)

        .join("");



      box.style.display = "";

      box.innerHTML = `

        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.55rem;">

          <div style="font-size:0.8rem;font-weight:700;color:#92400e;">

            <i class="bi bi-exclamation-triangle-fill"></i>

            ස්වයංක්‍රීයව වසම හඳුනාගත නොහැකි වූ ගොනු ${state.unmatchedAudios.length} ක් — පහතින් වසම තෝරන්න හෝ පිළිවෙළ අනුව ගළපන්න:

          </div>

          <div style="display:flex;gap:0.4rem;">

            <button type="button" class="cdc-mini-btn" id="cdcAssignOrderBtn" style="color:#0d7a38;border-color:rgba(52,211,153,0.4);">

              <i class="bi bi-sort-numeric-down"></i> පිළිවෙළ අනුව සියල්ල ගළපන්න

            </button>

            <button type="button" class="cdc-mini-btn del" id="cdcClearUnmatchedBtn">ඉවත් කරන්න</button>

          </div>

        </div>

        <div style="display:flex;flex-direction:column;gap:0.4rem;">

          ${state.unmatchedAudios

            .map(

              (u) => `

            <div style="display:flex;flex-wrap:wrap;align-items:center;gap:0.5rem;font-size:0.78rem;">

              <span style="color:#12233f;font-family:monospace;flex:1;min-width:160px;">${esc(u.fileName)}</span>

              <select class="cdc-select cdc-unmatched-sel" data-uid="${esc(u.id)}" style="width:240px;padding:0.32rem 0.5rem;font-size:0.78rem;">

                <option value="">-- වසම තෝරන්න --</option>

                ${divOpts}

              </select>

            </div>

          `

            )

            .join("")}

        </div>

      `;



      box.querySelectorAll(".cdc-unmatched-sel").forEach((sel) => {

        sel.addEventListener("change", async () => {

          const gk = sel.value;

          const uid = sel.getAttribute("data-uid");

          if (!gk) return;

          const idx = state.unmatchedAudios.findIndex((x) => x.id === uid);

          const grp = groups.find((g) => g.groupKey === gk);

          if (idx === -1 || !grp) return;

          const item = state.unmatchedAudios[idx];

          try {

            const analyzed = await AudioEngine.decodeAndAnalyzeAudio(

              item.arrayBuffer,

              item.fileName,

              grp.sentences,

              grp.items.length,

              "upload"

            );

            analyzed.matchReason = "අතින් තෝරා ගැළපූ";

            setDivisionAudio(grp, analyzed);

            state.unmatchedAudios.splice(idx, 1);

            refreshTabUI();

          } catch (err) {

            alert(`Audio කියවීම අසාර්ථකයි (${item.fileName}): ${err.message}`);

          }

        });

      });



      const orderBtn = box.querySelector("#cdcAssignOrderBtn");

      if (orderBtn) {

        orderBtn.addEventListener("click", async () => {

          const missing = groups.filter((g) => !getDivisionAudio(g));

          const sortedFiles = [...state.unmatchedAudios].sort((a, b) =>

            a.fileName.localeCompare(b.fileName, undefined, { numeric: true, sensitivity: "base" })

          );

          const remaining = [];

          for (let i = 0; i < sortedFiles.length; i++) {

            const f = sortedFiles[i];

            const target = missing[i];

            if (!target) {

              remaining.push(f);

              continue;

            }

            try {

              const analyzed = await AudioEngine.decodeAndAnalyzeAudio(

                f.arrayBuffer,

                f.fileName,

                target.sentences,

                target.items.length,

                "upload"

              );

              analyzed.matchReason = "පිළිවෙළ අනුව";

              setDivisionAudio(target, analyzed);

            } catch (_) {

              remaining.push(f);

            }

          }

          state.unmatchedAudios = remaining;

          refreshTabUI();

        });

      }



      const clrBtn = box.querySelector("#cdcClearUnmatchedBtn");

      if (clrBtn) {

        clrBtn.addEventListener("click", () => {

          state.unmatchedAudios = [];

          refreshTabUI();

        });

      }

    }



    async function handleBulkFiles(fileList) {

      const files = Array.from(fileList || []).filter((f) => {

        const n = (f.name || "").toLowerCase();

        return /\.(wav|mp3|m4a|ogg|webm|aac|flac)$/.test(n) || (f.type && f.type.startsWith("audio/"));

      });

      if (!files.length) {

        alert("තෝරාගත් ෆෝල්ඩරයේ / ගොනු අතර Audio ගොනු (.wav, .mp3, .m4a) හමු නොවීය.");

        return;

      }



      const groups = getActiveGroups();

      if (!groups.length) {

        alert("පළමුව වැඩසටහන් ඇති කාල සීමාවක් තෝරන්න.");

        return;

      }



      files.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: "base" }));



      const usedKeys = new Set();

      let matchedCount = 0;

      let failedDecode = [];



      for (const file of files) {

        const buf = await file.arrayBuffer();

        const match = AudioEngine.matchAudioFileToGroup(file.name, groups, usedKeys);

        if (match && match.group) {

          usedKeys.add(match.group.groupKey);

          try {

            const analyzed = await AudioEngine.decodeAndAnalyzeAudio(

              buf,

              file.name,

              match.group.sentences,

              match.group.items.length,

              "upload"

            );

            analyzed.matchReason = match.reason;

            setDivisionAudio(match.group, analyzed);

            matchedCount++;

          } catch (err) {

            failedDecode.push(`${file.name}: ${err.message}`);

          }

        } else {

          state.unmatchedAudios.push({

            id: `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,

            fileName: file.name,

            arrayBuffer: buf,

            size: file.size

          });

        }

      }



      refreshTabUI();

      if (failedDecode.length) {

        alert(`සමහර Audio ගොනු decode කිරීමට නොහැකි විය:\n${failedDecode.slice(0, 5).join("\n")}`);

      } else if (matchedCount > 0 && state.unmatchedAudios.length === 0) {

        const sumEl = document.getElementById("cdcAudioSummaryText");

        if (sumEl) {

          sumEl.innerHTML = `<span style="color:#0d7a38;">✓ Audio ගොනු ${matchedCount} ක් වසම් වලට ස්වයංක්‍රීයව ගළපා Exact Slide කාලයන් sync කළා!</span>`;

        }

      }

    }



    async function generateOneDivisionTts(grp, keyState) {

      // Root cause of "audio used the old script": the per-row button
      // closed over the groups array rendered BEFORE the script modal
      // was edited, and closing the modal never re-rendered the table,
      // so grp.voiceover was stale even though the edit had auto-saved.
      // Flush pending edits, then rebuild this group fresh (exact
      // programme-set scriptKey) so TTS always reads the edited text.
      if (flushScriptEdits) flushScriptEdits();
      const _fresh = getActiveGroups().find((g) => (grp.scriptKey && g.scriptKey === grp.scriptKey) || g.groupKey === grp.groupKey);
      if (_fresh) grp = _fresh;

      // Sentence-exact generation: each programme sentence (connector
      // word first) is synthesised separately in the same voice and the
      // clips are joined with a short pause BEFORE each connector, so
      // programme boundaries are known exactly, never estimated. Falls
      // back to one-shot generation when the edited script's sentence
      // count no longer lines up with the programmes.
      const exactSentences = AudioEngine.deriveSentenceTexts
        ? AudioEngine.deriveSentenceTexts(grp.voiceover, grp.sentences, grp.items.length)
        : null;
      let exactResult = null;
      const wavBytes = exactSentences
        ? (exactResult = await AudioEngine.generateSentenceExactTtsWav({

        sentences: exactSentences,

        apiKeysText: state.ttsApiKeys,

        model: state.ttsModel,

        voiceName: state.ttsVoice,

        stylePrompt: state.ttsStylePrompt || AudioEngine.DEFAULT_TTS_STYLE_PROMPT,

        keyState,

        isCancelled: () => state.ttsCancelRequested,

        onStatus: (msg) => setTtsProgress(true, undefined, `${grp.num}. ${grp.gn} — ${msg}`)

      })).bytes
        : await AudioEngine.generateGeminiTtsWav({

        text: grp.voiceover,

        apiKeysText: state.ttsApiKeys,

        model: state.ttsModel,

        voiceName: state.ttsVoice,

        stylePrompt: state.ttsStylePrompt || AudioEngine.DEFAULT_TTS_STYLE_PROMPT,

        keyState,

        isCancelled: () => state.ttsCancelRequested,

        onStatus: (msg) => setTtsProgress(true, undefined, `${grp.num}. ${grp.gn} — ${msg}`)

      });

      const fname = grp.suggestedFile || `${String(grp.num).padStart(2, "0")}_${grp.info.key}.wav`;

      const analyzed = await AudioEngine.decodeAndAnalyzeAudio(

        wavBytes.buffer.slice(wavBytes.byteOffset, wavBytes.byteOffset + wavBytes.byteLength),

        fname,

        grp.sentences,

        grp.items.length,

        "auto"

      );

      const usingPersonal = AudioEngine.parseApiKeys(state.ttsApiKeys).length > 0;
      analyzed.matchReason = usingPersonal
        ? `Gemini TTS (${state.ttsVoice})`
        : `Cloud AI Proxy (${state.ttsVoice} • Key අවශ්‍ය නැත)`;

      if (!exactResult && grp.items.length > 1) {
        // Edited script merged programmes into fewer sentences (or split
        // into more): exact per-programme boundaries cannot be known.
        // Fall back to the old estimate path, but say so plainly instead
        // of silently shipping wrong timings.
        analyzed.matchReason += " • ⚠ වාක්‍ය ගාණ වැඩසටහන් ගාණට ගැලපෙන්නේ නැහැ, exact timing නැහැ (එක වැඩසටහනකට එක වාක්‍යයක් වෙන විදිහට script එක හදන්න)";
        setTtsProgress(true, undefined, `${grp.num}. ${grp.gn} — ⚠ වාක්‍ය ගාණ වැඩසටහන් ගාණට ගැලපෙන්නේ නැති නිසා exact timing නැතුව හැදුවා`);
      }
      if (exactResult && exactResult.timingsExact) {
        analyzed.slideDurations = exactResult.slideDurations;
        analyzed.sentenceStarts = exactResult.sentenceStarts;
        analyzed.timingsExact = true;
      }

      analyzed.generatedAt = Date.now();

      setDivisionAudio(grp, analyzed);

      return analyzed;

    }



    async function runBatchTts(forceAll = false) {

      if (state.isTtsGenerating) return;

      persistTtsSettings(false);

      const keys = AudioEngine.parseApiKeys(state.ttsApiKeys);
      const hasProxy = Boolean(AudioEngine && AudioEngine.DEFAULT_TTS_PROXY_URL);
      if (!keys.length && !hasProxy) {
        alert("Browser එකෙන් කෙළින්ම Audio සෑදීමට Gemini API Key එක ඉහත කොටුවේ එක් වරක් paste කර සුරකින්න.");
        return;
      }

      const groups = getActiveGroups();

      if (!groups.length) {

        alert("පළමුව වැඩසටහන් ඇති කාල සීමාවක් තෝරන්න.");

        return;

      }

      const targets = forceAll ? groups : groups.filter((g) => !getDivisionAudio(g));

      if (!targets.length) {

        alert("තෝරාගත් සියලුම වසම් සඳහා දැනටමත් Audio සූදානම්! නැවත සෑදීමට 'මුල සිට නැවත සාදන්න' හෝ අදාළ වසමේ '🎙️' බොත්තම click කරන්න.");

        return;

      }

      if (forceAll && groups.some((g) => getDivisionAudio(g))) {

        const ok = confirm(`සියලුම වසම් ${groups.length} සඳහාම Voiceover Audio මුල සිට නැවත සාදන්නද?`);

        if (!ok) return;

      }



      state.isTtsGenerating = true;

      state.ttsCancelRequested = false;

      const genBtn = document.getElementById("cdcTtsGenAllBtn");

      const regenBtn = document.getElementById("cdcTtsRegenAllBtn");

      const stopBtn = document.getElementById("cdcTtsStopBtn");

      if (genBtn) genBtn.disabled = true;

      if (regenBtn) regenBtn.disabled = true;

      if (stopBtn) stopBtn.style.display = "";



      const keyState = { idx: 0, cooldownUntil: {} };

      const politeDelayMs = (keys.length >= 3 || (!keys.length && hasProxy)) ? 1400 : keys.length === 2 ? 2400 : 4200;

      let done = 0;

      let errMsg = null;



      try {

        for (let i = 0; i < targets.length; i++) {

          if (state.ttsCancelRequested) break;

          const grp = targets[i];

          setTtsProgress(

            true,

            (i / targets.length) * 100,

            `වසම ${i + 1}/${targets.length} සකසමින් — ${grp.gn} (Gemini ${state.ttsVoice})...`

          );

          await generateOneDivisionTts(grp, keyState);

          done++;

          refreshTabUI();

          setTtsProgress(

            true,

            (done / targets.length) * 100,

            `වසම ${done}/${targets.length} අවසන් — ${grp.gn} ✓`

          );

          if (i < targets.length - 1 && !state.ttsCancelRequested) {

            await new Promise((r) => setTimeout(r, politeDelayMs));

          }

        }

      } catch (err) {

        if (!err || err.message !== "__CANCELLED__") {

          errMsg = err ? err.message : String(err);

        }

      } finally {

        state.isTtsGenerating = false;

        if (stopBtn) stopBtn.style.display = "none";

        refreshTabUI();

        if (errMsg) {

          setTtsProgress(

            true,

            (done / targets.length) * 100,

            `නතර විය (${done}/${targets.length} සාර්ථකයි): ${errMsg} — දැනට සැකසූ Audio සුරැකී ඇත.`, "error"
          );

        } else if (state.ttsCancelRequested) {

          setTtsProgress(true, (done / targets.length) * 100, `පරිශීලක විසින් නවත්වන ලදී (${done}/${targets.length} සුරැකී ඇත).`, "stopped");

        } else {

          setTtsProgress(true, 100, `සාර්ථකයි! වසම් ${done} සඳහාම Voiceover Audio හා Exact Slide කාලයන් sync විය. දැන් පහළ PPTX බොත්තම click කරන්න.`, "done");

        }

      }

    }



    function getActiveMonthsFromGroups(groups) {

      const ms = new Set();

      if (state.mode === "month" && state.selectedMonths && state.selectedMonths.size) {

        state.selectedMonths.forEach((m) => ms.add(m));

      }

      (groups || []).forEach((g) => {

        (g.items || []).forEach((it) => {

          const d = String((it && it.date) || "");

          if (d.length >= 7) ms.add(d.slice(0, 7));

        });

      });

      return Array.from(ms).sort();

    }



    async function loadServerPublishedAudios(groups, opts = {}) {

      const silent = Boolean(opts.silent);

      const force = Boolean(opts.force);

      if (_isLoadingServerAudio || !groups || !groups.length) return 0;

      const months = getActiveMonthsFromGroups(groups);

      if (!months.length) return 0;



      const targetMonths = force ? months : months.filter((m) => !_checkedServerMonths.has(m));

      if (!targetMonths.length) return 0;



      _isLoadingServerAudio = true;

      const btn = document.getElementById("cdcAudioLoadServerBtn");

      const oldBtnHtml = btn ? btn.innerHTML : "";

      if (btn && !silent) {

        btn.disabled = true;

        btn.innerHTML = `<i class="bi bi-arrow-repeat"></i> සූදානම් Audio පරීක්ෂා කරමින්...`;

      }



      let loadedCount = 0;

      try {

        for (const ym of targetMonths) {

          _checkedServerMonths.add(ym);

          const mUrl = `assets/voiceovers/${encodeURIComponent(ym)}/manifest.json?t=${Date.now()}`;

          let manifest = null;

          try {

            const resp = await fetch(mUrl, { cache: "no-store" });

            if (!resp.ok) continue;

            manifest = await resp.json();

          } catch (_) {

            continue;

          }

          const divs = (manifest && Array.isArray(manifest.divisions)) ? manifest.divisions : [];

          if (!divs.length) continue;



          const bySlug = new Map();

          divs.forEach((d) => { if (d && d.slug && d.file) bySlug.set(String(d.slug).toLowerCase(), d); });



          for (const grp of groups) {

            const existingAudio = getDivisionAudio(grp);
            // Server audios only fill gaps. They never replace a local/Drive
            // audio; even on explicit force they replace only a copy that is
            // itself from the server or strictly older than the server item.
            if (existingAudio && !force) continue;

            const slug = grp.info && grp.info.key ? String(grp.info.key).toLowerCase() : "";

            const item = bySlug.get(slug);

            if (!item) continue;

            const grpMonths = new Set((grp.items || []).map((i) => String(i.date || i.activityDate || "").slice(0, 7)).filter(Boolean));
            if (grpMonths.size !== 1 || !grpMonths.has(ym)) continue;
            const serverTime = _timeMs(item.generatedAt) || _timeMs(manifest.generatedAt) || 0;
            if (existingAudio && !existingAudio._fromServer && _audioTime(existingAudio) >= serverTime) continue;
            if (!force && _isTombstoned(grp, { divKey: grp.info && grp.info.key, ids: _grpIds(grp), months: [ym], savedAt: serverTime })) continue;

            try {

              const aUrl = `assets/voiceovers/${encodeURIComponent(ym)}/${encodeURIComponent(item.file)}?t=${Date.now()}`;

              const aResp = await fetch(aUrl);

              if (!aResp.ok) continue;

              const buf = await aResp.arrayBuffer();

              const analyzed = await AudioEngine.decodeAndAnalyzeAudio(

                buf,

                item.file,

                grp.sentences,

                grp.items.length,

                "auto"

              );

              analyzed.matchReason = `Server Audio (${item.voice || "Leda"} • Key අවශ්‍ය නැත)`;
              // Stamp the manifest's real generation time (not now), so this
              // copy can never look newer than a later local/Drive audio.
              analyzed.generatedAt = serverTime;
              analyzed._savedAt = serverTime || 1;
              analyzed._fromServer = true;
              // A local/Drive audio may have arrived while fetching.
              const arrived = getDivisionAudio(grp);
              if (arrived && arrived !== existingAudio && !arrived._fromServer) continue;
              if (arrived && _audioTime(arrived) > serverTime) continue;

              setDivisionAudio(grp, analyzed, { restore: true, preserveExcluded: true, keepTombstone: !force });

              loadedCount++;

            } catch (_) {}

          }

        }

        if (loadedCount > 0) {

          refreshTabUI();

          const sumEl = document.getElementById("cdcAudioSummaryText");

          if (sumEl) {

            sumEl.innerHTML = `<span style="color:#0d7a38;">✓ Server මගින් සැකසූ Voiceover Audio ${loadedCount} ක් ස්වයංක්‍රීයව load විය (API Key අවශ්‍ය නැත)!</span>`;

          }

        } else if (!silent) {

          alert(

            `තෝරාගත් මාසය (${months.join(", ")}) සඳහා තවම Server Voiceovers ප්‍රකාශයට පත් කර නැත.\n\n` +

            `GitHub Actions → "Generate Division Voiceovers" run කළ පසු, මෙම බොත්තමෙන් (හෝ පිටුව refresh කළ විට) API Key නොමැතිව සියලුම Audio ස්වයංක්‍රීයව load වේ.`

          );

        }

      } finally {

        _isLoadingServerAudio = false;

        if (btn && !silent) {

          btn.disabled = false;

          btn.innerHTML = oldBtnHtml;

        }

      }

      return loadedCount;

    }



    async function restoreFromDrive(groups, onProgress) {
      if (!window.CdcDriveWork || !CdcDriveWork.isConnected() || !groups || !groups.length) return 0;
      let loaded = 0;
      const driveState = new Map(); // grp -> { exists, time, duplicates }
      try {
        const yms = Array.from(new Set(groups.map((g) => _grpYm(g)).filter(Boolean)));
        for (const ym of yms) {
          const driveScripts = await CdcDriveWork.pullScriptsMonth(ym);
          if (driveScripts && typeof driveScripts === "object") {
            state.scriptOverrides = Object.assign({}, state.scriptOverrides || {}, driveScripts);
            try { localStorage.setItem("cdc_script_overrides_v1", JSON.stringify(state.scriptOverrides)); } catch (_) {}
          }
        }
      } catch (_) {}
      let checkedCount = 0;
      for (const grp of groups) {
        checkedCount++;
        if (onProgress) onProgress({ phase: "check", done: checkedCount, total: groups.length });
        const grpMonths = new Set((grp.items || []).map((i) => String(i.date || i.activityDate || "").slice(0, 7)).filter(Boolean));
        if (grpMonths.size !== 1 || !grpMonths.has(_grpYm(grp))) continue;
        try {
          // Always check Drive, even when a local audio exists: the old code
          // skipped this whenever IndexedDB had ANY copy, so the other PC
          // kept its old audio forever and a later Save pushed that old copy
          // back over the newest one in Drive.
          const peek = CdcDriveWork.peekAudio
            ? await CdcDriveWork.peekAudio(_grpYm(grp), grp.info && grp.info.key)
            : await CdcDriveWork.pullAudio(_grpYm(grp), grp.info && grp.info.key);
          if (!peek) { driveState.set(grp, { exists: false, time: 0, duplicates: 0 }); continue; }
          const driveTime = _timeMs(peek.generatedAt) || _timeMs(peek.meta && peek.meta.generatedAt) || _timeMs(peek.modifiedTime) || 0;
          driveState.set(grp, { exists: true, time: driveTime, duplicates: peek.duplicateCount || 0 });
          const local = getDivisionAudio(grp);
          const localTime = _audioTime(local);
          // Older/equal Drive audio never replaces a newer local one. A
          // server copy is the exception: Drive (the user's own saved work)
          // wins over the published server copy at equal/unknown times.
          if (local && !local._fromServer && localTime >= driveTime) {
            if (peek.duplicateCount && CdcDriveWork.cleanupDuplicates) {
              await CdcDriveWork.cleanupDuplicates(_grpYm(grp), grp.info && grp.info.key).catch(() => {});
            }
            continue;
          }
          if (local && local._fromServer && driveTime && localTime > driveTime) continue;
          const got = peek.bytes ? peek : await CdcDriveWork.pullAudio(_grpYm(grp), grp.info && grp.info.key);
          if (!got || !got.bytes) continue;
          if (_isTombstoned(grp, { divKey: grp.info && grp.info.key, ids: _grpIds(grp), months: [_grpYm(grp)], savedAt: driveTime })) continue;
          // Programme-set guard: a Drive audio saved for a completely
          // different programme set of this division is a different audio,
          // not this month's. Subset/superset (programme added/removed)
          // still loads, as with IndexedDB restore. Legacy meta has no ids.
          const metaIds = got.meta && Array.isArray(got.meta.ids) ? got.meta.ids : null;
          let setNote = "";
          if (metaIds && metaIds.length) {
            const match = audioSetMatch(
              { divKey: _grpDivKey(grp), ids: metaIds, months: (got.meta && got.meta.months) || [_grpYm(grp)] },
              _audioTarget(grp));
            if (!match) continue;
            if (!match.exact) setNote = " • වැඩසටහන් ලැයිස්තුව වෙනස් වුණත් තියාගත් Audio — අවශ්‍ය නම් නැවත සාදන්න";
          }
          const analyzed = await AudioEngine.decodeAndAnalyzeAudio(got.bytes.slice(0), (got.meta && got.meta.name) || "voiceover.wav", grp.sentences, grp.items.length, "auto");
          analyzed.matchReason = "Drive එකෙන් Load කළ Audio" + setNote;
          analyzed.generatedAt = driveTime;
          analyzed._savedAt = driveTime || 1;
          if (got.meta && Array.isArray(got.meta.slideDurations) && got.meta.slideDurations.length === grp.items.length) {
            analyzed.slideDurations = got.meta.slideDurations;
            if (got.meta.timingsExact) {
              analyzed.timingsExact = true;
              analyzed.sentenceStarts = got.meta.sentenceStarts || null;
            }
          }
          analyzed._fromDrive = true;
          analyzed._fromServer = !!(got.meta && got.meta.source === "server");
          // A newer local audio may have arrived while downloading/decoding.
          const arrived = getDivisionAudio(grp);
          if (arrived && arrived !== local && !arrived._fromServer && _audioTime(arrived) >= driveTime) continue;
          setDivisionAudio(grp, analyzed, { restore: true, preserveExcluded: true, keepTombstone: true });
          loaded++;
          // Newest Drive copy is now loaded+decoded: older exact-name
          // duplicates can be removed safely (reported via chip until then).
          if (got.duplicateCount && CdcDriveWork.cleanupDuplicates) {
            await CdcDriveWork.cleanupDuplicates(_grpYm(grp), grp.info && grp.info.key).catch(() => {});
          }
        } catch (_) {}
      }
      // Push only audios that Drive does not already have at the same/newer
      // content time. Pushing EVERYTHING (incl. just-restored Drive copies
      // and old server copies, restamped to now) is what overwrote the
      // newest Drive audio with an older one from the other PC. Server
      // audios fill gaps locally and are not uploaded to Drive.
      let pushed = 0; let upToDate = 0; let duplicatesIgnored = 0; const pushErrors = [];
      const pushTotal = groups.filter((g) => { const a = getDivisionAudio(g); return a && a.bytes && _isDriveSaveOn(_grpYm(g)); }).length;
      let pushDone = 0;
      for (const grp of groups) {
        const a = getDivisionAudio(grp);
        if (!a || !a.bytes || !_isDriveSaveOn(_grpYm(grp))) continue;
        pushDone++;
        if (onProgress) onProgress({ phase: "push", done: pushDone, total: pushTotal, pushed });
        const ds = driveState.get(grp);
        if (ds) duplicatesIgnored += ds.duplicates || 0;
        if (a._fromServer) { upToDate++; continue; }
        if (ds && ds.exists && ds.time >= _audioTime(a)) { upToDate++; continue; }
        try {
          await CdcDriveWork.pushAudio(_grpYm(grp), grp.info && grp.info.key, a.bytes, _driveMeta(grp, a));
          a._fromDrive = true; pushed++;
        } catch (e) { pushErrors.push((grp.info && grp.info.key) + ": " + (e && e.message ? e.message : e)); }
      }
      restoreFromDrive._lastPush = { pushed, upToDate, duplicatesIgnored, errors: pushErrors };
      renderDriveConnectState();
      if (loaded) refreshTabUI();
      return loaded;
    }

    function maybeAutoLoadServerAudios(groups) {

      restorePersistedAudios(groups).then(() => restoreFromDrive(groups)).then(() => loadServerPublishedAudios(groups, { silent: true, force: false }));

    }



    async function downloadAllAudiosZip() {

      const groups = getActiveGroups();

      const ready = groups.map((g) => ({ grp: g, audio: getDivisionAudio(g) })).filter((x) => x.audio && x.audio.bytes);

      if (!ready.length) return;

      const JSZip = await loadJSZip();

      const zip = new JSZip();

      ready.forEach(({ grp, audio }) => {

        const base = (grp.suggestedFile || `${String(grp.num).padStart(2, "0")}_${grp.info.key}`).replace(/\.[^.]+$/, "");

        zip.file(`${base}.${audio.ext || "wav"}`, audio.bytes);

      });

      const blob = await zip.generateAsync({ type: "blob" });

      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");

      a.href = url;

      a.download = "CDC_Division_Voiceovers.zip";

      document.body.appendChild(a);

      a.click();

      setTimeout(() => {

        document.body.removeChild(a);

        URL.revokeObjectURL(url);

      }, 2000);

    }



    let _driveSaveBusy = false;
    let _driveSaveStatus = null; // { kind: "progress"|"success"|"error", text }
    function setDriveSaveStatus(kind, text) {
      _driveSaveStatus = text ? { kind, text } : null;
      const el = document.getElementById("cdcDriveSaveStatus");
      if (!el) return;
      if (!text) { el.style.display = "none"; el.textContent = ""; return; }
      const styles = {
        progress: ["#e0f2fe", "#075985", "1px solid #38bdf8"],
        success: ["#dcfce7", "#166534", "1px solid #22c55e"],
        error: ["#fee2e2", "#991b1b", "1px solid #ef4444"]
      };
      const s = styles[kind] || styles.progress;
      el.style.display = "block";
      el.style.background = s[0];
      el.style.color = s[1];
      el.style.border = s[2];
      el.textContent = text;
    }
    function _driveClock() {
      const d = new Date();
      return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
    }

    function renderDriveConnectState() {
      const btn = document.getElementById("cdcDriveConnectBtn");
      if (!btn) return;
      if (window.CdcDriveWork && CdcDriveWork.isConnected()) {
        btn.innerHTML = `<i class="bi bi-check-circle-fill"></i> Drive Connect වෙලා ✓`;
        btn.style.color = "#0d7a38";
        btn.style.borderColor = "rgba(52,211,153,0.7)";
        btn.style.background = "rgba(16,185,129,0.18)";
      } else {
        btn.innerHTML = `<i class="bi bi-google"></i> Drive එකට Connect කරන්න`;
        btn.style.color = "";
        btn.style.borderColor = "";
        btn.style.background = "";
      }
    }

    function renderDriveSaveState() {
      const btn = document.getElementById("cdcDriveSaveBtn");
      if (!btn || _driveSaveBusy) return;
      let yms = [];
      try { yms = Array.from(new Set(getActiveGroups().map((g) => _grpYm(g)).filter(Boolean))); } catch (_) {}
      const on = yms.length > 0 && yms.every((ym) => _isDriveSaveOn(ym)) && window.CdcDriveWork && CdcDriveWork.isConnected();
      if (on) {
        btn.innerHTML = `<i class="bi bi-check-circle-fill"></i> Drive එකේ Save වෙනවා ✓`;
        btn.style.color = "#ffffff";
        btn.style.borderColor = "#22c55e";
        btn.style.background = "#16a34a";
        btn.style.fontWeight = "800";
        btn.style.boxShadow = "0 0 0 2px rgba(34,197,94,0.5), 0 4px 14px rgba(22,163,74,0.5)";
      } else {
        btn.innerHTML = `<i class="bi bi-cloud-arrow-up"></i> Drive එකේ Save කරන්න`;
        btn.style.color = "";
        btn.style.borderColor = "";
        btn.style.background = "";
        btn.style.fontWeight = "";
        btn.style.boxShadow = "";
      }
    }

    async function renderDriveInProgress() {
      const box = document.getElementById("cdcDriveInProgress");
      if (!box) return;
      if (!window.CdcDriveWork || !CdcDriveWork.isConnected()) {
        box.innerHTML = `<span>Drive connect කළාම කරගෙන යන PPT ටික මෙතන පේනවා.</span>`;
        return;
      }
      try {
        const files = await CdcDriveWork.listFiles(true);
        const counts = {}; const dupCounts = {}; const seenNames = new Set();
        (files || []).forEach((f) => {
          const m = String(f.name || "").match(/^audio__(\d{4}-\d{2})__.*\.wav$/);
          if (!m) return;
          if (seenNames.has(f.name)) { dupCounts[m[1]] = (dupCounts[m[1]] || 0) + 1; return; }
          seenNames.add(f.name);
          counts[m[1]] = (counts[m[1]] || 0) + 1;
        });
        const yms = Object.keys(counts).sort();
        if (!yms.length) { box.innerHTML = `<span>Drive එකේ කරගෙන යන PPT නැහැ.</span>`; return; }
        box.innerHTML = `<span style="font-weight:700;color:#334155;">කරගෙන යන PPT:</span>` + yms.map((ym) =>
          `<button type="button" class="cdc-sec-btn cdc-drive-ym-btn" data-ym="${ym}" style="color:#0d7a38;border-color:rgba(52,211,153,0.4);">${ym} (Audio ${counts[ym]}${dupCounts[ym] ? " + duplicate " + dupCounts[ym] : ""})</button>`).join("");
        box.querySelectorAll(".cdc-drive-ym-btn").forEach((b) => {
          b.addEventListener("click", () => {
            const ym = b.getAttribute("data-ym");
            _setDriveSave(ym, true);
            state.selectedMonths.clear();
            state.selectedMonths.add(ym);
            refreshTabUI();
          });
        });
      } catch (_) {}
    }

    function renderAudioMappingTable(groups) {

      renderDriveConnectState();

      renderDriveSaveState();

      if (_driveSaveStatus) setDriveSaveStatus(_driveSaveStatus.kind, _driveSaveStatus.text);

      renderDriveInProgress();

      renderUnmatched(groups);

      updateBatchButtons(groups);



      const tbody = document.getElementById("cdcAudioMapTbody");

      if (!tbody) return;



      const loadedCount = groups.filter((g) => Boolean(getDivisionAudio(g))).length;

      const readyCount = groups.filter((g) => Boolean(getDivisionAudio(g)) && !(state.excludedAudioKeys && state.excludedAudioKeys.has(g.groupKey))).length;

      const sumEl = document.getElementById("cdcAudioSummaryText");

      if (sumEl) {

        const totalDur = groups.reduce((acc, g) => {

          const a = getDivisionAudio(g);

          return acc + (a && !(state.excludedAudioKeys && state.excludedAudioKeys.has(g.groupKey)) ? a.durationSec : g.items.length * (state.slideDurationSec || 8));

        }, 0) + (state.includeDivTitles ? groups.length * 2 : 0);

        const min = Math.floor(totalDur / 60);

        const sec = Math.round(totalDur % 60);

        sumEl.textContent = `වසම් ${groups.length} න් ${readyCount} කට Voiceover Audio PPTX එකට දානවා${loadedCount > readyCount ? ` (තව ${loadedCount - readyCount} ක් load කරලා තිබුණත් දාන්නේ නෑ)` : ""} (මුළු වැඩසටහන් ධාවන කාලය ~${min} මිනි. ${sec} තත්.)`;

      }



      const inclAll = document.getElementById("cdcAudioIncludeAllChk");

      if (inclAll) { inclAll.checked = loadedCount > 0 && readyCount === loadedCount; inclAll.indeterminate = readyCount > 0 && readyCount < loadedCount; }

      const zipBtn = document.getElementById("cdcAudioDownloadZipBtn");

      if (zipBtn) zipBtn.disabled = readyCount === 0;

      const clearBtn = document.getElementById("cdcAudioClearAllBtn");

      if (clearBtn) clearBtn.disabled = readyCount === 0 && !(state.unmatchedAudios && state.unmatchedAudios.length);



      if (!groups.length) {

        tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:1.4rem;color:#475569;">වැඩසටහන් ඇති කාල සීමාවක් තෝරන්න.</td></tr>`;

        return;

      }



      tbody.innerHTML = groups

        .map((g) => {

          const audio = getDivisionAudio(g);

          if (audio) ensureSlideDurationsMatchCount(audio, g);



          let statusHtml = `<span class="cdc-audio-pill none"><i class="bi bi-volume-mute"></i> Audio නැත (Default ${state.slideDurationSec}s)</span>`;

          if (audio) {

            const pillCls = audio.source === "auto" ? "ai" : "ok";

            const srcIcon = audio.source === "auto" ? "bi-stars" : "bi-check-circle-fill";

            statusHtml = `

              <div>

                <span class="cdc-audio-pill ${pillCls}"><i class="bi ${srcIcon}"></i> ${formatSec(audio.durationSec)}s</span>

                <div style="font-size:0.71rem;color:#334155;margin-top:0.2rem;word-break:break-all;">${esc(audio.name)}</div>

                ${audio.matchReason ? `<div style="font-size:0.67rem;color:#475569;">${esc(audio.matchReason)}</div>` : ""}
                ${audio.generatedAt ? `<div style="font-size:0.67rem;color:#0d7a38;font-weight:700;">අලුත් එක ✓ ${new Date(audio.generatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>` : ""}

              </div>

            `;

          }



          let timingHtml = `<span style="font-size:0.74rem;color:#475569;">Slide ${g.items.length} × ${state.slideDurationSec}s</span>`;

          if (audio && Array.isArray(audio.slideDurations) && !(state.excludedAudioKeys && state.excludedAudioKeys.has(g.groupKey))) {

            const chips = audio.slideDurations

              .map(

                (sec, sIdx) => `

                <label class="cdc-slide-sec-chip" title="Slide ${sIdx + 1} කාලය (තත්පර)">

                  <span>S${sIdx + 1}:</span>

                  <input type="number" step="0.05" min="1.5" max="60" class="cdc-slide-sec-inp" data-gkey="${esc(g.groupKey)}" data-sidx="${sIdx}" value="${formatSec(sec)}">

                  <span>s</span>

                </label>`

              )

              .join("");

            const sumSec = audio.slideDurations.reduce((a, b) => a + b, 0);

            timingHtml = `

              <div class="cdc-slide-sec-wrap">${chips}</div>

              <div style="font-size:0.68rem;color:#0d7a38;margin-top:0.2rem;">එකතුව: ${formatSec(sumSec)}s / Audio: ${formatSec(audio.durationSec)}s</div>

            `;

          }



          const isPlaying = _activePlayKey === g.groupKey;

          return `

            <tr>

              <td style="font-weight:700;color:#475569;">${g.num}</td>

              <td>

                <div style="font-weight:700;color:#12233f;">${esc(g.gn)}</div>

                <div style="font-size:0.71rem;color:#475569;">Slides ${g.items.length}</div>

                <button type="button" class="cdc-fname-copy cdc-copy-sug-btn" data-fname="${esc(g.suggestedFile)}" title="Audio ගොනු නම Copy කරන්න">

                  <i class="bi bi-clipboard"></i> ${esc(g.suggestedFile)}

                </button>

              </td>

              <td>${statusHtml}</td>

              <td>${audio ? `<label style="display:flex;align-items:center;gap:0.35rem;cursor:pointer;font-size:0.78rem;color:#12233f;"><input type="checkbox" class="cdc-audio-include-chk" data-gkey="${esc(g.groupKey)}" ${state.excludedAudioKeys && state.excludedAudioKeys.has(g.groupKey) ? "" : "checked"}> දාන්න</label>` : '<span style="font-size:0.74rem;color:#64748b;">—</span>'}</td>

              <td>${timingHtml}</td>

              <td>

                <div style="display:flex;flex-wrap:wrap;gap:0.32rem;">

                  ${audio ? `<button type="button" class="cdc-mini-btn play cdc-row-play-btn" data-gkey="${esc(g.groupKey)}" title="අසන්න"><i class="bi ${isPlaying ? "bi-stop-fill" : "bi-play-fill"}"></i></button>` : ""}

                  <button type="button" class="cdc-mini-btn cdc-row-up-btn" data-gkey="${esc(g.groupKey)}" title="මෙම වසමට Audio Upload කරන්න"><i class="bi bi-upload"></i></button>

                  <button type="button" class="cdc-row-script-btn" data-gkey="${esc(g.groupKey)}" data-skey="${esc(g.scriptKey || "")}" title="මෙම වසමේ Script එක පමණක් හදන්න"><i class="bi bi-pencil-fill"></i> Script එක හදන්න</button>

                  <button type="button" class="cdc-mini-btn cdc-row-tts-btn" data-gkey="${esc(g.groupKey)}" title="${audio ? "මෙම වසමට AI Voiceover නැවත සාදන්න" : "මෙම වසමට පමණක් AI Voiceover සාදන්න"}" style="color:#5e27bd;border-color:rgba(167,139,250,0.38);" ${state.isTtsGenerating ? "disabled" : ""}><i class="bi ${audio ? "bi-arrow-repeat" : "bi-mic-fill"}"></i> ${audio ? "AI" : "සාදන්න"}</button>

                  ${audio ? `<button type="button" class="cdc-mini-btn cdc-row-dl-btn" data-gkey="${esc(g.groupKey)}" title="Audio බාගත කරන්න"><i class="bi bi-download"></i></button>` : ""}

                  ${audio ? `<button type="button" class="cdc-mini-btn del cdc-row-del-btn" data-gkey="${esc(g.groupKey)}" title="ඉවත් කරන්න"><i class="bi bi-x-lg"></i></button>` : ""}

                </div>

              </td>

            </tr>

          `;

        })

        .join("");



      // Bind per-row actions

      tbody.querySelectorAll(".cdc-copy-sug-btn").forEach((b) => {

        b.addEventListener("click", async () => {

          const fn = (b.getAttribute("data-fname") || "").replace(/\.wav$/i, "");

          try {

            await navigator.clipboard.writeText(fn);

            const old = b.innerHTML;

            b.innerHTML = `<i class="bi bi-check2"></i> Copied!`;

            setTimeout(() => { b.innerHTML = old; }, 1200);

          } catch (_) {}

        });

      });



      tbody.querySelectorAll(".cdc-audio-include-chk").forEach((chk) => {

        chk.addEventListener("change", () => {

          const gk = chk.getAttribute("data-gkey");

          if (!state.excludedAudioKeys) state.excludedAudioKeys = new Set();

          if (chk.checked) state.excludedAudioKeys.delete(gk);

          else state.excludedAudioKeys.add(gk);

          refreshTabUI();

        });

      });



      tbody.querySelectorAll(".cdc-slide-sec-inp").forEach((inp) => {

        inp.addEventListener("change", () => {

          const gk = inp.getAttribute("data-gkey");

          const sIdx = parseInt(inp.getAttribute("data-sidx"), 10);

          const grp = groups.find((g) => g.groupKey === gk);

          const audio = grp && getDivisionAudio(grp);

          const val = parseFloat(inp.value);

          if (!audio || !Number.isFinite(val) || val < 1.5) return;

          audio.slideDurations[sIdx] = Number(val.toFixed(2));

          audio.customEdited = true;

          audio.timingsExact = false;

          renderAudioMappingTable(groups);

        });

      });



      tbody.querySelectorAll(".cdc-row-play-btn").forEach((b) => {

        b.addEventListener("click", () => {

          const gk = b.getAttribute("data-gkey");

          if (_activePlayKey === gk) {

            stopPreviewPlayback();

            renderAudioMappingTable(groups);

            return;

          }

          stopPreviewPlayback();

          const grp = groups.find((g) => g.groupKey === gk);

          const audio = grp && getDivisionAudio(grp);

          if (!audio || !audio.objectUrl) return;

          _activeAudioEl = new Audio(audio.objectUrl);

          _activePlayKey = gk;

          _activeAudioEl.onended = () => {

            stopPreviewPlayback();

            renderAudioMappingTable(getActiveGroups());

          };

          _activeAudioEl.play().catch(() => {});

          renderAudioMappingTable(groups);

        });

      });



      tbody.querySelectorAll(".cdc-row-up-btn").forEach((b) => {

        b.addEventListener("click", () => {

          _singleTargetGroupKey = b.getAttribute("data-gkey");

          const inp = document.getElementById("cdcAudioSingleInput");

          if (inp) {

            inp.value = "";

            inp.click();

          }

        });

      });



      tbody.querySelectorAll(".cdc-row-script-btn").forEach((b) => {
        b.addEventListener("click", () => {
          if (openScriptEditor) openScriptEditor(b.getAttribute("data-skey") || "", b.getAttribute("data-gkey") || "");
        });
      });

      tbody.querySelectorAll(".cdc-row-tts-btn").forEach((b) => {

        b.addEventListener("click", async () => {

          if (state.isTtsGenerating) return;

          const gk = b.getAttribute("data-gkey");

          const grp = groups.find((g) => g.groupKey === gk);

          if (!grp) return;

          const hasProxy = Boolean(AudioEngine && AudioEngine.DEFAULT_TTS_PROXY_URL);
          if (!AudioEngine.parseApiKeys(state.ttsApiKeys).length && !hasProxy) {
            switchAudioMode("auto");
            const ta = document.getElementById("cdcTtsKeysInput");
            if (ta) ta.focus();
            alert("Browser එකෙන් තනි වසමකට live Audio සෑදීමට Gemini API Key එක ඉහත කොටුවේ එක් වරක් paste කර සුරකින්න.");
            return;
          }

          persistTtsSettings(false);

          state.isTtsGenerating = true;

          state.ttsCancelRequested = false;

          switchAudioMode("auto");

          setTtsProgress(true, 20, `${grp.gn} සඳහා Gemini TTS Voiceover සකසමින්...`);

          renderAudioMappingTable(groups);
          let _ttsErr = null;
          try {
            await generateOneDivisionTts(grp, { idx: 0, cooldownUntil: {} });
          } catch (err) { _ttsErr = err; } finally {
            state.isTtsGenerating = false;
            refreshTabUI();
            if (_ttsErr) setTtsProgress(true, 0, `${grp.gn} දෝෂය: ${_ttsErr.message || _ttsErr}`, "error");
            else setTtsProgress(true, 100, `${grp.gn} — Voiceover සාර්ථකව සැකසුණා ✓`, "done");
          }

        });

      });



      tbody.querySelectorAll(".cdc-row-dl-btn").forEach((b) => {

        b.addEventListener("click", () => {

          const gk = b.getAttribute("data-gkey");

          const grp = groups.find((g) => g.groupKey === gk);

          const audio = grp && getDivisionAudio(grp);

          if (!audio || !audio.objectUrl) return;

          const a = document.createElement("a");

          a.href = audio.objectUrl;

          a.download = audio.name || grp.suggestedFile || "voiceover.wav";

          document.body.appendChild(a);

          a.click();

          setTimeout(() => document.body.removeChild(a), 500);

        });

      });



      tbody.querySelectorAll(".cdc-row-del-btn").forEach((b) => {

        b.addEventListener("click", () => {

          const gk = b.getAttribute("data-gkey");

          const grp = groups.find((g) => g.groupKey === gk);

          if (!grp) return;

          if (_activePlayKey === gk) stopPreviewPlayback();

          setDivisionAudio(grp, null);

          refreshTabUI();

        });

      });

    }



    function switchAudioMode(mode) {

      state.audioMode = mode === "auto" ? "auto" : "upload";

      const upBtn = document.getElementById("cdcAudioModeUploadBtn");

      const autoBtn = document.getElementById("cdcAudioModeAutoBtn");

      const upPane = document.getElementById("cdcAudioUploadPane");

      const autoPane = document.getElementById("cdcAudioAutoPane");

      if (upBtn) upBtn.classList.toggle("active", state.audioMode === "upload");

      if (autoBtn) autoBtn.classList.toggle("active", state.audioMode === "auto");

      if (upPane) upPane.style.display = state.audioMode === "upload" ? "" : "none";

      if (autoPane) autoPane.style.display = state.audioMode === "auto" ? "" : "none";

    }



    function bindAudioEvents(sec) {

      const introChk = sec.querySelector("#cdcIncludeIntroBlack");

      if (introChk) {

        introChk.addEventListener("change", (e) => {

          state.includeIntroBlackSlide = e.target.checked;

          refreshTabUI();

        });

      }



      const swooshChk = sec.querySelector("#cdcIncludeTitleSwoosh");

      if (swooshChk) {

        swooshChk.addEventListener("change", (e) => {

          state.includeTitleSwoosh = e.target.checked;

        });

      }



      const upModeBtn = sec.querySelector("#cdcAudioModeUploadBtn");

      const autoModeBtn = sec.querySelector("#cdcAudioModeAutoBtn");

      if (upModeBtn) upModeBtn.addEventListener("click", () => switchAudioMode("upload"));

      if (autoModeBtn) autoModeBtn.addEventListener("click", () => switchAudioMode("auto"));



      const folderBtn = sec.querySelector("#cdcAudioFolderBtn");

      const folderInp = sec.querySelector("#cdcAudioFolderInput");

      const filesBtn = sec.querySelector("#cdcAudioFilesBtn");

      const filesInp = sec.querySelector("#cdcAudioFilesInput");

      const dropzone = sec.querySelector("#cdcAudioDropzone");



      if (folderBtn && folderInp) {

        folderBtn.addEventListener("click", () => { folderInp.value = ""; folderInp.click(); });

        folderInp.addEventListener("change", () => handleBulkFiles(folderInp.files));

      }

      if (filesBtn && filesInp) {

        filesBtn.addEventListener("click", () => { filesInp.value = ""; filesInp.click(); });

        filesInp.addEventListener("change", () => handleBulkFiles(filesInp.files));

      }

      if (dropzone) {

        dropzone.addEventListener("dragover", (e) => {

          e.preventDefault();

          dropzone.classList.add("dragover");

        });

        dropzone.addEventListener("dragleave", () => dropzone.classList.remove("dragover"));

        dropzone.addEventListener("drop", (e) => {

          e.preventDefault();

          dropzone.classList.remove("dragover");

          if (e.dataTransfer && e.dataTransfer.files) handleBulkFiles(e.dataTransfer.files);

        });

      }



      const singleInp = sec.querySelector("#cdcAudioSingleInput");

      if (singleInp) {

        singleInp.addEventListener("change", async () => {

          const f = singleInp.files && singleInp.files[0];

          if (!f || !_singleTargetGroupKey) return;

          const groups = getActiveGroups();

          const grp = groups.find((g) => g.groupKey === _singleTargetGroupKey);

          if (!grp) return;

          try {

            const buf = await f.arrayBuffer();

            const analyzed = await AudioEngine.decodeAndAnalyzeAudio(buf, f.name, grp.sentences, grp.items.length, "upload");

            analyzed.matchReason = "තනි වසමට Upload කළ";

            setDivisionAudio(grp, analyzed);

            refreshTabUI();

          } catch (err) {

            alert(`Audio කියවීම අසාර්ථකයි (${f.name}): ${err.message}`);

          }

        });

      }



      const keysTa = sec.querySelector("#cdcTtsKeysInput");

      if (keysTa) {

        keysTa.value = state.ttsApiKeys || "";

        updateKeyCountBadge(false);

        keysTa.addEventListener("input", () => {

          state.ttsApiKeys = keysTa.value;

          persistTtsSettings(false);

          updateKeyCountBadge(false);

        });

      }



      const saveKeysBtn = sec.querySelector("#cdcSaveKeysBtn");

      if (saveKeysBtn && keysTa) {

        saveKeysBtn.addEventListener("click", () => {

          state.ttsApiKeys = keysTa.value;

          persistTtsSettings(true);

          updateKeyCountBadge(true);

          const keys = AudioEngine ? AudioEngine.parseApiKeys(state.ttsApiKeys) : [];

          const old = saveKeysBtn.innerHTML;

          saveKeysBtn.innerHTML = keys.length > 0

            ? `<i class="bi bi-check2-circle"></i> සුරැකුණා (${keys.length})`

            : `<i class="bi bi-exclamation-circle"></i> Key නැත`;

          setTimeout(() => {

            saveKeysBtn.innerHTML = old;

            updateKeyCountBadge(false);

          }, 2200);

        });

      }



      const importKeysBtn = sec.querySelector("#cdcImportKeysBtn");

      const importKeysInp = sec.querySelector("#cdcImportKeysInput");

      if (importKeysBtn && importKeysInp && keysTa) {

        importKeysBtn.addEventListener("click", () => { importKeysInp.value = ""; importKeysInp.click(); });

        importKeysInp.addEventListener("change", async () => {

          const f = importKeysInp.files && importKeysInp.files[0];

          if (!f) return;

          try {

            const raw = await f.text();

            let extracted = raw;

            try {

              const obj = JSON.parse(raw);

              if (Array.isArray(obj)) extracted = obj.join("\n");

              else if (obj && Array.isArray(obj.keys)) extracted = obj.keys.join("\n");

              else if (obj && typeof obj.keys === "string") extracted = obj.keys;

            } catch (_) {}

            const parsed = AudioEngine ? AudioEngine.parseApiKeys(extracted) : [];

            if (!parsed.length) {

              alert("මෙම ගොනුවේ වලංගු API Keys හමු නොවීය.");

              return;

            }

            const existing = AudioEngine ? AudioEngine.parseApiKeys(state.ttsApiKeys) : [];

            const merged = Array.from(new Set([...existing, ...parsed]));

            state.ttsApiKeys = merged.join("\n");

            keysTa.value = state.ttsApiKeys;

            persistTtsSettings(true);

            updateKeyCountBadge(true);

          } catch (err) {

            alert(`Key ගොනුව කියවීම අසාර්ථකයි: ${err.message}`);

          }

        });

      }



      const exportKeysBtn = sec.querySelector("#cdcExportKeysBtn");

      if (exportKeysBtn) {

        exportKeysBtn.addEventListener("click", () => {

          const parsed = AudioEngine ? AudioEngine.parseApiKeys(state.ttsApiKeys) : [];

          if (!parsed.length) {

            alert("Backup කිරීමට පළමුව API Key එකක් ඇතුළත් කරන්න.");

            return;

          }

          const blob = new Blob([parsed.join("\n") + "\n"], { type: "text/plain;charset=utf-8" });

          const url = URL.createObjectURL(blob);

          const a = document.createElement("a");

          a.href = url;

          a.download = "cdc_gemini_api_keys_private.txt";

          document.body.appendChild(a);

          a.click();

          setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 1500);

        });

      }



      const toggleKeysBtn = sec.querySelector("#cdcToggleKeysBtn");

      if (toggleKeysBtn && keysTa) {

        toggleKeysBtn.addEventListener("click", () => {

          const masked = keysTa.classList.toggle("masked");

          toggleKeysBtn.innerHTML = masked ? `<i class="bi bi-eye"></i> පෙන්වන්න` : `<i class="bi bi-eye-slash"></i> සඟවන්න`;

        });

      }



      const clearKeysBtn = sec.querySelector("#cdcClearKeysBtn");

      if (clearKeysBtn && keysTa) {

        clearKeysBtn.addEventListener("click", () => {

          if (state.ttsApiKeys && state.ttsApiKeys.trim()) {

            if (!confirm("සුරැකි Gemini API Keys සියල්ල මකා දමන්නද?")) return;

          }

          state.ttsApiKeys = "";

          keysTa.value = "";

          try { localStorage.removeItem(TTS_KEYS_STORAGE); } catch (_) {}

          updateKeyCountBadge(false);

        });

      }



      const voiceSel = sec.querySelector("#cdcTtsVoiceSelect");

      if (voiceSel) {

        if (state.ttsVoice) voiceSel.value = state.ttsVoice;

        voiceSel.addEventListener("change", (e) => {

          state.ttsVoice = e.target.value;

          persistTtsSettings(false);

        });

      }



      const modelSel = sec.querySelector("#cdcTtsModelSelect");

      if (modelSel) {

        if (state.ttsModel) modelSel.value = state.ttsModel;

        modelSel.addEventListener("change", (e) => {

          state.ttsModel = e.target.value;

          persistTtsSettings(false);

        });

      }



      const ttsGenBtn = sec.querySelector("#cdcTtsGenAllBtn");

      if (ttsGenBtn) ttsGenBtn.addEventListener("click", () => runBatchTts(false));



      const ttsRegenBtn = sec.querySelector("#cdcTtsRegenAllBtn");

      if (ttsRegenBtn) ttsRegenBtn.addEventListener("click", () => runBatchTts(true));



      const ttsStopBtn = sec.querySelector("#cdcTtsStopBtn");

      if (ttsStopBtn) {

        ttsStopBtn.addEventListener("click", () => {

          state.ttsCancelRequested = true;

          setTtsProgress(true, undefined, "නවත්වමින් පවතී...");

        });

      }



      const loadSrvBtn = sec.querySelector("#cdcAudioLoadServerBtn");

      if (loadSrvBtn) loadSrvBtn.addEventListener("click", () => loadServerPublishedAudios(getActiveGroups(), { silent: false, force: true }));



      const zipBtn = sec.querySelector("#cdcAudioDownloadZipBtn");

      if (zipBtn) zipBtn.addEventListener("click", downloadAllAudiosZip);



      if (navigator.storage && navigator.storage.persist) { navigator.storage.persist().catch(() => {}); }

      const inclAllBtn = sec.querySelector("#cdcAudioIncludeAllChk");

      if (inclAllBtn) {

        inclAllBtn.addEventListener("change", () => {

          if (!state.excludedAudioKeys) state.excludedAudioKeys = new Set();

          getActiveGroups().forEach((g) => {

            if (!getDivisionAudio(g)) return;

            if (inclAllBtn.checked) state.excludedAudioKeys.delete(g.groupKey);

            else state.excludedAudioKeys.add(g.groupKey);

          });

          refreshTabUI();

        });

      }



      const driveConnectBtn = sec.querySelector("#cdcDriveConnectBtn");
      if (driveConnectBtn) {
        driveConnectBtn.addEventListener("click", async () => {
          if (!window.CdcDriveWork) return;
          driveConnectBtn.disabled = true;
          setDriveSaveStatus("progress", "⏳ Drive එකට connect වෙනවා…");
          try {
            await CdcDriveWork.connect();
            await CdcDriveWork.listFiles(true);
            const loaded = await restoreFromDrive(getActiveGroups(), (p) => {
              if (p.phase === "check") setDriveSaveStatus("progress", "⏳ Drive එකෙන් audio load වෙනවා… " + p.done + "/" + p.total);
            });
            setDriveSaveStatus("success", "✓ Drive connect වුණා — audio " + loaded + "ක් Drive එකෙන් load වුණා, " + _driveClock() + "ට");
            refreshTabUI();
          } catch (err) {
            setDriveSaveStatus("error", "✗ Drive connect වුණේ නැහැ: " + (err && err.message ? err.message : err));
          } finally { driveConnectBtn.disabled = false; }
        });
      }

      const driveSaveBtn = sec.querySelector("#cdcDriveSaveBtn");
      if (driveSaveBtn) {
        driveSaveBtn.addEventListener("click", async () => {
          if (!window.CdcDriveWork || _driveSaveBusy) return;
          _driveSaveBusy = true;
          driveSaveBtn.disabled = true;
          const oldBtnHtml = driveSaveBtn.innerHTML;
          try {
            setDriveSaveStatus("progress", "⏳ Drive එකට save වෙනවා… පටන් ගන්නවා");
            driveSaveBtn.innerHTML = `<i class="bi bi-hourglass-split"></i> Save වෙනවා…`;
            if (!CdcDriveWork.isConnected()) await CdcDriveWork.connect();
            const groups = getActiveGroups();
            const yms = Array.from(new Set(groups.map((g) => _grpYm(g)).filter(Boolean)));
            yms.forEach((ym) => _setDriveSave(ym, true));
            await restoreFromDrive(groups, (p) => {
              if (p.phase === "check") {
                setDriveSaveStatus("progress", "⏳ Drive එකට save වෙනවා… බලනවා " + p.done + "/" + p.total);
                driveSaveBtn.innerHTML = `<i class="bi bi-hourglass-split"></i> Save වෙනවා… ` + p.done + "/" + p.total;
              } else if (p.phase === "push") {
                setDriveSaveStatus("progress", "⏳ Drive එකට save වෙනවා… " + p.done + "/" + p.total);
                driveSaveBtn.innerHTML = `<i class="bi bi-hourglass-split"></i> Save වෙනවා… ` + p.done + "/" + p.total;
              }
            });
            for (const ym of yms) await CdcDriveWork.syncScriptsMonthNow(ym, _monthScriptOverrides(ym, groups));
            const res = restoreFromDrive._lastPush || { pushed: 0, upToDate: 0, errors: [] };
            const totalSaved = res.pushed + res.upToDate;
            if (res.errors.length) {
              setDriveSaveStatus("error", "✗ Audio " + res.pushed + "ක් save වුණා, " + res.errors.length + "ක් fail වුණා: " + res.errors.join("; "));
            } else if (res.pushed > 0) {
              setDriveSaveStatus("success", "✓ Drive එකට save වුණා — audio " + totalSaved + "යි (අලුතින් " + res.pushed + "යි" + (res.upToDate ? ", දැනටමත් තිබුණා " + res.upToDate + "යි" : "") + "), " + _driveClock() + "ට");
            } else {
              setDriveSaveStatus("success", "✓ Drive එකේ ඔක්කොම save වෙලා තියෙනවා — audio " + totalSaved + "යි, අලුතින් save කරන්න දෙයක් නැහැ, " + _driveClock() + "ට");
            }
            refreshTabUI();
          } catch (err) {
            setDriveSaveStatus("error", "✗ Drive එකට save වුණේ නැහැ: " + (err && err.message ? err.message : err));
          } finally {
            _driveSaveBusy = false;
            driveSaveBtn.disabled = false;
            driveSaveBtn.innerHTML = oldBtnHtml;
            renderDriveSaveState();
          }
        });
      }

      const driveFinishBtn = sec.querySelector("#cdcDriveFinishBtn");
      if (driveFinishBtn) {
        driveFinishBtn.addEventListener("click", async () => {
          if (!window.CdcDriveWork || !CdcDriveWork.isConnected()) { alert("මුලින් Drive එකට Connect කරන්න."); return; }
          if (!window.__cdcDriveFinishConfirmed && !confirm("මේ මාසයේ audio සහ script Drive එකෙන් delete කරන්නද? PPT එක හදලා ඉවර නම් විතරක් කරන්න.")) return;
          window.__cdcDriveFinishConfirmed = false;
          driveFinishBtn.disabled = true;
          try {
            const groups = getActiveGroups();
            const yms = Array.from(new Set(groups.map((g) => _grpYm(g)).filter(Boolean)));
            for (const ym of yms) { await CdcDriveWork.removeByPrefix("audio__" + ym + "__"); await CdcDriveWork.removeScriptsMonth(ym); _setDriveSave(ym, false); }
            groups.forEach((g) => {
              setDivisionAudio(g, null);
              if (state.scriptOverrides) { delete state.scriptOverrides[g.scriptKey]; delete state.scriptOverrides[g.groupKey]; }
            });
            try { localStorage.setItem("cdc_script_overrides_v1", JSON.stringify(state.scriptOverrides || {})); } catch (_) {}
            await CdcDriveWork.remove("scripts.json");
            refreshTabUI();
          } catch (err) {
            alert("Delete වුණේ නැහැ: " + (err && err.message ? err.message : err));
          } finally { driveFinishBtn.disabled = false; }
        });
      }

      const clearAllBtn = sec.querySelector("#cdcAudioClearAllBtn");

      if (clearAllBtn) {

        clearAllBtn.addEventListener("click", () => {

          if (!confirm("සුරැකි audio සියල්ල සම්පූර්ණයෙන්ම අයින් කරන්නද? Server එකට publish කරපු audio තියෙනවා නම් ඒවා වෙනම අයින් කරන්න ඕනේ.")) return;

          stopPreviewPlayback();

          Object.values(state.divisionAudios).forEach((a) => {

            if (a && a.objectUrl) {

              try { URL.revokeObjectURL(a.objectUrl); } catch (_) {}

            }

          });

          getActiveGroups().forEach((g) => _addTombstone(g));

          state.divisionAudios = {};

          _idbClear();

          state.unmatchedAudios = [];

          refreshTabUI();

        });

      }

    }



    return {

      getDivisionAudio,

      ensureSlideDurationsMatchCount,

      renderAudioMappingTable,

      bindAudioEvents,

      maybeAutoLoadServerAudios,

      loadServerPublishedAudios

    };

  }



  window.CDCPptxAudioUI = {
    createController,
    audioMatch: { parseAudioPersistKey, audioSetMatch, bestAudioMatch, tombstoneBlocksAudio }
  };

})();

