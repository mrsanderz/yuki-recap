#!/usr/bin/env python3
"""The landscapes and things of the pixel look, drawn straight on its grid in flat colours (nothing is scaled down).
Usage: scenes.py <out folder> writes them all and a sheet to look at."""
import math, pathlib, random, sys
import numpy as np
from PIL import Image

W, H = 120, 214
C = {k: tuple(int(v[i:i + 2], 16) for i in (0, 2, 4)) for k, v in dict(ink='0b0f20', night='0c2a6b', blue='1c56b8', mid='4a94e8', sky='8cc4fa', ice='c6e4fd', white='ffffff', pine='0f5a34', green='3f8f4a', lime='a6d08a',
     bark='3a2210', wood='8a4a12', gold='d98a24', yellow='f8d078', cream='fdf0c0', wine='7a1408', red='c8341c', orange='f06a34', peach='fcc4a4', slate='4c5468', grey='8890a4', silver='c4c8d4', navy='243250', deep='1c4674', sea='3672ac').items()}

class Pic:
    def __init__(s, w=W, h=H, fill=None): s.w, s.h = w, h; s.a = np.zeros((h, w, 4), 'uint8'); fill and s.rect(0, 0, w, h, fill)
    def dot(s, x, y, c):
        x, y = int(x), int(y)
        if 0 <= x < s.w and 0 <= y < s.h: s.a[y, x] = (0, 0, 0, 0) if c is None else (*C[c], 255)
    def rect(s, x, y, w, h, c): s.a[max(0, y):max(0, y + h), max(0, x):max(0, x + w)] = (*C[c], 255)
    def under(s, f, c, only=None):  # everything below the line y = f(x)
        for x in range(s.w):
            for y in range(max(0, round(f(x))), s.h):
                if only is None or tuple(s.a[y, x, :3]) in [C[k] for k in only]: s.dot(x, y, c)
    def line(s, x0, y0, x1, y1, c):
        n = int(max(abs(x1 - x0), abs(y1 - y0), 1))
        for i in range(n + 1): s.dot(round(x0 + (x1 - x0) * i / n), round(y0 + (y1 - y0) * i / n), c)
    def fill(s, f, c):  # where f(x, y) holds
        for y in range(s.h):
            for x in range(s.w):
                if f(x + .5, y + .5): s.dot(x, y, c)
    def outline(s, c='ink'):
        on = s.a[..., 3] > 0; p = np.pad(on, 1); r = (p[:-2, 1:-1] | p[2:, 1:-1] | p[1:-1, :-2] | p[1:-1, 2:]) & ~on; s.a[r] = (*C[c], 255)
    def image(s): return Image.fromarray(s.a, 'RGBA')

def sky(p, bands, to):  # bands: (first row, colour); two rows of checks where one meets the next
    for i, (y, c) in enumerate(bands):
        p.rect(0, y, W, (bands[i + 1][0] if i + 1 < len(bands) else to) - y, c)
    for i, (y, c) in enumerate(bands[1:]):
        for yy, st, off in ((y - 5, 4, 0), (y - 3, 2, 0), (y - 2, 2, 1), (y - 1, 2, 0)):
            for x in range(off, W, st): p.dot(x, yy, c)
        for x in range(1, W, 4): p.dot(x, y + 1, bands[i][1])

def ridge(p, peaks, base, lit='white', shade='sky', deep='mid', seed=1):
    """Snowy mountains out of facets: every peak has a bright left and a shaded right face with a broken edge between them."""
    r = random.Random(seed)
    for (x, y, l, k) in peaks:  # summit, half widths to the left and right
        d, ed = 0, 0; jl = jr = 0
        for yy in range(y, base):
            t = (yy - y) / (base - y); q = yy - y
            if q % 3 == 0: jl = r.choice((-1, 0, 0, 1)); jr = r.choice((-1, 0, 0, 1)); d += r.choice((-1, 0, 1, 1)) if q > 2 else 0
            a, b = round(x - l * t - jl * (q > 2)), round(x + k * t + jr * (q > 2)); e = max(a, min(b, x + d))
            for xx in range(a, b + 1): p.dot(xx, yy, lit if xx < e else shade)
            if b - e > 5:  # gullies on the shaded side
                for g in (.45, .8):
                    v = round(e + (b - e) * g); 
                    if (q + int(g * 10)) % 7 < 5: p.dot(v, yy, deep); 
                    if (q + int(g * 10)) % 7 < 3: p.dot(v + 1, yy, deep)
            if e - a > 6 and (q % 8) < 4: p.dot(round(a + (e - a) * .55) - q % 8, yy, 'ice'); p.dot(round(a + (e - a) * .55) - q % 8 + 1, yy, 'ice')

def pine(p, x, y, h, snow=True, body='pine', dark='ink', far=False):  # its foot at (x, y)
    th = max(3, round(h / 5)); mx = h * .3
    for q in range(h - 2):
        t = q % th; hw = round(mx * (q + 2) / h * (.55 + .6 * t / th)); yy = y - h + q
        for i in range(-hw, hw + 1):
            c = body if i < hw * .4 else dark
            if snow and (t == 0 or t == 1 and i < 0) and hw > 0: c = 'white' if i <= 0 else 'ice'
            if snow and t == th - 1 and i == -hw and hw > 1: c = 'white'
            p.dot(x + i, yy, c)
    p.dot(x, y - h - 1, 'white' if snow else body)
    for q in (2, 1): p.dot(x, y - q, 'bark' if not far else dark)

def woods(p, x0, x1, f, h0, h1, seed, step=4, **k):
    r = random.Random(seed); L = [(x + r.randint(-1, 1), r.randint(h0, h1)) for x in range(x0, x1, step)]; r.shuffle(L)
    for x, h in L: pine(p, x, round(f(x)) + r.randint(0, 2), h, **k)

def drifts(p, L, c='ice', edge=None):  # soft folds of the slope as crisp lens shapes: (x, y, half width, thickness, tilt)
    for x, y, w, t, k in L:
        for i in range(-w, w + 1):
            m = t * (1 - (i / w) ** 2); y0 = y + k * i
            for q in range(round(m)): p.dot(x + i, round(y0) + q, c)
            if edge and m > 1.5: p.dot(x + i, round(y0), edge)

def slope(p, f, L, extra=()):
    p.under(f, 'white'); drifts(p, L); drifts(p, extra, 'sky')
    for x in range(W): p.dot(x, round(f(x)), 'ice') if (x // 3) % 3 else None

def day(low=0):
    p = Pic(); sky(p, [(0, 'blue'), (9, 'mid'), (52, 'sky'), (82, 'ice')] if not low else [(0, 'blue'), (26, 'mid'), (66, 'sky'), (88, 'ice')], 125); f = lambda x: 109 + 5 * math.sin(x / 23 + .4) + x * .07
    ridge(p, [(38, 90, 20, 20), (80, 91, 18, 18), (102, 80, 30, 30), (60, 83, 24, 27)] if not low else [(36, 93, 18, 20), (80, 90, 22, 24), (57, 85, 22, 25)], 114, seed=3)
    slope(p, f, [(30, 126, 34, 4, .05), (92, 133, 30, 3, .08), (18, 150, 26, 5, .1), (98, 160, 28, 4, -.03), (50, 176, 40, 5, .06), (12, 196, 22, 5, -.05), (94, 192, 34, 7, .04), (46, 206, 30, 4, 0)], [(92, 194, 22, 2, .04), (18, 152, 14, 2, .1)])
    if not low:  # the piste winding down
        for q in range(110, 140):
            t = (q - 110) / 30; x = 64 + 12 * math.sin(t * 5.2) * (.4 + t); w = 1 + t * 3; p.line(x - w, q, x - w + 1, q, 'sky'); p.line(x + w, q, x + w, q, 'ice')
    woods(p, -1, 34, lambda x: 112 + x * .06, 13, 20, 2); woods(p, 84, 124, lambda x: 115 + (x - 84) * .12, 14, 24, 5) if not low else woods(p, 88, 124, lambda x: 113 + (x - 88) * .1, 11, 17, 5); return p

def cone(p, cx, y0, y1, half, top, snowline, seed=0):  # Mt. Fuji: a snow cap with long fingers over a blue body, light from the left
    hh = y1 - y0
    for yy in range(y0, y1):
        t = (yy - y0) / hh; h = top + (half - top) * t ** 1.35; e = cx + 1 + .12 * h + round(1.4 * math.sin(yy / 2.3 + seed))
        for x in range(round(cx - h), round(cx + h) + 1):
            u = (x - cx) / max(1, h); f = snowline + .30 * abs(((u * 3.5 + 10.2) % 1) * 2 - 1) - .13 * abs(((u * 8.5 + 10) % 1) * 2 - 1); cap = t < f
            c = ('white' if x < e else 'ice') if cap else ('sea' if x < e else 'deep')
            if cap and x >= e and abs(((u * 6) % 1) - .5) < .17 and t > .15: c = 'sky'
            if cap and x < e and abs(((u * 5) % 1) - .5) < .12 and t > .3: c = 'ice'
            if not cap and x < e and abs(((u * 7) % 1) - .5) < .15: c = 'mid'
            if not cap and x >= e and abs(((u * 7) % 1) - .5) < .15: c = 'navy'
            p.dot(x, yy, c)

def fuji():
    p = Pic(); sky(p, [(0, 'mid'), (4, 'sky'), (122, 'ice')], 150); cone(p, 60, 92, 150, 68, 5, .42)
    for x, c in ((55, 'white'), (56, 'white'), (58, 'white'), (61, 'white'), (62, 'ice'), (64, 'ice')): p.dot(x, 91, c)
    for y0, a, c, z in ((141, 4, 'ice', 0), (145, 4.4, 'white', 1), (158, 3.4, 'ice', 5), (162, 4, 'white', 6), (180, 3, 'ice', 2), (184, 3.4, 'white', 3)): p.under(lambda x: y0 - abs(a * math.sin(x / 8 + z)) - abs(2 * math.sin(x / 3.7 + z * 2)), c)
    drifts(p, [(24, 196, 20, 3, 0), (88, 203, 24, 3, 0)]); return p

def mist():
    p = Pic(); sky(p, [(0, 'sky'), (58, 'ice')], 140); f = lambda x: 131 + 2 * math.sin(x / 19)
    woods(p, -2, 124, lambda x: 124, 20, 32, 4, 5, snow=False, body='sky', dark='sky'); woods(p, 0, 124, lambda x: 129, 14, 26, 11, 6, body='sea', dark='deep'); slope(p, f, [(24, 142, 30, 3, .02), (90, 150, 34, 4, -.02), (40, 170, 34, 4, 0), (100, 186, 26, 4, 0), (14, 200, 24, 4, 0)]); return p

def night():
    p = Pic(); sky(p, [(0, 'ink'), (34, 'navy'), (70, 'night')], 116); r = random.Random(4)
    for _ in range(46): p.dot(r.randrange(W), r.randrange(82), r.choice(('ice', 'grey', 'white')))
    p.rect(0, 112, W, 102, 'deep')
    for y in range(112, H):  # groomed snow, lit near the lamps
        for x in range(W):
            u = (x - 60) / (y - 100); k = math.floor(u * 7); c = ('ice', 'sky') if y < 124 else ('sky', 'sea') if y < 140 else ('sea', 'deep') if y < 168 else ('deep', 'navy') if y < 192 else ('navy', 'ink'); p.dot(x, y, c[k % 2])
    for q in range(5):
        for s in (-1, 1): x = 60 + s * (14 + q * 11); woods(p, x - 3, x + 5, lambda _: 114 + q * q * .9, 9 + q * 5, 12 + q * 6, q * 7 + s, 5, body='pine', dark='ink')
    for x, y, h in ((36, 96, 18), (84, 96, 18), (15, 82, 34), (105, 82, 34)):
        p.line(x, y, x, y + h, 'grey'); s = 1 if x < 60 else -1; p.rect(min(x, x + s * 3), y - 1, 4, 2, 'cream'); p.rect(min(x, x + s * 3), y - 2, 4, 1, 'slate'); p.dot(x + s * 5, y + 1, 'yellow'); p.dot(x + s * 2, y + 2, 'yellow')
    return p

def chair():
    p = Pic(); sky(p, [(0, 'blue'), (7, 'mid'), (58, 'sky'), (90, 'ice')], 130); f = lambda x: 122 + 1.6 * math.sin(x / 21); woods(p, -2, 124, f, 9, 14, 9, 5); slope(p, f, [(30, 134, 30, 3, .03), (92, 146, 28, 4, 0), (28, 166, 30, 4, 0), (90, 186, 32, 5, 0), (20, 202, 24, 3, 0)])
    p.line(78, 96, 120, 18, 'ink'); p.line(78, 97, 120, 62, 'ink')
    p.rect(78, 95, 2, 30, 'slate'); p.rect(73, 95, 12, 2, 'ink'); p.rect(74, 97, 2, 2, 'slate'); p.rect(82, 97, 2, 2, 'slate')
    def seat(x, y):
        p.line(x, y, x, y + 7, 'ink'); p.rect(x - 4, y + 7, 9, 1, 'ink'); p.rect(x - 4, y + 8, 1, 6, 'ink'); p.rect(x + 4, y + 8, 1, 6, 'ink'); p.rect(x - 3, y + 9, 7, 3, 'orange'); p.rect(x - 3, y + 12, 7, 2, 'red'); p.rect(x - 4, y + 14, 9, 1, 'ink')
    seat(90, 74); seat(100, 79); return p

def aerial():
    p = Pic(fill='white'); drifts(p, [(40, 20, 22, 4, .1), (78, 48, 20, 4, -.08), (44, 78, 26, 4, .05), (80, 104, 20, 3, .1), (40, 132, 22, 4, -.05), (76, 160, 24, 4, .04), (46, 190, 22, 4, 0)]); r = random.Random(3)
    for side in (0, 1):
        y = -4
        while y < H + 6:
            x = (r.randint(-1, 5) if not side else W - r.randint(0, 6)); R = r.randint(5, 8)
            for v in range(-R, R + 1):
                for u in range(-R, R + 1):
                    if math.hypot(u, v) <= R - .35 - 1.1 * (math.sin(math.atan2(v, u) * 7 + R) > .1): p.dot(x + u + 3, y + v + 3, 'sky') if tuple(p.a[min(H - 1, max(0, y + v + 3)), min(W - 1, max(0, x + u + 3)), :3]) in (C['white'], C['ice']) else None
            for v in range(-R, R + 1):
                for u in range(-R, R + 1):
                    if math.hypot(u, v) <= R - .35 - 1.1 * (math.sin(math.atan2(v, u) * 7 + R) > .1): p.dot(x + u, y + v, 'white' if u + v < -R * .55 else 'ice' if u + v < -R * .3 and u % 2 else 'green' if u + v < 1 else 'pine' if u + v < R * .7 else 'ink')
            y += r.randint(9, 15)
    return p

def snow():
    p = Pic(fill='white'); r = random.Random(12); L = []
    for j in range(17):
        for i in range(3): L.append((i * 46 + r.randint(-8, 30), j * 13 + r.randint(-3, 5), r.randint(7, 17), r.choice((2, 2, 3)), r.choice((-.18, -.12, -.08))))
    drifts(p, L); 
    for _ in range(40): x, y = r.randrange(W), r.randrange(H); p.dot(x, y, 'sky'); p.dot(x + 1, y, 'sky')
    return p

def jacket():
    p = Pic(fill='sea'); 
    for i, y in enumerate(range(-6, H, 17)):  # quilted down, one puff after the other
        for x in range(W):
            b = 1.7 * math.sin(x / 9 + i * 1.7) + (3 if abs(x - 60) < 10 else 0) * (1 - abs(x - 60) / 10); y0 = round(y + b)
            for q in range(17): c = 'mid' if q in (3, 4) and (x + i * 5) % 23 < 15 else 'sea' if q < 9 else 'deep' if q < 15 else 'navy' if q == 15 else 'ink'; p.dot(x, y0 + q, c)
            if (x * 7 + i * 13) % 19 == 0:
                for q in (13, 14): p.dot(x, y0 + q, 'navy')
    p.rect(55, 0, 10, H, 'navy'); p.rect(55, 0, 1, H, 'ink'); p.rect(64, 0, 1, H, 'ink')
    for y in range(0, H, 2): p.rect(58 + y // 2 % 2, y, 3, 1, 'gold')
    p.rect(57, 12, 6, 5, 'silver'); p.rect(58, 13, 4, 3, 'grey'); p.rect(57, 17, 6, 18, 'ink'); p.rect(58, 17, 4, 17, 'orange'); p.rect(58, 17, 1, 17, 'yellow'); return p

def curve(P, n=6):  # closed Catmull-Rom through the points
    P = np.array(P, float); L = len(P); o = []
    for i in range(L):
        a, b, c, d = P[i - 1], P[i], P[(i + 1) % L], P[(i + 2) % L]
        for t in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(o)

def lens_shape(p):
    P = [(-37, -28), (-18, -31), (0, -31.5), (18, -31), (37, -28), (47, -17), (48.5, 0), (44, 17), (35, 28), (24, 28.5), (14, 21), (7, 13), (0, 10.5)]; P += [(-x, y) for x, y in P[:0:-1] if x > 0 and y > -17.5 and (x, y) != (47, -17)] + [(-47, -17)]; P = [P[i] for i in sorted(range(len(P)), key=lambda i: math.atan2(P[i][1] + 6, P[i][0]))]; Q = curve(P, 8) + (60, 50); m = np.zeros((p.h, p.w), bool)
    Y, X = np.mgrid[0:p.h, 0:p.w] + .5
    for (x0, y0), (x1, y1) in zip(Q, np.roll(Q, -1, 0)):
        if y0 != y1: m ^= ((y0 > Y) != (y1 > Y)) & (X < (x1 - x0) * (Y - y0) / (y1 - y0) + x0)
    return m

def goggles():
    from scipy import ndimage as nd
    p = Pic(120, 100); hole = lens_shape(p)
    for y0, h, c in ((39, 24, 'ink'), (40, 5, 'orange'), (45, 3, 'navy'), (48, 2, 'white'), (50, 3, 'navy'), (53, 2, 'white'), (55, 3, 'navy'), (58, 4, 'orange')): p.rect(0, y0, 12, h, c); p.rect(108, y0, 12, h, c)
    d = nd.distance_transform_edt(~hole)
    for r, c in ((7.6, 'ink'), (6.7, 'orange'), (4.9, 'navy'), (1.3, 'ink')): p.a[d <= r] = (*C[c], 255)
    Y, X = np.mgrid[0:100, 0:120]; p.a[(d > 5.6) & (d <= 6.7) & (Y < 40) & (X < 84)] = (*C['peach'], 255); p.a[(d > 3.6) & (d <= 4.9) & (Y < 46) & (X < 90)] = (*C['slate'], 255); p.a[(d > 5.6) & (d <= 6.7) & (Y > 60)] = (*C['red'], 255)
    for x in (4, 108): p.rect(x, 40, 8, 22, 'ink'); p.rect(x + 1, 41, 6, 20, 'slate'); p.rect(x + 2, 42, 1, 18, 'grey'); p.rect(x + 6, 42, 1, 18, 'navy')
    p.a[hole] = 0; return p

def lens():  # what the goggles let through: white, so that the page can cut the view with it
    p = Pic(120, 100); p.a[lens_shape(p)] = (*C['white'], 255); return p

def plank(c, d, seed):
    p = Pic(104, 23); r = random.Random(seed); p.rect(0, 4, 95, 18, c)
    for i in range(9): p.rect(95 + i, 4 + i, 1, 18 - 2 * i, c)
    for y in (9, 14, 18):  # grain
        x = r.randint(2, 12)
        while x < 90: n = r.randint(6, 20); p.rect(x, y, n, 1, d); x += n + r.randint(5, 14)
    p.rect(0, 21, 95, 1, d)
    p.outline(); q = Pic(106, 25); q.a[1:24, 1:105] = p.a; k = 0
    for x in range(0, 98):  # snow lying on it
        t = round(3.6 + 1.3 * math.sin(x / 7 + seed) + .8 * math.sin(x / 3.1)); y1 = 6 + round(1.2 * math.sin(x / 5 + seed * 2)); y0 = max(0, 4 - t) if 1 < x < 96 else 3
        for y in range(y0, y1): q.dot(x, y, 'white' if y < y1 - 1 else 'ice')
        q.dot(x, y1, 'ink')
    return q

def rail():
    p = Pic(114, 11); p.rect(0, 4, 114, 6, 'wood'); p.rect(0, 4, 114, 1, 'gold'); p.rect(0, 9, 114, 1, 'bark'); r = random.Random(2)
    for _ in range(12): p.rect(r.randrange(108), r.choice((6, 7)), r.randint(4, 9), 1, 'bark')
    p.rect(0, 10, 114, 1, 'ink')
    for x in range(114):
        for y in range(round(2.4 - 1.2 * math.sin(x / 8)), 5): p.dot(x, y, 'white' if y < 4 else 'ice')
    return p

def post():
    p = Pic(8, 32); p.rect(0, 0, 8, 32, 'wood'); p.rect(0, 0, 1, 32, 'ink'); p.rect(7, 0, 1, 32, 'ink'); p.rect(1, 0, 1, 32, 'gold'); p.rect(6, 0, 1, 32, 'bark')
    for x, y, h in ((3, 2, 9), (4, 16, 7), (3, 26, 5)): p.rect(x, y, 1, h, 'bark')
    return p

def sea():
    p = Pic(fill='deep'); r = random.Random(6)
    for _ in range(70): x, y, n = r.randrange(W), r.randrange(H), r.randint(2, 5); p.rect(x, y, n, 1, 'sea'); p.rect(x + n, y - 1, 1, 1, 'sea')
    return p

def mini(w):  # one Mt. Fuji of the tally
    h = max(3, round(w * .4)); p = Pic(w, h); m = (w - 1) / 2; top = 1 if w > 11 else .5; cap = round(h * .5)
    for y in range(h):
        a = top + (m - top) * (y / (h - 1)) ** 1.15
        for x in range(math.ceil(m - a - .3), math.floor(m + a + .3) + 1): lit = x <= m + (y % 2); p.dot(x, y, ('white' if lit else 'sky') if y < cap or y == cap and x % 3 or y == cap + 1 and h > 5 and x % 3 == 1 else ('mid' if lit else 'sea'))
    return p

ALL = dict(day=day, speed=lambda: day(1), fuji=fuji, mist=mist, night=night, chair=chair, aerial=aerial, snow=snow, jacket=jacket, goggles=goggles, lens=lens,
           plank0=lambda: plank('navy', 'ink', 1), plank1=lambda: plank('red', 'wine', 2), plank2=lambda: plank('green', 'pine', 3), rail=rail, post=post, sea=sea, **{f'mini{w}': (lambda w=w: mini(w)) for w in (21, 17, 14, 12, 10, 8, 6)})
if __name__ == '__main__':
    out = pathlib.Path(sys.argv[1]); S = Image.new('RGB', (1810, 1960), (150, 150, 150)); x = y = 0
    for n, f in ALL.items():
        i = f().image(); i.save(out / f'{n}.png', optimize=True); j = i.resize((i.width * 3, i.height * 3), 0); 
        if x + j.width > 1810: x = 0; y += 650 if y < 650 else 310
        S.paste(j, (x, y), j); x += j.width + 2
    S.save(out / 'scenes.png')
