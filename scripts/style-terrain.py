"""data-src/<resort>/relief/* -> docs/<resort>/terrain-*.jpg.   python3 scripts/style-terrain.py gurgl. Needs numpy and pillow. Snowy relief plus faint contour lines."""
import sys
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter
R = Path(__file__).resolve().parent.parent; W, H = 1200, 900; ID = sys.argv[1]
def join(name):
    f = Image.new('RGB', (W * 2, H * 2))
    for i in range(4): f.paste(Image.open(R / f'data-src/{ID}/relief/{name}-{i}.jpg').convert('RGB'), ((i % 2) * W, (i // 2) * H))
    return np.asarray(f).astype(np.float32)
shade = join('shade').mean(2); old = join('contours')
line = np.clip((old[..., 0] - old[..., 1] - 10) / 45, 0, 1)          # contour lines are the only red
t = np.clip((shade - 35) / 205, 0, 1) ** .8
lo, hi = np.array([152, 173, 192]), np.array([252, 253, 254])
o = lo + (hi - lo) * t[..., None]; a = (.38 * line)[..., None]; o = o * (1 - a) + np.array([98, 126, 150]) * a
bg = np.array([226, 233, 238]); y, x = np.mgrid[0:H * 2, 0:W * 2]    # fade the edge into the page colour
k = np.clip(np.minimum.reduce([x, y, W * 2 - 1 - x, H * 2 - 1 - y]) / 70, 0, 1); k = (k * k * (3 - 2 * k))[..., None]
void = Image.fromarray(((shade > 253) * 255).astype(np.uint8)).filter(ImageFilter.BoxBlur(20)).point(lambda v: 255 * (v > 252)).filter(ImageFilter.MaxFilter(41)).filter(ImageFilter.BoxBlur(14))
k = k * (1 - np.asarray(void)[..., None] / 255)                      # no heights there: outside Tirol
im = Image.fromarray((o * k + bg * (1 - k)).clip(0, 255).astype(np.uint8))
for i in range(4): im.crop(((i % 2) * W, (i // 2) * H, (i % 2 + 1) * W, (i // 2 + 1) * H)).save(R / f'docs/{ID}/terrain-{i}.jpg', quality=86)
