// All distances in metres, Y up. Both the simulation and the surface nets in
// land.js interpolate the same lattice. A positive sample means empty space.
export const CELL = 0.375;
export const LIMIT = 72;
export const SIZE = 2 * LIMIT / CELL + 1;
export const BED = -28; // lattice Y, a continuous bedrock layer at -10.5 m
const STEP = 0.45;

const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
const mix = (a, b, t) => a + (b - a) * t;
function smooth(a, b, x) {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

function hash(x, z) {
  let h = Math.imul(x, 1597334677) ^ Math.imul(z, 3812015801);
  h = Math.imul(h ^ (h >>> 16), 0x7feb352d);
  h = Math.imul(h ^ (h >>> 15), 0x846ca68b);
  return ((h ^ (h >>> 16)) >>> 0) / 2147483648 - 1;
}

// Smooth, signed value noise. No seed state or dependence on traversal order.
function noise(x, z) {
  const i = Math.floor(x), j = Math.floor(z);
  const u = smooth(0, 1, x - i), v = smooth(0, 1, z - j);
  return mix(mix(hash(i, j), hash(i + 1, j), u),
             mix(hash(i, j + 1), hash(i + 1, j + 1), u), v);
}

function knob(x, z, w, d) {
  const f = Math.max(0, 1 - (x / w) ** 2 - (z / d) ** 2);
  return f * f;
}

// The hand-shaped shoreline is a signed distance in plan. Carry the same
// profile below water, easing it out into the shelves of the lake bed.
function province(x, z) {
  const ax = Math.abs(x);
  const rolls = noise(x / 10 + 14, z / 9 + 9);
  const grain = noise((x + z * 0.34) / 3.8, z / 2.7);
  const chips = noise((x - z * 0.17) / 1.3, z / 1.7);
  const coast = 3.5 * rolls + 1.24 * grain + 0.38 * chips;
  const side = smooth(1, 14, ax);
  let h = -5.9 + 0.9 * rolls + 0.28 * grain;

  if (z > 3 && ax < 49) {
    // A low, open walk down to the water between two larger shoulders.
    const d = 25.5 - Math.sqrt((x * 0.64) ** 2 + (z - 39.5) ** 2)
      + coast * side + 4.2 * knob(x + 16, z - 15, 11, 12)
      + 4.8 * knob(x - 24, z - 21, 13, 13) - 3.4 * knob(x - 34, z - 38, 9, 11);
    const knolls = 5.4 * knob(x + 28, z - 35, 13, 17)
      + 4.1 * knob(x - 25, z - 22, 11, 13)
      + 6.3 * knob(x - 14, z - 51, 21, 13)
      + 3.4 * knob(x + 11, z - 49, 14, 11);
    const relief = (knolls + 1.16 * rolls + 0.45 * grain + 0.12 * chips)
      * smooth(1, 14, Math.abs(z - 34) + ax);
    let y = d < 0 ? d * (0.49 + side * 0.29)
      : d * (0.34 - 0.007 * Math.min(d, 20)) + relief * smooth(0, 4, d);
    const meadow = smooth(8, 4.4, Math.sqrt((ax - 13) ** 2 + (z - 28) ** 2));
    y = mix(y, (x < 0 ? 3.15 : 3.45) + 0.05 * grain + 0.024 * chips, meadow);
    h = Math.max(h, y);
  }

  if (z < -12 && ax < 56) {
    // A harbor between two points, a town bench, then climbing country.
    const d = 20 - Math.sqrt((x * 0.49) ** 2 + (z + 46) ** 2)
      + side * coast + 6 * knob(x + 21, z + 23, 16, 15)
      + 7.5 * knob(x - 17, z + 24, 12, 14);
    const hills = 7 * knob(x + 18, z + 47, 21, 16)
      + 5.4 * knob(x - 24, z + 42, 14, 17)
      + 5 * knob(x - 1, z + 57, 25, 12);
    let y = d < 0 ? d * 0.74 : Math.min(3.4, d * 0.41)
      + smooth(0, 4, d) * (hills + 1.3 * rolls + 0.5 * grain + 0.16 * chips);
    y = mix(y, 2.95 + 0.12 * grain + 0.04 * chips,
            smooth(13, 8, Math.sqrt((x - 2) ** 2 + (z + 40) ** 2)));
    h = Math.max(h, y);
  }

  if (Math.abs(z) < 19 && ax < 47) {
    // The narrow saddle is bracketed by broken, glacially scoured granite
    // faces. Offset the grain along the strike of the rock.
    const flank = smooth(1.2, 10, ax);
    const spine = flank * (1.55 * Math.sin(x * 0.22) + 1.03 * Math.sin(x * 0.46));
    const width = 4.3 + flank * (2.3 + 1.65 * Math.sin(x * 0.29) + 1.6 * rolls)
      + 2.4 * knob(x + 14, z, 12, 17);
    const d = Math.min(width - Math.abs(z - spine), (40 - ax) * 0.84)
      + flank * (0.81 * grain + 0.32 * chips);
    const ledges = noise(x / 2.6 - z / 7, z / 5);
    const summit = 7.25 + flank * (1.5 + 2.1 * rolls + 1.2 * grain + 0.34 * chips
      + 5.7 * knob(x + 14, z, 12, 13) + 6.4 * knob(x - 21, z, 13, 11)
      + 2.7 * knob(x + 31, z + 2, 7, 10) + 1.35 * ledges);
    const face = d * (d < 0 ? 1.64 : 2.9 + flank * (0.9 + 1.52 * ledges));
    const cap = summit - 0.22 * (z - spine) ** 2;
    const shoulder = Math.max(0, 1 - Math.abs(face - cap) / 2);
    h = Math.max(h, Math.min(face, cap) - 0.5 * shoulder * shoulder);
  }

  if (ax > 41) {
    const reef = Math.max(
      6.2 - Math.sqrt(((x + 55) * 0.74) ** 2 + (z - 15 + 0.33 * (x + 55)) ** 2),
      4.3 - Math.sqrt((x + 48) ** 2 + (z - 23) ** 2),
      5.8 - Math.sqrt(((x - 53) * 0.78) ** 2 + (z + 14 - 0.36 * (x - 53)) ** 2),
      3.6 - Math.sqrt((x - 48) ** 2 + (z + 20) ** 2)
    ) + 0.58 * coast;
    h = Math.max(h, Math.min(reef * 1.56, 4.6 + 1.1 * grain + rolls));
  }
  return h;
}

// The uncut height field is immutable and shared between worlds. Scale
// vertical distance toward normal distance so a sphere cuts a steep face at
// the same resolution as a level meadow.
let original;
function landscape() {
  if (original) return original;
  const height = new Float32Array(SIZE * SIZE);
  const scale = new Float32Array(height.length);
  for (let z = 0, i = 0; z < SIZE; z++) {
    for (let x = 0; x < SIZE; x++, i++) {
      height[i] = province(x * CELL - LIMIT, z * CELL - LIMIT);
    }
  }
  for (let i = 0; i < height.length; i++) {
    const dx = ((height[i + 1] ?? height[i]) - (height[i - 1] ?? height[i])) / (2 * CELL);
    const dz = ((height[i + SIZE] ?? height[i]) - (height[i - SIZE] ?? height[i])) / (2 * CELL);
    scale[i] = 1 / Math.sqrt(1 + dx * dx + dz * dz);
  }
  return original = { height, scale };
}

const grid = v => clamp((v + LIMIT) / CELL, 0, SIZE - 1);
const index = v => Math.min(SIZE - 2, Math.floor(v));
function bilerp(a, b, c, d, u, v) {
  return mix(mix(a, b, u), mix(c, d, u), v);
}

export class Terrain {
  constructor(edits = []) {
    const { height, scale } = landscape();
    this.base = height;
    this.scale = scale;
    // Only columns touched by excavation need volumetric storage.
    this.cuts = new Array(height.length);
    this.low = new Int8Array(height.length);
    this.high = new Int8Array(height.length);

    // One bit per water layer, bit 0 at sea level. Only the outside lake
    // starts filled. Even an initially landlocked depression stays dry.
    this.open = new Uint32Array(height.length);
    this.flood = new Uint32Array(height.length);
    for (let i = 0; i < height.length; i++) {
      this.low[i] = Math.floor(height[i] / CELL);
      this.high[i] = this.low[i] + 1;
      this.open[i] = (1 << Math.max(0, -this.low[i])) - 1;
    }
    this.flood[0] = this.open[0];
    this.spread([0]);
    this.restore(edits);
  }

  restore(edits) {
    // Rebuild once when a save contains retaining banks or closed cuts.
    if (edits.some(e => e.fill)) {
      for (const e of edits) this.edit(e, true);
      this.reflow();
    } else for (const e of edits) this.edit(e);
  }

  reflow() {
    this.flood.fill(0);
    this.flood[0] = this.open[0];
    this.spread([0]);
  }

  // Each pass closes the vertical runs in a column, then crosses their
  // open faces. Excavation expands the wet set. Sealing a wet voxel
  // invalidates connectivity, so dams trigger a new flood from the lake.
  spread(queue) {
    const { open, flood } = this;
    for (let n = 0; n < queue.length; n++) {
      const i = queue[n];
      let bits = flood[i];
      for (;;) {
        const next = (bits | bits << 1 | bits >>> 1) & open[i];
        if (next === bits) break;
        bits = next;
      }
      flood[i] = bits;
      for (let dir = 0; dir < 4; dir++) {
        const j = i + (dir === 0 ? -SIZE : dir === 1 ? SIZE : dir === 2 ? -1 : 1);
        if (j < 0 || j >= open.length || (dir === 2 && i % SIZE === 0)
            || (dir === 3 && j % SIZE === 0)) continue;
        const newBits = bits & open[j] & ~flood[j];
        if (newBits) {
          flood[j] |= newBits;
          queue.push(j);
        }
      }
    }
  }

  // i is a flattened XZ index, k an integer Y in lattice units.
  sample(i, k) {
    const column = this.cuts[i];
    if (column && k >= BED && k <= this.high[i]) return column[k - BED];
    return (k * CELL - this.base[i]) * this.scale[i];
  }

  edit(e, replay = false) {
    if (!e || ![e.x, e.y, e.z, e.r].every(Number.isFinite)) return false;
    const { x, y, z, r } = e;
    if (r <= 0 || r > 2.15 || Math.abs(x) > LIMIT + r || Math.abs(z) > LIMIT + r) return false;
    const fill = e.fill === true;
    const grade = Number.isFinite(e.level);
    if (grade && (fill ? e.level <= y : e.level >= y)) return false;
    // Keep one empty layer above the surface for the mesh extractor.
    if (fill && y + r > 34) return false;
    const band = r + CELL * 2;
    const x0 = Math.ceil(grid(x - band)), x1 = Math.floor(grid(x + band));
    const z0 = Math.ceil(grid(z - band)), z1 = Math.floor(grid(z + band));
    const k0 = Math.max(BED + 1, Math.ceil((y - band) / CELL));
    const k1 = Math.floor((y + band) / CELL);
    const changed = [];
    let crossed = false;
    for (let j = z0; j <= z1; j++) {
      for (let a = x0; a <= x1; a++) {
        const i = j * SIZE + a;
        const d2 = (a * CELL - LIMIT - x) ** 2 + (j * CELL - LIMIT - z) ** 2;
        if (d2 > band * band || (!fill && k0 > this.high[i]) || k1 < BED + 1) continue;
        const top = fill ? k1 : Math.min(k1, this.high[i]);
        for (let k = k0; k <= top; k++) {
          let dist = r - Math.sqrt(d2 + (k * CELL - y) ** 2);
          // Trim the brush at foot height. Repeated strokes shape a level
          // terrace without eating through its floor or overshooting it.
          if (grade) dist = Math.min(dist, (k * CELL - e.level) * (fill ? -1 : 1));
          const old = this.sample(i, k);
          const terrain = fill ? -dist : dist;
          if (dist < -2 * CELL || (fill ? terrain >= old : terrain <= old)) continue;
          if ((terrain > 0) !== (old > 0) ||
              ((grade || r < .9) && Math.abs(old) < CELL && Math.abs(terrain - old) > .025 && Math.abs(terrain) < CELL && d2 < r * r)) crossed = true;
          changed.push(i, k, terrain);
        }
      }
    }
    if (!crossed) return false;

    const queue = [];
    let sealed = false;
    for (let n = 0; n < changed.length; n += 3) {
      const i = changed[n], k = changed[n + 1], d = changed[n + 2];
      let column = this.cuts[i];
      if (!column || (fill && k1 >= this.high[i])) {
        const high = fill ? Math.max(k1 + 1, this.high[i]) : this.high[i];
        const expanded = new Float32Array(high - BED + 1);
        if (column) expanded.set(column);
        for (let b = column ? this.high[i] + 1 : BED; b <= high; b++) {
          expanded[b - BED] = (b * CELL - this.base[i]) * this.scale[i];
        }
        column = this.cuts[i] = expanded;
        this.high[i] = high;
      }
      column[k - BED] = d;
      this.low[i] = Math.min(this.low[i], k - 1);
      if (k <= 0 && d <= 0 && (this.open[i] & (1 << -k))) {
        this.open[i] &= ~(1 << -k);
        if (this.flood[i] & (1 << -k)) sealed = true;
      }
      if (k <= 0 && d > 0 && !(this.open[i] & (1 << -k))) {
        this.open[i] |= 1 << -k;
        // Revisit the old water at this cut, including adjacent columns
        // that may never have been edited. No lake-wide refresh on a dig.
        if (this.flood[i]) queue.push(i);
        for (const delta of [-SIZE, SIZE, -1, 1]) {
          if (this.flood[i + delta] & (1 << -k)) queue.push(i + delta);
        }
      }
    }
    if (!replay) {
      if (sealed) this.reflow();
      else this.spread(queue);
    }
    return true;
  }

  layer(i, k, u, v) {
    return bilerp(this.sample(i, k), this.sample(i + 1, k),
                  this.sample(i + SIZE, k), this.sample(i + SIZE + 1, k), u, v);
  }

  density(x, y, z) {
    const gx = grid(x), gz = grid(z), gy = y / CELL;
    const a = index(gx), b = index(gz), i = b * SIZE + a, k = Math.floor(gy);
    const u = gx - a, v = gz - b;
    return mix(this.layer(i, k, u, v), this.layer(i, k + 1, u, v), gy - k);
  }

  solid(x, y, z) {
    return this.density(x, y, z) <= 0;
  }

  // The topmost positive-to-negative crossing, optionally ignoring roofs
  // higher than the step allowance. Solve along a vertical line exactly.
  ground(x, z, limit) {
    const gx = grid(x), gz = grid(z);
    const a = index(gx), b = index(gz), i = b * SIZE + a;
    const u = gx - a, v = gz - b;
    const { cuts, high } = this;
    let k = Math.max(high[i], high[i + 1], high[i + SIZE], high[i + SIZE + 1]);
    if (!cuts[i] && !cuts[i + 1] && !cuts[i + SIZE] && !cuts[i + SIZE + 1]) {
      const d = this.layer(i, k, u, v);
      return CELL * (k - d / (d - this.layer(i, k - 1, u, v)));
    }
    let above = this.layer(i, k, u, v);
    let highest;
    while (k > BED) {
      const below = this.layer(i, --k, u, v);
      if (below <= 0 && above > 0) {
        const y = CELL * (k + below / (below - above));
        if (y <= limit) return y;
        highest ??= y;
      }
      above = below;
    }
    return highest ?? BED * CELL;
  }

  height(x, z) {
    return this.ground(x, z, Infinity);
  }

  floor(x, y, z) {
    return this.ground(x, z, y + STEP);
  }

  water(x, z) {
    const gx = grid(x), gz = grid(z), a = index(gx), b = index(gz);
    const i = b * SIZE + a, f = this.flood;
    return !!((f[i] | f[i + 1] | f[i + SIZE] | f[i + SIZE + 1]) & 1)
      && this.layer(i, 0, gx - a, gz - b) > 0;
  }

  wet(x, y, z) {
    if (y >= 0 || y <= BED * CELL) return false;
    const gx = grid(x), gz = grid(z), a = index(gx), b = index(gz);
    const i = b * SIZE + a, f = this.flood;
    const bits = f[i] | f[i + 1] | f[i + SIZE] | f[i + SIZE + 1];
    return !!(bits & (3 << Math.floor(-y / CELL))) && !this.solid(x, y, z);
  }

  canBoat(x, z) {
    if (!this.water(x, z)) return false;
    // Check every layer between the skiff's keel and the seated crew.
    for (let k = -2; k <= 4; k++) {
      if (k !== 0 && this.solid(x, k * CELL, z)) return false;
    }
    return true;
  }

  ray(origin, dir, maxDistance) {
    const len = Math.sqrt(dir.x ** 2 + dir.y ** 2 + dir.z ** 2);
    if (!len || !Number.isFinite(maxDistance) || maxDistance < 0) return null;
    const dx = dir.x / len, dy = dir.y / len, dz = dir.z / len;
    const { x, y, z } = origin;
    const inside = t => this.solid(x + t * dx, y + t * dy, z + t * dz);
    let t = 0;
    while (!inside(t)) {
      if (t >= maxDistance) return null;
      t = Math.min(t + CELL / 4, maxDistance);
    }
    let lo = Math.max(0, t - CELL / 4);
    for (let i = 0; i < 12; i++) {
      const mid = (lo + t) * 0.5;
      if (inside(mid)) t = mid;
      else lo = mid;
    }
    return { x: x + t * dx, y: y + t * dy, z: z + t * dz };
  }
}
