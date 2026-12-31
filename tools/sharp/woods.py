"""Real trees and what covers the ground, from the open pictures and the laser. woods.py i j [look]"""
import sys,os,gzip,struct,numpy as np
from scipy import ndimage as nd
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
from lidar_trees import crown_tops
import species
SIDE,PAD=2304,8
def layers(i,j):
    S=np.load(f'img/{i}_{j}.spring.npy').astype('f4');L=np.load(f'img/{i}_{j}.summer.npy').astype('f4');q=np.load(f'img/{i}_{j}.tall.npy')
    h=q[0]/20;g=q[1]/50+100-195.63
    # West of the French River delta only the older summer pictures reach.
    f=f'img/{i}_{j}.leaf.npy'
    if (L.max(0)==0).mean()>.02 and os.path.exists(f):
        o=np.load(f).astype('f4');L=np.where(L.max(0)==0,o,L)
    ns=(S[3]-S[0])/(S[3]+S[0]+1);nl=(L[0]-L[1])/(L[0]+L[1]+1);return S,L,h,g,ns,nl
NAME=['white pine','birch','sugar maple','spruce','old pine','yellow birch','red maple','fir','jack pine','aspen','oak','cedar','red pine','snag','ash','tamarack']
def trees(S,L,h,g,ns,nl,at):
    r,c,t,w=crown_tops(g,g+h)
    slim=t/np.maximum(w,1.5)
    # how far above the wet ground about it
    low=nd.minimum_filter(g[::4,::4],25).repeat(4,0).repeat(4,1)[:g.shape[0],:g.shape[1]];up=(g-low)[r,c];flat=nd.uniform_filter(g,41)[r,c]-g[r,c]>-.1
    wet=(g[r,c]<1.1)|(up<.35)&flat&(g[r,c]<3)|(up<.25)&flat
    f='img/%d_%d.bare.npy'%at;B=np.load(f).astype('f4') if os.path.exists(f) else None
    if B is not None and (B.max(0)==0).mean()>.01:B=None
    F,live=species.look(S,L,h,ns,nl,B,r,c,t)
    return r,c,t,w,species.kinds(*at,r,c,t,w,F,live,up,wet,slim)
COVER=['woods','rock','juniper','heath','sedge','thicket','grass','pads','water','leatherleaf']
def cover(S,L,h,g,ns,nl):
    f=lambda a:nd.uniform_filter(a,3)
    unseen=L.max(0)==0;nl=np.where(unseen,.35,nl)
    s,l,hh=f(ns),f(nl),f(h);lum=f(S[:3].mean(0));tan=f(S[0]-S[2])
    c=np.zeros(h.shape,'u1');open_=hh<2.2
    wet=(g<.75)
    c[open_&(l<.27)]=1
    c[open_&(l>=.27)&(s>.09)]=2
    c[open_&(l>=.27)&(s<=.09)]=3
    c[open_&wet&(l>=.2)&(s<.09)&(hh<.8)]=4
    c[(hh>=.8)&(hh<3.6)&(l>.3)&(s<.075)&wet]=5
    c[open_&~wet&(l>.42)&(s>.2)&(hh<.25)]=6
    c[(c==2)&wet]=9
    sea=(g<.5)&(hh<.6)&(f(S[3])<58)&(s<.02);sea=nd.binary_opening(sea,iterations=2)
    c[sea]=8;c[sea&(l>.1)&(f(L[0])>34)]=7
    return c
def shrink(c):
    """Two metre squares, the commonest of the four."""
    n=c.shape[0]//2;b=c.reshape(n,2,n,2).transpose(0,2,1,3).reshape(n,n,4);b.sort(-1);return np.where(b[...,1]==b[...,2],b[...,1],b[...,2])
def pack(i,j,out):
    A=layers(i,j);r,c,t,w,k=trees(*A,(i,j));cv=shrink(cover(*A)[PAD:-PAD,PAD:-PAD])
    r,c=r-PAD,c-PAD;m=(r>=0)&(r<SIDE)&(c>=0)&(c<SIDE);r,c,t,w,k=r[m],c[m],t[m],w[m],k[m]
    pos=r*SIDE+c;gap=np.diff(pos,prepend=-1);z=(gap-1)//255;g=bytearray()
    for a,b in zip(z.tolist(),gap.tolist()):g+=bytes(a);g.append(b-255*a)
    shape=np.rint(t-3).clip(0,31).astype('u1')|(np.rint((w-3)/1.5).clip(0,7).astype('u1')<<5)
    run=cv.ravel();e=np.flatnonzero(np.diff(run))+1;st=np.r_[0,e];n=np.diff(np.r_[st,run.size]);R=bytearray()
    for v,q in zip(run[st].tolist(),n.tolist()):
        while q>0:a=min(q,4096);R+=struct.pack('<H',v<<12|(a-1));q-=a
    R=np.frombuffer(bytes(R),'u1').reshape(-1,2)
    raw=struct.pack('<4siiIII',b'KWW1',i*SIDE,j*SIDE,len(r),len(g),len(R))+bytes(g)+shape.tobytes()+k.astype('u1').tobytes()+R[:,0].tobytes()+R[:,1].tobytes()
    zz=gzip.compress(raw,9,mtime=0);os.makedirs(out,exist_ok=True);open(f'{out}/{i}_{j}.bin','wb').write(zz)
    a=len(gzip.compress(raw[:24+len(g)+2*len(r)],9));print(i,j,'trees',len(r),'KB',len(zz)//1024,'of which trees',a//1024)
if __name__=='__main__' and sys.argv[1]=='pack':pack(int(sys.argv[2]),int(sys.argv[3]),sys.argv[4])
elif __name__=='__main__':
    i,j=int(sys.argv[1]),int(sys.argv[2]);A=layers(i,j);r,c,t,w,k=trees(*A,(i,j));cv=cover(*A)
    print('trees',len(r),'dead',int((k==6).sum()),{NAME[q]:round(float((k==q+16).mean()),2) for q in range(16) if (k==q+16).any()});print({COVER[q]:'%.0f ha'%((cv==q).sum()/1e4) for q in range(8)})
    if len(sys.argv)>3:
        from PIL import Image,ImageDraw
        x0,z0,n=map(int,sys.argv[3].split(','));x0-=i*SIDE-PAD;z0-=j*SIDE-PAD;K=1000//n if n<1000 else 1
        a=np.clip(A[0][:3,z0:z0+n,x0:x0+n].transpose(1,2,0)*1.25,0,255).astype('u1');im=Image.fromarray(a).resize((n*K,n*K),Image.LANCZOS)
        P=np.array([[40,60,40],[235,190,180],[20,120,90],[150,90,60],[215,200,120],[120,150,60],[140,220,110],[90,60,160],[80,80,80]],'u1')
        b=Image.fromarray(P[cv[z0:z0+n,x0:x0+n]]).resize((n*K,n*K),0);d=ImageDraw.Draw(b);C={6:(250,250,250),16:(20,150,60),19:(10,70,70),23:(30,110,110),24:(90,140,20),27:(120,220,140),28:(60,190,60),31:(190,220,90),17:(255,255,190),25:(255,235,90),22:(240,110,60),18:(230,150,40),21:(220,190,60),26:(150,70,30),30:(170,130,200)}
        for y,x,q,ww in zip(r,c,k,w):
            if z0<=y<z0+n and x0<=x<x0+n:e=max(1,ww*.3)*K;d.ellipse([(x-x0)*K-e,(y-z0)*K-e,(x-x0)*K+e,(y-z0)*K+e],fill=C[q],outline=(0,0,0))
        o=Image.new('RGB',(2*n*K+10,n*K),'white');o.paste(im,(0,0));o.paste(b,(n*K+10,0));o.save('look.jpg',quality=88)
