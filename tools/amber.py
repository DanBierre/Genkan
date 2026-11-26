# S2 grade (ink wash, lit moon) with lifted shadows, plus a blurred glow layer per wallpaper.
import sys, numpy as np
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]
stops = [(0, (16, 16, 18)), (.4, (42, 40, 38)), (.7, (138, 127, 114)), (.88, (232, 130, 95)), (1, (239, 236, 228))]
GAMMA = 0.7  # <1 opens up the shadows so dark detail stays readable
xs = [s[0] for s in stops]
lut = np.stack([np.interp(np.linspace(0, 1, 256), xs, [s[1][c] for s in stops]) for c in range(3)], 1).astype(np.uint8)
thumbs = []
for i in range(1, 9):
    im = Image.open(f"{src}/{i}.jpg").convert("RGB")
    if im.width > 2560: im = im.resize((2560, round(im.height * 2560 / im.width)), Image.LANCZOS)  # lighter for a new tab
    lum = np.asarray(im).astype(np.float32) @ [.2126, .7152, .0722]
    lo, hi = np.percentile(lum, 1), max(np.percentile(lum, 99.7), 1)
    n = np.clip((lum - lo) / (hi - lo), 0, 1) ** GAMMA
    g = lut[(n * 255).astype(np.uint8)]
    Image.fromarray(g).save(f"{out}/{i}.jpg", quality=88)
    # Glow: only the bright parts, blurred, small. Screen-blended on top and faded in and out.
    m = np.clip((n - .6) / .3, 0, 1)[..., None]
    glow = Image.fromarray((g * m).astype(np.uint8)).resize((960, round(960 * im.height / im.width)))
    glow.filter(ImageFilter.GaussianBlur(14)).save(f"{out}/{i}-glow.jpg", quality=80)
    thumbs.append(Image.fromarray(g).resize((640, 272)))
sheet = Image.new("RGB", (1280, 272 * 4))
for i, t in enumerate(thumbs): sheet.paste(t, ((i % 2) * 640, (i // 2) * 272))
sheet.save(sys.argv[3] if len(sys.argv) > 3 else f"{out}/sheet.jpg", quality=85)
