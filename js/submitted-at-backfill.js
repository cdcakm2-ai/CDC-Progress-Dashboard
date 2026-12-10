// Verified Master Responses timestamps for the first five dashboard
// submit-form programmes, imported before the sync recorded submittedAt.
// Verified 2026-12-10 by unique Drive photo-ID match + same source
// row/slot, division and programme date (see scripts/backfill_submitted_at.py,
// which writes the same values into js/data.js on the next sync).
// Only fills a missing submittedAt when division and date match exactly;
// never overwrites a recorded time and never invents one for others.
(function () {
  var verified = {
    "ACT-2026-0495": ["2026-11-30T21:42:35", "2026-11-30", "112/සී කිරින්දගොඩ"],
    "ACT-2026-0496": ["2026-12-03T09:29:10", "2026-11-26", "110/ සී පින්නදූව ජනපදය"],
    "ACT-2026-0497": ["2026-12-03T13:06:30", "2026-11-11", "152 ඒ අමුකොටුව"],
    "ACT-2026-0498": ["2026-12-03T19:11:23", "2026-11-18", "112 මානවිල"],
    "ACT-2026-0499": ["2026-12-05T12:57:43", "2026-11-08", "118 /සී අක්මීමන"]
  };
  var acts = (window.PSS_DATA && window.PSS_DATA.activities) || [];
  acts.forEach(function (a) {
    var v = verified[a.id];
    if (v && !a.submittedAt && a.date === v[1] && a.gnDivision === v[2]) a.submittedAt = v[0];
  });
})();
