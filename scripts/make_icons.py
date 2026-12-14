"""Generates the PWA icons into public/. Run: npm run icons"""
from PIL import Image, ImageDraw
import os

OUT = os.path.join(os.path.dirname(__file__), '..', 'public')
BG = (15, 20, 25)
FG = (94, 214, 160)


def draw(size: int) -> Image.Image:
    s = size * 4  # supersample
    im = Image.new('RGB', (s, s), BG)
    d = ImageDraw.Draw(im)
    cx, cy = s / 2, s / 2
    u = s / 100
    # bar
    d.rounded_rectangle([cx - 30 * u, cy - 2.5 * u, cx + 30 * u, cy + 2.5 * u], radius=2 * u, fill=FG)
    # plates
    for sign in (-1, 1):
        for off, h, w in ((26, 22, 6), (34, 30, 6)):
            x0 = cx + sign * off * u - w * u / 2
            d.rounded_rectangle([x0, cy - h * u / 2, x0 + w * u, cy + h * u / 2], radius=1.5 * u, fill=FG)
    return im.resize((size, size), Image.LANCZOS)


for name, size in (('icon-192.png', 192), ('icon-512.png', 512), ('apple-touch-icon.png', 180), ('favicon.png', 64)):
    draw(size).save(os.path.join(OUT, name))
print('icons ok')
