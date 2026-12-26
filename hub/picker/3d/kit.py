import bpy,math,random,os
from mathutils import Vector
D=os.path.dirname(os.path.abspath(__file__));R=random.Random(4)
def lin(h):
    if not isinstance(h,str):return tuple(h)
    h=h.lstrip('#');c=[int(h[i:i+2],16)/255 for i in(0,2,4)];return tuple((v/12.92 if v<=.04045 else((v+.055)/1.055)**2.4)for v in c)+(1,)
def mixc(a,b,t):
    a,b=lin(a) if isinstance(a,str) else a,lin(b) if isinstance(b,str) else b;return tuple(a[i]*(1-t)+b[i]*t for i in range(3))+(1,)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;return s
def mat(c='#888888',rough=.5,metal=0,trans=0,ior=1.45,coat=0,bump=0,bscale=40,sheen=0,emit=0,stamp=None,sss=0,vary=0):
    """stamp=(mark,colour,size,(x,z),axis[,metal,rough]) prints a mark straight on to the front (axis y) or top (axis z)"""
    m=bpy.data.materials.new('m');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];col=lin(c) if isinstance(c,str) else c
    b.inputs['Base Color'].default_value=col;b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal;b.inputs['Transmission Weight'].default_value=trans;b.inputs['IOR'].default_value=ior;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08;b.inputs['Sheen Weight'].default_value=sheen
    if sss:b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.08,.05,.03)
    if emit:b.inputs['Emission Color'].default_value=col;b.inputs['Emission Strength'].default_value=emit
    tc=n.new('ShaderNodeTexCoord')
    if bump or vary:
        t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=bscale;t.inputs['Detail'].default_value=6;l.new(tc.outputs['Object'],t.inputs['Vector'])
        if bump:u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=bump;u.inputs['Distance'].default_value=.02;l.new(t.outputs['Fac'],u.inputs['Height']);l.new(u.outputs['Normal'],b.inputs['Normal'])
        if vary:
            x=n.new('ShaderNodeMix');x.data_type='RGBA';x.inputs[6].default_value=tuple(v*(1-vary) for v in col[:3])+(1,);x.inputs[7].default_value=tuple(min(1,v*(1+vary)) for v in col[:3])+(1,);l.new(t.outputs['Fac'],x.inputs[0]);l.new(x.outputs[2],b.inputs['Base Color'])
    if stamp:
        k,sc,size,(ox,oz),ax,*rest=stamp;im=n.new('ShaderNodeTexImage');im.image=bpy.data.images.load(f'{D}/mk/{k}.png',check_existing=True);im.image.colorspace_settings.name='Non-Color';im.extension='CLIP'
        sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sp.inputs[0]);cb=n.new('ShaderNodeCombineXYZ')
        def rem(o,off,t):
            a=n.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';l.new(o,a.inputs[0]);a.inputs[1].default_value=1/size;a.inputs[2].default_value=.5-off/size;l.new(a.outputs[0],t)
        rem(sp.outputs[0],ox,cb.inputs[0]);rem(sp.outputs[2 if ax=='y' else 1],oz,cb.inputs[1]);l.new(cb.outputs[0],im.inputs[0])
        lt=n.new('ShaderNodeMath');lt.operation='LESS_THAN' if ax=='y' else 'GREATER_THAN';l.new(sp.outputs[1 if ax=='y' else 2],lt.inputs[0]);lt.inputs[1].default_value=0
        mu=n.new('ShaderNodeMath');mu.operation='MULTIPLY';l.new(im.outputs[0],mu.inputs[0]);l.new(lt.outputs[0],mu.inputs[1])
        x=n.new('ShaderNodeMix');x.data_type='RGBA';src=b.inputs['Base Color'].links;
        if src:l.new(src[0].from_socket,x.inputs[6])
        else:x.inputs[6].default_value=col
        x.inputs[7].default_value=lin(sc);l.new(mu.outputs[0],x.inputs[0]);l.new(x.outputs[2],b.inputs['Base Color'])
        if rest:
            for nm,v0,v1 in(('Metallic',metal,rest[0]),('Roughness',rough,rest[1])):
                y=n.new('ShaderNodeMix');y.inputs[2].default_value=v0;y.inputs[3].default_value=v1;l.new(mu.outputs[0],y.inputs[0]);l.new(y.outputs[0],b.inputs[nm])
    return m
def glass(c='#ffffff',rough=0):
    m=mat(c,rough,trans=1,ior=1.45);m.name='glass';return m
def obj(me,m,loc=(0,0,0),rot=(0,0,0),sc=1,smooth=True,bevel=0,sub=0):
    o=bpy.data.objects.new('o',me);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;o.scale=(sc,)*3 if not isinstance(sc,tuple) else sc
    if m:
        me.materials.append(m)
        if m.name.startswith('glass'):o.visible_shadow=False
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if bevel:
        b=o.modifiers.new('b','BEVEL');b.width=bevel;b.segments=5;b.limit_method='ANGLE';b.harden_normals=True
    if sub:s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    return o
def mesh(v,f):
    me=bpy.data.meshes.new('me');me.from_pydata(v,[],f);me.validate();me.update();return me
def lathe(p,m,loc=(0,0,0),rot=(0,0,0),n=128,sc=1,round_=.0,sub=0):
    """p: list of (r,z) from bottom centre round to top. round_ softens every corner."""
    if round_:
        q=[p[0]]
        for a,b,c in zip(p,p[1:],p[2:]):
            A,B,C=Vector(a),Vector(b),Vector(c);r=min(round_,(A-B).length*.45,(C-B).length*.45);P=B+(A-B).normalized()*r if (A-B).length else B;Q=B+(C-B).normalized()*r if (C-B).length else B
            for i in range(6):t=i/5;x=P*(1-t)**2+B*2*t*(1-t)+Q*t*t;q.append((x.x,x.y))
        q.append(p[-1]);p=q
    v=[];f=[]
    for r,z in p:
        for i in range(n):a=2*math.pi*i/n;v.append((max(r,1e-5)*math.cos(a),max(r,1e-5)*math.sin(a),z))
    for j in range(len(p)-1):
        for i in range(n):k=(i+1)%n;f.append((j*n+i,j*n+k,(j+1)*n+k,(j+1)*n+i))
    return obj(mesh(v,f),m,loc,rot,sc,sub=sub)
def box(s,m,loc=(0,0,0),rot=(0,0,0),bevel=.02):
    x,y,z=[a/2 for a in s];v=[(a*x,b*y,c*z) for a in(-1,1) for b in(-1,1) for c in(-1,1)]
    return obj(mesh(v,[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]),m,loc,rot,smooth=bevel>0,bevel=bevel)
def ball(r,m,loc=(0,0,0),sc=(1,1,1),rot=(0,0,0),lump=0,seed=0):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=r);o=bpy.context.object;o.location=loc;o.rotation_euler=rot;o.scale=sc;o.data.materials.append(m);bpy.ops.object.shade_smooth()
    if lump:
        from mathutils import noise
        for v in o.data.vertices:v.co*=1+lump*noise.noise(v.co*1.3/r+Vector((seed*7,seed,3)))
    return o
def tube(pts,r,m,loc=(0,0,0),rot=(0,0,0),closed=False,tilt=None):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=8;c.resolution_u=16;c.use_fill_caps=True;s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for b,p in zip(s.bezier_points,pts):b.co=p[:3];b.handle_left_type=b.handle_right_type='AUTO';b.radius=p[3] if len(p)>3 else 1
    s.use_cyclic_u=closed;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);c.materials.append(m);o.location=loc;o.rotation_euler=rot;return o
def area(loc,to,size,power,c='#ffffff',shape=None):
    d=bpy.data.lights.new('a','AREA');d.energy=power;d.color=lin(c)[:3]
    if isinstance(size,tuple):d.shape='RECTANGLE';d.size,d.size_y=size
    else:d.size=size
    o=bpy.data.objects.new('a',d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();return o
def sun(rot,power,angle=1,c='#ffffff'):
    d=bpy.data.lights.new('s','SUN');d.energy=power;d.angle=math.radians(angle);d.color=lin(c)[:3];o=bpy.data.objects.new('s',d);bpy.context.collection.objects.link(o);o.rotation_euler=[math.radians(x) for x in rot];return o
def world(c,p):b=bpy.context.scene.world.node_tree.nodes['Background'];b.inputs[0].default_value=lin(c);b.inputs[1].default_value=p
def cyc(c,y=4,rough=.75,w=60,q=3):
    """seamless paper: floor that bends up into a wall behind"""
    v=[];f=[];p=[(-30,0)]+[(y+q*math.sin(a*math.pi/40),q-q*math.cos(a*math.pi/40)) for a in range(21)]+[(y+q,40)]
    for a,b in p:v+=[(-w,a,b),(w,a,b)]
    for i in range(len(p)-1):f.append((2*i,2*i+1,2*i+3,2*i+2))
    return obj(mesh(v,f),c if not isinstance(c,(str,tuple)) else mat(c,rough))
def cam(loc,to,lens=70,f=None,focus=None):
    d=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',d);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();d.lens=lens;bpy.context.scene.camera=o
    if f:d.dof.use_dof=True;d.dof.aperture_fstop=f;d.dof.focus_distance=(Vector(focus or to)-Vector(loc)).length
    return o
def shoot(path,w,h,spp=64,exp=0,look=None):
    exp=bpy.context.scene.get('exp',0)
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.use_denoising=True;c.denoiser='OPENIMAGEDENOISE';c.max_bounces=10;c.transmission_bounces=10;c.caustics_refractive=False;c.caustics_reflective=False;c.sample_clamp_indirect=6
    s.render.threads_mode='FIXED';s.render.threads=2;s.render.resolution_x=w;s.render.resolution_y=h;s.view_settings.view_transform='Khronos PBR Neutral';s.view_settings.exposure=exp
    if look:s.view_settings.look=look
    s.render.image_settings.file_format='PNG';s.render.filepath=path;bpy.ops.render.render(write_still=True)
# ---- things
def paper_cup(c,mark,mc,loc=(0,0,0),lid='#ffffff',h=2.3,size=.8):
    x,y,z=loc;lathe([(0,.08),(.66,.08),(.68,0),(.72,0),(.74,.1),(.95,h),(.99,h+.02),(.97,h+.06),(.92,h),(.7,.14),(0,.14)],mat(c,.55,bump=.05,bscale=90,stamp=(mark,mc,size,(0,h*.52),'y')),loc,round_=.02)
    if lid:lathe([(0,.2),(.78,.2),(.82,.3),(.88,.3),(.93,.0),(1.02,-.04),(1.04,.0),(1.0,.06),(.96,.12),(.9,.37),(.84,.38),(.78,.28),(0,.27)],mat(lid,.35),(x,y,z+h),round_=.03)
def bag(m,loc,rot=(0,0,0),w=1.5,d=.8,h=2.7,fold=True):
    v=[];f=[];n=96;zs=[i/60 for i in range(61)]
    for t in zs:
        k=min(1,max(0,(t-.55)/.4));k=k*k*(3-2*k);dd=d*(1-k)+.045*k;ww=w*(1+.05*k);e=.32+.1*k;bul=1+.07*math.sin(min(1,t/.8)*math.pi);r0=.94+.06*min(1,t*18)
        for i in range(n):
            a=2*math.pi*i/n;c,s=math.cos(a),math.sin(a);x=math.copysign(abs(c)**e,c)*ww/2*r0;y=math.copysign(abs(s)**e,s)*dd/2*bul*r0
            g=.12*math.exp(-(y/(.3*d))**2)*(abs(c)**8)*min(1,t*4)*(1-k*.5);x-=math.copysign(g,c)
            from mathutils import noise
            q=noise.noise(Vector((x*2.1,y*3+7,t*4+loc[0])))*.035*(1-abs(k-.5));v.append((x+q*.4,y+q*(1 if s>0 else -1),t*h))
    for j in range(60):
        for i in range(n):q=(i+1)%n;f.append((j*n+i,j*n+q,(j+1)*n+q,(j+1)*n+i))
    f.append(tuple(range(n))[::-1]);f.append(tuple(60*n+i for i in range(n)));o=obj(mesh(v,f),m,loc,rot)
    return o
def bean(m,loc,rot):return None
def croissant(loc,rot=(0,0,0),sc=1):
    from mathutils import noise
    v=[];f=[];N=260;M=48
    for j in range(N):
        t=j/(N-1);u=2*t-1;A=u*1.25;C=Vector((math.sin(A)*1.15,-math.cos(A)*1.0+1.0,0));T=Vector((math.cos(A),math.sin(A),0));Nn=Vector((-math.sin(A),math.cos(A),0))
        env=max(.0,1-abs(u)**2.3)**.62*.56+.03;p=abs(u)*4.6;fr=p-math.floor(p);ridge=1+.13*(1-fr)-.05
        for i in range(M):
            a=2*math.pi*i/M;sh=.07*math.sin(a*1+j*.02);r=env*ridge*(1+.03*noise.noise(Vector((math.cos(a)*2,math.sin(a)*2,t*22))));y=math.sin(a)*r
            if y<-env*.55:y=-env*.55
            P=C+Nn*(math.cos(a)*r)+Vector((0,0,y+env*.55));v.append(tuple(P))
    for j in range(N-1):
        for i in range(M):k=(i+1)%M;f.append((j*M+i,(j+1)*M+i,(j+1)*M+k,j*M+k))
    m=mat('#b9641c',.42,coat=.35,bump=.5,bscale=16,sss=.12);n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=5;t.inputs['Detail'].default_value=9;t.inputs['Distortion'].default_value=1.6;tc=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(3.2,.7,.7);l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],t.inputs[0]);r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=.3;e[0].color=lin('#7a3509');e[1].position=.72;e[1].color=lin('#eab25c');x=e.new(.5);x.color=lin('#c4711f');l.new(t.outputs['Fac'],r.inputs[0]);l.new(r.outputs[0],b.inputs['Base Color'])
    return obj(mesh(v,f),m,loc,rot,sc)
def liquid(cols,h,r0,r1,loc,noise_=.35,rough=.18):
    """opaque milk-style liquid whose colour runs from bottom to top with soft swirls"""
    m=mat('#ffffff',rough,coat=.4,sss=.15);n=m.node_tree.nodes;l=m.node_tree.links;tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sp.inputs[0]);t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=1.9;t.inputs['Detail'].default_value=3;t.inputs['Distortion'].default_value=2.2;l.new(tc.outputs['Object'],t.inputs[0])
    a=n.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';l.new(sp.outputs[2],a.inputs[0]);a.inputs[1].default_value=1/h;l.new(t.outputs['Fac'],a.inputs[2]) ;s=n.new('ShaderNodeMath');s.operation='MULTIPLY_ADD';l.new(t.outputs['Fac'],s.inputs[0]);s.inputs[1].default_value=noise_;s.inputs[2].default_value=-noise_/2;l.new(s.outputs[0],a.inputs[2])
    r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=cols[0][0];e[0].color=lin(cols[0][1]);e[1].position=cols[-1][0];e[1].color=lin(cols[-1][1])
    for p,c in cols[1:-1]:e.new(p).color=lin(c)
    l.new(a.outputs[0],r.inputs[0]);l.new(r.outputs[0],n['Principled BSDF'].inputs['Base Color']);return lathe([(0,0),(r0,0),(r1,h),(0,h)],m,loc,round_=.05)
def ICE():
    m=mat('#f4faff',.08,trans=.8,ior=1.31,bump=.3,bscale=6);m.name='glass';return m
def tumbler(loc,cols,h=3.0,r=.82,fill=.84,ice=5,straw=None,noise_=.35):
    x,y,z=loc;g=glass();lathe([(0,0),(r*.86,0),(r,h),(r-.035,h+.01),(r-.07,h),(r*.86-.06,.16),(0,.16)],g,loc,round_=.03);H=h*fill;liquid(cols,H-.17,r*.86-.058,r*.86-.058+(r*.14-.012)*(H-.17)/(h-.16),(x,y,z+.17),noise_)
    for i in range(ice):a=i*2.4;box((.46,.46,.46),ICE(),(x+math.cos(a)*r*.42*(i>0),y+math.sin(a)*r*.42*(i>0),z+H+.02+.06*(i%2)),(i,.5*i,i*1.3),.09)
    if straw:tube([(x-.1,y,z+.5),(x+.25,y+.02,z+h+.9)],.075,mat(straw,.35))
def slice_(loc,rot,c='#ff8a1f',rind='#ff7a00',r=.6):
    lathe([(0,0),(r,0),(r,.13),(0,.13)],mat(rind,.4),loc,rot,round_=.03);
    M=Vector((0,0,0));o=[]
    e=bpy.context.collection.objects[-1];lathe([(0,.125),(r*.92,.125),(r*.92,.14),(0,.14)],mat('#fff2d6',.5),loc,rot)
    for i in range(9):
        a0=i*2*math.pi/9+.06;a1=(i+1)*2*math.pi/9-.06;v=[(math.cos((a0+a1)/2)*r*.09,math.sin((a0+a1)/2)*r*.09,.15)]+[(math.cos(a0+(a1-a0)*t/8)*r*.84,math.sin(a0+(a1-a0)*t/8)*r*.84,.15) for t in range(9)]
        obj(mesh(v,[tuple(range(10))]),mat(c,.22,coat=.6,bump=.6,bscale=22,sss=.3),loc,rot)
def kettlebell(c,mark,mc,loc=(0,0,0),rot=0,s=1,rough=.28,coat=.7):
    b=ball(1,mat(c,rough),(0,0,.92),(1,1,.94));t=tube([(-.52,0,1.45),(-.72,0,2.15),(-.44,0,2.62),(0,0,2.72),(.44,0,2.62),(.72,0,2.15),(.52,0,1.45)],.2,mat(c,.4));bpy.ops.object.select_all(action='DESELECT');t.select_set(True);bpy.context.view_layer.objects.active=t;bpy.ops.object.convert(target='MESH');b.select_set(True);bpy.context.view_layer.objects.active=b;bpy.ops.object.transform_apply(location=True,rotation=True,scale=True);bpy.ops.object.join();o=bpy.context.object
    for v in o.data.vertices:
        if v.co.z<.06:v.co.z=.06
    r=o.modifiers.new('r','REMESH');r.mode='VOXEL';r.voxel_size=.035;r.use_smooth_shade=True;q=o.modifiers.new('s','SMOOTH');q.factor=.6;q.iterations=14;o.data.materials.clear();o.data.materials.append(mat(c,rough,coat=coat,bump=.05,bscale=120,stamp=(mark,mc,1.0,(0,.95),'y')));bpy.ops.object.origin_set(type='ORIGIN_CURSOR');o.location=loc;o.rotation_euler=(0,0,rot);o.scale=(s,)*3;return o
def plate(c,mark,mc,loc,rot=(0,0,0),r=1.6,t=.3,rough=.55,size=.8):
    """bumper plate lying flat, mark twice on its face"""
    return lathe([(.17,0),(r-.05,0),(r,.05),(r,t-.05),(r-.05,t),(r-.28,t),(r-.34,t-.06),(.62,t-.06),(.56,t),(.42,t),(.4,t+.02),(.17,t+.02),(.17,0)],mat(c,rough,bump=.12,bscale=140,stamp=(mark,mc,size,(0,(r-.34+.62)/2),'z')),loc,rot,round_=.025)
