import sys;sys.path.insert(0,'.');from lib import *
s=reset(spp=int(sys.argv[2]),scale=int(sys.argv[1]));world((.004,.012,.036),(.035,.085,.20),amb=(.12,.22,.5),k=.30)
sun(35,150,.10,(.6,.75,1));snow=mat('snow',(.88,.92,.97),.5,bump=[(4,.05),(40,.1)],sss=.1);gm=mat('green',(.03,.09,.065),.75);tm=mat('trunk',(.07,.045,.03),.9);sm=mat('ts',(.88,.92,.97),.6);st=mat('steel',(.10,.12,.14),.4,metal=.6);lamp=mat('lamp',(1,.86,.6),emit=60)
u=np.linspace(-70,70,2400);v=np.linspace(-12,200,900);X,Y=np.meshgrid(u,v);f=lambda X,Y:.13*Y+1.2*fbm(X*.02+1,Y*.02,2,3);cord=.035*np.sin(X*2*math.pi/.42)*(np.abs(X-Y*.02)<13+Y*.03);grid(X,Y,f(X,Y)+cord,snow)
TR=[conifer(f't{i}',gm,sm,tm,i,.9) for i in range(1,5)];r=random.Random(9);g=lambda x,y:float(f(np.array([[x]]),np.array([[y]]))[0,0])
for _ in range(420): y=r.uniform(16,198);sd=r.choice([-1,1]);x=sd*(15+y*.05+abs(r.gauss(0,1))*y*.16+2*r.random())+y*.02;h=r.uniform(7,14);put(r.choice(TR),(x,y,g(x,y)-.2),h/10,r.uniform(0,6.3))
def cyl(a,b,R,m):
    a,b=Vector(a),Vector(b);bpy.ops.mesh.primitive_cylinder_add(radius=R,depth=(b-a).length,location=(a+b)/2,vertices=16);o=bpy.context.object;o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();o.data.materials.append(m);return o
for i,y in enumerate([26,58,95,140]):
    for sd in(-1,1):
        x=sd*(12.5+y*.035)+y*.02;z=g(x,y);cyl((x,y,z-1),(x,y,z+11),.12,st);bpy.ops.mesh.primitive_cube_add(size=1,location=(x-sd*.35,y-.2,z+11));o=bpy.context.object;o.scale=(.5,.9,.4);o.data.materials.append(lamp)
        d=bpy.data.lights.new('l','SPOT');d.energy=9000;d.color=(1,.84,.60);d.spot_size=2.2;d.spot_blend=.8;d.shadow_soft_size=.3;q=bpy.data.objects.new('l',d);bpy.context.collection.objects.link(q);q.location=(x-sd*.8,y-.6,z+10.8);q.rotation_euler=(Vector((sd*2,y-5,z-2))-q.location).to_track_quat('-Z','Y').to_euler()
cam((0,-9,3.2),(1,60,13.5),30);render(sys.argv[3])
