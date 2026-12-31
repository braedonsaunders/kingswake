"""How far the game's one water lies from the true level of each pool, everywhere, from the ground both know.
The French River falls in steps; the game measures its banks from the pool beside them. Written as shift.npy,
metres to take from a true height, every 32 m."""
import os,sys,numpy as np
from scipy import ndimage as nd
W0,N0,NX,NZ=-23,-10,50,20
D=np.full((NZ*72,NX*72),np.nan,'f4');E=np.full((NZ*288,NX*288),np.nan,'f4')
for f in os.listdir('low'):
    s=f[:-3];i,j=map(int,s.split('_'));t=f'img/{s}.tall.npy'
    if not os.path.exists(t):continue
    L=np.fromfile('low/'+f,'f4').reshape(292,292)[2:-2,2:-2];q=np.load(t)[1][8:-8,8:-8];g=(q/50+100-195.63).astype('f4').reshape(288,8,288,8)
    H=np.median(g.transpose(0,2,1,3).reshape(288,288,64),2);ok=(g.max((1,3))-g.min((1,3))<1.5)&(q.reshape(288,8,288,8).min((1,3))>0)&(L>.4)
    d=np.where(ok,H-L,np.nan);E[(j-N0)*288:(j-N0+1)*288,(i-W0)*288:(i-W0+1)*288]=d
    b=d.reshape(72,4,72,4).transpose(0,2,1,3).reshape(72,72,16);n=np.isfinite(b).sum(2)
    with np.errstate(all='ignore'):
        import warnings;warnings.simplefilter('ignore');m=np.nanmedian(b,2)
    D[(j-N0)*72:(j-N0+1)*72,(i-W0)*72:(i-W0+1)*72]=np.where(n>=3,m,np.nan)
P=np.pad(D,2,constant_values=np.nan);V=np.lib.stride_tricks.sliding_window_view(P,(5,5)).reshape(*D.shape,25);M=np.nanmedian(V,2);k=np.isfinite(M)
M=M[tuple(nd.distance_transform_edt(~k,return_distances=False,return_indices=True))]
# most of the country has none: only a wide shift is a pool's
big=nd.binary_opening(np.abs(M)>.3,np.ones((5,5)));big&=M<0;lab,n=nd.label(nd.binary_dilation(big,iterations=8));low=nd.minimum(M,lab,range(1,n+1));size=nd.sum(big&(M<-1.5),lab,range(1,n+1))
keep=np.isin(lab,[a+1 for a,v in enumerate(size) if v>500]);M=np.where(keep,np.minimum(M,0),0);M=nd.grey_opening(M,(13,13));M=nd.gaussian_filter(M,1.)
np.save('shift.npy',M.astype('f4'));print('areas',[(int(v)) for v in size if v>400],'sheets',len({(b//72+W0,a//72+N0) for a,b in np.argwhere(np.abs(M)>.15)}))
up=nd.zoom(M,4,order=1,grid_mode=True,mode='nearest');r=E-up;m=np.isfinite(r)&(np.abs(up)>.3)
print('left over where shifted',np.percentile(r[m],[1,5,25,50,75,95,99]).round(2),'elsewhere',np.percentile(r[np.isfinite(r)&(np.abs(up)<=.3)],[1,5,25,50,75,95,99]).round(2))
import json;json.dump(sorted({(int(b//72+W0),int(a//72+N0)) for a,b in np.argwhere(np.abs(M)>.05)}),open('shifted.json','w'))
