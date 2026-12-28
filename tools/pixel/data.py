#!/usr/bin/env python3
"""Makes the data of the pixel look: pixel-tc.js and pixel-jp.js (the characters of Fusion Pixel Font 12px that the cards need),
and the four riders inside pixel.js. Usage: data.py <folder with fusion-pixel-12px-proportional-{zh_tw,ja}.otf.woff2 from
github.com/TakWolf/fusion-pixel-font>. Needs: pip install fonttools brotli numpy scipy pillow"""
import base64, collections, io, json, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent; sys.path[:0] = [str(HERE), str(HERE.parent)]
from fontTools import subset
from fontTools.ttLib import TTFont
from fonts import charset
import riders
import numpy as np
from PIL import Image

def font(src, kind, out):
    f = TTFont(src); o = subset.Options(); o.flavor = 'woff2'; o.hinting = False; o.layout_features = []; o.name_IDs = [0, 1, 2, 13, 14]; o.desubroutinize = True
    s = subset.Subsetter(o); s.populate(unicodes=charset(kind)); s.subset(f); f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); n = len(f.getBestCmap())
    miss = [chr(c) for c in charset(kind) if c not in f.getBestCmap()]
    (ROOT / out).write_text(f'// Fusion Pixel Font 12px by TakWolf and contributors, SIL Open Font License 1.1: see fonts/pixel-OFL.txt\n(globalThis.PIXEL_FONT = globalThis.PIXEL_FONT || {{}}).{kind.lower()} = "{base64.b64encode(b.getvalue()).decode()}";\n'); print(out, n, 'characters', b.tell() // 1024, 'KB, missing', len(miss), ''.join(miss[:60]))

def shrink(f, k=1.5):  # the riders are drawn on a grid of 6 card pixels, the cards use 9: every pixel takes the colour that covers most of it
    a = np.asarray(f.image()); x0, y0 = (int(np.floor(v / k)) for v in f.box); W, H = (int(np.ceil((v + s) / k)) for v, s in zip(f.box, a.shape[1::-1])); o = np.zeros((H - y0, W - x0, 4), 'uint8')
    for y in range(y0, H):
        for x in range(x0, W):
            c = collections.Counter()
            for v in range(int(y * k - f.box[1]) - 1, int((y + 1) * k - f.box[1]) + 2):
                for u in range(int(x * k - f.box[0]) - 1, int((x + 1) * k - f.box[0]) + 2):
                    w = max(0, min(u + 1 + f.box[0], (x + 1) * k) - max(u + f.box[0], x * k)) * max(0, min(v + 1 + f.box[1], (y + 1) * k) - max(v + f.box[1], y * k))
                    if w and 0 <= v < a.shape[0] and 0 <= u < a.shape[1] and a[v, u, 3]: c[tuple(a[v, u])] += w
            if sum(c.values()) > .45 * k * k: o[y - y0, x - x0] = c.most_common(1)[0][0]
    return Image.fromarray(o, 'RGBA'), (x0, y0)

if __name__ == '__main__':
    d = pathlib.Path(sys.argv[1])
    for k, l in (('TC', 'zh_tw'), ('JP', 'ja')): font(d / f'fusion-pixel-12px-proportional-{l}.otf.woff2', k, f'pixel-{k.lower()}.js')
    R = {}
    for n, f in riders.ALL.items():
        i, box = shrink(f()); b = io.BytesIO(); i.save(b, 'PNG', optimize=True); R[n] = [*box, base64.b64encode(b.getvalue()).decode()]; print(n, i.size, b.tell(), 'bytes')
    p = ROOT / 'pixel.js'; s = p.read_text('utf8'); s = re.sub(r'const RIDERS = \{.*?\};', lambda m: 'const RIDERS = ' + json.dumps(R, separators=(',', ':')) + ';', s, count=1, flags=re.S); p.write_text(s, 'utf8')
