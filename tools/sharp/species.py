"""What each tree is. Ontario's foresters wrote down which species stand in every stand and how much of each.
The pictures of spring and summer then tell which of its trees keep their needles, and the laser which are tall, slim or stand in the wet."""
import os,json,numpy as np
from scipy import ndimage as nd
STAND=np.load('fri/stand.npy',mmap_mode='r');LAND=np.load('fri/land.npy',mmap_mode='r');LIST=json.load(open('fri/stands.json'))
CAN={k:np.load(f'scanfi/{k}.npy',mmap_mode='r') for k in('closure','broadleaf','balsamFir','blackSpruce','jackPine','otherConiferous','tamarack','whiteRedPine')}
# the forms of shared/grove.js
FORM={'PW':0,'PR':12,'PJ':8,'PS':12,'SB':3,'SW':3,'SX':3,'BF':7,'HE':7,'CW':11,'CE':11,'LA':15,'BW':1,'PT':9,'PO':9,'PB':9,'PL':9,'MR':6,'MS':6,'MH':2,'BE':2,'BD':2,'IW':2,'BY':5,'OR':10,'OW':10,'CB':1,'AB':14,'AW':14,'EW':14}
EVER={0,12,8,3,7,11,15}
#            tall  slim   wet  bright, how each differs from its neighbours
LIKE={0:(1.2,-.6,-.4,.1),12:(.9,.1,-.8,.1),8:(.1,.5,-.7,0),3:(-.6,.9,.6,-.2),7:(-.5,.6,.1,-.1),11:(-1,-.3,.9,.1),15:(-.4,.6,1.2,.3),
      1:(-.1,.5,0,.9),9:(.6,.6,-.1,.5),6:(-.3,-.1,.6,-.4),2:(.3,-.6,-.2,-.5),5:(.2,-.5,.2,-.2),10:(.1,-.5,-.8,-.1),14:(0,.2,1.2,.1)}
# Where the foresters drew no stand but wrote what the ground is, what grows on such ground about the lake.
ELSE={7:({0:60,3:12,12:10,8:10,11:8},{1:35,6:25,10:25,9:15}),4:({0:50,12:15,11:20,3:8,8:7},{1:40,10:20,6:25,9:15}),8:({3:60,15:25,11:15},{6:60,14:20,1:20}),9:({3:60,15:25,11:15},{6:60,14:20,1:20}),6:({3:40,11:30,7:20,15:10},{6:50,14:25,9:25})}
def sun(P,h,r,c,t,p,k=.13):
    """Each picture on the sunlit side of every crown."""
    from scipy.spatial import cKDTree
    H=h.shape[0];y,x=np.nonzero(h>2);d,i=cKDTree(np.c_[r,c]).query(np.c_[y,x],distance_upper_bound=6);ok=np.isfinite(d);y,x,i=y[ok],x[ok],i[ok];ok=h[y,x]>.45*t[i];y,x,i=y[ok],x[ok],i[ok]
    X=np.clip(x+np.rint(k*t[i]*.75).astype(int),0,H-1);out=[]
    n=np.bincount(i,minlength=len(t));s=np.r_[0,np.cumsum(n)[:-1]]
    for a in P:
        v=nd.uniform_filter(a,2)[y,X];o=np.lexsort((v,i));out.append(np.where(n>0,v[o][np.minimum(s+(n*p).astype(int),len(v)-1)],0))
    return np.stack(out,1)
def look(S,L,h,ns,nl,B,r,c,t):
    q=lambda a,b:(a-b)/(a+b+8);l=lambda a:np.log(a+8)
    ev=sun([ns],h,r,c,t,.75);sp=sun(list(S),h,r,c,t,.6);su=sun(list(L)+[nl],h,r,c,t,.6,0)
    F=[ev[:,0],q(sp[:,1],sp[:,0]),l(sp[:,:3].mean(1)),l(su[:,0]),l(su[:,1:3].mean(1)),q(su[:,2],su[:,1])]
    if B is not None:
        b=sun([(B[3]-B[0])/(B[3]+B[0]+1)],h,r,c,t,.75);bs=sun([B[:3].mean(0)],h,r,c,t,.6);F+=[b[:,0],l(bs[:,0])]
    return np.stack(F,1).astype('f8'),su[:,-1]
def makeup(i,j,r,c):
    """Which stand each tree belongs to, its species, and its share of evergreens."""
    a=np.array(STAND[(j*288+3000-40):(j*288+3000+288+40),(i*288+6750-40):(i*288+6750+288+40)]);b=np.array(LAND[(j*288+3000-40):(j*288+3000+288+40),(i*288+6750-40):(i*288+6750+288+40)])
    y,x=(r//8+40).clip(0,a.shape[0]-1),(c//8+40).clip(0,a.shape[1]-1);own=a[y,x]>0
    if (a>0).any():
        n=nd.distance_transform_edt(a==0,return_distances=False,return_indices=True);near=a[n[0],n[1]][y,x]
    else:near=np.zeros(len(r),int)
    return near.astype(int),own,b[y,x]
def canada(i,j,r,c):
    y=((r+j*2304+24000)//32).clip(0,1499).astype(int);x=((c+i*2304+54000)//32).clip(0,3687).astype(int)
    v={k:np.where(a[y,x]==255,0,a[y,x]).astype('f4') for k,a in CAN.items()};n=sum(v[k] for k in('balsamFir','blackSpruce','jackPine','otherConiferous','tamarack','whiteRedPine'));return v,n/np.maximum(n+v['broadleaf'],1),n+v['broadleaf']>12
def split(F,prior):
    """Two kinds of crown in one flight. The shares the foresters counted say which is which, so no picture needs a fixed line."""
    mu,sd=np.median(F,0),F.std(0)+1e-3;X=np.clip((F-mu)/sd,-4,4);p=prior.copy();N=len(X);d=X.shape[1]
    for _ in range(40):
        s=[]
        for w in (p,1-p):
            W=w.sum()+1e-6;m=(w[:,None]*X).sum(0)/W;Y=X-m;C=(Y*w[:,None]).T@Y/W;k=W/(W+200);C=k*C+(1-k)*np.eye(d)+.05*np.eye(d);m*=k
            s.append(-.5*np.einsum('ij,jk,ik->i',Y,np.linalg.inv(C),Y)-.5*np.linalg.slogdet(C)[1])
        z=np.clip(.6*(s[0]-s[1]),-6,6)+np.log(prior/(1-prior));q=1/(1+np.exp(-z))
        if np.abs(q-p).max()<.004:break
        p=q
    return p,z
def kinds(i,j,r,c,t,w,F,live,up,wet,slim):
    """The form of every tree, and which are dead."""
    N=len(t);rng=np.random.default_rng((i+99)*1000+j+99)
    if not N:return np.zeros(0,'u1')
    st,own,land=makeup(i,j,r-8,c-8);v,cp,cok=canada(i,j,r-8,c-8)
    comp=[None]*len(LIST);sh=np.full(N,.4)
    for s in np.unique(st):
        d=LIST[s][0] if s else {'PW':30,'BW':30,'PT':20,'SB':20};e={}
        for k,a in d.items():
            f=FORM.get(k)
            if f is not None:e[f]=e.get(f,0)+a
        comp[s]=e;m=st==s;sh[m]=sum(a for f,a in e.items() if f in EVER)/max(sum(e.values()),1)
    sh=np.where(~own&cok,cp,sh)                                # islets, bogs and farms the foresters left out
    rough={7:.5,4:.5,8:.6,9:.6,6:.25}
    for a,b in rough.items():
        m=~own&(land==a);sh[m]=np.where(cok[m],.5*cp[m]+.5*b,b)
    prior=.05+.9*sh
    p,z=split(F,prior)
    # as many evergreens in a stand as the pictures and the count together say
    group=np.where(own,st,-1-((r//96)*100+c//96)*12-land.astype(int));con=np.zeros(N,bool);o=np.lexsort((-z+rng.normal(0,.05,N),group));g=group[o];cut=np.r_[0,np.flatnonzero(np.diff(g))+1,N]
    for a,b in zip(cut[:-1],cut[1:]):
        q=o[a:b];n=int(p[q].sum()+rng.random());con[q[:n]]=True
    con=np.where((z>4),True,np.where(z<-4,False,con))
    # species: each stand's own, given to the trees that look most like it, in clumps
    noise=lambda k:nd.zoom(np.random.default_rng((i*7919+j*104729+k*31)%2**32).normal(0,1,(98,98)),1,order=1)[(r/24).astype(int).clip(0,97),(c/24).astype(int).clip(0,97)]
    form=np.zeros(N,'u1');Q=np.stack([np.zeros(N)]*4,1)
    for a,b in zip(cut[:-1],cut[1:]):
        q=o[a:b];rk=lambda x:(np.argsort(np.argsort(x[q]))+.5)/len(q)*2-1;Q[q]=np.stack([rk(t),rk(slim),rk(-up)+.6*wet[q],rk(F[:,2])],1)
        for ever in (True,False):
            m=q[con[q]==ever]
            if not len(m):continue
            e={f:x for f,x in comp[st[m[0]]].items() if (f in EVER)==ever}
            wild=not own[m[0]] and int(land[m[0]]) in ELSE
            if wild:e=ELSE[int(land[m[0]])][0 if ever else 1]
            elif ever and not own[m[0]] and cok[m].any():
                e={f:float(v[k][m].sum()) for f,k in((7,'balsamFir'),(3,'blackSpruce'),(8,'jackPine'),(11,'otherConiferous'),(15,'tamarack'),(0,'whiteRedPine'))};e={f:x for f,x in e.items() if x>0}
            if not e:e={0:60,3:40} if ever else {1:40,9:30,6:30}
            left=np.array(m);T=sum(e.values());size=len(m)
            for n,(f,x) in enumerate(sorted(e.items(),key=lambda y:y[1])):
                if n==len(e)-1 or not len(left):form[left]=f;break
                k=min(len(left),int(size*x/T+rng.random()));s=Q[left]@np.array(LIKE[f])+.8*noise(f)[left];b_=np.argsort(-s);form[left[b_[:k]]]=f;left=left[b_[k:]]
    k=form+16
    k[(live<.22)&(t>3.5)&(F[:,0]<.12)]=6
    return k.astype('u1')
