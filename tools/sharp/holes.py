"""Where no raw points are open, the metre grid of the bare ground stands in for them: one return a metre."""
import os,json,numpy as np
from scipy import ndimage as nd
SIDE=2304;PAD=8
def one(X,Z):
    name=f'raw/{X}_{Z}.npz'
    if os.path.exists(name):return 1
    A=np.zeros((1000,1000),'f4')
    for i in range(X//SIDE,(X+999)//SIDE+1):
        for j in range(Z//SIDE,(Z+999)//SIDE+1):
            if (i,j) not in S:continue
            f=f'img/{i}_{j}.tall.npy'
            if not os.path.exists(f):return 0
            q=np.load(f,mmap_mode='r')[1];x0,z0=i*SIDE,j*SIDE
            a,b=max(X,x0),min(X+1000,x0+SIDE);c,d=max(Z,z0),min(Z+1000,z0+SIDE)
            A[c-Z:d-Z,a-X:b-X]=q[c-z0+PAD:d-z0+PAD,a-x0+PAD:b-x0+PAD]
    ok=A>0;y=A/50+100;hi=nd.maximum_filter(np.where(ok,y,-1e4),7);lo=nd.minimum_filter(np.where(ok,y,1e4),7)
    m=ok&(hi-lo>.45)&(y>150);r,c=np.nonzero(m)
    q=np.stack([c*50+25,r*50+25,np.rint((y[m]-150)*50)]).astype('<u2');o=np.argsort((q[1].astype('i8')//400)*2500+(q[0]//400)*50,kind='stable')
    np.savez_compressed(name[:-4]+'.part.npz',q=q[:,o],g=np.packbits(np.ones(len(o),bool)));os.replace(name[:-4]+'.part.npz',name);print(X,Z,len(o),flush=True);return 1
import re
S={tuple(map(int,m)) for m in re.findall(r'\[(-?\d+),\s*(-?\d+)',open(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/shared/inlandIndex.js').read())}
have={(t[3],t[4]) for t in json.load(open('tiles.json'))}
L=sorted({(X,Z) for i,j in S for X in range((i*SIDE-12)//1000*1000,i*SIDE+SIDE+12,1000) for Z in range((j*SIDE-12)//1000*1000,j*SIDE+SIDE+12,1000)}-have);print(sum(one(*t) for t in L),'/',len(L))
