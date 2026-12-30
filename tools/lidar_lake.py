"""Read cropped survey windows for the shores of Lake Nipissing."""
from pathlib import Path
from contextlib import ExitStack
import gzip
import signal
import struct
import sys
import time
import numpy as np
import rasterio
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.fill import fillnodata
from rasterio.transform import from_origin
from rasterio.vrt import WarpedVRT
from rasterio.windows import Window
from shapely.geometry import Polygon
from rasterio import Affine
from lidar import blocks
from lidar_trees import crown_tops, encode_trees

SIZE = 2304
PAD = 16
WEST, NORTH = 23, 8
COLS, ROWS = 43, 19
BASE = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/'
PROJECTS = ['NRCAN-Lake_Nipissing_2020_2-1m', 'ON-SPL_ON_West_Nipissing_UTM17_2020-1m',
            'ON-SPL_ON_Espanola_UTM17_2021-1m', 'ON-SPL_ON_Parry_Sound_UTM17_2019-1m']
CACHE = Path('output/lidar/shore')


def shore():
    rings = []
    with gzip.open('public/lake/shore.bin') as f:
        n = struct.unpack('<5I', f.read(20))[-1]
        for _ in range(n):
            count = struct.unpack('<I', f.read(4))[0]
            rings.append(np.frombuffer(f.read(count*8), '<f4').reshape(-1, 2))
    lake = Polygon(rings[0], rings[1:])
    # Game z grows south. Rasterise in game coordinates, row zero north.
    grid = Affine.translation(-WEST*SIZE, -NORTH*SIZE) * Affine.scale(8, 8)
    edge = rasterize([(lake.boundary, 1)], (ROWS*SIZE//8, COLS*SIZE//8), transform=grid, all_touched=True)
    wet = rasterize([(lake, 1)], edge.shape, transform=grid)
    islands = rasterize([(Polygon(r), 1) for r in rings[1:]], edge.shape, transform=grid)
    return edge, wet, islands


def windows(edge):
    n = SIZE//8
    for j in range(ROWS):
        for i in range(COLS):
            u, v = i*n, j*n
            y, x = np.nonzero(edge[max(0,v-18):v+n+18, max(0,u-18):u+n+18])
            if not len(x):
                continue
            x -= min(u,18)
            y -= min(v,18)
            left, right = max(0, int(x.min())-18), min(n, int(x.max())+19)
            top, bottom = max(0, int(y.min())-18), min(n, int(y.max())+19)
            yield (i-WEST, j-NORTH), Window(u*8+left*8-PAD, v*8+top*8-PAD,
                                      (right-left)*8+2*PAD, (bottom-top)*8+2*PAD)


def download(work):
    with ExitStack() as stack:
        stack.enter_context(rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', AWS_NO_SIGN_REQUEST='YES',
                                        GDAL_HTTP_TIMEOUT='40', GDAL_HTTP_MAX_RETRY='1', GDAL_CACHEMAX=128*1024**2))
        grids = {}
        def fetch(project, kind, win):
            if (project,kind) not in grids:
                src = stack.enter_context(rasterio.open(BASE + project + '-' + kind + '.tif'))
                transform = from_origin(584000-WEST*SIZE, 5122000+NORTH*SIZE, 1, 1)
                grids[project,kind] = stack.enter_context(WarpedVRT(src, crs='EPSG:26917', transform=transform,
                        width=COLS*SIZE, height=ROWS*SIZE, resampling=Resampling.bilinear, nodata=-32767))
            return grids[project,kind].read(1, window=win, masked=True).filled(np.nan)
        CACHE.mkdir(exist_ok=True, parents=True)
        for (i,j), win in work:
            path = CACHE / f'{i}_{j}.npz'
            if path.exists():
                with np.load(path) as data:
                    if data['dtm'].shape == (win.height, win.width):
                        continue
            start = time.monotonic()
            dtm = fetch(PROJECTS[0], 'dtm', win)
            dsm = fetch(PROJECTS[0], 'dsm', win)
            fill = ~np.isfinite(dtm) | ~np.isfinite(dsm)
            if fill.any():
                # The July survey has a lower lake datum than the June flight.
                dtm[fill] = fetch(PROJECTS[1], 'dtm', win)[fill]+.31
                dsm[fill] = fetch(PROJECTS[1], 'dsm', win)[fill]+.31
            fill = ~np.isfinite(dtm) | ~np.isfinite(dsm)
            if fill.any():
                dtm[fill] = fetch(PROJECTS[2], 'dtm', win)[fill]+.53
                dsm[fill] = fetch(PROJECTS[2], 'dsm', win)[fill]+.53
            fill = ~np.isfinite(dtm) | ~np.isfinite(dsm)
            if fill.any():
                dtm[fill] = fetch(PROJECTS[3], 'dtm', win)[fill]
                dsm[fill] = fetch(PROJECTS[3], 'dsm', win)[fill]
            print(i, j, dtm.shape, round(time.monotonic()-start,1), 's, missing', np.isnan(dtm).sum(),
                  'range',np.nanpercentile(dtm,[0,5,95]).round(2), flush=True)
            np.savez(path.with_suffix('.part.npz'), dtm=dtm, dsm=dsm)
            path.with_suffix('.part.npz').replace(path)


# Work in eight metre squares. One extra square across each join
# supplies the corners of the bilinear interpolation on both sides.
N = SIZE // 8
OUT = Path('output/lidar/full')


def spread(a):
    p = np.pad(a, 1)
    return np.maximum.reduce([p[j:j+a.shape[0], i:i+a.shape[1]] for j in range(3) for i in range(3)])


def crop(grid, x, y, width, height):
    a = np.zeros((height, width), grid.dtype)
    u, v = max(0, x), max(0, y)
    b = grid[v:y+height, u:x+width]
    a[v-y:v-y+len(b), u-x:u-x+b.shape[1]] = b
    return a


def levels(work, edge, wet):
    # There is one water plane in the game. The French River descends
    # in steps of several metres. Measure the open water in 128 m squares
    # and extend its level under the banks before subtracting it.
    side = SIZE//128
    grid = np.zeros((ROWS*side, COLS*side), np.float32)
    for (i,j), win in work:
        x, y = win.col_off//8, win.row_off//8
        w, h = win.width//8, win.height//8
        with np.load(CACHE / f'{i}_{j}.npz') as data:
            sample = data['dtm'][::8, ::8]
        if sample.shape != (h,w):
            raise ValueError(f'Incomplete source window {i},{j}')
        open_water = (crop(wet,x,y,w,h) > 0) & (spread(crop(edge,x,y,w,h)) == 0)
        r, c = np.nonzero(open_water & (sample > 165) & (sample < 196))
        a, b = (y+r)//16, (x+c)//16
        keep = (a//side == j+NORTH) & (b//side == i+WEST)
        ids = a[keep]*grid.shape[1]+b[keep]
        values = sample[r[keep], c[keep]]
        order = np.argsort(ids)
        keys, start, count = np.unique(ids[order], return_index=True, return_counts=True)
        values = values[order]
        for key, first, n in zip(keys, start, count):
            if n >= 8:
                level = np.median(values[first:first+n])
                grid.flat[key] = 195.63 if abs(level-195.63) < .12 else level
    return fillnodata(grid, mask=(grid>0).astype('uint8'), max_search_distance=48)


def surface(grid, win):
    def axis(start, length):
        u = (np.arange(length, dtype=np.float32)+start+.5)/128-.5
        return np.floor(u).astype(int), u%1
    x, u = axis(win.col_off, win.width)
    y, v = axis(win.row_off, win.height)
    rows = grid[:,x]*(1-u) + grid[:,x+1]*u
    return rows[y]*(1-v[:,None]) + rows[y+1]*v[:,None]


def pack(i, j, win, shore, wet, islands, path, datum, joins):
    data = np.load(path)
    dtm, dsm = data['dtm'], data['dsm']
    data.close()
    w, h = win.width//8, win.height//8
    x, y = win.col_off//8, win.row_off//8
    sx, sy = x-(i+WEST)*N, y-(j+NORTH)*N
    # Use the same coast on either side of a sheet boundary.
    coast = crop(shore, x-17, y-17, w+34, h+34)
    distance = np.where(coast, 0, 19).astype(np.uint8)
    for k in range(1, 18):
        coast = spread(coast)
        distance[(distance > k) & (coast > 0)] = k
    distance = distance[17:-17, 17:-17]
    lake = crop(wet, x, y, w, h)
    island = crop(islands, x, y, w, h).astype(bool)
    use = island | ((distance <= 16) & ((lake == 0) | (distance <= 1)))
    valid = blocks(np.isfinite(dtm)).all((2, 3))
    missing = int(((distance == 0) & ~valid).sum())
    use &= valid
    zero = surface(datum, win)
    height = np.where(np.isfinite(dtm), dtm-zero, 0)
    dz, dx = np.gradient(height)
    slope = np.hypot(dx, dz)
    canopy = np.nan_to_num(dsm-dtm)
    bare = np.clip((2.5-canopy)/2, 0, 1)*np.clip((slope-.06)/.23, 0, 1)
    face = np.clip((slope-.36)/.45, 0, 1)*np.clip((3.2-height)/2, 0, 1)
    rock = blocks(np.maximum(bare, face)).mean((2, 3))
    # Keep every metre at the water, then two metres on the first
    # ledge and exposed inland rock. The canopy hides the wider grid.
    mode = np.where((distance == 0) | ((distance == 1) & (lake == 0)), 2,
                    np.where((distance <= 2) | (rock > .32), 1, 0))
    weight = np.clip(17-distance.astype(int), 1, 3)
    weight[island] = 3
    base = np.rint(height[::8, ::8]*10).clip(0, 1022).astype(int)
    cells = base+1 + (np.rint(rock*4).clip(0, 3).astype(int)<<10) + (weight<<12) + (mode<<14)
    # No data on the back face of a coast sheet. Fade through the
    # last two squares to meet the unchanged radar terrain.
    cells[~use] = 0
    grid = np.zeros((N+3, N+3), '<u2')
    u, v = max(-1, sx), max(-1, sy)
    stop, end = min(N+2, sx+w), min(N+2, sy+h)
    grid[v+1:end+1, u+1:stop+1] = cells[v-sy:end-sy, u-sx:stop-sx]
    if not grid.any():
        return None, missing
    # Reprojection and slope estimates can differ near the edges of
    # cropped windows. Use one copy of the three shared rows or columns,
    # including their fine heights, on both sides of every join.
    detail = np.zeros((*grid.shape, 64), '<i2')
    for resolution, step in [(1, 2), (2, 1)]:
        r, c = np.nonzero(grid >> 14 == resolution)
        r, c = r-1-sy, c-1-sx
        values = np.rint(blocks(height)[r, c, ::step, ::step]*10).clip(0, 1022)
        delta = values-base[r,c,None,None]
        detail[r+1+sy,c+1+sx,:(8//step)**2] = delta.reshape(len(r),(8//step)**2)
        # A cliff can rise more than a signed byte of decimetres
        # within one square. Give just those blocks whole metre grids
        # with absolute 16-bit heights.
        high = ((delta < -128) | (delta > 127)).any((1,2))
        if high.any():
            a, b = r[high], c[high]
            grid[a+1+sy,b+1+sx] |= 3<<14
            full = np.rint(blocks(height)[a,b]*10).clip(0,1022)
            detail[a+1+sy,b+1+sx] = full.reshape(len(a),64)
    for key, edge in [((i-1,j,0), np.s_[:,:3]), ((i,j-1,1), np.s_[:3,:])]:
        if key in joins:
            grid[edge], detail[edge] = joins.pop(key)
    joins[i,j,0] = grid[:,-3:].copy(), detail[:,-3:].copy()
    joins[i,j,1] = grid[-3:].copy(), detail[-3:].copy()
    parts = [grid.tobytes(), detail[grid>>14==1,:16].astype('i1').tobytes(),
             detail[grid>>14==2].astype('i1').tobytes(), detail[grid>>14==3].tobytes()]
    # Detect leaders across the join, but emit each once. A 2304 m
    # sheet ends on a grove boundary as well as a survey boundary.
    mask = spread(spread(use)).repeat(8, 0).repeat(8, 1)
    r, c, top, diameter = crown_tops(dtm, np.where(mask, dsm, dtm))
    row, col = r+sy*8, c+sx*8
    keep = (row>=0) & (row<SIZE) & (col>=0) & (col<SIZE) & use[r//8, c//8]
    trees = encode_trees(row[keep], col[keep], top[keep], diameter[keep], SIZE)
    header = struct.pack('<4siiHHI', b'KWH2', i*SIZE, j*SIZE, SIZE, SIZE, len(trees))
    return gzip.compress(header + b''.join(parts) + trees, compresslevel=6, mtime=0), missing


def bake(work, edge, wet, islands):
    datum = levels(work, edge, wet)
    OUT.mkdir(exist_ok=True, parents=True)
    files, joins = {}, {}
    for (i,j), win in work:
        name = f'{i}_{j}'
        path = CACHE / (name + '.npz')
        raw, missing = pack(i, j, win, edge, wet, islands, path, datum, joins)
        if raw:
            target = OUT / (name + '.bin')
            target.write_bytes(raw)
            files[i,j] = target
        print(name, len(raw or b''), missing, flush=True)
    total = sum(p.stat().st_size for p in files.values())
    print(len(files), 'sheets,', total, 'bytes')
    if total > 40_000_000:
        raise ValueError('Shore exceeds the download budget')
    root = Path('public/lake/relief')
    root.mkdir(exist_ok=True)
    for file in files.values():
        (root / file.name).write_bytes(file.read_bytes())
    ids = ','.join(f'[{i},{j}]' for i,j in sorted(files))
    Path('shared/laserIndex.js').write_text(
        '// Packed survey sheets, west to east. Generated by tools/lidar_lake.py.\n'
        f'export const sheets=[{ids}]\n')


if __name__ == '__main__':
    signal.alarm(1800)
    edge, wet, islands = shore()
    work = list(windows(edge | islands))
    if sys.argv[1:] == ['pack']:
        bake(work, edge, wet, islands)
    else:
        download(work)
