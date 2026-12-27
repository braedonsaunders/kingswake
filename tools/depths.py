"""Retrieve the official Ontario contours in UTM 17N, cached by chunk."""
import json
from pathlib import Path
import sys
import urllib.request

endpoint='https://ws.lioservices.lrc.gov.on.ca/arcgis2/rest/services/LIO_OPEN_DATA/LIO_Open01/MapServer/30/query?'
def fetch(folder):
    folder=Path(folder)/'soundings'
    folder.mkdir(parents=True,exist_ok=True)
    def request(name,args):
        path=folder/name
        if path.exists():
            return json.loads(path.read_text())
        with urllib.request.urlopen(endpoint+args,timeout=75) as res:
            data=json.load(res)
        if 'error' in data or data.get('exceededTransferLimit'):
            raise ValueError(data.get('error','Truncated contour data'))
        path.write_text(json.dumps(data))
        return data
    area='geometry=-80.46,46.11,-79.36,46.375&inSR=4326&geometryType=esriGeometryEnvelope'
    ids=sorted(request('ids.json',area+'&returnIdsOnly=true&f=json')['objectIds'])
    for start in range(0,len(ids),125):
        group=ids[start:start+125]
        result=request(f'{start}.json','objectIds='+','.join(map(str,group))+'&outSR=32617&outFields=DEPTH,OBJECTID&returnGeometry=true&geometryPrecision=1&maxAllowableOffset=2&f=json')
        if len(result['features'])!=len(group):
            raise ValueError('Incomplete contours')
        for feature in result['features']:
            yield feature
if __name__=='__main__':
    from collections import Counter
    print(Counter(f['attributes']['DEPTH'] for f in fetch(sys.argv[1])).most_common(48))

def lake_bed(folder,lake,wet,estimate,shore_distance,west,north,step):
    """Interpolate Ontario isobaths between the shoreline rings.

    DEPTH is a negative metre value. The mask excludes the adjacent inland
    lakes returned by the same bounding box query. No survey in reach means
    a smooth transition to the game's distance-derived channel depth.
    """
    import numpy as np
    import shapely
    from scipy.interpolate import LinearNDInterpolator
    from scipy.ndimage import gaussian_filter
    from scipy.spatial import cKDTree
    shapely.prepare(lake)
    lines=0
    depths=np.full(wet.shape,np.inf,dtype=np.float32)
    def sample(coords):
        return ((north-coords[:,1])/step).astype(int),((coords[:,0]-west)/step).astype(int)
    for feature in fetch(folder):
        d=feature['attributes']['DEPTH']
        if d is None or d>=0: continue
        line=shapely.MultiLineString(feature['geometry']['paths'])
        pts=shapely.get_coordinates(shapely.segmentize(line,step*1.3))
        keep=shapely.contains_xy(lake,pts[:,0],pts[:,1])
        if not np.any(keep): continue
        lines+=1
        j,i=sample(pts[keep])
        np.minimum.at(depths,(j,i),-d)
    contour=np.asarray(np.nonzero(np.isfinite(depths))).T
    print('Contours in lake',lines,'samples',len(contour),'maximum',depths[tuple(contour.T)].max(),flush=True)
    assert lines>100
    # Pin the zero-depth endpoints on the dry side of the natural coast.
    shore=shapely.get_coordinates(shapely.segmentize(lake.boundary,step*2))
    depths[sample(shore)]=0
    pts=np.asarray(np.nonzero(np.isfinite(depths))).T
    fn=LinearNDInterpolator(pts,depths[tuple(pts.T)],fill_value=0)
    j,i=np.nonzero(wet)
    query=np.column_stack((j,i))
    vals=fn(query)
    reach,nearest=cKDTree(contour).query(query,workers=3)
    reach*=step
    # Narrow sounds often have three shore vertices and no soundings
    # inside a triangle. Use the nearest isobath and distance to land to
    # avoid a flat zero-depth span from island to island.
    coast=shore_distance[j,i]
    nearest_depth=depths[tuple(contour[nearest].T)]
    local=np.minimum(estimate[j,i],np.maximum(1.4,nearest_depth)*coast/np.maximum(1,coast+reach))
    vals=np.maximum(vals,local)
    # Allow shallow-draft craft to cross unsurveyed flats in the game.
    vals=np.maximum(vals,np.minimum(1.2,coast*.048))
    blend=np.clip((reach-900)/850,0,1)
    blend=blend*blend*(3-2*blend)
    print('Percent within 900 m of a contour',100*np.mean(reach<900),flush=True)
    bed=np.zeros(wet.shape,dtype=np.float32)
    bed[j,i]=vals*(1-blend)+estimate[j,i]*blend
    smooth=gaussian_filter(bed,.82)
    bed[j,i]=np.maximum(.25,smooth[j,i])
    return bed
