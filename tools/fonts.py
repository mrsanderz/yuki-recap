#!/usr/bin/env python3
"""Makes android/fonts/ so that the app looks right without a network (the website loads the same families from Google Fonts).
Usage: tools/fonts.py <folder with Anton-Regular.ttf, NotoSansTC[wght].ttf, NotoSansJP[wght].ttf from github.com/google/fonts>
Needs: pip install fonttools brotli"""
import pathlib, sys
from concurrent.futures import ProcessPoolExecutor
from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'android/fonts'

def charset(kind):
    own = set(''.join((ROOT / f).read_text('utf8') for f in ('index.html', 'app.js', 'cards.js', 'friends.js', 'resorts.js', 'japan.js')))
    own |= {chr(c) for a, b in ((0x20, 0x17f), (0x2010, 0x2040), (0x2190, 0x2194), (0x3000, 0x30ff), (0xff01, 0xff9f)) for c in range(a, b)}
    # what people type as a name or a place: the common characters of each language, the phone's own font covers the rest
    codec, lead, trail = ('big5', range(0xa4, 0xc7), [*range(0x40, 0x7f), *range(0xa1, 0xff)]) if kind == 'TC' else ('euc_jp', range(0xb0, 0xf5), range(0xa1, 0xff))
    for a in lead:
        for b in trail:
            try: own.add(bytes((a, b)).decode(codec))
            except UnicodeDecodeError: pass
    return {ord(c) for c in own if ord(c) >= 32}

def make(job):
    src, kind, weight, out = job
    f = TTFont(src)
    if weight: f = instancer.instantiateVariableFont(f, {'wght': weight})
    o = subset.Options(); o.flavor = 'woff2'; o.hinting = False; o.layout_features = ['kern', 'palt', 'locl', 'ccmp', 'mark', 'mkmk']; o.name_IDs = [0, 1, 2, 13, 14]
    s = subset.Subsetter(o); s.populate(unicodes=charset(kind) if kind else range(0x20, 0x17f)); s.subset(f); f.flavor = 'woff2'; f.save(OUT / out)
    return out, (OUT / out).stat().st_size, len(f.getGlyphOrder())

if __name__ == '__main__':
    d = pathlib.Path(sys.argv[1]); OUT.mkdir(exist_ok=True)
    jobs = [(d / 'Anton-Regular.ttf', '', 0, 'anton.woff2')] + [(d / f'NotoSans{k}[wght].ttf', k, w, f'{k.lower()}{w}.woff2') for k in ('TC', 'JP') for w in (500, 900)]
    with ProcessPoolExecutor(3) as p:
        for r in p.map(make, jobs): print(*r, flush=True)
    at = 'https://appassets.androidplatform.net/fonts/'  # complete addresses, because the app serves this file under the name of Google's stylesheet
    css = f'@font-face{{font-family:Anton;font-weight:400;src:url({at}anton.woff2)}}\n' + ''.join(f'@font-face{{font-family:"Noto Sans {k}";font-weight:{w};src:url({at}{k.lower()}{w}.woff2)}}\n' for k in ('TC', 'JP') for w in (500, 900))
    (OUT / 'fonts.css').write_text(css)
