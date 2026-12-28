#!/usr/bin/env python3
"""Turns a picture from an image generator into a rider sprite: takes the magenta background away, finds the size of its pixels,
reads one colour per pixel, brings it to the wanted size and to a few colours, and puts one dark line around it.
Usage: take.py <picture> <out.png> <longest side in pixels> [colours, 16]"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
INK = (11, 15, 32)

def cell(a):  # the distance at which edges repeat; 0 when the picture has no even grid
    out = []
    for ax in (0, 1):
        e = np.abs(np.diff(a, axis=ax)).sum(-1).mean(1 - ax); e = np.maximum(0, e - nd.uniform_filter1d(e, 9)); n = len(e); f = np.abs(np.fft.rfft(e, 8 * n)); q = np.arange(len(f)) / (8 * n)
        ok = (q > 1 / 40) & (q < 1 / 4); k = np.flatnonzero(ok)[f[ok].argmax()]; out.append((1 / q[k], f[k] / f[ok].mean()))
    (x, u), (y, v) = out; return (x + y) / 2 if abs(x - y) < .06 * x and min(u, v) > 5 else 0

def take(src, long, colours=16):
    a = np.asarray(Image.open(src).convert('RGB'), float); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    key = np.median(np.concatenate([a[:6].reshape(-1, 3), a[-6:].reshape(-1, 3), a[:, :6].reshape(-1, 3), a[:, -6:].reshape(-1, 3)]), 0); far = np.sqrt(((a - key) ** 2).sum(-1)); pink = key[0] > 150 and key[2] > 150 and key[1] < 110
    bg = far < 90
    if pink: bg |= np.minimum(r, b) - g > 70  # its shadows and soft edges too
    on = nd.binary_opening(~bg, iterations=1); lb, n = nd.label(on, np.ones((3, 3))); z = nd.sum(on, lb, range(1, n + 1)); on = np.isin(lb, [i + 1 for i, v in enumerate(z) if v > .004 * z.max()])
    ys, xs = np.nonzero(on); y0, y1, x0, x1 = ys.min(), ys.max() + 1, xs.min(), xs.max() + 1; c = cell(a[y0:y1, x0:x1]); A, M = a[y0:y1, x0:x1], on[y0:y1, x0:x1]; print('pixels of the picture:', round(c, 2) or 'no grid', '->', [round(v / c) for v in M.shape[::-1]] if c else '')
    k = long / max(M.shape); W, H = max(1, round(M.shape[1] * k)), max(1, round(M.shape[0] * k))
    # few colours first, then every new pixel takes the one that covers most of it: no mixing, so nothing gets blurred
    P = Image.fromarray(A[M].astype('uint8')[None]).quantize(colours, method=Image.Quantize.MEDIANCUT, dither=0); pal = np.array(P.getpalette()[:colours * 3], float).reshape(-1, 3)
    for _ in range(12):
        px = A[M][::7]; j = ((px[:, None] - pal) ** 2).sum(-1).argmin(1); pal = np.array([np.median(px[j == i], 0) if (j == i).any() else pal[i] for i in range(len(pal))])
    J = np.stack([((A - p) ** 2).sum(-1) for p in pal], -1).argmin(-1); J[~M] = len(pal); o = np.zeros((H, W, 4), 'uint8')
    for y in range(H):
        for x in range(W):
            q = J[int(y / k):max(int(y / k) + 1, int((y + 1) / k)), int(x / k):max(int(x / k) + 1, int((x + 1) / k))]; h = q.shape[0] // 6; v = np.bincount(q[h:q.shape[0] - h, h:q.shape[1] - h].ravel(), minlength=len(pal) + 1)
            if v[-1] < .5 * v.sum(): o[y, x] = [*pal[v[:-1].argmax()].round(), 255]
    o = np.pad(o, ((1, 1), (1, 1), (0, 0))); m = o[..., 3] > 0; lb, n = nd.label(m, np.ones((3, 3))); z = nd.sum(m, lb, range(1, n + 1)); m &= np.isin(lb, [i + 1 for i, v in enumerate(z) if v > 3]); o[~m] = 0
    rim = m & ~nd.binary_erosion(m); dark = o[..., :3].astype(float) @ [.3, .59, .11] < 70
    if (rim & dark).sum() < .6 * rim.sum(): e = nd.binary_dilation(m) & ~m; o[e] = [*INK, 255]  # it came without an outline
    i = Image.fromarray(o, 'RGBA'); return i.crop(i.getbbox())

if __name__ == '__main__': i = take(sys.argv[1], int(sys.argv[3]), int((sys.argv[4:] or [16])[0])); i.save(sys.argv[2]); print(i.size, len(i.getcolors(999)) - 1, 'colours')
