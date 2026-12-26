import sys;sys.path.insert(0,'.');from lib import *
kind=sys.argv[1];s=reset(1080,1920,int(sys.argv[3]),int(sys.argv[2]));r=random.Random(5)
snow=mat('snow',(.88,.92,.97),.55,bump=[(3,.05),(40,.10)],sss=.15)
def trees(hz,ds,sn=.9):
    gm=mat('green',(.03,.095,.065),.75,haze=(hz,ds) if ds else None);sm=mat('ts',(.88,.92,.97),.6,haze=(hz,ds) if ds else None);tm=mat('trunk',(.07,.045,.03),.9);return [conifer(f't{i}',gm,sm,tm,i,sn) for i in range(1,5)]
if kind=='aerial':
    world((.4,.5,.6),(.7,.8,.9),amb=(.42,.60,.95),k=.60);sun(30,-8,4.0,(1,.92,.80),.5);T=trees(None,0,.75)
    u=np.linspace(-32,32,1200);v=np.linspace(-56,56,2100);X,Y=np.meshgrid(u,v);f=lambda X,Y:1.3*fbm(X*.05,Y*.05,3,3);w=11+2*0;C=21.5
    ed=lambda y:C+2.2*math.sin(y*.13)+1.5*math.sin(y*.31+1)
    grid(X,Y,f(X,Y)+.018*np.sin(X*2*math.pi/.5)*(np.abs(X)<19),snow);n=0
    while n<330:
        x=r.uniform(-32,32);y=r.uniform(-54,54)
        if abs(x)<ed(y*(1 if x>0 else -1)+(0 if x>0 else 9))+r.uniform(0,2.5): continue
        put(r.choice(T),(x,y,float(f(np.array([[x]]),np.array([[y]]))[0,0])),r.uniform(.55,.95),r.uniform(0,6.3));n+=1
    c=cam((0,-14,90),(0,0,0),50);c.data.type='ORTHO';c.data.ortho_scale=48
if kind=='mist':
    hz=(.50,.68,.88);world((.22,.44,.70),(.58,.75,.91),k=.6,h0=.0,h1=.8);sun(30,-66,4,(1,.90,.78),1);T=trees(hz,190);u=np.linspace(-120,120,900);v=np.linspace(-14,260,900);X,Y=np.meshgrid(u,v);f=lambda X,Y:.06*Y+1.6*fbm(X*.03,Y*.03,3,3)
    grid(X,Y,f(X,Y),mat('sn',(.88,.92,.97),.55,bump=[(3,.05),(40,.10)],haze=(hz,420)))
    for i in range(420):
        y=30+190*r.random()**1.3;x=r.uniform(-1,1)*(9+y*.55);put(r.choice(T),(x,y,float(f(np.array([[x]]),np.array([[y]]))[0,0])-.3),r.uniform(.9,1.7),r.uniform(0,6.3))
    cam((0,-10,4.2),(0,60,17.5),30)
if kind=='chair':
    hz=(.52,.72,.89);world((.04,.19,.47),(.50,.73,.90),k=.6);sun(24,-70,4.2,(1,.90,.76));T=trees(hz,900);st=mat('steel',(.05,.075,.10),.4,metal=.3);seat=mat('seat',(.85,.27,.08),.5,coat=.3);u=np.linspace(-120,120,1100);v=np.linspace(-14,260,1300);X,Y=np.meshgrid(u,v);f=lambda X,Y:.10*Y+.05*X+1.8*fbm(X*.025,Y*.025,6,3);grid(X,Y,f(X,Y),snow);g=lambda x,y:float(f(np.array([[x]]),np.array([[y]]))[0,0])
    for i in range(420):
        y=r.uniform(75,250);x=r.uniform(-1,1)*(20+y*.6)
        if abs(x-13-y*.02)<6: continue
        put(r.choice(T),(x,y,g(x,y)-.3),r.uniform(.8,1.4),r.uniform(0,6.3))
    def cyl(a,b,R,m):
        a,b=Vector(a),Vector(b);bpy.ops.mesh.primitive_cylinder_add(radius=R,depth=(b-a).length,location=(a+b)/2,vertices=20);o=bpy.context.object;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();o.data.materials.append(m);bpy.ops.object.shade_smooth()
    def bx(p,s_,m,rx=0): bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=s_;o.rotation_euler=(rx,0,0);b=o.modifiers.new('b','BEVEL');b.width=.12;b.segments=3;o.data.materials.append(m)
    X0=lambda y:9.5+y*.045;Zc=lambda y:19+.115*y
    for y in(62,140,215): cyl((X0(y)+2,y,g(X0(y)+2,y)-1),(X0(y)+2,y,Zc(y)+.3),.42,st);cyl((X0(y)-1.8,y,Zc(y)+.2),(X0(y)+5.8,y,Zc(y)+.2),.22,st)
    for dx in(-1.4,5.4): cyl((X0(-20)+dx,-20,Zc(-20)),(X0(240)+dx,240,Zc(240)),.05,st)
    def chair(x,y,z):
        cyl((x,y,z),(x,y,z-2.6),.05,st);cyl((x-1.3,y,z-2.6),(x+1.3,y,z-2.6),.05,st)
        for q in(-1.3,1.3): cyl((x+q,y,z-2.6),(x+q,y,z-4.7),.05,st)
        bx((x,y+.1,z-4.7),(2.6,.65,.14),seat);bx((x,y+.45,z-4.1),(2.6,.12,.95),seat,-.15);cyl((x-1.2,y-.7,z-5.5),(x+1.2,y-.7,z-5.5),.045,st)
        for q in(-.8,.8): cyl((x+q,y-.1,z-4.0),(x+q,y-.7,z-5.5),.035,st)
    for y in(22,42,84,106,128,160,185): chair(X0(y)-1.4,y,Zc(y))
    for y in(33,74,95,117,150,175): chair(X0(y)+5.4,y,Zc(y))
    cam((0,-10,5),(0,60,17),30)
render(sys.argv[4])
