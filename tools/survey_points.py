"""The table of surveyed heights that tests/surveyHeights.test.js holds the
game's ground to.

  python3 tools/survey_points.py <cache-folder>

One point to each square of an even grid over the whole map, set off by a
fixed amount of chance, kept where it falls on land. Each height is read from
the metre survey itself, not from anything packed for the game, and measured
from the water beside it as tools/lidar_inland.py measures. The cache folder
is that tool's, for the French River's water levels. Needs what it needs."""
from multiprocessing import Pool
from pathlib import Path
import json
import sys
import numpy as np
import rasterio
from rasterio.features import rasterize
from rasterio.windows import Window
from pyproj import Transformer
from shapely.geometry import Polygon
import lidar_inland as land

CELL = 2400
ROOT = land.ROOT


def places():
    """Grid points on dry ground, the chart and the valley east of it."""
    rings, radar = land.outline()
    wet = rasterize([(Polygon(rings[0], rings[1:]), 1)], radar.shape,
                    transform=rasterio.Affine.translation(-land.HX, -land.HZ)*rasterio.Affine.scale(20, 20))
    chance = np.random.default_rng(1763)
    out = []
    for z in range(-land.HZ, land.HZ-CELL+1, CELL):
        for x in range(-land.HX, 62400, CELL):
            u, v = (int(x+chance.random()*CELL), int(z+chance.random()*CELL))
            if u < land.HX:
                c, r = (u+land.HX)//20, (v+land.HZ)//20
                if radar[r, c] <= .5 or wet[r, c]:
                    continue
            else:
                # East of the chart the map is only as wide as shared/mattawa.js draws it.
                ramp = land.ease(np.clip((v+14000)/4400, 0, 1))*land.ease(np.clip((1050-v)/5200, 0, 1))
                if u > land.HX+11200*ramp-200:
                    continue
            out.append((u, v))
    return out


clients = {}


def read(point):
    """Metres above the sea at one point, and which survey gave them."""
    x, z = point
    for k, (project, offset) in enumerate(land.PROJECTS):
        if project not in clients:
            source = rasterio.open(land.BASE+project+'-dtm.tif')
            clients[project] = source, Transformer.from_crs('EPSG:26917', source.crs, always_xy=True)
        source, to = clients[project]
        e, n = to.transform(584000+x, 5122000-z)
        col, row = ~source.transform*(e, n)
        col, row = col-.5, row-.5
        i, j = int(np.floor(col)), int(np.floor(row))
        if not (0 <= i < source.width-1 and 0 <= j < source.height-1):
            continue
        a = source.read(1, window=Window(i, j, 2, 2))
        if (a == source.nodata).any():
            continue
        s, t = col-i, row-j
        h = (a[0, 0]*(1-s)+a[0, 1]*s)*(1-t)+(a[1, 0]*(1-s)+a[1, 1]*s)*t
        return float(h)+offset, k
    return None


def start():
    rasterio.Env(**land.OPTS).__enter__()


def main(folder):
    rings, radar = land.outline()
    levels = land.water_levels(Path(folder), land.land_sheets(radar), rings)

    def water(x, z):
        u = min(levels.shape[1]-1.001, max(0, (x-land.WEST*land.SIZE)/128-.5))
        v = min(levels.shape[0]-1.001, max(0, (z-land.NORTH*land.SIZE)/128-.5))
        i, j = int(u), int(v)
        s, t = u-i, v-j
        a = levels[j:j+2, i:i+2]
        return float((a[0, 0]*(1-s)+a[0, 1]*s)*(1-t)+(a[1, 0]*(1-s)+a[1, 1]*s)*t)

    points = places()
    with Pool(12, initializer=start) as pool:
        heights = pool.map(read, points, chunksize=4)
    rows = [[x, z, round(h[0]-water(x, z), 2)] for (x, z), h in zip(points, heights) if h]
    used = [sum(1 for h in heights if h and h[1] == k) for k in range(len(land.PROJECTS))]
    head = {'about': 'Game x and z in metres, and surveyed bare ground in metres above the water.'
                     ' Made by tools/survey_points.py from the surveys named in docs/geography.md.'}
    text = json.dumps(head)[:-1]+',"points":[\n'+',\n'.join(json.dumps(r, separators=(',', ':')) for r in rows)+'\n]}\n'
    (ROOT/'tests/surveyHeights.json').write_text(text)
    print(len(points), 'points on land,', len(rows), 'surveyed; from each survey', used)


if __name__ == '__main__':
    main(sys.argv[1])
