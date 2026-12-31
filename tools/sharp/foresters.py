"""What grows where: Ontario's forest inventory by the stand, and Canada's 30 m forest maps where it has none. Writes fri/ and scanfi/."""
import os,urllib.request
os.makedirs('fri',exist_ok=True);os.makedirs('scanfi',exist_ok=True)
SRC='https://ws.gisetl.lrc.gov.on.ca/fmedatadownload/Packages/7ef7f1e9-6db6-4f56-86d4-cd7f2cb9c82a-'
for z,n in (('nif','NiF'),('suf','SUF'),('fsf','FSF')):
    os.makedirs('fri/'+z,exist_ok=True)
    if not os.path.exists(f'fri/{z}/d.zip'):urllib.request.urlretrieve(SRC+n+'.zip',f'fri/{z}/part');os.replace(f'fri/{z}/part',f'fri/{z}/d.zip')
import pyogrio,glob,collections,zipfile,json,warnings,numpy as np
from rasterio.features import rasterize
from rasterio.transform import from_origin
warnings.filterwarnings('ignore')
X0,Y1,W,H,R=584000-54000,5122000+24000,14752,6000,8
T=from_origin(X0,Y1,R,R);out=np.zeros((H,W),'u2');open_=np.zeros((H,W),'u1');CODE={'WAT':1,'DAL':2,'GRS':3,'ISL':4,'UCL':5,'BSH':6,'RCK':7,'TMS':8,'OMS':9,'FOR':10};stands=[None];kinds=collections.Counter();seen={}
def comp(s):
    d={}
    for k in range(0,len(s)-5,6):
        try:d[s[k:k+3].strip().upper()]=int(s[k+3:k+6])
        except ValueError:return None
    return d if d and 90<=sum(d.values())<=110 else None
for z in ('fsf','suf','nif'):
    p=f'fri/{z}/d.zip';g=[n.split('.gdb/')[0]+'.gdb' for n in zipfile.ZipFile(p).namelist() if '.gdb/' in n][0]
    lay=[n for n,t in pyogrio.list_layers(f'/vsizip/{p}/{g}') if '3D' in n and 'Bound' not in n][0]
    f=pyogrio.raw.read(f'/vsizip/{p}/{g}',layer=lay,columns=['POLYTYPE','OSPCOMP','OHT','OCCLO','PRI_ECO'],bbox=(X0,Y1-H*R,X0+W*R,Y1),force_2d=True)
    import shapely
    P=shapely.from_wkb(f[2]);t,sp,ht,cl,ec=f[3];S=[]
    rasterize([(q,CODE[a]) for q,a in zip(P,t) if a in CODE],out=open_,transform=T)
    print(z,len(P),collections.Counter(t).most_common(9));bad=0
    for q,a,b,h,c,e in zip(P,t,sp,ht,cl,ec):
        if a!='FOR' or not b:continue
        d=comp(b)
        if not d:bad+=1;continue
        k=json.dumps([d,round(float(h or 0)),str(e or '')[:9]],sort_keys=True)
        if k not in seen:seen[k]=len(stands);stands.append(json.loads(k))
        S.append((q,seen[k]));[kinds.update({s:v*q.area/1e6}) for s,v in d.items()]
    print('bad',bad,'sorts',len(stands));rasterize(S,out=out,transform=T,all_touched=False)
np.save('fri/stand.npy',out);np.save('fri/land.npy',open_);json.dump(stands,open('fri/stands.json','w'));print((out>0).mean(),[(k,round(v)) for k,v in kinds.most_common(40)])

# Canada
import rasterio
from rasterio.vrt import WarpedVRT
from rasterio.transform import from_origin
from concurrent.futures import ThreadPoolExecutor
B='/vsicurl/https://ftp.maps.canada.ca/pub/nrcan_rncan/Forests_Foret/SCANFI/v2/SCANFI_'
T32=from_origin(X0,Y1,32,32)
def one(k):
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY=4),rasterio.open(B+k+'_2020_v2_20260119.tif') as d:
        with WarpedVRT(d,crs='EPSG:26917',transform=T32,width=3688,height=1500) as v:a=v.read(1)
        np.save('scanfi/'+k.split('_')[-1]+'.npy',a)
with ThreadPoolExecutor(4) as p:list(p.map(one,['att_closure','att_nfiLandcover']+['spsCC_'+s for s in('balsamFir','blackSpruce','broadleaf','jackPine','otherConiferous','tamarack','whiteRedPine')]))
