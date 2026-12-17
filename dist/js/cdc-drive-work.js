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
  let fileCache = null;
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
              fileCache = null; folderId = null;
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

  async function ensureFolder() {
    if (folderId) return folderId;
    const q = encodeURIComponent("name='" + FOLDER_NAME + "' and mimeType='application/vnd.google-apps.folder' and trashed=false");
    const r = await api("https://www.googleapis.com/drive/v3/files?q=" + q + "&fields=files(id,name)");
    const data = await r.json().catch(() => ({}));
    if (data.files && data.files.length) { folderId = data.files[0].id; return folderId; }
    const cr = await api("https://www.googleapis.com/drive/v3/files?fields=id", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: FOLDER_NAME, mimeType: "application/vnd.google-apps.folder" })
    });
    const cd = await cr.json().catch(() => ({}));
    folderId = cd.id || null;
    return folderId;
  }

  async function listFiles(force) {
    if (fileCache && !force) return fileCache;
    const fid = await ensureFolder();
    if (!fid) return [];
    const q = encodeURIComponent("'" + fid + "' in parents and trashed=false");
    const r = await api("https://www.googleapis.com/drive/v3/files?q=" + q + "&fields=files(id,name,modifiedTime,size)&pageSize=1000");
    const data = await r.json().catch(() => ({}));
    fileCache = data.files || [];
    return fileCache;
  }

  async function findFile(name) {
    const files = await listFiles(false);
    return files.find((f) => f.name === name) || null;
  }

  async function upload(name, blob, mime) {
    const fid = await ensureFolder();
    if (!fid) throw new Error("Drive folder unavailable");
    const existing = await findFile(name);
    if (existing) {
      const r = await api("https://www.googleapis.com/upload/drive/v3/files/" + existing.id + "?uploadType=media", {
        method: "PATCH", headers: { "Content-Type": mime || blob.type || "application/octet-stream" }, body: blob
      });
      if (!r.ok) throw new Error("Drive upload failed: " + r.status);
      fileCache = null;
      return existing.id;
    }
    const boundary = "cdcwork" + Math.random().toString(36).slice(2);
    const meta = JSON.stringify({ name: name, parents: [fid] });
    const body = new Blob([
      "--" + boundary + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" + meta + "\r\n",
      "--" + boundary + "\r\nContent-Type: " + (mime || blob.type || "application/octet-stream") + "\r\n\r\n",
      blob,
      "\r\n--" + boundary + "--"
    ]);
    const r = await api("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", {
      method: "POST", headers: { "Content-Type": "multipart/related; boundary=" + boundary }, body: body
    });
    if (!r.ok) throw new Error("Drive upload failed: " + r.status);
    const d = await r.json().catch(() => ({}));
    fileCache = null;
    return d.id;
  }

  async function download(name) {
    const f = await findFile(name);
    if (!f) return null;
    const r = await api("https://www.googleapis.com/drive/v3/files/" + f.id + "?alt=media");
    if (!r.ok) return null;
    return await r.arrayBuffer();
  }

  async function remove(name) {
    const f = await findFile(name);
    if (!f) return;
    await api("https://www.googleapis.com/drive/v3/files/" + f.id, { method: "DELETE" });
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

  function audioName(ym, key) { return "audio__" + ym + "__" + key + ".wav"; }
  function metaName(ym, key) { return "audio__" + ym + "__" + key + ".json"; }

  async function pushAudio(ym, key, bytes, meta) {
    if (!ym || !key || !bytes) throw new Error("Audio data නැහැ");
    if (!isConnected()) throw new Error("Drive connect වෙලා නැහැ / token expire වෙලා");
    const buf = bytes instanceof ArrayBuffer ? bytes : bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
    const id = await upload(audioName(ym, key), new Blob([buf], { type: "audio/wav" }), "audio/wav");
    await upload(metaName(ym, key), new Blob([JSON.stringify(meta || {})], { type: "application/json" }), "application/json");
    fileCache = null;
    const files = await listFiles(true);
    if (!files.some((f) => f.name === audioName(ym, key))) throw new Error("Drive එකේ audio එක verify වුණේ නැහැ: " + key);
    return id;
  }

  async function pullAudio(ym, key) {
    if (!isConnected() || !ym || !key) return null;
    const buf = await download(audioName(ym, key));
    if (!buf) return null;
    let meta = {};
    const mb = await download(metaName(ym, key));
    if (mb) { try { meta = JSON.parse(new TextDecoder().decode(mb)); } catch (_) {} }
    return { bytes: buf, meta: meta };
  }

  async function removeAudio(ym, key) {
    if (!isConnected() || !ym || !key) return;
    await remove(audioName(ym, key));
    await remove(metaName(ym, key));
  }

  window.CdcDriveWork = {
    isConnected, connect, trySilentConnect, listFiles, upload, download, remove, removeByPrefix,
    queueScriptsMonthSync, syncScriptsMonthNow, pullScriptsMonth, removeScriptsMonth, pushAudio, pullAudio, removeAudio
  };
})();
