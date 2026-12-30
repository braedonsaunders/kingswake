"""Pack crown tops from aligned metre grids. Only vegetation is retained."""
import numpy as np


def crown_tops(dtm, dsm):
    # Use the surface to find leaders, then subtract the ground beneath
    # each one. Subtracting first makes the downhill branches win on cliffs.
    h = np.nan_to_num(dsm - dtm, nan=0.)
    valid = (h >= 3) & (h < 40)
    top = np.where(valid, dsm, 0.).astype(np.float32)
    pad = np.pad(top, 1)
    rows, cols = top.shape
    score = 12 * top
    for i, j in ((0, 1), (2, 1), (1, 0), (1, 2)):
        score += pad[i:i + rows, j:j + cols]
    # A soft maximum over two metres separates crowns while ignoring
    # spikes in single returns. Resolve equal heights in scan order.
    high = np.pad(score, 2)
    peaks = valid & (score > top * 14)
    for i in range(-2, 3):
        for j in range(-2, 3):
            if not 0 < i*i + j*j <= 4:
                continue
            other = high[2+i:2+i+rows, 2+j:2+j+cols]
            peaks &= score > other if (i, j) < (0, 0) else score >= other
    r, c = np.nonzero(peaks)
    # Count the upper crown area. Where crowns touch, the nearer leader
    # owns each return. Ignore flat roofs and decks without a tufted top.
    height = h[r, c]
    owner = np.zeros(h.shape, dtype=np.uint32)
    ids = np.arange(1, len(r)+1, dtype=np.uint32)
    rough = np.zeros(len(r), dtype=np.float32)
    for i, j in sorted(((i, j) for i in range(-9, 10) for j in range(-9, 10)
                        if i*i + j*j <= 81), key=lambda p: p[0]**2 + p[1]**2):
        y = (r+i).clip(0, rows-1)
        x = (c+j).clip(0, cols-1)
        if i*i + j*j <= 4:
            rough += np.minimum(1, np.abs(top[y, x] - top[r, c]))
        take = (owner[y, x] == 0) & valid[y, x] & (h[y, x] > .42 * height)
        owner[y[take], x[take]] = ids[take]
    area = np.bincount(owner.ravel(), minlength=len(r)+1)[1:]
    keep = (area >= 6) & (rough > 2)
    return r[keep], c[keep], height[keep], 2*np.sqrt(area[keep]/np.pi)


def pack_trees(dtm, dsm, x, z):
    """North first, pixel centres half a metre from the tile corner x,z."""
    r, c, h, width = crown_tops(dtm, dsm)
    return encode_trees(r, c, h, width, dtm.shape[1])


def encode_trees(r, c, h, width, stride):
    # Pixel delta in scan order. A zero skips 255 empty metres. The low
    # five bits give metres above ground minus three, the high three
    # bits the equivalent crown diameter in 1.5 m steps from 3 m.
    gaps = np.diff(r*stride + c, prepend=-1)
    shape = np.rint(h-3).clip(0, 31).astype(np.uint8)
    shape |= np.rint((width-3)/1.5).clip(0, 7).astype(np.uint8) << 5
    buf = bytearray()
    for gap, form in zip(gaps.tolist(), shape.tolist()):
        skip, last = divmod(gap-1, 255)
        buf.extend(bytes(skip))
        buf.extend((last+1, form))
    return bytes(buf)
