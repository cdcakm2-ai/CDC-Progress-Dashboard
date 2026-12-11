import os
import shutil
import sys

# Fill in the verified Master Sheet timestamps for the first submit-form
# programmes (imported before submittedAt was recorded) before copying,
# so js/data.js and dist stay in step. No-op once they are present.
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from backfill_submitted_at import backfill as _backfill_submitted_at

_backfill_submitted_at()

dist_dir = 'dist'
files_to_sync = [
    'index.html',
    'data_version.json',
    'css/glassmorphism.css',
    'css/responsive.css',
    'css/style.css',
    'css/premium-3d-glass.css',
    'css/apk-3d-theme.css',
    'js/app.js',
    'js/charts.js',
    'js/data.js',
    'js/submitted-at-backfill.js',
    'js/collage-balance.js',
    'js/sheets-service.js',
    'js/cdc-pptx-audio.js',
    'js/cdc-pptx-audio-ui.js',
    'js/cdc-pptx-tab.js',
    'assets/cdc-pptx-template.pptx',
    'assets/cdc-bg-music-low.mp3.b64',
    'assets/fonts/OFL.txt',
    'assets/fonts/noto-sans-sinhala-regular.fntdata.b64',
    'assets/fonts/noto-sans-sinhala-bold.fntdata.b64',
    'assets/fonts/noto-sans-regular.fntdata.b64',
    'assets/fonts/noto-sans-bold.fntdata.b64'
]

for rel_path in files_to_sync:
    src = rel_path
    if not os.path.exists(src):
        continue
    dst = os.path.join(dist_dir, rel_path)
    os.makedirs(os.path.dirname(dst), exist_ok=True)
    shutil.copy2(src, dst)
    print(f"Synced: {src} -> {dst} ({os.path.getsize(dst)} bytes)")

print("\nDist bundle is fully synchronized!")
