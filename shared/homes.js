import {gap,swing} from './swing.js'
// Player buildings only. Metres from the finished floor. The door always
// faces local +Z. Keep this module usable by both the renderer and the server.
export const homes = {
  cottage:    { w: 5, d: 5, wall: .37, door: 1.68, lintel: 2.32, ceiling: 2.94, top: 5.38 },
  smithy:     { w: 6, d: 5, wall: .38, door: 4.2, lintel: 2.73, ceiling: 3.1, top: 5.32 },
  watchtower: { w: 4, d: 4, wall: .46, door: 1.5, lintel: 2.35, ceiling: 3, top: 11.5 },
  beacon:     { w: 5, d: 5, wall: .54, door: 1.6, lintel: 2.4, ceiling: 3.12, top: 18.6 },
  keep:       { w: 16, d: 12, wall: .82, door: 3, lintel: 3.15, ceiling: Infinity, top: 4.2 },
  wall:       { w: 4, d: 1, top: 3.28 },
  cabin:      { w: 5, d: 4, wall: .3, door: 1.3, lintel: 2.12, ceiling: 2.55, top: 4.5 },
  tavern:     { w: 8, d: 6, wall: .34, door: 1.6, lintel: 2.3, ceiling: 3.05, top: 6.4 },
};

export const council = { w: 8, d: 5.8, z: -2.16, wall: .55, door: 2.1, lintel: 2.86, ceiling: 4.25, top: 15 };
export const turret = { x: 6.45, z: 4.45, radius: 1.5 };

// Major furnishings. [centre X, centre Z, width, depth, top] in plan space.
// Leave an uninterrupted route from each portal into the centre of its room.
export const fittings = {
  cottage: {
    hearth: [1.55, -.9, 1.06, 1.96, 2.94],
    bed: [-.9, -1.63, 2.14, .94, .73],
    table: [-1.19, .37, .8, 1.62, .82],
    bench: [-.51, .37, .32, 1.4, .47],
    settle: [-1.89, .37, .34, 1.55, .92],
    chest: [1.72, 1.41, .64, 1.21, .66],
    fuel: [1.81, .45, .53, .66, .61],
  },
  cabin: {
    hearth: [-1.75, -.55, .9, 1.3, 2.55],
    bed: [1.25, -1.12, 1.9, .98, .72],
    bunk: [1.27, .72, 1.86, .92, .72],
    chest: [-1.62, 1.05, .9, .5, .55],
  },
  tavern: {
    hearth: [-3.05, -.9, 1, 1.9, 3.05],
    bar: [1.9, -1.65, 2.9, .62, 1.05],
    casks: [2.35, -2.42, 2.4, .5, 1.3],
    left: [-1.35, 1, 1.5, .8, .78],
    right: [2.35, 1.15, 1.5, .8, .78],
  },
  smithy: {
    forge: [-1.7, -.8, 1.87, 1.66, 3.1],
    bar: [-1.7, .249, .08, .446, 1.02],
    bellows: [-.228, -1.626, .947, .657, 1.27],
    anvil: [-1.23, 1.19, 1.04, .62, 1],
    trough: [-2.26, 1.03, .58, 1.56, .67],
    counter: [1.65, 1.46, 1.69, .69, .96],
    worktop: [2.14, -.43, .86, 2.22, .95],
    billets: [.36, -1.78, 1.96, .55, .85],
  },
  watchtower: {
    ladder: [0, -1.21, .88, .7, 3],
    arms: [-1.31, -.15, .43, 1.85, 2.12],
    desk: [1.14, -.54, .7, 1.69, .85],
  },
  beacon: {
    ladder: [0, -1.46, .86, 1.02, 3.12],
    table: [-1.48, -.44, .8, 2, .88],
    casks: [1.48, -1.21, .85, 1.41, 1.13],
    bunk: [1.44, .66, .87, 2.16, .74],
  },
  keep: {
    well: [-3.61, 2.77, 1.89, 1.65, 2.48],
    stall: [4.21, 2.81, 2.7, 1.5, 2.6],
    stores: [-6.48, -.57, 1.24, 3.12, 1.57],
    hearth: [0, -3.98, 2.6, 1.13, 4.25],
    left: [-2.17, -2.01, 1.84, 2.8, .92],
    right: [2.17, -2.01, 1.84, 2.8, .92],
  },
};

// The floors overhead that a ladder goes up to, and the line it is climbed on.
// `at` is where the climber hangs, `off` where they step away from the top of
// it. Nobody walks into the hatch by mistake: `hatch` is x0, x1, z0, z1.
export const lofts = {
  watchtower: { y: 7.04, at: [0, -.5], off: [0, -1.32], face: [0, -1], half: 1.69, head: 2.19, hatch: [-.5, .5, -1, -.06] },
  beacon: { y: 13.64, at: [0, -.52], off: [0, .52], face: [0, -1], round: 2.42, head: 2.19, house: [1.27, 1.47], door: .47, hatch: [-.5, .5, -1.27, -.04] },
  wall: { y: 2.674, at: [0, -.92], off: [0, -.26], face: [0, 1], back: true },
};
export const railTop = .95;

function aloft(kind, u, v, foot, pad) {
  const loft = lofts[kind], up = foot - loft.y, a = Math.abs(u);
  // Between the crenels and the drop there is room for one behind the other.
  if (kind === 'wall') return v > .02 - pad && foot < homes.wall.top || v < -.5 + pad * .4 && up < .3;
  // The boards themselves, and the roof over whoever stands on them.
  if (up < -.05 || up > loft.head) return foot < homes[kind].top;
  const [x0, x1, z0, z1] = loft.hatch;
  if (up < 2 && u > x0 - pad && u < x1 + pad && v > z0 - pad && v < z1 + pad) return true;
  if (loft.half) { const far = Math.max(a, Math.abs(v)); return up < railTop && far > loft.half - pad && far < loft.half + .1 + pad; }
  const r = Math.hypot(u, v), [inner, outer] = loft.house;
  if (r > loft.round - pad) return up < railTop + .1 && r < loft.round + .12 + pad;
  return r > inner - pad && r < outer + pad && !(v > 0 && a < loft.door - pad);
}

export function homeFloor(b, x, z, feet = -Infinity) {
  const loft = Object.hasOwn(lofts, b.kind) && feet > b.y + lofts[b.kind].y - .62 ? lofts[b.kind] : null;
  if (loft) {
    const { w, d } = homes[b.kind], u = Math.abs(b.r & 1 ? z - b.z : x - b.x), v = Math.abs(b.r & 1 ? x - b.x : z - b.z);
    return u <= w / 2 && v <= d / 2 ? b.y + loft.y : -Infinity;
  }
  if (!Object.hasOwn(homes, b.kind) || b.kind === 'wall') return -Infinity;
  const { w, d } = homes[b.kind];
  const dx = Math.abs(x - b.x), dz = Math.abs(z - b.z);
  return (b.r & 1 ? dz <= w / 2 && dx <= d / 2 : dx <= w / 2 && dz <= d / 2)
    ? b.y : -Infinity;
}

function shell(plan, u, v, foot, pad) {
  const w = plan.w / 2, d = plan.d / 2;
  if (u >= w + pad || Math.abs(v) >= d + pad || foot >= plan.top) return false;
  const head = foot + 1.72;
  if (head > plan.ceiling || u > w - plan.wall - pad || v < -d + plan.wall + pad) return true;
  return v > d - plan.wall - pad && (u > plan.door / 2 - pad || head > plan.lintel);
}

const obstacles = Object.fromEntries(Object.entries(fittings).map(([kind, items]) => [kind, Object.values(items)]));

export function homeCollision(b, x, y, z, pad = 0) {
  if (!Object.hasOwn(homes, b.kind)) return false;
  const plan = homes[b.kind], dx = x - b.x, dz = z - b.z, foot = y - b.y;
  // Inverse of Three's positive Y rotation, exact even on shared edges.
  const r = b.r & 3;
  const u = r === 1 ? -dz : r === 2 ? -dx : r === 3 ? dz : dx;
  const v = r === 1 ? dx : r === 2 ? -dz : r === 3 ? -dx : dz;
  const a = Math.abs(u), c = Math.abs(v);
  if (a >= plan.w / 2 + pad || c >= plan.d / 2 + pad || foot + 1.72 <= -3) return false;
  if (foot > (lofts[b.kind]?.y ?? Infinity) - .6) return a < plan.w / 2 && c < plan.d / 2 + (b.kind === 'wall' ? pad : 0) && aloft(b.kind, u, v, foot, pad);
  if (b.kind === 'wall') return foot < plan.top;
  if (foot + 1.72 <= -.36) return false;
  if (b.entry && Math.abs(v-plan.d/2)<.12+pad && a<plan.door/2 && foot<plan.lintel &&
      a>=gap(plan.door,swing(b.entry.open,b.entry.motion))) return true;
  if (foot < -.53 || shell(plan, a, v, foot, pad)) return true;
  if (b.kind === 'keep') {
    if (shell(council, a, v - council.z, foot, pad)) return true;
    if (foot < 16 && (a - turret.x) ** 2 + (c - turret.z) ** 2 < (turret.radius + pad) ** 2) return true;
    // Pilasters and gate cheeks project beyond the two wall planes.
    if (Math.abs(a - 3.533) < .252 + pad &&
        Math.abs(Math.abs(v - council.z) - 2.868) < .254 + pad && foot < 10.96) return true;
    if (v > 4.61 - pad && a < 2.86 + pad && foot < 6.6) {
      const crown = 3.264 - .22 * Math.min(a + pad, 1.305) ** 2;
      if (a > plan.door / 2 - pad || foot + 1.72 > crown) return true;
    }
  }
  const custom=b.kind==='cottage'&&b.furniture
  for (const obstacle of obstacles[b.kind]) {
    if(custom&&obstacle!==fittings.cottage.hearth)continue
    const [cx,cz,w,d,h]=obstacle;
    if (foot < h && Math.abs(u - cx) < w / 2 + pad && Math.abs(v - cz) < d / 2 + pad) return true;
  }
  return false;
}
