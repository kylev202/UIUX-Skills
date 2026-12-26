import sys;sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from kit import *
S={}
def shot(f):S[f.__name__]=f;return f
def key(p=3.2,c='#fff6ea',rot=(50,0,-38),soft=3,fill=.55):sun(rot,p,soft,c);area((4,-6,6),(0,0,1),5,240);world('#ffffff',fill);bpy.context.scene['exp']=-.42
CREAM='#f6eee0'
def cakebox(c,rib,loc,rot=0,s=(2.2,2.2,.95),mark='bakery',mc='#ffffff',front=.5):
    x,y,z=loc;a=(0,0,rot);box(s,mat(c,.6,bump=.05,bscale=60),(x,y,z+s[2]/2),a,.03);box((s[0]+.05,s[1]+.05,.3),mat(c,.6),(x,y,z+s[2]-.1),a,.03)
    if rib:
        m=mat(rib,.3,sheen=.4);q=s[2]+.052;box((.16,s[1]+.09,q+.03),m,(x,y,z+q/2+.012),a,.01);box((s[0]+.09,.16,q+.03),m,(x,y,z+q/2+.012),a,.01)
        for k in(-1,1):tube([(0,0,0,.7),(k*.3,-.06,.26),(k*.62,0,.3),(k*.6,.06,.1),(k*.25,.03,.03),(0,0,0,.7)],.055,m,(x,y,z+q+.05),(0,0,rot+.5));tube([(0,0,0),(k*.3,-.3,.1),(k*.5,-.62,.02)],.045,m,(x,y,z+q+.05),(0,0,rot))
        ball(.1,m,(x,y,z+q+.08))
@shot
def bakery_a(h):
    pop,on,soft,ink,bg=h;cyc(pop);cakebox(CREAM,pop,(-.25,.9,0),.28,(2.7,2.5,1.05));bag(mat(CREAM,.8,bump=.25,bscale=30,stamp=('bakery',pop,.8,(0,1.2),'y')),(-.95,.75,1.1),(0,0,.12),w=1.35,d=.8,h=2.5);paper_cup(pop,'bakery','#fffaf0',(1.35,-.75,0),lid='#fffaf0',h=2.0,size=.75)
    key();cam((0,-15,4.8),(.05,0,1.75),62)
@shot
def bakery_b(h):
    pop,on,soft,ink,bg=h;cyc(soft)
    for i,(c,r,s) in enumerate(((pop,.1,2.9),(CREAM,-.16,2.5),(pop,.22,2.05))):cakebox(c,(CREAM if c==pop else pop) if i==2 else None,(0,0,i*1.08),r,(s,s,.98))
    key(3.4);cam((0,-15,5.4),(0,0,1.75),66)
@shot
def bakery_c(h):
    pop,on,soft,ink,bg=h;cyc(CREAM);paper_cup(pop,'bakery','#fffaf0',(-.85,.3,0),lid=CREAM,h=2.4,size=.85);paper_cup('#fffaf0','bakery',pop,(1.1,-.5,0),lid=pop,h=1.75,size=.7);key(3.4,rot=(46,0,42));cam((0,-15,3.8),(0,0,1.3),80)
def espresso_glass(loc,s=1):
    x,y,z=loc;lathe([(0,0),(.5,0),(.52,.06),(.6,1.25),(.57,1.28),(.54,1.25),(.47,.2),(0,.2)],glass(),loc,round_=.03,sc=s);liquid([(0,'#1c0803'),(.7,'#2b0d04'),(.8,'#8a4a18'),(1,'#c98c45')],.72,.466,.508,(x,y,z+.21*s),.06,.12).scale=(s,)*3
def bean_mesh():
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=4,radius=.16);o=bpy.context.object
    for v in o.data.vertices:
        x,y,z=v.co
        if z>0:z*=.72;z-=.055*math.exp(-((y-.016*math.sin(x*26))/.016)**2)*(1-(abs(x)/.2)**2)
        else:z*=.95
        v.co=(x*1.3,y*.92,z)
    o.data.materials.append(mat('#3a1a0c',.33,coat=.35,bump=.15,bscale=60,vary=.35));bpy.ops.object.shade_smooth();me=o.data;bpy.data.objects.remove(o);return me
def beans(n,f,seed=3):
    me=bean_mesh();r=random.Random(seed)
    for i in range(n):
        x,y,z=f(r);o=bpy.data.objects.new('b',me);bpy.context.collection.objects.link(o);o.location=(x,y,z);o.rotation_euler=(r.uniform(-.7,.7)+(math.pi if r.random()<.35 else 0),r.uniform(-.6,.6),r.uniform(0,6.3));k=r.uniform(.9,1.12);o.scale=(k,k,k)
def dark(bg,pop,p=1):
    p*=1.9;area((-3,-9,4),(0,0,1.4),(3,3),260,'#fff0e0')
    area((-6,3,5),(0,0,1.2),(2,6),900*p,'#fff0e0');area((6,2.5,4),(0,0,1.2),(1.6,6),620*p,pop);area((0,-5,8),(0,0,.8),4,170*p);world('#ffffff',.03)
@shot
def espresso_a(h):
    pop,on,soft,ink,bg=h;cyc(bg,rough=.35);bag(mat('#17120f',.42,coat=.15,bump=.2,bscale=30,stamp=('espresso',pop,.95,(0,1.35),'y',0,.35)),(-.55,.5,0),(0,0,.16),w=1.8,d=1.0,h=3.3);espresso_glass((1.05,-.55,0),1.0);beans(60,lambda r:(r.gauss(.2,1.1),-1.2+r.gauss(-.2,.45),.12));dark(bg,pop);cam((0,-15,3.2),(.05,0,1.5),64)
@shot
def espresso_b(h):
    pop,on,soft,ink,bg=h;cyc(bg,rough=.3);espresso_glass((0,0,0),1.7);beans(26,lambda r:(r.uniform(-2.4,2.4),r.uniform(.9,2.6),.12),5);dark(bg,pop,1.1);cam((0,-9,2.7),(0,0,1.0),62,f=1.2,focus=(0,-.8,1))
@shot
def espresso_c(h):
    pop,on,soft,ink,bg=h;cyc(mat('#1a0d07',.6));beans(1500,lambda r:(r.uniform(-3.2,3.2),r.uniform(-3.6,3.6),r.uniform(.05,.55)),8);lathe([(0,0),(1.05,0),(1.05,.85),(1.1,.87),(1.1,1.2),(0,1.2)],mat(pop,.3,metal=1,stamp=('espresso',bg,1.1,(0,0),'z',0,.6)),(0,0,.35),round_=.04);area((-5,2,6),(0,0,0),3,620,'#fff0e0');area((4,-4,5),(0,0,0),3,220);world('#fff0e0',.12);cam((0,-.01,12),(0,0,0),62)
FR={'#ffc72e':0,'#ffb199':1,'#a9e5cb':2}
@shot
def brunch_a(h):
    pop,on,soft,ink,bg=h;cyc(bg);A=[(.05,'#ff8a00'),(.45,'#ffb52e'),(.62,'#fff3df'),(1.0,'#fff8ee')];B=[(.05,'#d8203a'),(.3,'#f0607a'),(.55,'#ffe9ea'),(1.0,'#fff5f2')];C=[(.05,'#fff6ea'),(.42,'#f7f0dc'),(.6,'#79a83c'),(1.0,'#4d8a22')]
    tumbler((-1.62,.35,0),B,2.9,.74,straw=pop);tumbler((1.62,.35,0),C,2.9,.74,straw='#ffffff');tumbler((0,-.35,0),A,3.3,.84,straw='#ff5a2a')
    slice_((.72,-.52,3.05),(math.radians(80),.25,.35),r=.5);key(3.6,'#fff4e2');cam((0,-15,3.7),(0,0,1.85),60)
@shot
def brunch_b(h):
    pop,on,soft,ink,bg=h;cyc(mat(pop if pop!='#3a0f08' else '#e8573c',.7));lathe([(0,0),(1.2,0),(1.9,.16),(2.0,.2),(1.96,.24),(1.25,.1),(0,.1)],mat('#a9d3ee',.15,coat=.7),(0,0,0),round_=.03)
    import mathutils
    e=ball(1.12,mat('#fffdf7',.28,coat=.7,sss=.25,bump=.12,bscale=5),(0,0,.16),(1,1,.13),lump=.0)
    for v in e.data.vertices:
        a=math.atan2(v.co.y,v.co.x);r=math.hypot(v.co.x,v.co.y);k=1+.13*math.sin(3*a+.6)+.07*math.sin(5*a+2);v.co.x*=k;v.co.y*=k
        if r>.7 and v.co.z>0:v.co.z*=1+.3*math.sin(9*a)*.4
    ball(.44,mat('#ffa400',.12,coat=1,sss=.3),(.08,.04,.27),(1,1,.62));R2=random.Random(9)
    for i in range(46):a=R2.uniform(0,6.3);q=R2.uniform(.2,1.0);ball(.018,mat('#2b2018',.6),(math.cos(a)*q,math.sin(a)*q,.31 if q>.5 else .45),(1,1,.6)) if q>.55 else None
    key(3.4,'#fff4e2',(38,0,-40),2);cam((0,-.01,13),(0,0,0),70)
@shot
def brunch_c(h):
    pop,on,soft,ink,bg=h;cyc(soft);tumbler((-.35,.1,0),[(.05,'#ff7a00'),(.5,'#ff9d1a'),(1.0,'#ffb92e')],3.0,.85,.86,straw=pop);
    for p,r in(((1.05,-.5,.0),(0,0,.3)),((1.0,-.45,.16),(.06,.03,1.2)),((.98,-.55,.33),(-.05,.05,2))):slice_(p,r,r=.68)
    ball(.72,mat('#ff8a14',.35,coat=.3,bump=.35,bscale=26),(-1.6,.5,.7),(1,1,.95));key(3.6,'#fff4e2',(46,0,40));cam((0,-15,4.0),(-.1,0,1.55),74)
@shot
def bright_a(h):
    pop,on,soft,ink,bg=h;cyc(pop);Q=[c for c in('#ff5a1f','#ffc400','#1557ff','#16a35a','#ff7fb0') if c.lower()!=pop.lower()]
    if pop=='#f55a14':Q=Q[1:]
    kettlebell(Q[0],'bright','#ffffff',(-1.25,.2,0),.2,.98);kettlebell(Q[1],'bright','#ffffff',(1.2,.1,0),-.2,.86);kettlebell('#ffffff','bright',pop,(-.05,-1.15,0),0,.66);key(3.4,'#ffffff');cam((0,-15,3.8),(0,0,1.35),62)
@shot
def bright_b(h):
    pop,on,soft,ink,bg=h;cyc(soft);lathe([(0,0),(.62,0),(.66,.06),(.66,2.3),(.6,2.5),(.4,2.62),(.4,2.75),(0,2.75)],mat(pop,.32,coat=.4,stamp=('bright','#ffffff',.8,(0,1.25),'y')),(-.6,0,0),round_=.05);lathe([(0,0),(.46,0),(.46,.42),(.4,.5),(0,.5)],mat('#ffffff',.35),(-.6,0,2.68),round_=.05);kettlebell(ink,'bright','#ffffff',(1.0,-.1,0),-.12,.72);key(3.4,'#ffffff',(48,0,40));cam((0,-15,3.4),(.15,0,1.5),74)
@shot
def bright_c(h):
    pop,on,soft,ink,bg=h;cyc('#ffc400');kettlebell(pop,'bright','#ffffff',(0,0,0),.0,1.25);key(3.4,'#ffffff',(48,0,38));cam((0,-15,3.4),(0,0,1.7),74)
@shot
def iron_a(h):
    pop,on,soft,ink,bg=h;conc=h[4]=='#d7d6d2';cyc(mat(bg,.8,bump=.35,bscale=7,vary=.12))
    hub='#1a1a1c';R0=1.75
    # one end of a loaded bar, faces to the camera
    for y,c in((1.35,hub),(.9,pop if pop!='#111111' else '#c9c8c4'),(.45,hub),(0,pop)):plate(c,'iron',(on if on!='#0d0d0e' else '#0d0d0e') if y==0 else pop,(0,y,R0),(math.radians(90),0,0),R0,.42,.6,.95 if y==0 else .0001)
    lathe([(0,0),(.155,0),(.165,.03),(.165,3),(0,3)],mat('#d9dbdd',.16,metal=1),(0,-1.35,R0),(math.radians(-90),0,0),round_=.02)
    if conc:key(3,'#ffffff')
    else:area((-5,-1.5,6),(0,0,1.6),(2,5),900);area((5,-1,3),(0,0,1.6),(1,5),420,pop);area((-3,-9,5),(0,0,1.6),(3,4),620);world('#ffffff',.08)
    cam((6.2,-12,3.2),(.0,.1,1.7),62)
@shot
def iron_b(h):
    pop,on,soft,ink,bg=h;conc=bg=='#d7d6d2';cyc(mat(bg,.8,bump=.35,bscale=7,vary=.12))
    for i in range(5):plate(pop if i in(1,4) else '#1a1a1c','iron',on if i==4 else pop,(.05*math.sin(i*2),.05*math.cos(i*3),i*.42),(0,0,.0),1.7,.42,.6,.8)
    if conc:key(3,'#ffffff')
    else:area((-5,2,6),(0,0,1),(2,5),1000);area((5,2,3),(0,0,1),(1,5),420,pop);area((-2,-8,7),(0,0,1),3,480);world('#ffffff',.08)
    cam((0,-12.5,7.4),(0,0,1.0),74)
@shot
def iron_c(h):
    pop,on,soft,ink,bg=h;conc=bg=='#d7d6d2';cyc(mat(bg,.8,bump=.35,bscale=7,vary=.12));kettlebell('#202124','iron',pop if pop!='#111111' else '#f4f2ec',(0,0,0),.15,1.1,.6,.0)
    if conc:key(3,'#ffffff')
    else:area((-5,1,6),(0,0,1.4),(2,5),1100);area((5,2,3),(0,0,1.4),(1,5),500,pop);area((-3,-9,5),(0,0,1.2),3,480);world('#ffffff',.08)
    cam((0,-14,2.6),(0,0,1.45),76)
def mat_roll(c,loc,rot=0,r=.56,L=3.1,edge=None):
    x,y,z=loc;n=420;tn=6.2;v=[];f=[]
    for i in range(n+1):
        t=i/n;a=t*tn*2*math.pi;q=.1+(r-.1)*t
        for d in(0,.066):
            for k in(-1,1):v.append((k*L/2,math.cos(a)*(q+d),math.sin(a)*(q+d)))
    for i in range(n):
        a=i*4;b=a+4;f+=[(a,b,b+1,a+1),(a+2,a+3,b+3,b+2),(a,a+2,b+2,b),(a+1,b+1,b+3,a+3)]
    return obj(mesh(v,f),mat(c,.85,bump=.3,bscale=90),(x,y,z+r+.06),(0,0,rot))
def gobo():
    """window bars between the sun and the set, for that late-afternoon shadow"""
    m=mat('#000000',1);import mathutils;d=mathutils.Euler([math.radians(a) for a in(56,0,-46)]).to_matrix()@Vector((0,0,1));c=d*14+Vector((0,1,1.5));E=mathutils.Euler([math.radians(a) for a in(56,0,-46)])
    for i in range(-3,4):
        o=box((.3,14,.05),m,c+E.to_matrix()@Vector((i*2.2,0,0)),tuple(E),0)
    for i in(-1,0,1):box((16,.3,.05),m,c+E.to_matrix()@Vector((0,i*3.2,0)),tuple(E),0)
@shot
def studio_a(h):
    pop,on,soft,ink,bg=h;cyc(mixc(soft,pop,.16),2.6,.9,q=.02);box((3.6,.9,.42),mat(mixc(soft,'#ffffff',.5),.9,bump=.1),(0,.6,.21),bevel=.03);mat_roll(pop,(.2,.6,.42),.62,.52,2.5);mat_roll(mixc(pop,'#ffffff',.55),(.55,-.95,0),.5,.44,2.2);box((1.0,.62,.42),mat('#c08a56',.9,bump=.5,bscale=60,vary=.3),(-1.55,-1.0,.21),(0,0,.35),.05)
    for i,(r,z) in enumerate(((.42,.62),(.3,.88),(.2,1.07))):ball(r,mat(mixc('#8d8a84','#efeae2',i*.35),.8,bump=.1),(-1.52,-1.0,z-.03),(1,.85,.38),(0,.05,i),lump=.08,seed=i)
    gobo();sun((56,0,-46),4.2,1.2,'#ffe6c4');world('#eaf2ff',.5);bpy.context.scene['exp']=-.35;cam((0,-15,4.4),(0,0,1.1),66)
@shot
def studio_b(h):
    pop,on,soft,ink,bg=h;cyc(soft,2.6,.9,q=.02);z=0
    for i,(r,k) in enumerate(((1.25,.36),(.95,.36),(.66,.4),(.4,.45))):
        z+=r*k;ball(r,mat(mixc(['#6f6d69','#b9b2a8','#8f8a83','#efeae2'][i],pop,.08),.75,bump=.15,bscale=14,vary=.1),(.08*(-1)**i,0,z),(1,.88,k),(0,.03*(-1)**i,i*1.3),lump=.07,seed=i);z+=r*k-.03
    gobo();sun((56,0,-46),4.2,1.2,'#ffe6c4');world('#eaf2ff',.55);bpy.context.scene['exp']=-.35;cam((0,-14,3.2),(0,0,1.45),72)
@shot
def studio_c(h):
    pop,on,soft,ink,bg=h;cyc(mat('#d9b98f',.5,bump=.12,bscale=4,vary=.1))
    for i in range(-6,7):box((.012,30,.01),mat('#a98a62',.9),(i*1.1,0,.0),bevel=0)
    box((2.4,5.4,.07),mat(pop,.85,bump=.3,bscale=90,stamp=('studio',mixc(pop,'#ffffff',.6),.7,(0,-1.9),'z')),(-.25,.1,.04),(0,0,.06),.03);mat_roll(mixc(pop,'#ffffff',.55),(1.75,.3,0),math.pi/2-.05,.4,2.6);box((1.0,.62,.42),mat('#c08a56',.9,bump=.5,bscale=60,vary=.3),(-.6,1.6,.29),(0,0,.4),.05)
    gobo();sun((56,0,-46),4.0,1.2,'#ffe6c4');world('#eaf2ff',.5);bpy.context.scene['exp']=-.35;cam((.1,-.01,15),(.1,0,0),64)
def door(pop,mc,wall,x=0):
    w=mat(pop,.28,coat=.6);box((2.0,.16,4.3),w,(x,0,2.15),bevel=.02);t=mat('#ffffff',.5);
    for k in(-1,1):box((.24,.34,4.7),t,(x+k*1.14,-.02,2.3),bevel=.02)
    box((2.9,.5,.3),t,(x,-.1,4.68),bevel=.04);box((3.1,.62,.1),t,(x,-.14,4.86),bevel=.03)
    for px in(-.46,.46):
        for pz,ph in((.95,1.15),(2.2,.95)):
            box((.72,.05,ph),w,(x+px,-.085,pz),bevel=.03);box((.54,.07,ph-.18),w,(x+px,-.1,pz),bevel=.04)
    for px in(-.46,.46):box((.72,.04,.95),mat('#0e1a26',.05,coat=1),(x+px,-.085,3.45),bevel=.02);box((.05,.07,.95),w,(x+px,-.1,3.45),bevel=.01);box((.72,.07,.05),w,(x+px,-.1,3.45),bevel=.01)
    b=mat('#d9a441',.22,metal=1);ball(.095,b,(x+.8,-.26,1.95));lathe([(0,0),(.07,0),(.07,.05),(.04,.06),(.04,.12),(0,.12)],b,(x+.8,-.08,1.95),(math.pi/2,0,0));box((.62,.05,.13),b,(x,-.13,1.62),bevel=.02)
    for i in range(48):box((30,.09,.3),mat(wall,.7),(0,.16,i*.27+.12),(math.radians(7),0,0),.01) if i<30 else None
    box((30,.4,.7),mat('#a9a49a',.85,bump=.3,bscale=14),(0,.12,-.28),bevel=.01)
    box((3.4,1.5,.24),mat('#c9c4bb',.85,bump=.3,bscale=20),(x,-.75,-.12),bevel=.03);box((4.2,2.4,.24),mat('#c9c4bb',.85,bump=.3,bscale=20),(x,-1.2,-.36),bevel=.03);box((40,20,.2),mat('#b8b3a9',.9,bump=.4,bscale=8,vary=.1),(0,-9.5,-.58),bevel=0)
def shrub(loc,s=1,seed=0,n=1500,shape=(1,1,1),c='#3e7a34'):
    r=random.Random(seed);v=[(0,-.5,0),(.22,0,.05),(0,.5,0),(-.22,0,.05)];me=mesh(v,[(0,1,2,3)]);me.materials.append(mat(c,.5,sss=.1,vary=.4,bscale=3))
    for i in range(n):
        a=r.uniform(0,6.283);b=math.acos(r.uniform(-1,1));q=s*(r.uniform(.72,1))
        o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);o.location=(loc[0]+q*shape[0]*math.sin(b)*math.cos(a),loc[1]+q*shape[1]*math.sin(b)*math.sin(a),loc[2]+q*shape[2]*math.cos(b));o.rotation_euler=[r.uniform(0,6.3) for _ in(0,1,2)];o.scale=(.26,)*3
    ball(s*.78,mat('#1e3d1a',.9),loc,shape)
@shot
def agent_a(h):
    pop,on,soft,ink,bg=h;door(pop,on,'#f3f1ec')
    for k in(-1,1):
        lathe([(0,0),(.34,0),(.46,.85),(.5,.87),(.5,.95),(.42,.95),(.4,.8),(0,.8)],mat('#2b2d30',.6),(k*1.85,-.85,0),round_=.02);shrub((k*1.85,-.85,1.65),.68,k+3,1700)
    sun((52,0,-34),4.2,1,'#ffe9c8');world('#cfe3ff',.75);bpy.context.scene['exp']=-.4;cam((.5,-16,2.4),(0,0,2.1),60)
@shot
def agent_b(h):
    pop,on,soft,ink,bg=h;cyc(soft);b=mat('#e0ad4a',.2,metal=1)
    tag=[(-.85,-.8),(.85,-.8),(.85,.35),(0,1.15),(-.85,.35)];v=[(x,y,z) for z in(0,.16) for x,y in tag];o=obj(mesh(v,[(4,3,2,1,0),(5,6,7,8,9)]+[(i,(i+1)%5,5+(i+1)%5,5+i) for i in range(5)]),mat(pop,.35,coat=.4,stamp=('agent','#ffffff',.9,(0,-.12),'z')),(-.55,-.35,0),(0,0,.25),bevel=.06)
    tube([(math.cos(a)*.55,math.sin(a)*.55,.1+.05*math.sin(a)) for a in[i*math.pi/4 for i in range(8)]],.04,mat('#c9ccd0',.15,metal=1),(-.72,1.05,.1),closed=True)
    for r0,L in((-.75,2.0),(-1.25,1.75)):
        ox,oy=-.6+.55,1.2;g=bpy.data.objects.new('k',None);bpy.context.collection.objects.link(g);g.location=(ox,oy,.12 if L==2 else .22);g.rotation_euler=(0,0,r0)
        ps=[lathe([(.2,0),(.46,0),(.46,.1),(.2,.1),(.2,0)],b,(0,-.42,0),round_=.02),box((.17,L,.09),b,(0,-.8-L/2,.05),bevel=.02)]+[box((.2,.12,.09),b,(.15,-.8-L+.14+i*.24,.05),bevel=.02) for i in range(3)]
        for p in ps:p.parent=g
    key(3.4,'#fff4e2',(44,0,-40),2);cam((0,-3.2,12.5),(0,-.1,0),66)

def cut(o,shapes):
    import bmesh
    flat(o);o.modifiers.clear()
    for me,loc in shapes:
        q=bmesh.new();q.from_mesh(me);bmesh.ops.recalc_face_normals(q,faces=q.faces);q.to_mesh(me);q.free()
        c=bpy.data.objects.new('cut',me);bpy.context.collection.objects.link(c);c.location=loc;c.hide_render=True;c.hide_viewport=False;c.display_type='WIRE';b=o.modifiers.new('x','BOOLEAN');b.operation='DIFFERENCE';b.solver='EXACT';b.object=c
def arch_me(w,h,d=3):
    r=w/2;p=[(-r,-.2),(r,-.2)]+[(r*math.cos(a*math.pi/40),h-r+r*math.sin(a*math.pi/40)) for a in range(41)];n=len(p)
    return mesh([(x,-d/2,z) for x,z in p]+[(x,d/2,z) for x,z in p],[tuple(range(n))[::-1]]+[tuple(range(n,2*n))]+[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)])
def flat(o):
    o.data.polygons.foreach_set('use_smooth',[False]*len(o.data.polygons));return o
PL=lambda c='#e6d8c3':mat(c,.92,bump=.22,bscale=5,vary=.07)
def tree(x,y,h=3.4,s=1.3,seed=1,c='#7d8c63',n=1900):
    t=mat('#6b5a48',.95,bump=.8,bscale=12);tube([(0,0,0,1.5),(.12,.05,h*.3,1.1),(-.1,0,h*.6,.9),(.1,.1,h,.5)],.09,t,(x,y,0));tube([(-.05,0,h*.5,.7),(.4,.1,h*.8,.5),(.7,0,h*1.05,.3)],.08,t,(x,y,0))
    r=random.Random(seed);v=[(0,-.5,0),(.13,0,.03),(0,.5,0),(-.13,0,.03)];me=mesh(v,[(0,1,2,3)]);me.materials.append(mat(c,.6,vary=.35,bscale=3))
    for cx,cy,cz,q in((-.2,0,h*1.05,s*.7),(.6,.1,h*1.15,s*.62),(.2,-.1,h*1.35,s*.6)):
        for i in range(n//3):
            a=r.uniform(0,6.283);b=math.acos(r.uniform(-1,1));d=q*r.random()**.4;o=bpy.data.objects.new('l',me);bpy.context.collection.objects.link(o);o.location=(x+cx+d*math.sin(b)*math.cos(a),y+cy+d*math.sin(b)*math.sin(a),cz+d*.75*math.cos(b));o.rotation_euler=[r.uniform(0,6.3) for _ in(0,1,2)];o.scale=(.2,)*3
def sky(top,low,p):
    w=bpy.context.scene.world.node_tree;n=w.nodes;t=n.new('ShaderNodeTexCoord');sp=n.new('ShaderNodeSeparateXYZ');r=n.new('ShaderNodeValToRGB');w.links.new(t.outputs['Generated'],sp.inputs[0]);w.links.new(sp.outputs[2],r.inputs[0]);e=r.color_ramp.elements;e[0].position=0;e[0].color=lin(low);e[1].position=.42;e[1].color=lin(top);w.links.new(r.outputs[0],n['Background'].inputs[0]);n['Background'].inputs[1].default_value=p
@shot
def journal_a(h):
    """the arched house at dusk, lights on, over its pool"""
    p=PL();W=box((13,.5,4.1),p,(0,0,2.05),bevel=0);cut(W,[(arch_me(1.9,3.1),(x,0,0)) for x in(-4.6,-2.2,.2,2.6)]);box((4.6,3.8,6.6),PL('#eadcc8'),(6.4,1.75,3.3),bevel=.02);box((3,.04,6),mat('#ffb45f',.6,emit=1.6),(6.4,-.17,3.2),bevel=0);U=box((4.4,.3,6.4),p,(6.4,-.35,3.2),bevel=.0);cut(U,[(arch_me(1.2,2.3),(6.4,-.35,3.7)),(arch_me(1.3,2.7),(6.4,-.35,0))]);box((13.4,5,.22),p,(0,2.2,4.2),bevel=.03)
    warm=PL('#e8c79a');box((13,.2,4),warm,(0,4.2,2),bevel=0);box((13,5,.1),mat('#b98f63',.6,bump=.1),(0,2,.02),bevel=0)
    for x in(-4.6,-2.2,.2,2.6):area((x,2.4,3.7),(x,3.2,0),1.1,75,'#ffb46a')
    area((6.4,.6,5.8),(6.4,-2,4),.8,30,'#ffb46a');area((6.4,.6,2.6),(6.4,-2,0),.8,30,'#ffb46a');box((3.6,.9,.42),mat('#efe6d8',.9),(-2.6,3.2,.35),bevel=.12);box((3.6,.3,.8),mat('#efe6d8',.9),(-2.6,3.6,.6),bevel=.12);lathe([(.0,0),(.35,0),(.5,.5),(.42,.95),(.22,1.1),(.24,1.2),(0,1.2)],mat('#a86a45',.8),(1.5,.9,.05),round_=.05);tube([(0,0,0),(0,0,.7)],.012,mat('#222222',.5),(.2,2.2,3.35));ball(.24,mat('#ffd9a0',.5,emit=6),(.2,2.2,3.2))
    st=mat('#cdbfa9',.85,bump=.25,bscale=6,vary=.08);box((40,2.2,.2),st,(0,-1.3,-.1),bevel=.02);box((8,8,.2),st,(-12,-6,-.1),bevel=.02);box((14,8,.2),st,(13.2,-6,-.1),bevel=.02);box((40,30,.1),mat('#1d4a55',.02,bump=.035,bscale=2.2,coat=1),(0,-14,-.32),bevel=0);box((80,40,.2),mat('#75795a',.95,bump=.6,bscale=9),(0,24,-.2),bevel=0)
    tree(-7.6,.6,3.8,1.9,2);tree(9.6,-1.4,2.6,1.4,5)
    for k in range(7):ball(3.2,mat('#4f5b49',1),(-22+k*7.5,24+3*(k%2),.6),(1.5,1,.9+.35*(k%3)),lump=.25,seed=k)
    sky('#6f86ad','#f0b995',.75);sun((74,0,-62),.9,6,'#ffb98a');bpy.context.scene['exp']=.15;cam((-2.6,-16.5,1.9),(.6,0,2.35),40)
@shot
def journal_b(h):
    """inside: plaster, one long sofa, low sun through the arches"""
    p=PL('#ead9c0');L=box((.4,12,4.4),p,(-4,0,2.2),bevel=0)
    a=arch_me(2.1,3.3);[setattr(v,'co',Vector((v.co.y,v.co.x,v.co.z))) for v in a.vertices];cut(L,[(a,(-4,y,.0)) for y in(-1.9,1.1)]);B=box((9,.4,4.4),p,(0,4,2.2),bevel=0);cut(B,[(arch_me(1.7,3.0),(2.1,4,0))]);box((9,.3,4.4),PL('#d9b88e'),(0,7,2.2),bevel=0);box((.3,3,4.4),p,(4.4,5.6,2.2),bevel=0);box((.3,12,4.4),p,(4.6,0,2.2),bevel=0);box((10,14,.2),p,(0,1,4.5),bevel=0);box((11,20,.1),mat('#c9a27a',.45,bump=.1,bscale=3,vary=.1),(0,0,-.05),bevel=0)
    c=mat('#f4ecdf',.95,sheen=.5,bump=.25,bscale=30);box((3.6,1.2,.42),c,(-1.0,2.9,.36),bevel=.14);box((3.6,.38,.75),c,(-1.0,3.42,.72),bevel=.16)
    for x in(-2.0,-.1):box((1.7,.95,.24),c,(x+.05,2.78,.66),bevel=.11)
    for x,r,k in((-2.35,.2,'#a9582f'),(.35,-.25,'#6d7658')):box((.62,.2,.55),mat(k,.95,sheen=.5,bump=.3,bscale=30),(x,3.05,1.02),(-.25,r,0),.1)
    lathe([(0,0),(.7,0),(.74,.05),(.74,.32),(.7,.37),(0,.37)],mat('#8a5a3a',.45,bump=.2,bscale=9,vary=.25),(-.9,.75,0),round_=.03);lathe([(.0,0),(.13,0),(.2,.18),(.1,.36),(.12,.4),(0,.4)],mat('#f0e8da',.6),(-1.05,.8,.37),round_=.03);box((.5,.36,.05),mat('#40423a',.6),(-.55,.6,.4),(0,0,.3),.01)
    box((5.0,3.4,.03),mat('#efe3cf',1,bump=.6,bscale=60),(-.8,1.3,.01),bevel=.01);lathe([(.0,0),(.42,0),(.55,.5),(.46,1.0),(.24,1.15),(.27,1.25),(0,1.25)],mat('#a65f3c',.85,bump=.2),(3.45,3.1,0),round_=.05)
    for i in range(9):a=i*.7;tube([(0,0,0,1),(.15*math.cos(a),.12*math.sin(a),.7,.8),(.5*math.cos(a),.3*math.sin(a),1.25+.12*(i%3),.4)],.014,mat('#8b8a5c',.8),(3.45,3.1,1.2));shrub((3.45+.5*math.cos(a),3.1+.3*math.sin(a),2.45+.12*(i%3)),.14,i,26,c='#8d9568')
    sun((63,0,-106),5.5,.8,'#ffdca8');world('#dfe9f5',1.0);area((2.1,5.8,4),(2.1,6.5,0),1.2,45,'#ffd9a8');area((1,-5,3.4),(0,2,1),4,140,'#fff4e4');bpy.context.scene['exp']=.1;cam((.9,-6.6,1.75),(-.25,3,1.65),33)
@shot
def journal_c(h):
    """the front step"""
    W=box((30,.6,9),PL('#ecdcc4'),(0,0,3.5),bevel=0);cut(W,[(arch_me(1.7,3.4,2),(0,0,0))]);box((3,.2,5),PL('#d6bd9a'),(0,2.4,2.5),bevel=0);box((1.72,.12,3.5),mat('#7a4f30',.5,bump=.3,bscale=4,vary=.2),(0,.22,1.7),bevel=.01)
    for i in range(6):box((.012,.02,3.5),mat('#4b2e1a',.8),(-.7+i*.28,.15,1.7),bevel=0)
    ball(.05,mat('#c9a15a',.25,metal=1),(.6,.1,1.45));box((1.9,.7,.14),PL('#dccab0'),(0,.1,-.07),bevel=.01);st=mat('#d3c3aa',.85,bump=.3,bscale=7,vary=.1)
    for i in range(4):box((3.0+i*.5,.5+i*.42*2,.17),st,(0,-.3-.0*i,-.085-i*.17),bevel=.02)
    box((20,14,.2),st,(0,-6,-.78),bevel=0);box((40,.7,1),PL('#dccab0'),(0,-.02,-.52),bevel=0);lathe([(0,0),(.4,0),(.56,.55),(.5,.95),(.42,1.02),(.36,.95),(0,.9)],mat('#b4683f',.85,bump=.25),(-1.95,-1.0,-.68),round_=.04);tree(-1.95,-1.0,2.0,.95,3,n=1700);bpy.context.scene['exp']=-.15;sun((52,0,-48),4.6,.7,'#ffe0b4');world('#cfe0f7',.8);cam((1.0,-12,1.7),(-.25,0,1.75),66)
