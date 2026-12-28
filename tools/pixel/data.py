#!/usr/bin/env python3
"""Makes the data of the pixel look: pixel-tc.js and pixel-jp.js (the characters of Fusion Pixel Font 12px that the cards need),
and the riders, landscapes and things inside pixel.js. Usage: data.py <folder with fusion-pixel-12px-proportional-{zh_tw,ja}.otf.woff2 from
github.com/TakWolf/fusion-pixel-font>. Needs: pip install fonttools brotli numpy scipy pillow"""
import base64, io, json, pathlib, re, sys
HERE = pathlib.Path(__file__).resolve().parent; ROOT = HERE.parent.parent; sys.path[:0] = [str(HERE), str(HERE.parent)]
from fontTools import subset
from fontTools.ttLib import TTFont
from fonts import charset
import scenes
from PIL import Image

def font(src, kind, out):
    f = TTFont(src); o = subset.Options(); o.flavor = 'woff2'; o.hinting = False; o.layout_features = []; o.name_IDs = [0, 1, 2, 13, 14]; o.desubroutinize = True
    s = subset.Subsetter(o); s.populate(unicodes=charset(kind)); s.subset(f); f.flavor = 'woff2'; b = io.BytesIO(); f.save(b); n = len(f.getBestCmap())
    miss = [chr(c) for c in charset(kind) if c not in f.getBestCmap()]
    (ROOT / out).write_text(f'// Fusion Pixel Font 12px by TakWolf and contributors, SIL Open Font License 1.1: see fonts/pixel-OFL.txt\n(globalThis.PIXEL_FONT = globalThis.PIXEL_FONT || {{}}).{kind.lower()} = "{base64.b64encode(b.getvalue()).decode()}";\n'); print(out, n, 'characters', b.tell() // 1024, 'KB, missing', len(miss), ''.join(miss[:60]))

# The riders: pictures made with an image generator, cut out by take.py. Where each stands, in the frame of the photo it replaces.
AT = dict(ski1=(8, 6), ski2=(14, 19), board1=(2, 11), board2=(-11, 29))

def png(i): b = io.BytesIO(); i.quantize(255, dither=0).save(b, 'PNG', optimize=True) if i.getextrema()[3][0] == 255 else i.save(b, 'PNG', optimize=True); return base64.b64encode(b.getvalue()).decode()

if __name__ == '__main__':  # without a folder only the pictures are made anew
    if sys.argv[1:]:
        for k, l in (('TC', 'zh_tw'), ('JP', 'ja')): font(pathlib.Path(sys.argv[1]) / f'fusion-pixel-12px-proportional-{l}.otf.woff2', k, f'pixel-{k.lower()}.js')
    R = {}
    for n, at in AT.items(): i = Image.open(HERE / 'art' / f'{n}.png').convert('RGBA'); R[n] = [*at, png(i)]; print(n, i.size, len(R[n][2]) * 3 // 4, 'bytes')
    A = {n: png(f().image()) for n, f in scenes.ALL.items()}; print(len(A), 'scenes and things', sum(map(len, A.values())) * 3 // 4, 'bytes')
    p = ROOT / 'pixel.js'; s = p.read_text('utf8')
    for n, v in (('RIDERS', R), ('THINGS', A)): s, k = re.subn(r'const %s = \{.*?\};' % n, lambda m: f'const {n} = ' + json.dumps(v, separators=(',', ':')) + ';', s, count=1, flags=re.S); assert k
    p.write_text(s, 'utf8')
