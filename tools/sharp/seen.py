"""Open water as both flights saw it, a metre a square: dark in the near infrared, and flat."""
import os,numpy as np
from scipy import ndimage as nd
def seen(i,j):
    dark=None
    for k,b in(('spring',3),('summer',0),('leaf',0)):
        f=f'img/{i}_{j}.{k}.npy'
        if not os.path.exists(f):continue
        a=np.load(f).astype('f4');none=a.max(0)==0;m=nd.uniform_filter(a[b],3)<48
        dark=np.where(none,2,m) if dark is None else np.where(none,dark,np.where(dark==2,m,dark*m))
        if k=='summer' and not none.any():break
    dark=(dark==1)&(nd.maximum_filter(np.load(f'img/{i}_{j}.tall.npy')[0],3)<20)
    dark=nd.binary_opening(dark,np.ones((3,3)));lab,n=nd.label(dark);size=np.bincount(lab.ravel());return dark&(size[lab]>400)
