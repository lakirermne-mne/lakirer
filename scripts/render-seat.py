"""Slike sjedišta za dubinsko čišćenje (public/stills/sjediste-*.webp).
Prošivena tkanina nastaje iz visinske mape, bez tuđih fotografija. Traži numpy i Pillow.
  python3 scripts/render-seat.py
"""
import numpy as np
from PIL import Image, ImageFilter

W, H = 1400, 1100
rng = np.random.default_rng(4)
y, x = np.mgrid[0:H, 0:W].astype(np.float32)


def noise(cell, octaves=4):
    out, amp = np.zeros((H, W), np.float32), 1.0
    for _ in range(octaves):
        g = rng.random((int(H / cell) + 3, int(W / cell) + 3)).astype(np.float32)
        im = Image.fromarray(g).resize((int(g.shape[1] * cell), int(g.shape[0] * cell)), Image.BICUBIC)
        out += np.asarray(im)[:H, :W] * amp
        amp *= 0.5
        cell = max(cell / 2, 2)
    return (out - out.min()) / (out.max() - out.min())


def blur(a, r):
    return np.asarray(Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(r))) / 255


# Blaga perspektiva: redovi se sabijaju ka vrhu, kao pogled niz sjedište
t = y / H
s = 0.62 + 0.5 * t
u = (x - W * 0.5) / s
v = 1500 * np.log(s / 0.62) / 0.5 * 0.62

S = 290.0
a, b = (u + v * 1.25) / S, (u - v * 1.25) / S
da, db = np.abs(a - np.round(a)), np.abs(b - np.round(b))
seam = np.minimum(da, db)
puff = (np.abs(np.sin(np.pi * a)) * np.abs(np.sin(np.pi * b))) ** 0.5
weave = np.sin(u * 1.25) * np.sin(v * 1.25)
height = puff * 74 * s + weave * 0.55 + noise(7, 2) * 1.6

gy, gx = np.gradient(height)
n = np.stack([-gx, -gy, np.ones_like(gx) * 1.15], -1)
n /= np.linalg.norm(n, axis=-1, keepdims=True)


def light(d, power=1.0):
    d = np.array(d, np.float32)
    d /= np.linalg.norm(d)
    return np.clip(n @ d, 0, 1) ** power


key, rim, sheen = light((-0.55, -0.75, 0.55)), light((0.9, 0.1, 0.35)), light((-0.3, -0.5, 0.85), 14)
occ = np.clip(seam / 0.085, 0, 1) ** 0.7
fall = np.clip(1.15 - np.hypot((x - W * 0.42) / W, (y - H * 0.45) / H) * 0.95, 0.25, 1)

# Konac duž šava, crveni kao na sajtu
along = np.where(da < db, b, a) * S
thread = (seam < 0.0095) & (np.mod(along, 19) < 13)


def shade(albedo, gloss):
    c = albedo * (0.10 + 0.95 * key + 0.22 * rim)[..., None] * (0.35 + 0.65 * occ)[..., None]
    return (c + (sheen * gloss)[..., None]) * fall[..., None]


def save(img, name):
    img = np.where(thread[..., None], np.array([0.80, 0.16, 0.12]) * (0.3 + 0.8 * key)[..., None] * fall[..., None] * (0.55 if name.endswith('prije') else 1), img)
    img = np.clip(img, 0, 1) ** (1 / 1.9)
    im = Image.fromarray((img * 255).astype(np.uint8)).resize((1120, 880), Image.LANCZOS)
    im.save(f'public/stills/{name}.webp', quality=64, method=6)


base = np.ones((H, W, 3), np.float32) * np.array([0.205, 0.215, 0.235], np.float32)
save(shade(base * (0.93 + 0.14 * noise(4, 1))[..., None], 0.10), 'sjediste-poslije')

dust = np.clip(noise(260) * 1.5 - 0.35, 0, 1) * 0.5 + (1 - occ) * 0.45
dirty = base * (1 - 0.85 * dust[..., None]) + np.array([0.30, 0.235, 0.165]) * (0.85 * dust)[..., None]
wob = (noise(70) - 0.5) * 95
for cx, cy, r, k in ((560, 430, 175, 0.75), (930, 700, 130, 0.62), (300, 830, 105, 0.6), (1120, 260, 95, 0.5)):
    d = np.hypot(x - cx, (y - cy) * 1.25) + wob
    m = np.clip((r - d) / 22, 0, 1) * 0.55 + np.exp(-(((d - r + 10) / 11) ** 2)) * 0.6
    m = np.clip(m * k * 1.2, 0, 1)[..., None]
    dirty = dirty * (1 - m) + np.array([0.105, 0.062, 0.032]) * m
crumbs = blur((rng.random((H, W)) > 0.99985).astype(np.float32), 1) * 9
dirty += np.clip(crumbs, 0, 1)[..., None] * np.array([0.26, 0.21, 0.14])
save(shade(dirty, 0.015), 'sjediste-prije')
