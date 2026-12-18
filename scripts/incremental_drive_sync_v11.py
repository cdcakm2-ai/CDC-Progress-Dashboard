"""
Any-Date Safe Incremental Google Drive Sync (v11.7) for Akmeemana CDC Progress Dashboard
- Supports new rows from ANY date (>= 2025-11-01), whether added to an existing sheet,
  a replaced sheet copy (old + new rows), a duplicate copy, or a brand-new sheet.
- Strictly preserves all existing cleaned v11.5 Sinhala records in js/data.js.
- Uses a persistent fingerprint registry (scripts/sync_seen_fingerprints.json).
  Duplicate ONLY if details + images match (user rule 2026-12-15), even if
  the date differs; same date / same title / shared photo alone is NOT one.
- AI Broadcast Polish (v5): polishes newest-first activities across the Dashboard with
  natural October-style Sinhala TV news headings, descriptions, PPTX subheadings,
  PPTX news lines (35-60 chars preferred, up to ~80 when needed to
  preserve essential facts), and spoken News Script clauses. Completeness
  over brevity: counts, beneficiaries, place, programme type and names in
  the source must never be dropped to make a line shorter (2026-12-17).
"""
import hashlib, json, os, re, time
from datetime import datetime
from io import BytesIO
from pathlib import Path
import pandas as pd
import requests

DRIVE_FOLDER_ID = "1jBY0y_QWiinEPXEpEU6OwesPmlIna33C"
KNOWN_SHEETS = [
    ("1JGjlJxPri48nzVyRgZS1hd8_VMF2t7rU0_KU-xEnYkk", "sheet_main_responses"),
    ("1H_bwTOUUGj_cpIZKfBxs74Omt0xIgtTVeWhaRA3G7WI", "sheet_august_copy_copy"),
    ("1hpi6sILX89-6WVCEOvopcb5MdfndJz6DK4LbnqzmP0g", "sheet_august_copy"),
    ("1zZFmJvE_TVQUXU7XtrTPEBhM6jzpd6stlj2Feyt6-Nk", "sheet_monthly_responses"),
    ("1U0pyKHbVHDFyOwW82hhXA4pNC4dYZ4Cp7a5t0IMujuw", "sheet_officers_monthly_responses"),
]
HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"}
FINGERPRINT_PATH = Path("scripts/sync_seen_fingerprints.json")

SINHALA_MONTHS = {
    1: "ජනවාරි", 2: "පෙබරවාරි", 3: "මාර්තු", 4: "අප්‍රේල්",
    5: "මැයි", 6: "ජූනි", 7: "ජූලි", 8: "අගෝස්තු",
    9: "සැප්තැම්බර්", 10: "ඔක්තෝම්බර්", 11: "නොවැම්බර්", 12: "දෙසැම්බර්",
}
SECTORS = [
    ("religious", "ආගමික හා සංස්කෘතික", "#f59e0b", ["පූජා", "බෝධි", "සිල්", "දාන", "පන්සල", "පෙරහැර", "පොසොන්", "වෙසක්", "කඨින", "ධර්ම", "පිරිත්", "ආගමික", "සංස්කෘතික", "බෞද්ධ", "දහම්"]),
    ("dengue", "ඩෙංගු මර්ධන", "#ef4444", ["ඩෙංගු", "මදුරු", "ධූමායන", "නිවාස පරීක්ෂා", "පරිශ්‍ර පරීක්ෂා"]),
    ("environment", "පරිසර හා ශ්‍රමදාන", "#10b981", ["ශ්‍රමදාන", "පිරිසිදු", "පරිසර", "කසළ", "කැලි", "තණකොළ", "රුක් රෝපණ", "පැල සිටුවීම", "ඇළ", "කාණු", "පවිත්‍ර"]),
    ("health", "සෞඛ්‍ය සායන", "#ec4899", ["සෞඛ්‍ය", "සායන", "වෛද්‍ය", "පිළිකා", "අක්ෂි", "දන්ත", "ලේ දන්", "පෝෂණ", "මව්වරු", "ප්‍රතිශක්ති"]),
    ("education", "අධ්‍යාපන/ළමා/ක්‍රීඩා", "#159C91", ["පාසල්", "ළමා", "පුස්තකාල", "ක්‍රීඩා", "පෙරපාසල්", "ශිෂ්‍ය", "පොත්", "අධ්‍යාපන", "තරග", "බක්මහ", "අවුරුදු"]),
    ("agriculture", "කෘෂිකාර්මික/ගෙවතු", "#84cc16", ["ගෙවතු", "කෘෂි", "වගා", "කරාබු", "පැල බෙදා", "පොහොර", "බීජ", "ගොවි", "කුඹුරු"]),
    ("livelihood", "ස්වයං රැකියා/ජීවනෝපාය", "#8b5cf6", ["ස්වයං රැකියා", "ජීවනෝපාය", "ව්‍යවසාය", "අත්කම්", "මැහුම්", "පුහුණු", "වෙළඳ", "ප්‍රදර්ශන"]),
    ("infrastructure", "යටිතල පහසුකම්", "#3b82f6", ["මාර්ග", "පාර", "සෝලාර්", "විදුලි පහන", "පාලම", "බෝක්කු", "ජල", "ගොඩනැගිලි", "බැකෝ", "කොන්ක්‍රීට්", "ඉදිකිරීම්"]),
    ("welfare", "සමාජ සුභසාධන", "#06b6d4", ["සුභසාධන", "වැඩිහිටි", "වියළි ආහාර", "ආධාර", "පරිත්‍යාග", "නිවාස ආධාර", "ආබාධිත", "විශේෂ කෙයාර්"]),
    ("awareness", "ප්‍රජා දැනුවත් කිරීම්", "#6366f1", ["දැනුවත්", "රැස්වීම", "සභාව", "සම්මන්ත්‍රණ", "වැඩමුළු", "සාකච්ඡා"]),
]
SPELLING_FIXES = [
    ("මර්දන", "මර්ධන"), ("කරාබු පැල", "කරාබු නැටි පැල"), ("තණකොල", "තණකොළ"),
    ("සෝලාර් ලයිට්", "සෝලාර් විදුලි පහන (Solar Light)"), ("ශ්‍රමදානයකි", "ශ්‍රමදානයක්"),
    ("පවත්වීම", "පැවැත්වීම"), ("ලබාදීම", "ලබා දීම"),
]

def load_canonical_data(js_path):
    text = js_path.read_text(encoding="utf-8")
    m = re.search(r"window\.PSS_DATA\s*=\s*(\{[\s\S]*\})\s*;?\s*$", text)
    if not m:
        raise ValueError("Could not parse window.PSS_DATA from js/data.js")
    return json.loads(m.group(1)), text[:m.start(1)], text[m.end(1):]

def clean_sinhala(text):
    s = re.sub(r"\s+", " ", str(text or "").strip())
    s = re.sub(r"\b0\d{2}[-\s]?\d{7}\b", "", s)
    s = re.sub(r"\b\+94\d{9}\b", "", s)
    for bad, good in SPELLING_FIXES:
        s = s.replace(bad, good)
    return s.strip()

def classify_sector(text):
    m_cat = re.match(r"^\s*\[([^\]]+)\]", str(text or ""))
    if m_cat:
        explicit = m_cat.group(1).strip()
        for sid, name_si, color, _ in SECTORS:
            if explicit == name_si or explicit in name_si or name_si in explicit:
                return sid, name_si, color
    t = re.sub(r"ශ්‍රමදාන\S*", "", str(text or "").lower())
    for sid, name_si, color, keywords in SECTORS:
        if any(k in t for k in keywords):
            return sid, name_si, color
    return "awareness", "ප්‍රජා දැනුවත් කිරීම්", "#6366f1"

def extract_drive_ids(cell_val):
    if pd.isna(cell_val):
        return []
    s = str(cell_val)
    ids = []
    for pat in [r"[?&]id=([a-zA-Z0-9_-]{25,})", r"/file/d/([a-zA-Z0-9_-]{25,})", r"/d/([a-zA-Z0-9_-]{25,})"]:
        for fid in re.findall(pat, s):
            if fid not in ids:
                ids.append(fid)
    return ids

def parse_date(val):
    if pd.isna(val):
        return ""
    if isinstance(val, (datetime, pd.Timestamp)):
        return val.strftime("%Y-%m-%d")
    s = str(val).strip()
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%m/%d/%Y", "%Y/%m/%d", "%d-%m-%Y", "%Y.%m.%d"):
        try:
            return datetime.strptime(s[:10], fmt).strftime("%Y-%m-%d")
        except Exception:
            pass
    try:
        dt = pd.to_datetime(s, errors="coerce")
        if pd.notna(dt):
            return dt.strftime("%Y-%m-%d")
    except Exception:
        pass
    return ""

def norm_key(text):
    return re.sub(r"[^0-9a-zA-Z\u0D80-\u0DFF]+", "", str(text or "").lower())

def row_fingerprint(gn, act_date, raw_desc):
    raw = f"{norm_key(gn)}|{act_date}|{norm_key(raw_desc)[:120]}"
    return hashlib.sha1(raw.encode("utf-8")).hexdigest()[:16]

def strict_fingerprint(gn, raw_desc, photo_ids):
    # Date is deliberately excluded: the same programme is sometimes sent on
    # two different dates. Duplicate = same GN + same details + same images.
    raw = f"{norm_key(gn)}|{norm_key(raw_desc)}|{','.join(sorted(photo_ids or []))}"
    return hashlib.sha1(raw.encode("utf-8")).hexdigest()[:16]

def token_overlap(a, b):
    ta = set(re.findall(r"[0-9a-zA-Z\u0D80-\u0DFF]{2,}", str(a or "").lower()))
    tb = set(re.findall(r"[0-9a-zA-Z\u0D80-\u0DFF]{2,}", str(b or "").lower()))
    if not ta or not tb:
        return 0.0
    return len(ta & tb) / max(1, min(len(ta), len(tb)))

# Boilerplate shared by many submissions (resource person / thanks / attendance)
# must not make two DIFFERENT programmes on the same GN+date look like duplicates
# (2026-12-15: බලශක්ති programme dropped because it shared resource-person text
# with the මිලකරණය programme). Compare only the core programme title text.
def core_desc(text):
    t = re.sub(r"^\s*\[[^\]]+\]\s*", "", str(text or ""))
    t = re.split(r"සම්පත් දායකත්වය|විශේෂ ස්තූතිය|සහභාගීත්වය|ගෞරවණීය|ස්තූතිය\s*-", t)[0]
    return t.strip()

def is_duplicate_desc(new_desc, existing_text):
    return token_overlap(core_desc(new_desc), core_desc(existing_text)) >= 0.35

# User rule (2026-12-15): same day does NOT make a duplicate, and the same
# programme is sometimes sent on two different dates. Duplicate ONLY if
# details + images match (date may differ). Different photos OR different
# details => keep both programmes.
def is_exact_duplicate(new_desc, photo_ids, existing_acts, gn='', act_date=''):
    new_photos = set(photo_ids or [])
    for ex in existing_acts or []:
        ex_photos = {p.get("driveFileId") for p in ex.get("photos", []) if p.get("driveFileId")}
        ex_text = f"{ex.get('title', '')} {ex.get('description', '')}"
        if new_photos:
            # Images must be the exact same set AND details near-identical.
            if new_photos == ex_photos and is_duplicate_desc(new_desc, ex_text):
                return True
            # HARD GUARD (2026-12-15): exact photo set + same GN + same date
            # is the same programme, whatever the text or registry says.
            if (new_photos == ex_photos and gn and act_date and norm_key(ex.get('gnDivision', '')) == norm_key(gn) and str(ex.get('date', '')) == str(act_date)):
                return True
        else:
            # No images on either side: details must be identical.
            if not ex_photos and norm_key(core_desc(new_desc)) == norm_key(core_desc(ex_text)):
                return True
    return False


_SI_NUM_WORDS = {"දහ අට": "18", "දහඅට": "18", "අටළොස්": "18", "දහය": "10", "විස්ස": "20", "තිහ": "30", "හතළිහ": "40", "පනහ": "50", "සියය": "100"}
def _numbers_in(text):
    t = str(text or "")
    nums = set(re.findall(r"\d+", t))
    for w, n in _SI_NUM_WORDS.items():
        if w in t:
            nums.add(n)
    return nums

def _content_tokens(text):
    stop = {"වැඩසටහන","වැඩසටහනක්","පැවැත්වුණා","ක්‍රියාත්මක","සාර්ථකව","දැනුවත්","කිරීම","පිළිබඳ","ජනතාව","ප්‍රජා","සංවර්ධන","සභාවේ","මෙහෙයවීමෙන්","අක්මීමන","ප්‍රාදේශීය","ලේකම්","කොට්ඨාසයේ","ග්‍රාම","නිලධාරී","වසමේ","මෙම","සඳහා","වෙනුවෙන්","ලබා","දීම","දුන්නා","කෙරුණා","වුණා","සහභාගීත්වයෙන්","සම්පත්","දායකත්වයෙන්","නිලධාරිතුමාගේ","නිලධාරීතුමියගේ","ස්තූතිය"}
    return {t for t in re.findall(r"[0-9a-zA-Z\u0D80-\u0DFF]{3,}", str(text or "").lower()) if t not in stop}

# Resubmission guard (2026-12-16, Jambuketiya): same GN + same date + same
# beneficiary/count number + >=3 shared content words = same programme sent
# again, even with different photos/wording. Genuinely different programmes
# same GN+date (Ihalagoda west Nov 3 / Nov 19) share no count number and
# fewer content words, so they are kept.
def is_resubmission_duplicate(new_desc, existing_acts, gn='', act_date=''):
    if not gn or not act_date:
        return False
    new_nums = _numbers_in(new_desc)
    if not new_nums:
        return False
    new_toks = _content_tokens(core_desc(new_desc))
    for ex in existing_acts or []:
        if norm_key(ex.get('gnDivision', '')) != norm_key(gn):
            continue
        if str(ex.get('date', '')) != str(act_date):
            continue
        ex_text = f"{ex.get('title', '')} {ex.get('description', '')}"
        if not (new_nums & _numbers_in(ex_text)):
            continue
        if len(new_toks & _content_tokens(ex_text)) >= 3:
            return True
    return False

def discover_drive_sheets():
    sheets = list(KNOWN_SHEETS)
    known_ids = {s[0] for s in sheets}
    try:
        r = requests.get(f"https://drive.google.com/embeddedfolderview?id={DRIVE_FOLDER_ID}", headers=HEADERS, timeout=15)
        if r.ok:
            raw_ids = set(re.findall(r'id="entry-([a-zA-Z0-9_-]{25,})"', r.text) + re.findall(r"/spreadsheets/d/([a-zA-Z0-9_-]{25,})", r.text))
            for fid in sorted(raw_ids):
                if fid not in known_ids and fid != DRIVE_FOLDER_ID:
                    sheets.append((fid, f"sheet_dynamic_{fid[:8]}"))
                    known_ids.add(fid)
    except Exception as e:
        print(f"Drive folder discovery notice: {e}")
    return sheets

def match_gn(raw_gn, gn_map):
    rn = norm_key(raw_gn)
    if not rn:
        return ""
    if rn in gn_map:
        return gn_map[rn]
    for k, canonical in gn_map.items():
        if rn in k or k in rn:
            return canonical
    return ""


# --- Display-text cleanup + AI Broadcast Polish (v5) -------------------------
AI_POLISH_VERSION = 8  # v8 (2026-12-17): preserve-essential-facts prompt + validation; re-polishes newest-first in batches

def _core_title(act):
    t = str(act.get("titleSi") or act.get("title") or "").strip()
    if "—" in t:
        t = t.split("—", 1)[1].strip()
    t = re.sub(r"^\[[^\]]+\]\s*", "", t).strip()
    return t

def _trim_partial_tail(text):
    t = re.sub(r"\s+", " ", str(text or "")).strip()
    parts = t.split(" ")
    while len(parts) > 3 and re.search(
            r"(හා|සහ|සඳහා|වෙනුවෙන්|මගින්|මඟින්|පිළිබඳ|පිලිබඳ|යටතේ|තුළ|දී|වෙත|අතර|කරමින්|වෙමින්)$",
            parts[-1].strip(".,🌸")):
        parts.pop()
    return " ".join(parts).strip(" ,")

def clean_display_fields(act):
    """Deterministic cleanup for newly imported activities: align results with category,
    fill purpose, tidy truncated tails. Never invents facts."""
    cat = str(act.get("categorySi") or act.get("categoryNameSi") or act.get("sectorSi") or "").strip()
    core = _trim_partial_tail(_core_title(act))
    before = {k: act.get(k) for k in ("titleSi", "purposeSi", "actionsSi", "resultsSi")}
    if cat and not str(act.get("resultsSi") or "").strip():
        # Only fill an EMPTY results field. Never overwrite real result
        # facts (counts/beneficiaries) with a generic sentence.
        act["resultsSi"] = f"{cat} අංශය යටතේ වැඩසටහන ක්‍රියාත්මක වුණා."
    if core:
        act["purposeSi"] = _trim_partial_tail(re.sub(r"^\[[^\]]+\]\s*", "", str(act.get("purposeSi") or core)))
        act["actionsSi"] = _trim_partial_tail(re.sub(r"^\[[^\]]+\]\s*", "", str(act.get("actionsSi") or core)))
        gn = str(act.get("gnNameSi") or act.get("gnDivision") or "").strip()
        if gn and "—" in str(act.get("titleSi") or ""):
            act["titleSi"] = f"{gn} — {core}"
            act["title"] = act["titleSi"]
    return any(act.get(k) != v for k, v in before.items())

_GEMINI_KEY_STATE = {"idx": 0, "cooldown": {}, "mode": {}}

def _parse_gemini_keys(raw_keys):
    if not raw_keys:
        return []
    out = []
    seen = set()
    for part in re.split(r"[\r\n,;\s]+", str(raw_keys)):
        k = part.strip()
        if len(k) >= 16 and k not in seen:
            seen.add(k)
            out.append(k)
    return out

def _call_ai_json(prompt, api_key, model, base_url, gemini_key):
    content = None
    last_err = None
    keys = _parse_gemini_keys(gemini_key)
    if keys:
        m_norm = str(model or "").strip()
        if not m_norm or "gemini" not in m_norm.lower() or m_norm in ("gemini-2.5-flash", "gemini-2.0-flash", "gemini-2.5-flash-lite", "gemini-1.5-flash"):
            g_models = ["gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.6-flash", "gemini-flash-lite-latest", "gemini-flash-latest"]
        else:
            g_models = [m_norm]
            for fb in ("gemini-3.5-flash-lite", "gemini-3.5-flash", "gemini-3.6-flash", "gemini-flash-lite-latest", "gemini-flash-latest"):
                if fb not in g_models:
                    g_models.append(fb)
        body = {
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.25, "responseMimeType": "application/json"},
        }
        body_plain = {
            "contents": [{"role": "user", "parts": [{"text": prompt}]}],
            "generationConfig": {"temperature": 0.25},
        }
        max_tries = max(1, len(keys))
        for attempt in range(max_tries):
            now = time.time()
            chosen = -1
            soonest = 999999.0
            for step in range(len(keys)):
                ki = (_GEMINI_KEY_STATE["idx"] + step) % len(keys)
                until = _GEMINI_KEY_STATE["cooldown"].get(ki, 0.0)
                if until <= now:
                    chosen = ki
                    break
                soonest = min(soonest, until - now)
            if chosen == -1:
                time.sleep(min(20.0, max(1.0, soonest + 0.5)))
                chosen = _GEMINI_KEY_STATE["idx"] % len(keys)
            k = keys[chosen]
            _GEMINI_KEY_STATE["idx"] = (chosen + 1) % len(keys)

            pref = _GEMINI_KEY_STATE["mode"].get(chosen)
            modes = ["aistudio", "vertex_v1"]
            if pref in modes:
                modes = [pref] + [m for m in modes if m != pref]
            pref_model = _GEMINI_KEY_STATE.get("model", {}).get(chosen)
            run_models = ([pref_model] + [gm for gm in g_models if gm != pref_model]) if pref_model in g_models else g_models

            rate_limited = False
            for md in modes:
                for gm in run_models:
                    if md == "vertex_v1":
                        url = f"https://aiplatform.googleapis.com/v1/publishers/google/models/{gm}:generateContent"
                        hdrs = {"Content-Type": "application/json", "x-goog-api-key": k}
                    elif md == "vertex_v1b":
                        url = f"https://aiplatform.googleapis.com/v1beta1/publishers/google/models/{gm}:generateContent"
                        hdrs = {"Content-Type": "application/json", "x-goog-api-key": k}
                    else:
                        url = f"https://generativelanguage.googleapis.com/v1beta/models/{gm}:generateContent?key={k}"
                        hdrs = {"Content-Type": "application/json"}
                    try:
                        r = requests.post(url, headers=hdrs, json=body, timeout=60)
                        if r.status_code == 400:
                            r = requests.post(url, headers=hdrs, json=body_plain, timeout=60)
                        if r.status_code == 429:
                            _GEMINI_KEY_STATE["cooldown"][chosen] = time.time() + (25.0 if len(keys) > 1 else 15.0)
                            last_err = RuntimeError(f"Gemini key #{chosen + 1} HTTP 429")
                            rate_limited = True
                            break
                        if r.status_code in (401, 403) and md.startswith("vertex"):
                            last_err = RuntimeError(f"Gemini {md}/{gm} HTTP {r.status_code}")
                            break
                        if r.status_code in (400, 401, 403, 404, 503):
                            last_err = RuntimeError(f"Gemini {md}/{gm} HTTP {r.status_code}")
                            continue
                        r.raise_for_status()
                        parts = r.json().get("candidates", [{}])[0].get("content", {}).get("parts", [])
                        txt_parts = [pt.get("text", "") for pt in parts if pt.get("text")]
                        if txt_parts:
                            content = "\n".join(txt_parts)
                            _GEMINI_KEY_STATE["mode"][chosen] = md
                            _GEMINI_KEY_STATE.setdefault("model", {})[chosen] = gm
                            break
                    except Exception as e:
                        last_err = e
                if content is not None or rate_limited:
                    break
            if content is not None:
                break
    if content is None and api_key:
        r = requests.post(
            base_url.rstrip("/") + "/chat/completions",
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            json={"model": model if "gemini" not in str(model or "").lower() else "gpt-4o-mini", "temperature": 0.25, "messages": [{"role": "user", "content": prompt}]},
            timeout=60,
        )
        r.raise_for_status()
        content = r.json()["choices"][0]["message"]["content"]
    if content is None:
        if last_err:
            raise last_err
        return None
    m = re.search(r"\{[\s\S]*\}", content)
    return json.loads(m.group(0)) if m else None

def _to_written_news_style(text):
    """Short written TV-news style (2026-12-16): nominal endings
    (කිරීම/දීම/පැවැත්වීම), never spoken පැවැත්වුණා/කළා/දුන්නා/වුණා."""
    t = re.sub(r"\s+", " ", str(text or "")).strip().rstrip(".!?")
    t = re.sub(r"^[✦●•\-–—\s]+", "", t)
    t = t.replace("යේදී ", "යේ ").replace("සාර්ථකව ", "")
    t = re.sub(r"^සිදුකළ\s+", "", t)
    rules = [(r"පැවැත්වුණා$", "පැවැත්වීම"), (r"පැවැත්වුවා$", "පැවැත්වීම"),
             (r"පැවැත්විණි$", "පැවැත්වීම"), (r"පවත්වන ලදී$", "පැවැත්වීම"),
             (r"ලබා දුන්නා$", "ලබා දීම"), (r"බෙදා දුන්නා$", "බෙදා දීම"),
             (r"පිරිසිදු කළා$", "පිරිසිදු කිරීම"), (r"සමාලෝචනය කළා$", "සමාලෝචනය"),
             (r"විවෘත කෙරුණා$", "විවෘත කිරීම"), (r"සංවිධානය කෙරුණා$", "සංවිධානය කිරීම"),
             (r"ආරම්භ කෙරුණා$", "ආරම්භ කිරීම"), (r"ක්‍රියාත්මක වුණා$", "ක්‍රියාත්මක කිරීම"),
             (r"\sසිදු කළා$", ""), (r"\sසිදු කෙරුණා$", ""),
             (r"කරන ලදී$", "කිරීම"), (r"කෙරුණා$", "කිරීම"), (r"කළා$", "කිරීම"),
             (r"දුන්නා$", "දීම"), (r"පිරිනැමුණා$", "පිරිනැමීම"),
             (r"ලැබුණා$", "ලැබීම"), (r"වුණා$", "වීම"),
             (r"වැඩසටහනක් පැවැත්වීම$", "වැඩසටහන"), (r"වැඩසටහන පැවැත්වීම$", "වැඩසටහන"),
             (r"පුහුණුවක් පැවැත්වීම$", "පුහුණුව"), (r"සායනයක් පැවැත්වීම$", "සායනය"),
             (r"දේශනාවක් පැවැත්වීම$", "දේශනාව"),
             (r"ශ්‍රමදානයක් ක්‍රියාත්මක කිරීම$", "ශ්‍රමදානය"),
             (r"ශ්‍රමදානයකින්$", "ශ්‍රමදානයකින් පිරිසිදු කිරීම"),
             (r"දැනුවත්$", "දැනුවත් කිරීම"), (r"ලබා$", "ලබා දීම"), (r"බෙදා$", "බෙදා දීම"),
             (r"විවෘත කර සුබ පැතීම$", "විවෘත කිරීම")]
    for pat, rep in rules:
        t = re.sub(pat, rep, t)
    words = t.split(" ")
    dangling = r"(කින්|දී|සඳහා|වෙත|පිළිබඳ|පිලිබඳ|අතර|කරමින්|වෙමින්|මගින්|මඟින්|යටතේ|තුළ|හා|සහ|වෙනුවෙන්|උදෙසා|ගැන|ආකාරය)$"
    while len(words) > 3 and re.search(dangling, words[-1]):
        words.pop()
    t = " ".join(words)
    for pat, rep in rules:
        t = re.sub(pat, rep, t)
    return t.strip()

NEWS_LINE_PREFERRED_CHARS = 60
NEWS_LINE_MAX_CHARS = 80  # may exceed 60 to preserve essential facts; builder shrinks font / crawl

_BENEFICIARY_NOUNS = ("ප්‍රතිලාභී", "සාමාජික", "ශිල්පී", "ගොවි", "සිසු", "ශිෂ්‍ය",
                      "දරුව", "ළම", "මව්වරු", "වැඩිහිටි", "කාන්තා", "තරුණ",
                      "ප්‍රදේශවාසී", "ජනතාව", "පිරිස", "දෙනෙකු", "දෙනෙක්", "දෙනා")

def _essential_numbers(texts, gn="", date_str=""):
    """Counts/quantities in the source that must survive polishing.
    Excludes the division number, the activity date parts and 4-digit
    years (the builder speaks division/date itself)."""
    exclude = set()
    m = re.search(r"\d+", str(gn or ""))
    if m:
        exclude.add(m.group(0))
    if len(str(date_str or "")) >= 10:
        exclude.update({str(date_str)[0:4], str(int(str(date_str)[5:7])),
                        str(int(str(date_str)[8:10]))})
    out = []
    for t in texts:
        for n in re.findall(r"\d+(?:[.,]\d+)?", str(t or "")):
            n = n.replace(",", "")
            if n in exclude or (len(n) == 4 and n.isdigit() and 1900 <= int(n) <= 2100):
                continue
            if n not in out:
                out.append(n)
        # Counts written as words (ප්‍රදේශවාසීන් විස්සක්) are essential too.
        for w in ("එකක්", "දෙකක්", "තුනක්", "හතරක්", "පහක්", "හයක්",
                  "හතක්", "අටක්", "නවයක්", "දහයක්", "එකොළහක්", "දොළහක්",
                  "විස්සක්", "තිහක්", "හතළිහක්", "පනහක්", "හැටක්",
                  "සියයක්", "දෙසියයක්"):
            if w in str(t or "") and w not in out:
                out.append(w)
    return out

def _missing_numbers(text, numbers):
    have = {n.replace(",", "") for n in re.findall(r"\d+(?:[.,]\d+)?", str(text or ""))}
    return [n for n in numbers
            if n not in have and not (not n[0].isdigit() and n in str(text or ""))]

def _is_incomplete_phrase(text):
    t = str(text or "").strip().rstrip(".!?")
    if len(t) < 15:
        return True
    return bool(re.search(
        r"(කින්|දී|සඳහා|වෙත|පිළිබඳ|පිලිබඳ|අතර|කරමින්|වෙමින්|මගින්|මඟින්|"
        r"යටතේ|තුළ|හා|සහ|වෙනුවෙන්|උදෙසා|ගැන|ගේ|වන්ගේ|යන්ගේ|ලබා|බෙදා|"
        r"දැනුවත්|විවෘත|ආරම්භ|පිරිසිදු|සිදු|කර)$", t))

def _short_written_news_line(text, essential_numbers=None):
    """Written TV-news nominal phrase, 35-60 chars preferred and up to
    ~80 when needed. Completeness over brevity (2026-12-17): never drop
    a beneficiary/count clause and never keep only the tail (that dropped
    the subject and the count, e.g. 'අගාවුඩ් පැළ 23ක් ... බෙදා දීම'
    became '... පැළ ලබා'). Only filler wording is compressed; if the
    complete phrase is still long it is returned whole and the PPTX
    builder fits it by font size so the crawl ends inside the slide."""
    essential_numbers = essential_numbers or []
    t = _to_written_news_style(text)
    if len(t) <= NEWS_LINE_MAX_CHARS:
        return t
    # Compress verbose filler only; no clause is removed.
    t = t.replace(" විශේෂ ", " ")
    for pat, rep_ in [(r"නිවැරදිව සිදු කරන ආකාරය පිළිබඳ\s*", "පිළිබඳ "),
                      (r"සිදු කරන ආකාරය පිළිබඳ\s*", "පිළිබඳ "),
                      (r"කරන ආකාරය පිළිබඳ\s*", "පිළිබඳ ")]:
        t = re.sub(pat, rep_, t)
    t = _to_written_news_style(t)
    if len(t) <= NEWS_LINE_MAX_CHARS:
        return t
    # No clause is dropped here: a leading agent/beneficiary clause
    # carries the organiser/beneficiary name, and tail-only keeping
    # dropped the subject/count. Both changed the meaning.
    return t  # complete meaning wins; builder fits font/crawl

def _repair_incomplete_ending(text):
    return _short_written_news_line(text)

def _repair_subheading(text):
    t = _to_written_news_style(text)
    for pat, rep in [(r"දැනුවත්$", "දැනුවත් කිරීම"), (r"ලබා$", "ලබා දීම"),
                     (r"බෙදා$", "බෙදා දීම"), (r"විවෘත$", "විවෘත කිරීම"),
                     (r"ආරම්භ$", "ආරම්භ කිරීම"), (r"පිරිසිදු$", "පිරිසිදු කිරීම"),
                     (r"සිදු$", "සිදු කිරීම")]:
        if re.search(pat, t):
            t = re.sub(pat, rep, t)
            break
    return re.sub(r"\s+(හා|සහ|සඳහා|වෙනුවෙන්|මගින්|මඟින්|පිළිබඳ|පිලිබඳ|යටතේ|තුළ|දී|කරමින්|වෙමින්|කින්|වෙත|අතර)$", "", t).strip()

def _fuller_original_sentence(act, numbers):
    """Fullest original sentence holding the essential numbers, used as
    fallback when the AI clause/news line dropped one. Source text only;
    nothing is invented."""
    best = ""
    for key in ("descriptionSi", "actionsSi", "purposeSi", "resultsSi", "titleSi"):
        raw = re.sub(r"\s+", " ", str(act.get(key) or "")).strip()
        if "—" in raw and key == "titleSi":
            raw = raw.split("—", 1)[1].strip()
        for sent in re.split(r"(?<=[.!?])\s+", raw):
            sent = sent.strip()
            if len(sent) < 15:
                continue
            if numbers and _missing_numbers(sent, numbers):
                continue
            if len(sent) > len(best):
                best = sent
    return best

def _ai_polish_one(act, api_key, model, base_url, gemini_key):
    gn = str(act.get("gnNameSi") or act.get("gnDivision") or "").strip()
    date_str = str(act.get("date") or "")
    day_num = int(date_str[8:10]) if len(date_str) >= 10 and date_str[8:10].isdigit() else None
    month_num = int(date_str[5:7]) if len(date_str) >= 7 and date_str[5:7].isdigit() else None
    month_only_si = SINHALA_MONTHS.get(month_num, str(act.get("monthSi") or "").split()[-1] if act.get("monthSi") else "")
    payload = {
        "division": gn,
        "date": date_str,
        "monthSi": month_only_si,
        "day": day_num,
        "category": act.get("categorySi") or act.get("categoryNameSi"),
        "title": act.get("titleSi"),
        "description": act.get("descriptionSi"),
        "purpose": act.get("purposeSi"),
        "actions": act.get("actionsSi"),
        "results": act.get("resultsSi"),
        "photoCount": act.get("photoCount"),
        "venue": act.get("venueSi") or "",
        "participantCount": act.get("participantCount"),
        "participatingOfficers": act.get("participatingOfficersSi") or "",
    }
    prompt = (
        "ඔබ ශ්‍රී ලංකාවේ අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසයේ ප්‍රජා සංවර්ධන සභා (CDC) රූපවාහිනී ප්‍රවෘත්ති හා වාර්තා සංස්කාරකවරයෙකි. "
        "පහත වැඩසටහන් දත්ත සම්පූර්ණ, ස්වභාවික, ලස්සන, පැහැදිලි සිංහලෙන් පහත JSON ක්ෂේත්‍ර 8ටම සකසන්න. ඔබ කරන්නේ ඇති කරුණු නැවත ලිවීම (polish) පමණි; අලුත් නම්, ස්ථාන, දින හෝ අංක කිසිවිටෙක හදන්න එපා.\n"
        "අත්‍යවශ්‍ය කරුණු රැකීමේ නීතිය (සියල්ලටම වඩා වැදගත්): ලිවීමට පෙර මුල් දත්තවල ඇති අත්‍යවශ්‍ය කරුණු ලැයිස්තුව හිතින් හදාගන්න — (අ) වැඩසටහනේ වර්ගය/සිදු කළ දේ, (ආ) ලබා දුන්/බෙදා දුන් දේ හෝ වැඩ කළ ස්ථානයේ නම, (ඇ) සෑම අංකයක්ම (ප්‍රතිලාභීන්/සහභාගී වූවන්/භාණ්ඩ ගණන, මුදල, දුර, කාලය), (ඈ) ප්‍රතිලාභීන් කවුද (මැහුම් ශිල්පීන්, ගොවීන්, සිසුන්, සාමාජිකයින් වැනි), (ඉ) ස්ථානය/මාර්ගය/ආයතනයේ නම, (ඊ) සංවිධායකයන්ගේ හෝ පුද්ගලයන්ගේ නම්, (උ) දිනය (ක්ෂේත්‍රයේ ඉඩ ඇති තැන පමණක්). "
        "venue, participantCount, participatingOfficers යන ක්ෂේත්‍රවල කරුණු ඇත්නම් ඒවාද අත්‍යවශ්‍ය කරුණුය: ස්ථානය සහ සහභාගී වූ සංඛ්‍යාව descriptionSi සහ newsScriptClauseSi යන දෙකෙහිම අනිවාර්යයෙන්ම තිබිය යුතුය, සහභාගී වූ සංඛ්‍යාව pptxNewsLineSi එකෙහිද තිබිය යුතුය, සහභාගී වූ නිලධාරීන් ඇත්නම් descriptionSi සහ newsScriptClauseSi එකෙහි සඳහන් කරන්න. "
        "මේ කරුණු එකක්වත් කෙටි කිරීමට කියා අත්හරින්න එපා; කෙටි බවට වඩා සම්පූර්ණ අර්ථය වැදගත්ය. මුල් දත්තයේ ඇති සෑම අංකයක්ම descriptionSi සහ newsScriptClauseSi යන දෙකෙහිම තිබිය යුතුය; ප්‍රතිලාභීන්ගේ/භාණ්ඩවල/සහභාගී වූවන්ගේ ගණන pptxNewsLineSi එකෙහිද තිබිය යුතුය. අවසානයේ JSON දීමට පෙර, මුල් දත්තයේ සෑම අංකයක්ම හා නමක්ම ඔබේ ලියවිල්ලේ තිබේද කියා නැවත පරීක්ෂා කරන්න; නැති නම් ඒ කොටස නැවත ලියන්න.\n"
        "1. titleSi: \"{වසම} — {සම්පූර්ණ කෙටි මාතෘකාව}\" (\"—\" ට පසුව වචන 3-8ක්; මාතෘකාවේ වැඩසටහනම හා එහි ප්‍රධාන දේ නම් කරන්න; මුල් මාතෘකාවේ ගණනක්/ප්‍රතිලාභී පිරිසක් ඇත්නම් එය රකින්න; 'සහය දැක්වීම' වැනි වචන මාතෘකාවට දාන්න එපා; කිසිවිටෙක බාගෙට කැපුණු වචන නොමැතිව).\n"
        "2. descriptionSi: වාක්‍ය 1-3ක ස්වභාවික ශ්‍රී ලංකා රූපවාහිනී ප්‍රවෘත්ති සාරාංශය. වැඩසටහනේ වර්ගය, ස්ථානය, ප්‍රතිලාභීන් හා සෑම අංකයක්ම ඇතුළත් කරන්න. "
        "සියලුම වාක්‍ය කතා කරන භාශාවෙන්ම ලියන්න; ලියන භාශාවේ ක්‍රියාපද (විණි, විය, ලදී, කෙරුණි වැනි) භාවිතා නොකර වුණා, කළා, දුන්නා, කෙරුණා වැනි කතා කරන අවසාන ක්‍රියාපද යොදන්න. සෑම වැඩසටහනකටම 'සිදු කෙරුණා' කියා එකම විදියට අවසන් නොකර, වැඩසටහනේ ස්වභාවයට ගැලපෙන ලෙස වෙනස් ලස්සන අවසාන ක්‍රියාපද භාවිතා කරන්න "
        "(උදා: පැවැත්වුණා, ක්‍රියාත්මක වුණා, සංවිධානය කෙරුණා, විවෘත කෙරුණා, පිරිනැමුණා, බෙදා දුන්නා, ලබා දුන්නා, ආරම්භ කෙරුණා). 'සාර්ථකව' යන වචනය සෑම වැඩසටහනකටම දාන්න එපා. "
        "(විස්තරය තුළ අංශයේ නම හෝ 'අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසයේ' යන පෙරවදන ලියන්න එපා).\n"
        "3. purposeSi: වැඩසටහනේ අරමුණ කෙටි සම්පූර්ණ වාක්‍යයකින් (ප්‍රතිලාභීන් කවුද කියා ඇත්නම් එය රකින්න).\n"
        "4. actionsSi: සිදු කළ ප්‍රධාන ක්‍රියාකාරකම සම්පූර්ණ වාක්‍යයකින් (ගණන, භාණ්ඩය, ස්ථානය ඇත්නම් ඒවා රකින්න).\n"
        "5. resultsSi: අංශයට ගැලපෙන කෙටි ප්‍රතිඵල වාක්‍යයක් (අංශයේ නම ඇතුළත්ව; මුල් ප්‍රතිඵලයේ ඇති ගණන්/කරුණු අත්නොහරින්න).\n"
        "6. pptxSubheadingSi: PowerPoint රතු පටියට ගැලපෙන උපමාතෘකාව — වැඩසටහන කුමක්ද කියා සම්පූර්ණයෙන් නම් කරන්න (අකුරු 12-40ක්, වචන 2-6ක්, උදා: \"දූව වත්ත මාර්ගය ශ්‍රමදානය\", \"මහන මැෂින් ලබා දීම\", \"ගෙවතු වගා දැනුවත් කිරීම\"). ප්‍රධාන භාණ්ඩයේ/ස්ථානයේ නම අත්හරින්න එපා. සම්පූර්ණ වචන පමණක්; කතා කරන භාශාවේ අවසානයක් (පැවැත්වුණා/කළා) නොතබන්න.\n"
        "7. pptxNewsLineSi: PowerPoint පහළ සුදු ප්‍රවෘත්ති තීරුවට (News Ticker) රූපවාහිනී ප්‍රවෘත්ති නාලිකා විලාසයේ කෙටි ලිඛිත (ලියන භාශාවේ) ප්‍රවෘත්ති පේළිය (අකුරු 35-60ක් වඩාත් සුදුසුය; නමුත් ගණන, ප්‍රතිලාභීන් හෝ ප්‍රධාන දේ රැකීමට අවශ්‍ය නම් අකුරු 80ක් දක්වා දිගු වුවද කමක් නැත — ගණනක් හෝ ප්‍රතිලාභී පිරිස අත්හැර කෙටි කරන්න එපා; අර්ථවත් සම්පූර්ණ නාමික පදයක්, තිතක් නොමැතිව, ✦ සලකුණ නොමැතිව, වසම හෝ දිනය නැවත නොලියා, උදා: \"දූව වත්ත මාර්ගය ශ්‍රමදානයකින් පිරිසිදු කිරීම\", \"මැහුම් ශිල්පීන් 18 දෙනෙකුට මහන මැෂින් ප්‍රදානය\", \"ගෙවතු වගාව පිළිබඳ දැනුවත් කර අගාවුඩ් පැළ 23ක් බෙදා දීම\"). කිසිවිටෙක කතා කරන භාශාවෙන් ලියන්න එපා: 'පැවැත්වුණා', 'කළා', 'දුන්නා', 'වුණා', 'කෙරුණා' වැනි කතා කරන අවසානයක් නොතබා 'කිරීම', 'දීම', 'පැවැත්වීම', 'ප්‍රදානය', 'ශ්‍රමදානය', 'වැඩසටහන' වැනි ලිඛිත නාමික අවසානයක් තබන්න. බාගෙට කැපුණු වචනයකින් හෝ '...කින්', '...දී', '...සඳහා', '...වෙත', '...පිළිබඳ', 'දැනුවත්', 'ලබා' වැනි අසම්පූර්ණ අවසානයකින් කිසිවිටෙක අවසන් කරන්න එපා.\n"
        "8. newsScriptClauseSi: ශ්‍රී ලංකා රූපවාහිනී ප්‍රවෘත්ති නිවේදකයා කියවන සම්පූර්ණ ස්වභාවික වාක්‍ය කොටස (වසමේ නම සහ දිනය නැවත නොලියා — ඒවා නිවේදනයේ මුලට වෙනම එක් වේ). මුල් දත්තයේ ඇති වැඩසටහනේ වර්ගය, ස්ථානය, ප්‍රතිලාභීන් කවුද, සෑම අංකයක්ම මෙහි අනිවාර්යයෙන්ම ඇතුළත් කරන්න; අර්ථය සම්පූර්ණ වීමට අවශ්‍ය නම් වාක්‍යය දිගු වුවද කමක් නැත (අකුරු 200ක් දක්වා). "
        "කිසිවිටෙක 'සිදු කෙරුණා' පමණක් නැවත නැවත යොදන්න එපා — ශ්‍රමදාන/සායන සඳහා 'පැවැත්වුණා' හෝ 'ක්‍රියාත්මක වුණා', විවෘත කිරීම් සඳහා 'විවෘත කෙරුණා', පරිත්‍යාග/බෙදාදීම් සඳහා 'බෙදා දුන්නා' හෝ 'පිරිනැමුණා', උත්සව/වැඩසටහන් සඳහා 'සංවිධානය කෙරුණා' ලෙස ස්වභාවිකව ලියන්න. 'සාර්ථකව' යන වචනය සෑම වැඩසටහනකටම දාන්න එපා; බොහෝවිට එය නොමැතිව ලියන්න. 'සිදු කරන ලදී', 'පවත්වන ලදී', 'ලදී', 'විණි', 'විය' වැනි ලියන භාශාවේ අවසාන ක්‍රියාපද කිසිවිටෙක නොයොදන්න; කතා කරන භාශාවෙන්ම (වුණා, කළා, දුන්නා, කෙරුණා, පැවැත්වුණා) අවසන් කරන්න. දිනයක් හෝ වසම් අංකයක් මෙහි ලිවීමටම සිදු වුවහොත්, දිනය 'නොවැම්බර් දාහත්වනදා' වැනි වනදා වචනවලින්ද වසම් අංකය වචනවලින්ද ලියන්න.\n"
        "දැඩි නීති: දී ඇති කරුණු පමණක් භාවිතා කරන්න; අලුත් නම්, ස්ථාන, දින හෝ අංක හදන්න එපා; බාගෙට කැපුණු තොරතුරු සම්පූර්ණ අර්ථයකින් සාමාන්‍ය ලෙස ලියන්න; "
        "වලංගු JSON පමණක් ලබා දෙන්න:\n"
        "{\"titleSi\":\"...\",\"descriptionSi\":\"...\",\"purposeSi\":\"...\",\"actionsSi\":\"...\",\"resultsSi\":\"...\",\"pptxSubheadingSi\":\"...\",\"pptxNewsLineSi\":\"...\",\"newsScriptClauseSi\":\"...\"}\n\n"
        + json.dumps(payload, ensure_ascii=False)
    )
    out = _call_ai_json(prompt, api_key, model, base_url, gemini_key)
    if not isinstance(out, dict):
        return False
    cat = str(payload["category"] or "")
    req_keys = (
        "titleSi", "descriptionSi", "purposeSi", "actionsSi", "resultsSi",
        "pptxSubheadingSi", "pptxNewsLineSi", "newsScriptClauseSi",
    )
    fields = {}
    for k in req_keys:
        v = re.sub(r"\s+", " ", str(out.get(k) or "")).strip()
        if not v or len(v) > 1600:
            return False
        fields[k] = v
    if gn and not fields["titleSi"].startswith(gn):
        core = fields["titleSi"].split("—", 1)[-1].strip()
        fields["titleSi"] = f"{gn} — {core}"
    if cat and cat not in fields["resultsSi"]:
        # Align with the category WITHOUT discarding the result facts.
        fields["resultsSi"] = f"{cat} අංශය යටතේ {fields['resultsSi']}"
    # Enforce clean PPTX length safety
    _sub = re.sub(r"^[✦●•\-–—\s]+", "", fields["pptxSubheadingSi"]).strip()
    # Never truncate the subheading: it names the programme and the
    # builder shrinks the red-bar font to fit the complete words.
    fields["pptxSubheadingSi"] = _repair_subheading(_sub)
    # Essential-fact validation (2026-12-17): a polished field that
    # dropped a source count, or ends incomplete, is replaced by the
    # fuller original cleaned text instead of storing the lossy version.
    essential = _essential_numbers(
        [payload["title"], payload["description"], payload["purpose"],
         payload["actions"], payload["results"],
         str(payload["participantCount"] or "")], gn, date_str)
    if essential and _missing_numbers(fields["descriptionSi"], essential):
        fuller = _fuller_original_sentence(act, essential)
        if fuller and not _missing_numbers(fuller, essential):
            fields["descriptionSi"] = fuller
    # Short written news line (35-60 preferred, up to ~80 to preserve
    # facts; no spoken register, no trailing period). The builder fits
    # font/crawl so it ends inside the slide.
    nl = _short_written_news_line(fields["pptxNewsLineSi"], essential)
    if (essential and _missing_numbers(nl, essential)) or _is_incomplete_phrase(nl):
        fuller = _fuller_original_sentence(act, essential)
        if fuller:
            cand = _short_written_news_line(fuller, essential)
            if not _is_incomplete_phrase(cand) and (
                    not essential or not _missing_numbers(cand, essential)):
                nl = cand
    fields["pptxNewsLineSi"] = nl
    sc = re.sub(r"^[✦●•\-–—\s]+", "", fields["newsScriptClauseSi"]).strip()
    sc = sc.replace("සිදු කරන ලදී", "කළා").replace("පවත්වන ලදී", "පැවැත්වුණා").replace("සාර්ථකව ", "")
    if (essential and _missing_numbers(sc, essential)) or _is_incomplete_phrase(sc):
        fuller = _fuller_original_sentence(act, essential)
        if fuller and not _is_incomplete_phrase(fuller):
            sc = fuller.replace("සිදු කරන ලදී", "කළා").replace(
                "පවත්වන ලදී", "පැවැත්වුණා").replace("සාර්ථකව ", "")
    if sc and not sc.endswith((".", "!", "?")):
        sc += "."
    fields["newsScriptClauseSi"] = sc
    act.update(fields)
    act["title"] = fields["titleSi"]
    act["description"] = fields["descriptionSi"]
    act["aiPolished"] = True
    act["aiPolishVersion"] = AI_POLISH_VERSION
    return True

def polish_activities(all_acts):
    """Clean newly imported activities and AI-polish newest-first across ALL activities
    whenever AI_API_KEY (or GEMINI_API_KEY) is configured. Returns True if anything changed."""
    changed = False
    for act in all_acts:
        if str(act.get("date") or "") >= "2026-11-01" and act.get("aiPolishVersion") != AI_POLISH_VERSION:
            if clean_display_fields(act):
                changed = True
    raw_ai_key = os.environ.get("AI_API_KEY", "").strip()
    gemini_parts = [os.environ.get("GEMINI_API_KEY", ""), os.environ.get("GEMINI_API_KEYS", "")]
    non_gemini_keys = []
    for part in re.split(r"[\r\n,;\s]+", raw_ai_key):
        k = part.strip()
        if not k:
            continue
        if k.startswith(("AQ.", "AIza")):
            gemini_parts.append(k)
        else:
            non_gemini_keys.append(k)
    api_key = non_gemini_keys[0] if non_gemini_keys else ""
    gemini_key = "\n".join(p for p in gemini_parts if p and p.strip()).strip()
    if not api_key and not gemini_key:
        return changed
    model = os.environ.get("AI_MODEL", "").strip() or ("gemini-3.5-flash-lite" if gemini_key else "gpt-4o-mini")
    print(f"AI Polish config: gemini_keys={len(_parse_gemini_keys(gemini_key))}, has_ai_api_key={bool(api_key)}, model={model}")
    base_url = os.environ.get("AI_BASE_URL", "").strip() or "https://api.openai.com/v1"
    try:
        batch = max(1, min(200, int(os.environ.get("AI_BATCH", "5"))))
    except Exception:
        batch = 40
    def _sort_key(a):
        m = re.search(r"(\d+)$", str(a.get("id") or ""))
        return (str(a.get("date") or ""), int(m.group(1)) if m else 0)
    todo = [
        a for a in sorted(all_acts, key=_sort_key, reverse=True)
        if a.get("aiPolishVersion") != AI_POLISH_VERSION
    ][:batch]
    done = 0
    t_start = time.time()
    for act in todo:
        if time.time() - t_start > 300:
            print(f"AI polish 5-minute budget reached after {done} activities; saving progress now.")
            break
        try:
            if _ai_polish_one(act, api_key, model, base_url, gemini_key):
                done += 1
                changed = True
        except Exception as e:
            print(f" - AI polish skipped for {act.get('id')}: {e}")
            if "429" in str(e):
                print("AI polish rate-limited; stopping this run and retrying next sync.")
                break
    if done:
        remaining = sum(1 for a in all_acts if a.get("aiPolishVersion") != AI_POLISH_VERSION)
        print(f"AI-polished {done} activities to v{AI_POLISH_VERSION} (remaining unpolished: {remaining}).")
    return changed

def sync_incremental():
    js_path = Path("js/data.js")
    data, prefix, suffix = load_canonical_data(js_path)
    activities = data.get("activities", [])
    gn_divs = data.get("gnDivisions", [])
    gn_map = {norm_key(g.get("nameSi", "")): g.get("nameSi", "") for g in gn_divs if g.get("nameSi")}
    # Bare-form aliases: submissions may spell a division without its suffix
    # letter; map those spellings to the full suffixed canonical name.
    # (Re-added: the 135 aliases were wiped by sync commit 8f314b9, which
    # committed this file without them.)
    for _bare, _full in [
        ("135 ගල්ගමුව", "135/සී ගල්ගමුව"),
        ("135 මීගොඩ", "135/ඒ මීගොඩ"),
        ("135 දිවුලාන", "135/ඩී දිවුලාන"),
        ("135 මැලෑගොඩ", "135/බී මැලෑගොඩ"),
        ("109 බදුන්ගොඩ", "109/සී බදුන්ගොඩ"),
        ("112 වලහන්දූව", "112/ඒ වලහන්දූව"),
        ("112 යග්ගහ", "112/බී යග්ගහ"),
        ("130 හාලිවල", "130/බී හාලිවල"),
        ("130 කැරැන්විල ජනපදය", "130/එෆ් කැරැන්විල ජනපදය"),
    ]:
        gn_map.setdefault(norm_key(_bare), _full)

    bootstrap_mode = not FINGERPRINT_PATH.exists()
    if bootstrap_mode:
        seen_fps = set()
        seen_strict_fps = set()
        seen_photo_ids = set()
    else:
        reg = json.loads(FINGERPRINT_PATH.read_text(encoding="utf-8"))
        seen_fps = set(reg.get("fingerprints", []))
        seen_strict_fps = set(reg.get("strictFingerprints", []))
        seen_photo_ids = set(reg.get("photoIds", []))

    existing_all = list(activities)
    existing_by_gn_date = {}
    existing_max_num = 0
    for act in activities:
        m_id = re.search(r"ACT-\d{4}-(\d+)", str(act.get("id", "")))
        if m_id:
            existing_max_num = max(existing_max_num, int(m_id.group(1)))
        for p in act.get("photos", []):
            if p.get("driveFileId"):
                seen_photo_ids.add(p["driveFileId"])
        existing_by_gn_date.setdefault((norm_key(act.get("gnDivision", "")), str(act.get("date", ""))), []).append(act)

    print(f"Loaded canonical v11.5 dataset: {len(activities)} activities, {len(seen_photo_ids)} known photo IDs, bootstrap={bootstrap_mode}.")
    sheets = discover_drive_sheets()
    new_activities = []
    checked_sheets = 0
    rows_scanned = 0

    for sid, sname in sheets:
        try:
            resp = requests.get(f"https://docs.google.com/spreadsheets/d/{sid}/export?format=xlsx", headers=HEADERS, timeout=25)
            if not resp.ok or not resp.content.startswith(b"PK\x03\x04"):
                continue
            checked_sheets += 1
            xl = pd.ExcelFile(BytesIO(resp.content), engine="openpyxl")
            tabs_to_scan = ["Form responses 1"] if "Form responses 1" in xl.sheet_names else xl.sheet_names
            for tab in tabs_to_scan:
                df = xl.parse(tab)
                if df.empty or len(df.columns) < 3:
                    continue
                cols = [str(c) for c in df.columns]
                gn_col = next((c for c in cols if any(k in c.lower() for k in ["වසම", "gn", "division", "ග්‍රාම"])), None)
                if not gn_col:
                    continue
                date_cols = [c for c in cols if any(k in c.lower() for k in ["දිනය", "date"]) and "timestamp" not in c.lower() and not any(x in c for x in ["ස්ථානය", "සංඛ්‍යාව", "නිලධාරීන්"])]
                ts_col = next((c for c in cols if "timestamp" in c.lower() or "කාල" in c), cols[0] if cols else None)
                desc_cols = [c for c in cols if any(k in c.lower() for k in ["විස්තර", "description", "කාර්යය", "activity", "program"]) and not any(x in c.lower() for x in ["දිනය", "date", "ගණන", "count", "ක්ෂේත්‍රය", "තවත්", "ඡායාරූප", "photo"]) and not any(x in c for x in ["ස්ථානය", "සංඛ්‍යාව", "නිලධාරීන්"])]
                photo_cols = [c for c in cols if any(k in c.lower() for k in ["ඡායාරූප", "photo", "image", "පින්තූර"]) and "ෆෝල්ඩරය" not in c.lower() and "folder" not in c.lower() and not any(x in c for x in ["ස්ථානය", "සංඛ්‍යාව", "නිලධාරීන්"])]
                # New fields (2026-12-18), appended at the END of the sheet
                # in slot order (01..08). Absent on old sheets -> empty.
                venue_cols = [c for c in cols if "ස්ථානය" in c]
                count_cols = [c for c in cols if "සහභාගී" in c and "සංඛ්‍යාව" in c]
                officer_cols = [c for c in cols if "සහභාගී" in c and "නිලධාරීන්" in c]
                if not desc_cols:
                    continue
                for row_idx, row in df.iterrows():
                    canonical_gn = match_gn(str(row.get(gn_col, "")).strip(), gn_map)
                    if not canonical_gn:
                        continue
                    for slot_i, dcol in enumerate(desc_cols):
                        raw_desc = row.get(dcol)
                        if pd.isna(raw_desc):
                            continue
                        cleaned_desc = clean_sinhala(str(raw_desc))
                        if len(cleaned_desc) < 3 or re.fullmatch(r'[\d.,\s-]+', cleaned_desc):
                            continue
                        d_val = row.get(date_cols[slot_i]) if slot_i < len(date_cols) else (row.get(date_cols[0]) if date_cols else "")
                        act_date = parse_date(d_val)
                        if not act_date or act_date < "2025-11-01":
                            continue
                        rows_scanned += 1
                        p_val = row.get(photo_cols[slot_i]) if slot_i < len(photo_cols) else (row.get(photo_cols[0]) if photo_cols else "")
                        photo_ids = extract_drive_ids(p_val)
                        def _cell(_cols):
                            if slot_i >= len(_cols):
                                return ""
                            _v = row.get(_cols[slot_i])
                            return "" if pd.isna(_v) else clean_sinhala(str(_v))
                        venue_si = _cell(venue_cols)
                        _pc_txt = _cell(count_cols).replace(",", "")
                        participant_count = int(float(_pc_txt)) if re.fullmatch(r"\d+(\.0+)?", _pc_txt or "") and int(float(_pc_txt)) > 0 else None
                        officers_si = _cell(officer_cols)
                        extra_facts = " ".join(x for x in [
                            f"පැවැත්වූ ස්ථානය {venue_si}." if venue_si else "",
                            f"ඒ සඳහා {participant_count} දෙනෙකු සහභාගී වුණා." if participant_count else "",
                            f"සහභාගී වූ නිලධාරීන්: {officers_si}." if officers_si else "",
                        ] if x)
                        fp = row_fingerprint(canonical_gn, act_date, cleaned_desc)
                        strict_fp = strict_fingerprint(canonical_gn, cleaned_desc, photo_ids)

                        if bootstrap_mode:
                            seen_fps.add(fp)
                            seen_strict_fps.add(strict_fp)
                            seen_photo_ids.update(photo_ids)
                            continue

                        # Strict deduplication (user rule 2026-12-15): details
                        # + images are primary, date is also considered but
                        # never decides alone. Same details + same images =
                        # duplicate even on a different date (strict_fp has
                        # no date). Same date with different details/images
                        # is kept. Old registry fingerprint (GN+date+details)
                        # only counts when images also match (all photo IDs
                        # already seen, or no photos at all).
                        if strict_fp in seen_strict_fps:
                            continue
                        if fp in seen_fps and (not photo_ids or all(fid in seen_photo_ids for fid in photo_ids)):
                            seen_strict_fps.add(strict_fp)
                            continue
                        gn_date_key = (norm_key(canonical_gn), act_date)
                        _dup_desc = cleaned_desc + (" " + extra_facts if extra_facts else "")
                        if is_exact_duplicate(_dup_desc, photo_ids, existing_all, canonical_gn, act_date) or is_resubmission_duplicate(_dup_desc, existing_all, canonical_gn, act_date):
                            seen_fps.add(fp)
                            seen_strict_fps.add(strict_fp)
                            seen_photo_ids.update(photo_ids)
                            continue

                        # Genuinely NEW activity from ANY date!
                        seen_fps.add(fp)
                        seen_strict_fps.add(strict_fp)
                        existing_max_num += 1
                        year_str, ym_str, month_num = act_date[:4], act_date[:7], int(act_date[5:7])
                        month_si = f"{year_str} {SINHALA_MONTHS.get(month_num, '')}".strip()
                        cat_id, cat_si, cat_color = classify_sector(cleaned_desc)
                        act_id = f"ACT-{year_str}-{existing_max_num:04d}"
                        short_title = cleaned_desc[:110].rstrip("., ")
                        full_title = f"{canonical_gn} — {short_title}"
                        news_desc = f"අක්මීමන ප්‍රාදේශීය ලේකම් කොට්ඨාසයේ {canonical_gn} ග්‍රාම නිලධාරී වසමේ ප්‍රජා සංවර්ධන සභාවේ මෙහෙයවීමෙන් {cleaned_desc} වැඩසටහන {month_si} {int(act_date[8:10])} වන දින සාර්ථකව පැවැත්විණි."
                        if extra_facts:
                            news_desc = news_desc + " " + extra_facts
                        photos_list, thumbs = [], []
                        for p_idx, fid in enumerate(photo_ids, 1):
                            u = f"https://lh3.googleusercontent.com/d/{fid}=w800-h600"
                            thumbs.append(u)
                            seen_photo_ids.add(fid)
                            photos_list.append({
                                "id": f"{act_id}-P{p_idx:02d}", "activityId": act_id, "caption": full_title,
                                "captionSi": full_title, "titleSi": full_title, "date": act_date,
                                "category": cat_id, "categoryNameSi": cat_si, "gnDivision": canonical_gn,
                                "url": u, "thumbnail": u, "full": u, "thumbnailUrl": u, "fullUrl": u,
                                "driveUrl": f"https://drive.google.com/file/d/{fid}/view?usp=sharing",
                                "driveFileId": fid, "monthSi": month_si, "year": year_str,
                            })
                        _ts_raw = row.get(ts_col) if ts_col else ""
                        try:
                            submitted_at = pd.to_datetime(_ts_raw).strftime("%Y-%m-%dT%H:%M:%S") if str(_ts_raw).strip() else ""
                        except Exception:
                            submitted_at = str(_ts_raw).strip()
                        new_act = {
                            "id": act_id, "title": full_title, "description": news_desc, "submittedAt": submitted_at,
                            "gnDivision": canonical_gn, "gnNameSi": canonical_gn,
                            "gnCode": canonical_gn.split()[0] if canonical_gn else "",
                            "date": act_date, "categoryColor": cat_color, "status": "සම්පූර්ණයි",
                            "isVerified": True, "sourceSheet": f"Incremental Sync: {sname}",
                            "sourceRow": int(row_idx) + 2, "sourceSlot": slot_i + 1,
                            "photos": photos_list, "photoThumbnails": thumbs, "photoCount": len(photos_list),
                            "month": ym_str, "titleSi": full_title, "sabhaNameSi": f"{canonical_gn} ප්‍රජා සංවර්ධන සභාව",
                            "activityDate": act_date, "year": year_str, "yearMonth": ym_str, "images": thumbs,
                            "descriptionSi": news_desc, "monthSi": month_si, "progress": 100,
                            "category": cat_id, "categoryNameSi": cat_si, "categoryName": cat_si, "categorySi": cat_si,
                            "sector": cat_si, "sectorSi": cat_si, "analyticalCategory": cat_si,
                            "statusLabelSi": "සම්පූර්ණයි", "locationSi": venue_si or f"{canonical_gn} වසම",
                            "venueSi": venue_si, "participantCount": participant_count,
                            "participatingOfficersSi": officers_si,
                            "purposeSi": short_title, "actionsSi": short_title,
                            "resultsSi": f"{cat_si} අංශය යටතේ වැඩසටහන සාර්ථකව අවසන් කරන ලදී.",
                        }
                        new_activities.append(new_act)
                        existing_by_gn_date.setdefault(gn_date_key, []).append(new_act)
                        existing_all.append(new_act)
        except Exception as e:
            print(f" - Notice reading {sname}: {e}")

    _new_reg = {"fingerprints": sorted(seen_fps), "strictFingerprints": sorted(seen_strict_fps), "photoIds": sorted(seen_photo_ids)}
    _old_reg = {}
    try:
        _old_reg = json.loads(FINGERPRINT_PATH.read_text(encoding="utf-8"))
    except Exception:
        _old_reg = {}
    if _old_reg.get("fingerprints") != _new_reg["fingerprints"] or _old_reg.get("strictFingerprints") != _new_reg["strictFingerprints"] or _old_reg.get("photoIds") != _new_reg["photoIds"]:
        FINGERPRINT_PATH.write_text(json.dumps({"updatedAt": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"), **_new_reg}, indent=2), encoding="utf-8")

    if bootstrap_mode:
        print(f"Bootstrapped baseline registry from {checked_sheets} Drive sheets ({rows_scanned} rows -> {len(seen_fps)} unique fingerprints, {len(seen_photo_ids)} photo IDs). All 488 v11.5 records preserved.")
        return

    print(f"Checked {checked_sheets} Drive sheets ({rows_scanned} rows). Genuinely new activities found (any date): {len(new_activities)}")
    all_acts = sorted(activities + new_activities, key=lambda a: str(a.get("date", "")), reverse=True)
    polished_changed = polish_activities(all_acts)
    if not new_activities and not polished_changed:
        print("0 new activities and no display-text changes — all existing canonical records preserved safely.")
        return
    data["activities"] = all_acts
    total_acts = len(all_acts)
    unique_days = len({a.get("date") for a in all_acts if a.get("date")})
    total_photos = sum(len(a.get("photos", [])) for a in all_acts)
    active_gns = len({a.get("gnDivision") for a in all_acts if a.get("gnDivision")})
    s = data.get("summary", {})
    s.update({
        "totalActivities": total_acts, "completedActivities": total_acts,
        "activeDays": unique_days, "totalActiveDays": unique_days,
        "totalPhotographs": total_photos, "uniqueDrivePhotos": total_photos, "totalPhotos": total_photos,
        "activeGNCount": active_gns, "reportingGNs": active_gns, "reportingGns": active_gns,
        "lastAuditDate": datetime.utcnow().strftime("%Y-%m-%d"),
    })
    data["summary"] = s
    data.setdefault("overview", {}).update(s)
    _seen = set(); _gallery = []
    for _a in all_acts:
        for _p in _a.get("photos", []):
            _pid = (_p.get("driveId") or _p.get("id") or _p.get("url") or _p.get("thumbnailUrl") or _p.get("fullUrl")) if isinstance(_p, dict) else _p
            if _pid and _pid not in _seen:
                _seen.add(_pid); _gallery.append(_p)
    data["photoGallery"] = _gallery
    _dups = int(data.get("dataAudits", {}).get("duplicatesMerged", 81) or 81)
    s["duplicatesMerged"] = _dups; s["rawSlotsHarvested"] = total_acts + _dups; s["totalRawActivities"] = total_acts + _dups
    data["summary"] = s; data.setdefault("overview", {}).update(s); data.setdefault("secretariatInfo", {}).update(s)
    data["dataAudits"] = {**data.get("dataAudits", {}), "rawSlotsHarvested": total_acts + _dups, "duplicatesMerged": _dups, "authenticUniqueActivities": total_acts, "totalFieldPhotos": total_photos, "reportingDivisions": active_gns, "totalDivisions": 63, "activeFieldDays": unique_days, "timestamp": datetime.utcnow().strftime("%Y-%m-%dT%H:%M:%S+00:00")}
    _wd = [0] * 7
    for _a in all_acts:
        try:
            _wd[datetime.strptime(str(_a.get("date", ""))[:10], "%Y-%m-%d").weekday()] += 1
        except Exception:
            pass
    _wd_total = sum(_wd[:5]); _we_total = sum(_wd[5:])
    _an = data.setdefault("analytics", {})
    _an.update({"weekdaysTotal": _wd_total, "weekendsTotal": _we_total, "weekdaysPct": round((_wd_total / total_acts) * 100, 1) if total_acts else 0, "weekendsPct": round((_we_total / total_acts) * 100, 1) if total_acts else 0})
    _dg = {}
    for _a in all_acts:
        _d = str(_a.get("date", ""))[:10]
        if _d:
            _dg[_d] = _dg.get(_d, 0) + 1
    _an["heatmap"] = [{"date": _d, "count": _dg[_d]} for _d in sorted(_dg)]
    cat_counts = {}
    for a in all_acts:
        c = a.get("categoryNameSi") or a.get("sector") or "ප්‍රජා දැනුවත් කිරීම්"
        cat_counts[c] = cat_counts.get(c, 0) + 1
    for key in ("categories", "analyticalCategories"):
        for cobj in data.get(key, []):
            cnt = cat_counts.get(cobj.get("nameSi"), 0)
            pct = round((cnt / total_acts) * 100, 1) if total_acts else 0
            cobj.update({"count": cnt, "total": cnt, "pct": pct, "percentage": pct, "share": pct})
    by_month = {}
    for a in all_acts:
        ym = str(a.get("month") or a.get("date", "")[:7])
        if ym:
            by_month.setdefault(ym, []).append(a)
    mstats, cum, prev_cnt = [], 0, None
    for ym in sorted(by_month.keys()):
        m_acts = by_month[ym]
        cnt = len(m_acts)
        cum += cnt
        y_str, m_str = ym.split("-")
        ms = f"{y_str} {SINHALA_MONTHS.get(int(m_str), '')}".strip()
        m_days = len({x.get("date") for x in m_acts if x.get("date")})
        m_gns = len({x.get("gnDivision") for x in m_acts if x.get("gnDivision")})
        m_photos = sum(len(x.get("photos", [])) for x in m_acts)
        mom = (cnt - prev_cnt) if prev_cnt is not None else None
        mom_pct = round(((cnt - prev_cnt) / prev_cnt) * 100, 1) if (prev_cnt and prev_cnt > 0) else None
        prev_cnt = cnt
        mstats.append({
            "month": ym, "yearMonth": ym, "monthKey": ym, "monthName": ms, "monthSi": ms,
            "nameSi": ms, "label": ms, "sinhalaMonth": SINHALA_MONTHS.get(int(m_str), ""),
            "count": cnt, "totalActivities": cnt, "totalProjects": cnt, "activities": cnt,
            "completed": cnt, "ongoing": 0, "activeDays": m_days, "photos": m_photos,
            "divisions": m_gns, "divisionsCount": m_gns, "gnCount": m_gns,
            "reportedDivisions": m_gns, "reportingDivisions": m_gns, "reportingGns": m_gns,
            "activeGNCount": m_gns, "cumulative": cum, "cumulativeCount": cum,
            "cumulativeTotal": cum, "cumulativeActivities": cum,
            "status": "100% සම්පූර්ණයි", "mom": mom, "momChange": mom, "momChangePct": mom_pct,
        })
    data["monthlyStats"] = data["monthlySummary"] = data["monthlyProgress"] = mstats
    gn_by_name = {}
    for a in all_acts:
        gn_by_name.setdefault(a.get("gnDivision"), []).append(a)
    for g in data.get("gnDivisions", []):
        g_acts = gn_by_name.get(g.get("nameSi"), [])
        g_cnt = len(g_acts)
        g_days = len({x.get("date") for x in g_acts if x.get("date")})
        g_photos = sum(len(x.get("photos", [])) for x in g_acts)
        g.update({"activityCount": g_cnt, "totalProjects": g_cnt, "completedCount": g_cnt, "completed": g_cnt, "activeDays": g_days, "photoCount": g_photos, "photos": g_photos, "totalPhotos": g_photos})
        if g_acts:
            g["lastReportDate"] = max(str(x.get("date", "")) for x in g_acts)
    js_path.write_text(prefix + json.dumps(data, ensure_ascii=False, indent=2) + suffix, encoding="utf-8")
    Path("data_version.json").write_text(json.dumps({"version": int(time.time()), "lastSync": datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC"), "totalActivities": total_acts, "totalPhotos": total_photos, "status": "updated_incremental_v11_7"}, indent=2), encoding="utf-8")
    print(f"Successfully merged {len(new_activities)} new activities! New total: {total_acts}")

if __name__ == "__main__":
    sync_incremental()
