"""Read the ORN Composite feature service. One envelope for the entire
playable lake, paged by object id. No names, address ranges or owners."""
import json
from pathlib import Path
import subprocess
import sys
from urllib.parse import urlencode

URL = 'https://services1.arcgis.com/TJH5KDher0W13Kgo/arcgis/rest/services/Ontario_Road_Network_Composite_Service_GeoHub_View_EN/FeatureServer/5/query'
CACHE = Path(sys.argv[1])


def fetch():
    start = 0
    while True:
        fn = CACHE/f'orn-{start}.json'
        if not fn.exists():
            query = urlencode(dict(
                geometry='-80.57,46.03,-79.20,46.46', inSR=4326, outSR=26917,
                geometryType='esriGeometryEnvelope', spatialRel='esriSpatialRelIntersects',
                outFields='OBJECTID,ROAD_CLASS,ROAD_ELEMENT_TYPE,PAVEMENT_STATUS,SHIELD_TYPE',
                orderByFields='OBJECTID', resultOffset=start, resultRecordCount=2000, f='json'))
            data = subprocess.check_output(['curl','--fail','--compressed','--retry','3','-sSL',URL+'?'+query])
            assert 'features' in json.loads(data), data[:300]
            fn.write_bytes(data)
        page = json.loads(fn.read_bytes())
        yield from page['features']
        if not page.get('exceededTransferLimit'):
            break
        start += len(page['features'])


from collections import Counter
import numpy as np
import shapely as sh
from pyproj import Transformer


def limit(z):
    def ease(t):
        t = np.clip(t, 0, 1)
        return t*t*(3-2*t)
    return 50000+3500*ease((z+14000)/4400)*ease((1050-z)/5200)


z = np.arange(-22000,22001,10)
lake = sh.Polygon([(-50000,-22000), *zip(limit(z),z), (-50000,22000)])
project = Transformer.from_crs(4326,26917,always_xy=True).transform


def clip(coords):
    x,y = np.array(coords).T[:2]
    if x[0]<0:
        x,y = project(x,y)
    line = sh.LineString(np.stack([x-584000,5122000-y],axis=1))
    for part in sh.get_parts(lake.intersection(line)):
        if part.length>.2:
            yield part


def surface(a):
    c = a['ROAD_CLASS']
    if c in ('Expressway / Highway','Freeway') or 'KINGS' in a['SHIELD_TYPE']:
        return 'king'
    if c in ('Arterial','Collector','Ramp'):
        return 'main'
    if c == 'Resource / Recreation':
        return 'forest'
    return 'lane'


def survey(reserve):
    roads = []
    ids = set()
    lengths = Counter()
    for f in fetch():
        a = f['attributes']
        assert a['OBJECTID'] not in ids
        ids.add(a['OBJECTID'])
        if a['ROAD_ELEMENT_TYPE'] != 'ROAD ELEMENT':
            continue
        for path in f['geometry']['paths']:
            for line in clip(path):
                if a['ROAD_CLASS'] in ('Local / Strata','Resource / Recreation','Local / Unknown','Service','Alleyway / Laneway'):
                    line = line.difference(reserve)
                for p in sh.get_parts(line):
                    if p.is_empty: continue
                    lengths[a['ROAD_CLASS']] += p.length/1000
                    roads.append((surface(a),p))
    print('ORN km',lengths)
    tree = sh.STRtree([p for c,p in roads])
    osm = CACHE/'osm.raw'
    if not osm.exists():
        subprocess.run(['curl','-fsSL','-A','Kingswake-road-coverage/1.0','-G',
                        'https://overpass-api.de/api/interpreter','--data-urlencode',
                        'data@'+str(Path(__file__).with_name('roads.ql')),'--compressed','-o',osm],check=True)
    seen,missing,added = Counter(),Counter(),Counter()
    extra,original = [],[]
    # Ignore parking circulation and drive-throughs. Compare along each
    # way, retaining even short branches off a much longer shared route.
    for f in json.loads(osm.read_bytes())['elements']:
        tags = f['tags']
        if tags['service'] in ('parking_aisle','drive-through'):
            continue
        h = tags['highway']
        kind = 'forest' if h=='track' else 'king' if h in ('motorway','trunk') else 'main' if h in ('primary','secondary','tertiary') or h.endswith('_link') else 'lane'
        group = 'private' if tags['access']=='private' or tags['service']=='driveway' else kind
        for line in clip(f['geometry']['coordinates']):
            n = int(np.ceil(line.length/4))
            pts = sh.line_interpolate_point(line,np.arange(n+1)/n,normalized=True)
            ds = sh.distance(pts,tree.geometries[tree.nearest(pts)])
            seen[group] += line.length/1000
            missing[group] += (ds[1:]>12).sum()/n*line.length/1000
            jumps = np.flatnonzero(np.diff(np.r_[False,ds>12,False])).reshape(-1,2)
            for a,b in jumps:
                if b-a<3 and (a or b<n+1):
                    continue
                if a:
                    a = max(0,a-3)
                if b<=n:
                    b = min(n+1,b+3)
                if b-a<2:
                    continue
                from shapely.ops import substring
                path = substring(line,a/n,(b-1)/n,normalized=True)
                original.extend(p for p in sh.get_parts(path.difference(reserve)) if p.length>1)
                coords = list(path.coords)
                for i in (0,-1):
                    q = sh.Point(coords[i])
                    near = tree.geometries[tree.nearest(q)]
                    if near.distance(q)<13:
                        coords[i] = near.interpolate(near.project(q)).coords[0]
                for p in sh.get_parts(sh.LineString(coords).difference(reserve)):
                    if p.length>1:
                        added[group] += p.length/1000
                        extra.append((kind,p))
    print('OSM km',seen,'>12m',missing,'added',added)
    json.dump([list(p.coords) for p in original],open(CACHE/'unsnapped.json','w'))
    return roads,extra


if __name__ == '__main__':
    rings = json.loads(subprocess.check_output(['node','--input-type=module','-e',
        "import {reserves} from './shared/reserves.js';console.log(JSON.stringify(reserves))"]))
    reserve = sh.union_all([sh.Polygon(np.array(p).reshape(-1,2)).buffer(61)
                            for r in rings for p in r['rings']])
    roads,extra = survey(reserve)
    (CACHE/'primary.count').write_text(str(len(roads)))
    for data in (roads,extra,roads+extra):
        print(len(data),sum(len(p.coords) for c,p in data),{k:round(sum(p.length for c,p in data if c==k)/1000,3) for k in ('king','main','lane','forest')})
    json.dump([[c,list(p.coords)] for c,p in roads+extra],open(CACHE/'lines.json','w'))
