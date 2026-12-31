"""The open aerial pictures and the metre height grids, a sheet of 2304 m at a time with 8 m to spare."""
import os,sys,json,time,urllib.request,numpy as np,rasterio
from concurrent.futures import ThreadPoolExecutor
from rasterio.io import MemoryFile
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT
from rasterio.enums import Resampling
SIDE=2304;PAD=8;W=SIDE+2*PAD
SVC='https://ws.geoservices.lrc.gov.on.ca/arcgis5/rest/services/AerialImagery/'
# spring without leaves and summer; an older leafless spring, which the north-east never had, and an older summer for the west
KIND={'spring':'GEO_Imagery_Data_Service_2018to2022','summer':'FRI_Imagery_T2','bare':'GEO_Imagery_Data_Service_2013to2017','leaf':'FRI_T1_OrthoImagery_UTM_Zone_17'}
def need(i,j,k):
    return i<=-16 if k=='leaf' else not(j<3 and i>=12 or -4<j<3 and i>4) if k=='bare' else True
def picture(i,j,k):
    f=f'img/{i}_{j}.{k}.npy'
    if os.path.exists(f):return
    x0=584000+i*SIDE-PAD;y1=5122000-j*SIDE+PAD
    u=f'{SVC}{KIND[k]}/ImageServer/exportImage?bbox={x0},{y1-W},{x0+W},{y1}&bboxSR=26917&imageSR=26917&size={W},{W}&format=tiff&f=image&bandIds=0,1,2,3&interpolation=RSP_BilinearInterpolation'
    for a in range(5):
        try:
            b=urllib.request.urlopen(u,timeout=120).read()
            with MemoryFile(b) as m,m.open() as d:p=d.read()
            assert p.shape==(4,W,W);break
        except Exception as e:
            err=e;time.sleep(5*(a+1))
    else:print('no',i,j,k,err,flush=True);return
    np.save(f[:-4]+'.part.npy',p.astype('u1'));os.replace(f[:-4]+'.part.npy',f)
B='https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/'
PROJ=['NRCAN-Lake_Nipissing_2020_2-1m','ON-SPL_ON_West_Nipissing_UTM17_2020-1m','ON-SPL_ON_Espanola_UTM17_2021-1m','ON-SPL_ON_Parry_Sound_UTM17_2019-1m','ON-SPL_ON_Greater_Sudbury_UTM17_2022-1m']
def height(i,j):
    f=f'img/{i}_{j}.tall.npy'
    if os.path.exists(f):return
    t=from_origin(584000+i*SIDE-PAD,5122000-j*SIDE+PAD,1,1);out=np.full((W,W),np.nan,'f4');low=out.copy()
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',AWS_NO_SIGN_REQUEST='YES',GDAL_HTTP_MAX_RETRY=4,GDAL_HTTP_RETRY_DELAY=2):
        for p in PROJ:
            g=[]
            for k in ('dtm','dsm'):
                with rasterio.open(B+p+'-'+k+'.tif') as d,WarpedVRT(d,crs='EPSG:26917',transform=t,width=W,height=W,resampling=Resampling.bilinear,src_nodata=-32767,nodata=-32767) as v:g.append(v.read(1,masked=True).filled(np.nan))
            m=~np.isfinite(out)&np.isfinite(g[0])&np.isfinite(g[1]);out[m]=(g[1]-g[0])[m];low[m]=g[0][m]
            if np.isfinite(out).mean()>.999:break
    q=np.stack([np.nan_to_num(np.clip(out,0,50))*20,(np.nan_to_num(low,nan=100)-100)*50]).astype('u2');np.save(f[:-4]+'.part.npy',q);os.replace(f[:-4]+'.part.npy',f)
def job(a):
    try:
        (height if a[2]=='tall' else picture)(*(a[:2] if a[2]=='tall' else a))
    except Exception as e:print('no',a,e,flush=True)
if __name__=='__main__':
    import re
    S=[tuple(map(int,m)) for m in re.findall(r'\[(-?\d+),\s*(-?\d+)',open(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))+'/shared/inlandIndex.js').read())];print(len(S),'sheets',flush=True)
    if len(sys.argv)>1:S=S[:int(sys.argv[1])]
    os.makedirs('img',exist_ok=True);t0=time.time()
    with ThreadPoolExecutor(6) as A,ThreadPoolExecutor(2) as H:
        q=[A.submit(job,(i,j,k)) for k in KIND for i,j in S if need(i,j,k)]+[H.submit(job,(i,j,'tall')) for i,j in S]
        for n,f in enumerate(q):
            f.result()
            if n%40==0:print(n,'/',len(q),round(time.time()-t0),'s',flush=True)
    print('done',round(time.time()-t0))
