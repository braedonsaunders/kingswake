"""Bake the country around the lake: rivers, inland lakes, streams, wetlands,
forest types and soils. Offline authoring tool only.

  python3 -I tools/bake-land.py <cache folder>

The cache holds vec/*.json (tools/land-sources.py) and ras/*.tif, all public data
listed in docs/geography.md. Run tools/bake-lake.py first with the same joined
outline, which this script writes to <cache>/outline.json.
"""
from pathlib import Path
import collections,gzip,json,struct,sys
import numpy as np
import rasterio,shapely
from rasterio.features import rasterize,shapes
from rasterio.transform import from_origin
from scipy.ndimage import minimum_filter,maximum_filter,gaussian_filter,median_filter,distance_transform_edt,uniform_filter

root=Path(sys.argv[1]);out=Path(__file__).resolve().parent.parent/'public'/'lake'
W,H,step=5120,2304,20
west,north=532800,5145040
E0,N0=584000,5122000
T=from_origin(west,north,step,step)
vec=lambda n:json.loads((root/'vec'/(n+'.json')).read_text())
ras=lambda n:rasterio.open(root/'ras'/(n+'.tif')).read(1)
burn=lambda pairs,dtype='uint8',touch=False:rasterize(pairs,(H,W),transform=T,dtype=dtype,all_touched=touch) if pairs else np.zeros((H,W),dtype)
geom=lambda f:shapely.make_valid(shapely.geometry.shape(f['geometry']))
def polygons(g):
    g=shapely.make_valid(g)
    return [p for p in shapely.get_parts(g) if p.geom_type=='Polygon' and p.area>1] if g.geom_type!='Polygon' else [g]

dtm=ras('dtm');bodies=vec('waterbody');G=[geom(f) for f in bodies]
big=max(range(len(G)),key=lambda i:G[i].area if 'Nipissing' in (bodies[i]['properties']['OFFICIAL_NAME_LABEL'] or '') else 0)
index=burn([(g,i+1) for i,g in enumerate(G)],'int32',True)
index[burn([(G[big],1)])==1]=big+1
sea=float(np.median(dtm[index==big+1]))
# The surface of a narrow river: the lowest ground in a short reach of its own
# channel. The 30 m terrain model mixes banks into anything slimmer than a cell.
level=np.full((H,W),np.inf,'float32')
wetcell=index>0
level[wetcell]=dtm[wetcell]-sea
low=minimum_filter(level,9)
level=np.where(wetcell,np.minimum(level,low+.25),np.inf)

# Everything that lies at the level of the lake and touches it is the lake. Water
# below the outlet dams is raised to it, so the whole river can be sailed.
tree=shapely.STRtree(G);seen={big};queue=[big]
order=np.argsort(index.ravel(),kind='stable');flat=index.ravel()[order];values=level.ravel()[order]
starts=np.searchsorted(flat,np.arange(1,len(G)+2))
def stats(i):
    a=values[starts[i]:starts[i+1]]
    if len(a):return np.percentile(a,[5,50,95])
    p=G[i].representative_point();c=int((p.x-west)/step);r=int((north-p.y)/step)
    return np.full(3,dtm[min(H-1,max(0,r)),min(W-1,max(0,c))]-sea)
S=[stats(i) for i in range(len(G))]
FLOOD=1.35
while queue:
    i=queue.pop()
    for j in tree.query(G[i],predicate='dwithin',distance=.6):
        j=int(j)
        if j not in seen and S[j][0]<.95:seen.add(j);queue.append(j)
high=[]
for v,s in shapes((wetcell&(level>FLOOD)).astype('uint8'),transform=T):
    if s:high.append(shapely.geometry.shape(v))
high=shapely.unary_union(high).buffer(4,join_style='mitre')
parts=[G[big]]
for i in seen:
    if i==big:continue
    g=G[i]
    if S[i][2]>FLOOD:g=g.difference(high)
    parts+=[p for p in polygons(g) if p.area>120]
lake=shapely.unary_union([p.buffer(.35,join_style='mitre') for p in parts]).buffer(-.35,join_style='mitre')
lake=lake.intersection(shapely.box(west+80,north-H*step+80,west+W*step-80,north-80))
lake=max(polygons(lake),key=lambda p:p.area)
# Tiny slivers left between two surveys of the same bank are not islands.
kept=[r for r in lake.interiors if shapely.Polygon(r).area>14 or shapely.Polygon(r).within(G[big])]
kept+=[]
lake=shapely.Polygon(lake.exterior,kept)
lake=shapely.make_valid(lake)
if lake.geom_type!='Polygon':lake=max(polygons(lake),key=lambda p:p.area)
print('joined',len(seen),'bodies  area',round(lake.area/1e6,2),'km2  rings',1+len(lake.interiors),flush=True)
(root/'outline.json').write_text(shapely.to_geojson(lake))
shapely.prepare(lake)
wet=burn([(lake,1)]).astype(bool)

# ---- inland water -----------------------------------------------------------
frame=shapely.box(E0-49800,N0-22300,E0+49800,N0+22300)
fish=collections.defaultdict(set)
centres=[];species=[]
for f in vec('fishpoly'):
    s=f['properties'].get('FISH_SPECIES_SUMMARY')
    if s and f['geometry']:centres.append(geom(f));species.append((s,f['properties'].get('MAXIMUM_DEPTH')))
fishtree=shapely.STRtree(centres)
pools=[]
for i,g in enumerate(G):
    if i==big:continue
    pieces=polygons(g.difference(lake)) if i in seen else polygons(g)
    for p in pieces:
        if p.area<900 or not p.intersects(frame):continue
        q=p.simplify(.9)
        if q.geom_type!='Polygon' or q.area<700:continue
        pools.append((q,bodies[i]['properties']['OFFICIAL_NAME_LABEL'],bodies[i]['properties']['WATERBODY_TYPE'],S[i],i))
# Open pools inside the mapped wetlands
occupied=shapely.STRtree([p[0] for p in pools])
land=vec('wetland');marshes=[]
for f in land:
    k=f['properties']['WETLAND_TYPE']
    g=geom(f)
    marshes.append((g,k))
    if k!='Open Water':continue
    for p in polygons(g):
        if p.area<1500 or not p.intersects(frame) or p.intersects(lake) or len(occupied.query(p,predicate='intersects')):continue
        q=p.simplify(1.2)
        c=q.representative_point();r=int((north-c.y)/step);u=int((c.x-west)/step)
        if q.geom_type=='Polygon' and 0<=r<H and 0<=u<W:pools.append((q,None,'Bog Pool',np.full(3,dtm[r,u]-sea),-1))
print('inland waters',len(pools),flush=True)
short=lambda n:None if not n else n.split(' (')[0]
kinds=['Lake','Pond','River','Beaver Pond','Reservoir','Bog Pool']

# River surfaces follow the valley. Sample the smoothed channel at each bank vertex.
riverlevel=np.where(np.isfinite(level),level,0);weight=np.isfinite(level).astype('float32')
soft=gaussian_filter(riverlevel,3)/np.maximum(.001,gaussian_filter(weight,3))
def sample(a,x,y):
    c=np.clip(((x-west)/step).astype(int),0,W-1);r=np.clip(((north-y)/step).astype(int),0,H-1)
    return a[r,c]
records=[];rings=[];levels=[]
surface=np.full((H,W),np.nan,'float32')
for g,name,kind,s,i in pools:
    river=kind=='River'
    L=max(.35,float(s[1]))
    lv=None
    if river and s[2]-s[0]>.7:lv='slope'
    rec={'n':short(name),'k':kinds.index(kind),'l':round(L,2),'r':1+len(g.interiors)}
    if kind!='Bog Pool' and centres:
        hit=fishtree.query(g.representative_point(),predicate='intersects')
        if len(hit):
            rec['f']=species[int(hit[0])][0]
            if species[int(hit[0])][1]:rec['d']=round(float(species[int(hit[0])][1]),1)
    if lv:rec['s']=1
    for ring in [g.exterior,*g.interiors]:
        c=np.array(ring.coords)[:-1]
        rings.append(np.column_stack((c[:,0]-E0,N0-c[:,1])))
        if lv:levels.append(np.maximum(.35,sample(soft,c[:,0],c[:,1])))
    records.append(rec)
pondmask=burn([(p[0],k+1) for k,p in enumerate(pools)],'int32')

# ---- streams ----------------------------------------------------------------
key=lambda p:(round(p[0]),round(p[1]))
lines=[]
for f in vec('stream'):
    p=f['properties'];g=shapely.geometry.shape(f['geometry'])
    for part in shapely.get_parts(g) if g.geom_type.startswith('Multi') else [g]:
        c=np.array(part.coords)[:,:2]
        if len(c)>1:lines.append((c,p['WATERCOURSE_TYPE'],short(p['OFFICIAL_NAME_LABEL'])))
into=collections.defaultdict(list)
for k,(c,_,_) in enumerate(lines):into[key(c[0])].append(k)
length=np.array([np.hypot(*np.diff(c,axis=0).T).sum() for c,_,_ in lines])
# Water gathered upstream, in metres of channel, in downhill order
degree=np.zeros(len(lines),int)
down=[into.get(key(c[-1]),[]) for c,_,_ in lines]
for d in down:
    for j in d:degree[j]+=1
gathered=length.copy();ready=[k for k in range(len(lines)) if degree[k]==0];done=0
rank=np.zeros(len(lines),int)
while ready:
    k=ready.pop();rank[k]=done;done+=1
    for j in down[k]:
        gathered[j]+=gathered[k]/max(1,len(down[k]));degree[j]-=1
        if degree[j]==0:ready.append(j)
print('stream order',done,'of',len(lines),'largest',round(gathered.max()/1000),'km',flush=True)
ground=dtm-sea
base=minimum_filter(ground,3)
streams=[]
head={}
for k in np.argsort(rank):
    c,t,name=lines[k]
    start=head.get(key(c[0]),np.inf)
    line=shapely.LineString(c)
    fine=np.array(shapely.segmentize(line.simplify(1.3),26).coords)
    h=np.maximum(-.15,np.minimum(start,sample(base,fine[:,0],fine[:,1])))
    h=np.minimum.accumulate(h)
    # An even fall between the points where the ground really drops
    n=len(h)
    if n>4:
        s=np.convolve(np.pad(h,2,'edge'),np.ones(5)/5,'valid');h=np.minimum.accumulate(np.minimum(s,h+.6))
    end=key(c[-1]);head[end]=min(head.get(end,np.inf),float(h[-1]))
    if t!='Stream' or gathered[k]<420 or not line.intersects(frame):continue
    width=min(7.5,.7+.42*(gathered[k]/1000)**.5)
    # Keep the reaches on dry land. The lakes and rivers have banks of their own.
    streams.append((np.column_stack((fine[:,0]-E0,N0-fine[:,1])),h,width,name))
print('streams',len(streams),'points',sum(len(s[0]) for s in streams),flush=True)

# ---- what grows and what lies under it --------------------------------------
lcc=ras('lcc')
wt=burn([(g,{'Marsh':1,'Swamp':2,'Fen':3,'Bog':4,'Open Water':1,'Unknown':2}[k]) for g,k in marshes])
q=vec('quaternary')
def soilcode(p):
    m=p['MATERIAL']
    if 'peat' in m:return 5
    if m.startswith('undiff') and 'rock' in m:return 1
    if m.startswith('sand, gravelly'):return 2
    if 'silt and clay, minor' in m:return 3
    if 'gravel and sand' in m or 'gravel, sand' in m:return 4
    if 'matrix' in m:return 6
    return 0
quat=burn([(geom(f),soilcode(f['properties'])) for f in q if f['geometry'] and soilcode(f['properties'])])
tex={'R':1,'S':2,'LS':2,'FSL':2,'SL':6,'GSL':4,'VFSL':2,'SIL':3,'CL':3,'L':3,'C':3,'SICL':3,'SIC':3,'ORG':5}
survey=burn([(geom(f),tex[f['properties']['ATEXTURE1']]) for f in vec('soil') if f['geometry'] and f['properties'].get('ATEXTURE1') in tex])
soil=np.where(survey>0,survey,quat)
soil=np.where(soil==0,1,soil)
closure=ras('closure').astype(float);height=ras('height').astype(float)
closure[closure>100]=0;height[height>60]=0
lakeside=distance_transform_edt(~wet)*step
slope=np.hypot(*np.gradient(gaussian_filter(ground,1),step))
cls=np.zeros((H,W),'uint8')
grass=(lcc==10)|(lcc==16)|(lcc==8)
rocky=soil==1
open_=uniform_filter((closure<42).astype('float32'),3)>.6
cls[grass&rocky]=8
cls[(lcc==8)&~rocky]=7
cls[grass&~rocky&(lcc!=8)]=6
cls[lcc==15]=5
cls[(cls==0)&rocky&open_&(wt==0)]=8
town=uniform_filter((lcc==17).astype('float32'),9)
cls[lcc==17]=10
cls[(lcc==17)&(town>.6)]=6
cls[wt>0]=wt[wt>0]
# Sand beaches: gentle shore of the old lake sands facing open water
fetch=distance_transform_edt(wet)*step
exposure=maximum_filter(fetch,25)
sandy=(soil==2)|(soil==4)
near=maximum_filter(sandy.astype('uint8'),7)>0
beach=~wet&(lakeside<70)&near&(slope<.055)&(exposure>230)&(wt==0)&(ground<6)
cls[beach]=9
cls[wet]=0
names='upland marsh swamp fen bog field meadow thicket rock beach road'.split()
print({n:round((cls==i).sum()*400/1e6,1) for i,n in enumerate(names)},flush=True)
print('soil',{i:round((soil==i).sum()*400/1e6) for i in range(7)})

# Shares of the canopy at 80 m, four bits each
def share(*n):
    a=sum(np.where(ras(k)>100,0,ras(k)).astype('float32') for k in n)
    return a
def reduce(a):return a.reshape(H//4,4,W//4,4).mean((1,3))
layers=[share('wpine'),share('jpine'),share('bspruce'),share('bfir'),share('tamarack'),share('conif'),share('broad')]
cover=np.stack([reduce(a) for a in layers])
total=np.maximum(1,cover.sum(0))
cover=cover/total
canopy=[np.clip(np.rint(gaussian_filter(c,.8)*15),0,15).astype('uint8') for c in cover]
canopy+=[np.clip(np.rint(reduce(height)/2),0,15).astype('uint8'),np.clip(np.rint(reduce(closure)/100*15),0,15).astype('uint8')]
print('mean shares',[round(float(c.mean()),3) for c in cover])

# ---- write ------------------------------------------------------------------
def deltas(points,scale):
    a=np.rint(points*scale).astype(np.int64)
    return a[0],np.diff(a,axis=0)
def coords(list_):
    start=[];moves=[];counts=[]
    for r in list_:
        # split any stride that does not fit sixteen bits
        s,d=deltas(r,4)
        assert np.abs(d).max(initial=0)<32767
        start.append(s);moves.append(d);counts.append(len(r))
    return np.array(counts,'<u4'),np.array(start,'<i4'),np.concatenate(moves).astype('<i2')
names=sorted({s[3] for s in streams if s[3]})
blocks=[]
def put(a):
    b=a.tobytes();b+=b'\0'*(-len(b)%4);blocks.append(b);return len(b)
layout={}
packed=(cls|(soil<<4)).astype('uint8')
rows=packed.copy()
layout['cover']=put(rows)
layout['canopy']=put(np.stack([canopy[i]|(canopy[i+1]<<4) if i+1<len(canopy) else canopy[i] for i in range(0,len(canopy),2)]))
c,s,m=coords(rings)
layout['ringCount'],layout['ringStart'],layout['ringMoves']=put(c),put(s),put(m)
layout['ringLevels']=put(np.rint((np.concatenate(levels) if levels else np.zeros(0))*20).astype('<i2'))
c,s,m=coords([a[0] for a in streams])
layout['streamCount'],layout['streamStart'],layout['streamMoves']=put(c),put(s),put(m)
layout['streamLevels']=put(np.rint(np.concatenate([a[1] for a in streams])*20).astype('<i2'))
layout['streamWidth']=put(np.array([round(a[2]*20) for a in streams],'uint8'))
layout['streamName']=put(np.array([names.index(a[3])+1 if a[3] else 0 for a in streams],'<u2'))
head=json.dumps({'version':1,'names':names,'waters':records,'layout':layout,'rings':len(rings),'streams':len(streams)},separators=(',',':'),ensure_ascii=False).encode()
head+=b' '*(-len(head)%4)
with open(out/'land.tmp','wb') as f:
    with gzip.GzipFile(fileobj=f,mode='wb',compresslevel=9,mtime=0) as b:
        b.write(struct.pack('<2I',0x4e414c4b,len(head)));b.write(head)
        for k in blocks:b.write(k)
(out/'land.tmp').replace(out/'land.bin')
print('land.bin',round((out/'land.bin').stat().st_size/1e6,2),'MB',{k:round(v/1e6,2) for k,v in layout.items()})
np.savez_compressed(root/'work.npz',cls=cls,soil=soil,wet=wet,pond=pondmask,ground=ground.astype('float32'))
