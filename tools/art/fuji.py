import sys;sys.path.insert(0,'.');from lib import *
s=reset(spp=int(sys.argv[2]),scale=int(sys.argv[1]))
hz=(.62,.76,.90);world((.07,.26,.55),(.62,.78,.92),k=.55,h1=.8);sun(24,-70,5,(1,.88,.74))
d=np.load('dem/fuji.npz');far=mat('fuji',(.90,.93,.98),.7,haze=(hz,90000),rock=((.09,.11,.16),.42,.62,.002))
o,Z=terrain('fuji',far,(float(d['x']),float(d['y'])),0,19000,1.1,base=600,zs=1.35)
# a sea of cloud round the foot
from scipy.ndimage import gaussian_filter
u=np.linspace(-24000,24000,900);X,Y=np.meshgrid(u,u);R=np.hypot(X,Y);C=1000+900*fbm(X*.00016+Y*.00005,Y*.00030,8,3,.38)-900*np.exp(-(R/6500)**2)
cl=mat('cloud',(.93,.95,.98),1,haze=(hz,42000),sss=.4);grid(X,Y,C,cl,'cloud')
cam((3000,-21000,3300),(0,0,2500),50,0,.10);render(sys.argv[3])
