import bpy,numpy as np,math,random
from mathutils import Vector
def reset(w=1080,h=1920,spp=48,scale=100,alpha=False):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_denoising=True;c.max_bounces=5;c.diffuse_bounces=3;c.use_adaptive_sampling=True;c.adaptive_threshold=.03
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=scale;s.render.film_transparent=alpha;s.view_settings.view_transform='AgX' if 'AgX' in [i.identifier for i in s.view_settings.bl_rna.properties['view_transform'].enum_items] else 'Standard';s.render.image_settings.file_format='PNG';return s
def world(top,bot,amb=(.45,.62,.9),k=.9,h0=-.02,h1=.85):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;n=w.node_tree.nodes;L=w.node_tree.links;n.clear();o=n.new('ShaderNodeOutputWorld');mx=n.new('ShaderNodeMixShader');lp=n.new('ShaderNodeLightPath');b1=n.new('ShaderNodeBackground');b2=n.new('ShaderNodeBackground');tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');mr=n.new('ShaderNodeMapRange');cr=n.new('ShaderNodeValToRGB')
    mr.inputs[1].default_value=h0;mr.inputs[2].default_value=h1;cr.color_ramp.interpolation='EASE';cr.color_ramp.elements[0].color=(*bot,1);cr.color_ramp.elements[1].color=(*top,1);b1.inputs[0].default_value=(*amb,1);b1.inputs[1].default_value=k
    L.new(tc.outputs['Generated'],sp.inputs[0]);L.new(sp.outputs[2],mr.inputs[0]);L.new(mr.outputs[0],cr.inputs[0]);L.new(cr.outputs[0],b2.inputs[0]);L.new(lp.outputs['Is Camera Ray'],mx.inputs[0]);L.new(b1.outputs[0],mx.inputs[1]);L.new(b2.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],o.inputs[0])
def sun(el,az,k=4,col=(1,.93,.82),ang=.6):
    d=bpy.data.lights.new('s','SUN');d.energy=k;d.color=col;d.angle=math.radians(ang);o=bpy.data.objects.new('s',d);bpy.context.collection.objects.link(o);a,e=math.radians(az),math.radians(el);v=Vector((math.sin(a)*math.cos(e),math.cos(a)*math.cos(e),math.sin(e)));o.rotation_euler=v.to_track_quat('Z','Y').to_euler();return o
def cam(p,t,lens=35,sx=0,sy=0):
    d=bpy.data.cameras.new('c');d.lens=lens;d.sensor_fit='HORIZONTAL';d.clip_end=1e6;d.shift_x=sx;d.shift_y=sy;o=bpy.data.objects.new('c',d);bpy.context.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();bpy.context.scene.camera=o;return o
def mat(name,col,rough=.6,haze=None,bump=None,spec=.5,sss=0,metal=0,coat=0,rock=None,emit=0):
    """haze=(colour,scale metres); bump=(scale,strength); rock=(colour,slope lo,slope hi): bare rock where the face is steep"""
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;L=m.node_tree.links;b=n['Principled BSDF'];o=n['Material Output'];b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Specular IOR Level'].default_value=spec;b.inputs['Metallic'].default_value=metal;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if emit: b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=emit
    if sss: b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.4,.7,1);b.inputs['Subsurface Scale'].default_value=.25
    if bump:
        prev=None
        for sc,st in (bump if isinstance(bump,list) else [bump]):
            t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=6;g=n.new('ShaderNodeTexCoord');L.new(g.outputs['Object'],t.inputs['Vector']);u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=st;u.inputs['Distance'].default_value=1/sc;L.new(t.outputs[0],u.inputs['Height'])
            if prev: L.new(prev.outputs[0],u.inputs['Normal'])
            prev=u
        L.new(prev.outputs[0],b.inputs['Normal'])
    if rock:
        g=n.new('ShaderNodeNewGeometry');s=n.new('ShaderNodeSeparateXYZ');L.new(g.outputs['True Normal'],s.inputs[0]);nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=rock[3];nz.inputs['Detail'].default_value=8;tc=n.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],nz.inputs['Vector']);ad=n.new('ShaderNodeMath');ad.operation='MULTIPLY_ADD';ad.inputs[1].default_value=.5;L.new(nz.outputs[0],ad.inputs[0]);L.new(s.outputs[2],ad.inputs[2]);r=n.new('ShaderNodeMapRange');r.inputs[1].default_value=rock[1]+.25;r.inputs[2].default_value=rock[2]+.25;L.new(ad.outputs[0],r.inputs[0]);mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[6].default_value=(*rock[0],1);mx.inputs[7].default_value=(*col,1);L.new(r.outputs[0],mx.inputs[0]);L.new(mx.outputs[2],b.inputs['Base Color'])
    if haze:
        cd=n.new('ShaderNodeCameraData');q=n.new('ShaderNodeMath');q.operation='DIVIDE';q.inputs[1].default_value=-haze[1];L.new(cd.outputs['View Distance'],q.inputs[0]);e=n.new('ShaderNodeMath');e.operation='EXPONENT';L.new(q.outputs[0],e.inputs[0]);em=n.new('ShaderNodeEmission');em.inputs[0].default_value=(*haze[0],1);mx=n.new('ShaderNodeMixShader');L.new(e.outputs[0],mx.inputs[0]);L.new(em.outputs[0],mx.inputs[1]);L.new(b.outputs[0],mx.inputs[2]);L.new(mx.outputs[0],o.inputs[0])
    return m
def mesh(name,V,F,m,mi=None,smooth=True,link=True):
    me=bpy.data.meshes.new(name);V=np.asarray(V,np.float32);F=np.asarray(F,np.int32);k=F.shape[1];me.vertices.add(len(V));me.vertices.foreach_set('co',V.ravel());me.loops.add(F.size);me.loops.foreach_set('vertex_index',F.ravel());me.polygons.add(len(F));me.polygons.foreach_set('loop_start',np.arange(0,F.size,k,dtype=np.int32));
    if mi is not None: me.polygons.foreach_set('material_index',np.asarray(mi,np.int32))
    me.polygons.foreach_set('use_smooth',np.full(len(F),smooth));me.update(calc_edges=True)
    for q in (m if isinstance(m,list) else [m]): me.materials.append(q)
    o=bpy.data.objects.new(name,me)
    if link: bpy.context.collection.objects.link(o)
    return o
def grid(X,Y,Z,m,name='g'):
    h,w=Z.shape;I=np.arange(h*w).reshape(h,w);F=np.stack([I[:-1,:-1],I[:-1,1:],I[1:,1:],I[1:,:-1]],-1).reshape(-1,4);return mesh(name,np.stack([X,Y,Z],-1).reshape(-1,3),F,m)
def terrain(name,m,ctr,yaw,half,ds=1,base=None,k=1,zs=1):
    """DEM window round pixel ctr turned by yaw, metres*k, centre at origin"""
    from scipy.ndimage import map_coordinates,gaussian_filter
    d=np.load(f'dem/{name}.npz');A=gaussian_filter(d['a'],.7);r=float(d['res']);n=int(2*half/(r*ds));u=np.linspace(-half,half,n);X,Y=np.meshgrid(u,u);c,s=math.cos(yaw),math.sin(yaw);px=ctr[0]+(X*c-Y*s)/r;py=ctr[1]-(X*s+Y*c)/r;Z=map_coordinates(A,[py,px],order=3,mode='nearest');base=Z[n//2,n//2] if base is None else base;return grid(X*k,Y*k,(Z-base)*k*zs,m,name),Z
def fbm(X,Y,sd=0,o=5,g=.5):
    r=np.random.RandomState(sd);Z=0;a=1;f=1
    from scipy.ndimage import map_coordinates
    for i in range(o): T=r.rand(256,256);Z=Z+a*(map_coordinates(T,[(Y*f)%256,(X*f)%256],order=3,mode='grid-wrap')-.5);a*=g;f*=2.03
    return Z
def conifer(name,green,snow,trunk,sd=1,snowy=.8,h=10):
    r=np.random.RandomState(sd);V=[];F=[];M=[]
    def quad(a,b,c,d,mi): i=len(V);V.extend([a,b,c,d]);F.append((i,i+1,i+2,i+3));M.append(mi)
    for i in range(8):
        a,b=i/8*2*math.pi,(i+1)/8*2*math.pi;R=.018*h;quad((R*math.cos(a),R*math.sin(a),-1),(R*math.cos(b),R*math.sin(b),-1),(.01*math.cos(b),.01*math.sin(b),h),(.01*math.cos(a),.01*math.sin(a),h),2)
    lev=int(30);up=np.array([0,0,1.])
    for l in range(lev):
        t=l/(lev-1);z=h*(.07+.92*t);R=h*.205*(1-t)**.82*r.uniform(.9,1.1)+.06;nb=max(5,int(11*(1-t)+4))
        for b in range(nb):
            a=(b+r.rand()*.8)/nb*2*math.pi+l*1.3;d=np.array([math.cos(a),math.sin(a),0]);s=np.array([-d[1],d[0],0]);L=R*r.uniform(.75,1.15);dr=L*r.uniform(.35,.6)*(1-.7*t);N=6;P=[np.array([0,0,z])+d*L*(q/N)+up*(.10*L*math.sin(q/N*2.2)-dr*(q/N)**1.6) for q in range(N+1)]
            for q in range(N):
                p0,p1=P[q],P[q+1];wd=L*.30*(1-(q/N)**1.5)+.03*L
                for sg in(-1,1):
                    e=p0+s*sg*wd*r.uniform(.7,1.2)+d*L*.16+up*(-wd*r.uniform(.25,.5));quad(p0,p1,e+d*L*.05,e,0);e2=p0+s*sg*wd*.5+d*L*.2-up*wd*.7;quad(p0,p1,e2+d*.03*L,e2,0)
            if r.rand()<snowy: # a rounded pillow of snow along the bough
                th=L*.10+.02;K=5;ring=[]
                for q in range(1,N+1):
                    u=q/N;w=L*.22*math.sin(min(1,u*1.15)*math.pi*.86+.25)*r.uniform(.7,1.15);row=[]
                    for k in range(K): v=(k/(K-1)-.5)*2;row.append(P[q]+s*v*w+up*(th*(1-v*v)*r.uniform(.8,1.3)-abs(v)*w*.33+.012*L))
                    ring.append(row)
                i=len(V)
                for row in ring: V.extend(row)
                for q in range(N-1):
                    for k in range(K-1): F.append((i+q*K+k,i+q*K+k+1,i+(q+1)*K+k+1,i+(q+1)*K+k));M.append(1)
    return mesh(name,V,F,[green,snow,trunk],M,link=False).data
def put(me,p,s=1,rz=0,tilt=0):
    o=bpy.data.objects.new(me.name,me);o.location=p;o.scale=(s,s,s) if not isinstance(s,tuple) else s;o.rotation_euler=(tilt,0,rz);bpy.context.collection.objects.link(o);return o
def render(p):
    import time;t=time.time();bpy.context.scene.render.filepath=p;bpy.ops.render.render(write_still=True);print('RENDERED',p,round(time.time()-t,1),flush=True)
