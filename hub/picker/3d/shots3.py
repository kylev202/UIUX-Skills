from shots2 import *
SC=D+'/scr/'
def hi(h,n,k):  # which colour set is this
    for i in(0,1,2):
        if [*h]==[*HU[n][i]]:return i
import json;HU=json.load(open(D+'/hues.json'))
def card3(img,w,h,loc,rot,c='#0f1410',r=.14,t=.05):
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=rot
    for o in(slab(w,h,t,r,mat(c,.4),(0,0,0),bev=.01),pic_plane(SC+img+'.png',w-.01,h-.01,(0,0,t+.004),rough=.3,r=r)):o.parent=g
def coin(c,mark,mc,loc,rot=(0,0,0),r=.55):lathe([(0,0),(r,0),(r,.14),(r*.86,.14),(r*.84,.11),(0,.11)],mat(c,.3,coat=.8,stamp=(mark,mc,r*.95,(0,0),'z')),loc,rot,round_=.03)
UP=math.pi/2
@shot
def money_a(h):
    pop,on,soft,ink,bg=h;i=hi(h,'money',0);cyc(bg);phone(SC+f'money-{i}.png',(0,.3,2.0),(UP-.12,0,.0),s=1.18,emit=1.45)
    dk='#0f1410'
    for x,y,z,a,b in((-1.75,-.4,.55,1.2,.5),(1.75,-.3,1.5,1.35,-.5),(1.5,-.9,.5,1.1,-.3)):coin(soft,'money',dk,(x,y,z),(a,0,b),.5)
    key(3.0,'#ffffff');cam((0,-15,3.0),(0,0,1.95),58)
@shot
def money_b(h):
    pop,on,soft,ink,bg=h;i=hi(h,'money',0);cyc(soft)
    for k in range(3):card3(f'card-{i}',3.0,1.89,(-.1+.25*k,.9-.5*k,.75+.75*k),(UP-.35,.0,-.2+.08*k))
    key(3.0,'#ffffff');cam((0,-15,3.4),(0,0,1.8),66)
@shot
def money_c(h):
    pop,on,soft,ink,bg=h;cyc(bg);r=random.Random(4);z=0
    for k in range(9):coin(soft if k%2 else '#ffffff','money','#0f1410',(r.uniform(-.09,.09),r.uniform(-.06,.06),z),(0,0,r.uniform(-1,1)),1.0);z+=.145
    coin(soft,'money','#0f1410',(1.35,-.6,.85),(1.3,0,-.4),.85);key(3.0,'#ffffff',(48,0,40));cam((0,-14,6.0),(0,0,.8),76)
def cloud(loc,s=1,c='#ffffff',seed=1):
    x,y,z=loc;m=mat(c,.9,sss=.25,sheen=.3)
    for dx,dz,r in((-1.05,0,.5),(-.45,.22,.68),(.3,.34,.78),(1.0,.05,.55),(0,-.1,.55),(.6,-.1,.5)):ball(r*s,m,(x+dx*s,y,z+dz*s))
NIGHT={0:('#1c2a63','#e8ecff'),1:('#3e2060','#f4e6ff'),2:('#b9a8ea','#ffffff')}
def moonset(i,p=2.4):sun((52,0,-40),p,2,'#e8ebff' if i<2 else '#fff2e4');area((4,-6,6),(0,0,1),5,240,'#ffe2b0');world('#aab8ff' if i<2 else '#ffffff',.5);E_(-.3)
def crescent(loc,r=1,rot=0):
    n=40;a=math.radians(128);o=[(r*math.cos(t),r*math.sin(t)) for t in[a*(2*k/n-1) for k in range(n+1)]];c2=(-.0,0);p0=o[-1];q=.62*r;cx=.42*r;R=math.hypot(p0[0]-cx,p0[1]);b=math.atan2(p0[1],p0[0]-cx);inn=[(cx+R*math.cos(t),R*math.sin(t)) for t in[b+(2*math.pi-2*b)*k/n*1.0 for k in range(n+1)]]
    # outer goes round the back, inner returns: keep the thick side on the left
    out=[(r*math.cos(t),r*math.sin(t)) for t in[a+(2*math.pi-2*a)*0+ (2*math.pi-2*a)*k/n for k in range(n+1)]]
    out=[(r*math.cos(t),r*math.sin(t)) for t in[math.radians(52)+math.radians(256)*k/n for k in range(n+1)]];p0=out[0];cx=.5*r;R=math.hypot(p0[0]-cx,p0[1]);b=math.atan2(p0[1],p0[0]-cx);inn=[(cx+R*math.cos(t),R*math.sin(t)) for t in[b+(2*math.pi-2*b)*(1-k/n) for k in range(1,n)]]
    P=out+inn;N=len(P);d=.34*r
    o=obj(mesh([(x,-d/2,z) for x,z in P]+[(x,d/2,z) for x,z in P],[tuple(range(N))[::-1],tuple(range(N,2*N))]+[(k,(k+1)%N,N+(k+1)%N,N+k) for k in range(N)]),mat('#ffd88a',.45,coat=.5,emit=.12),loc,(0,rot,0),bevel=.09*r);return o
@shot
def sleep_a(h):
    i=hi(h,'sleep',0);cyc(NIGHT[i][0]);phone(SC+f'sleep-{i}.png',(0,.5,2.2),(UP-.1,0,0),s=1.14,emit=1.35);crescent((1.75,-.1,3.3),.62,-.35);cloud((-1.25,-1.0,.55),.85,NIGHT[i][1]);cloud((1.45,-.8,.5),.75,NIGHT[i][1]);cloud((-1.9,.9,2.9),.42,NIGHT[i][1])
    moonset(i);cam((0,-15,2.6),(0,0,1.95),58)
@shot
def sleep_b(h):
    i=hi(h,'sleep',0);cyc(NIGHT[i][0]);o=ball(1,mat(NIGHT[i][1],.95,sheen=.6,bump=.25,bscale=3),(0,0,.62),(1.9,1.25,.62))
    for v in o.data.vertices:
        x,y,z=v.co;q=max(abs(x),abs(y));L=math.hypot(x,y)
        if L>0:k=(L/q)**.72;v.co.x*=k;v.co.y*=k
    crescent((0,-.1,1.95),.85,-.35);moonset(i,2.8);cam((0,-14,4.6),(0,0,1.15),70)
@shot
def sleep_c(h):
    i=hi(h,'sleep',0);pop='#ffd88a';cyc('#ffd88a' if i<2 else '#8c74d8');c='#1c2a63' if i==0 else '#3e2060';m=mat(c,.3,coat=.7);z=1.45
    lathe([(0,0),(1.15,0),(1.25,.1),(1.25,.65),(1.15,.75),(0,.75)],m,(0,.4,z),(UP,0,0),round_=.06);lathe([(0,0),(1.08,0),(1.08,.03),(0,.03)],mat('#fffaf0',.4),(0,-.34,z),(UP,0,0))
    for k in range(12):a=k*math.pi/6;box((.05,.03,.2 if k%3==0 else .1),mat(c,.4),(.9*math.sin(a),-.38,z+.9*math.cos(a)),(0,a,0),.005)
    for a,l,w in((-.95,.5,.09),(1.57,.74,.06)):box((w,.04,l),mat(c,.4),(math.sin(a)*l/2,-.4,z+math.cos(a)*l/2),(0,a,0),.02)
    ball(.08,mat('#ff7a5c',.3),(0,-.42,z))
    for k in(-1,1):o=ball(.48,m,(k*.85,0,z+1.18),(1,1,.62),(0,k*.62,0));tube([(k*.6,0,z-.9),(k*.95,0,.05)],.1,m)
    box((.1,.1,.35),m,(0,0,z+1.35));key(3.0,'#ffffff');cam((0,-15,3.2),(0,0,1.55),76)
def leaf(m,loc,rot,s=1,w=.42):
    n=10;v=[];f=[]
    for i in range(n+1):
        t=i/n;q=w*math.sin(math.pi*t**.8);z=-.35*t*t
        v+=[(-q,t*1.5,z+.12*q),(0,t*1.5,z),(q,t*1.5,z+.12*q)]
    for i in range(n):f+=[(i*3,i*3+1,i*3+4,i*3+3),(i*3+1,i*3+2,i*3+5,i*3+4)]
    o=obj(mesh(v,f),m,loc,rot,s,sub=1);so=o.modifiers.new('t','SOLIDIFY');so.thickness=.03;return o
def potplant(c,mark,mc,loc=(0,0,0),s=1,n=9,face=True,sad=0):
    x,y,z=loc;pm=mat(c,.4,coat=.4)
    lathe([(0,0),(.68,0),(.86,1.1),(.98,1.1),(.98,1.42),(.88,1.42),(.86,1.25),(0,1.25)],pm,loc,round_=.05,sc=s);lathe([(0,0),(.85,0),(0,.1)],mat('#4a3020',.95,bump=1,bscale=14),(x,y,z+1.26*s),sc=s)
    if face:
        for k in(-1,1):ball(.075*s,mat(mc,.2,coat=1),(x+k*.26*s,y-.79*s,z+.66*s),(1,.4,1))
        tube([(-.13,-.8,.5),(-.06,-.815,.45),(.06,-.815,.45),(.13,-.8,.5)],.024,mat(mc,.3),loc,(0,0,0)).scale=(s,)*3
    lm=[mat(q,.35,coat=.4,vary=.12,bscale=3) for q in('#4b9a3f','#6ab84c','#3a8038')]
    for i in range(n):a=i*2.4;t=.25+.55*(i/n);hh=1.35+i*.13;tube([(0,0,1.3*s),(.1*math.cos(a)*s,.1*math.sin(a)*s,hh*s),(.28*math.cos(a)*s,.28*math.sin(a)*s,(hh+.35)*s)],.035*s,mat('#4a8a3c',.5),loc);leaf(lm[i%3],(x+.28*math.cos(a)*s,y+.28*math.sin(a)*s,z+(hh+.35)*s),(t,0,a-UP),s*(1-.03*i))
@shot
def plant_a(h):
    pop,on,soft,ink,bg=h;i=hi(h,'plant',0);cyc(soft);phone(SC+f'plant-{i}.png',(-.85,.5,1.95),(UP-.1,0,.12),c='#ffffff',s=1.12,emit=1.45);potplant(pop,'plant','#ffffff',(1.25,-.45,0),.92);key(3.0,'#ffffff');cam((0,-15,3.2),(.05,0,1.85),58)
@shot
def plant_b(h):
    pop,on,soft,ink,bg=h;cyc(pop);m=mat('#ffd34d',.3,coat=.7);lathe([(0,0),(.95,0),(1.0,.08),(.88,1.5),(.72,1.62),(.68,1.5),(0,1.5)],m,(-.2,0,0),round_=.05);tube([(.65,0,.45,1.3),(1.35,0,.95,1),(1.95,0,1.95,.8)],.14,m);lathe([(0,0),(.16,0),(.42,.3),(.42,.36),(0,.4)],m,(1.9,0,1.88),(0,.62,0),round_=.03);tube([(-.95,0,.35),(-1.75,0,.75),(-1.65,0,1.75),(-.55,0,2.2),(.15,0,1.6)],.1,m)
    for x,z in((2.45,1.7),(2.6,1.2),(2.25,1.35)):pass
    key(3.2,'#ffffff');cam((0,-15,3.6),(.25,0,1.15),70)
@shot
def plant_c(h):
    pop,on,soft,ink,bg=h;cyc('#ffd34d')
    for k,(x,c,n) in enumerate(((-1.45,'#ffffff',3),(0,pop,6),(1.5,'#ff8f6b',4))):potplant(c,'plant','#26221f' if c=='#ffffff' else '#ffffff',(x,.15*(-1)**k,0),.66,n)
    key(3.1,'#ffffff');cam((0,-15,3.6),(0,0,1.15),70)
# cabin
TIME={0:dict(sky='#6f7fae',lo='#f0b9a0',sun='#ffb48a',p=1.3,rot=(80,0,60),snow='#8fa0c4',tree='#26364a',w=.85,win=9,e=.25),1:dict(sky='#0c1a30',lo='#1c3350',sun='#9fbcff',p=.55,rot=(52,0,-50),snow='#4a6486',tree='#122430',w=.5,win=16,e=.55),2:dict(sky='#a9c6dc',lo='#fbeccb',sun='#ffe6b8',p=3.0,rot=(66,0,-62),snow='#d9e2df',tree='#33503a',w=.8,win=3,e=-.1)}
def skyw(t):
    n=bpy.context.scene.world.node_tree.nodes;l=bpy.context.scene.world.node_tree.links;b=n['Background'];tc=n.new('ShaderNodeTexCoord');s=n.new('ShaderNodeSeparateXYZ');l.new(tc.outputs['Generated'],s.inputs[0]);r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.0;r.color_ramp.elements[0].color=lin(t['lo']);r.color_ramp.elements[1].position=.34;r.color_ramp.elements[1].color=lin(t['sky']);l.new(s.outputs[2],r.inputs[0]);l.new(r.outputs[0],b.inputs[0]);b.inputs[1].default_value=t['w']
def ground(f,c,x0,x1,y0,y1,n=70):
    v=[];q=[]
    for j in range(n+1):
        for i in range(n+1):x=x0+(x1-x0)*i/n;y=y0+(y1-y0)*j/n;v.append((x,y,f(x,y)))
    for j in range(n):
        for i in range(n):a=j*(n+1)+i;q.append((a,a+1,a+n+2,a+n+1))
    return obj(mesh(v,q),mat(c,.85,bump=.25,bscale=3),smooth=True)
def pines(c,snow,seed=0):
    out=[]
    for k in range(3):
        r=random.Random(seed+k);v=[];f=[];N=11
        for t in range(9):
            z0=.5+t*.42;R=(1.15-t*.115)*(1+.1*r.random());b=len(v)
            for i in range(N*2):a=math.pi*i/N;q=R*(1 if i%2 else .72)*r.uniform(.9,1.08);v.append((q*math.cos(a),q*math.sin(a),z0-.16*(i%2)))
            v.append((0,0,z0+.85))
            for i in range(N*2):f.append((b+i,b+(i+1)%(2*N),b+2*N))
        me=mesh(v,f);m=mat(c,.9,vary=.25,bscale=2);nn=m.node_tree.nodes;l=m.node_tree.links;bs=nn['Principled BSDF'];src=bs.inputs['Base Color'].links[0].from_socket;g=nn.new('ShaderNodeNewGeometry');s=nn.new('ShaderNodeSeparateXYZ');l.new(g.outputs['Normal'],s.inputs[0]);no=nn.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=4;ad=nn.new('ShaderNodeMath');l.new(s.outputs[2],ad.inputs[0]);l.new(no.outputs['Fac'],ad.inputs[1]);rr=nn.new('ShaderNodeValToRGB');rr.color_ramp.elements[0].position=.95;rr.color_ramp.elements[1].position=1.12;l.new(ad.outputs[0],rr.inputs[0]);x=nn.new('ShaderNodeMix');x.data_type='RGBA';l.new(src,x.inputs[6]);x.inputs[7].default_value=lin(snow);l.new(rr.outputs[0],x.inputs[0]);l.new(x.outputs[2],bs.inputs['Base Color']);me.materials.append(m);out.append(me)
    return out
def aframe(loc,s,win,wood='#3a2a20'):
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.scale=(s,)*3;g.rotation_euler=(0,0,.38);H=2.6;W=1.45;L=3.2;w=mat(wood,.8,bump=.4,bscale=8,vary=.25);gl=mat('#ffcf87',.4,emit=win);P=[]
    a=math.atan2(H,W);ln=math.hypot(H,W)+.35
    for k in(-1,1):P.append(box((.12,L+.7,ln),mat('#22262e',.85,bump=.3,bscale=9),(k*(W/2+.02),0,H/2+.02),(0,-k*(UP-a),0),.02))
    f=[(-W+.08,0),(W-.08,0),(0,H-.14)];P.append(obj(mesh([(x,-L/2,z) for x,z in f],[(0,1,2)]),w));P.append(obj(mesh([(x*.8,-L/2-.02,.32+(z)*.76) for x,z in f],[(0,1,2)]),gl))
    for q in((.05,.02,2.0,0,1.2),):P.append(box((.06,.05,2.1),w,(0,-L/2-.04,1.3)));P.append(box((1.55,.05,.06),w,(0,-L/2-.04,1.12)))
    P.append(box((3.2,1.3,.14),w,(0,-L/2-.6,.02)));P.append(box((.24,.24,1.0),mat('#5a5048',.9),(.5,.6,2.3)))
    for o in P:o.parent=g
@shot
def cabin_a(h):
    i=hi(h,'cabin',0);t=TIME[i];fz=lambda x,y:.55*math.sin(x*.35+1)*math.sin(y*.22)+(max(0,y-4)*.13)+.05*x*0;ground(fz,t['snow'],-40,40,-16,50);fm=lambda x,y:6.5*math.exp(-((x-7)/9)**2)+9.5*math.exp(-((x+11)/10)**2)+.6*math.sin(x*1.3)+.35*math.sin(x*3.1)-2 if y>58 else -3
    ground(lambda x,y:max(0,1-abs(y-64)/9)*(8.5*math.exp(-((x-10)/10)**2)+12*math.exp(-((x+13)/11)**2)+1.4*math.sin(x*.9)+.7*math.sin(x*2.3+y))+2,mixc(t['snow'],t['lo'],.55),-70,70,54,74,90)
    aframe((.3,3.4,fz(.3,3.4)),1.0,t['win']);r=random.Random(5);PM=pines(t['tree'],mixc(t['snow'],'#ffffff',.25));n=0
    for k in range(900):
        x=r.uniform(-34,34);y=r.uniform(-9,44)
        if abs(x-.3-(y-3)*.02)<(3.0 if y<9 else 1.6)+max(0,(4-y))*.42 and y<14:continue
        if n>330:break
        o=bpy.data.objects.new('p',PM[k%3]);bpy.context.collection.objects.link(o);s=r.uniform(.7,1.55);o.location=(x,y,fz(x,y)-.25);o.scale=(s*.9,s*.9,s*1.15);o.rotation_euler=(0,0,r.uniform(0,6));n+=1
    skyw(t);sun(t['rot'],t['p'],3,t['sun']);o=bpy.data.lights.new('g','POINT');o.energy=260 if i!=2 else 40;o.color=(1,.62,.28);o.shadow_soft_size=.5;q=bpy.data.objects.new('g',o);bpy.context.collection.objects.link(q);q.location=(-.4,.6,1.5);E_(t['e']);cam((0,-17,4.6),(0,4,3.4),44)
def bedroom(wall,floor,cover,wood,look,hd,view='#cfe3f0',art=None,rail=None):
    box((9,9,.1),mat(floor,.5,bump=.15,bscale=4,vary=.15),(0,0,-.05),bevel=0);box((9,.2,7),mat(wall,.85),(0,2.6,3.5),bevel=0);w=mat(wood,.45,coat=.15,bump=.1,bscale=5,vary=.12);sh=mat('#fbf8f1',.95,bump=.3,bscale=2.2,sheen=.3)
    box((3.0,3.4,.45),w,(0,.75,.28),bevel=.05);box((2.85,3.3,.5),sh,(0,.7,.72),bevel=.17);o=box((3.05,2.25,.34),mat(cover,.95,bump=.5,bscale=2,sheen=.5),(0,.05,.9),bevel=.15)
    for k in(-1,1):
        q=ball(1,sh,(k*.7,1.95,1.3),(.72,.28,.42),(-.35,0,0))
        for v in q.data.vertices:
            x,y,z=v.co;m=max(abs(x),abs(z));L=math.hypot(x,z)
            if L>0:f=(L/m)**.7;v.co.x*=f;v.co.z*=f
    box((.9,.2,.5),mat(mixc(cover,'#ffffff',.35),.95,sheen=.5),(0,1.55,1.22),(-.4,0,0),.09)
    return w
@shot
def cabin_b(h):
    pop,on,soft,ink,bg=h;i=hi(h,'cabin',0);w=bedroom('#b78a5c','#8a6238','#c9b48f' if i==1 else mixc(pop,'#ffffff',.25),'#8f633a',0,0)
    for x in range(-14,15):box((.015,.02,7),mat('#7a532f',.9),(x*.32,2.49,3.5),bevel=0)
    t=TIME[i];box((2.3,.1,1.9),w,(0,2.48,3.35),bevel=.03);v=mat(t['sky'],.6,emit=1.0 if i!=1 else .7);box((2.05,.06,1.65),v,(0,2.42,3.35),bevel=0)
    for k,(x,s) in enumerate(((-.7,.36),(-.25,.27),(.2,.34),(.65,.42))):
        o=bpy.data.objects.new('p',pines(t['tree'],t['snow'])[k%3]);bpy.context.collection.objects.link(o);o.location=(x,2.36,2.5);o.scale=(s,.02,s)
    box((.05,.08,1.7),w,(0,2.36,3.35));area((0,2.0,3.4),(0,0,1),(2,1.6),60 if i!=1 else 20,t['sky']);sun((50,0,42),1.6 if i!=1 else .5,3,'#ffe6c4');area((-3,-3,5),(0,1,1),3,220,'#ffd9a8');world('#ffe9d0',.5);E_(-.1);cam((0,-12,4.4),(0,1,1.95),54)
def mug(c,mark,mc,loc,s=1,rot=0,rim='#22262e'):
    x,y,z=loc;m=mat(c,.2,coat=1,bump=.02,stamp=(mark,mc,.72,(0,.62),'y'));lathe([(0,0),(.62,0),(.66,.05),(.66,1.2),(.6,1.2),(.6,.12),(0,.12)],m,loc,(0,0,0),round_=.03,sc=s);bpy.ops.mesh.primitive_torus_add(major_radius=.63*s,minor_radius=.036*s,major_segments=96,location=(x,y,z+1.2*s));o=bpy.context.object;o.data.materials.append(mat(rim,.3,coat=.6));bpy.ops.object.shade_smooth();tube([(.62,0,.98),(1.05,0,.98),(1.08,0,.4),(.63,0,.3)],.075*s,m,loc,sc=None) if 0 else tube([(x+a*s,y,z+b*s) for a,b in((.62,.98),(1.0,.98),(1.05,.45),(.63,.28))],.075*s,mat(c,.2,coat=1));lathe([(0,0),(.6,0),(.6,.01),(0,.01)],mat('#3a1c0c',.08,coat=1),(x,y,z+1.02*s),sc=s)
@shot
def cabin_c(h):
    pop,on,soft,ink,bg=h;i=hi(h,'cabin',0);cyc(mixc(pop,'#000000',.1) if i!=1 else '#1c3040',q=2);w=mat('#8a6038',.7,bump=.5,bscale=6,vary=.4);lathe([(0,0),(1.6,0),(1.6,.7),(0,.7)],mat('#4a3322',.95,bump=1.4,bscale=7),(0,0,0),round_=.05);lathe([(0,0),(1.48,0),(1.48,.03),(0,.03)],mat('#c79a64',.7,bump=.3,bscale=3,vary=.2),(0,0,.7))
    for r_ in(.35,.7,1.05,1.35):bpy.ops.mesh.primitive_torus_add(major_radius=r_,minor_radius=.012,major_segments=96,location=(0,0,.735));bpy.context.object.data.materials.append(mat('#9a7040',.9))
    mug('#f4efe4','cabin',pop if i!=1 else '#1c3040',(0,-.1,.74),1.15);key(3.0,'#fff0dc');cam((0,-15,4.6),(.1,0,1.2),74)
# beach
def water(w,l,loc,c1,c2):
    box((w,l,.02),mat(c1,.1),(loc[0],loc[1],loc[2]-.35),bevel=0);m=mat(c1,.05,coat=1);n=m.node_tree.nodes;k=m.node_tree.links;b=n['Principled BSDF'];t=n.new('ShaderNodeTexVoronoi');t.feature='SMOOTH_F1' if 0 else 'DISTANCE_TO_EDGE';t.inputs['Scale'].default_value=1.7;tc=n.new('ShaderNodeTexCoord');no=n.new('ShaderNodeTexNoise');no.inputs['Scale'].default_value=1.2;k.new(tc.outputs['Object'],no.inputs[0]);mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.inputs[0].default_value=.28;k.new(tc.outputs['Object'],mx.inputs[6]);k.new(no.outputs['Color'],mx.inputs[7]);k.new(mx.outputs[2],t.inputs['Vector']);r=n.new('ShaderNodeValToRGB');e=r.color_ramp.elements;e[0].position=0;e[0].color=lin('#ffffff');e[1].position=.16;e[1].color=lin(c1);q=e.new(.05);q.color=lin(mixc(c2,'#ffffff',.4));q=e.new(.5);q.color=lin(c2);k.new(t.outputs['Distance'],r.inputs[0]);k.new(r.outputs[0],b.inputs['Base Color']);box((w,l,.02),m,loc,bevel=0)
def umbrella(c,loc,r=1.5,rot=0):
    n=16;x,y,z=loc
    for i in range(n):
        a0,a1=2*math.pi*i/n,2*math.pi*(i+1)/n;v=[(0,0,.62)];
        for q in(.35,.7,1.0):
            for a in(a0,(a0+a1)/2,a1):v.append((r*q*math.cos(a),r*q*math.sin(a),.62-.6*q**1.7+(.0 if a!=(a0+a1)/2 else .02)))
        f=[(0,1,2),(0,2,3)]+[(1+3*j+k,4+3*j+k,5+3*j+k,2+3*j+k) for j in(0,1) for k in(0,1)];obj(mesh(v,f),mat(c if i%2 else '#fffaf0',.85),(x,y,z),(0,0,rot))
    ball(.09,mat(c,.4),(x,y,z+.66));tube([(0,0,-2.4),(0,0,.6)],.045,mat('#f4e8d0',.5),loc)
def lounger(c,loc,rot=0):
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=(0,0,rot);P=[box((1.05,2.5,.14),mat('#e8cfa2',.6),(0,0,.35),bevel=.04),box((.98,1.7,.16),mat('#fffaf0',.9),(0,-.38,.47),bevel=.07),box((.98,.85,.16),mat('#fffaf0',.9),(0,.82,.66),(.5,0,0),.07)]
    for k in(-.3,0,.3):P.append(box((.15,1.66,.02),mat(c,.9),(k,-.38,.555),bevel=0));P.append(box((.15,.82,.02),mat(c,.9),(k,.79,.745),(.5,0,0),0))
    for o in P:o.parent=g
def lemon(loc,r=.3,c='#ffd21f',rot=(0,0,0)):
    o=ball(r,mat(c,.4,coat=.3,bump=.25,bscale=22,sss=.1),loc,(1.28,1,1),rot)
    for v in o.data.vertices:
        t=abs(v.co.x)/r
        if t>.86:v.co.x*=1+(t-.86)*1.3
@shot
def beach_a(h):
    pop,on,soft,ink,bg=h;i=hi(h,'beach',0);C=['#e8a400','#e2553a','#0b8a8a'][i];tl=mat(['#fbf1dc','#fbe9dd','#f3f4ea'][i],.7,vary=.04);box((40,60,.2),tl,(0,0,-.1),bevel=0)
    for k in range(-20,21):
        box((.015,60,.01),mat('#d9ccb4',.9),(k*.9,0,.0),bevel=0);box((40,.015,.01),mat('#d9ccb4',.9),(0,k*.9,.0),bevel=0)
    box((9.5,12.6,.16),mat('#ffffff',.6),(7.4,-1.6,.05),bevel=.06);water(9,12.1,(7.4,-1.6,.15),'#3fc3cf','#2aa7c4')
    for y,r_ in((3.9,.05),(.6,-.04),(-2.7,.06)):lounger(C,(.35,y,0),UP+r_)
    umbrella(C,(-1.35,2.1,2.4),1.55,.2);umbrella(C,(-1.2,-1.2,2.4),1.55,.5);umbrella(C,(-1.3,-5.0,2.4),1.55,.1)
    for x,y in((2.05,2.3),(2.3,1.95),(1.95,1.8)):lemon((x,y,.24),.2,rot=(0,0,x*9))
    bpy.ops.mesh.primitive_torus_add(major_radius=.82,minor_radius=.3,major_segments=96,minor_segments=32,location=(4.5,-3.2,.3));o=bpy.context.object;o.data.materials.append(mat(C if i!=2 else '#ff8a6b',.3,coat=.7));bpy.ops.object.shade_smooth()
    o=ball(.42,mat('#ffffff',.3,coat=.5),(4.2,1.7,.45));sun((42,0,-48),4.0,.6,'#fff0d6');world('#dcecff',.55);E_(-.35);cam((1.6,-.02,24),(1.6,0,0),62)
@shot
def beach_b(h):
    pop,on,soft,ink,bg=h;i=hi(h,'beach',0);C=['#f0b21a','#e2553a','#0b8a8a'][i];w=bedroom('#fbf4e6','#e6d3b0',C,'#e4c795',0,0)
    for k in range(12):a=math.pi*k/11;box((.09,.1,1.35),w,(-1.4+k*.2545,2.45,1.7+.3*math.sin(a)),bevel=.03)
    box((2.2,.1,1.8),mat('#ffffff',.6),(-2.6,2.48,3.4),bevel=.03);box((1.95,.06,.85),mat('#bfe6f5',.5,emit=1.2),(-2.6,2.42,3.8),bevel=0);box((1.95,.06,.7),mat('#1c9ab8',.5,emit=.9),(-2.6,2.42,3.03),bevel=0);box((.05,.08,1.7),mat('#ffffff',.6),(-2.6,2.38,3.4));slab(1.0,1.0,.04,.5,w,(1.7,2.5,3.6),(UP,0,0),.02);slab(.85,.85,.05,.42,mat('#dfeef0',.03,metal=1),(1.7,2.47,3.6),(UP,0,0),.01)
    sun((50,0,-44),3.0,1.5,'#fff0d6');world('#ffffff',.7);E_(-.3);cam((0,-12,4.4),(0,1,1.95),54)
@shot
def beach_c(h):
    pop,on,soft,ink,bg=h;i=hi(h,'beach',0);cyc(['#ffd54a','#ff9a80','#7fd6cf'][i]);lathe([(0,0),(.7,0),(1.35,.4),(1.5,.75),(1.44,.77),(1.28,.48),(0,.14)],mat('#fffaf0',.2,coat=1,stamp=('beach',pop,.62,(0,.42),'y')),(0,0,0),round_=.03);L='#ffd21f' if i else '#ffc400'
    for x,y,z,r in((-.6,-.3,.62,.42),(.35,-.5,.62,.4),(.75,.25,.65,.42),(-.15,.4,.68,.42),(.05,-.1,1.15,.44),(-.5,.3,1.12,.36)):lemon((x,y,z),r,L,(x,y*2,x*4))
    g=mat('#4b8f3a',.4,coat=.3);leaf(g,(.1,-.1,1.5),(.5,0,-.9),.62,.3);leaf(g,(0,-.05,1.5),(.7,0,.9),.5,.3);key(3.4,'#ffffff');cam((0,-14,4.8),(0,0,.95),74)
# hotel
BR='#d8a94e'
def bell(loc,s=1,mark='hotel'):
    x,y,z=loc;b=mat(BR,.14,metal=1);lathe([(0,0),(1.3,0),(1.3,.16),(1.12,.3),(0,.3)],mat('#1a1512',.25,coat=1),loc,round_=.04,sc=s);lathe([(1.12,.36),(1.14,.42),(1.05,.8),(.72,1.2),(.25,1.36),(0,1.38)],b,loc,round_=.05,sc=s);lathe([(0,1.36),(.1,1.36),(.1,1.52),(.24,1.56),(.22,1.68),(0,1.72)],b,loc,round_=.04,sc=s)
def keytag(loc,rot,s=1,c='#7a1a2c'):
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=rot;g.scale=(s,)*3;b=mat(BR,.16,metal=1)
    P=[slab(1.0,1.6,.1,.3,mat(c,.3,coat=.6),(0,0,0),bev=.03),pic_plane(SC+'tag12.png',.86,1.376,(0,-.05,.106),rough=.3,r=.2)]
    bpy.ops.mesh.primitive_torus_add(major_radius=.3,minor_radius=.03,major_segments=64,location=(0,1.0,.08));o=bpy.context.object;o.data.materials.append(b);P.append(o)
    bpy.ops.mesh.primitive_torus_add(major_radius=.3,minor_radius=.09,major_segments=64,location=(.25,1.5,.1));o=bpy.context.object;o.data.materials.append(b);P.append(o)
    P+=[tube([(.45,1.72,.1),(1.35,2.55,.1)],.075,b),box((.3,.12,.09),b,(1.05,2.02,.1),(0,0,.745-UP),.01),box((.36,.12,.09),b,(1.24,2.2,.1),(0,0,.745-UP),.01)]
    for o in P:o.parent=g
def lamp(loc,c,s=1):
    x,y,z=loc;lathe([(0,0),(.42,0),(.42,.08),(.08,.16),(.08,1.5),(0,1.5)],mat(BR,.16,metal=1),loc,round_=.02,sc=s);o=lathe([(.85,1.35),(.55,2.2)],mat(c,.9,emit=.5),loc,sc=s);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.03;ball(.2*s,mat('#fff0c8',.4,emit=14),(x,y,z+1.7*s))
@shot
def hotel_a(h):
    pop,on,soft,ink,bg=h;i=hi(h,'hotel',0);wall=['#0d3b32','#4a1020','#e9dec6'][i];cyc(wall,2.6,q=.6);box((12,3.4,.5),mat('#f0ebe2' if i!=2 else '#4a2a18',.12,coat=1,vary=.18,bscale=1.4),(0,.4,.05),bevel=.06)
    bell((-.1,-.05,.3),1.0);keytag((1.55,-.55,.95),(1.15,0,-.25),.62,'#7a1a2c');lamp((-1.75,1.0,.3),'#f6e7c4',1.15)
    sun((52,0,-38),2.0,3,'#ffeccc');area((4,-6,5),(0,0,1),4,260,'#ffe6c0');area((-5,-4,4),(0,0,1),(.8,4),240);world('#ffffff',.4);E_(-.2);cam((0,-15,3.0),(0,0,1.75),62)
@shot
def hotel_b(h):
    pop,on,soft,ink,bg=h;i=hi(h,'hotel',0);wall=['#124a3e','#5e1628','#efe4cc'][i];w=bedroom(wall,'#5a3820',['#c98d3a','#d88a6a','#1f5a4c'][i],'#4a2a18',0,0);gb=mat(BR,.18,metal=1)
    for k in range(7):x=-1.5+k*.5;o=ball(.33,mat(['#1d6454','#7d2238','#c9a565'][i],.9,sheen=.6),(x,2.35,1.9),(.75,.35,2.3))
    box((3.9,.12,.08),gb,(0,2.4,.6));slab(1.3,1.7,.05,.65,gb,(0,2.5,4.15),(UP,0,0),.02);slab(1.18,1.58,.06,.59,mat('#e8eeee',.03,metal=1),(0,2.47,4.15),(UP,0,0),.01)
    for k in(-1,1):box((.8,.8,1.1),mat('#3a2012',.35,coat=.6),(k*2.1,2.0,.55),bevel=.04);lamp((k*2.1,2.0,1.1),'#fbeccb',.7)
    sun((50,0,-44),1.7,3,'#ffe9c8');area((3,-5,5),(0,1,1),4,260,'#ffe2b8');world('#ffffff',.42);E_(-.1);cam((0,-12,4.2),(0,1,2.25),50)
@shot
def hotel_c(h):
    pop,on,soft,ink,bg=h;i=hi(h,'hotel',0);cyc(['#e2b968','#e8b77a','#7a4a12'][i]);keytag((-.35,-1.1,.05),(0,0,-.12),1.35,['#0d3b32','#5e1628','#2b1d12'][i]);key(3.2,'#ffffff',(42,0,-40),2);area((-4,3,5),(0,0,0),(3,1),160);cam((0,-3.4,13),(.1,.1,0),70)
# festival
def speaker(loc,w=2.0,h=2.6,c='#17161a',cone='#26252b',rot=0,mark=None,mc='#ffffff'):
    x,y,z=loc;g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=(0,0,rot);P=[box((w,1.5,h),mat(c,.55,bump=.2,bscale=50),(0,0,h/2),bevel=.06)];r=w*.36
    for q,rr in((h*.36,r),(h*.8,r*.42)):P+=[lathe([(rr*1.12,0),(rr*1.12,.07),(rr*.98,.07),(rr*.8,-.02),(rr*.35,-.16),(0,-.16)],mat(cone,.4,coat=.3),(0,-.76,q),(UP,0,0),round_=.02),ball(rr*.32,mat(mc,.3,coat=.6),(0,-.66,q),(1,.5,1))]
    for o in P:o.parent=g
@shot
def fest_a(h):
    pop,on,soft,ink,bg=h;i=hi(h,'fest',0);cyc(bg);dk='#17161a';ac=['#ff4fa0','#ffe03a','#d6ff3a'][i]
    speaker((-1.0,.6,0),2.05,2.5,dk,'#2b2a31',.08,mc=ac);speaker((1.15,.7,0),2.05,2.5,dk,'#2b2a31',-.1,mc=ac);speaker((.0,.75,2.5),2.3,1.95,dk,'#2b2a31',.05,mc=ac)
    m=mat('#ffffff',.3,coat=.6);g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=(.9,-1.5,.72);g.rotation_euler=(.25,0,-.5);o=lathe([(.2,0),(.26,.5),(.5,1.1),(.85,1.45),(.9,1.45)],m,(0,0,0),(0,-UP,0));so=o.modifiers.new('s','SOLIDIFY');so.thickness=.05;P=[o,lathe([(0,0),(.26,0),(.26,.42),(0,.42)],mat(ac,.3,coat=.6),(.36,0,0),(0,-UP,0),round_=.04),box((.18,.16,.62),mat(ac,.3,coat=.6),(-.1,0,-.42),(0,-.2,0),.05)]
    for q in P:q.parent=g
    key(3.2,'#ffffff');cam((0,-15.5,3.6),(0,0,2.05),58)
@shot
def fest_b(h):
    pop,on,soft,ink,bg=h;i=hi(h,'fest',0);cyc('#17161a')
    for k in range(4):card3(f'tick-{i}',3.5,1.54,(.12*k-.2,1.25-.85*k,.03+.06*k),(0,0,.12-.13*k),'#fffdf4',.06,.02)
    key(3.2,'#ffffff',(42,0,-40),2);cam((0,-3.4,13),(0,-.05,0),64)
@shot
def fest_c(h):
    pop,on,soft,ink,bg=h;i=hi(h,'fest',0);cyc(bg);r=1.25;n=22;v=[];f=[];m=mat('#ffffff',.05,metal=1)
    for a in range(n):
        th=math.pi*(a+.5)/n;k=max(4,int(2*n*math.sin(th)))
        for j in range(k):ph=2*math.pi*j/k;box((.125,.125,.03),m,((r*math.sin(th)*math.cos(ph)),(r*math.sin(th)*math.sin(ph)),1.75+r*math.cos(th)),(0,th,ph),.004)
    ball(1.24,mat('#888888',.5),(0,0,1.75));tube([(0,0,2.9),(0,0,9)],.025,mat('#17161a',.5));lathe([(0,0),(.16,0),(.16,.2),(0,.2)],mat('#17161a',.4),(0,0,2.95))
    area((-4,-5,6),(0,0,1.7),2,500,'#ffffff');area((5,-4,3),(0,0,1.7),2,300,'#ff9ad0');area((-5,-3,.5),(0,0,1.7),2,240,'#8ae0ff');sun((50,0,-38),2.0,2);world('#ffffff',.55);E_(-.35);cam((0,-15,2.4),(0,0,1.7),72)
# garden
def carrot(loc,rot,s=1):
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=rot;g.scale=(s,)*3;P=[lathe([(0,-1.5),(.05,-1.4),(.16,-.7),(.26,-.1),(.22,.04),(0,.08)],mat('#f07a1c',.5,coat=.2,bump=.3,bscale=12,vary=.1),round_=.02)];gm=mat('#4e9a38',.6,vary=.2);r=random.Random(int(loc[0]*99))
    for i in range(12):a=r.uniform(0,6.3);q=r.uniform(.1,.42);P.append(tube([(0,0,.05,1),(.3*q*math.cos(a),.3*q*math.sin(a),.45,.8),(q*math.cos(a),q*math.sin(a),.9+r.uniform(0,.35),.4)],.028,gm))
    for i in range(46):
        a=r.uniform(0,6.3);q=r.uniform(.05,.45);P.append(leaf(gm,(q*math.cos(a),q*math.sin(a),r.uniform(.5,1.15)),(r.uniform(-.5,1),0,a),.15,.4))
    for o in P:o.parent=g
def tomato(loc,r=.42,c='#d8281c',seed=0):
    o=ball(r,mat(c,.18,coat=1,sss=.08),loc,(1,1,.84),(.2*math.sin(seed),.2*math.cos(seed*2),seed))
    for v in o.data.vertices:
        a=math.atan2(v.co.y,v.co.x);t=max(0,v.co.z/r);v.co.x*=1+.05*math.sin(5*a)*(t);v.co.y*=1+.05*math.sin(5*a)*t;q=math.hypot(v.co.x,v.co.y)/r;v.co.z-=.24*r*math.exp(-(q/.3)**2)*(t>.2)
    gm=mat('#3e7a2e',.6)
    for i in range(5):leaf(gm,(loc[0],loc[1],loc[2]+r*.66),(.1,0,i*1.256+seed),r*.42,.22)
    tube([(0,0,0),(.02,0,.16)],.03,gm,(loc[0],loc[1],loc[2]+r*.62))
def cabbage(loc,r=.7,c='#8fc060'):
    x,y,z=loc;ball(r*.8,mat(c,.5,sss=.15,vary=.15,bscale=3),loc);rr=random.Random(3)
    for i in range(20):
        a=i*2.4;t=i/20;o=ball(r*(.86+.3*t),mat(mixc(c,'#3f7f3a',t*.8),.5,sss=.15,bump=.35,bscale=5),(x+.1*t*math.cos(a),y+.1*t*math.sin(a),z-.12*t));
        import bmesh;b=bmesh.new();b.from_mesh(o.data);d=Vector((math.cos(a)*.9,math.sin(a)*.9,.55-.5*t)).normalized();bmesh.ops.delete(b,geom=[v for v in b.verts if v.co.normalized().dot(d)<.62+.1*math.sin(9*math.atan2(v.co.z,v.co.x*math.sin(a)-v.co.y*math.cos(a)))],context='VERTS');b.to_mesh(o.data);b.free();so=o.modifiers.new('s','SOLIDIFY');so.thickness=.03
def crate(loc,w=3.4,d=2.0,h=1.3,c='#d8b07a',mark='garden',mc='#2f6b2a'):
    x,y,z=loc;m=mat(c,.75,bump=.3,bscale=5,vary=.18);sm=mat(c,.75,bump=.3,bscale=5,vary=.18,stamp=(mark,mc,.62,(0,0),'y'))
    for k in range(2):
        zz=z+.3+k*.66
        for s in(-1,1):box((w,.09,.56),sm if (s<0 and k==1) else m,(x,y+s*d/2,zz),bevel=.015);box((.09,d,.56),m,(x+s*w/2,y,zz),bevel=.015)
    for a in(-1,1):
        for b in(-1,1):box((.14,.14,h),m,(x+a*(w/2-.1),y+b*(d/2-.1),z+h/2),bevel=.01)
    box((w,d,.08),m,(x,y,z+.06),bevel=.01);box((w-.1,d-.1,.5),mat('#4a3020',.95),(x,y,z+.55),bevel=0)
@shot
def garden_a(h):
    pop,on,soft,ink,bg=h;cyc(soft);crate((0,.2,0),mc=pop);cabbage((-.95,.35,1.65),.72)
    for x,y,s,a in((.15,.75,1.0,.12),(.5,.8,1.05,-.1),(.9,.7,.95,-.3),(-.1,.8,.9,.3)):carrot((x,y,1.75),(.15,a,0),s*.95)
    for k,(x,y,z,c) in enumerate(((.05,-.25,1.35,'#d8281c'),(.75,-.3,1.38,'#e8571c'),(1.25,.05,1.4,'#d8281c'),(.42,.1,1.72,'#f0a51c'))):tomato((x,y,z),.38,c,k+1)
    tomato((-1.35,-1.55,.34),.42,'#d8281c',2);tomato((-.6,-1.75,.3),.36,'#f0a51c',4);key(3.3,'#fff4e0');cam((0,-15,4.8),(0,0,1.55),60)
@shot
def garden_b(h):
    pop,on,soft,ink,bg=h;cyc('#f2c14a')
    for x,y,a in((-.95,.1,.25),(-.32,.0,.06),(.32,.05,-.08),(.95,.1,-.22)):carrot((x,y+.1,.3),(-UP+.0,0,a),1.12)
    key(3.2,'#ffffff',(42,0,-40),2);cam((0,-2.0,13),(0,.0,0),72)
@shot
def garden_c(h):
    pop,on,soft,ink,bg=h;cyc(pop);st=mat('#c9cfd2',.25,metal=1);tc=mat('#c4683c',.8,bump=.15,bscale=12,vary=.12,stamp=('garden','#f4e2c8',.5,(0,.66),'y'))
    lathe([(0,0),(.7,0),(.9,1.15),(1.02,1.15),(1.02,1.45),(.92,1.45),(.9,1.28),(0,1.28)],tc,(0,.2,0),round_=.04);lathe([(0,0),(.9,0),(0,.12)],mat('#3c2718',.95,bump=1,bscale=14),(0,.2,1.28))
    lm=mat('#66b043',.4,coat=.3);tube([(0,.2,1.35),(.02,.2,1.9),(0,.2,2.35)],.05,lm)
    for a in(-1,1):leaf(lm,(0,.2,2.3),(.75,0,-a*UP),.85,.38)
    key(3.2,'#ffffff');cam((0,-15,3.4),(0,0,1.45),76)
# night school
def pencil(c,loc,rot,l=2.2,r=.085):
    g=bpy.data.objects.new('g',None);bpy.context.collection.objects.link(g);g.location=loc;g.rotation_euler=rot
    for o in(lathe([(0,.35),(r,.35),(r,l),(0,l)],mat(c,.35,coat=.5),n=6,round_=.005),lathe([(0,0),(.022,.09)],mat('#2a2624',.5),n=12),lathe([(.022,.09),(r,.36)],mat('#e6c08c',.7),n=12),lathe([(0,l),(r*1.04,l),(r*1.04,l+.18),(0,l+.18)],mat('#d9b04c',.2,metal=1),n=24),lathe([(0,l+.18),(r*.95,l+.18),(r*.95,l+.4),(0,l+.4)],mat('#ff9aa2',.8),n=24,round_=.02)):o.parent=g
def book(c,loc,rot=0,s=(2.6,1.9,.34)):
    x,y,z=loc;w,d,h=s;m=mat(c,.55,bump=.06,bscale=40);box((w,d,.05),m,(x,y,z+.025),(0,0,rot),.012);box((w,d,.05),m,(x,y,z+h-.025),(0,0,rot),.012);box((w-.12,d-.12,h-.09),mat('#f6efdc',.9,bump=.5,bscale=3),(x,y,z+h/2),(0,0,rot),.005);q=.0;box((w,.05,h),m,(x+math.sin(rot)*(d/2-.02),y-math.cos(rot)*(d/2-.02),z+h/2),(0,0,rot),.015)
@shot
def course_a(h):
    pop,on,soft,ink,bg=h;i=hi(h,'course',0);cyc(['#22409c','#c8402f','#24463d'][i]);A=['#f6c63a','#f4ead6','#f6d365'][i];B=['#d8432a','#22355c','#e07a4a'][i]
    book(B,(-.35,.3,0),.08);book('#f4ead6',(-.25,.3,.34),-.06,(2.4,1.8,.28));book(A,(-.35,.3,.62),.12,(2.2,1.7,.36));m=mat(A,.3,coat=.6);st=mat('#d9dbde',.2,metal=1)
    lathe([(0,0),(.62,0),(.62,.12),(0,.12)],m,(1.55,.8,0),round_=.04);tube([(1.55,.8,.1),(1.75,.8,1.9)],.055,st);tube([(1.75,.8,1.9),(.75,.5,3.35)],.055,st);ball(.11,m,(1.75,.8,1.9));ball(.11,m,(.75,.5,3.35));o=lathe([(.62,-.75),(.5,-.3),(.24,0),(.2,.18),(0,.2)],m,(.62,.42,3.25),(-.05,.35,0),round_=.03);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.04;ball(.2,mat('#fff3cf',.4,emit=12),(.45,.42,2.8))
    lathe([(0,0),(.42,0),(.42,1.0),(.37,1.0),(.37,.08),(0,.08)],mat('#fffdf4',.3,coat=.5,stamp=('course',pop if i!=2 else '#24463d',.5,(0,.5),'y')),(.5,-1.35,0),round_=.03)
    for k,(c,a,b) in enumerate((('#f6c63a',.1,.12),('#d8432a',-.1,-.14),('#2f8f5a',.02,.25))):pencil(c,(.5+.08*(k-1),-1.35,2.15),(math.pi+a,b,0),1.7,.07)
    q=bpy.data.lights.new('l','POINT');q.energy=120;q.color=(1,.8,.5);q.shadow_soft_size=.25;o=bpy.data.objects.new('l',q);bpy.context.collection.objects.link(o);o.location=(.4,.4,2.45);key(2.3,'#ffffff');cam((0,-15,3.8),(.1,0,1.7),58)
@shot
def course_b(h):
    pop,on,soft,ink,bg=h;i=hi(h,'course',0);cyc(['#f6c63a','#f1d6c6','#f6d365'][i])
    slab(3.0,4.0,.14,.08,mat(['#22409c','#bf2b20','#24463d'][i],.5),(0,0,0),(0,0,.08));g=slab(2.86,3.86,.1,.05,mat('#fdfcf6',.8),(0,0,.13),(0,0,.08),.01);pic_plane(SC+f'page-{i}.png',2.84,3.78,(0,0,.245),(0,0,.08),rough=.8)
    for k in range(13):x=-1.3+k*.217;c,s=math.cos(.08),math.sin(.08);bpy.ops.mesh.primitive_torus_add(major_radius=.12,minor_radius=.018,location=(x*c-1.92*s,x*s+1.92*c,.2),rotation=(0,UP,.08));bpy.context.object.data.materials.append(mat('#d9dbde',.2,metal=1))
    pencil('#d8432a' if i!=1 else '#22355c',(.35,-1.35,.33),(-UP,0,-.7),2.0,.09);key(3.2,'#ffffff',(42,0,-40),2);cam((0,-2.2,13),(0,-.05,0),62)
@shot
def course_c(h):
    pop,on,soft,ink,bg=h;i=hi(h,'course',0);cyc(['#d8432a','#22355c','#e07a4a'][i]);mug('#fffdf4','course',['#1f3fbf','#bf2b20','#24463d'][i],(-.1,0,0),1.7,rim=['#1f3fbf','#bf2b20','#24463d'][i]);key(3.2,'#ffffff');cam((0,-15,4.6),(.15,0,1.05),76)
# shelf things
def flat_(c):cyc(c,q=3);key(3.2,'#ffffff')
@it
def apoth1(h):cyc(h[2],q=2);bottle(mixc(h[0],'#000000',.25),'apoth',h[0],(0,0,0),2.3,.66,pump=True);key(3.2);cam((0,-15,3),(0,0,1.45),84)
@it
def apoth2(h):cyc(h[2],q=2);bottle(h[0],'apoth',h[0],(0,0,0),2.0,.66,sz=.66);key(3.2);cam((0,-15,3),(0,0,1.25),84)
@it
def apoth3(h):cyc(h[2],q=2);soap('#f3e6cd','apoth',mixc('#f3e6cd',h[0],.55),(0,.1,.4),.15,(2.1,1.5,.62));soap(mixc(h[0],'#ffffff',.5),'apoth',h[0],(.1,0,1.0),-.2,(2.0,1.4,.6));key(3.2);cam((0,-14,5.5),(0,0,.65),84)
@it
def apoth4(h):cyc(h[2],q=2);lathe([(0,0),(1.0,0),(1.06,.08),(1.06,.95),(0,.95)],mat(mixc(h[0],'#000000',.2),.12,coat=1,stamp=('apoth','#f6f0e2',.7,(0,.5),'y')),(0,0,0),round_=.05);lathe([(0,0),(1.1,0),(1.1,.36),(0,.36)],mat('#1c1b19',.4),(0,0,.95),round_=.04);key(3.2);cam((0,-14,5),(0,0,.65),84)
@it
def toys1(h):cyc(others(h[0])[0]);rainbow([h[0],'#fff6e4',others(h[0])[1],others(h[0])[2]],(0,0,0),.15,1.5,.3);key(3.4,'#ffffff');cam((0,-15,4),(0,0,.75),84)
@it
def toys2(h):cyc(others(h[0])[1]);car(h[0],(0,0,0),-.45,1.15);key(3.4,'#ffffff');cam((0,-15,4.6),(0,0,.8),84)
@it
def toys3(h):cyc(h[2]);a=others(h[0]);rings((0,0,0),[h[0],a[0],'#fff6e4',a[2],a[1]],1);key(3.4,'#ffffff');cam((0,-15,4),(0,0,1.2),84)
@it
def toys4(h):a=others(h[0]);cyc(a[2]);cube(a[0],'toys','#fff6e4',(-.6,0,0),.2,1.1);cube(h[0],'toys','#fff6e4',(.6,-.1,0),-.15,1.1);cube('#fff6e4','toys',h[0],(0,0,1.1),.1,1.1);key(3.4,'#ffffff');cam((0,-15,4.4),(0,0,1.05),84)
def CP(p):return '#33302c' if p=='#1c1a18' else p
@it
def ceram1(h):cyc(h[2],q=2);vase(V1,glaze('#efe7d8'),(0,0,0),.95);key(3.2);cam((0,-15,3),(0,0,1.25),84)
@it
def ceram2(h):cyc(h[2],q=2);vase(V2,glaze(CP(h[0]),'#d9c9ae'),(0,0,0),1.15);key(3.2);cam((0,-15,3),(0,0,1.15),84)
@it
def ceram3(h):cyc(h[2],q=2);vase(V3,glaze('#c98a5b'),(0,0,0),1.5);key(3.2);cam((0,-15,3.6),(0,0,.85),84)
@it
def ceram4(h):cyc(h[2],q=2);r=1.35;lathe([(0,0),(r*.4,0),(r*.42,.08),(r*.8,.32),(r,.8),(r-.05,.82),(r*.74,.4),(r*.3,.16),(0,.16)],glaze(CP(h[0]),'#d9c9ae'),(0,0,0),round_=.04);key(3.2);cam((0,-14,5),(0,0,.45),84)
@it
def maker(h):cyc('#f2c14a' if h[0]!='#d42a10' else '#2b4fa0');lathe([(0,0),(1.35,0),(1.35,.3),(1.25,.3),(1.22,.2),(0,.2)],mat(h[0],.3,coat=.5),(0,.2,1.6),(UP,0,0),round_=.03);box((.1,.05,.75),mat('#ffffff',.4),(-.25,-.08,1.88),(0,-.75,0));box((.07,.05,1.0),mat('#ffffff',.4),(.35,-.1,1.95),(0,.8,0));ball(.1,mat('#ffffff',.4),(0,-.1,1.6));key(3.2,'#ffffff');cam((0,-15,3),(0,0,1.6),80)
# hair again: thousands of fine strands, drawn as a few big curves
def strands(c,fn,n,r,seed=1):
    R_=random.Random(seed);K=9
    for k in range(K):
        cu=bpy.data.curves.new('h','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=1;cu.resolution_u=6;t=k/(K-1);m=mat(mixc(mixc(c,'#1a0500' if c!='#2a2140' else '#05040f',.30),mixc(c,'#ffc890' if c!='#2a2140' else '#8f7ff0',.30),t),.36);b=m.node_tree.nodes['Principled BSDF'];b.inputs['Specular IOR Level'].default_value=.45;cu.materials.append(m)
        for i in range(n//K):
            P=fn(R_);s=cu.splines.new('NURBS');s.points.add(len(P)-1);s.use_endpoint_u=True;s.order_u=4
            for q,p in zip(s.points,P):q.co=(*p,1)
        o=bpy.data.objects.new('h',cu);bpy.context.collection.objects.link(o)
def hair_a(h):
    pop,on,soft,ink,bg=h;c=HC[pop];dk=pop=='#c9b8ff';cyc(mixc(c,'#ffffff',.78) if not dk else '#15131f',5,q=3)
    def fn(R_):
        u=R_.uniform(-1,1);w=R_.uniform(-1,1);a=R_.uniform(0,6.3);f=R_.gauss(0,.10);P=[]
        for i in range(17):
            x=-9+i*1.15;tw=.55*math.sin(x*.5+.4);y0=w*.28*(1-u*u*.6);z0=u*.98
            P.append((x,1.2+.5*math.sin(x)+y0*math.cos(tw)-z0*math.sin(tw)*.5,2.35+.95*math.sin(x*.95+.6+.10*u)+z0*(.86+.14*math.sin(x*.7))+f*math.sin(x*.8+a)))
        return P
    strands(c,fn,5200,.0085);bottle('#f7f1ea' if not dk else pop,'hair',c if not dk else '#15131f',(-.35,-1.7,0),1.75,.5,label=None,cap=c if not dk else '#f0eef4',rough=.3)
    area((-5,-3,7),(0,0,1.6),(5,1.0),700,'#ffffff');area((5,-5,5),(0,0,1.6),(1.2,4),300,'#fff0e0');area((0,2,8),(0,0,1.6),(8,.8),420);world('#ffffff',.5 if not dk else .2);E_(-.15);cam((0,-15,3.0),(0,0,1.65),66)
def hair_c(h):
    pop,on,soft,ink,bg=h;c=HC[pop];cyc(mixc(c,'#000000',.5))
    def fn(R_):
        u=R_.uniform(-1,1);w=R_.uniform(0,1);f=R_.gauss(0,.02);P=[]
        for i in range(30):
            a=i*.6;q=.05+i*.135;k=min(1,q/.5);q2=max(.01,q+u*.36*k+f*math.sin(i*.6+w*6));P.append((q2*math.cos(a),q2*math.sin(a),.3+.34*(1-u*u)*w))
        return P
    strands(c,fn,4200,.010);area((-5,3,6),(0,0,0),(5,1),620);area((4,-4,5),(0,0,0),(1,5),380);world('#ffffff',.45);E_(-.1);cam((0,-.01,12),(0,0,0),70)
S['hair_a']=hair_a;S['hair_c']=hair_c
