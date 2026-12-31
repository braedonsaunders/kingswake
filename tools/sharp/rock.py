"""Rebuild the rock surface at half a metre from the raw points, keeping walls as walls."""
import numpy as np
from scipy import ndimage as nd
from scipy.spatial import cKDTree
S=.5
def load(x0,z0,x1,z1):
    """All kept points in a rectangle, metres in the game, heights above the lake."""
    P=[];G=[]
    for X in range(int(np.floor(x0/1000))*1000,int(np.ceil(x1/1000))*1000,1000):
        for Z in range(int(np.floor(z0/1000))*1000,int(np.ceil(z1/1000))*1000,1000):
            try:d=np.load(f'raw/{X}_{Z}.npz')
            except FileNotFoundError:continue
            q=d['q'].astype('f4')/50;g=np.unpackbits(d['g'])[:q.shape[1]].astype(bool)
            x,z,y=q[0]+X,q[1]+Z,q[2]+150-195.63;m=(x>=x0)&(x<x1)&(z>=z0)&(z<z1);P.append(np.c_[x[m],z[m],y[m]]);G.append(g[m])
    return (np.vstack(P),np.concatenate(G)) if P else (np.zeros((0,3)),np.zeros(0,bool))
def grow(P,g,rounds=4,reach=.62):
    """The classifier drops the returns on a wall. Take back those that hang
    together with the ground in three dimensions, between its foot and its brow."""
    g=g.copy();rest=np.flatnonzero(~g)
    base=cKDTree(P[g,:2]);k=base.query(P[rest,:2],k=8,distance_upper_bound=3)[1]
    Y=np.r_[P[g,2],np.nan][k];lo,hi=np.nanmin(np.where(np.isnan(Y),1e9,Y),1),np.nanmax(np.where(np.isnan(Y),-1e9,Y),1)
    y=P[rest,2];cand=rest[(hi-lo>.7)&(y>lo+.1)&(y<hi+.12)]
    W=P*[1,1,.75]
    for _ in range(rounds):
        if not len(cand):break
        t=cKDTree(W[g]);n=t.query_ball_point(W[cand],reach,return_length=True);take=n>=2
        if not take.any():break
        g[cand[take]]=True;cand=cand[~take]
    return g
def surface(x0,z0,w,h,base=None,pad=12):
    """w by h metres. Samples lie at the corners of half metre squares."""
    P,g=load(x0-pad,z0-pad,x0+w+pad,z0+h+pad)
    if g.sum()<400:return None
    g=grow(P,g);P=P[g]
    nx,nz=int((w+2*pad)/S)+1,int((h+2*pad)/S)+1
    # median by cell round each sample
    i=np.rint((P[:,0]-x0+pad)/S).astype(int);j=np.rint((P[:,1]-z0+pad)/S).astype(int)
    ok=(i>=0)&(i<nx)&(j>=0)&(j<nz);i,j,y=i[ok],j[ok],P[ok,2]
    o=np.lexsort((y,j*nx+i));k=(j*nx+i)[o];y=y[o];u,s,c=np.unique(k,return_index=True,return_counts=True)
    v=np.full(nx*nz,np.nan);v[u]=y[s+c//2];wide=np.zeros(nx*nz);wide[u]=y[s+c-1]-y[s]
    v=v.reshape(nz,nx);known=np.isfinite(v)
    # fill: linear between the points, then let steep fillings fall into a step
    jj,ii=np.nonzero(known)
    from scipy.interpolate import LinearNDInterpolator
    if len(ii)<50:return None
    f=LinearNDInterpolator(np.c_[ii,jj],v[known])
    J,I=np.mgrid[:nz,:nx];a=np.where(known,v,0.);a[~known]=f(I[~known],J[~known])
    near=nd.distance_transform_edt(~np.isfinite(a),return_distances=False,return_indices=True);a=a[tuple(near)]
    a=shock(a,known)
    # sure within a metre and a half of a return, gone at three and a half
    c=np.clip((3.5-nd.distance_transform_edt(~known)*S)/2,0,1)
    # and only where there is relief to speak of
    r=nd.maximum_filter(a,9)-nd.minimum_filter(a,9)
    c*=np.clip(nd.gaussian_filter(np.clip((nd.maximum_filter(r,7)-.35)/.35,0,1),3),0,1)
    p=int(pad/S);return a[p:nz-p,p:nx-p],known[p:nz-p,p:nx-p],c[p:nz-p,p:nx-p]
def shock(a,known,rounds=14):
    """Coherence shock filter: a ramp steeper than about 35 degrees moves toward its own brow or foot."""
    fixed=a.copy();
    for r in range(rounds):
        s=nd.gaussian_filter(a,1.1);gy,gx=np.gradient(s,S);g=np.hypot(gx,gy)+1e-6
        ux,uy=gx/g,gy/g
        syy,sxy=np.gradient(gy,S);_,sxx=np.gradient(gx,S)
        L=ux*ux*sxx+2*ux*uy*sxy+uy*uy*syy                       # second derivative up the slope
        hi,lo=nd.maximum_filter(a,3),nd.minimum_filter(a,3)
        w=np.clip((g-.55)/.6,0,1)*np.clip(np.abs(L)/.35,0,1)
        t=np.where(L<0,hi,lo)
        n=a+.32*w*(t-a)
        # a return keeps its own height, give or take the noise of the survey
        n=np.where(known,np.clip(n,fixed-.12,fixed+.12),n);a=n
    # rest the flat ground: noise of the instrument, not relief
    q=nd.gaussian_filter(a,1.);rough=nd.generic_filter if 0 else None
    r=nd.maximum_filter(a,5)-nd.minimum_filter(a,5);k=np.clip((r-.25)/.45,0,1)
    # a brow that crosses the grid slantwise must not come out as teeth
    # so smooth along it, and only along it
    a=q*(1-k)+a*k
    for r in range(3):
        s=nd.gaussian_filter(a,.8);gy,gx=np.gradient(s)
        xx,yy,xy=(nd.gaussian_filter(t,1.8) for t in (gx*gx,gy*gy,gx*gy))
        th=.5*np.arctan2(2*xy,xx-yy);tx,ty=-np.sin(th),np.cos(th)
        sure=np.clip((np.sqrt(xx+yy)/S-.35)/.4,0,1)*np.sqrt((xx-yy)**2+4*xy**2)/(xx+yy+1e-9)
        J,I=np.mgrid[:a.shape[0],:a.shape[1]].astype('f4')
        t=sum(w*nd.map_coordinates(a,[J+d*ty,I+d*tx],order=1,mode='nearest') for d,w in((-2,.12),(-1,.23),(0,.3),(1,.23),(2,.12)))
        a=a+sure*(t-a)
    return a
