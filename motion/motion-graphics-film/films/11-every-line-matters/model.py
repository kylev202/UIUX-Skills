import bpy,bmesh,numpy as np,math
from mathutils import Matrix,Vector
bpy.ops.wm.read_factory_settings(use_empty=True);SC=bpy.context.scene;PI=np.pi
hx=lambda h:tuple(((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in(0,2,4))
PARTS={};WIRE=[];IDX={}                                             # part -> objects ; curves for drawings ; object index -> flat colour
SW=[]                                                               # sweep value nodes
def mat(n,col,metal=0,rough=.4,bump=None,emit=0,coat=0,noise=.06,flat=None):
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;b=N['Principled BSDF'];o=N['Material Output'];b.inputs['Base Color'].default_value=(*hx(col),1);b.inputs['Metallic'].default_value=metal;b.inputs['Roughness'].default_value=rough;b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.08
    if emit:b.inputs['Emission Color'].default_value=(*hx(col),1);b.inputs['Emission Strength'].default_value=emit
    tc=N.new('ShaderNodeTexCoord')
    if noise:n1=N.new('ShaderNodeTexNoise');n1.inputs['Scale'].default_value=3.;n1.inputs['Detail'].default_value=5;L.new(tc.outputs['Object'],n1.inputs['Vector']);r=N.new('ShaderNodeMapRange');r.inputs['From Min'].default_value=.3;r.inputs['From Max'].default_value=.7;r.inputs['To Min'].default_value=max(0,rough-noise);r.inputs['To Max'].default_value=rough+noise;L.new(n1.outputs[0],r.inputs[0]);L.new(r.outputs[0],b.inputs['Roughness'])
    if bump:
        ty,sc,st=bump;v=N.new('ShaderNodeTexVoronoi' if ty=='v' else 'ShaderNodeTexNoise');v.inputs['Scale'].default_value=sc
        if ty=='v':v.feature='SMOOTH_F1'
        L.new(tc.outputs['Object'],v.inputs['Vector']);u=N.new('ShaderNodeBump');u.inputs['Strength'].default_value=st;u.inputs['Distance'].default_value=.02;u.invert=ty=='v';L.new(v.outputs[0],u.inputs['Height']);L.new(u.outputs[0],b.inputs['Normal'])
    finish(m,b,o);m['flat']=flat or col;return m
def finish(m,shader,o):                                            # clay on one side of a travelling plane, real material on the other
    t=m.node_tree;N=t.nodes;L=t.links;c=N.new('ShaderNodeBsdfDiffuse');c.inputs[0].default_value=(.74,.70,.63,1);g=N.new('ShaderNodeNewGeometry');s=N.new('ShaderNodeSeparateXYZ');L.new(g.outputs['Position'],s.inputs[0]);v=N.new('ShaderNodeValue');v.outputs[0].default_value=99;SW.append(v)
    a=N.new('ShaderNodeMath');a.operation='SUBTRACT';y=N.new('ShaderNodeMath');y.operation='MULTIPLY';y.inputs[1].default_value=-.75;L.new(s.outputs['Y'],y.inputs[0]);ad=N.new('ShaderNodeMath');L.new(s.outputs['X'],ad.inputs[0]);L.new(y.outputs[0],ad.inputs[1]);L.new(v.outputs[0],a.inputs[0]);L.new(ad.outputs[0],a.inputs[1]);k=N.new('ShaderNodeMath');k.operation='GREATER_THAN';k.inputs[1].default_value=0;L.new(a.outputs[0],k.inputs[0]);x=N.new('ShaderNodeMixShader');L.new(k.outputs[0],x.inputs[0]);L.new(c.outputs[0],x.inputs[1]);L.new(shader.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0])
def glass(n,tint,refl=.12,flat='6E86C8',tr=(1,1,1)):                    # coated glass: see-through, reflections carry the coating colour
    m=bpy.data.materials.new(n);m.use_nodes=True;t=m.node_tree;N=t.nodes;L=t.links;N.remove(N['Principled BSDF']);o=N['Material Output'];T=N.new('ShaderNodeBsdfTransparent');T.inputs[0].default_value=(*tr,1);G=N.new('ShaderNodeBsdfGlossy');G.inputs[0].default_value=(*hx(tint),1);G.inputs['Roughness'].default_value=.02;f=N.new('ShaderNodeLayerWeight');f.inputs[0].default_value=.35;r=N.new('ShaderNodeMapRange');r.inputs['To Min'].default_value=refl;r.inputs['To Max'].default_value=.9;L.new(f.outputs['Facing'],r.inputs[0]);p=N.new('ShaderNodeMath');p.operation='POWER';p.inputs[1].default_value=1.6;L.new(r.outputs[0],p.inputs[0]);p.inputs[1].default_value=1.;x=N.new('ShaderNodeMixShader');L.new(p.outputs[0],x.inputs[0]);L.new(T.outputs[0],x.inputs[1]);L.new(G.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);m['flat']=flat;return m
M=dict(sil=mat('sil','E2E0DB',1,.27,('n',160,.05),noise=.018),sil2=mat('sil2','C6C3BD',1,.19,noise=.015,flat='A9ABB0'),lea=mat('lea','D8431F',0,.52,('v',17,.55),noise=.05,flat='F0603A'),blk=mat('blk','17181B',.0,.34,('n',220,.04),coat=.25,flat='262A3A'),ink=mat('ink','08090B',0,.6,flat='14172A'),bra=mat('bra','C99A45',1,.24,flat='F2B13C'),org=mat('org','FF7A2A',0,.4,emit=.25),wht=mat('wht','F2EFE6',0,.45,emit=.12),red=mat('red','E0301E',0,.35,coat=.5),yel=mat('yel','F2B01E',0,.35,coat=.4),bld=mat('bld','9A9CA3',.6,.38,noise=.02,flat='7C80A0'),frost=mat('frost','CFE3E6',0,.42,coat=.6,flat='BFE3E4'),film=mat('film','4A2A20',0,.25,coat=.5),
 g1=glass('g1','B79BFF',.10,'5A5FB8'),g2=glass('g2','FFC27A',.09,'8C7AD0'),g3=glass('g3','7FE3C4',.10,'7FB7C8'),gw=glass('gw','CFE6FF',.10,'8FC1D6',(.35,.42,.48)))
def add(part,me,m,loc=(0,0,0),rot=None,bev=0,seg=3,ang=35,name=None):
    ob=bpy.data.objects.new(name or part,me);SC.collection.objects.link(ob);me.materials.append(M[m]);X=Matrix.Translation(loc)@(rot.to_4x4() if rot else Matrix());me.transform(X)
    if bev:b=ob.modifiers.new('b','BEVEL');b.width=bev;b.segments=seg;b.limit_method='ANGLE';b.angle_limit=math.radians(ang);b.harden_normals=False
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons));me.set_sharp_from_angle(angle=math.radians(ang))
    if bev:w=ob.modifiers.new('w','WEIGHTED_NORMAL');w.keep_sharp=False;w.weight=80
    ob.pass_index=len(IDX)+1;IDX[ob.pass_index]=(part,M[m]['flat'],m);PARTS.setdefault(part,[]).append(ob);return ob
def wire(part,P,X=None,w=1,closed=False):P=np.asarray(P,'f8');P=np.vstack([P,P[:1]]) if closed else P;P=P if X is None else np.array([X@Vector(p) for p in P]);WIRE.append((part,P,w))
def mesh(V,F):me=bpy.data.meshes.new('m');me.from_pydata([tuple(v) for v in V],[],F);me.update();return me
def fillet(P,r=.03,seg=4,closed=False):
    P=[np.array(p[:2],'f8') for p in P];R=[(r,)*1 for _ in P];n=len(P);o=[]
    for i in range(n):
        if not closed and i in(0,n-1):o.append(P[i]);continue
        a,b,c=P[i-1],P[i],P[(i+1)%n];u,v=a-b,c-b;lu,lv=np.hypot(*u),np.hypot(*v);d=min(r,.42*lu,.42*lv);p,q=b+u/lu*d,b+v/lv*d
        for t in np.linspace(0,1,seg+1):o.append((1-t)**2*p+2*t*(1-t)*b+t*t*q)
    return np.array(o)
RY=Matrix.Rotation(PI/2,3,'X')                                      # local z (height) -> -y, out of the lens
def lathe(part,prof,m,loc=(0,0,0),axis='z',n=128,r=.025,closed=True,mod=None,merid=16,ww=2):
    raw=prof;P=fillet(prof,r,3,closed) if r else np.array(prof,'f8');a=np.arange(n)/n*2*PI;k=len(P);V=np.zeros((k,n,3))
    for i,(rr,h) in enumerate(P):q=rr if mod is None else rr*mod(a,h,rr);V[i]=np.stack([q*np.cos(a),q*np.sin(a),np.full(n,h)],1)
    F=[(i*n+j,i*n+(j+1)%n,((i+1)%k)*n+(j+1)%n,((i+1)%k)*n+j) for i in range(k if closed else k-1) for j in range(n)];me=mesh(V.reshape(-1,3),F);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free()
    rot=RY if axis=='y' else None;ob=add(part,me,m,loc,rot,ang=40);X=Matrix.Translation(loc)@(rot.to_4x4() if rot else Matrix());b=np.linspace(0,2*PI,97)
    for rr,h in raw:
        if rr>.02:wire(part,np.stack([rr*np.cos(b),rr*np.sin(b),0*b+h],1),X,ww)
    R=[*raw,raw[0]] if closed else raw
    for j in range(merid):c,s=np.cos(j/merid*2*PI),np.sin(j/merid*2*PI);wire(part,[(rr*c,rr*s,h) for rr,h in R],X,0)
    return ob
def rrect(w,h,r,cx=0,cy=0,seg=14):
    o=[]
    for sx,sy,a0 in((1,1,0),(-1,1,PI/2),(-1,-1,PI),(1,-1,1.5*PI)):o+=[(cx+sx*(w/2-r)+r*np.cos(a0+t),cy+sy*(h/2-r)+r*np.sin(a0+t)) for t in np.linspace(0,PI/2,seg)]
    return np.array(o)
def prism(part,poly,z0,z1,m,loc=(0,0,0),axis='z',bev=.03,hole=None,every=6,ww=2):
    n=len(poly);V=[(x,y,z) for z in(z0,z1) for x,y in poly]
    if hole is None:F=[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    else:V+=[(x,y,z) for z in(z0,z1) for x,y in hole];F=[];[F.extend([(i,(i+1)%n,n+(i+1)%n,n+i),(2*n+(i+1)%n,2*n+i,3*n+i,3*n+(i+1)%n),(n+i,n+(i+1)%n,3*n+(i+1)%n,3*n+i),((i+1)%n,i,2*n+i,2*n+(i+1)%n)]) for i in range(n)]
    me=mesh(V,F);bm=bmesh.new();bm.from_mesh(me);bmesh.ops.remove_doubles(bm,verts=bm.verts,dist=1e-5);bmesh.ops.recalc_face_normals(bm,faces=bm.faces);bm.to_mesh(me);bm.free();rot=RY if axis=='y' else None;ob=add(part,me,m,loc,rot,bev);X=Matrix.Translation(loc)@(rot.to_4x4() if rot else Matrix())
    for z in(z0,z1):
        wire(part,[(x,y,z) for x,y in poly],X,ww,True)
        if hole is not None:wire(part,[(x,y,z) for x,y in hole],X,ww,True)
    for i in range(0,n,every):wire(part,[(*poly[i],z0),(*poly[i],z1)],X,0)
    return ob
FN={k:bpy.data.fonts.load(__file__.rsplit('/',1)[0]+f'/{k}.ttf') for k in('jost','jostb')}
def text(part,s,size,X,m='ink',font='jostb',depth=.006,sp=1.):
    c=bpy.data.curves.new('t','FONT');c.body=s;c.font=FN[font];c.size=size;c.extrude=depth;c.align_x='CENTER';c.align_y='CENTER';c.space_character=sp;c.resolution_u=5;o=bpy.data.objects.new('t',c);SC.collection.objects.link(o);bpy.context.view_layer.update();me=bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()));bpy.data.objects.remove(o);me.materials.clear();me.transform(X);return add(part,me,m)
FRONT=RY.to_4x4()
# ------------------------------------------------------------ BODY : plan view is a stadium, 7 wide, 1.7 deep
st=rrect(7,1.7,.849,seg=22);inn=rrect(6.7,1.4,.699,seg=22)
prism('body',rrect(6.94,1.64,.819,seg=22),-1.5,1.0,'lea',bev=.02,hole=inn)
for z in(-1.44,.94):prism('body',rrect(6.99,1.69,.844,seg=22),z-.06,z+.06,'sil2',bev=.015,hole=inn,ww=1)
prism('body',rrect(6.72,1.42,.7,seg=22),-1.5,-1.42,'ink',bev=0,ww=0)
lathe('body',[(0,0),(1.2,0),(1.2,.06),(0,.06)],'ink',(.3,-.80,-.28),'y',ww=0)
prism('bottom',st,-1.75,-1.5,'sil',bev=.05);lathe('bottom',[(0,0),(.28,0),(.28,.05),(0,.05)],'sil2',(.3,0,-1.80),ww=1)
prism('top',st,1.0,1.55,'sil',bev=.055)
dk=rrect(4.5,1.56,.14,seg=22);dk=np.array([(x,y) for x,y in dk if x<1]);a=np.linspace(-PI/2,PI/2,44);dk=np.vstack([np.stack([1.47+.78*np.cos(a),.78*np.sin(a)],1),dk]);prism('top',dk+np.array([1.05,0]),1.54,2.05,'sil',bev=.055)
text('top','FORMA',.40,Matrix.Translation((-1.98,-.853,1.275))@FRONT,'ink',sp=1.18);text('top','35',.22,Matrix.Translation((1.9,.36,2.052)),'ink')
def window(cx,cz,w,h,r,m,rib=0):
    prism('top',rrect(w+.17,h+.17,r+.07),-.08,.085,'blk',(cx,-.845,cz),'y',.022,rrect(w,h,r));prism('top',rrect(w,h,r),.012 if m=='gw' else -.08,.045,m,(cx,-.845,cz),'y',.0,ww=1)
    if m=='gw':prism('top',rrect(w,h,r),-.08,.012,'ink',(cx,-.845,cz),'y',.0,ww=0);prism('top',rrect(w*.55,h*.5,.05),0,.022,'sil2',(cx+.03,-.845,cz),'y',0,ww=0)
    for i in range(rib):prism('top',rrect(.026,h-.03,.012,seg=4),0,.075,m,(cx-w/2+(i+.5)*w/rib,-.845,cz),'y',.0,ww=0)
window(2.55,1.53,.92,.58,.07,'gw');window(1.17,1.53,.84,.46,.06,'frost',15);window(.30,1.53,.30,.30,.13,'gw')
def knurl(n,d):return lambda a,h,r:1+d*(np.abs(((a*n/(2*PI))%1)-.5)*4-1)*(r>.3)
def screw(part,x,y,z,axis,r=.085,rot=.5):
    X=Matrix.Translation((x,y,z));lathe(part,[(0,0),(r,0),(r,.03),(0,.045)],'sil2',(x,y,z),axis,32,.01,merid=0,ww=1);o=prism(part,rrect(r*1.7,.022,.005,seg=3),.030,.047,'ink',(0,0,0),'z',0,ww=0);me=o.data;R=(RY.to_4x4() if axis=='y' else Matrix())@Matrix.Rotation(rot,4,'Z');me.transform(X@R)
# ------------------------------------------------------------ TOP CONTROLS
lathe('dial',[(0,0),(.43,0),(.47,.05),(.47,.30),(.42,.36),(0,.36)],'sil2',(-1.72,-.05,1.55),n=432,r=.015,mod=knurl(54,.016));lathe('dial',[(0,.355),(.37,.355),(.37,.372),(0,.372)],'blk',(-1.72,-.05,1.55),r=.004,merid=0,ww=1)
for i,s in enumerate(('B','1','2','4','8','15','30','60','125','250','500')):t=i/11*2*PI;text('dial',s,.105,Matrix.Translation((-1.72+.28*np.sin(t),-.05+.28*np.cos(t),1.924))@Matrix.Rotation(-t,4,'Z'),'org' if s=='60' else 'wht',depth=.002)
lathe('button',[(0,0),(.30,0),(.30,.08),(.24,.14),(0,.14)],'sil',(-2.68,-.12,1.55),r=.02);lathe('button',[(0,0),(.165,0),(.165,.27),(.11,.262),(0,.235)],'red',(-2.68,-.12,1.55),r=.03)
lv=fillet([(0,.20),(-.20,.05),(-.18,-.16),(.15,-.20),(.62,-.13),(.98,.10),(1.02,.25),(.86,.27),(.5,.13)],.12,5,True);prism('lever',lv,.0,.085,'sil2',(-2.62,.34,1.60),bev=.02);prism('lever',rrect(.30,.14,.06,seg=6),-.02,.16,'blk',(-1.74,.55,1.60),bev=.02,ww=1);lathe('lever',[(0,0),(.15,0),(.15,.14),(0,.15)],'sil2',(-2.62,.34,1.56),r=.015,ww=1)
lathe('knob',[(0,0),(.44,0),(.48,.04),(.48,.22),(.43,.27),(0,.27)],'sil2',(2.55,0,2.05),n=432,r=.015,mod=knurl(54,.016));prism('knob',rrect(.78,.15,.07),.0,.055,'sil',(2.55,0,2.32),bev=.015,ww=1);lathe('knob',[(0,0),(.075,0),(.09,.05),(.07,.20),(0,.21)],'blk',(2.83,0,2.37),n=48,r=.02,merid=4,ww=1)
prism('shoe',rrect(.86,.78,.05),0,.05,'sil2',(.72,.02,2.05),bev=.01);[prism('shoe',rrect(.05,.70,.02,seg=4),.05,.16,'sil2',(.72+s*.40,.02,2.05),bev=.01,ww=1) for s in(-1,1)];[prism('shoe',rrect(.17,.70,.03,seg=4),.15,.19,'sil2',(.72+s*.34,.02,2.05),bev=.01,ww=1) for s in(-1,1)]
# ------------------------------------------------------------ FRONT DETAILS
lathe('body',[(0,0),(.24,0),(.24,.07),(.19,.10),(0,.10)],'sil2',(-2.35,-.815,.28),'y',r=.015);tl=fillet([(-.10,.12),(.10,.12),(.075,-.62),(.11,-.86),(-.11,-.86),(-.075,-.62)],.07,5,True);prism('body',tl,.09,.15,'sil',(-2.35,-.815,.28),'y',.018);screw('body',-2.35,-.962,.28,'y',.07)
lathe('body',[(0,0),(.15,0),(.15,.12),(0,.14)],'sil2',(-1.32,-.815,-.98),'y',r=.02,ww=1)
for s in(-1,1):
    lathe('body',[(0,0),(.12,0),(.10,.10),(0,.10)],'sil2',(s*3.40,-.36,.55),'y',32,.01,merid=0,ww=1);b=np.linspace(0,2*PI,49)[:-1];tv=[];nt=48
    for t in b:
        for q in np.arange(10)/10*2*PI:R=.17+.024*np.cos(q);tv.append((s*3.55+R*np.cos(t),-.46+.024*np.sin(q),.46+R*np.sin(t)))
    add('body',mesh(tv,[(i*10+j,i*10+(j+1)%10,((i+1)%nt)*10+(j+1)%10,((i+1)%nt)*10+j) for i in range(nt) for j in range(10)]),'sil2');wire('body',[(s*3.55+.17*np.cos(t),-.46,.46+.17*np.sin(t)) for t in b],None,1,True)
# ------------------------------------------------------------ INSIDE : film
lathe('can',[(0,-1.05),(.50,-1.05),(.54,-1.0),(.54,.52),(.50,.57),(0,.57)],'yel',(-2.45,.02,0),r=.03);[lathe('can',[(0,z),(.565,z),(.565,z+.09),(0,z+.09)],'blk',(-2.45,.02,0),r=.02,ww=1) for z in(-1.09,.52)];lathe('can',[(0,.6),(.17,.6),(.17,.86),(0,.86)],'blk',(-2.45,.02,0),r=.02,ww=1);text('can','400',.40,Matrix.Translation((-2.45,-.535,-.2))@FRONT,'ink',depth=.02)
lathe('spool',[(0,-1.05),(.52,-1.05),(.52,-.95),(.24,-.95),(.24,.50),(.52,.50),(.52,.60),(0,.60)],'blk',(2.45,.02,0),r=.02);lathe('spool',[(.40,-.93),(.42,-.93),(.42,.48),(.40,.48)],'film',(2.45,.02,0),r=0,merid=0,ww=0)
# ------------------------------------------------------------ LENS : every ring is a separate part on one axis
C=(.3,-.85,-.28)
def tube(part,ro,ri,h0,h1,m,r=.025,mod=None,n=128,**k):return lathe(part,[(ri,h0),(ro,h0),(ro,h1),(ri,h1)],m,C,'y',n,r,True,mod,**k)
def engrave(part,s,rad,h,size,a0,m,dx=.62,flip=False):              # letters around a face, readable from the front
    for i,c in enumerate(s):
        t=a0+(i-(len(s)-1)/2)*size*dx/rad
        if c!=' ':text(part,c,size,Matrix.Translation(C)@FRONT@Matrix.Rotation(-t,4,'Z')@Matrix.Translation((0,rad,h)),m,depth=.003)
def wrap(part,items,rad,h,size,m):                                  # numbers around a barrel, read from above
    for t,s in items:text(part,s,size,Matrix.Translation(C)@FRONT@Matrix.Rotation(-t,4,'Z')@Matrix.Translation((0,rad,h))@Matrix.Rotation(-PI/2,4,'X')@Matrix.Rotation(PI,4,'Z'),m,depth=.004)
tube('flange',1.24,.86,0,.16,'sil',.03);[screw('flange',C[0]+1.05*np.cos(t),C[1]-.158,C[2]+1.05*np.sin(t),'y',.07,t) for t in np.arange(4)*PI/2+PI/4]
tube('rear',.84,.62,.02,.30,'bra',.02);tube('rear',.78,.60,.30,.36,'blk',.01,ww=1)
def dome(part,R,h,bul,m,n=96,k=14,loc=C):r=np.linspace(0,R,k);return lathe(part,[(max(x,1e-4),h+bul*(1-(x/R)**2)) for x in r][::-1],m,loc,'y',n,0,False,merid=8,ww=0)
dome('rear',.61,.24,.16,'g3');tube('iris',.98,.80,.22,.34,'sil2',.015);tube('iris',.80,.77,.24,.42,'blk',.005,ww=0)
tube('barrel',1.10,.985,.16,.62,'blk',.03);tube('barrel',1.115,1.09,.36,.40,'sil2',.006,ww=1);wrap('barrel',[(0,'•')],1.11,.50,.16,'org')
tube('aper',1.17,.99,.62,.92,'sil2',.018,knurl(72,.011),576);tube('aper',1.12,.99,.92,1.06,'sil',.012,ww=1);wrap('aper',[((i-3)*.30,s) for i,s in enumerate(('16','11','8','5.6','4','2.8','2'))],1.124,.99,.115,'ink')
sc=lambda a,h,r:1-.034*np.clip((np.cos(a*18)-.15)*2.2,0,1)*(r>1.1)*(1.12<h<1.60)
o=lathe('focus',[(.99,1.06),(1.15,1.06),(1.15,1.11),(1.22,1.125),(1.22,1.595),(1.15,1.61),(1.15,1.80),(.99,1.80)],'blk',C,'y',576,.018,True,sc);wrap('focus',[((i-3)*.34,s) for i,s in enumerate(('0.7','1','1.5','2','3','5','∞' if 0 else '10'))],1.153,1.70,.125,'org')
lathe('front',[(1.0,1.80),(1.10,1.80),(1.10,2.10),(1.02,2.10),(1.0,2.03),(.80,1.98),(.76,1.92),(.72,1.70),(.70,1.60),(.80,1.60),(.86,1.80)],'blk',C,'y',160,.018);tube('front',1.115,1.09,1.86,1.90,'sil2',.006,ww=1);tube('front',1.125,1.02,2.10,2.17,'sil2',.015)
for i in range(5):tube('front',.79,.60-.03*i,1.55-.17*i,1.57-.17*i,'ink',.004,ww=0,merid=0)
def face(s,r0,h,size,a0,m,dx=.66):engrave('front',s,r0,h,size,a0,m,dx)
face('FORMA  35mm  1:2',.905,2.012,.115,0,'wht');[text('front',c,.085,Matrix.Translation(C)@FRONT@Matrix.Rotation((i-7)*.0676+PI,4,'Z')@Matrix.Translation((0,.905,2.012))@Matrix.Rotation(PI,4,'Z'),'org',depth=.003) for i,c in enumerate('MADE FROM LINES') if c!=' ']
dome('glassA',.755,1.80,.16,'g1');dome('glassB',.62,1.42,.14,'g2');dome('glassB',.52,1.05,.10,'g3')
NB=8;IR=[]
for i in range(NB):ob=add('iris',mesh([(0,0,0),(1e-3,0,0),(0,1e-3,0)],[(0,1,2)]),'bld');IR.append(ob)
def iris(a):                                                        # opening radius -> eight real leaves
    for i,ob in enumerate(IR):
        t=i/NB*2*PI+a*1.1;R=.79;x=np.sqrt(max(R*R-a*a,1e-6));b=np.linspace(-np.arctan2(x,a),np.arctan2(x,a),20);P=[(R*np.cos(q),R*np.sin(q)) for q in b];c,s=np.cos(t),np.sin(t);h=.30
        V=[Vector((px*c-py*s,px*s+py*c,h+.045*py)) for px,py in P];X=Matrix.Translation(C)@FRONT;me=ob.data;m=me.materials[0];me.clear_geometry();me.from_pydata([X@v for v in V],[],[tuple(range(len(V)))]);me.update()
iris(.55)
# exploded view : direction and distance for every part
EX=dict(body=(0,0,0),bottom=(0,0,-1.15),top=(0,0,1.75),dial=(0,0,2.75),button=(0,0,3.05),lever=(0,0,2.35),knob=(0,0,2.75),shoe=(0,0,2.45),can=(0,0,1.35),spool=(0,0,1.35),flange=(0,-.7,0),rear=(0,-1.5,0),iris=(0,-2.4,0),barrel=(0,-3.2,0),aper=(0,-4.0,0),focus=(0,-4.9,0),glassB=(0,-4.75,0),front=(0,-6.6,0),glassA=(0,-7.6,0))
def explode(e):
    for p,obs in PARTS.items():
        k=e.get(p,0) if isinstance(e,dict) else e
        for o in obs:o.location=Vector(EX[p])*k
        SHIFT[p]=np.array(EX[p])*k
SHIFT={p:np.zeros(3) for p in PARTS}
# ------------------------------------------------------------ CAMERA + LIGHT
cd=bpy.data.cameras.new('c');CAM=bpy.data.objects.new('c',cd);SC.collection.objects.link(CAM);SC.camera=CAM;cd.sensor_width=36;cd.clip_end=5000
def look(az,el,dist,tgt,width,roll=0,sx=0,sy=0):                     # width = world units across the frame at the target
    a,e=math.radians(az),math.radians(el);d=Vector((np.sin(a)*np.cos(e),-np.cos(a)*np.cos(e),np.sin(e)));p=Vector(tgt)+d*dist;q=(-d).to_track_quat('-Z','Y');CAM.matrix_world=Matrix.Translation(p)@q.to_matrix().to_4x4()@Matrix.Rotation(roll,4,'Z');cd.lens=36*dist/width;cd.shift_x=sx;cd.shift_y=sy
def area(n,loc,tgt,sz,e,col=(1,1,1)):
    l=bpy.data.lights.new(n,'AREA');l.shape='RECTANGLE';l.size,l.size_y=sz;l.energy=e;l.color=col;o=bpy.data.objects.new(n,l);SC.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler();o.visible_camera=False;return o
LT=dict(key=area('key',(-6,-9,11),(0,-1,0),(9,6),1900,(1,.96,.90)),top=area('top',(1,3,11),(0,0,0),(12,4),1000),stripR=area('sr',(11,-5,2.5),(0,-1,0),(1.6,10),900,(.86,.93,1)),stripL=area('sl',(-11,-2,3),(0,0,0),(1.4,9),700,(1,.9,.8)),low=area('low',(3,-12,-3),(0,-1,0),(8,2),170),eye=area('eye',(-1.5,-16,3.2),(.3,-1,-.3),(2.6,2.6),330))
w=bpy.data.worlds.new('w');SC.world=w;w.use_nodes=True;BG=w.node_tree.nodes['Background'];BG.inputs[0].default_value=(.30,.34,.40,1);BG.inputs[1].default_value=.38
SC.render.engine='CYCLES';cy=SC.cycles;cy.device='CPU';cy.max_bounces=6;cy.diffuse_bounces=2;cy.glossy_bounces=4;cy.transparent_max_bounces=16;cy.caustics_reflective=False;cy.caustics_refractive=False;cy.sample_clamp_indirect=6;cy.use_denoising=True;cy.denoiser='OPENIMAGEDENOISE';cy.denoising_prefilter='FAST';SC.view_settings.view_transform='AgX';SC.view_settings.look='AgX - Medium High Contrast'
SC.render.use_persistent_data=True
def sweep(v):
    for n in SW:n.outputs[0].default_value=v
