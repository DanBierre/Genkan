# Twinkle layers (3 per wallpaper, small bright points split into random patches)
# and one tileable haze texture. Usage: python tools/alive.py wallpapers  (run after amber.py)
import sys, numpy as np
from PIL import Image, ImageFilter
from pathlib import Path

d = Path(sys.argv[1])
rng = np.random.default_rng(7)
for i in range(1, 9):
    im = Image.open(d / f"{i}.jpg").convert("RGB")
    g = im.convert("L")
    # White top-hat: the image minus its opening = only small bright specks.
    opened = g.filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(5))
    ga = np.asarray(g, np.float32)
    th = ga - np.asarray(opened, np.float32)
    # A star is brighter than a ring 4 px out in every direction. A ray, rim or ridge edge is not:
    # the ring crosses the line itself, so lines drop out and only round specks twinkle.
    ring = np.max([np.roll(ga, (round(4 * np.sin(a)), round(4 * np.cos(a))), (0, 1))
                   for a in np.linspace(0, 2 * np.pi, 16, endpoint=False)], 0)
    core = Image.fromarray(((ga - ring) > 12).astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(5))
    m = np.clip((th - 22) / 45, 0, 1) * (np.asarray(core) > 0)
    h, w = m.shape
    c = 40
    lab = np.kron(rng.integers(0, 3, (h // c + 1, w // c + 1)), np.ones((c, c), int))[:h, :w]
    rgb = np.asarray(im, np.float32)
    for k in range(3):
        pts = Image.fromarray(np.clip(rgb * (m * (lab == k))[..., None], 0, 255).astype(np.uint8))
        bloom = np.asarray(pts.filter(ImageFilter.GaussianBlur(3)), np.float32)
        out = np.clip(np.asarray(pts, np.float32) + bloom * 2.5, 0, 255)
        Image.fromarray(out.astype(np.uint8)).save(d / f"{i}-tw{k}.jpg", quality=82)
    print(i, "specks", int((m > .5).sum()))

# Tileable haze: 1/f noise from an inverse FFT is periodic, so it wraps seamlessly.
n = 512
f = np.fft.fftfreq(n)
r = np.hypot(f[:, None], f[None, :]); r[0, 0] = 1
spec = (rng.normal(size=(n, n)) + 1j * rng.normal(size=(n, n))) / r ** 1.9
spec[0, 0] = 0
z = np.real(np.fft.ifft2(spec))
z = (z - z.min()) / (z.max() - z.min())
z = np.clip((z - .42) / .5, 0, 1) ** 1.4
Image.fromarray((z[..., None] * np.array([236, 212, 192], np.float32)).astype(np.uint8)).save(d / "haze.jpg", quality=85)
print("haze ok")
