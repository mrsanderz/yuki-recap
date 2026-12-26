import sys,urllib.request,io,math,numpy as np,concurrent.futures as cf
from PIL import Image
def dem(name,la,lo,z,n):
    x=(lo+180)/360*2**z;r=math.radians(la);y=(1-math.asinh(math.tan(r))/math.pi)/2*2**z;x0,y0=int(x)-n//2,int(y)-n//2
    g=lambda t:(t,np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(f'https://elevation-tiles-prod.s3.amazonaws.com/terrarium/{z}/{x0+t[0]}/{y0+t[1]}.png',timeout=40).read())).convert('RGB')).astype(np.float32))
    A=np.zeros((n*256,n*256),np.float32)
    with cf.ThreadPoolExecutor(12) as e:
        for (i,j),a in e.map(g,[(i,j) for i in range(n) for j in range(n)]): A[j*256:j*256+256,i*256:i*256+256]=a[...,0]*256+a[...,1]+a[...,2]/256-32768
    res=40075016*math.cos(r)/2**z/256;np.savez(f'dem/{name}.npz',a=A,res=res,x=(x-x0)*256,y=(y-y0)*256,x0=x0,y0=y0,z=z);print(name,A.shape,A.min(),A.max(),res)
dem('hakuba',36.70,137.76,12,5);dem('fuji',35.3606,138.7274,12,6);dem('japan',38,137,6,8)
