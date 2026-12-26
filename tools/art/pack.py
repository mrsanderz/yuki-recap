# Usage: python3 pack.py <renders> <riders>   -> ../../art.js, every picture the cards draw, as base64 WebP
import sys,io,base64,json,os
from PIL import Image
R,P=sys.argv[1:3];O={};n=lambda f:Image.open(f'{R}/F_{f}.png')
def add(k,im,q,w=None):
    if w and im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    b=io.BytesIO();im.save(b,'WEBP',quality=q,method=6,alpha_quality=85);O[k]=base64.b64encode(b.getvalue()).decode();print(k,im.size,len(b.getvalue())//1024,'KB')
for k in 'day speed fuji night japan aerial mist chair jacket'.split(): add(k,n(k).convert('RGB').resize((1080,1920),Image.LANCZOS),80)
add('snow',n('snow').convert('RGB').resize((720,1280),Image.LANCZOS),72)
trim=lambda im:im.crop(im.getchannel('A').point(lambda v:255*(v>10)).getbbox())
add('goggles',n('goggles'),82);add('mini',trim(n('mini')),82,360)
ski=n('ski');px=1200/(1200/1500*1.9)
for i in range(8): x=600+(i-3.5)*.185*px;add(f'sk{i}',trim(ski.crop((round(x-.092*px),0,round(x+.092*px),1500))),80,96)
for h in (0,1):
    b=n(f'board{h}')
    for i in range(4): x=600+(i-1.5)*.37*px;add(f'bd{h*4+i}',trim(b.crop((round(x-.184*px),0,round(x+.184*px),1500))),80,210)
s=n('sign');q=1000
for i in range(3): y=700-(.52-i*.27)*q;add(f'plank{i}',trim(s.crop((0,round(y-134),1080,round(y+128)))),84)
add('post',trim(s.crop((400,round(700+.33*q),680,round(700+.60*q)))),80);add('rail',trim(s.crop((0,round(700+.605*q),1080,round(700+.70*q)))),82)
for k,w in(('ski1',900),('ski2',927),('board1',760),('board2',545)): add(k,Image.open(f'{P}/{k}.png'),86,w)
out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../art.js');t='// Pictures for the cards (WebP, base64), made by tools/art. Riders are reworked from CC BY 2.0 photos: see CREDITS.md.\nglobalThis.ART = '+json.dumps(O,separators=(',',':'))+';\n';open(out,'w').write(t);print('art.js',len(t)//1024,'KB')
