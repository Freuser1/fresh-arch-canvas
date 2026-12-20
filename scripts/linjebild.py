"""Gör om ett foto till blå linjegrafik: speed lines + hatching (samma stil som nyhetsbrev.html).

Användning (kräver Python 3 med numpy och opencv-python):
    python scripts/linjebild.py foto.jpg public/nyhetsbrev/bilder/januari.webp 0.5 0.1

De två talen är ljuspunkten som strålarna utgår från, som andel av bredd och höjd
(0.5 0.1 = mitt i överkanten). Valfritt därefter: bredd i px (1700) och antal strålar (680).

Speed lines + hatching in cobalt blue.

Light is drawn as ice-coloured lines on a cobalt ground:
  - radial "speed lines" from a light point; they thicken where the source is bright
  - horizontal, slightly wavy hatching that adds light texture in mid tones
  - the darkest tones sink into a deeper navy
"""
import sys, math
import numpy as np
import cv2

BLUE = np.array([0x1F, 0x33, 0xD1], np.float32)   # base (RGB)
NAVY = np.array([0x10, 0x1B, 0x8E], np.float32)
ICE = np.array([0xEC, 0xEF, 0xF8], np.float32)


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def render(lum, focal, n_lines=1100, hatch=5.0, seed=1, gamma=1.0, contrast=1.0):
    """lum: float32 0..1 (H,W). focal: (x,y) in pixels. Returns RGB uint8."""
    h, w = lum.shape
    rng = np.random.default_rng(seed)
    v = np.clip((lum - 0.5) * contrast + 0.5, 0, 1) ** gamma

    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    dx, dy = xx - focal[0], yy - focal[1]
    theta = np.arctan2(dy, dx)
    r = np.sqrt(dx * dx + dy * dy) + 1e-3

    # radial lines, with a little per-ray jitter so they feel hand drawn
    jitter_tab = rng.normal(0, 0.35, 4096).astype(np.float32)
    idx = ((theta + math.pi) / (2 * math.pi) * 4095).astype(np.int32)
    phase = n_lines * theta + jitter_tab[idx]
    s_r = 0.5 + 0.5 * np.cos(phase)
    # antialias width from local ray spacing (pixels between rays)
    spacing = 2 * math.pi * r / n_lines
    aa_r = np.clip(1.6 / np.maximum(spacing, 1e-3), 0.04, 0.9)
    ray = np.clip((v - s_r) / aa_r + 0.5, 0, 1)
    # where rays are closer than ~2.5 px they alias; fade to plain tone there
    ok = smooth(spacing, 1.6, 3.2)
    ray = ray * ok + (v ** 1.6) * (1 - ok)

    # horizontal hatching, gently wavy
    wav = 1.6 * np.sin(xx / 41.0 + rng.uniform(0, 6)) + 0.8 * np.sin(xx / 13.0)
    s_h = 0.5 + 0.5 * np.cos(2 * math.pi * (yy + wav) / hatch)
    hat = np.clip((v * 0.9 - s_h) / (1.6 / hatch) + 0.5, 0, 1)
    # near the light point rays dominate; further out the hatching shows
    near = smooth(r, 0.02 * max(h, w), 0.35 * max(h, w))
    light = np.maximum(ray, hat * (0.25 + 0.6 * near) * smooth(v, 0.18, 0.55))

    # grain
    grain = rng.normal(0, 1, (h, w)).astype(np.float32)
    grain = cv2.GaussianBlur(grain, (0, 0), 0.7)
    light = np.clip(light + grain * 0.06 * smooth(v, 0.1, 0.6), 0, 1)

    dark = smooth(1 - v, 0.72, 0.96)
    base = BLUE[None, None, :] * (1 - dark[..., None]) + NAVY[None, None, :] * dark[..., None]
    out = base * (1 - light[..., None]) + ICE[None, None, :] * light[..., None]
    return np.clip(out, 0, 255).astype(np.uint8)


def photo_lum(path, width):
    im = cv2.imread(path, cv2.IMREAD_GRAYSCALE)
    h = int(im.shape[0] * width / im.shape[1])
    im = cv2.resize(im, (width, h), interpolation=cv2.INTER_CUBIC)
    clahe = cv2.createCLAHE(clipLimit=2.2, tileGridSize=(8, 8))
    im = clahe.apply(im)
    im = cv2.GaussianBlur(im, (0, 0), 1.4)
    return im.astype(np.float32) / 255.0


def save(rgb, path, q=80):
    bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR)
    cv2.imwrite(path, bgr, [cv2.IMWRITE_WEBP_QUALITY, q])


if __name__ == '__main__':
    src, out, fx, fy = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4])
    width = int(sys.argv[5]) if len(sys.argv) > 5 else 1700
    lum = photo_lum(src, width)
    h, w = lum.shape
    rgb = render(lum, (fx * w, fy * h), n_lines=int(sys.argv[6]) if len(sys.argv) > 6 else 680, contrast=1.2, gamma=1.5)
    save(rgb, out, 72)
    print(out, rgb.shape)
