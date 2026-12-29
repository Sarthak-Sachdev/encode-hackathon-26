"""Cut the regions the showcase uses out of the 2x screenshots in assets/shots/ (see capture.mjs).
Boxes are in CSS pixels (x0, y0, x1, y1); output keeps the 2x pixels. Run: python3 crop.py"""
from pathlib import Path
from PIL import Image

HERE = Path(__file__).parent
SHOTS, OUT = HERE / "assets/shots", HERE / "assets/crops"
BOXES = {
    "upload": ("upload-done", (150, 268, 962, 700)),
    "payees-suppliers": ("payees", (160, 591, 1280, 821)),
    "notion-merged": ("payee-notion", (905, 300, 1430, 450)),
    "notion-head": ("payee-notion", (905, 15, 1430, 95)),
    "invoice-ready": ("invoice-ready", (150, 238, 1290, 492)),
    "safe": ("invoice-safe", (150, 212, 930, 530)),
    "caution-head": ("invoice-caution", (150, 210, 930, 450)),
    "caution-row": ("invoice-caution", (150, 525, 930, 690)),
    "pdf-strip": ("pdf-fraud", (60, 40, 560, 140)),
    "pdf-pay": ("pdf-fraud", (71, 585, 839, 822)),
    "fraud-rows": ("invoice-fraud", (150, 570, 925, 925)),
    "fraud-stamp": ("invoice-fraud", (152, 204, 580, 322)),
    "fraud-body": ("invoice-fraud", (150, 322, 790, 492)),
    "fraud-card": ("invoice-fraud", (960, 226, 1281, 465)),
    "verify-to": ("verify-email", (560, 140, 1152, 320)),
    "verify-body": ("verify-email", (565, 398, 1148, 572)),
    "audit-cards": ("audit", (148, 220, 1290, 337)),
    "audit-attention": ("audit", (150, 386, 805, 785)),
    "audit-rows": ("audit", (160, 1938, 1280, 2222)),
    "dashboard": ("dashboard", (148, 255, 1290, 585)),
}
OUT.mkdir(parents=True, exist_ok=True)
for name, (src, box) in BOXES.items():
    im = Image.open(SHOTS / f"{src}.png")
    # the PDF render is already at 2x of the 910 px page, like the 2x screenshots
    im.crop(tuple(v * 2 for v in box)).save(OUT / f"{name}.png", optimize=True)
    print(name, [v * 2 for v in box])
