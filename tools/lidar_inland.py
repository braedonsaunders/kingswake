"""Laser heights for all the land behind the shore strip.

  python3 tools/lidar_inland.py <cache-folder>         read the surveys
  python3 tools/lidar_inland.py <cache-folder> pack [inside outside [folder]]
      write public/lake/inland. The two numbers are the miss in metres
      allowed before a square keeps its two metre samples, within and
      beyond walking reach. A third argument writes a trial elsewhere.

Every sheet is 2304 m square. It keeps a height every eight metres, and
two metre samples in the squares where eight metres would miss a ledge,
a gully or the top of a ridge. docs/geography.md says which surveys are
used. Needs NumPy, SciPy, rasterio, Shapely and pyproj."""
from multiprocessing import Pool, get_context
from pathlib import Path
import gzip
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
from scipy import ndimage
from shapely.geometry import Polygon

BASE = 'https://canelevation-dem.s3.ca-central-1.amazonaws.com/hrdem-lidar/'
# In order of preference, with the metres added to put each on the heights
# of the first. Measured as the median difference on level dry ground where
# two surveys overlap. Their water differs by the season they were flown.
PROJECTS = [('NRCAN-Lake_Nipissing_2020_2-1m', 0.0),
            ('ON-SPL_ON_West_Nipissing_UTM17_2020-1m', .11),
            ('ON-SPL_ON_Espanola_UTM17_2021-1m', .07),
            ('ON-SPL_ON_Parry_Sound_UTM17_2019-1m', .08),
            ('ON-SPL_ON_Greater_Sudbury_UTM17_2022-1m', -.08)]
# The lake in the Nipissing survey, the zero of the game's water.
LAKE = 195.63
SIZE = 2304
FINE, N = 2, 1153             # two metre samples along a sheet, ends shared
CELLS = SIZE // 8             # eight metre squares along a sheet
WEST, EAST, NORTH, SOUTH = -23, 27, -10, 10
HX, HZ = 51200, 23040         # half of the 20 m chart
BLEND = 64                    # metres over which a survey meets the old map
ROOT = Path(__file__).resolve().parent.parent
OPTS = dict(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR', AWS_NO_SIGN_REQUEST='YES',
            GDAL_HTTP_TIMEOUT='60', GDAL_HTTP_MAX_RETRY='4', GDAL_HTTP_RETRY_DELAY='2',
            GDAL_HTTP_MERGE_CONSECUTIVE_RANGES='YES', GDAL_HTTP_MULTIRANGE='YES',
            GDAL_CACHEMAX=96*1024**2, VSI_CACHE=True, CPL_VSIL_CURL_CACHE_SIZE=64*1024**2)


def outline():
    with gzip.open(ROOT/'public/lake/shore.bin') as f:
        buf = f.read()
    _, nx, nz, step, n = struct.unpack_from('<5I', buf, 0)
    at, rings = 20, []
    for _ in range(n):
        count = struct.unpack_from('<I', buf, at)[0]
        rings.append(np.frombuffer(buf, '<f4', count*2, at+4).reshape(-1, 2))
        at += 4 + 8*count
    # The chart the game stands on until a sheet arrives, in metres.
    rows = np.frombuffer(buf, '<i2', nx*nz, at).reshape(nz, nx)
    radar = np.cumsum(rows, axis=1, dtype=np.int16).astype('float32') / 4
    return rings, radar


def land_sheets(radar):
    out = []
    for j in range(NORTH, SOUTH):
        for i in range(WEST, EAST):
            c0, c1 = max(0, (i*SIZE+HX)//20), min(radar.shape[1], ((i+1)*SIZE+HX)//20+1)
            r0, r1 = max(0, (j*SIZE+HZ)//20), min(radar.shape[0], ((j+1)*SIZE+HZ)//20+1)
            if c1 > c0 and r1 > r0 and (radar[r0:r1, c0:c1] > 0).any():
                out.append((i, j))
    # The Mattawa valley runs on past the east edge of the chart.
    for j in range(-14000//SIZE-1, 1050//SIZE+1):
        for i in range(EAST):
            if i*SIZE >= HX - SIZE and i >= 22 and (i, j) not in out:
                out.append((i, j))
    # The walking country first.
    out.sort(key=lambda s: max(abs((s[0]+.5)*SIZE)/44000, abs((s[1]+.5)*SIZE)/16000))
    return out


# --- reading ---------------------------------------------------------------
sources, cache = {}, None


def start(folder):
    global cache
    cache = Path(folder)
    rasterio.Env(**OPTS).__enter__()


def read_window(project, i, j):
    if project not in sources:
        # The two metre overview. Reading a metre survey to halve it would cost four times.
        sources[project] = rasterio.open(BASE + project + '-dtm.tif', overview_level=0)
    transform = from_origin(584000+i*SIZE-1, 5122000-j*SIZE+1, FINE, FINE)
    with WarpedVRT(sources[project], crs='EPSG:26917', transform=transform, width=N, height=N,
                   resampling=Resampling.bilinear, src_nodata=-32767, nodata=-32767) as v:
        return v.read(1, masked=True).filled(np.nan)


def fetch(ij):
    i, j = ij
    path = cache/f'{i}_{j}.npz'
    if path.exists():
        return ij, 0
    began = time.monotonic()
    h = np.full((N, N), np.nan, 'float32')
    src = np.zeros((N, N), 'uint8')
    for k, (project, _) in enumerate(PROJECTS):
        if np.isfinite(h).all():
            break
        for attempt in range(5):
            try:
                a = read_window(project, i, j)
                break
            except rasterio.errors.RasterioError:
                sources.pop(project, None)
                if attempt == 4:
                    raise
                time.sleep(3)
        fill = ~np.isfinite(h) & np.isfinite(a)
        h[fill] = a[fill]
        src[fill] = k+1
    # Decimetres above the sea, as surveyed. The offsets go in when packing.
    part = path.with_name(path.stem+'.part.npz')
    np.savez_compressed(part, dm=np.rint(np.nan_to_num(h)*10).astype('int16'), src=src)
    part.replace(path)
    return ij, time.monotonic()-began


def download(folder, work):
    Path(folder).mkdir(parents=True, exist_ok=True)
    with Pool(14, initializer=start, initargs=(folder,)) as pool:
        for n, (ij, seconds) in enumerate(pool.imap_unordered(fetch, work)):
            if n % 50 == 0:
                print(n, '/', len(work), ij, round(seconds, 1), 's', flush=True)


# --- packing ---------------------------------------------------------------
ease = lambda t: t*t*(3-2*t)


def lay(sheet):
    """One sheet's metres above the sea, offsets applied, and where surveyed."""
    with np.load(sheet) as data:
        src = data['src']
        h = data['dm'].astype('float32')/10
    h += np.array([0]+[o for _, o in PROJECTS], 'float32')[src]
    return h, src > 0


def water_levels(folder, work, rings):
    """The French River falls in steps below the lake. The game has one water,
    so the land beside each pool is measured from the level of that pool."""
    lake = Polygon(rings[0], rings[1:])
    cell = 128
    cols, rows = (EAST-WEST)*SIZE//cell, (SOUTH-NORTH)*SIZE//cell
    west, north = WEST*SIZE, NORTH*SIZE
    shape = ((SOUTH-NORTH)*SIZE//8, (EAST-WEST)*SIZE//8)
    grid8 = rasterio.Affine.translation(west, north)*rasterio.Affine.scale(8, 8)
    wet = rasterize([(lake, 1)], shape, transform=grid8)
    edge = rasterize([(lake.boundary, 1)], shape, transform=grid8, all_touched=True)
    open_water = (wet > 0) & ~ndimage.binary_dilation(edge > 0, np.ones((3, 3)))
    levels = np.zeros((rows, cols), 'float32')
    per = cell//8
    for i, j in work:
        h, known = lay(folder/f'{i}_{j}.npz')
        a = h[:-1:4, :-1:4]
        u, v = (i-WEST)*CELLS, (j-NORTH)*CELLS
        ok = open_water[v:v+CELLS, u:u+CELLS] & known[:-1:4, :-1:4] & (a > 165) & (a < 196)
        n = CELLS//per
        for y in range(n):
            for x in range(n):
                sample = a[y*per:(y+1)*per, x*per:(x+1)*per][ok[y*per:(y+1)*per, x*per:(x+1)*per]]
                if len(sample) >= 8:
                    level = float(np.median(sample))
                    levels[v//per+y, u//per+x] = LAKE if abs(level-LAKE) < .35 else level
    filled = fillnodata(levels.copy(), mask=(levels > 0).astype('uint8'), max_search_distance=48)
    filled[filled == 0] = LAKE
    # Back from the water the land goes over to the lake's own level.
    # A channel far narrower than a square still counts as water beside it.
    dry = ndimage.distance_transform_edt(~(wet > 0).reshape(rows, per, cols, per).any((1, 3)))*cell
    far = ease(np.clip((dry-256)/1500, 0, 1))
    # The shore strip covers whole islands from the pool around them. So here.
    isles = rasterize([(Polygon(r), 1) for r in rings[1:]], shape, transform=grid8)
    far[isles.reshape(rows, per, cols, per).any((1, 3))] = 0
    return (filled*(1-far)+LAKE*far).astype('float32')


def grid_at(levels, i, j):
    """Water level at the two metre samples of one sheet."""
    def axis(start):
        u = (start + np.arange(N)*FINE)/128 - .5
        a = np.clip(np.floor(u).astype(int), 0, None)
        return a, (u-a).astype('float32')
    x, u = axis((i-WEST)*SIZE)
    y, v = axis((j-NORTH)*SIZE)
    x2 = np.minimum(x+1, levels.shape[1]-1)
    y2 = np.minimum(y+1, levels.shape[0]-1)
    top = levels[y][:, x]*(1-u) + levels[y][:, x2]*u
    low = levels[y2][:, x]*(1-u) + levels[y2][:, x2]*u
    return top*(1-v[:, None]) + low*v[:, None]


def radar_at(radar, xs, zs):
    """The same bilinear reading of the 20 m chart that the game makes."""
    fx = np.clip((xs+HX)/20-.5, 0, radar.shape[1]-1.001)
    fz = np.clip((zs+HZ)/20-.5, 0, radar.shape[0]-1.001)
    u, v = fx.astype(int), fz.astype(int)
    tx, tz = (fx-u).astype('float32'), (fz-v).astype('float32')
    top = radar[v][:, u]*(1-tx) + radar[v][:, u+1]*tx
    low = radar[v+1][:, u]*(1-tx) + radar[v+1][:, u+1]*tx
    return top*(1-tz[:, None]) + low*tz[:, None]


def valley():
    """The 80 m heights of the Mattawa valley, as shared/mattawa.js reads them."""
    import base64
    import re
    text = (ROOT/'shared/mattawaData.js').read_text()
    data = re.search(r"relief\s*=\s*['\"]([A-Za-z0-9+/=]+)['\"]", text).group(1)
    return np.frombuffer(base64.b64decode(data), 'uint8').astype('float32')


def old_at(radar, terrain, xs, zs):
    """The ground the game draws where no sheet is: the chart, and the valley east of it."""
    a = radar_at(radar, xs, zs)
    if xs[-1] <= 50600:
        return a
    u = np.minimum(170.999, (xs-49960)/80)
    v = (zs+14760)/80
    b = np.floor(u).astype(int)
    c = np.floor(v).astype(int)
    k, l = (u-b).astype('float32'), (v-c).astype('float32')
    at = lambda dy, dx: terrain[np.clip(172*(c[:, None]+dy)+b[None, :]+dx, 0, len(terrain)-1)]
    h = (at(0, 0)*(1-k)+at(0, 1)*k)*(1-l[:, None])+(at(1, 0)*(1-k)+at(1, 1)*k)*l[:, None]
    ramp = ease(np.clip((zs+14000)/4400, 0, 1))*ease(np.clip((1050-zs)/5200, 0, 1))
    f = (ease(np.clip((xs-50600)/570, 0, 1))[None, :]*ramp[:, None]).astype('float32')
    return a+f*(np.maximum(.7, h)-a)


def survey_weight(folder, work):
    """Nought where nothing was flown, one from BLEND metres inside a survey,
    on the eight metre nodes of the whole map."""
    cols, rows = (EAST-WEST)*CELLS+1, (SOUTH-NORTH)*CELLS+1
    known = np.ones((rows, cols), bool)
    for i, j in work:
        _, k = lay(folder/f'{i}_{j}.npz')
        u, v = (i-WEST)*CELLS, (j-NORTH)*CELLS
        known[v:v+CELLS+1, u:u+CELLS+1] &= k[::4, ::4]
    # A few missing returns inside a survey are filled from around them.
    holes, count = ndimage.label(~known)
    size = np.bincount(holes.ravel(), minlength=count+1)
    real = (size > 160)[holes] & ~known
    d = ndimage.distance_transform_edt(~real).astype('float32')*8
    return ease(np.clip((d-8)/BLEND, 0, 1)).astype('float32'), known, real


def heights(folder, radar, levels, weight, ij, terrain):
    """Game metres above the water at every two metre sample of a sheet."""
    i, j = ij
    h, known = lay(folder/f'{i}_{j}.npz')
    if not known.all():
        if known.any():
            h = fillnodata(np.where(known, h, 0), mask=known.astype('uint8'), max_search_distance=64)
        h = np.where(h > 100, h, LAKE)
    h = h - grid_at(levels, i, j)
    u, v = (i-WEST)*CELLS, (j-NORTH)*CELLS
    w = weight[v:v+CELLS+1, u:u+CELLS+1]
    if (w < 1).any():
        t = np.arange(N)/4
        a = np.minimum(t.astype(int), CELLS-1)
        f = (t-a).astype('float32')
        rows = w[a]*(1-f[:, None]) + w[a+1]*f[:, None]
        w2 = rows[:, a]*(1-f) + rows[:, a+1]*f
        old = old_at(radar, terrain, i*SIZE+np.arange(N)*FINE, j*SIZE+np.arange(N)*FINE)
        h = h*w2 + old*(1-w2)
    return h.astype('float32')


def coarse_fill(a):
    """Eight metre corners spread back over the two metre samples."""
    c = a[::4, ::4]
    t = np.arange(N)/4
    k = np.minimum(t.astype(int), CELLS-1)
    f = (t-k).astype('float32')
    rows = c[k]*(1-f[:, None]) + c[k+1]*f[:, None]
    return rows[:, k]*(1-f) + rows[:, k+1]*f


def block_max(a):
    """Largest of the 5 x 5 samples in each eight metre square, edges shared."""
    out = np.zeros((CELLS, CELLS), a.dtype)
    for y in range(5):
        for x in range(5):
            np.maximum(out, a[y:y+N-4:4, x:x+N-4:4], out=out)
    return out


def choose(h, radar, i, j, tolerance, terrain):
    """Which squares need their two metre samples."""
    dm = np.rint(h*10)
    flat = coarse_fill(dm)
    miss = block_max(np.abs(dm-flat))
    gz, gx = np.gradient(h, FINE)
    steep = block_max(np.hypot(gx, gz).astype('float32')) > .6
    old = old_at(radar, terrain, i*SIZE+np.arange(N)*FINE, j*SIZE+np.arange(N)*FINE)
    # Squares beside land count too, so no edge at the water is left straight.
    land = ndimage.binary_dilation(block_max((old > -1).astype('uint8')) > 0, np.ones((3, 3)))
    return land & ((miss > tolerance*10+.5) | (steep & (miss > tolerance*7+.5)))


def predict(c):
    """Each height less what its three neighbours suggest."""
    a = c.astype('int32')
    a = np.diff(a, axis=0, prepend=0)
    a = np.diff(a, axis=1, prepend=0)
    a = a.astype('int16').view('uint16')
    return (a & 255).astype('uint8').tobytes() + (a >> 8).astype('uint8').tobytes()


# The 25 samples of a square but its four corners, which the coarse grid holds.
INNER = [(y, x) for y in range(5) for x in range(5) if not (y in (0, 4) and x in (0, 4))]


def encode(ij, h, wanted, near):
    i, j = ij
    dm = np.rint(h*10).astype('int32')
    coarse = dm[::4, ::4]
    rest = dm - np.rint(coarse_fill(dm.astype('float32'))).astype('int32')
    ys, xs = np.nonzero(wanted)
    values = np.zeros((len(ys), len(INNER)), 'int32')
    for n, (y, x) in enumerate(INNER):
        values[:, n] = rest[ys*4+y, xs*4+x]
    # An edge shared with a square of eight metre samples stays straight,
    # or the two would part. `near` holds the chosen squares of the whole map.
    u, v = (i-WEST)*CELLS+1, (j-NORTH)*CELLS+1
    for dy, dx, side in [(-1, 0, lambda y, x: y == 0), (1, 0, lambda y, x: y == 4),
                         (0, -1, lambda y, x: x == 0), (0, 1, lambda y, x: x == 4)]:
        flat = ~near[v+ys+dy, u+xs+dx]
        for n, (y, x) in enumerate(INNER):
            if side(y, x):
                values[flat, n] = 0
    # What the page will draw. Two squares share an edge, so set, not add.
    flat = coarse_fill(dm.astype('float32'))
    drawn = flat.copy()
    for n, (y, x) in enumerate(INNER):
        drawn[ys*4+y, xs*4+x] = flat[ys*4+y, xs*4+x] + np.clip(values[:, n], -127, 127)
    bits = np.packbits(wanted.ravel(), bitorder='little').tobytes()
    header = struct.pack('<4siiI', b'KWI1', i*SIZE, j*SIZE, len(ys))
    body = header + predict(coarse) + bits + np.clip(values, -127, 127).astype('int8').tobytes()
    return gzip.compress(body, compresslevel=9, mtime=0), len(ys), drawn.astype('float32')/10


# Within reach of a walker the squares are chosen finer than beyond it.
WALK_X, WALK_Z = 53500, 16000


def tolerances(i, j, inside, outside):
    """The allowed miss in metres, square by square."""
    x = i*SIZE+np.arange(CELLS)*8+4
    z = j*SIZE+np.arange(CELLS)*8+4
    return np.where((np.abs(x)[None, :] < WALK_X) & (np.abs(z)[:, None] < WALK_Z), inside, outside).astype('float32')


job = {}


def pick(ij):
    i, j = ij
    h = heights(job['folder'], job['radar'], job['levels'], job['weight'], ij, job['terrain'])
    return ij, choose(h, job['radar'], i, j, tolerances(i, j, *job['tolerance']), job['terrain'])


def write(ij):
    """Pack one sheet and count how far it lies from the two metre survey."""
    i, j = ij
    chosen = job['chosen']
    u, v = (i-WEST)*CELLS+1, (j-NORTH)*CELLS+1
    h = heights(job['folder'], job['radar'], job['levels'], job['weight'], ij, job['terrain'])
    raw, count, drawn = encode(ij, h, chosen[v:v+CELLS, u:u+CELLS], chosen)
    (job['out']/f'{i}_{j}.bin').write_bytes(raw)
    miss = np.abs(drawn-h)[:-1, :-1]
    x = i*SIZE+np.arange(N-1)*FINE
    z = j*SIZE+np.arange(N-1)*FINE
    old = old_at(job['radar'], job['terrain'], x, z)
    walk = (old > .5) & (np.abs(x)[None, :] < 44000) & (np.abs(z)[:, None] < 16000)
    return len(raw), count, np.histogram(np.minimum(miss[walk], 9.99), 1000, (0, 10))[0]


def pack(folder, out, inside=.3, outside=.7):
    rings, radar = outline()
    work = land_sheets(radar)
    terrain = valley()
    levels = water_levels(folder, work, rings)
    weight, known, real = survey_weight(folder, work)
    print('nodes without survey', int(real.sum()), 'small holes filled', int((~known & ~real).sum()), flush=True)
    chosen = np.zeros(((SOUTH-NORTH)*CELLS+2, (EAST-WEST)*CELLS+2), bool)
    out.mkdir(parents=True, exist_ok=True)
    for old in out.glob('*.bin'):
        old.unlink()
    job.update(folder=folder, radar=radar, terrain=terrain, levels=levels, weight=weight,
               tolerance=(inside, outside), chosen=chosen, out=out)
    with get_context('fork').Pool(8) as pool:
        for (i, j), squares in pool.imap_unordered(pick, work):
            u, v = (i-WEST)*CELLS+1, (j-NORTH)*CELLS+1
            chosen[v:v+CELLS, u:u+CELLS] = squares
    total = blocks = 0
    hist = np.zeros(1000, int)
    # A fresh set of workers sees the squares of the whole map.
    with get_context('fork').Pool(8) as pool:
        for size, count, h in pool.imap_unordered(write, work):
            total += size
            blocks += count
            hist += h
    if out == ROOT/'public/lake/inland':
        ids = ','.join(f'[{i},{j}]' for i, j in sorted(work))
        (ROOT/'shared/inlandIndex.js').write_text(
            '// Inland survey sheets. Generated by tools/lidar_inland.py.\n'
            f'export const sheets=[{ids}]\n')
    cum = np.cumsum(hist)/hist.sum()
    at = lambda q: round((int(np.searchsorted(cum, q))+1)/100, 2)
    print(len(work), 'sheets,', total, 'bytes,', blocks, 'two metre squares')
    print('walking land, miss against the two metre survey: median', at(.5), '95%', at(.95), '99.9%', at(.999),
          'worst', round((np.nonzero(hist)[0].max()+1)/100, 2), 'beyond 1.5 m', round(float(1-cum[149]), 7), flush=True)


if __name__ == '__main__':
    folder = Path(sys.argv[1])
    if sys.argv[2:3] == ['pack']:
        tolerance = [float(a) for a in sys.argv[3:5]]
        pack(folder, Path(sys.argv[5]) if len(sys.argv) > 5 else ROOT/'public/lake/inland', *tolerance)
    else:
        download(folder, land_sheets(outline()[1]))
