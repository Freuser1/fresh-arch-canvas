"""Decemberbrevets vinterlandskap, ritat med speed lines + hatching i bläck på papper.
Kör: python scripts/vinterbild.py  (skriver vinter.webp i aktuell mapp)"""
import numpy as np, cv2, math
from linjebild import render, save, smooth

SC = 0.75
W, H = int(2400 * SC), int(1350 * SC)
rng = np.random.default_rng(7)
HZ = int(H * 0.62)              # horizon
GX, GY = W * 0.5, H * 0.585     # glow / light point

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
d = np.sqrt(((xx - GX) / W) ** 2 + ((yy - GY) / H * 0.6) ** 2)

# sky: dim, brightening towards the glow
sky = 0.62 + 0.5 * np.exp(-d / 0.18) + 0.10 * (yy / HZ)

# ground: snow field with stretched drifts and a bright path of light towards the viewer
def noise(sx, sy, oct=4):
    acc = np.zeros((H, W), np.float32); amp = 1.0; tot = 0
    for o in range(oct):
        small = rng.normal(0, 1, (max(2, int(H / sy)), max(2, int(W / sx)))).astype(np.float32)
        acc += amp * cv2.resize(small, (W, H), interpolation=cv2.INTER_CUBIC)
        tot += amp; amp *= 0.5; sx /= 2; sy /= 2
    return acc / tot

depth = np.clip((yy - HZ) / (H - HZ), 0, 1)                   # 0 at horizon, 1 at bottom
drift = noise(220, 26)
path = np.exp(-((xx - GX) / (W * (0.03 + 0.28 * depth))) ** 2)  # light path widening forward
ground = 0.74 + 0.16 * drift - 0.20 * depth + 0.30 * path * (1 - 0.5 * depth)
ground += 0.25 * np.exp(-d / 0.10)

lum = np.where(yy < HZ, sky, ground).astype(np.float32)

# tree line along the horizon (pines), with a gap where the light sits
def pine(img, x, base, h, w, val):
    tiers = 7
    th = h * 0.86 / tiers
    for i in range(tiers):
        top = base - h + th * i * 0.98
        bot = min(top + th * 2.1, base - h * 0.07)
        half = (w / 2) * (0.18 + 0.82 * ((i + 1) / tiers) ** 0.9)
        sag = th * 0.35
        pts = np.array([[x, top], [x - half, bot], [x - half * 0.45, bot - sag], [x, bot - sag * 0.2],
                        [x + half * 0.45, bot - sag], [x + half, bot]], np.int32)
        cv2.fillPoly(img, [pts], val, lineType=cv2.LINE_AA)
    cv2.rectangle(img, (int(x - w * 0.035), int(base - h * 0.09)), (int(x + w * 0.035), int(base)), val, -1)

trees = np.zeros((H, W), np.float32)
x = 0.0
while x < W:
    gap = abs(x - GX) < W * 0.11
    if not gap:
        h = rng.uniform(40, 110) * SC * (1.0 if abs(x - GX) > W * 0.25 else 0.7)
        pine(trees, x, HZ + 6, h, h * 0.42, 1.0)
    x += rng.uniform(14, 34) * SC
# a few nearer, larger pines at the sides
for (px, ph) in [(W * 0.07, 520), (W * 0.16, 360), (W * 0.86, 440), (W * 0.95, 600), (W * 0.24, 230)]:
    ph *= SC
    pine(trees, px, HZ + ph * 0.55, ph, ph * 0.40, 1.0)
trees = cv2.GaussianBlur(trees, (0, 0), 0.8)
lum = lum * (1 - trees * 0.97)

# tree shadows stretch towards the viewer is too much detail; keep a soft vignette instead
vig = 1 - 0.10 * smooth(np.sqrt(((xx - GX) / W) ** 2 + ((yy - GY) / H) ** 2), 0.25, 0.75)
lum = np.clip(lum * vig, 0, 1)
lum = cv2.GaussianBlur(lum, (0, 0), 1.2)

rgb = render(lum, (GX, GY), n_lines=600, hatch=5.0, seed=3, gamma=1.6, contrast=1.15)
save(rgb, 'vinter.webp', 72)
print('ok', rgb.shape)
