import bpy,numpy as np,sys,os,math,rig
from mathutils import Vector
from scipy.interpolate import PchipInterpolator as PC
W,H,SPP=(int(os.environ.get(k,d)) for k,d in(('W',1920),('H',1080),('SPP',10)));sc=bpy.context.scene
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
def lin(h):return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4)))+(1,)
def mat(n,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m
skin=mat('skin',Base_Color=lin('2FB9B4'),Roughness=.5,Sheen_Weight=.35,Sheen_Roughness=.4);white=mat('white',Base_Color=(.93,.93,.92,1),Roughness=.12,Coat_Weight=.6);black=mat('black',Base_Color=(.012,.008,.02,1),Roughness=.08,Coat_Weight=1.);spark=mat('spark',Emission_Color=(1,1,1,1),Emission_Strength=1.6);mouth=mat('mouth',Base_Color=lin('5A1230'),Roughness=.6);limb=mat('limb',Base_Color=lin('17807F'),Roughness=.5)
red=mat('red',Base_Color=lin('FF3B2F'),Roughness=.2,Coat_Weight=.8);ped=mat('ped',Base_Color=lin('E9DCD2'),Roughness=.5);wall=mat('wall',Base_Color=lin('F2A78E'),Roughness=.8);sun=mat('sun',Base_Color=lin('F2B79E'),Roughness=.7,Emission_Color=lin('FFC24A'),Emission_Strength=0.);ball=mat('ball',Base_Color=lin('FFC21F'),Roughness=.3,Emission_Color=lin('FFB000'),Emission_Strength=0.)
def obj(n,v,f,m):
    me=bpy.data.meshes.new(n);me.from_pydata(np.asarray(v).tolist(),[],f);me.materials.append(m);me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);return o
prof=[(-16,0)]+[(5+3*math.sin(a),3-3*math.cos(a)) for a in np.linspace(0,math.pi/2,24)]+[(8,18)];obj('cyc',[(x,y,z) for y,z in prof for x in(-30,30)],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)],wall)
a=np.arange(96)/96*2*np.pi;pr=[(.74,0),(.74,rig.PT-.05),(.725,rig.PT-.015),(.69,rig.PT),(.53,rig.PT),(.52,rig.PT-.08)];obj('ped',[(rig.BX+q*np.cos(u),q*np.sin(u),z) for q,z in pr for u in a],rig.grid(96,len(pr)),ped)
SR=2.15;SC=(1.55,6.6,2.55);sp=[(SR,.35),(SR,.05),(SR-.05,0),(.001,0)];obj('sun',[(SC[0]+q*np.cos(u),SC[1]+y-.4,SC[2]+q*np.sin(u)) for q,y in sp for u in a],rig.grid(96,4),sun)
MM=dict(body=skin,mouth=mouth,ant=limb,ball=ball,btn=red)
for q in'LR':MM.update({'eye'+q:white,'pup'+q:black,'spk'+q:spark,'up'+q:skin,'lo'+q:skin,'arm'+q:skin,'hand'+q:skin,'leg'+q:limb,'foot'+q:limb})
P0=rig.parts(0);OB={k:obj(k,P0[k],rig.TOPO[k],MM[k]) for k in P0}
for o in OB.values():
    o.shape_key_add(name='a');o.shape_key_add(name='b');b=o.data.shape_keys.key_blocks['b'];b.value=0;b.keyframe_insert('value',frame=9);b.value=1;b.keyframe_insert('value',frame=11)
def area(p,t,s,c,sy=None):
    l=bpy.data.lights.new('l','AREA');l.color=c;l.size=s
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();return l
moon=area((-5,-4,6),(0,0,1),2.2,(.38,.52,1.));rim=area((4.5,3.5,5),(0,0,1),2.5,(.45,.55,1.));key=area((-4.5,-5.5,6.5),(.8,0,1),3.,(1,.93,.84));back=area((1.6,5.6,3.),(1.4,0,1.2),3.6,(1,.62,.28));fill=area((6,-5,3),(1,0,1),4,(1,.72,.66))
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background']
ON=PC([0,74.9,75.5,76.5,77.5,78.5,81,86,119],[0,0,.85,.12,.25,1.2,1.0,1.,1.])   # it stutters on, like a real lamp
cam=bpy.data.cameras.new('c');CO=bpy.data.objects.new('c',cam);sc.collection.objects.link(CO);sc.camera=CO;cam.dof.use_dof=True;cam.lens=50
CK=np.array([(0,.10,-8.3,1.70,.36,1.18),(38,.10,-8.15,1.68,.36,1.18),(57,.04,-8.0,1.62,.30,1.12),(59.5,.06,-8.05,1.65,.32,1.18),(64,.12,-9.0,1.85,.40,1.98),(68,.18,-9.2,1.9,.50,2.02),(75,.28,-8.9,1.9,.62,1.84),(82,.34,-8.85,1.9,.70,1.90),(92,.40,-8.4,1.9,.76,1.80),(119,.44,-8.15,1.9,.80,1.80)],float);CP=PC(CK[:,0],CK[:,1:])
def frame(f):
    A,B=rig.parts(max(0,f-.25)),rig.parts(f+.25)
    for k,o in OB.items():
        kb=o.data.shape_keys.key_blocks;kb['a'].data.foreach_set('co',A[k].astype('f4').ravel());kb['b'].data.foreach_set('co',B[k].astype('f4').ravel())
    q=float(ON(f));d=min(1,max(0,1-q));moon.energy=330*(.25+.75*d);rim.energy=420*(.3+.7*d);key.energy=620*q;back.energy=330*q;fill.energy=110*q
    sun.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.55*q;ball.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=.8*q
    c=np.array([.10,.13,.34])*(1-min(q,1))+np.array([1.,.78,.68])*min(q,1);bg.inputs[0].default_value=(*c,1);bg.inputs[1].default_value=.32+.16*min(q,1)
    c=CP(f);sh=sum((f>g)*math.exp(-(f-g)*.32)*math.sin((f-g)*2.3)*k for g,k in((74,.035),(90,.018)));e=Vector(c[:3])+Vector((0,0,sh));t=Vector((c[3],0,c[4]));CO.location=e;CO.rotation_euler=(t-e).to_track_quat('-Z','Y').to_euler()
    x,z=rig.root(f);cam.dof.focus_distance=(e-Vector((x,-.45,z+.6))).length;cam.dof.aperture_fstop=.9
sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=SPP;cy.use_adaptive_sampling=False;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.denoising_prefilter='FAST';cy.max_bounces=3;cy.diffuse_bounces=2;cy.glossy_bounces=2;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.sample_clamp_indirect=4
sc.render.use_motion_blur=True;sc.render.motion_blur_shutter=1.;sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='Khronos PBR Neutral';sc.render.image_settings.file_format='PNG';sc.render.image_settings.compression=15
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True);sc.frame_set(10)
    for f in eval(sys.argv[2]):
        p=f'{os.path.abspath(out)}/{f:04d}.png'
        if os.path.exists(p):continue
        frame(f);sc.render.filepath=p;bpy.ops.render.render(write_still=True)
