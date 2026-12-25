import numpy as np
E=lambda a,b,f:(lambda t:t*t*t*(t*(6*t-15)+10))(np.clip((f-a)/(b-a),0,1));L=lambda a,b,t:a+(b-a)*t
LAND=[('can',92),('spool',92),('flange',93.75),('rear',95.6),('iris',95.6),('barrel',97.5),('aper',99.4),('focus',101.25),('glassB',101.25),('front',103.1),('glassA',103.1),('bottom',105),('top',105),('lever',106.9),('shoe',106.9),('dial',106.9),('knob',106.9),('button',108.75)]
def ex(f):
    d={}
    for i,(p,t) in enumerate(LAND):
        a=60+(i%6)*.7;u=np.clip((f-a)/15,0,1);o=1-(1-u)**4 if f>a else 0;o*=1+.03*np.sin((f-75)*.12)*(f>75);v=np.clip((f-(t-9))/9,0,1);k=o*(1-v**2.6)
        if f>=t:k=.035*np.exp(-(f-t)*.9)*np.sin((f-t)*2.2)*0
        d[p]=float(k)
    d['body']=0.;return d
def cam(f):                                                          # az, el, dist, target, width
    if f<45:return 0,0,160,(0,-.8,.15),10.6
    if f<60:t=E(45,61,f);return L(0,42,t),L(0,17,t),float(np.exp(L(np.log(160),np.log(34),t**.55))),(0,-.8,.15),L(10.6,12.,t)
    if f<120:
        a=E(59,76,f);b=E(92,111,f);c=E(106,119.5,f);az=L(L(L(42,57,a)+(f-60)*.12,32,b),3,c);el=L(L(L(17,16,a),15,b),2,c);w=L(L(L(12.,18.6,a),10.2,b),3.5,c);T=np.array((0,-.8,.15));T=L(T,np.array((-.35,-3.95,1.0)),a);T=L(T,np.array((.15,-.8,.15)),b);T=L(T,np.array((.3,-2.4,-.28)),c);return az,el,34,tuple(T),w
    u=1-np.exp(-(f-120)/9);return L(-34,-27,u)+(f-120)*.05,L(13,15,u),26,(.15,-.7,-.22),L(9.6,11.4,u)
def swp(f):return L(-6.,12.,E(74,91,f)) if f<120 else 99.
def irs(f):return float(L(.60,.10,E(110,118.5,f)) if f<120 else L(.10,.55,E(120,130,f)))
