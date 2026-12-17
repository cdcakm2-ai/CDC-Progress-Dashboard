// CDC Drive Work Sync: saves in-progress PPTX voiceovers + edited scripts to the
// user's Google Drive (folder "CDC PPTX Work") so work continues across devices.
// Files are deleted when the user marks the month finished.
(function () {
  const CLIENT_ID = "385022926771-9ees1jtcu1nmsqd0bkr2nkp3e559f529.apps.googleusercontent.com";
  const FOLDER_NAME = "CDC PPTX Work";
  const TOKEN_KEY = "cdc_drive_work_token";
  const EXP_KEY = "cdc_drive_work_token_exp";
  let tokenClient = null;
  let folderId = null;
  let folderIds = null; // every folder named FOLDER_NAME (duplicates possible)
  let fileCache = null;
  const uploadChains = new Map(); // serialize same-name uploads in this tab
  let scriptsTimer = null;
  let lastSilentAt = 0;
  let silentTried = false;
  let pendingResolve = null;
  let pendingReject = null;
  let refreshTimer = null;

  function token() { return localStorage.getItem(TOKEN_KEY) || ""; }
  function isConnected() {
    const t = token();
    if (!t) return false;
    const exp = Number(localStorage.getItem(EXP_KEY) || 0);
    return !exp || Date.now() < exp;
  }

  function connect(promptMode) {
    return new Promise((resolve, reject) => {
      if (typeof google === "undefined" || !google.accounts || !google.accounts.oauth2) {
        reject(new Error("Google sign-in library not loaded yet"));
        return;
      }
      pendingResolve = resolve;
      pendingReject = reject;
      if (!tokenClient) {
        tokenClient = google.accounts.oauth2.initTokenClient({
          client_id: CLIENT_ID,
          scope: "https://www.googleapis.com/auth/drive.file",
          callback: (resp) => {
            const res = pendingResolve; const rej = pendingReject;
            pendingResolve = null; pendingReject = null;
            if (resp && resp.access_token) {
              localStorage.setItem(TOKEN_KEY, resp.access_token);
              try { localStorage.setItem("cdc_drive_work_ever", "1"); } catch (_) {}
              if (resp.expires_in) {
                localStorage.setItem(EXP_KEY, String(Date.now() + Number(resp.expires_in) * 1000));
                scheduleRefresh(Number(resp.expires_in));
              }
              fileCache = null; folderId = null; folderIds = null;
              if (res) res(true);
            } else if (rej) {
              rej(new Error((resp && resp.error) || "Google sign-in failed"));
            }
          },
          error_callback: (err) => {
            const rej = pendingReject;
            pendingResolve = null; pendingReject = null;
            if (rej) rej(new Error((err && err.message) || "Google sign-in failed"));
          }
        });
      }
      let everConnected = false;
      try { everConnected = !!localStorage.getItem("cdc_drive_work_ever"); } catch (_) {}
      tokenClient.requestAccessToken({ prompt: promptMode !== undefined ? promptMode : (isConnected() || everConnected ? "" : "consent") });
    });
  }

  function scheduleRefresh(expiresInSec) {
    // No automatic token requests: they pop up the Google account chooser.
    // The stored token keeps working until it expires; after that the user
    // presses the Connect button once.
    try { if (refreshTimer) clearTimeout(refreshTimer); } catch (_) {}
    refreshTimer = null;
  }

  function trySilentConnect(force) {
    if (isConnected()) return Promise.resolve(true);
    try { if (!localStorage.getItem("cdc_drive_work_ever")) return Promise.resolve(false); } catch (_) { return Promise.resolve(false); }
    if (!force && silentTried) return Promise.resolve(false);
    silentTried = true;
    const now = Date.now();
    if (!force && now - lastSilentAt < 60000) return Promise.resolve(false);
    lastSilentAt = now;
    return connect("").then(() => true).catch(() => false);
  }

  async function api(url, opts) {
    const resp = await fetch(url, Object.assign({}, opts || {}, {
      headers: Object.assign({ Authorization: "Bearer " + token() }, (opts && opts.headers) || {})
    }));
    if (resp.status === 401) { localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(EXP_KEY); }
    return resp;
  }

  // Drive allows several files (and folders) with the exact same name, and
  // list order is unspecified. Every lookup below therefore sorts exact-name
  // matches by modifiedTime (newest first) instead of taking files[0] /
  // Array.find(), which could return an OLD duplicate on another PC.
  function fileTime(f) {
    const t = Date.parse((f && f.modifiedTime) || "");
    return Number.isFinite(t) ? t : 0;
  }
  function newestFirst(files) {
    return (files || []).slice().sort((a, b) =>
      fileTime(b) - fileTime(a) || String(b.id || "").localeCompare(String(a.id || "")));
  }
  function exactMatches(files, name) {
    return newestFirst((files || []).filter((f) => f && f.name === name));
  }

  async function ensureFolder() {
    if (folderId) return folderId;
    const q = encodeURIComponent("name='" + FOLDER_NAME + "' and mimeType='application/vnd.google-apps.folder' and trashed=false");
    const r = await api("https://www.googleapis.com/drive/v3/files?q=" + q + "&fields=files(id,name,createdTime,modifiedTime)&orderBy=createdTime&pageSize=1000");
    const data = await r.json().catch(() => ({}));
    if (data.files && data.files.length) {
      // Two PCs can each have created "CDC PPTX Work". Pick the OLDEST folder
      // as the deterministic primary on every PC, but list/search ALL of them
      // (listFiles) so the newest audio wins whichever folder it landed in.
      const sorted = data.files.slice().sort((a, b) =>
        (Date.parse(a.createdTime || "") || 0) - (Date.parse(b.createdTime || "") || 0) ||
        String(a.id || "").localeCompare(String(b.id || "")));
      folderIds = sorted.map((f) => f.id).filter(Boolean);
      folderId = folderIds[0] || null;
      return folderId;
    }
    const cr = await api("https://www.googleapis.com/drive/v3/files?fields=id", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: FOLDER_NAME, mimeType: "application/vnd.google-apps.folder" })
    });
    const cd = await cr.json().catch(() => ({}));
    folderId = cd.id || null;
    folderIds = folderId ? [folderId] : [];
    return folderId;
  }

  async function listFiles(force) {
    if (fileCache && !force) return fileCache;
    const fid = await ensureFolder();
    if (!fid) return [];
    const parents = (folderIds && folderIds.length ? folderIds : [fid])
      .map((id) => "'" + id + "' in parents").join(" or ");
    const q = encodeURIComponent("(" + parents + ") and trashed=false");
    const all = [];
    let pageToken = "";
    do {
      const url = "https://www.googleapis.com/drive/v3/files?q=" + q +
        "&fields=nextPageToken,files(id,name,modifiedTime,createdTime,size,parents)&pageSize=1000&orderBy=modifiedTime desc" +
        (pageToken ? "&pageToken=" + encodeURIComponent(pageToken) : "");
      const r = await api(url);
      const data = await r.json().catch(() => ({}));
      (data.files || []).forEach((f) => all.push(f));
      pageToken = data.nextPageToken || "";
    } while (pageToken);
    fileCache = newestFirst(all);
    return fileCache;
  }

  // All exact-name matches, newest modifiedTime first. `force` bypasses the
  // cache: a stale cached listing is how a second same-name file got created
  // (existing file not seen -> POST create instead of PATCH update).
  async function findFiles(name, force) {
    return exactMatches(await listFiles(!!force), name);
  }
  async function findFile(name, force) {
    const matches = await findFiles(name, force);
    return matches[0] || null;
  }

  // Delete exact-name duplicates OLDER than `keep` (already verified present).
  // Best-effort: a failed delete leaves an ignored older duplicate, never
  // touches the kept newest file or any differently-named file.
  async function deleteOlderDuplicates(name, keep) {
    if (!keep || !keep.id) return 0;
    let deleted = 0;
    for (const f of await findFiles(name, true)) {
      if (f.id === keep.id) continue;
      if (fileTime(f) > fileTime(keep)) continue; // newer than keep: never delete
      const r = await api("https://www.googleapis.com/drive/v3/files/" + f.id, { method: "DELETE" }).catch(() => null);
      if (r && (r.ok || r.status === 404)) deleted++;
    }
    if (deleted) fileCache = null;
    return deleted;
  }

  function upload(name, blob, mime) {
    // Serialize same-name uploads in this tab so two pushes cannot both see
    // "no existing file" and create duplicates.
    const prev = uploadChains.get(name) || Promise.resolve();
    const run = prev.catch(() => {}).then(() => uploadNow(name, blob, mime));
    uploadChains.set(name, run.catch(() => {}));
    return run;
  }

  async function uploadNow(name, blob, mime) {
    const fid = await ensureFolder();
    if (!fid) throw new Error("Drive folder unavailable");
    // Fresh listing (never the cache) + newest match: update that file in
    // place instead of creating another same-name duplicate.
    const existing = await findFile(name, true);
    let writtenId = null;
    if (existing) {
      const r = await api("https://www.googleapis.com/upload/drive/v3/files/" + existing.id + "?uploadType=media&fields=id,modifiedTime,size", {
        method: "PATCH", headers: { "Content-Type": mime || blob.type || "application/octet-stream" }, body: blob
      });
      if (!r.ok) throw new Error("Drive upload failed: " + r.status);
      writtenId = existing.id;
    } else {
      const boundary = "cdcwork" + Math.random().toString(36).slice(2);
      const meta = JSON.stringify({ name: name, parents: [fid] });
      const body = new Blob([
        "--" + boundary + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + meta + "\r\n",
        "--" + boundary + "\r\nContent-Type: " + (mime || blob.type || "application/octet-stream") + "\r\n\r\n",
        blob,
        "\r\n--" + boundary + "--"
      ]);
      const r = await api("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime,size", {
        method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + boundary }, body: body
      });
      if (!r.ok) throw new Error("Drive upload failed: " + r.status);
      const d = await r.json().catch(() => ({}));
      writtenId = d.id || null;
    }
    fileCache = null;
    // Verify on a fresh listing, then remove older exact-name duplicates.
    // If another PC wrote an even newer copy in the meantime, that copy is
    // kept (newest wins) and ours is treated as the older duplicate.
    const matches = await findFiles(name, true);
    const kept = matches[0] || null;
    if (!kept) throw new Error("Drive upload verify failed: " + name);
    if (kept.id === writtenId && blob && typeof blob.size === "number" &&
        kept.size !== undefined && Number(kept.size) !== blob.size) {
      throw new Error("Drive upload verify failed (size): " + name);
    }
    await deleteOlderDuplicates(name, kept);
    fileCache = null;
    return kept.id;
  }

  async function downloadFile(file) {
    if (!file) return null;
    const r = await api("https://www.googleapis.com/drive/v3/files/" + file.id + "?alt=media");
    if (!r.ok) return null;
    return await r.arrayBuffer();
  }

  async function download(name) {
    // Newest exact-name match from a fresh listing, never a cached first hit.
    return downloadFile(await findFile(name, true));
  }

  async function remove(name) {
    // Delete EVERY exact-name duplicate: deleting only the first match left
    // an older copy behind that later restored as a "different" old audio.
    for (const f of await findFiles(name, true)) {
      await api("https://www.googleapis.com/drive/v3/files/" + f.id, { method: "DELETE" });
    }
    fileCache = null;
  }

  async function removeByPrefix(prefix) {
    const files = await listFiles(true);
    for (const f of files) {
      if (f.name && f.name.indexOf(prefix) === 0) {
        await api("https://www.googleapis.com/drive/v3/files/" + f.id, { method: "DELETE" });
      }
    }
    fileCache = null;
  }

  function scriptsName(ym) { return "scripts__" + ym + ".json"; }

  async function syncScriptsMonthNow(ym, overrides) {
    if (!isConnected() || !ym) return;
    await upload(scriptsName(ym), new Blob([JSON.stringify(overrides || {})], { type: "application/json" }), "application/json");
  }

  function queueScriptsMonthSync(ym, overrides) {
    if (!isConnected() || !ym) return;
    clearTimeout(scriptsTimer);
    scriptsTimer = setTimeout(() => { syncScriptsMonthNow(ym, overrides).catch(() => {}); }, 1200);
  }

  async function pullScriptsMonth(ym) {
    if (!isConnected() || !ym) return null;
    const buf = await download(scriptsName(ym));
    if (!buf) return null;
    try { return JSON.parse(new TextDecoder().decode(buf)); } catch (_) { return null; }
  }

  async function removeScriptsMonth(ym) {
    if (!isConnected() || !ym) return;
    await remove(scriptsName(ym));
  }

  // Deterministic unique filename per (month, division key). Keys that are
  // already filename-safe keep the historical name exactly (existing Drive
  // files stay addressable); an unsafe key is sanitized + hash-suffixed so
  // two different keys can never collapse onto one filename.
  function safeKey(key) {
    const k = String(key || "");
    if (/^[A-Za-z0-9._-]+$/.test(k)) return k;
    let h = 5381;
    for (let i = 0; i < k.length; i++) h = ((h << 5) + h + k.charCodeAt(i)) >>> 0;
    return k.replace(/[^A-Za-z0-9._-]+/g, "_") + "-" + h.toString(36);
  }
  function audioName(ym, key) { return "audio__" + ym + "__" + safeKey(key) + ".wav"; }
  function metaName(ym, key) { return "audio__" + ym + "__" + safeKey(key) + ".json"; }

  async function pushAudio(ym, key, bytes, meta) {
    if (!ym || !key || !bytes) throw new Error("Audio data නැහැ");
    if (!isConnected()) throw new Error("Drive connect වෙලා නැහැ / token expire වෙලා");
    const buf = bytes instanceof ArrayBuffer ? bytes : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const id = await upload(audioName(ym, key), new Blob([buf], { type: "audio/wav" }), "audio/wav");
    // Bind the meta to the exact audio file it describes, so a meta left over
    // from an older duplicate is never paired with the newest wav on pull.
    const fullMeta = Object.assign({}, meta || {}, {
      ym: ym, divKey: key, audioFileId: id, audioSize: buf.byteLength, pushedAt: Date.now()
    });
    await upload(metaName(ym, key), new Blob([JSON.stringify(fullMeta)], { type: "application/json" }), "application/json");
    fileCache = null;
    const wav = await findFile(audioName(ym, key), true);
    if (!wav || wav.id !== id) throw new Error("Drive එකේ audio එක verify වුණේ නැහැ: " + key);
    if (wav.size !== undefined && Number(wav.size) !== buf.byteLength) {
      throw new Error("Drive එකේ audio size එක verify වුණේ නැහැ: " + key);
    }
    return id;
  }

  // Newest wav + the meta that belongs to it. Older exact-name duplicates
  // are ignored and reported (duplicateCount), not deleted on the read
  // path; the next upload deletes them after verifying the newest.
  async function newestAudioAndMeta(ym, key) {
    const wavs = await findFiles(audioName(ym, key), true);
    const wav = wavs[0] || null;
    if (!wav) return null;
    let meta = {};
    let metaFile = null;
    const metas = await findFiles(metaName(ym, key), true);
    for (const candidate of metas) {
      const mb = await downloadFile(candidate);
      if (!mb) continue;
      let parsed = null;
      try { parsed = JSON.parse(new TextDecoder().decode(mb)); } catch (_) {}
      if (!parsed) continue;
      if (parsed.audioFileId && parsed.audioFileId === wav.id) { meta = parsed; metaFile = candidate; break; }
      if (!metaFile && !parsed.audioFileId) { meta = parsed; metaFile = candidate; }
      // A meta bound to a DIFFERENT (older duplicate) wav is not used for
      // generatedAt/slideDurations of the newest wav.
    }
    const modifiedTime = fileTime(wav);
    return {
      wav: wav, meta: meta, fileId: wav.id, modifiedTime: modifiedTime,
      metaModifiedTime: metaFile ? fileTime(metaFile) : 0,
      metaFileId: metaFile ? metaFile.id : null,
      // Content time: meta generatedAt when the meta belongs to this wav,
      // else the wav's own modifiedTime. Never "now".
      generatedAt: (Number(meta.generatedAt) || 0) || modifiedTime,
      duplicateCount: Math.max(0, wavs.length - 1),
      metaDuplicateCount: Math.max(0, metas.length - 1)
    };
  }

  // Metadata-only check (no wav download) so the caller can compare content
  // times against its local audio before downloading anything.
  async function peekAudio(ym, key) {
    if (!isConnected() || !ym || !key) return null;
    const info = await newestAudioAndMeta(ym, key);
    if (!info) return null;
    const { wav, ...rest } = info;
    return rest;
  }

  async function pullAudio(ym, key) {
    if (!isConnected() || !ym || !key) return null;
    const info = await newestAudioAndMeta(ym, key);
    if (!info) return null;
    const buf = await downloadFile(info.wav);
    if (!buf) return null;
    if (info.wav.size !== undefined && Number(info.wav.size) !== buf.byteLength) return null;
    const { wav, ...rest } = info;
    return Object.assign({ bytes: buf }, rest);
  }

  // Delete older exact-name duplicates AFTER the newest wav (and its meta)
  // have been verified by the caller. Re-lists first and only deletes files
  // older than the kept newest; a newer file appearing meanwhile stops the
  // cleanup for that name. Returns how many files were deleted.
  async function cleanupDuplicates(ym, key) {
    if (!isConnected() || !ym || !key) return 0;
    const info = await newestAudioAndMeta(ym, key);
    if (!info) return 0;
    let deleted = await deleteOlderDuplicates(audioName(ym, key), info.wav);
    if (info.metaFileId) {
      const metas = await findFiles(metaName(ym, key), true);
      const keepMeta = metas.find((f) => f.id === info.metaFileId) || null;
      if (keepMeta) deleted += await deleteOlderDuplicates(metaName(ym, key), keepMeta);
    }
    return deleted;
  }

  async function removeAudio(ym, key) {
    if (!isConnected() || !ym || !key) return;
    await remove(audioName(ym, key));
    await remove(metaName(ym, key));
  }

  window.CdcDriveWork = {
    isConnected, connect, trySilentConnect, listFiles, findFiles, upload, download, remove, removeByPrefix,
    queueScriptsMonthSync, syncScriptsMonthNow, pullScriptsMonth, removeScriptsMonth, pushAudio, pullAudio, peekAudio, cleanupDuplicates, removeAudio
  };
})();
