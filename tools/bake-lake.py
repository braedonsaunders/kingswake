"""Prepare the real Lake Nipissing scene. Offline authoring tool only.

Run with a scratch directory to cache the downloaded polygon and DEM window.
Requires NumPy, SciPy, pyproj, rasterio and shapely. See docs/geography.md.
"""
from pathlib import Path
import gzip, struct, sys, urllib.request
import numpy as np
import pyproj, rasterio, shapely
from rasterio.transform import from_origin
from rasterio.warp import reproject, Resampling
from rasterio.features import rasterize
from scipy.ndimage import distance_transform_edt
from depths import lake_bed

root=Path(sys.argv[1])
root.mkdir(exist_ok=True,parents=True)
out=Path(__file__).resolve().parent.parent/'public'/'lake'
out.mkdir(exist_ok=True,parents=True)
poly=root/'nipissing.json'
tif=root/'elevation.tif'
origin=(584000,5122000)
width,height,step=5120,2304,20
utm='EPSG:32617'
if not poly.exists():
    urllib.request.urlretrieve('https://services.arcgis.com/wjcPoefzjpzCgffS/ArcGIS/rest/services/Ontario_Waterbodies/FeatureServer/0/query?objectIds=813449&f=geojson&outSR=4326&outFields=OBJECTID,OGF_ID,OFFICIAL_NAME_LABEL,SYSTEM_CALCULATED_AREA&returnGeometry=true&geometryPrecision=7',poly)
if not tif.exists():
    url='https://canelevation-dem.s3.ca-central-1.amazonaws.com/mrdem-30/mrdem-30-dtm.tif'
    # Only read the overlapping blocks of the Canada-wide cloud optimized raster.
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_MAX_RETRY='2',GDAL_HTTP_TIMEOUT='40',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif'):
        with rasterio.open('/vsicurl/'+url) as src:
            with rasterio.open(tif,'w',driver='GTiff',dtype='float32',count=1,width=width,height=height,crs=utm,transform=from_origin(532800,5145040,step,step),compress='deflate') as target:
                reproject(rasterio.band(src,1),rasterio.band(target,1),resampling=Resampling.bilinear,num_threads=4,warp_mem_limit=200)
project=pyproj.Transformer.from_crs(4326,utm,always_xy=True)
geo=shapely.from_geojson(poly.read_text()).geoms[0]
lake=shapely.transform(geo,project.transform,interleaved=False)
assert lake.is_valid and len(lake.interiors)==1037 and abs(lake.area-833644956)<400
print('Surveyed area',lake.area,'extent',lake.bounds)
# tools/bake-land.py joins the rivers that lie at the level of the lake.
joined=root/'outline.json'
if joined.exists():
    survey,lake=lake,shapely.from_geojson(joined.read_text())
    assert lake.is_valid and lake.area>survey.area and lake.covers(survey.representative_point())
    print('With its rivers',lake.area,'rings',1+len(lake.interiors))
with rasterio.open(tif) as f:
    dtm=f.read(1)
    wet=rasterize([(lake,1)],dtm.shape,transform=f.transform).astype(bool)
# Leave measured terrain heights alone outside the shoreline transition.
# MRDEM supplies water surface elevations, not bottom soundings.
distance=distance_transform_edt(wet)*step-step*.5
land=np.maximum(.6,dtm-np.median(dtm[wet]))
# Creeks slimmer than a cell still have to read as water from across a bay.
thin=rasterize([(lake,1)],dtm.shape,transform=from_origin(532800,5145040,step,step),all_touched=True).astype(bool)&~wet
# Reed marsh on the shore stands in the lake. See the wetlands of bake-land.py.
marsh=root/'work.npz'
if marsh.exists():
    kind=np.load(marsh)['cls'];close=distance_transform_edt(~wet)*step<1500
    reeds=np.isin(kind,(1,3))&close&(land<2.4)
    land[reeds]=np.minimum(land[reeds],.25)
depth=1.4+np.minimum(13,np.sqrt(np.maximum(0,distance))*.49)
field=np.where(wet,-depth,land)
field[thin]=np.minimum(field[thin],.25)
# The pilot uses distance from shoals to know where a fast turn is
# safe. Keep its clearance grid independent of interpolated depths.
bed=lake_bed(root,lake,wet,depth,distance,532800,5145040,step)
encoded=np.rint(bed*4).astype('<i2')
np.subtract(encoded[:,1:],encoded[:,:-1],out=encoded[:,1:])
# Quarter-metre quantization. Row deltas keep the complete lake small on disk.
heights=np.rint(field*4).astype('<i2')
np.subtract(heights[:,1:],heights[:,:-1],out=heights[:,1:])
rings=[lake.exterior,*lake.interiors]
def local(a,b):
    return round(a-origin[0],2),round(origin[1]-b,2)
with open(out/'shore.tmp','wb') as f:
    with gzip.GzipFile(fileobj=f,mode='wb',compresslevel=6,mtime=0) as b:
        b.write(struct.pack('<5I',1,width,height,step,len(rings)))
        for ring in rings:
            points=np.array([local(x,y) for x,y in ring.coords],dtype='<f4')
            b.write(struct.pack('<I',len(points)))
            b.write(points.tobytes())
        b.write(heights.tobytes())
        b.write(encoded.tobytes())
(out/'shore.tmp').replace(out/'shore.bin')
print('Bytes', (out/'shore.bin').stat().st_size)
