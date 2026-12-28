"""Small kit for the riders of the pixel look: every part is a shape in whole-pixel space, lit by one light from the upper left,
with ink where one form lies over another. Nothing is scaled or blurred, so what is drawn here is what the card shows."""
import numpy as np
from PIL import Image
from scipy import ndimage as nd

INK = '0b1326'
RAMP = {  # deep, shade, base, light
    'red': '7a1f1f b8322a e04a30 ff8a5c', 'cream': '7c8499 a9b4c6 dfe8f2 ffffff', 'navy': '101f38 1b3556 2b5480 5288b6', 'dark': '0b1326 1b2438 303d58 5c6d8e',
    'orange': '9a4a18 d9701f f6a04b ffd08a', 'skin': '9c5438 d98e68 f3bd96 ffdcc0', 'white': '6f94c4 a9c6e6 e6f0fa ffffff', 'gold': '8a5a14 d08a1e f6c64b fff0a8',
    'grey': '39415a 5d6885 8f9cb8 c8d2e4', 'lens': '7a1f1f ee6a35 f6a04b fff0a8', 'ice': '1f4e79 4f8fc0 7fb4dc dcecf7', 'teal': '1d5a5c 2f8a84 5cc0ae b8ecd8', 'maroon': '5a1424 9a1f30 d0384a f58a88'}
RAMP = {k: v.split() for k, v in RAMP.items()}
rgb = lambda s: tuple(int(s[i:i + 2], 16) for i in (0, 2, 4))

def curve(P, n=6):  # closed Catmull-Rom through the points
    P = np.array(P, float); L = len(P); o = []
    for i in range(L):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % L], P[(i + 2) % L]
        for t in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o)

class Fig:
    def __init__(s, w, h, pad=8):
        s.w, s.h, s.pad = w + 2 * pad, h + 2 * pad, pad; s.px = np.zeros((s.h, s.w, 3)); s.on = np.zeros((s.h, s.w), bool); s.y, s.x = np.mgrid[0:s.h, 0:s.w]
    def poly(s, P, smooth=True):
        P = curve(P) if smooth else np.array(P, float); P = P + s.pad; X, Y = s.x + .5, s.y + .5; m = np.zeros((s.h, s.w), bool)
        for (x0, y0), (x1, y1) in zip(P, np.roll(P, -1, 0)):
            if y0 == y1: continue
            c = (y0 > Y) != (y1 > Y); m ^= c & (X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0)
        return m
    def oval(s, x, y, rx, ry, a=0):
        X, Y = s.x + .5 - x - s.pad, s.y + .5 - y - s.pad; c, q = np.cos(a), np.sin(a); return ((X * c + Y * q) / rx) ** 2 + ((-X * q + Y * c) / ry) ** 2 <= 1
    def put(s, m, mat, ink=True, vol=5, tilt=0, cuts=(-.42, -.02, .62), cast=(1, 2), clip=None):
        """m mask; vol roundness in px (0 flat); tilt >0 turns the plane to the light; cast throws a shadow on what lies below"""
        if clip is not None: m = m & clip
        if ink:  # the line belongs to the lower form
            r = nd.binary_dilation(m, np.ones((3, 3)) if ink == 2 else None) & ~m; s.px[r] = rgb(INK); s.on |= r
        if vol:
            d = nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]; z = np.sqrt(np.clip(1 - (1 - np.clip(d / vol, 0, 1)) ** 2, 0, 1)) * vol; z = nd.gaussian_filter(z, 1.1); gy, gx = np.gradient(z)
        else: gx = gy = np.zeros((s.h, s.w))
        l = (gx * .62 + gy * .78) / np.sqrt(gx ** 2 + gy ** 2 + .55) + tilt; k = sum((l > c).astype(int) for c in cuts); R = np.array([rgb(c) for c in RAMP[mat]], float)
        for _ in range(2):  # flat shapes, no stray dots
            c = np.stack([nd.uniform_filter(((k == i) & m).astype(float), 3) for i in range(4)], -1); own = np.take_along_axis(c, k[..., None], -1)[..., 0]; sw = own < .34; k[sw] = c.argmax(-1)[sw]
        s.px[m] = R[k[m]]; s.on |= m; return m
    def shade(s, m, mat_from=None, step=1):  # one step darker inside m, by looking colours up in their ramps
        up = {rgb(c): rgb(r[max(0, i - step)]) for r in RAMP.values() for i, c in enumerate(r)}
        for y, x in zip(*np.nonzero(m & s.on)): s.px[y, x] = up.get(tuple(int(v) for v in s.px[y, x]), tuple(s.px[y, x]))
    def light(s, m, step=1):
        up = {rgb(c): rgb(r[min(3, i + step)]) for r in RAMP.values() for i, c in enumerate(r)}
        for y, x in zip(*np.nonzero(m & s.on)): s.px[y, x] = up.get(tuple(int(v) for v in s.px[y, x]), tuple(s.px[y, x]))
    def line(s, P, col, w=1, on=None):
        P = [(x + s.pad, y + s.pad) for x, y in P]
        for (x0, y0), (x1, y1) in zip(P, P[1:]):
            n = int(max(abs(x1 - x0), abs(y1 - y0))) + 1
            for t in np.linspace(0, 1, n + 1):
                x, y = int(np.floor(x0 + (x1 - x0) * t)), int(np.floor(y0 + (y1 - y0) * t))
                for dy in range(w):
                    for dx in range(w):
                        if 0 <= y + dy < s.h and 0 <= x + dx < s.w and (on is None or on[y + dy, x + dx]): s.px[y + dy, x + dx] = rgb(col); s.on[y + dy, x + dx] = True
    def text(s, x, y, rows, key):  # a hand-drawn window: '_' keeps the pixel, '.' clears it
        for j, r in enumerate(rows.strip('\n').split('\n')):
            for i, c in enumerate(r.strip()):
                if c == '_': continue
                Y, X = y + j + s.pad, x + i + s.pad; s.on[Y, X] = c != '.'
                if c != '.': s.px[Y, X] = rgb(key[c])
    def image(s, outline=True):
        if outline: r = nd.binary_dilation(s.on) & ~s.on; s.px[r] = rgb(INK); s.on |= r
        ys, xs = np.nonzero(s.on); s.box = (int(xs.min()) - s.pad, int(ys.min()) - s.pad); a = np.dstack([s.px, s.on * 255]).astype('uint8'); return Image.fromarray(a[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'RGBA')
