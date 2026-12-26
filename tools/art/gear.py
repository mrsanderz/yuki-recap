import sys;sys.path.insert(0,'.');from lib import *;from PIL import Image,ImageDraw
what,sc,spp,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
def ortho(w):
    d=bpy.data.cameras.new('c');d.type='ORTHO';d.ortho_scale=w;d.sensor_fit='HORIZONTAL';o=bpy.data.objects.new('c',d);bpy.context.collection.objects.link(o);bpy.context.scene.camera=o;return o
def tex(m,img):
    n=m.node_tree.nodes;t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img);t.extension='EXTEND';u=n.new('ShaderNodeUVMap');m.node_tree.links.new(u.outputs[0],t.inputs[0]);m.node_tree.links.new(t.outputs[0],n['Principled BSDF'].inputs['Base Color'])
def box(p,s,m,bev=.004):
    bpy.ops.mesh.primitive_cube_add(size=1,location=p);o=bpy.context.object;o.scale=s;bpy.ops.object.transform_apply(location=False,scale=True);b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=3;o.data.materials.append(m);return o
PAL=[((24,58,92),(238,108,56),(244,240,230)),((24,44,66),(236,104,50),(250,214,120)),((240,240,236),(40,96,140),(238,108,56)),((28,96,104),(244,196,72),(236,238,232)),((178,44,48),(250,236,214),(26,30,40)),((20,26,36),(96,176,210),(240,240,238)),((244,190,62),(24,58,92),(244,240,230)),((120,170,200),(22,44,70),(250,250,246))]
def art(i,w,h,fn):
    a,b,c=PAL[i];r=random.Random(i*7+3);I=Image.new('RGB',(w,h),a);d=ImageDraw.Draw(I);k=i%4
    if k==0:
        for j,(y,cc) in enumerate([(.16,b),(.20,c),(.24,b)]): d.polygon([(0,h*y+w),(w/2,h*y),(w,h*y+w),(w,h*y+w+h*.03),(w/2,h*y+h*.03),(0,h*y+w+h*.03)],fill=cc)
        d.rectangle([0,h*.8,w,h],fill=b);d.rectangle([0,h*.785,w,h*.795],fill=c)
    if k==1:
        d.rectangle([0,0,w,h*.42],fill=b)
        for s_,cc in((0,c),(.045,a)):
            P=[(0,h*(.42+s_))];y=.42
            for j in range(9): P.append((w*j/8,h*(.36+s_-.07*(j%2)-r.random()*.03)))
            d.polygon(P+[(w,h*(.46+s_)),(0,h*(.46+s_))],fill=cc)
        d.ellipse([w*.25,h*.13,w*.75,h*.13+w*.5],fill=(255,250,235));d.rectangle([0,h*.86,w,h*.875],fill=c)
    if k==2:
        for j in range(-4,40): 
            if j%3==0: d.polygon([(0,h*j*.04+w),(w,h*j*.04),(w,h*(j*.04+.022)),(0,h*(j*.04+.022)+w)],fill=b)
        d.rectangle([0,h*.40,w,h*.62],fill=a);d.rectangle([0,h*.395,w,h*.402],fill=c);d.rectangle([0,h*.618,w,h*.625],fill=c)
    if k==3:
        d.rectangle([w*.42,0,w*.58,h],fill=b);d.rectangle([w*.62,0,w*.68,h],fill=c);d.rectangle([0,h*.12,w,h*.17],fill=c);d.rectangle([0,h*.9,w,h],fill=b)
    I.save(fn)
if what in('ski','board'):
    s=reset(1200,1500,spp,sc,True);world((.4,.5,.6),(.7,.8,.9),amb=(.6,.72,.9),k=.42);sun(38,-140,2.3,(1,.94,.86),4);ski=what=='ski';L=1.8 if ski else 1.6
    W0=.40 if ski else .40; c=ortho(W0*8*(1.0 if ski else 1.0) if 0 else (1200/1500*1.9));c.location=(0,-6,.95);c.rotation_euler=(math.pi/2,0,0)
    blk=mat('blk',(.02,.022,.028),.35,coat=.4);met=mat('met',(.5,.52,.55),.3,metal=.9)
    for i in range(8):
        fn=f'{sys.path[0] if 0 else "."}/out/art_{what}{i}.png';art(i,256,2048,fn);m=mat(f'top{i}',(1,1,1),.25,coat=.7);import os;tex(m,os.path.abspath(fn));x0=(i-3.5)*(.185)
        if not ski: x0=(i%4-1.5)*.37
        if not ski and (i//4)!=(int(sys.argv[5]) if len(sys.argv)>5 else 0): continue
        N,Kk=160,14;V=[];U=[]
        for a in range(N+1):
            t=a/N;z=t*L
            if ski: hw=.043+.018*abs(2*t-1)**2.2; e=min(1,(1-t)/.055);hw*=math.sqrt(max(0,1-(1-e)**2))**.8 if t>.945 else 1;e2=min(1,t/.02);hw*=.55+.45*e2;y=-.10*max(0,(t-.90)/.10)**2-.03*max(0,(.04-t)/.04)**2
            else: hw=.122+.030*abs(2*t-1)**2; e=min(1,min(t,1-t)/.105);hw*=math.sqrt(max(0,1-(1-e)**2.2));y=-.075*max(0,(abs(2*t-1)-.78)/.22)**2
            for k in range(Kk+1): u=k/Kk*2-1;V.append((x0+u*hw,y*-1 -.012*(1-u**6),z+.02));U.append(((u+1)/2*(hw/.07 if 0 else 1),t))
        I=np.arange((N+1)*(Kk+1)).reshape(N+1,Kk+1);F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);o=mesh('s',V,F,m);uv=o.data.uv_layers.new(name='UVMap');uv.data.foreach_set('uv',np.asarray(U,np.float32)[F.ravel()].ravel());so=o.modifiers.new('s','SOLIDIFY');so.thickness=.012;so.offset=1
        if ski:
            z=.80;box((x0,-.035,z+.17),(.066,.05,.075),blk,.012);box((x0,-.06,z+.185),(.035,.03,.05),met,.01);box((x0,-.02,z),(.06,.02,.26),blk,.006);box((x0,-.045,z-.15),(.062,.07,.09),blk,.014);box((x0,-.07,z-.12),(.03,.03,.05),met,.01)
        else:
            for z,rt in((.50,.12),(1.12,-.26)):
                for q in(box((x0,-.03,z),(.235,.03,.10),blk,.02),box((x0,-.075,z+.02),(.17,.05,.035),blk,.016),box((x0+.05,-.07,z-.03),(.12,.045,.03),blk,.014),box((x0-.105,-.10,z),(.03,.17,.10),blk,.014)): q.rotation_euler=(0,rt,0)
                box((x0+.03,-.105,z+.02),(.035,.02,.02),met,.006)
    render(out)
if what=='jacket':
    s=reset(1080,1920,spp,sc);world((.4,.5,.6),(.7,.8,.9),amb=(.75,.82,.95),k=.42);sun(38,-138,2.5,(1,.93,.84),6);c=ortho(1.08);c.location=(0,-6,0);c.rotation_euler=(math.pi/2,0,0)
    u=np.linspace(-.6,.6,1400);v=np.linspace(-1.02,1.02,2300);X,Z=np.meshgrid(u,v);side=np.abs(X);q=(Z+.05*np.sin(X*3+1)+.01*np.sin(X*17)*(side>.05)+ .02*side)/.215;p=np.abs(np.sin(q*math.pi))
    from scipy.ndimage import gaussian_filter
    pf=.075*p**.6*np.clip((side-.045)/.06,0,1)**.5;wr=.013*fbm(X*9+2*np.sin(q),Z*9,2,3,.45)*np.exp(-((1-p)/.55)**-0 if 0 else 0*p)*np.clip((side-.04)/.05,0,1);wr+=.020*np.abs(fbm(X*26,Z*4,7,3))*(1-p)**1.5
    Y=-(pf+gaussian_filter(wr,1.5));cl=mat('cloth',(.028,.13,.20),.55,bump=[(18,.12),(900,.10)],spec=.4);n=cl.node_tree.nodes['Principled BSDF'];n.inputs['Sheen Weight'].default_value=.35;grid(X,Y,Z,cl)
    tp=mat('tape',(.008,.022,.035),.8,bump=(700,.3));box((0,-.012,0),(.062,.022,2.1),tp,.004);br=mat('teeth',(.95,.40,.10),.35);[box(((.0065 if i%2 else -.0065),-.030,-1+i*.0105),(.017,.014,.0065),br,.002) for i in range(191)]
    me=mat('met',(.62,.64,.66),.22,metal=1);wb=mat('web',(.95,.33,.10),.8,bump=(500,.4));pl=mat('pass',(.90,.915,.93),.35,coat=.5)
    box((0,-.052,.80),(.045,.03,.10),me,.012);box((0,-.10,.66),(.030,.006,.24),wb,.002)
    bpy.ops.mesh.primitive_torus_add(location=(0,-.08,.765),major_radius=.030,minor_radius=.005,rotation=(math.pi/2,0,0));bpy.context.object.data.materials.append(me)
    ps=box((0,-.125,-.055),(.848,.014,1.40),pl,.0);ps.modifiers.clear();bm=ps.modifiers.new('b','BEVEL');bm.width=.05;bm.segments=12;bm.affect='EDGES';bm.limit_method='WEIGHT'
    at_=ps.data.attributes.new('bevel_weight_edge','FLOAT','EDGE')
    for e in ps.data.edges: a,b=[ps.data.vertices[i].co for i in e.vertices];at_.data[e.index].value=1.0 if abs(a.y-b.y)>.005 else 0
    ps.rotation_euler=(0,math.radians(1.6),0);render(out)
if what=='sign':
    s=reset(1080,1400,spp,sc,True);world((.4,.5,.6),(.7,.8,.9),amb=(.62,.74,.95),k=.45);sun(36,-145,2.4,(1,.92,.82),2);c=ortho(1.08);c.location=(0,-6,0);c.rotation_euler=(math.pi/2,0,0);sn=mat('sn',(.9,.93,.97),.6,bump=[(30,.1),(200,.15)],sss=.2)
    def plank(z,col,d):
        m=mat('p',col,.5,coat=.15);n=m.node_tree.nodes;t=n.new('ShaderNodeTexWave');t.inputs['Scale'].default_value=2.2;t.inputs['Distortion'].default_value=9;t.inputs['Detail'].default_value=4;t.bands_direction='Z';g=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.35,1,4);m.node_tree.links.new(g.outputs['Object'],mp.inputs[0]);m.node_tree.links.new(mp.outputs[0],t.inputs[0]);bu=n.new('ShaderNodeBump');bu.inputs['Strength'].default_value=.35;bu.inputs['Distance'].default_value=.004;m.node_tree.links.new(t.outputs[1],bu.inputs['Height']);m.node_tree.links.new(bu.outputs[0],n['Principled BSDF'].inputs['Normal'])
        h=.085;P=[(-.46,-h),(.38,-h),(.47,0),(.38,h),(-.46,h)];V=[(d*x,y,z+q) for y in(-.02,.02) for x,q in P];F=[(0,1,2,3,4),(9,8,7,6,5)]+[(i,i+5,(i+1)%5+5,(i+1)%5) for i in range(5)];me=bpy.data.meshes.new('p');me.from_pydata(V,[],F);me.update();o=bpy.data.objects.new('p',me);bpy.context.collection.objects.link(o);me.materials.append(m);b=o.modifiers.new('b','BEVEL');b.width=.006;b.segments=3
        bpy.context.view_layer.objects.active=o
        u=np.linspace(-.47,.40,200);w=np.linspace(-1,1,30);X,Wd=np.meshgrid(u,w);e=np.clip(np.minimum(u+.47,.40-u)/.035,0,1);th=(.034+.030*fbm(u*7+z*9,u*0+z*5,4,3))*np.sqrt(1-(1-e)**2);hh=th*np.sqrt(np.clip(1-Wd**2,0,1))+h-.006-.010*np.abs(Wd)**4*(1+np.sin(u*40))/2;grid(d*X,Wd*.036-.004,z+hh,sn)
    for i,(col) in enumerate([(.016,.035,.060),(.62,.055,.045),(.025,.27,.13)]): plank(.52-i*.27,col,1)
    wd=mat('wood',(.23,.125,.065),.8,bump=[(8,.3),(60,.3)]);bpy.ops.mesh.primitive_cube_add(size=1,location=(0,0,-.45));o=bpy.context.object;o.scale=(.055,.05,.30);o.data.materials.append(wd)
    # rail of the rack, snow on top
    rl=mat('rail',(.30,.17,.09),.8,bump=[(5,.3),(50,.4)]);box((0,0,-.655),(1.06,.05,.045),rl,.01);u=np.linspace(-.53,.53,400);w=np.linspace(-1,1,20);X,Wd=np.meshgrid(u,w);th=.020+.016*fbm(u*9,u*0+2,6,3);grid(X,Wd*.032,-.634+th*np.sqrt(np.clip(1-Wd**2,0,1)),sn)
    render(out)
if what=='goggles':
    s=reset(1080,900,spp,sc,True);world((.4,.5,.6),(.7,.8,.9),amb=(.6,.72,.9),k=.4);sun(42,-140,2.6,(1,.94,.86),3);c=ortho(1.08);c.location=(0,-6,0);c.rotation_euler=(math.pi/2,0,0)
    def g(k,N=60):
        w,h=.455*k,.285*k;Q=[((-.75,-1),(-.3,-1.12),(.3,-1.12),(.75,-1)),((.75,-1),(1.05,-.95),(1.05,.1),(.86,.62)),((.86,.62),(.7,1.08),(.3,1.02),(.17,.62)),((.17,.62),(.08,.4),(-.08,.4),(-.17,.62)),((-.17,.62),(-.3,1.02),(-.7,1.08),(-.86,.62)),((-.86,.62),(-1.05,.1),(-1.05,-.95),(-.75,-1))];P=[]
        for q in Q:
            for i in range(N): t=i/N;P.append([sum(cc*q[j][a] for j,cc in enumerate(((1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3)))*(w,-h)[a] for a in(0,1)])
        return np.array(P)
    cv=lambda x:.55*np.asarray(x)**2
    fr=mat('frame',(.03,.045,.06),.35,coat=.6);fo=mat('foam',(.02,.02,.025),1,bump=(300,.6));ac=mat('acc',(.93,.30,.08),.35,coat=.5)
    def ring(ks,ys,m):
        R=[g(k) for k in ks];n=len(R[0]);V=[(p[0],y+float(cv(p[0])),p[1]) for r_,y in zip(R,ys) for p in r_];F=[(a*n+i,a*n+(i+1)%n,(a+1)*n+(i+1)%n,(a+1)*n+i) for a in range(len(R)-1) for i in range(n)];mesh('r',V,F,m)
    ring([.92,.925,.945,.975,1.0,1.015,1.02],[-.030,-.05,-.058,-.056,-.040,-.01,.05],fr);ring([1.016,1.03,1.035,1.03],[.0,.005,.02,.035],ac);ring([1.0,1.045,1.05],[.04,.05,.13],fo)
    I=Image.new('RGB',(2048,256),(16,34,52));d=ImageDraw.Draw(I);d.rectangle([0,0,2048,40],fill=(238,104,48));d.rectangle([0,96,2048,112],fill=(240,240,236));d.rectangle([0,140,2048,156],fill=(240,240,236));d.rectangle([0,216,2048,256],fill=(238,104,48));I.save('out/strap.png');import os;st=mat('strap',(1,1,1),.85,bump=(400,.4));tex(st,os.path.abspath('out/strap.png'))
    for sg in(-1,1):
        u=np.linspace(0,1,80);w=np.linspace(0,1,24);A,B=np.meshgrid(u,w);X=sg*(.40+.30*A);Y=cv(.40+.30*A)+.02+.006*np.sin(A*30);Z=(B-.5)*.20*(1-.06*A)+.012*A;o=grid(X,Y,Z,st);uv=o.data.uv_layers.new(name='UVMap');l=np.empty(len(o.data.loops),np.int32);o.data.loops.foreach_get('vertex_index',l);uv.data.foreach_set('uv',np.stack([A.ravel(),B.ravel()],1).astype(np.float32)[l].ravel());so=o.modifiers.new('s','SOLIDIFY');so.thickness=.008
        box((sg*.462,.105,0),(.05,.03,.17),fr,.012)
    render(out)
