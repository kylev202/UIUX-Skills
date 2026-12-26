from shots import *
def E_(v):bpy.context.scene['exp']=v
def leaves(d=(50,0,-38),at=(0,0,1.2),far=5.5,seed=2,s=2.4,n=900):
    """a branch between the sun and the set, only its shadow is seen"""
    import mathutils
    p=Vector(at)+mathutils.Euler([math.radians(a) for a in d]).to_matrix()@Vector((0,0,far));r=random.Random(seed);me=mesh([(0,-.5,0),(.17,0,.03),(0,.5,0),(-.17,0,.03)],[(0,1,2,3)]);me.materials.append(mat('#223311',.9))
    for i in range(n):
        o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);u=r.uniform(-1,1);w=r.gauss(0,.22)+.5*math.sin(u*4);o.location=p+Vector((u*s,w*s*.5,-w*s*.7));o.rotation_euler=[r.uniform(0,6.3) for _ in(0,1,2)];o.scale=(.42,)*3;o.visible_camera=False
def pic_plane(img,w,h,loc,rot=(0,0,0),emit=0,rough=.4,r=.0,thick=0):
    n=8;pts=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(n+1 if r else 1):a=math.radians(a0+90*i/n) if r else 0;pts.append((cx+r*math.cos(a),cy+r*math.sin(a),0) if r else (cx,cy,0))
    me=mesh(pts,[tuple(range(len(pts)))]);uv=me.uv_layers.new()
    for l in me.loops:x,y,_=pts[l.vertex_index];uv.data[l.index].uv=(x/w+.5,y/h+.5)
    m=mat('#ffffff',rough,coat=.6 if emit else .15);nn=m.node_tree.nodes;t=nn.new('ShaderNodeTexImage');t.image=bpy.data.images.load(img,check_existing=True);b=nn['Principled BSDF'];k=m.node_tree.links
    if emit:b.inputs['Base Color'].default_value=(0,0,0,1);k.new(t.outputs[0],b.inputs['Emission Color']);b.inputs['Emission Strength'].default_value=emit
    else:k.new(t.outputs[0],b.inputs['Base Color'])
    return obj(me,m,loc,rot,smooth=False)
def slab(w,h,d,r,m,loc,rot=(0,0,0),bev=.03):
    """rounded rectangle block lying flat, thickness d"""
    p=[]
    for cx,cy,a0 in((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for i in range(13):a=math.radians(a0+90*i/12);p.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    n=len(p);return obj(mesh([(x,y,0) for x,y in p]+[(x,y,d) for x,y in p],[tuple(range(n))[::-1],tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]),m,loc,rot,bevel=bev)
def phone(img,loc,rot,c='#17181c',s=1,emit=1.0):
    """lies flat facing up before rot"""
    g=bpy.data.objects.new('ph',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=rot;g.scale=(s,)*3
    for o in(slab(1.62,3.3,.19,.27,mat(c,.25,metal=.4),(0,0,0),bev=.05),slab(1.56,3.24,.01,.25,mat('#050507',.1,coat=1),(0,0,.187),bev=0),pic_plane(img,1.48,3.16,(0,0,.202),emit=emit,r=.21),slab(.05,.42,.09,.02,mat(c,.25,metal=.5),(.82,.5,.05),bev=.01)):o.parent=g
    return g
def bottle(c,mark,mc,loc,h=2.1,r=.6,label='#f6f0e2',cap='#1c1b19',pump=False,rough=.12,sz=.62):
    x,y,z=loc;lathe([(0,0),(r-.06,0),(r,.06),(r,h*.78),(r*.92,h*.87),(r*.4,h*.95),(r*.36,h),(r*.36,h+.05),(0,h+.05)],mat(c,rough,coat=1),loc,round_=.08)
    v=[];f=[];n=40;R=r+.006;a0=-math.pi/2;w=1.15
    for i in range(n+1):
        a=a0-w+2*w*i/n
        for q in(h*.12,h*.68):v.append((R*math.cos(a),R*math.sin(a),q))
    for i in range(n):f.append((i*2,i*2+2,i*2+3,i*2+1))
    if label:obj(mesh(v,f),mat(label,.75,stamp=(mark,mc,sz,(0,h*.44),'y')),loc)
    if pump:
        k=mat(cap,.4);lathe([(0,0),(r*.42,0),(r*.42,.24),(r*.16,.28),(r*.16,.6),(0,.6)],k,(x,y,z+h+.02),round_=.03);tube([(0,.1,.6),(0,0,.66),(0,-.35,.66),(0,-.52,.56)],.075,k,(x,y,z+h));lathe([(0,0),(.17,0),(.17,.1),(0,.1)],k,(x,y,z+h+.6),round_=.03)
    else:lathe([(0,0),(r*.46,0),(r*.46,.42),(0,.42)],mat(cap,.4),(x,y,z+h),round_=.04)
def soap(c,mark,mc,loc,rot=0,s=(1.15,.8,.36)):
    box(s,mat(c,.55,sss=.25,coat=.15,bump=.06,bscale=8,stamp=(mark,mc,.5,(0,0),'z')),loc,(0,0,rot),.11)
@shot
def apoth_a(h):
    pop,on,soft,ink,bg=h;cyc(soft,q=2);st=mat('#cfc8ba',.85,bump=.3,bscale=9,vary=.12);box((4.4,1.9,.34),st,(0,.3,.17),bevel=.04);box((1.5,1.3,.7),st,(1.35,.45,.69),bevel=.04)
    bottle(mixc(pop,'#000000',.25),'apoth',pop,(-1.2,.35,.34),2.25,.62,pump=True);bottle(pop,'apoth',pop,(.05,-.05,.34),1.35,.46,sz=.46);bottle(mixc(pop,'#ffffff',.35),'apoth',pop,(1.35,.45,1.04),1.0,.42,cap='#efe8d8',sz=.4);soap('#f3e6cd','apoth',mixc('#f3e6cd',pop,.55),(1.15,-1.15,.18),.25)
    leaves();sun((50,0,-38),4.4,1.2,'#fff0d8');world('#eef4ff',.5);E_(-.35);cam((0,-15,3.8),(0,0,1.45),62)
@shot
def apoth_b(h):
    pop,on,soft,ink,bg=h;cyc(mixc(soft,pop,.18),q=2)
    for i,(c,r) in enumerate((('#f3e6cd',.1),(mixc(pop,'#ffffff',.55),-.2),('#e8d3b0',.25),(mixc(pop,'#ffffff',.2),-.08))):soap(c,'apoth',mixc(c,'#000000',.45),(.04*(-1)**i,0,.26+i*.5),r,(2.1,1.4,.5))
    leaves(seed=5);sun((50,0,-38),4.2,1.2,'#fff0d8');world('#eef4ff',.5);E_(-.35);cam((0,-14,5.2),(0,0,1.0),74)
@shot
def apoth_c(h):
    pop,on,soft,ink,bg=h;cyc(pop,q=2);lathe([(0,0),(1.5,0),(1.5,.5),(0,.5)],mat(mixc(pop,'#ffffff',.12),.7),(0,.2,0),round_=.03);bottle(mixc(pop,'#000000',.35),'apoth',pop,(0,0,.5),2.3,.72,pump=True,sz=.75);key(3.6,rot=(48,0,40));cam((0,-15,3.4),(0,0,1.8),74)
TOY=['#ffc21a','#e8452c','#1e7fd0','#2fa45a','#ff8fb3','#7a4fd0']
def rainbow(cols,loc,rot=0,R=1.3,t=.26,d=.7):
    for i,c in enumerate(cols):
        r1=R-i*t;r0=r1-t+.02;n=48;p=[(r1*math.cos(math.pi*j/n),r1*math.sin(math.pi*j/n)) for j in range(n+1)]+[(r0*math.cos(math.pi*(1-j/n)),r0*math.sin(math.pi*(1-j/n))) for j in range(n+1)];N=len(p)
        obj(mesh([(x,-d/2,z) for x,z in p]+[(x,d/2,z) for x,z in p],[(j,j+1,N-2-j,N-1-j) for j in range(n)]+[(N+j+1,N+j,2*N-1-j,2*N-2-j) for j in range(n)]+[(j,N+j,N+(j+1)%N,(j+1)%N) for j in range(N)]),mat(c,.4,coat=.3),loc,(0,0,rot),bevel=.035)
def cube(c,mark,mc,loc,rot=0,s=1.0):box((s,s,s),mat(c,.45,coat=.25,stamp=(mark,mc,s*.66,(0,0),'y') if mark else None),(loc[0],loc[1],loc[2]+s/2),(0,0,rot),.07)
def car(c,loc,rot=0,s=1):
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=(0,0,rot);g.scale=(s,)*3;w=mat('#d9a868',.55,bump=.12,bscale=6,vary=.15)
    P=[box((2.7,1.1,.62),mat(c,.35,coat=.5),(0,0,.66),bevel=.16),box((1.4,1.0,.62),mat(c,.35,coat=.5),(-.15,0,1.2),bevel=.2),box((1.05,1.03,.34),mat('#fff6e4',.3),(-.15,0,1.2),bevel=.1)]
    for x in(-.85,.85):
        for y in(-.58,.58):P.append(lathe([(0,-.14),(.4,-.14),(.4,.14),(0,.14)],w,(x,y,.4),(math.pi/2,0,0),round_=.05));P.append(lathe([(0,-.17),(.12,-.17),(.12,.17),(0,.17)],mat('#fff6e4',.4),(x,y,.4),(math.pi/2,0,0),round_=.03))
    for o in P:o.parent=g
def rings(loc,cols,s=1):
    x,y,z=loc;zz=.16
    lathe([(0,0),(.95,0),(.95,.16),(0,.16)],mat('#d9a868',.55,vary=.15),loc,round_=.04)
    for i,c in enumerate(cols):
        r=.9-i*.11;bpy.ops.mesh.primitive_torus_add(major_radius=r-.2+.0,minor_radius=.23,major_segments=96,minor_segments=32,location=(x,y,z+zz+.23));o=bpy.context.object;o.data.materials.append(mat(c,.3,coat=.6));bpy.ops.object.shade_smooth();zz+=.42
    lathe([(0,0),(.17,0),(.17,zz+.05),(0,zz+.05)],mat('#d9a868',.55),loc);ball(.3,mat(cols[1],.3,coat=.6),(x,y,z+zz+.22))
def others(pop,n=4):
    P=[lin(c) for c in TOY];q=lin(pop);P=sorted(zip(P,TOY),key=lambda a:-sum((a[0][i]-q[i])**2 for i in range(3)));k=[c for _,c in P[:n+1]];return k[:n]
@shot
def toys_a(h):
    pop,on,soft,ink,bg=h;cyc(pop);a,b,c,d=others(pop);rainbow([a,'#fff6e4',b,c],(-.55,.7,0),.08,1.55,.29);cube(d,'toys','#fff6e4',(1.3,.2,0),-.25,1.15);cube('#fff6e4','toys',pop,(1.25,.25,1.15),.2,.85);ball(.5,mat(a,.3,coat=.7),(-1.65,-.95,.5));lathe([(0,0),(.55,0),(0,1.1)],mat(b,.4,coat=.3),(.35,-1.15,0),round_=.05);key(3.4,'#ffffff');cam((0,-15,3.8),(0,0,1.25),64)
@shot
def toys_b(h):
    pop,on,soft,ink,bg=h;cyc(soft);car(pop,(0,0,0),-.45,1.15);cube(others(pop)[0],'toys','#fff6e4',(-.2,1.5,0),.3,1.0);key(3.4,'#ffffff');cam((0,-15,4.6),(0,0,.95),74)
@shot
def toys_c(h):
    pop,on,soft,ink,bg=h;a,b,c,d=others(pop);cyc(a);rings((0,0,0),[pop,b,'#fff6e4',c,pop],1.25);key(3.4,'#ffffff',(48,0,40));cam((0,-15,4.0),(0,0,1.35),78)
def glaze(c,sp='#5a4a3c',rough=.45):
    m=mat(c,rough,coat=.35,bump=.12,bscale=5,vary=.05);n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];src=b.inputs['Base Color'].links[0].from_socket;t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=34;t.inputs['Detail'].default_value=1;tc=n.new('ShaderNodeTexCoord');l.new(tc.outputs['Object'],t.inputs[0]);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.70;r.color_ramp.elements[1].position=.73;l.new(t.outputs['Fac'],r.inputs[0]);x=n.new('ShaderNodeMix');x.data_type='RGBA';l.new(src,x.inputs[6]);x.inputs[7].default_value=lin(sp);l.new(r.outputs[0],x.inputs[0]);l.new(x.outputs[2],b.inputs['Base Color']);return m
def vase(p,m,loc,s=1):
    q=[Vector(a) for a in p];o=[]
    for i in range(len(q)-1):
        a,b,c,d=q[max(0,i-1)],q[i],q[i+1],q[min(len(q)-1,i+2)]
        for k in range(10):t=k/10;v=.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3);o.append((max(0,v.x),v.y))
    o.append(tuple(q[-1]));inn=[(max(.02,r-.07),z) for r,z in reversed(o) if z>.12];return lathe([(0,0)]+o+inn+[(0,.14)],m,loc,sc=s)
V1=[(.45,0),(.85,.5),(.95,1.0),(.62,1.6),(.3,2.0),(.27,2.4),(.42,2.65)];V2=[(.5,0),(.55,.3),(.36,.7),(.75,1.2),(.7,1.6),(.32,1.85),(.36,2.0)];V3=[(.4,0),(.78,.35),(.8,.75),(.5,1.05),(.5,1.15)]
@shot
def ceram_a(h):
    pop,on,soft,ink,bg=h;cyc(soft,q=2);pl=mat(mixc(soft,'#ffffff',.35),.9);box((1.7,1.7,.5),pl,(-1.35,.3,.25),bevel=.02);box((1.5,1.5,1.25),pl,(1.3,.6,.62),bevel=.02);vase(V1,glaze('#efe7d8'),(-1.35,.3,.5));vase(V2,glaze(pop if pop!='#1c1a18' else '#33302c','#d9c9ae'),(1.3,.6,1.25),.95);vase(V3,glaze('#c98a5b'),(.1,-1.0,0),.95)
    tube([(0,0,1.6),(.15,0,2.9,.8),(-.1,0,3.7,.5),(.3,0,4.4,.3)],.035,mat('#4b3a2a',.8),(-1.35,.3,.5));sun((52,0,-46),4.2,.8,'#fff0dc');world('#eaf1ff',.5);E_(-.35);cam((0,-16,3.0),(0,0,1.7),64)
@shot
def ceram_b(h):
    pop,on,soft,ink,bg=h;cyc(mixc(soft,pop,.25 if pop!='#1c1a18' else .06),q=2);z=0
    for i,(c,r) in enumerate((('#efe7d8',1.5),(pop if pop!='#1c1a18' else '#33302c',1.35),('#c98a5b',1.2),('#efe7d8',1.05))):lathe([(0,0),(r*.4,0),(r*.42,.08),(r*.8,.32),(r,.8),(r-.05,.82),(r*.74,.4),(r*.3,.16),(0,.16)],glaze(c),(0,0,z),round_=.04);z+=.36
    sun((50,0,42),4.2,.8,'#fff0dc');world('#eaf1ff',.5);E_(-.35);cam((0,-15,4.8),(0,0,.95),78)
@shot
def ceram_c(h):
    pop,on,soft,ink,bg=h;c=pop if pop!='#1c1a18' else '#3a3632';cyc(c,q=2);vase(V1,glaze('#efe7d8'),(0,0,0),1.25);sun((50,0,-42),4.2,.8,'#fff0dc');world('#eaf1ff',.45);E_(-.35);cam((0,-15,3.0),(0,0,1.65),80)
def hairmat(c):
    m=mat(c,.33);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Specular IOR Level'].default_value=.3;return m
def hairwave(c,n=430,seed=1,path=None,spread=1.0,flat=.16,r=.016):
    R_=random.Random(seed);M=[hairmat(mixc(mixc(c,'#000000',.2),mixc(c,'#ffb070',.2),i/6)) for i in range(7)]
    for i in range(n):
        u=R_.uniform(-1,1);w=R_.gauss(0,1)*flat;ph=R_.gauss(0,.06);pts=[]
        for j,(x,y,z,k) in enumerate(path):pts.append((x+w*.3,y+w+.10*u*math.sin(j*1.7),z+u*spread*k+.05*math.sin(j*1.9+u*3+ph*9),1))
        tube(pts,r,M[R_.randrange(7)]).data.bevel_resolution=1
WAVE=[(-7,0,3.2,1.2),(-4.2,.1,1.6,1.0),(-1.9,-.3,2.2,.8),(.2,.1,3.3,.95),(2.3,-.2,2.2,.8),(4.2,0,1.2,1.0),(7,0,2.6,1.2)]
HC={'#a3401b':'#b4491c','#c9b8ff':'#2a2140','#8a5a06':'#c98d2b'}
@shot
def hair_a(h):
    pop,on,soft,ink,bg=h;c=HC[pop];dk=pop=='#c9b8ff';cyc(mixc(c,'#ffffff',.78) if not dk else '#15131f',5,q=3);W=[(x,1.2+.5*math.sin(x),2.35+.95*math.sin(x*.95+.6),1.25) for x in[-9+i*1.2 for i in range(16)]];hairwave(c,1300,1,W,flat=.09,r=.012);bottle('#f7f1ea' if not dk else pop,'hair',c if not dk else '#15131f',(-.35,-1.7,0),1.75,.5,label=None,cap=c if not dk else '#f0eef4',rough=.3)
    bpy.data.materials;area((-5,-3,7),(0,0,1.6),(5,1.0),620,'#ffffff');area((5,-5,5),(0,0,1.6),(1.2,4),360,'#fff0e0');area((0,2,8),(0,0,1.6),(8,.8),500);world('#ffffff',.45 if not dk else .16);E_(-.2);cam((0,-15,3.0),(0,0,1.65),66)
@shot
def hair_b(h):
    pop,on,soft,ink,bg=h;c=HC[pop];cyc(mixc(c,'#ffffff',.6) if pop!='#c9b8ff' else '#cfc2f5',q=2);m=mat(c,.2,coat=1)
    slab(3.6,.55,.12,.2,m,(0,.38,.03),(0,0,.0),.03)
    for i in range(34):box((.055,.95,.1),m,(-1.65+i*.1,-.32,.09),bevel=.015)
    for i,(x,y,r) in enumerate(((-1.0,-1.5,.3),(.35,-1.75,-.25),(1.4,-1.35,.7))):slab(.24,1.0,.1,.11,mat('#f7f1ea' if i%2 else c,.25,coat=.8),(x,y,.02),(0,0,r+1.2),.04)
    key(3.2,'#ffffff',(40,0,-40),2);cam((0,-3.4,13),(0,-.35,0),66)
@shot
def hair_c(h):
    pop,on,soft,ink,bg=h;c=HC[pop];cyc(mixc(c,'#000000',.55));P=[]
    for i in range(24):a=i*.72;q=.02+i*.16;P.append((q*math.cos(a),q*math.sin(a)))
    R_=random.Random(3);M=[hairmat(mixc(mixc(c,'#000000',.4),mixc(c,'#ffffff',.28),i/6)) for i in range(7)]
    for i in range(620):
        u=R_.uniform(-1,1);w=abs(R_.gauss(0,.18));tube([(x*(1+u*.17/max(.35,math.hypot(x,y))*1.9),y*(1+u*.17/max(.35,math.hypot(x,y))*1.9),.25+.3*(1-u*u)-w,1) for x,y in P],.015,M[R_.randrange(7)]).data.bevel_resolution=1
    area((-5,3,6),(0,0,0),(5,1),700);area((4,-4,5),(0,0,0),(1,5),420);world('#ffffff',.3);E_(-.1);cam((0,-.01,12),(0,0,0),70)
def pole(loc,cols,s=1):
    x,y,z=loc;me=lathe([(.5,0),(.5,3.0)],mat('#ffffff',.3),(x,y,z+.55)).data;m=me.materials[0];n=m.node_tree.nodes;l=m.node_tree.links;tc=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Object'],sp.inputs[0]);at=n.new('ShaderNodeMath');at.operation='ARCTAN2';l.new(sp.outputs[1],at.inputs[0]);l.new(sp.outputs[0],at.inputs[1])
    a=n.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';l.new(at.outputs[0],a.inputs[0]);a.inputs[1].default_value=1/(2*math.pi);k=n.new('ShaderNodeMath');k.operation='MULTIPLY';l.new(sp.outputs[2],k.inputs[0]);k.inputs[1].default_value=.62;l.new(k.outputs[0],a.inputs[2]);fr=n.new('ShaderNodeMath');fr.operation='FRACT';l.new(a.outputs[0],fr.inputs[0]);r=n.new('ShaderNodeValToRGB');r.color_ramp.interpolation='CONSTANT';e=r.color_ramp.elements;e[0].color=lin(cols[0]);e[1].position=.75;e[1].color=lin('#fbf6ea');q=e.new(.25);q.color=lin('#fbf6ea');q=e.new(.5);q.color=lin(cols[1]);l.new(fr.outputs[0],r.inputs[0]);l.new(r.outputs[0],n['Principled BSDF'].inputs['Base Color'])
    lathe([(.6,0),(.6,3.0)],glass(),(x,y,z+.55));b=mat('#d8b26a',.2,metal=1)
    for q,f in((z,1),(z+3.55,-1)):lathe([(0,0),(.42,0),(.72,.22),(.72,.5),(.66,.58),(0,.58)],b,(x,y,q if f>0 else q+.55),(0 if f>0 else math.pi,0,0),round_=.05)
    ball(.36,b,(x,y,z+4.3))
def brush(c,loc,rot=(0,0,0)):
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=rot;P=[lathe([(0,0),(.34,0),(.38,.1),(.3,.35),(.2,.6),(.28,.85),(.26,.95),(0,.95)],mat(c,.2,coat=1),round_=.05),lathe([(.24,.9),(.3,1.2),(.4,1.65),(.34,1.85),(.0,1.95)],mat('#e9dcc3',.95,bump=1.2,bscale=60,sheen=.6))]
    for o in P:o.parent=g
@shot
def barber_a(h):
    pop,on,soft,ink,bg=h;cyc(pop);pole((-.75,.3,0),(pop if pop!='#7d161d' else '#1c3270','#c22a22'),1);brush('#2a1a12',(1.45,-.6,0));lathe([(0,0),(.4,0),(.44,.06),(.72,.42),(.78,.72),(.7,.74),(.6,.42),(0,.2)],mat('#f4ecd9',.2,coat=1,stamp=('barber',pop,.42,(0,.4),'y')),(.75,-1.35,0),round_=.03);ball(.6,mat('#ffffff',.8,sss=.3,bump=.4,bscale=6),(.75,-1.35,.62),(1,1,.42),lump=.15);key(3.3);cam((0,-16.5,4.0),(0,0,2.05),62)
@shot
def barber_b(h):
    pop,on,soft,ink,bg=h;cyc(CREAM,q=2);m=mat(pop,.25,coat=.8)
    slab(3.5,.5,.12,.12,m,(-.1,.95,.02),(0,0,.12),.03)
    for i in range(30):t=-1.65+i*.112;box((.06 if i<15 else .04,.8,.1),m,(-.1+t*math.cos(.12)+.6*math.sin(.12),.95+t*math.sin(.12)-.6*math.cos(.12),.08),(0,0,.12),bevel=.01)
    s=mat('#d9dbde',.14,metal=1)
    for k in(-1,1):
        g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=(.1,-.75,.08+.06*(k>0));g.rotation_euler=(0,0,1.15+k*.2);v=[(0,-.09,0),(0,.09,0),(1.9,.0+k*-.04,0),(1.88,k*.05,0)];
        o=obj(mesh([(x,y,z) for z in(0,.05) for x,y,_ in v],[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]),s,bevel=.012);o2=tube([(.1,0,.02),(-.5,k*.02,.02),(-1.0,k*-.05,.02)],.07,s);R=.27;o3=tube([(-1.24+R*math.cos(t),k*-.06+.8*R*math.sin(t),.02) for t in[i*math.pi/6 for i in range(12)]],.06,s,closed=True)
        for q in(o,o2,o3):q.parent=g
    lathe([(0,0),(.09,0),(.09,.06),(0,.06)],mat('#d8b26a',.2,metal=1),(.1,-.75,.18));key(3.4,rot=(42,0,-40),soft=2);cam((0,-2.6,13),(0,-.15,0),66)
@shot
def barber_c(h):
    pop,on,soft,ink,bg=h;cyc(soft,q=2);z=0
    for i,(c,mc) in enumerate(((pop,'#f6efdf'),(CREAM,pop),(pop,'#f6efdf'))):lathe([(0,0),(1.25,0),(1.25,.34),(1.29,.36),(1.29,.62),(0,.62)],mat(c,.35,coat=.4,stamp=('barber',mc,1.2,(0,0),'z')),(.05*(-1)**i,0,z),(0,0,.1*i),round_=.04);z+=.64
    key(3.4,rot=(46,0,40));cam((0,-13,6.5),(0,0,.95),78)
def polish(c,loc,cap='#ffffff',s=1,mark='nails',mc='#ffffff',open_=False):
    x,y,z=loc;lathe([(0,0),(.4,0),(.5,.08),(.52,.4),(.44,.72),(.2,.86),(.2,.95),(0,.95)],mat(c,.05,coat=1,stamp=(mark,mc,.42,(0,.42),'y') if mark else None),loc,round_=.07,sc=s)
    if not open_:lathe([(0,0),(.23,0),(.19,1.05),(.12,1.15),(0,1.15)],mat(cap,.12,coat=1),(x,y,z+.9*s),round_=.04,sc=s)
def pols(pop):return {'#cf0f63':['#cf0f63','#ff7eb0','#ffb7a8','#7a0f3f','#ff5a3c'],'#c2142a':['#c2142a','#ff7a5c','#5a0a18','#ffb0a0','#e23f7a'],'#6a35c9':['#6a35c9','#b79bff','#ff9ad0','#2e1a66','#4fa3e8']}[pop]
@shot
def nails_a(h):
    pop,on,soft,ink,bg=h;cyc(soft);P=pols(pop)
    for i,(x,y,z) in enumerate(((-1.75,.2,0),(-.6,.45,0),(.55,.25,0),(1.7,.4,0),(-.05,-1.0,0))):polish(P[[1,3,0,2,4][i]],(x,y,z),'#fffaf6' if i!=2 else '#e8c27a',1.12)
    key(3.2,'#ffffff');cam((0,-15,3.4),(0,0,1.15),66)
@shot
def nails_b(h):
    pop,on,soft,ink,bg=h;cyc('#fffaf6');P=pols(pop);R_=random.Random(6)
    for i,(x,y,r) in enumerate(((-1.1,1.25,1.0),(1.1,.95,.85),(-1.25,-.75,.8),(.75,-.95,1.05),(-.1,.1,.55))):
        o=ball(r,mat(P[i],.04,coat=1),(x,y,0),(1,1,.13),lump=0)
        for v in o.data.vertices:
            a=math.atan2(v.co.y,v.co.x);k=1+.12*math.sin(2*a+i*2)+.08*math.sin(3*a+i);v.co.x*=k;v.co.y*=k
        for q in range(2):a=R_.uniform(0,6.3);ball(.09+.07*q,mat(P[i],.04,coat=1),(x+math.cos(a)*(r+.32),y+math.sin(a)*(r+.32),0),(1,1,.35))
    key(3,'#ffffff',(40,0,-40),2);area((-3,3,6),(0,0,0),(4,.6),200);cam((0,-.01,13),(0,0,0),70)
@shot
def nails_c(h):
    pop,on,soft,ink,bg=h;cyc(mixc(pop,'#ffffff',.12));polish(pop if pop!='#c2142a' else '#e8203a',(0,0,0),'#fffaf6',2.0);key(3.4,'#ffffff',(48,0,40));area((-5,-4,5),(0,0,1.5),(1,4),260);cam((0,-15,3.0),(0,0,1.95),78)
PHO=D+'/pho/'
def camera(loc,rot=0,s=1,c='#1b1b1c',mark='photo'):
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=(0,0,rot);g.scale=(s,)*3;L=mat('#26241f',.75,bump=1,bscale=70);A=mat('#c9ccce',.25,metal=1,bump=.02)
    P=[box((2.7,.8,1.05),L,(0,0,.72),bevel=.12),box((2.7,.82,.3),A,(0,0,1.36),bevel=.08),box((2.7,.82,.16),A,(0,0,.14),bevel=.05),box((.8,.7,.36),A,(0,0,1.66),bevel=.12),lathe([(0,0),(.2,0),(.2,.18),(0,.18)],A,(-.95,0,1.5),round_=.03),lathe([(0,0),(.26,0),(.26,.16),(0,.16)],A,(.9,0,1.5),round_=.03),lathe([(0,0),(.07,0),(.07,.26),(0,.26)],mat('#ff5a3c',.3),(.42,0,1.5) if 0 else (1.22,0,1.42),round_=.02)]
    P+=[lathe([(0,0),(.62,0),(.62,.2),(.56,.22),(.56,.5),(.6,.52),(.6,.78),(.5,.8),(.46,.6),(0,.55)],mat('#151515',.35,coat=.3),(0,-.38,.76),(math.pi/2,0,0),round_=.02),ball(.45,mat('#10182c',.02,coat=1),(0,-.92,.76),(1,.35,1)),ball(.13,mat('#8a5ad0',.05,coat=1),(-.12,-1.09,.88),(1,.2,1))]
    for o in P:o.parent=g
    return g
def print_(k,w,h,x,y,r,z=.02):
    q=mat('#fbfaf6',.5);slab(w+.22,h+.22,.02,.01,q,(x,y,z),(0,0,r),0);pic_plane(PHO+k+'.jpg',w,h,(x,y,z+.024),(0,0,r))
TBL={'#141414':'#cfc9bd','#ff5a3c':'#2a1f1d','#4a4e1a':'#8c8a5e'}
@shot
def photo_a(h):
    pop,on,soft,ink,bg=h;cyc(mat(TBL[pop],.8,bump=.2,bscale=3,vary=.08))
    for i,a in enumerate((('pool',2.5,1.7,-1.55,2.0,.12),('lake',1.7,2.2,1.5,1.75,-.1),('shop',1.7,2.1,-1.5,-.75,-.08),('night',2.3,1.6,1.35,-2.55,.1),('light',1.6,2.0,-1.75,-3.3,.14),('white',2.2,1.6,-4.6,1.0,-.12),('bench',1.7,2.2,4.3,.8,.12),('stone',2.1,1.5,-4.9,-1.8,.1),('mats',1.8,2.1,4.4,-2.4,-.1),('kit',2.2,1.6,.2,4.2,-.05),('navy',2.1,1.5,-4.4,3.9,.08),('blue',1.7,2.1,4.4,4.1,.05))):print_(*a,z=.02+.012*i)
    camera((.95,-.2,.0),0,.62).rotation_euler=(math.radians(-78),0,.35)
    bpy.context.view_layer.update();sun((48,0,-42),4,1,'#fff2de');world('#eaf1ff',.5);E_(-.35);cam((0,-.01,15),(0,0,0),62)
@shot
def photo_b(h):
    pop,on,soft,ink,bg=h;cyc(soft if pop!='#ff5a3c' else '#3a2623');camera((0,0,0),-.3,1.35);key(3.2,rot=(48,0,40));cam((0,-15,3.4),(0,0,1.2),74)
@shot
def photo_c(h):
    pop,on,soft,ink,bg=h;cyc(pop if pop!='#141414' else '#e8b923');k=mat('#1b1b1c',.35)
    def roll(x,y,z,rot,c):
        g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=(x,y,z);g.rotation_euler=rot
        for o in(lathe([(0,0),(.6,0),(.6,1.6),(0,1.6)],mat(c,.35,coat=.4,stamp=('photo','#fbfaf6',.7,(0,.8),'y')),round_=.03),lathe([(0,0),(.64,0),(.64,.12),(0,.12)],k,(0,0,1.56),round_=.03),lathe([(0,0),(.64,0),(.64,.12),(0,.12)],k,(0,0,-.05),round_=.03),lathe([(0,0),(.22,0),(.22,.3),(0,.3)],k,(0,0,1.6),round_=.03)):o.parent=g
    roll(-.9,.3,.05,(0,0,.2),'#d8432a');roll(.85,.35,.05,(0,0,-.3),'#22557a');roll(-.55,-1.1,.62,(0,math.pi/2,.15),'#1f6a48');key(3.4,rot=(48,0,-40));cam((0,-15,4.2),(0,0,.95),74)
@shot
def maker_a(h):
    pop,on,soft,ink,bg=h;cyc(pop);m=mat('#f6efe0',.35,coat=.3);t=.1
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.rotation_euler=(0,0,-.5);P=[tube([(-.85,-.8,0),(-.85,-.8,1.45),(-.85,.75,1.55),(-.85,1.0,3.3)],t,m),tube([(.85,-.8,0),(.85,-.8,1.45),(.85,.75,1.55),(.85,1.0,3.3)],t,m),tube([(-.85,.9,0),(-.85,.72,1.5)],t,m),tube([(.85,.9,0),(.85,.72,1.5)],t,m)]
    P+=[slab(1.95,1.75,.16,.4,mat('#ffc21a' if pop!='#176443' else '#ff9a5a',.35,coat=.4),(0,0,1.5),bev=.06)];b=slab(1.95,.95,.14,.4,mat('#ffc21a' if pop!='#176443' else '#ff9a5a',.35,coat=.4),(0,.93,2.85),(math.radians(82),0,0),.06);P.append(b)
    for o in P:o.parent=g
    key(3.4,'#ffffff');cam((0,-15.5,4.4),(0,0,1.65),66)
@shot
def maker_b(h):
    pop,on,soft,ink,bg=h;cyc('#ffc21a');m=mat(pop,.3,coat=.5);lathe([(0,0),(.95,0),(.95,.16),(0,.16)],m,(0,0,0),round_=.05);tube([(0,0,.1),(0,0,2.2)],.09,m);o=lathe([(1.25,0),(1.2,.35),(.8,.95),(.3,1.12),(0,1.14)],m,(0,0,2.0),(0,.16,0),round_=.05);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.06;ball(.4,mat('#fff3d0',.4,emit=5),(0,0,2.25));key(3,'#ffffff',(48,0,40));cam((0,-15,3.4),(0,0,1.6),74)
@shot
def maker_c(h):
    pop,on,soft,ink,bg=h;cyc(soft);w=mat('#c98f55',.45,bump=.15,bscale=5,vary=.2);lathe([(0,0),(1.15,0),(1.15,.24),(0,.24)],w,(0,0,1.9),round_=.06)
    for a in(.5,2.6,4.7):tube([(.62*math.cos(a),.62*math.sin(a),1.95),(.98*math.cos(a),.98*math.sin(a),0)],.12,mat(pop,.35,coat=.4))
    for i,(c,r) in enumerate(((pop,.2),('#ffc21a',-.15),('#f6efe0',.1))):box((1.15,.8,.17),mat(c,.5),(0,0,2.24+i*.175),(0,0,r),.02)
    key(3.4,'#ffffff');cam((0,-15,4.2),(0,0,1.35),74)
def tin(c,loc,s=1,mark='paint',openc=None):
    x,y,z=loc;st=mat('#cfd3d6',.2,metal=1);lathe([(0,0),(.8,0),(.82,.05),(.8,.1),(.8,1.4),(.83,1.44),(.8,1.5),(.66,1.5),(.66,1.4),(0,1.4)],st,loc,sc=s);v=[];f=[];n=96
    for i in range(n):a=2*math.pi*i/n;v+=[(.808*math.cos(a),.808*math.sin(a),.16),(.808*math.cos(a),.808*math.sin(a),1.34)]
    for i in range(n):q=(i+1)%n;f.append((i*2,q*2,q*2+1,i*2+1))
    obj(mesh(v,f),mat(c,.4,coat=.2,stamp=(mark,'#ffffff',.8,(0,.75),'y')),loc,sc=s)
    if openc:lathe([(0,0),(.67,0),(.67,.02),(0,.02)],mat(openc,.08,coat=1),(x,y,z+1.43*s),sc=s)
    tube([(-.82,0,1.2),(-.75,-.45,.75),(0,-.75,.45),(.75,-.45,.75),(.82,0,1.2)],.022,st,loc) if 0 else None
def roller(c,loc,rot):
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=rot;st=mat('#cfd3d6',.2,metal=1)
    for o in(lathe([(0,-1),(.36,-1),(.36,1),(0,1)],mat(c,.9,bump=1.2,bscale=30,sheen=.4),(0,0,0),(0,math.pi/2,0),round_=.05),tube([(1.0,0,0),(1.28,0,0),(1.3,-.6,0),(.1,-.95,0),(0,-1.3,0)],.04,st),lathe([(0,0),(.13,0),(.17,.5),(.13,1.2),(0,1.2)],mat('#2a2d33',.4),(0,-1.25,0),(math.pi/2,0,0),round_=.05)):o.parent=g
@shot
def paint_a(h):
    pop,on,soft,ink,bg=h;cyc(soft);tin(pop,(-.95,.5,0),1.15,openc=pop);tin('#ffffff' if 0 else mixc(pop,'#ffffff',.45),(1.0,.7,0),.95);tin('#f2b632',(1.0,.7,1.44),.8);roller(pop,(.55,-1.1,.36),(0,0,.5));key(3.4,'#ffffff');cam((0,-15,4.4),(0,0,1.3),66)
def room_(wall,after=True,pop='#1467a3'):
    fl=mat('#c99a63' if after else '#8a7a66',.45 if after else .85,bump=.15 if after else .8,bscale=4,vary=.15 if after else .4);box((14,14,.1),fl,(0,0,-.05),bevel=0)
    for i in range(-9,10):box((.012,14,.01),mat('#8c6840',.8),(i*.7,0,.0),bevel=0)
    wm=mat(wall,.85,bump=.06 if after else .9,bscale=7 if after else 2.2,vary=.03 if after else .28);box((14,.2,6),wm,(0,3,3),bevel=0);box((14,.1,8),mat(mixc(wall,'#ffffff',.75) if after else mixc(wall,'#ffffff',.2),.9),(0,2.93,9),bevel=0);tr=mat('#fdfcf8' if after else '#b9b09c',.5);box((14,.1,.4),tr,(0,2.87,.2),bevel=.02);box((14,.1,.16),tr,(0,2.87,4.9),bevel=.02)
    box((2.3,.12,2.9),tr,(-2.4,2.86,2.6),bevel=.03);pn=mat('#dceffb',.2,emit=1.5 if after else .7)
    for a in(-1,1):
        for b in(0,1):box((.95,.05,1.2),pn,(-2.4+a*.52,2.8,1.95+b*1.32),bevel=0)
    if after:
        c=mat('#f6efe0',.9,sheen=.4);box((2.5,1.0,.45),c,(1.6,1.6,.55),bevel=.16);box((2.5,.35,.95),c,(1.6,2.05,.95),bevel=.16)
        for k in(-1,1):box((.32,1.05,.7),c,(1.6+k*1.25,1.6,.7),bevel=.14)
        box((.6,.2,.55),mat('#f2b632',.9),(1.0,1.6,1.05),(-.25,.2,0),.1);lathe([(0,0),(.4,0),(.46,.6),(0,.6)],mat('#c4663a',.8),(-.45,2.0,0),round_=.04)
        for i in range(9):a=i*.7;tube([(0,0,.5,1),(.2*math.cos(a),.2*math.sin(a),1.3,.8),(.55*math.cos(a),.4*math.sin(a),1.7+.1*(i%3),.4)],.02,mat('#3e7a34',.6),(-.45,2.0,0));shrub((-.45+.55*math.cos(a),2.0+.4*math.sin(a),1.75+.1*(i%3)),.2,i,30)
        box((3.6,2.4,.03),mat(mixc(wall,'#ffffff',.6),1,bump=.6,bscale=60),(.4,.3,.02),bevel=.01);slab(.95,1.25,.05,.01,mat('#fdfcf8',.4),(1.6,2.86,3.0),(math.pi/2,0,0),.01);ball(.28,mat('#f2b632',.6),(1.6,2.78,3.1),(1,.05,1))
    else:
        r=random.Random(3);d=mat('#6f6556',.95)
        for k in range(3):
            x,z=r.uniform(-.8,3.5),4.7;p=[]
            for i in range(9):p.append((x,2.88,z,1-.08*i));x+=r.uniform(-.25,.25);z-=r.uniform(.15,.4)
            tube(p,.018,d)
        for k in range(5):o=ball(r.uniform(.25,.5),mat('#c9bfa8',.95,bump=.8,bscale=5),(r.uniform(-.6,3.6),2.9,r.uniform(.9,3.8)),(1,.03,.8),lump=.5,seed=k)
        box((.7,.7,.7),mat('#b08a5a',.9),(2.4,1.7,.35),(0,0,.4),.02);tube([(0,0,3.6),(0,-.0,3.3)],.02,d,(.4,1.2,1.2))
    area((-2.4,2.6,2.8),(1,-2,0),(2.0,2.6),160 if after else 70,'#fff4e0');sun((48,0,32),2.6 if after else 1.0,2,'#fff0dc');world('#eaf1ff',.85 if after else .6);E_(-.2);cam((.0,-9.5,2.0),(0,2,1.95),40)
@shot
def paint_b(h):
    pop,on,soft,ink,bg=h;room_(mixc(pop,'#ffffff',.18))
@shot
def paint_z(h):room_('#a89c80',False)
@shot
def paint_c(h):
    pop,on,soft,ink,bg=h;cyc('#f2b632');P=[pop,mixc(pop,'#ffffff',.35),mixc(pop,'#ffffff',.62),'#ffffff']
    for i,(x,y) in enumerate(((-.95,.95),(.95,.95),(-.95,-.95),(.95,-.95))):tin('#ffffff' if 0 else P[i],(x,y,0),1.1,openc=P[i])
    key(3.4,'#ffffff',(40,0,-40),2);cam((0,-1.6,14),(0,-.1,.5),66)
# single things for the shop shelves
def item(n):
    def f(h):
        pop,on,soft,ink,bg=h;ITEMS[n](h)
    S['item_'+n]=f
ITEMS={}
def it(f):ITEMS[f.__name__]=f;item(f.__name__);return f
