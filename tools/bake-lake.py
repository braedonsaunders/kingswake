"""Prepare the real Lake Nipissing scene. Offline authoring tool only.

Run with a scratch directory to cache the downloaded polygon and DEM window.
Requires NumPy, SciPy, pyproj, rasterio and shapely. See docs/geography.md.
"""
from pathlib import Path
import gzip, json, struct, sys, urllib.request
import numpy as np
import pyproj, rasterio, shapely
from rasterio.transform import from_origin
from rasterio.warp import reproject, Resampling
from rasterio.features import rasterize
from scipy.ndimage import distance_transform_edt
from shapely.geometry import Point
from shapely.ops import nearest_points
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
if '--terrain-only' in sys.argv:
    sys.exit(0)
# Authored waterside locations, each snapped to the real coast. The pair of
# points are a deep-water berth and a landward district centre.
sites=[
 ('west','Still Water','haven',468,365), ('oak','Sylhaven','wood',380,376),
 ('veil','Reed-Hold','marsh',262,322), ('thorn','Tusk Water','fort',236,438),
 ('cairn','Hammer Point','market',491,303), ('elm','Narrow Port','fort',562,383),
 ('lamp','Stone Keel','glass',553,235),('saint','Sturgeon’s Gate','abbey',675,167),
 ('salt','Crown Shore','market',774,223), ('kiln','Ash Isle','forge',894,360),
 ('rook','Pine-Reach','fort',991,165), ('white','Drowned Reach','abbey',1187,310),
 ('crown','High-Anchor','capital',1304,238),('bell','Lothalen','glass',1417,410),
 ('pine','Valnairia','wood',1196,511),('tarn','Silt-Fang','marsh',1072,413),
 ('drift','Lungehold','haven',718,368),('ash','Ashen Spit','forge',931,246),
]
ports=[]
# Take the largest connected navigable waterway before insetting a further
# 65 m. Small disconnected basins must not become shipyard spawns.
basins=lake.buffer(-45,quad_segs=3)
trunk=max(shapely.get_parts(basins),key=lambda v:v.area)
deep=trunk.buffer(-65,quad_segs=3)
for key,name,kind,px,pz in sites:
    near=Point(532800+px*64,5145040-pz*64)
    at=nearest_points(near,deep.boundary)[1]
    beach=nearest_points(at,lake.boundary)[1]
    x,z=local(at.x,at.y)
    sx,sz=local(beach.x,beach.y)
    theta=np.arctan2(x-sx,sz-z)
    # Find the most useful direction clear to sea, away from the quay.
    choices=theta+np.linspace(-1.5,1.5,49)
    step_x,step_z=np.sin(choices),-np.cos(choices)
    clear=np.full(len(choices),True)
    score=np.zeros_like(choices)
    for length in np.arange(40,1240,40):
        clear&=shapely.contains_xy(lake,at.x+length*step_x,at.y-length*step_z)
        score+=clear.astype(float)
    heading=choices[(score-abs(choices-theta)*4).argmax()]
    assert lake.contains(at)
    ports.append(dict(id=key,name=name,kind=kind,x=x,z=z,yaw=round(float(heading),5),landX=sx,landZ=sz))
Path('shared/harbors.js').write_text('// Authored ports on the Ontario shoreline. Regenerate with tools/bake-lake.py.\nexport const ports=[\n '+',\n '.join(json.dumps(p,ensure_ascii=False,separators=(',',':')) for p in ports)+'\n]\n')
print('Bytes', (out/'shore.bin').stat().st_size)
