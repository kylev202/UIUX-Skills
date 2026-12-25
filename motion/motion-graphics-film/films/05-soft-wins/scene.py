import bpy,numpy as np,sys,os,math
import sim
from mathutils import Vector
W,H,SPP=int(os.environ.get('W',1920)),int(os.environ.get('H',1080)),int(os.environ.get('SPP',24))
TH=np.load('th.npy');sc=bpy.context.scene
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
def lin(h):return tuple((c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4) for c in (int(h[i:i+2],16)/255 for i in(0,2,4)))+(1,)
def mat(n,**k):
    m=bpy.data.materials.new(n);m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items():b.inputs[a.replace('_',' ')].default_value=v
    return m
steel=mat('steel',Base_Color=(.50,.51,.56,1),Metallic=1.,Roughness=.14)
rub=mat('rubber',Base_Color=lin(os.environ.get('BAL','FF2E12')),Roughness=.09,Coat_Weight=1.,Coat_Roughness=.03)
bgc=lin(os.environ.get('BG','B9A2FF'));floor=mat('floor',Base_Color=bgc,Roughness=.65)
def obj(n,v,f,m,smooth=True):
    me=bpy.data.meshes.new(n);me.from_pydata(v,[],f);me.materials.append(m)
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(n,me);sc.collection.objects.link(o);return o
# cyclorama
prof=[(-14,-.3)]+[(7+4*math.sin(a),3.7-4*math.cos(a)) for a in np.linspace(0,math.pi/2,24)]+[(11,16)]
v=[(x,y,z) for y,z in prof for x in(-30,30)];obj('cyc',v,[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)],floor)
pr=[(0,0),(1.0,0),(1.03,-.012),(1.045,-.04),(1.045,-.3)];pv=[(q*math.cos(u),q*math.sin(u),z) for q,z in pr for u in np.arange(96)/96*2*math.pi]
obj('plinth',pv,[(i*96+j,(i+1)*96+j,(i+1)*96+(j+1)%96,i*96+(j+1)%96) for i in range(4) for j in range(96)],floor)
# nails: one mesh
NS=14;sg=np.r_[np.linspace(0,.86,11),[.93,1.0]];rr=np.r_[np.full(11,.030),[.016,.001]];nn=len(sim.P);a=np.arange(NS)/NS*2*np.pi
def nv(f):
    f=min(max(f,0),len(TH)-1.001);i=int(f);th=TH[i]*(1-f+i)+TH[i+1]*(f-i)
    s=np.sign(th)+(th==0);t=np.maximum(np.abs(th),1e-4);x=s[:,None]*(1-np.cos(t[:,None]*sg))/t[:,None];z=np.sin(t[:,None]*sg)/t[:,None];an=th[:,None]*sg
    d=sim.D;e=np.stack([-d[:,1],d[:,0]],1);c,q=np.cos(a),np.sin(a)
    ox=rr[None,:,None]*c;   # in-plane normal offset
    X=x[:,:,None]+ox*np.cos(an)[:,:,None];Z=z[:,:,None]-ox*np.sin(an)[:,:,None];Yp=np.broadcast_to(rr[None,:,None]*q,X.shape)
    return np.stack([sim.P[:,0,None,None]+X*d[:,0,None,None]+Yp*e[:,0,None,None],sim.P[:,1,None,None]+X*d[:,1,None,None]+Yp*e[:,1,None,None],Z],-1).reshape(-1,3)
M=len(sg);F=[(k*M*NS+i*NS+j,k*M*NS+i*NS+(j+1)%NS,k*M*NS+(i+1)*NS+(j+1)%NS,k*M*NS+(i+1)*NS+j) for k in range(nn) for i in range(M-1) for j in range(NS)]
NO=obj('nails',nv(0).tolist(),F,steel)
b0=sim.balloon(0);nr,nu=b0.shape[:2];BO=obj('balloon',b0.reshape(-1,3).tolist(),[(i*nu+j,i*nu+(j+1)%nu,(i+1)*nu+(j+1)%nu,(i+1)*nu+j) for i in range(nr-1) for j in range(nu)],rub)
sm=BO.modifiers.new('s','SUBSURF');sm.levels=sm.render_levels=1
for o in(NO,BO): # motion blur via shape keys
    o.shape_key_add(name='a');o.shape_key_add(name='b')
def area(p,t,s,e,c=(1,1,1),sy=None):
    l=bpy.data.lights.new('l','AREA');l.energy=e;l.color=c;l.size=s
    if sy:l.shape='RECTANGLE';l.size_y=sy
    o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=p;o.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler();return o
area((-5,-3,7.5),(0,0,1),3.2,820,(1,.97,.92));area((6,-1.5,4),(0,0,1.2),1.1,170,(1,.93,.9),5);area((0,6,9),(0,2,0),7,420)
w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=tuple(.5+.5*c for c in bgc[:3])+(1,);w.node_tree.nodes['Background'].inputs[1].default_value=.42
cam=bpy.data.cameras.new('c');CO=bpy.data.objects.new('c',cam);sc.collection.objects.link(CO);sc.camera=CO;cam.dof.use_dof=True
s5=lambda a,b,t:(lambda x:x*x*x*(x*(6*x-15)+10))(min(1,max(0,(t-a)/(b-a))))
# time, eye, target, lens, focus dist offset (None = target), fstop
CK=[(0,(-1.3,-2.3,1.10),(-.12,0,.98),62,1.8),(1.0,(-.7,-3.6,1.16),(0,0,1.16),50,2.5),(2.0,(-.2,-4.2,1.28),(0,0,1.20),50,3.),(2.46,(-.08,-3.7,1.20),(0,0,1.10),50,3.),(2.84,(.0,-6.0,1.75),(-.12,0,1.12),45,5.),(3.5,(.05,-8.3,2.15),(-1.55,0,1.40),45,6.),(5.1,(.0,-7.8,2.05),(-1.50,0,1.38),45,6.)]
from scipy.interpolate import PchipInterpolator
ck=np.array([[t,*e,*g,l,f] for t,e,g,l,f in CK]);CP=PchipInterpolator(ck[:,0],ck[:,1:])
def camera(t):
    c=CP(t);e=Vector(c[:3]);g=Vector(c[3:6]);sh=sum((t>q)*math.exp(-(t-q)*15)*math.sin((t-q)*85)*k for q,k in((2.5,.022),(3.5,.012)));e.z+=sh
    CO.location=e;CO.rotation_euler=(g-e).to_track_quat('-Z','Y').to_euler();cam.lens=c[6];cam.dof.aperture_fstop=c[7]/10
    fr=(e-Vector((0,-.80+.3*s5(.6,1.7,t),1.0))).length;cam.dof.focus_distance=fr
def setkey(o,A,B):
    k=o.data.shape_keys;k.key_blocks['a'].data.foreach_set('co',A.astype('f4').ravel());b=k.key_blocks['b'];b.data.foreach_set('co',B.astype('f4').ravel())
    b.driver_remove('value') if k.animation_data and k.animation_data.drivers else None
def frame(f):
    t=f/60;setkey(NO,nv(f-.25),nv(f+.25));setkey(BO,sim.balloon(max(0,t-.25/60)).reshape(-1,3),sim.balloon(t+.25/60).reshape(-1,3))
    camera(t)
for o in(NO,BO):
    b=o.data.shape_keys.key_blocks['b'];b.value=0;b.keyframe_insert('value',frame=9);b.value=1;b.keyframe_insert('value',frame=11)
sc.render.engine='CYCLES';cy=sc.cycles;cy.device='CPU';cy.samples=SPP;cy.use_adaptive_sampling=False;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.denoising_prefilter='FAST'
cy.max_bounces=3;cy.diffuse_bounces=1;cy.glossy_bounces=3;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.sample_clamp_indirect=4
sc.render.use_persistent_data=False;sc.render.use_motion_blur=True;sc.render.motion_blur_shutter=1.0  # keys span the half-frame shutter
sc.render.resolution_x=W;sc.render.resolution_y=H;sc.view_settings.view_transform='Khronos PBR Neutral';sc.view_settings.exposure=float(os.environ.get('EXP',-.15));sc.render.image_settings.file_format='PNG';sc.render.image_settings.compression=15
if __name__=='__main__':
    out=sys.argv[1];os.makedirs(out,exist_ok=True);sc.frame_set(10)
    for f in eval(sys.argv[2]):
        p=f'{os.path.abspath(out)}/{f:04d}.png'
        if os.path.exists(p):continue
        frame(f);sc.render.filepath=p;bpy.ops.render.render(write_still=True)
