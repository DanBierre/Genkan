"""Eight original night scenes for the store build, drawn from noise and maths, so nobody else's art ships.
Also the two tileable textures (haze is made by alive.py, shadow here).
Usage, from the project folder:
  python tools/scenes.py store/src
  python tools/amber.py store/src store/wallpapers store/sheet.jpg
  python tools/alive.py store/wallpapers
"""
import sys, numpy as np
from PIL import Image, ImageFilter
from pathlib import Path

W, H = 2560, 1089
out = Path(sys.argv[1]); out.mkdir(parents=True, exist_ok=True)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
y = Y / H


def fnoise(seed, a=1.8, n=(272, 640), stretch=None):
    """Smooth 0..1 noise (1/f, from an inverse FFT), scaled up to the full picture."""
    rng = np.random.default_rng(seed)
    r = np.hypot(np.fft.fftfreq(n[0])[:, None], np.fft.fftfreq(n[1])[None, :]); r[0, 0] = 1
    z = np.real(np.fft.ifft2((rng.normal(size=n) + 1j * rng.normal(size=n)) / r ** a))
    z = (z - z.min()) / (z.max() - z.min())
    return np.asarray(Image.fromarray(z.astype(np.float32)).resize((W, H), Image.BICUBIC))


def line(seed, a=1.7):
    """1D noise across the width, mean 0, std 1."""
    rng = np.random.default_rng(seed)
    f = np.fft.rfftfreq(W); f[0] = 1
    z = np.fft.irfft((rng.normal(size=f.size) + 1j * rng.normal(size=f.size)) / f ** (a / 2), W)
    return (z - z.mean()) / z.std()


def sky(top, low, at=1.0):
    return top + (low - top) * np.clip(y / at, 0, 1) ** 1.6


def stars(seed, count, below=1.0, where=None):
    rng = np.random.default_rng(seed)
    px, py = rng.integers(0, W, count * 3), rng.integers(0, int(H * below), count * 3)
    if where is not None:  # keep more stars where the mask is bright
        keep = rng.random(px.size) < where[py, px]
        px, py = px[keep], py[keep]
    px, py = px[:count], py[:count]
    s = np.zeros((H, W), np.float32)
    s[py, px] = np.clip(rng.pareto(2.2, px.size) * .25 + .08, 0, 1)
    s = Image.fromarray((s * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.7))  # PIL can't blur float images
    return np.asarray(s, np.float32) / 255 * 2.2


def moon(img, cx, cy, r, seed=1, glow=1.0, cut=0.0):
    """A lit moon with soft limb, faint maria and a halo. cut > 0 bites a crescent out of the right."""
    d = np.hypot(X - cx, Y - cy)
    disc = np.clip(r - d + 1, 0, 1)
    if cut:
        disc *= 1 - np.clip(r - np.hypot(X - cx - cut * r, Y - cy + .15 * r) + 1, 0, 1)
    limb = np.sqrt(np.clip(1 - (d / r) ** 2, 0, 1)) ** .35
    tex = .82 + .18 * fnoise(seed, 1.5)
    halo = glow * (.30 * np.exp(-np.clip(d - r, 0, None) / (r * 1.1)) + .10 * np.exp(-d / (r * 7)))
    img = img + halo * (1 - disc)
    return img * (1 - disc) + disc * (.97 * limb * tex)


def ridge(img, seed, base, amp, lum, a=1.7, tone=None):
    """A hill line: everything below it is filled with lum (plus an optional texture)."""
    h = H * base + amp * line(seed, a)
    m = np.clip((Y - h[None, :]) / 1.5, 0, 1)
    fill = lum if tone is None else lum + tone
    return img * (1 - m) + fill * m


def fog(img, at, width, lum, seed, k=.8):
    band = np.exp(-((y - at) / width) ** 2) * (.5 + .5 * fnoise(seed, 2.0)) * k
    return img * (1 - band) + lum * band


def sea(img, hz, seed, dim=.55):
    """Mirror the sky into water below hz, broken up by horizontal ripples."""
    row = int(H * hz)
    rip = fnoise(seed, 1.6, (544, 40))  # stretched: long thin streaks
    src = np.clip(2 * row - Y + (rip - .5) * 30 * (y - hz).clip(0) * 4, 0, row - 1).astype(int)
    mirror = img[src, X.astype(int)] * dim * (.75 + .5 * rip)
    return np.where(Y >= row, mirror, img)


def glint(img, cx, hz, lum, seed):
    """The moon's broken light path on the water."""
    rip = fnoise(seed, 1.4, (544, 30))
    depth = np.clip(y - hz, 0, None)
    path = np.exp(-((X - cx) / (30 + 900 * depth)) ** 2) * (rip > .55) * (depth > 0)
    return img + path * lum * (1 - depth)


def orb(img, cx, cy, r, b=1.0):
    d = np.hypot(X - cx, Y - cy)
    return img + b * (np.clip(r - d + 1, 0, 1) * .9 + .45 * np.exp(-d / (r * 2.2)) + .08 * np.exp(-d / (r * 12)))


def scene(i):
    if i == 1:  # full moon over misty hills
        img = sky(.10, .32, .75) + stars(1, 1400, .6)
        img = moon(img, W * .68, H * .27, 68, 11)
        for k, (b, a, l) in enumerate([(.6, 35, .24), (.7, 55, .15), (.83, 50, .05)]):
            img = ridge(img, 20 + k, b, a, l)
            img = fog(img, b + .05, .035, .3 - k * .07, 30 + k)
    elif i == 2:  # milky way over a dark ridge
        img = sky(.04, .15, .9)
        dist = (Y - (H * .95 - X * .38)) / (H * .16)
        band = np.exp(-dist ** 2) * (.4 + .6 * fnoise(2, 1.4))
        img += band * .32 - np.clip(fnoise(3, 1.6) - .55, 0, 1) * band * .6
        img += stars(4, 2200) + stars(5, 5000, where=band)
        img = ridge(img, 6, .84, 40, .02, 1.5)
    elif i == 3:  # crescent moon over a still sea
        img = sky(.05, .27, .62) + stars(7, 1600, .55)
        img = moon(img, W * .3, H * .24, 54, 12, .9, cut=.55)
        img = sea(img, .62, 8)
        img = ridge(img, 9, .615, 6, .05, 2.2)
        img = glint(img, W * .3, .62, .35, 10)
    elif i == 4:  # a huge moon sinking behind dunes
        img = sky(.10, .34, .7) + stars(13, 800, .4)
        img = moon(img, W * .52, H * .58, 220, 14, 1.2)
        img = ridge(img, 15, .66, 45, .08, 2.4, fnoise(16, 2.0) * .1)
        img = fog(img, .74, .04, .2, 17, .6)
        img = ridge(img, 18, .82, 35, .03, 2.2)
    elif i == 5:  # floating lights over a lake
        img = sky(.05, .2, .6) + stars(19, 900, .5)
        rng = np.random.default_rng(20)
        for _ in range(14):
            img = orb(img, rng.uniform(.08, .92) * W, rng.uniform(.18, .52) * H, rng.uniform(4, 13), rng.uniform(.5, 1))
        img = ridge(img, 21, .565, 22, .07, 1.9)
        img = sea(img, .6, 22, .6)
    elif i == 6:  # moon ring through thin cloud
        img = sky(.08, .22) + stars(23, 1000, .7)
        cx, cy, r = W * .56, H * .34, 58
        d = np.hypot(X - cx, Y - cy)
        img += .1 * np.exp(-((d - r * 5.5) / (r * .55)) ** 2)
        img = moon(img, cx, cy, r, 24)
        c = np.clip((fnoise(25, 1.7) - .45) / .35, 0, 1) * .85
        img = img * (1 - c) + c * (.1 + .55 * np.exp(-d / 520))
        img = ridge(img, 26, .88, 30, .03, 1.4)
    elif i == 7:  # light beams under a cloud bank at dusk
        img = sky(.07, .5, .72)
        sx, sy = W * .62, H * .36
        ang = np.arctan2(Y - sy, X - sx)
        rays = np.interp(ang, np.linspace(-np.pi, np.pi, W), np.clip(line(27, 1.1), 0, None))
        img += (rays / rays.max()) ** 2 * .45 * np.exp(-np.hypot(X - sx, Y - sy) / 1300) * (Y > sy)
        c = np.clip((fnoise(28, 1.8) - .4) / .3, 0, 1) * np.exp(-((y - .25) / .14) ** 2)
        img = img * (1 - c) + c * (.06 + .3 * np.exp(-np.abs(Y - sy - 30) / 60))
        img = fog(img, .74, .04, .35, 29, .7)
        img = ridge(img, 30, .78, 40, .05)
    else:  # a ringed planet rising over rocks
        img = sky(.02, .09) + stars(31, 4500)
        cx, cy, r = W * .6, H * 1.02, 560
        dx, dy = (X - cx) / r, (Y - cy) / r
        d2 = dx * dx + dy * dy
        nz = np.sqrt(np.clip(1 - d2, 0, 1))
        lit = np.clip(-.55 * dx - .45 * dy + .7 * nz, 0, 1)
        bands = .8 + .2 * np.sin((dy * 9 + dx * 1.5) * np.pi + fnoise(32, 1.3) * 3)
        disc = np.clip((1 - np.sqrt(d2)) * r + 1, 0, 1)
        rim = .5 * np.exp(-((np.sqrt(d2) - 1) * r / 10) ** 2) * np.clip(-dx - dy + .2, 0, 1)
        img = img * (1 - disc) + disc * (.03 + .8 * lit * bands) + rim
        img = ridge(img, 33, .86, 70, .01, 1.2)
    rng = np.random.default_rng(100 + i)
    img = img + rng.normal(0, .006, img.shape)  # a little grain so the gradients don't band
    g = (np.clip(img, 0, 1) * 255).astype(np.uint8)
    Image.fromarray(np.stack([g] * 3, -1)).save(out / f"{i}.jpg", quality=92)


for i in range(1, 9):
    scene(i)
    print(i, "ok")

# Tileable cloud shadow: periodic noise, white with soft grey patches, for a multiply blend.
rng = np.random.default_rng(9)
f = np.fft.fftfreq(512)
r = np.hypot(f[:, None], f[None, :]); r[0, 0] = 1
z = np.real(np.fft.ifft2((rng.normal(size=(512, 512)) + 1j * rng.normal(size=(512, 512))) / r ** 1.9))
z = (z - z.min()) / (z.max() - z.min())
Image.fromarray((255 - np.clip((z - .5) / .4, 0, 1) ** 1.2 * 190).astype(np.uint8)).save(out / "shadow.jpg", quality=85)
print("shadow ok")
