#!/usr/bin/env python3
"""Wrap the open Noto fonts used by the CDC PPTX as PowerPoint .fntdata.

PowerPoint (unlike Word's obfuscated .odttf) stores embedded TrueType fonts
as Embedded OpenType (EOT) parts: MS-OE376 Part 1 15.2.12. This writes an
uncompressed EOT v0x00020001 (flags=0, no root string) around each full,
unsubsetted TTF, base64-encoded as text so it can live in this repo and be
fetched same-origin at PPTX generation time.

Fonts: Noto Sans Sinhala + Noto Sans, Regular/Bold, SIL OFL 1.1, fsType=0
(installable embedding). See assets/fonts/OFL.txt.
Usage: python3 scripts/make_pptx_font_assets.py [font-dir]
"""
import base64
import os
import struct
import sys

from fontTools.ttLib import TTFont

FONT_DIR = sys.argv[1] if len(sys.argv) > 1 else "/usr/share/fonts/truetype/noto"
OUT = os.path.join(os.path.dirname(__file__), "..", "assets", "fonts")
FONTS = {
    "noto-sans-sinhala-regular": "NotoSansSinhala-Regular.ttf",
    "noto-sans-sinhala-bold": "NotoSansSinhala-Bold.ttf",
    "noto-sans-regular": "NotoSans-Regular.ttf",
    "noto-sans-bold": "NotoSans-Bold.ttf",
}


def eot_wrap(ttf_bytes, path):
    f = TTFont(path)
    os2, head, name = f["OS/2"], f["head"], f["name"]
    panose = bytes(getattr(os2.panose, k) for k in (
        "bFamilyType", "bSerifStyle", "bWeight", "bProportion", "bContrast",
        "bStrokeVariation", "bArmStyle", "bLetterForm", "bMidline", "bXHeight"))
    body = struct.pack("<I", len(ttf_bytes))          # FontDataSize
    body += struct.pack("<I", 0x00020001)             # Version
    body += struct.pack("<I", 0)                      # Flags: full, uncompressed
    body += panose
    body += struct.pack("<B", 1)                      # Charset DEFAULT_CHARSET
    body += struct.pack("<B", 1 if head.macStyle & 2 else 0)
    body += struct.pack("<I", os2.usWeightClass)
    body += struct.pack("<H", os2.fsType)
    body += struct.pack("<H", 0x504C)                 # MagicNumber
    body += struct.pack("<4I", os2.ulUnicodeRange1, os2.ulUnicodeRange2,
                        os2.ulUnicodeRange3, os2.ulUnicodeRange4)
    body += struct.pack("<2I", os2.ulCodePageRange1, os2.ulCodePageRange2)
    body += struct.pack("<I", head.checkSumAdjustment & 0xFFFFFFFF)
    body += struct.pack("<4I", 0, 0, 0, 0)            # Reserved
    body += struct.pack("<H", 0)                      # Padding1
    for name_id in (1, 2, 5, 4):                      # family, style, version, full
        s = (name.getDebugName(name_id) or "").encode("utf-16-le")
        body += struct.pack("<H", len(s)) + s + struct.pack("<H", 0)
    body += struct.pack("<H", 0)                      # RootStringSize (none)
    body += ttf_bytes
    return struct.pack("<I", len(body) + 4) + body    # EOTSize includes itself


os.makedirs(OUT, exist_ok=True)
for slug, filename in FONTS.items():
    path = os.path.join(FONT_DIR, filename)
    with open(path, "rb") as fh:
        ttf = fh.read()
    eot = eot_wrap(ttf, path)
    assert struct.unpack("<I", eot[:4])[0] == len(eot)
    assert struct.unpack("<H", eot[34:36])[0] == 0x504C
    assert eot[-len(ttf):] == ttf
    out = os.path.join(OUT, slug + ".fntdata.b64")
    with open(out, "w") as fh:
        fh.write(base64.encodebytes(eot).decode())
    print(slug, "ttf", len(ttf), "eot", len(eot), "b64", os.path.getsize(out))
