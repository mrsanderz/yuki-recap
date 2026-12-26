import sys;sys.path.insert(0,'.');from lib import *;import json,re;from PIL import Image,ImageDraw;from scipy.ndimage import map_coordinates,gaussian_filter
s=reset(1080,1920,int(sys.argv[2]),int(sys.argv[1]));t=open('../../japan.js').read();i=t.index('JAPAN');J=json.loads(re.search(r'\[.*\]',t[i:],re.S).group(0))
k=math.cos(math.radians(37));sc=1.02*1000/(1660*k);Q=2;I=Image.new('L',(1080*Q,1920*Q),0);d=ImageDraw.Draw(I)
for pn,_,R in J:
    if pn=='沖縄県': continue
    for r in R:
        if r[1]<3080: continue
        d.polygon([((46+(r[j]-12930)*k*sc)*Q,(430+(4560-r[j+1])*sc)*Q) for j in range(0,len(r),2)],fill=255)
M=np.asarray(I,np.float32)/255;h,w=M.shape;PX,PY=np.meshgrid(np.arange(w)/Q,np.arange(h)/Q);lon=((PX-46)/(k*sc)+12930)/100;lat=(4560-(PY-430)/sc)/100
D=np.load('dem/japan.npz');A=D['a'];z=int(D['z']);tx=(lon+180)/360*2**z;ty=(1-np.arcsinh(np.tan(np.radians(lat)))/math.pi)/2*2**z;E=map_coordinates(A,[(ty-int(D['y0']))*256,(tx-int(D['x0']))*256],order=1,mode='nearest')
soft=gaussian_filter(M,1.2);Z=np.where(M>.5,np.maximum(E,0),0)*soft/3776*.085+soft*.010
X=(PX-540)/1080;Y=-(PY-960)/1080
world((.4,.5,.6),(.7,.8,.9),amb=(.5,.66,.95),k=.55);sun(28,-48,3.3,(1,.93,.84),3);c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=1;c.sensor_fit='HORIZONTAL';o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=(0,0,3);bpy.context.scene.camera=o
grid(X,Y,Z-.002,mat('land',(.86,.90,.95),.7,bump=(300,.08)),'land')
u=np.linspace(-.6,.6,900);v=np.linspace(-1,1,1500);X,Y=np.meshgrid(u,v);grid(X,Y,.0016*fbm(X*60,Y*90,4,4),mat('sea',(.030,.115,.20),.35,bump=(160,.12)),'sea');render(sys.argv[3])
