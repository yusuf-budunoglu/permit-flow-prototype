"""Re-render docs/screenshots at true viewport widths.

Headless Chrome has a minimum window width, so mobile shots are taken inside a 390 px iframe
and cropped. Needs the static build served on http://127.0.0.1:8765 (python -m http.server in out/).
"""
import os, subprocess, tempfile
from PIL import Image

CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
BASE = "http://127.0.0.1:8765"
SHOTS = [  # file, route, width, height
    ("01-home-desktop", "home", 1100, 900),
    ("02-eligibility-mobile", "eligibility?demo", 390, 1300),
    ("03-checklist-mobile", "checklist?demo", 390, 1900),
    ("04-form-upload-mobile", "form?demo", 390, 1500),
    ("05-employer-handoff-mobile", "employer?demo&annex=waiting", 390, 1500),
    ("06-fees-failed-desktop", "fees?demo&pay=failed", 1100, 1000),
    ("07-review-desktop", "review?demo", 1100, 1700),
    ("08-done-mobile", "done?demo", 390, 2000),
    ("09-tracker-formal-mobile", "tracker?demo&stage=formal", 390, 2100),
    ("10-tracker-polish-desktop", "tracker?demo&stage=material&lang=pl", 1100, 1500),
]
out = os.path.join(os.path.dirname(__file__), "..", "docs", "screenshots")
for name, route, w, h in SHOTS:
    tmp = tempfile.mkdtemp()
    page = os.path.join(tmp, "f.html")
    open(page, "w").write(f'<!doctype html><body style="margin:0"><iframe src="{BASE}/index.html#/{route}" '
                          f'style="width:{w}px;height:{h}px;border:0;display:block"></iframe>')
    png = os.path.join(tmp, "s.png")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={tmp}/p",
                    f"--window-size={max(w, 1100)},{h}", "--virtual-time-budget=4000", f"--screenshot={png}",
                    "file:///" + page.replace("\\", "/")], capture_output=True)
    Image.open(png).crop((0, 0, w, h)).save(os.path.join(out, name + ".png"))
    print(name)
