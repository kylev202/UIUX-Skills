import numpy as np;from numba import njit;from base import *
C=5.;NX,NY=W//5,FLOOR//5;N=90000                             # FLIP: walls = screen edges, floor = baseline
P=pts(SOLID,N,1);V=np.zeros_like(P);tm=TM[P[:,1].astype(int).clip(0,H-1),P[:,0].astype(int).clip(0,W-1)];P/=C
@njit(cache=True)
def step(P,V,act,dt,g,rho0,flip):
    U=np.zeros((NX+1,NY));Uw=U.copy();S=np.zeros((NX,NY+1));Sw=S.copy();D=np.zeros((NX,NY))
    for q in range(len(P)):
        if not act[q]:continue
        V[q,1]+=g*dt;P[q,0]+=V[q,0]*dt;P[q,1]+=V[q,1]*dt
        for a,m in((0,NX),(1,NY)):
            if P[q,a]<.02:P[q,a]=.02;V[q,a]=max(0.,V[q,a])
            if P[q,a]>m-.02:P[q,a]=m-.02;V[q,a]=min(0.,V[q,a])

    for q in range(len(P)):
        if not act[q]:continue
        x,y=P[q]
        for t in range(3):
            fx=x-(0. if t==0 else .5);fy=y-(0. if t==1 else .5);i=int(np.floor(fx));j=int(np.floor(fy));a=fx-i;b=fy-j
            for di in range(2):
                for dj in range(2):
                    w=(a if di else 1-a)*(b if dj else 1-b);I=i+di;J=j+dj
                    if t==0 and 0<=I<=NX and 0<=J<NY:U[I,J]+=w*V[q,0];Uw[I,J]+=w
                    if t==1 and 0<=I<NX and 0<=J<=NY:S[I,J]+=w*V[q,1];Sw[I,J]+=w
                    if t==2 and 0<=I<NX and 0<=J<NY:D[I,J]+=w
    U=np.where(Uw>0,U/np.maximum(Uw,1e-9),0.);S=np.where(Sw>0,S/np.maximum(Sw,1e-9),0.);U0=U.copy();S0=S.copy();U[0]=0;U[NX]=0;S[:,0]=0;S[:,NY]=0
    for it in range(45):
        for i in range(NX):
            for j in range(NY):
                if D[i,j]<.4:continue
                a=1. if i>0 else 0.;b=1. if i<NX-1 else 0.;c=1. if j>0 else 0.;d=1. if j<NY-1 else 0.;n=a+b+c+d
                e=U[i+1,j]-U[i,j]+S[i,j+1]-S[i,j]
                if D[i,j]>rho0:e-=min(1.5*(D[i,j]/rho0-1),2.)/dt*.12
                p=-e/n*1.88;U[i,j]-=a*p;U[i+1,j]+=b*p;S[i,j]-=c*p;S[i,j+1]+=d*p
    for q in range(len(P)):
        if not act[q]:continue
        x,y=P[q]
        for t in range(2):
            fx=x-(0. if t==0 else .5);fy=y-(0. if t==1 else .5);i=int(np.floor(fx));j=int(np.floor(fy));a=fx-i;b=fy-j;n=0.;o=0.;ws=0.
            for di in range(2):
                for dj in range(2):
                    w=(a if di else 1-a)*(b if dj else 1-b);I=i+di;J=j+dj
                    if t==0 and 0<=I<=NX and 0<=J<NY and Uw[I,J]>0:n+=w*U[I,J];o+=w*U0[I,J];ws+=w
                    if t==1 and 0<=I<NX and 0<=J<=NY and Sw[I,J]>0:n+=w*S[I,J];o+=w*S0[I,J];ws+=w
            if ws>0:n/=ws;o/=ws;V[q,t]=flip*(V[q,t]+n-o)+(1-flip)*n
area=(SOLID>.5).sum()/25;rho0=N/area*1.02;SUB=5;dt=1/30/SUB;out=[];T=None;tg=pts(LIQUID,N,2)/C
for f in range(18,92):
    out.append((P*C).astype('f4').copy())
    if f==43:T=match(P*C,tg*C)/C;k0=np.random.default_rng(4).random(N)*3
    for s in range(SUB):
        ff=f+s/SUB;act=tm<ff;g=1150. if ff<43 else 0.
        if ff<43:step(P,V,act,dt,g,rho0,.96)
        else:
            w=np.clip((ff-43-k0)/9,0,1);k=(w*w*430)[:,None];V+=((T-P)*k-V*(7+9*w[:,None]))*dt     # the same drops are pulled into the next word
            if ff<52:step(P,V,act,dt,350*(1-(ff-43)/9),rho0*1.0,.96)
            else:P+=V*dt
np.save('liq.npy',np.array(out));print(len(out),rho0,area,(LIQUID>.5).sum()/25)
