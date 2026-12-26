import sys;sys.path.insert(0,'.');from lib import *
s=reset(480,270,48,100,True);world((.4,.5,.6),(.7,.8,.9),amb=(.45,.62,.95),k=.5);sun(30,-70,4.6,(1,.88,.74));d=np.load('dem/fuji.npz');from scipy.ndimage import map_coordinates,gaussian_filter
A=gaussian_filter(d['a'],1);r=float(d['res']);u=np.linspace(-15000,15000,900);X,Y=np.meshgrid(u,u);Z=map_coordinates(A,[float(d['y'])-Y/r,float(d['x'])+X/r],order=1);R=np.hypot(X,Y);Z=(Z-1300)*1.5
V=np.stack([X,Y,Z],-1).reshape(-1,3);h,w=Z.shape;I=np.arange(h*w).reshape(h,w);F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);F=F[(V[F][:,:,2]>0).all(1)&(R.reshape(-1)[F]<9000).all(1)];mesh('f',V,F,mat('m',(.90,.93,.98),.7))
c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=13500;c.sensor_fit='HORIZONTAL';c.clip_end=1e6;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=(0,-60000,1900);o.rotation_euler=(math.pi/2,0,0);bpy.context.scene.camera=o;render(sys.argv[1])
