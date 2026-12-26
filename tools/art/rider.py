import cv2,numpy as np
# Turn a matted photo into an illustration: enlarge, smooth away noise and photo detail, flatten the tones into soft steps, warm key light, blue shade.
def cc(a,keep=.02):
    n,l,s,_=cv2.connectedComponentsWithStats((a>40).astype(np.uint8));big=s[1:,4].max();ok=np.zeros(n,bool);ok[1:]=s[1:,4]>big*keep;return np.where(ok[l],a,0).astype(np.uint8)
def paint(k,H,fix=None,flat=(),gain=1.25):
    im=cv2.imread(f'm{k}.png',-1);b,a=im[...,:3].copy(),im[...,3].copy()
    if fix: b,a=fix(b,a)
    a=cc(a);f=H/im.shape[0];sz=(int(im.shape[1]*f),H)
    # colour bleeds out under the edge so no old background shows
    m=(a>235).astype(np.uint8);inv=cv2.inpaint(b,((a>8)&(m==0)).astype(np.uint8),4,cv2.INPAINT_TELEA);b=np.where(m[...,None]>0,b,inv)
    B=cv2.resize(b,sz,interpolation=cv2.INTER_CUBIC);A=cv2.resize(a,sz,interpolation=cv2.INTER_CUBIC)
    for _ in range(3): B=cv2.bilateralFilter(B,9,28,7)
    B=cv2.edgePreservingFilter(B,flags=1,sigma_s=14,sigma_r=.22)
    L=cv2.cvtColor(B,cv2.COLOR_BGR2LAB).astype(np.float32);l=L[...,0]/255;l=np.clip((l-.03)*gain,0,1)**.80
    n=9;q=l*n;fr=q-np.floor(q);q=(np.floor(q)+1/(1+np.exp(-(fr-.5)*9)))/n;l=.30*l+.70*q
    L[...,0]=np.clip(l*255,0,255);L[...,1]=128+(L[...,1]-128)*1.16;L[...,2]=128+(L[...,2]-128)*1.16;B=cv2.cvtColor(L.clip(0,255).astype(np.uint8),cv2.COLOR_LAB2BGR).astype(np.float32)
    bl=cv2.GaussianBlur(B,(0,0),1.6);B=B+(B-bl)*1.0
    y=l[...,None];B=B*(1-.0*y)+(1-y)**2*np.array([34,20,8])   # blue air in the shade
    for (x0,y0,x1,y1,s) in flat:                              # soften a part of the face into a plain tone
        x0,x1=int(x0*sz[0]),int(x1*sz[0]);y0,y1=int(y0*H),int(y1*H);R=B[y0:y1,x0:x1];g=cv2.GaussianBlur(R,(0,0),s);yy,xx=np.mgrid[-1:1:R.shape[0]*1j,-1:1:R.shape[1]*1j];w=np.clip(1.6-1.6*(xx**2+yy**2)**1.0,0,1)[...,None];B[y0:y1,x0:x1]=R*(1-w)+g*w
    A=np.clip((A.astype(np.float32)-26)*255/(255-46),0,255);o=np.dstack([B.clip(0,255),A]).astype(np.uint8);ys,xs=np.where(A>12);return o[ys.min():ys.max()+1,xs.min():xs.max()+1]
def unlogo(b,R,thr):          # lettering is lighter than what it is printed on: paint over it
    h,w=b.shape[:2];g=cv2.cvtColor(b,cv2.COLOR_BGR2GRAY)
    for x0,y0,x1,y1 in R:
        m=np.zeros((h,w),np.uint8);ys,ye,xs,xe=int(y0*h),int(y1*h),int(x0*w),int(x1*w);P=g[ys:ye,xs:xe];m[ys:ye,xs:xe]=(P>np.percentile(P,thr)).astype(np.uint8);m=cv2.dilate(m,np.ones((3,3),np.uint8));b=cv2.inpaint(b,m,3,cv2.INPAINT_TELEA)
    return b
def f157(b,a):
    h,w=a.shape
    for P in ([(4.55,0),(5.15,0),(4.92,1.6),(4.80,1.97),(4.66,1.65)],[(5.6,0),(6.15,0),(6.02,2.3),(5.84,2.42),(5.68,2.3)],[(4.5,2.1),(4.72,2.08),(5.16,2.86),(4.95,3.2),(4.78,3.5),(4.6,3.68),(4.35,3.7)],[(4.3,4.3),(4.5,4.5),(4.62,4.66),(4.62,5.0),(4.3,5.1)]): cv2.fillPoly(a,[np.array([[x*w/10,y*h/10] for x,y in P],np.int32)],0)
    return unlogo(b,[(.255,.745,.355,.83),(.585,.80,.73,.865),(.81,.21,.865,.25)],52),a
def tube(a): h,w=a.shape;cv2.rectangle(a,(int(.435*w),int(.175*h)),(int(.497*w),int(.24*h)),0,-1);return a
f77=lambda b,a:(unlogo(b,[(.40,.85,.50,.91),(.19,.855,.262,.915)],60),tube(a))
f41=lambda b,a:(unlogo(b,[(.55,.06,.61,.135)],55),a)
O={'ski1':paint(77,1150,f77,flat=[(.515,.155,.61,.27,3)]),'ski2':paint(157,900,f157,gain=1.3),'board1':paint(41,1100,f41,gain=1.45),'board2':paint(64,1000,gain=1.6)}
S=np.full((900,2400,3),(215,190,165),np.uint8);x=0
for n,o in O.items():
    cv2.imwrite(f'{n}.png',o);f=min(590/o.shape[1],880/o.shape[0]);v=cv2.resize(o,None,fx=f,fy=f,interpolation=cv2.INTER_AREA);h,w=v.shape[:2];q=v[...,3:]/255;S[:h,x:x+w]=S[:h,x:x+w]*(1-q)+v[...,:3]*q;x+=600;print(n,o.shape)
cv2.imwrite('riders.png',S)
