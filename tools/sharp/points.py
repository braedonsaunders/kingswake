"""Read the raw laser tiles one by one, keep what a sharp ledge needs, drop the rest.
  points.py list            write tiles.json, nearest the shore first
  points.py run [n] [limit] n workers"""
import sys,os,re,json,time,io,urllib.request,urllib.parse,gzip,struct
import numpy as np
from multiprocessing import Pool
B='https://canelevation-lidar-point-clouds.s3-ca-central-1.amazonaws.com/'
PRE='pointclouds_nuagespoints/NRCAN/Lake_Nipissing_2020_2/'
OUT='raw'
ROOT=os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
def listing():
    tok=None;keys=[]
    while True:
        u=B+'?list-type=2&prefix='+PRE+('&continuation-token='+urllib.parse.quote(tok) if tok else '')
        x=urllib.request.urlopen(u,timeout=30).read().decode()
        keys+=list(zip(re.findall('<Key>([^<]*)',x),map(int,re.findall(r'<Size>(\d+)',x))))
        m=re.search('<NextContinuationToken>([^<]*)',x)
        if not m:break
        tok=m[1]
    return keys
def plan():
    from scipy import ndimage as nd
    f=gzip.open(os.path.join(ROOT,'public/lake/shore.bin')).read()
    _,nx,nz,step,n=struct.unpack_from('<5I',f,0);at=20;P=[]
    for _ in range(n):
        c=struct.unpack_from('<I',f,at)[0];P.append(np.frombuffer(f,'<f4',c*2,at+4).reshape(-1,2));at+=4+8*c
    P=np.vstack(P);out=[]
    shore=np.zeros((60,140),bool)
    g=np.floor(P/1000).astype(int);shore[(g[:,1]+30).clip(0,59),(g[:,0]+70).clip(0,139)]=1
    far=nd.distance_transform_edt(~shore)
    for k,s in listing():
        m=re.search(r'_E(\d{4})_N(\d{5})_',k)
        if not m:continue
        x=int(m[1])*100-584000;z=5122000-int(m[2])*100-1000      # north west corner in the game
        if x+1000<-53012 or x>62220 or z+1000<-23052 or z>23052:continue                     # the squares of the inland survey
        d=float(far[int(np.floor(z/1000))+30,int(np.floor(x/1000))+70])
        out.append((d,k,s,x,z))
    out.sort(key=lambda t:(t[0],t[3],t[4]))
    json.dump(out,open('tiles.json','w'));print(len(out),'tiles',round(sum(t[2] for t in out)/1e9),'GB; on the shore',sum(t[0]<=1 for t in out),round(sum(t[2] for t in out if t[0]<=1)/1e9),'GB')
def one(t):
    import laspy
    from scipy import ndimage as nd
    _,k,size,X,Z=t;name=f'{OUT}/{X}_{Z}.npz'
    if os.path.exists(name):return 0,0,0,0
    t0=time.time()
    for a in range(5):
        try:
            buf=urllib.request.urlopen(B+k,timeout=60).read()
            if len(buf)==size:break
        except Exception as e:
            err=e
        time.sleep(4*(a+1))
    else:return 0,0,-1,0
    t1=time.time()
    l=laspy.read(io.BytesIO(buf));del buf
    c=np.asarray(l.classification);x=np.asarray(l.x)-584000-X;z=5122000-np.asarray(l.y)-Z;y=np.asarray(l.z);del l
    ok=(x>=0)&(x<1000)&(z>=0)&(z<1000)&(c!=7)&(c!=18)&(y>150)&(y<520)
    x,z,y,c=x[ok].astype('f4'),z[ok].astype('f4'),y[ok].astype('f4'),c[ok]
    # treetops at half a metre
    i=np.minimum((z*2).astype(int),1999)*2000+np.minimum((x*2).astype(int),1999)
    top=np.full(4000000,-1,'f4');np.maximum.at(top,i,y)
    # relief of the ground as classified, in metre cells, over seven metres
    g=c==2;j=np.minimum(z.astype(int),999)*1000+np.minimum(x.astype(int),999)
    hi=np.full(1000000,-1e4,'f4');lo=np.full(1000000,1e4,'f4');np.maximum.at(hi,j[g],y[g]);np.minimum.at(lo,j[g],y[g])
    H=nd.maximum_filter(hi.reshape(1000,1000),7);L=nd.minimum_filter(lo.reshape(1000,1000),7)
    keep=(H-L>.45)
    m=keep.ravel()[j]&(g|(y<=H.ravel()[j]+.35))
    q=np.stack([np.rint(x[m]*50),np.rint(z[m]*50),np.rint((y[m]-150)*50)]).astype('<u2');o=np.argsort((q[1].astype('i8')//400)*2500+(q[0]//400)*50,kind='stable')
    tmp=name[:-4]+'.part.npz'
    np.savez_compressed(tmp,q=q[:,o],g=np.packbits(g[m][o]),top=np.rint((np.where(top<0,150,top)-150)*50).astype('<u2').reshape(2000,2000))
    os.replace(tmp,name)
    return size,len(c),int(m.sum()),round(t1-t0,1)
if __name__=='__main__':
    if sys.argv[1]=='list':plan();sys.exit()
    os.nice(10);W=json.load(open('tiles.json'));n=int(sys.argv[2]) if len(sys.argv)>2 else 8;W=W[:int(sys.argv[3])] if len(sys.argv)>3 else W
    t0=time.time();b=0;bad=0
    with Pool(n,maxtasksperchild=20) as p:
        for i,(s,a,m,d) in enumerate(p.imap_unordered(one,W)):
            b+=s;bad+=m<0
            if i<12 or i%25==0:print(i+1,'/',len(W),f'{b/1e9:.1f} GB',f'{time.time()-t0:.0f} s',a,m,d,'bad',bad,flush=True)
    print('done',f'{b/1e9:.1f} GB',f'{time.time()-t0:.0f} s','bad',bad)
