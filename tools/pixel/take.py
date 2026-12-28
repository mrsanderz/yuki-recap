#!/usr/bin/env python3
"""Turns a picture from an image generator into a rider sprite: takes the magenta background away, finds the size of its pixels,
reads one colour per pixel, brings it to the wanted size and to a few colours, and puts one dark line around it.
Usage: take.py <picture> <out.png> [longest side in pixels; 0 keeps the grid of the picture] [colours, 24]"""
import collections, math, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
INK = (11, 15, 32)

def cell(a):  # the distance at which edges repeat; 0 when the picture has no even grid
    out = []
    for ax in (0, 1):
        e = np.abs(np.diff(a, axis=ax)).sum(-1).mean(1 - ax); e = np.maximum(0, e - nd.uniform_filter1d(e, 9)); n = len(e); f = np.abs(np.fft.rfft(e, 8 * n)); q = np.arange(len(f)) / (8 * n)
        ok = (q > 1 / 40) & (q < 1 / 4); k = np.flatnonzero(ok)[f[ok].argmax()]
        for d in (4, 3, 2):  # the grid itself rather than one of its overtones
            j = k // d; w = f[max(1, j - 6):j + 7]
            if j > 8 * n / 60 and w.max() > .35 * f[k]: k = j - 6 + int(w.argmax()); break
        out.append((1 / q[k], f[k] / f[ok].mean()))
    (x, u), (y, v) = out; return (x + y) / 2 if abs(x - y) < .06 * x and min(u, v) > 5 else 0

def take(src, long, colours=24):
    a = np.asarray(Image.open(src).convert('RGB'), float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]), 0); far = np.sqrt(((a - key) ** 2).sum(-1)); pink = key[0] > 150 and key[2] > 150 and key[1] < 110
    bg = far < 90
    if pink: bg |= np.minimum(r, b) - g > 70  # its shadows and soft edges too
    on = nd.binary_opening(~bg, iterations=1); lb, n = nd.label(on, np.ones((3, 3))); z = nd.sum(on, lb, range(1, n + 1)); on = np.isin(lb, [i + 1 for i, v in enumerate(z) if v > .004 * z.max()])
    ys, xs = np.nonzero(on); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; c = cell(a[y0:y1, x0:x1]); A, M = a[y0:y1, x0:x1], on[y0:y1, x0:x1]; print('pixels of the picture:', round(c, 2) or 'no grid', '->', [round(v / c) for v in M.shape[::-1]] if c else '')
    assert long or c, 'no grid found: give a size'; k = long / max(M.shape) if long else 1 / c; W, H = max(1, round(M.shape[1] * k)), max(1, round(M.shape[0] * k))
    # every new pixel takes the middle colour of its square, or the main one of its area: no mixing, so nothing gets blurred
    o = np.zeros((H, W, 4), 'uint8')
    for y in range(H):
        for x in range(W):
            a, b = slice(int(y / k), max(int(y / k) + 1, int((y + 1) / k))), slice(int(x / k), max(int(x / k) + 1, int((x + 1) / k))); q, m = A[a, b], M[a, b]; h = q.shape[0] // 4; q, m = q[h:len(q) - h, h:q.shape[1] - h], m[h:len(m) - h, h:m.shape[1] - h]
            if m.mean() > .5: v = q[m]; c0 = np.median(v, 0); o[y, x] = [*v[((v - c0) ** 2).sum(-1).argmin()].round(), 255]
    # colours that are nearly alike become one, the commonest of them
    F = collections.Counter(map(tuple, o[o[..., 3] > 0][:, :3].tolist())); K = []; near = lambda c: min(K, key=lambda k: math.dist(k, c), default=None)
    for q in range(8, 200, 2):
        K = []
        for c0, _ in sorted(F.items(), key=lambda t: -sum(v for d, v in F.items() if math.dist(d, t[0]) < 12)):
            if not K or math.dist(near(c0), c0) > q: K.append(c0)
        if len(K) <= colours: break
    for y, x in zip(*np.nonzero(o[..., 3])): o[y, x, :3] = near(tuple(o[y, x, :3].tolist()))
    f = o.astype(int); o[(o[..., 3] > 0) & (np.minimum(f[..., 0], f[..., 2]) - f[..., 1] > 60)] = [*INK, 255]  # left-over background between lines
    o = np.pad(o, ((1, 1), (1, 1), (0, 0))); m = o[..., 3] > 0; lb, n = nd.label(m, np.ones((3, 3))); z = nd.sum(m, lb, range(1, n + 1)); m &= np.isin(lb, [i + 1 for i, v in enumerate(z) if v > 3]); o[~m] = 0
    rim = m & ~nd.binary_erosion(m); dark = o[..., :3].astype(float) @ [.3, .59, .11] < 70
    if (rim & dark).sum() < .6 * rim.sum(): e = nd.binary_dilation(m) & ~m; o[e] = [*INK, 255]  # it came without an outline
    i = Image.fromarray(o, 'RGBA'); return i.crop(i.getbbox())

if __name__ == '__main__': i = take(sys.argv[1], int((sys.argv[3:] or [0])[0]), int((sys.argv[4:] or [24])[0])); i.save(sys.argv[2]); print(i.size, len(i.getcolors(999)) - 1, 'colours')
