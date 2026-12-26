import sys;sys.path.insert(0,'.');from lib import *
s=reset(1080,1920,24,60);world((.4,.5,.6),(.7,.8,.9),amb=(.5,.68,.98),k=.62);sun(24,-55,3.4,(1,.93,.84),3);u=np.linspace(-6,6,1100);v=np.linspace(-10.5,10.5,1900);X,Y=np.meshgrid(u,v);Z=.55*fbm(X*.28,Y*.28,3,3)+.05*fbm(X*2,Y*1.4,5,4)
grid(X,Y,Z,mat('s',(.88,.92,.97),.6,bump=[(14,.10),(90,.16)],sss=.1));c=bpy.data.cameras.new('c');c.type='ORTHO';c.ortho_scale=10.8;c.sensor_fit='HORIZONTAL';o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=(0,0,9);bpy.context.scene.camera=o;render(sys.argv[1])
