import sys;sys.path.insert(0,'.');from lib import *
kind=sys.argv[1];sc=int(sys.argv[2]);spp=int(sys.argv[3])
MX,MY,MZ=(0,9500,-150 if sys.argv[1]=='day' else 150)
s=reset(spp=spp,scale=sc)
K={'day':dict(top=(.045,.20,.50),bot=(.50,.73,.90),hz=(.55,.74,.90),el=28,az=-70,k=5.0,col=(1,.90,.76)),'speed':dict(top=(.03,.15,.40),bot=(.40,.65,.86),hz=(.45,.68,.88),el=26,az=66,k=4.3,col=(1,.90,.76))}[kind]
world(K['top'],K['bot'],k=.6);sun(K['el'],K['az'],K['k'],K['col'])
snow=mat('snow',(.88,.92,.97),.55,bump=[(3,.05),(40,.10)],sss=.15);far=mat('far',(.86,.91,.97),.7,haze=(K['hz'],26000),rock=((.10,.12,.17),.46,.64,.004))
# Hakuba range far away
d=np.load('dem/hakuba.npz');o,Z=terrain('hakuba',far,(float(d['x']),float(d['y'])-(120 if kind=='day' else -110)),math.radians(90),8500,1,base=900);o.location=(MX,MY,MZ);o.scale=(1,1,1.2)
# near slope: falls towards the camera and to the right
u=np.linspace(-90,90,1300);v=np.linspace(-14,220,1700);X,Y=np.meshgrid(u,v)
f=lambda X,Y:.16*Y-.0011*np.maximum(0,Y-60)**2-.10*X+2.6*fbm(X*.022+3,Y*.022,3,3)+.35*fbm(X*.12,Y*.12,5,4)
Z=f(X,Y)
if kind=='day': # carved line down to the rider
    tt=np.linspace(0,1,1500);ty=150*(1-tt)**1.35+17;tx=-14+16*tt+np.sin(tt*17)*(2.5+3.5*tt)
    from scipy.spatial import cKDTree
    T=cKDTree(np.stack([tx,ty],1));D,_=T.query(np.stack([X.ravel(),Y.ravel()],1),distance_upper_bound=3);D=np.where(np.isfinite(D),D,3).reshape(X.shape);Z=Z-.10*np.exp(-(D/.75)**4)-.26*np.exp(-((D-.42)/.2)**2)+.10*np.exp(-((D-.95)/.22)**2)
grid(X,Y,Z,snow,'slope')
gm=mat('green',(.03,.095,.065),.75,haze=(K['hz'],1500));sm=mat('tsnow',(.88,.92,.97),.6,haze=(K['hz'],1500));tm=mat('trunk',(.07,.045,.03),.9);TR=[conifer(f't{i}',gm,sm,tm,i,.86) for i in range(1,5)];r=random.Random(4)
def tree(x,y,h): put(r.choice(TR),(x,y,float(f(np.array([[x]]),np.array([[y]]))[0,0])-.25),(h/10*r.uniform(.8,1.0),h/10*r.uniform(.8,1.0),h/10),r.uniform(0,6.3),r.uniform(-.03,.03))
if kind=='day':
    for _ in range(260): y=r.uniform(38,215);x=8+y*.12+abs(r.gauss(0,1))*y*.22;tree(x,y,r.uniform(6,14))
    for _ in range(200): y=r.uniform(70,215);x=-13-y*.16-abs(r.gauss(0,1))*y*.2;tree(x,y,r.uniform(6,14))
    cam((0,-9,7.2),(0,60,14.5),30)
else:
    for _ in range(300): y=r.uniform(60,215);x=r.choice([-1,1])*(12+y*.12+abs(r.gauss(0,1))*y*.25);tree(x,y,r.uniform(6,14))
    cam((0,-9,3.6),(0,60,15),30)
render(sys.argv[4])
