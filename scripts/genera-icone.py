"""Genera icons/icon-192.png e icons/icon-512.png (anche maskable: contenuto entro il 80% centrale)."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "icons"
OUT.mkdir(exist_ok=True)

def icona(size):
    s = size * 4  # supersampling per bordi puliti
    img = Image.new("RGB", (s, s), "#1f2a44")
    d = ImageDraw.Draw(img)
    # cerchio rosso centrale
    r = s * 0.22
    cx, cy = s / 2, s * 0.44
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill="#d7263d")
    # onda sonora stilizzata sotto (tre barre)
    w = s * 0.045
    for i, h in enumerate((0.07, 0.12, 0.07)):
        x = cx + (i - 1) * s * 0.09
        y = s * 0.74
        d.rounded_rectangle([x - w / 2, y - s * h / 2, x + w / 2, y + s * h / 2], radius=w / 2, fill="#f4f1ea")
    return img.resize((size, size), Image.LANCZOS)

for n in (192, 512):
    icona(n).save(OUT / f"icon-{n}.png", optimize=True)
    print("ok", n)
