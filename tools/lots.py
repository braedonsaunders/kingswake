"""python3 -I tools/lots.py Ontario.zip out.json
Stream Microsoft Canadian Building Footprints. Never import source attributes,
addresses, names or coordinates of a real owner. Requires pyproj and Shapely 2.
"""
import json
import shutil
import sys
import tempfile
import zipfile
from pathlib import Path

from pyproj import Transformer
from shapely import Polygon

project = Transformer.from_crs(4326, 26917, always_xy=True).transform


def rectangles(source):
    for line in source:
        if not line.startswith(b'    {"type":"Feature",'):
            continue
        # Reject most of the province before parsing the polygon.
        p = line.split(b'[[[', 1)[1].split(b']', 1)[0].split(b',')
        if not (-80.57 <= float(p[0]) <= -79.20 and 46.03 <= float(p[1]) <= 46.46):
            continue
        ring = json.loads(line.rstrip().rstrip(b','))['geometry']['coordinates'][0]
        xs, ys = project(*zip(*ring))
        outline = Polygon([(x-584000,5122000-y) for x,y in zip(xs,ys)])
        if outline.area < 1:
            continue
        box = outline.minimum_rotated_rectangle
        if not isinstance(box, Polygon):
            continue
        x,z = box.centroid.coords[0]
        if not (-50000 < x < 53500 and -22000 < z < 22000):
            continue
        yield [[round(a,2),round(b,2)] for a,b in list(box.exterior.coords)[:4]]


if __name__ == '__main__':
    out = Path(sys.argv[2])
    with tempfile.TemporaryDirectory(dir=out.parent) as folder:
        # Never use an archive path as a filesystem path.
        file = Path(folder)/'footprints.json'
        with zipfile.ZipFile(sys.argv[1]) as archive:
            info, = archive.infolist()
            if info.filename!='Ontario.geojson' or info.file_size>1_000_000_000:
                raise ValueError('Unexpected Ontario archive')
            with archive.open(info) as source, file.open('xb') as dest:
                shutil.copyfileobj(source, dest)
        with file.open('rb') as source:
            shapes = list(rectangles(source))
        print(len(shapes), 'outlines')
        if not shapes:
            raise ValueError('No footprints found')
        out.write_text(json.dumps(shapes, separators=(',',':')))
