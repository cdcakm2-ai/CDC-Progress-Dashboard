"""Backfill submittedAt for the first dashboard submit-form programmes.

These five programmes were imported before the sync recorded submittedAt.
Each timestamp below is the Master Responses sheet Timestamp for that
submission, verified 2026-12-10 by a unique Drive photo-ID match plus the
same source row/slot, division and programme date. New submissions already
get submittedAt from the incremental sync itself, so this list is closed.

Applied only when the activity still has no submittedAt and its division
and programme date match exactly; a recorded time is never overwritten
and no time is ever invented for other programmes.
"""
import json
import re
from pathlib import Path

# id: (submittedAt naive Sri Lanka local ISO, programme date, division)
VERIFIED = {
    "ACT-2026-0495": ("2026-11-30T21:42:35", "2026-11-30", "112/සී කිරින්දගොඩ"),
    "ACT-2026-0496": ("2026-12-03T09:29:10", "2026-11-26", "110/ සී පින්නදූව ජනපදය"),
    "ACT-2026-0497": ("2026-12-03T13:06:30", "2026-11-11", "152 ඒ අමුකොටුව"),
    "ACT-2026-0498": ("2026-12-03T19:11:23", "2026-11-18", "112 මානවිල"),
    "ACT-2026-0499": ("2026-12-05T12:57:43", "2026-11-08", "118 /සී අක්මීමන"),
}


def backfill(path=Path("js/data.js")):
    text = path.read_text(encoding="utf-8")
    data = json.loads(text[text.index("{"):].strip().rstrip(";"))
    acts = {a.get("id"): a for a in data.get("activities", [])}
    changed = 0
    for act_id, (submitted, date, division) in VERIFIED.items():
        act = acts.get(act_id)
        if not act or act.get("submittedAt"):
            continue
        if str(act.get("date", "")) != date or act.get("gnDivision") != division:
            print(f"submittedAt backfill skipped (mismatch): {act_id}")
            continue
        pat = re.compile(r'(?m)^(\s*)"id": "' + re.escape(act_id) + r'",\n')
        matches = list(pat.finditer(text))
        if len(matches) != 1:
            print(f"submittedAt backfill skipped (id x{len(matches)}): {act_id}")
            continue
        m = matches[0]
        text = text[:m.end()] + f'{m.group(1)}"submittedAt": "{submitted}",\n' + text[m.end():]
        changed += 1
        print(f"submittedAt backfilled: {act_id} {submitted}")
    if changed:
        path.write_text(text, encoding="utf-8")
    return changed


if __name__ == "__main__":
    backfill()
