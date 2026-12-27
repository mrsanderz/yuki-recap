# python3 terrain.py <work folder>  Heights around every ski area in Japan, from Terrain Tiles on AWS -> ../../terrain.js
import sys,os,io,math,base64,json,urllib.request,numpy as np,concurrent.futures as cf
from PIL import Image
here=os.path.dirname(os.path.abspath(__file__));W=sys.argv[1];os.makedirs(W+'/t',exist_ok=True);Z,G,Q=12,96,int(sys.argv[2]) if len(sys.argv)>2 else 90
R=[]
for l in open(here+'/../../resorts.js',encoding='utf8').read().split('`')[1].strip().split('\n'):
    n,w,s,e,t=l.split('|');w,s,e,t=map(float,(w,s,e,t));la,lo=(s+t)/2,(w+e)/2
    if not(24<la<46 and 128<lo<146.5) or (lo<130.2 and la>34.5) or (la>43.2 and lo<139) or(lo<131 and la>34.9) or (la>45.6): continue
    k=111320*math.cos(math.radians(la));side=min(12000,max(3000,1.5*max((e-w)*k,(t-s)*110570)));R.append((n,la,lo,side))
X=lambda lo:(lo+180)/360*2**Z*256
Y=lambda la:(1-math.asinh(math.tan(math.radians(la)))/math.pi)/2*2**Z*256
def grid(r):
    n,la,lo,side=r;k=111320*math.cos(math.radians(la));u=(np.arange(G)+.5)/G-.5
    return X(lo)+0*u if 0 else np.array([X(lo+a*side/k) for a in u]),np.array([Y(la-a*side/110570) for a in u])
need=set()
for r in R:
    x,y=grid(r);need|={(i,j) for i in range(int(x[0]//256),int((x[-1]+1)//256)+1) for j in range(int(y[0]//256),int((y[-1]+1)//256)+1)}
print(len(R),'areas',len(need),'tiles',flush=True)
def get(t):
    f=f'{W}/t/{t[0]}_{t[1]}.png'
    if not os.path.exists(f):
        for a in range(4):
            try: d=urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{Z}/{t[0]}/{t[1]}.png',timeout=30).read();open(f+'~','wb').write(d);os.rename(f+'~',f);break
            except Exception as e:
                if a==3: raise
with cf.ThreadPoolExecutor(24) as p: list(p.map(get,need))
from functools import lru_cache
@lru_cache(400)
def tile(i,j):
    a=np.asarray(Image.open(f'{W}/t/{i}_{j}.png').convert('RGB')).astype(np.float32);return a[...,0]*256+a[...,1]+a[...,2]/256-32768
C=math.ceil(math.sqrt(len(R)));atlas=np.zeros((math.ceil(len(R)/C)*G,C*G),np.uint8);idx=[]
for q,r in enumerate(R):
    x,y=grid(r);i0,j0=int(x[0]//256),int(y[0]//256);i1,j1=int((x[-1]+1)//256),int((y[-1]+1)//256)
    A=np.vstack([np.hstack([tile(i,j) for i in range(i0,i1+1)]) for j in range(j0,j1+1)]);step=max(1,int(round((x[1]-x[0]))))
    if step>1:
        from scipy.ndimage import uniform_filter;A=uniform_filter(A,step)
    from scipy.ndimage import map_coordinates
    H=map_coordinates(A,np.meshgrid(y-j0*256-.5,x-i0*256-.5,indexing='ij'),order=1,mode='nearest');lo,hi=float(H.min()),float(H.max());hi=max(hi,lo+60)
    atlas[q//C*G:q//C*G+G,q%C*G:q%C*G+G]=np.round((H-lo)/(hi-lo)*255);idx.append(f'{r[0]}|{r[1]:.4f}|{r[2]:.4f}|{r[3]:.0f}|{lo:.0f}|{hi:.0f}')
b=io.BytesIO();Image.fromarray(atlas).save(b,'WEBP',quality=Q,method=6);d=base64.b64encode(b.getvalue()).decode()
open(here+'/../../terrain.js','w',encoding='utf8').write('// Heights around ski areas in Japan (name|lat|lon|side in m|lowest|highest; one square of the picture each), made by tools/art/terrain.py.\n// Terrain Tiles on AWS (Mapzen/Tilezen): contains data from GSI Japan, SRTM and others, see CREDITS.md\nglobalThis.TERRAIN = { n: %d, cols: %d, areas: `%s`, img: "data:image/webp;base64,%s" };\n'%(G,C,'\n'.join(idx),d))
Image.fromarray(atlas).save(W+'/atlas.png');print(atlas.shape,len(d)//1024,'KB')
