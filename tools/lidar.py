"""Pack the West Arm narrows from the Canadian elevation survey."""
from pathlib import Path
import gzip
import signal
import struct
from lidar_trees import pack_trees
import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.vrt import WarpedVRT
from rasterio.windows import from_bounds

SOURCE = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/ON-SPL_ON_West_Nipissing_UTM17_2020-1m-'
X, Z, SIZE = -31729, 1904, 1400
CACHE = Path('output/lidar')

def read(kind):
    path = CACHE / (kind + '.npy')
    if path.exists():
        return np.load(path)
    west, north = 584000 + X, 5122000 - Z
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', AWS_NO_SIGN_REQUEST='YES'), \
         rasterio.open(SOURCE + kind + '.tif') as src, \
         WarpedVRT(src, crs='EPSG:26917', resampling=Resampling.bilinear) as raster:
        area = from_bounds(west, north - SIZE, west + SIZE, north, raster.transform)
        grid = raster.read(1, window=area, out_shape=(SIZE, SIZE), resampling=Resampling.bilinear,
                           masked=True).astype('float32').filled(np.nan)
    CACHE.mkdir(exist_ok=True, parents=True)
    np.save(path, grid)
    return grid

def blocks(a):
    rows, cols = a.shape
    return a.reshape(rows//8, 8, cols//8, 8).transpose(0, 2, 1, 3)


def pack(dtm, dsm, x, z, level):
    if not np.isfinite(dtm).all():
        raise ValueError('Fill survey holes before packing')
    h = dtm - level
    # The lake itself has no laser bottom. Keep the chart soundings.
    # Thin soil on a bare slope gives way to rock. Give a single tree
    # some room at its foot, without painting its shadow on a cliff.
    dz, dx = np.gradient(h)
    grade = np.hypot(dx, dz)
    bare = np.clip((2.5 - (dsm - dtm)) / 2, 0, 1)
    rock = bare * np.clip((grade - .06) / .23, 0, 1)
    # A crown overhanging a steep bank must not paint soil on the
    # rock below. This is common on the small islands in the channel.
    face = np.clip((grade - .36) / .45, 0, 1) * np.clip((3.2 - h) / 2, 0, 1)
    rock = np.maximum(rock, face)
    pad = np.pad(rock, 1, mode='edge')
    rock = sum(pad[j:j+len(h), i:i+h.shape[1]] for j in range(3) for i in range(3)) / 9
    # The four high bits hold exposure. The rest are 5 cm steps.
    cells = np.rint(h * 20).clip(0, 4095).astype('<u2')
    cells |= np.rint(rock * 15).astype('<u2') << 12
    # Keep a four metre grid under the woods. Give the banks and
    # outcrops their full metre spacing, including the first step up.
    b = blocks(h)
    fine = ((b.min((2, 3)) < 2) & (b.max((2, 3)) > .42)) | (blocks(rock).max((2, 3)) > .55)
    if fine.sum() > 65535:
        raise ValueError('Too many fine blocks')
    index = np.zeros(fine.shape, dtype='<u2')
    index[fine] = np.arange(1, fine.sum()+1)
    trees = pack_trees(dtm, dsm, x, z)
    header = struct.pack('<4siiHHI', b'KWH1', x, z, h.shape[1], h.shape[0], len(trees))
    return header + index.tobytes() + cells[::4, ::4].tobytes() + blocks(cells)[fine].tobytes() + trees


if __name__ == '__main__':
    signal.alarm(100)
    # Median July return in the open channel in the narrows.
    tile = pack(read('dtm'), read('dsm'), X, Z, 195.32)
    Path('public/lake/narrows.bin').write_bytes(gzip.compress(tile, mtime=0))
