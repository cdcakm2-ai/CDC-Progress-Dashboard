var NL = String.fromCharCode(10);
var CR = String.fromCharCode(13);

var DEFAULT_TTS_STYLE =
  "Native Sri Lankan Sinhala television news anchor, formal authoritative broadcast delivery, " +
  "authentic clear Sinhala pronunciation, crisp energetic newsroom pacing with brief natural pauses";

function cleanSinhalaForTts_(rawText) {
  var s = String(rawText || "").trim();
  if (!s) return "";
  var rakPairs = [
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
  for (var i = 0; i < rakPairs.length; i++) {
    s = s.split(rakPairs[i][0]).join(rakPairs[i][1]);
  }
  s = s.replace(/(\d+)\s*\/\s*([\u0D80-\u0DFFa-zA-Z])/g, "$1 $2");
  s = s.replace(/[*#_`]+/g, " ");
  s = s.split(CR).join(" ").split(NL).join(" ");
  s = s.replace(/\s+/g, " ").trim();
  return s;
}

function getConfiguredKeys_() {
  var props = PropertiesService.getScriptProperties().getProperties();
  var rawParts = [];
  var propNames = ["GEMINI_API_KEYS", "GEMINI_API_KEY", "AI_API_KEY", "KEY_1", "KEY_2", "KEY_3", "KEY_4", "KEY_5"];
  for (var i = 0; i < propNames.length; i++) {
    if (props[propNames[i]]) rawParts.push(props[propNames[i]]);
  }
  var joined = rawParts.join(",");
  var tokens = joined
    .split(CR).join(",")
    .split(NL).join(",")
    .split(";").join(",")
    .split(" ").join(",")
    .split(",");
  var keys = [];
  var seen = {};
  for (var j = 0; j < tokens.length; j++) {
    var k = String(tokens[j] || "").trim();
    if (k.length >= 20 && !seen[k]) {
      seen[k] = true;
      keys.push(k);
    }
  }
  return keys;
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  var keys = getConfiguredKeys_();
  return jsonOut_({
    ok: true,
    version: "2.0-speechMetadata",
    service: "CDC Akmeemana Gemini TTS & AI Proxy",
    keysConfigured: keys.length,
    defaultTtsModel: "gemini-3.8-flash-tts",
    defaultTextModel: "gemini-3.5-flash-lite"
  });
}

function doPost(e) {
  try {
    var raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    var req = JSON.parse(raw);
    var action = String(req.action || "tts").toLowerCase();

    if (action === "ping" || action === "status") {
      return doGet(e);
    }

    var keys = getConfiguredKeys_();
    if (!keys.length) {
      return jsonOut_({
        ok: false,
        error: "No API keys found in Script Properties. Add GEMINI_API_KEYS in Project Settings -> Script Properties."
      });
    }

    if (action === "text") {
      return handleText_(req, keys);
    }
    return handleTts_(req, keys);
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function pickKeyOrder_(keys) {
  var cache = CacheService.getScriptCache();
  var idx = parseInt(cache.get("cdc_key_idx") || "0", 10);
  if (isNaN(idx) || idx < 0) idx = 0;
  cache.put("cdc_key_idx", String((idx + 1) % keys.length), 3600);

  var now = Date.now();
  var ready = [];
  var cooling = [];
  for (var step = 0; step < keys.length; step++) {
    var ki = (idx + step) % keys.length;
    var cd = parseInt(cache.get("cdc_cd_" + ki) || "0", 10);
    if (!cd || cd <= now) ready.push(ki);
    else cooling.push(ki);
  }
  return ready.concat(cooling);
}

function markKeyCooldown_(ki, sec) {
  var cache = CacheService.getScriptCache();
  cache.put("cdc_cd_" + ki, String(Date.now() + sec * 1000), sec + 5);
}

function handleTts_(req, keys) {
  var cleanText = cleanSinhalaForTts_(req.text || "");
  if (!cleanText) return jsonOut_({ ok: false, error: "Missing text for TTS." });

  var voiceName = String(req.voiceName || req.voice || "Kore").trim() || "Kore";
  var stylePrompt = String(req.stylePrompt || DEFAULT_TTS_STYLE).trim();
  if (/^Read the following/i.test(stylePrompt)) {
    stylePrompt = DEFAULT_TTS_STYLE;
  }

  var reqModel = String(req.model || "gemini-3.8-flash-tts").trim();
  if (reqModel === "gemini-2.5-flash-preview-tts" || reqModel === "gemini-2.5-flash-tts") {
    reqModel = "gemini-3.8-flash-tts";
  } else if (reqModel === "gemini-2.5-pro-preview-tts" || reqModel === "gemini-2.5-pro-tts") {
    reqModel = "gemini-3.8-flash-tts";
  }
  var fallbackModel = reqModel === "gemini-3.8-flash-tts" ? "gemini-3.8-flash-lite-tts" : "gemini-3.8-flash-tts";

  var partWithStyle = { text: cleanText };
  if (stylePrompt) {
    partWithStyle.speechMetadata = { style: stylePrompt };
  }
  var payloadWithStyle = JSON.stringify({
    contents: [{ role: "user", parts: [partWithStyle] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceName }
        }
      }
    }
  });
  var payloadPlain = JSON.stringify({
    contents: [{ role: "user", parts: [{ text: cleanText }] }],
    generationConfig: {
      responseModalities: ["AUDIO"],
      speechConfig: {
        voiceConfig: {
          prebuiltVoiceConfig: { voiceName: voiceName }
        }
      }
    }
  });

  var order = pickKeyOrder_(keys);
  var lastErr = "TTS failed";

  for (var i = 0; i < order.length; i++) {
    var ki = order[i];
    var apiKey = keys[ki];
    var endpoints = [
      {
        id: "aistudio:" + reqModel,
        model: reqModel,
        url: "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(reqModel) + ":generateContent?key=" + encodeURIComponent(apiKey),
        headers: {}
      },
      {
        id: "aistudio:" + fallbackModel,
        model: fallbackModel,
        url: "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(fallbackModel) + ":generateContent?key=" + encodeURIComponent(apiKey),
        headers: {}
      },
      {
        id: "vertex:" + reqModel,
        model: reqModel,
        url: "https://aiplatform.googleapis.com/v1/publishers/google/models/" + encodeURIComponent(reqModel) + ":generateContent",
        headers: { "x-goog-api-key": apiKey }
      }
    ];

    for (var eIdx = 0; eIdx < endpoints.length; eIdx++) {
      var ep = endpoints[eIdx];
      var bodies = stylePrompt ? [payloadWithStyle, payloadPlain] : [payloadPlain];
      for (var bIdx = 0; bIdx < bodies.length; bIdx++) {
        try {
          var res = UrlFetchApp.fetch(ep.url, {
            method: "post",
            contentType: "application/json",
            headers: ep.headers,
            payload: bodies[bIdx],
            muteHttpExceptions: true
          });
          var code = res.getResponseCode();
          if (code === 429) {
            markKeyCooldown_(ki, 25);
            lastErr = "Key #" + (ki + 1) + " rate-limited (HTTP 429)";
            eIdx = endpoints.length;
            break;
          }
          if (code === 400 && bIdx === 0 && bodies.length > 1) {
            lastErr = "Key #" + (ki + 1) + " " + ep.id + " HTTP 400 (retrying without speechMetadata)";
            continue;
          }
          if (code >= 400) {
            lastErr = "Key #" + (ki + 1) + " " + ep.id + " HTTP " + code;
            break;
          }
          var data = JSON.parse(res.getContentText() || "{}");
          var parts = (((data.candidates || [])[0] || {}).content || {}).parts || [];
          var audioPart = null;
          for (var p = 0; p < parts.length; p++) {
            if (parts[p] && parts[p].inlineData && parts[p].inlineData.data) {
              audioPart = parts[p].inlineData;
              break;
            }
          }
          if (!audioPart) {
            lastErr = "Key #" + (ki + 1) + " " + ep.id + " returned empty audio";
            break;
          }
          return jsonOut_({
            ok: true,
            audioBase64: audioPart.data,
            mimeType: audioPart.mimeType || "audio/wav",
            model: ep.model,
            voiceName: voiceName,
            usedSpeechMetadata: bIdx === 0 && Boolean(stylePrompt),
            keyIndex: ki + 1
          });
        } catch (fetchErr) {
          lastErr = "Key #" + (ki + 1) + " " + ep.id + ": " + String(fetchErr);
          break;
        }
      }
    }
  }

  return jsonOut_({ ok: false, error: lastErr });
}

function handleText_(req, keys) {
  var prompt = String(req.prompt || "").trim();
  if (!prompt) return jsonOut_({ ok: false, error: "Missing prompt." });

  var reqModel = String(req.model || "gemini-3.5-flash-lite").trim();
  var models = [reqModel];
  if (models.indexOf("gemini-3.5-flash-lite") === -1) models.push("gemini-3.5-flash-lite");
  if (models.indexOf("gemini-3.5-flash") === -1) models.push("gemini-3.5-flash");

  var bodyStr = JSON.stringify({
    contents: [{ role: "user", parts: [{ text: prompt }] }],
    generationConfig: { temperature: typeof req.temperature === "number" ? req.temperature : 0.25 }
  });
  var order = pickKeyOrder_(keys);
  var lastErr = "Text generation failed";

  for (var i = 0; i < order.length; i++) {
    var ki = order[i];
    var apiKey = keys[ki];
    for (var m = 0; m < models.length; m++) {
      var gm = models[m];
      var url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodeURIComponent(gm) + ":generateContent?key=" + encodeURIComponent(apiKey);
      try {
        var res = UrlFetchApp.fetch(url, {
          method: "post",
          contentType: "application/json",
          payload: bodyStr,
          muteHttpExceptions: true
        });
        var code = res.getResponseCode();
        if (code === 429) {
          markKeyCooldown_(ki, 25);
          lastErr = "Key #" + (ki + 1) + " rate-limited (HTTP 429)";
          break;
        }
        if (code >= 400) {
          lastErr = "Key #" + (ki + 1) + " " + gm + " HTTP " + code;
          continue;
        }
        var data = JSON.parse(res.getContentText() || "{}");
        var parts = (((data.candidates || [])[0] || {}).content || {}).parts || [];
        var outText = [];
        for (var p = 0; p < parts.length; p++) {
          if (parts[p] && parts[p].text) outText.push(parts[p].text);
        }
        if (outText.length) {
          return jsonOut_({ ok: true, text: outText.join(NL), model: gm, keyIndex: ki + 1 });
        }
      } catch (fetchErr) {
        lastErr = "Key #" + (ki + 1) + " " + gm + ": " + String(fetchErr);
      }
    }
  }
  return jsonOut_({ ok: false, error: lastErr });
}
