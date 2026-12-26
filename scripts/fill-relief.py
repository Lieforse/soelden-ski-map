"""Beyond the Italian border Land Tirol has no heights. This fills that part of data-src/<resort>/relief/ from South Tyrol's 2.5 m terrain model
(geoservices9.civis.bz.it, CC0), shaded and drawn like Tirol's.   python3 scripts/fill-relief.py gurgl   Run it after fetch-relief.mjs. Needs numpy and pillow."""
import io, re, sys
import numpy as np
from pathlib import Path
from urllib.request import Request, urlopen
from PIL import Image, ImageFilter
R = Path(__file__).resolve().parent.parent; W, H, DX, DY = 1200, 900, 9784, 7338; ID = sys.argv[1]
w, n = map(float, re.search(ID + r": \{.*?relief: \[([\d.]+), ([\d.]+)\]", (R / 'scripts/resorts.mjs').read_text(), re.S).groups())
CRS = 'http://www.opengis.net/def/crs/EPSG/0/3857'
EVERY = 100                                                               # metres between contour lines, as Tirol draws them at this scale
PAD = 800                                                                 # metres more on every side: the server leaves slanted gaps at the edges
box = w - PAD, w + 2 * DX + PAD, n - 2 * DY - PAD, n + PAD
u = f'https://geoservices9.civis.bz.it/geoserver/ows?service=WCS&version=2.0.1&request=GetCoverage&coverageId=p_bz-Elevation__DigitalTerrainModel-2.5m&format=image/tiff&interpolation=http://www.opengis.net/def/interpolation/OGC/1/linear&subsettingCrs={CRS}&outputCrs={CRS}&subset=X({box[0]},{box[1]})&subset=Y({box[2]},{box[3]})&scaleSize=i({W * 2 + 200}),j({H * 2 + 200})'
tif = Image.open(io.BytesIO(urlopen(Request(u, headers={'User-Agent': 'ski-map-data-refresh'}), timeout=100).read()))
m = tif.tag_v2[34264]; there = np.array([[m[0], m[1], m[3]], [m[4], m[5], m[7]], [0, 0, 1]])              # where the file says it lies
to = (np.linalg.inv(there) @ np.array([[DX / W, 0, w], [0, -DY / H, n], [0, 0, 1]]))[:2].ravel().tolist()
place = lambda im, how: np.asarray(im.transform((W * 2, H * 2), Image.AFFINE, to, how)).astype(np.float64)
raw = np.asarray(tif); ok = place(Image.fromarray((raw > 0).astype(np.float32)), Image.BILINEAR) > .999
z = np.where(ok, place(Image.fromarray(np.where(raw > 0, raw, 0).astype(np.float32)), Image.BILINEAR), np.nan)
z[1:-1, 1:-1] = (4 * z[1:-1, 1:-1] + 2 * (z[:-2, 1:-1] + z[2:, 1:-1] + z[1:-1, :-2] + z[1:-1, 2:]) + z[:-2, :-2] + z[:-2, 2:] + z[2:, :-2] + z[2:, 2:]) / 16      # a touch softer: no sampling pattern
def join(name): return np.concatenate([np.concatenate([np.asarray(Image.open(R / f'data-src/{ID}/relief/{name}-{r * 2 + q}.jpg').convert('RGB')) for q in (0, 1)], 1) for r in (0, 1)]).astype(float)
shade, lines = join('shade'), join('contours'); g = shade.mean(2)
mask = lambda m: Image.fromarray((m * 255).astype(np.uint8))
void = np.asarray(mask(g > 253).filter(ImageFilter.BoxBlur(20)).point(lambda v: 255 * (v > 252)).filter(ImageFilter.MaxFilter(47))) > 0          # as in style-terrain.py, up to the edge
ok = np.asarray(mask(ok).filter(ImageFilter.MinFilter(5))) > 0
# Tirol's shading, learnt from the slopes that both have
m = 6378137; lat = np.arctan(np.sinh((n - (np.arange(H * 2) + .5) * DY / H) / m)); px = (DX / W * np.cos(lat))[:, None]
gy, gx = np.gradient(z); gx, gy = gx / px, gy / px; s = np.hypot(gx, gy); nz = 1 / np.sqrt(1 + s * s); nx, ny = gx * nz, gy * nz
def lit(az, f): a = np.radians(az); return np.clip((1 + f * (gy * np.cos(a) - gx * np.sin(a))) / np.sqrt(1 + (f * s) ** 2) / 2 ** .5, 0, 1)      # light from that side, 45 degrees high
F = np.stack([np.ones_like(nz), nx, ny, nz] + [lit(az, f) for az in range(0, 360, 45) for f in (1, 2, 4)], -1)
both = ok & ~void & np.isfinite(F).all(-1); both &= np.asarray(mask(both).filter(ImageFilter.MinFilter(9))) > 0
k = np.linalg.lstsq(F[both], g[both], rcond=None)[0]; own = F @ k; mean, wide = g[both].mean(), g[both].std() / own[both].std(); own = np.clip(np.nan_to_num(mean + (own - mean) * wide, nan=255), 0, 252)
print(both.sum(), 'shared points, correlation', round(np.corrcoef(own[both], g[both])[0, 1], 3), 'mean', round(own[both].mean()), round(g[both].mean()), 'spread', round(own[both].std()), round(g[both].std()))
line = np.clip(1.1 - np.abs((z + EVERY / 2) % EVERY - EVERY / 2) / np.maximum(s * px, .5), 0, 1); line = np.nan_to_num(line)          # about one pixel wide
red = np.stack([own + (230 - own) * line * .4, own * (1 - .3 * line), own * (1 - .3 * line)], -1)
f = np.asarray(mask(void & ok).filter(ImageFilter.BoxBlur(5)))[..., None] / 255 * ok[..., None]
f = np.where((void & ok)[..., None], 1, f)
for name, old, new in (('shade', shade, np.repeat(own[..., None], 3, 2)), ('contours', lines, red)):
    o = Image.fromarray((old * (1 - f) + new * f).clip(0, 255).astype(np.uint8))
    for i in range(4):
        if f[i // 2 * H:(i // 2 + 1) * H, i % 2 * W:(i % 2 + 1) * W].any(): o.crop((i % 2 * W, i // 2 * H, (i % 2 + 1) * W, (i // 2 + 1) * H)).save(R / f'data-src/{ID}/relief/{name}-{i}.jpg', quality=94)
print('without heights now:', round((void & ~ok).mean() * 100, 2), '%')
