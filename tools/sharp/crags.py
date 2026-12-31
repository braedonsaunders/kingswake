"""Walls, ledges and the true waterline, every half metre, from the raw laser returns.
   crags.py cells i j ...        the rebuilt surface and the squares that need it (after crags.mjs edge)
   crags.py pack out i j ...     the files (after crags.mjs base)"""
import sys,os,gzip,struct,numpy as np
from scipy import ndimage as nd
from scipy.fft import dctn,idctn
import rock
from seen import seen
SIDE=2304;N=SIDE//8+1;M=N*16;PAD=8
up=lambda a,k:nd.zoom(a,k,order=1,grid_mode=False)
def fine(a,step,off,n=M):
    """Bilinear samples every half metre of a grid with one sample every step metres, off metres in."""
    t=(np.arange(n)*.5+off)/step;i=np.minimum(t.astype(int),a.shape[0]-2);f=(t-i).astype('f4')
    b=a[i]*(1-f)[:,None]+a[i+1]*f[:,None];return (b[:,i]*(1-f)+b[:,i+1]*f).astype('f4')
def waters(i,j,H):
    """The charted outline, the ponds, and where a river stands above the lake."""
    e=np.fromfile(f'crag/{i}_{j}.edge','i1').reshape(2,1157,1157);P=fine(e[0].astype('f4')/3,2,0);pond=fine(e[1].astype('f4'),2,0)
    # Such a river is still water in the game. There the chart is right and the laser is not asked.
    m=(P<0)[::4,::4].astype('f4');k=nd.uniform_filter(m,51,mode='nearest');calm=nd.uniform_filter(m*(H[::4,::4]<.3),51,mode='nearest')
    return P,pond,np.repeat(np.repeat((k>1e-4)&(calm<.3*k),4,0),4,1)[:M,:M]
def cells(i,j):
    X,Z=i*SIDE,j*SIDE;A=np.zeros((M,M),'f4');W=np.zeros((M,M),'f4');step=584
    for z in range(0,SIDE+8,step):
        for x in range(0,SIDE+8,step):
            w=min(step,SIDE+8-x);h=min(step,SIDE+8-z);r=rock.surface(X+x,Z+z,w,h)
            if r is None:continue
            a,k,c=r;s=np.s_[z*2:(z+h)*2,x*2:(x+w)*2];A[s]=a[:-1,:-1];W[s]=c[:-1,:-1]
    # the metre grid is cell centred and starts eight metres outside the sheet
    q=np.load(f'img/{i}_{j}.tall.npy')[1];hole=q==0;g=q/50+100-195.63
    if hole.any():g=g[tuple(nd.distance_transform_edt(hole,return_distances=False,return_indices=True))] if not hole.all() else g*0+9
    H=fine(g.astype('f4'),1,PAD-.5);H+=(A-H)*W
    # The French River falls in steps. The game has one water, and measures each bank from the pool beside it.
    a=np.load('shift.npy',mmap_mode='r');u=((np.arange(M)*.5+Z)/32+720-.5).clip(0,a.shape[0]-1),((np.arange(M)*.5+X)/32+1656-.5).clip(0,a.shape[1]-1)
    if (a[int(u[0][0]):int(u[0][-1])+2,int(u[1][0]):int(u[1][-1])+2]!=0).any():
        b=np.array(a[int(u[0][0]):int(u[0][-1])+2,int(u[1][0]):int(u[1][-1])+2]);H-=nd.map_coordinates(b,np.meshgrid(u[0]-int(u[0][0]),u[1]-int(u[1][0]),indexing='ij'),order=1,mode='nearest').astype('f4')
    P,pond,river=waters(i,j,H)
    # Dark water sends no light back and the grids bridge it with slopes. Where the chart and both flights have water, it is water.
    m=np.repeat(np.repeat(seen(i,j)[PAD:],2,0),2,1)[:M];m=np.pad(m[:,2*PAD:2*PAD+M],((0,M-len(m)),(0,max(0,M-(m.shape[1]-2*PAD)))),mode='edge')&(P<-1)&~river;H=np.where(m,np.minimum(H,0),H)
    S=None;far=P>=39
    if (~far).any():
        wet=nd.binary_opening(H<.07,np.ones((3,3)));seed=nd.binary_erosion(P<0,iterations=16,border_value=1)&(P<0)
        lab,_=nd.label(wet);k=np.unique(lab[seed&wet]);wet=np.isin(lab,k[k>0])
        # the chart has the last word away from its own shore, and where the laser saw no lake
        wet|=(P<=-39)&(H<.45)
        # a flat sheet a few centimetres up, on charted water, is the lake on a day it stood higher
        wet|=(P<-1)&(H<.35)&nd.binary_dilation(nd.maximum_filter(H,9)-nd.minimum_filter(H,9)<.05,iterations=4)
        d=nd.distance_transform_edt(~wet)*.5-nd.distance_transform_edt(wet)*.5
        d=np.clip(nd.gaussian_filter(np.clip(d,-60,60).astype('f4'),1.),-60,60)
        off=d-P
        # ground that plainly stands above the lake is land, whatever the chart says
        dry=nd.gaussian_filter((nd.minimum_filter(H,5)>.45).astype('f4'),2)
        S=P+off*np.maximum(np.clip((38-np.abs(off))/12,0,1),np.where(P<0,np.clip(dry*1.6,0,1),0));S[far&(d>0)]=np.maximum(S,20)[far&(d>0)]
        # how steeply the bank goes in, carried out over the water
        M3=nd.maximum_filter(H,9);land=S>0
        if land.any() and not land.all():
            at=nd.distance_transform_edt(~land,return_distances=False,return_indices=True);slope=np.clip(M3[tuple(at)]/2.6,.1,2.2);slope=nd.gaussian_filter(slope,3)
        else:slope=np.full(S.shape,.2,'f4')
        T=np.where(land,np.maximum(H,.05+.16*np.minimum(S,.6)+.02*np.minimum(S,4)),np.minimum(np.maximum(S*slope,-1.1-.42*np.minimum(-S,3)),-.05-.3*np.minimum(-S,.5)))
        hold=np.clip((-S-4)/10,0,1);hold=hold*hold*(3-2*hold)           # nought where the shape is ours, one where the chart's bed takes over
        w=np.where(land,np.maximum(np.maximum(W,np.clip((14-S)/6,0,1)),np.clip((8-P)/5,0,1)),1-hold)
        w[(P<=-39)&(S<0)|(P>=39)&(S<0)]=0
        S[river]=P[river];w[river&(P<1)]=0
        R=(np.abs(S)<13)|(np.abs(P)<13)|((S<0)!=(P<0));R&=(np.abs(P)<39)|(S>0)&(P<0);R&=~river
    else:T,w=H,W;S=np.full((M,M),39,'f4');R=np.zeros((M,M),bool)
    w=w*np.clip(1-pond*1.5,0,1)                                          # and a pond keeps its bed
    R=nd.maximum_filter(R[::4,::4],3)[:N*4,:N*4]                         # every two metres
    rim=np.zeros((148,148),bool);r=np.argwhere(R)//8;rim[r[:,0],r[:,1]]=1;rim=rim[:145,:145]
    if not rim.any():rim[:]=0
    B=w.reshape(N,16,N,16).max((1,3))>.02
    np.savez(f'crag/{i}_{j}.npz',T=T,w=w,S=S[::4,::4],rim=rim,shore=(np.abs(S)<13).reshape(N,16,N,16).any((1,3)))
    c=np.argwhere(B).astype('<i4');c.tofile(f'crag/{i}_{j}.cells');print(i,j,'squares',len(c),'rim',int(rim.sum()),flush=True)
u_,v_=np.mgrid[:16,:16];ORDER=np.lexsort((u_.ravel(),(u_+v_).ravel()));STEP=.35*(1+np.sqrt((u_**2+v_**2).ravel()[ORDER])/22)
def waved(D):
    C=dctn(D,axes=(1,2),norm='ortho').reshape(-1,256)[:,ORDER];Q=np.sign(C)*np.floor(np.abs(C)/STEP+.4);Q[:,255]=0
    A=np.abs(Q);A=np.where(A>100,np.minimum(127,100+np.rint((A-100)/16)),A);V=np.where(A>100,100+(A-100)*16,A)*np.sign(Q);return (A*np.sign(Q)).astype('i1'),V
def pack(i,j,out):
    """Each square is kept like a square of a photograph: how much of each wave it holds."""
    d=np.load(f'crag/{i}_{j}.npz');T,w,S,rim=(d[k] for k in('T','w','S','rim'));c=np.fromfile(f'crag/{i}_{j}.cells','<i4').reshape(-1,2)
    b=np.fromfile(f'crag/{i}_{j}.base','<f4').reshape(-1,16,16)
    assert len(b)==len(c) and os.path.getmtime(f'crag/{i}_{j}.base')>=os.path.getmtime(f'crag/{i}_{j}.cells'),'run crags.mjs base first'
    n=np.zeros(N*N,'u1');body=[];worst=0;err=[]
    if len(c):
        D=np.stack([(T[s]-h)*w[s] for (r,q),h in zip(c,b) for s in (np.s_[r*16:r*16+16,q*16:q*16+16],)]);D[~np.isfinite(D)]=0;D=np.clip(D,-11,11)
        Q,V=waved(D)
        R=np.zeros(V.shape);R[:,ORDER]=V*STEP;err=np.abs(idctn(R.reshape(-1,16,16),axes=(1,2),norm='ortho')-D)
        k=np.where(Q!=0,np.arange(1,257),0).max(1);n[c[:,0]*N+c[:,1]]=k;body=[q[:e].tobytes() for q,e in zip(Q,k) if e]
    s=np.zeros((580,580),'f4');t=S[::2,::2];m=min(580,t.shape[0]);s[:m,:m]=t[:m,:m];s[m:]=s[m-1];s[:,m:]=s[:,m-1:m]
    f=np.rint(np.clip(s*4,-60,60)).astype(int).reshape(145,4,145,4).transpose(0,2,1,3)[rim].reshape(-1,16);f[:,1:]-=f[:,:-1].copy();f=f.astype('i1')
    raw=struct.pack('<4siiI',b'KWC3',i*SIDE,j*SIDE,len(f))+n.tobytes()+np.packbits(rim.ravel(),bitorder='little').tobytes()+b''.join(body)+f.T.tobytes()
    z=gzip.compress(raw,9,mtime=0);os.makedirs(out,exist_ok=True);path=f'{out}/{i}_{j}.bin'
    if len(body) or len(f):open(path,'wb').write(z)
    print(i,j,'squares',len(body),'KB',len(z)//1024,'rim KB',len(gzip.compress(f.T.tobytes()))//1024,'error cm rms %.1f 99.9%% %.0f most %.0f'%tuple(100*np.array([np.sqrt((err**2).mean()),np.percentile(err,99.9),err.max()])) if len(c) else '',flush=True)
def mend(i,j,out):
    """Give a file made before that rule its rivers and ponds back."""
    path=f'{out}/{i}_{j}.bin'
    if not os.path.exists(path):return
    b=gzip.decompress(open(path,'rb').read());R=struct.unpack_from('<I',b,12)[0];at=16;n=np.frombuffer(b,'u1',N*N,at);at+=N*N;flag=np.frombuffer(b,'u1',(145*145+7)//8,at);at+=len(flag)
    q=np.load(f'img/{i}_{j}.tall.npy')[1];H=fine((np.where(q==0,99*50,q)/50+100-195.63).astype('f4'),1,PAD-.5);P,pond,river=waters(i,j,H)
    F=np.where(river&(P<1),0,np.clip(1-pond*1.5,0,1)).astype('f4').reshape(N,16,N,16).transpose(0,2,1,3).reshape(-1,16,16)
    size=n.astype(int);start=at+np.r_[0,np.cumsum(size)[:-1]];end=at+size.sum();k=np.flatnonzero((size>0)&(F.min((1,2))<1))
    body=[b[s:s+z] for s,z in zip(start,size)];n=n.copy();rim=np.unpackbits(flag,bitorder='little')[:145*145].astype(bool);f=np.frombuffer(b,'i1',16*R,end).reshape(16,R).T
    if len(k):
        Q=np.zeros((len(k),256));
        for a,c in enumerate(k):Q[a,:size[c]]=np.frombuffer(body[c],'i1')
        A=np.abs(Q);C=np.zeros_like(Q);C[:,ORDER]=np.where(A>100,100+(A-100)*16,A)*np.sign(Q)*STEP;D=idctn(C.reshape(-1,16,16),axes=(1,2),norm='ortho')*F[k]
        Q,_=waved(D);m=np.where(Q!=0,np.arange(1,257),0).max(1);n[k]=m
        for a,c in enumerate(k):body[c]=Q[a,:m[a]].tobytes()
    wet=np.zeros((145*16*2,)*2,bool);wet[:M,:M]=river;wet=wet.reshape(145,32,145,32).any((1,3)).ravel();gone=rim&wet;f=f[~wet[rim]];rim=rim&~wet
    raw=b[:12]+struct.pack('<I',len(f))+n.tobytes()+np.packbits(rim,bitorder='little').tobytes()+b''.join(body)+f.T.tobytes()
    open(path,'wb').write(gzip.compress(raw,9,mtime=0));print(i,j,'squares mended',len(k),'rims dropped',int(gone.sum()),flush=True)
if __name__=='__main__':
    if sys.argv[1]=='cells':
        for k in range(2,len(sys.argv),2):cells(int(sys.argv[k]),int(sys.argv[k+1]))
    elif sys.argv[1]=='mend':
        for k in range(3,len(sys.argv),2):mend(int(sys.argv[k]),int(sys.argv[k+1]),sys.argv[2])
    else:
        for k in range(3,len(sys.argv),2):pack(int(sys.argv[k]),int(sys.argv[k+1]),sys.argv[2])
