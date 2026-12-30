import {upperFloor,houseCollision} from "./joinery.js";
// Metres. All six modules carry their own planking, including the narrow
// thresholds. A wall or rail goes 2 m from the centre of a full bay.
export const pieces = {
  deck:   { w: 3, d: 3, name: 'Pile deck', cost: { wood: 3 },
    desc: 'Lay a 3 m square of planks on piles. Extend the shore into a pier.' },
  canopy: { w: 3, d: 3, name: 'Shingle pavilion', cost: { wood: 5 },
    desc: 'A deck under a cedar roof. Walk in from any side or join bays end to end.' },
  window: { w: 3, d: 1, name: 'Shutter wall', cost: { wood: 2 },
    desc: 'Frame a view of the lake with a 3 m wall and open shutters.' },
  arch:   { w: 3, d: 1, name: 'Bell arch', cost: { wood: 3 },
    desc: 'A walk-through gateway with a brass harbour bell and plank threshold.' },
  rail:   { w: 3, d: 1, name: 'Quay rail', cost: { wood: 1 },
    desc: 'Guard a 3 m edge with a low, cross-braced rail.' },
  trophy: { w: 2, d: 1, name: 'Stag trophy', cost: { wood: 2, ore: 1 },
    desc: 'Display a carved stag and a pair of axes on a freestanding rack.' },
};

// Shared by the joinery and the movement checks. Origin at the plank tops.
export const frame = {
  pileLength: 4.8, corner: 1.25, jamb: 1.34, railTop: 1.06, tie: 2.51,
  bell: { y: 2.58, z: .327, clapper: 2.395 },
};

// A quarter turn only swaps axes since the footprint and colliders are
// symmetric about both local axes. No trig drift on half-grid boundaries.
export function survey(terrain, b) {
  const { w, d } = pieces[b.kind];
  const [width, depth] = b.r % 2 ? [d, w] : [w, d];
  let high = -Infinity, low = Infinity;
  // Include the perimeter, centre and interior, finer than the terrain
  // lattice. A crest between the feet must not stick through the planks.
  for (let dx = -width / 2; dx <= width / 2; dx += .25) {
    for (let dz = -depth / 2; dz <= depth / 2; dz += .25) {
      const h = terrain.height(b.x + dx, b.z + dz);
      high = Math.max(high, h);
      low = Math.min(low, h);
    }
  }
  // Match the landing's 33 cm freeboard. Above it cut the piles in 20 cm
  // rises so neighbouring bays share a level across small ground ripples.
  const rises = Math.max(0, Math.ceil((high * 100 - 25) / 20));
  const y = (33 + 20 * rises) / 100;
  return { low, high, y };
}

export function pieceHeight(terrain, b) {
  return survey(terrain, b).y;
}

export function pieceError(terrain, b) {
  const { low, high, y } = survey(terrain, b);
  if (!Number.isFinite(low) || !Number.isFinite(high)) return 'No footing here';
  // Allow the lake bed to fall away, leaving at least 20 cm of pile buried.
  if (b.block) return "";
  if ((b.datum ?? y) - low > frame.pileLength - .2) return 'Piles cannot reach bottom';
  if (b.datum == null && high - Math.max(0, low) > 1.2) return 'Ground too steep for a level deck';
  return '';
}

// The caller selects completed pieces and applies the player's step limit.
// Include both edges so adjoining decks have no cracks at exact grid points.
export function pieceFloor(b, x, z, feet = b.y) {
  const plan = pieces[b.kind];
  if (!plan) return -Infinity;
  const dx = Math.abs(x - b.x), dz = Math.abs(z - b.z);
  return (b.r % 2 ? dz <= plan.w / 2 && dx <= plan.d / 2
                  : dx <= plan.w / 2 && dz <= plan.d / 2) ? upperFloor(b,x,z,feet) : -Infinity;
}

export function pieceCollision(b, x, y, z, height=1.72) {
  if (!Object.hasOwn(pieces, b.kind)) return false;
  const dx = Math.abs(x - b.x), dz = Math.abs(z - b.z);
  const u = b.r % 2 ? dz : dx, v = b.r % 2 ? dx : dz;
  const foot = y - b.y, head = foot + height;
  // pieceFloor resolves the step up from the lake. At a raised trestle
  // the floor may be out of reach but still low enough to hit one's head.
  if (b.block && foot < -.53 && head > -b.baseDepth && u < 1.5 && v < 1.5) return true;
  if (foot < -.53 && foot > -frame.pileLength && !b.on) {
    const { w, d } = pieces[b.kind];
    if (u < w / 2 && v < d / 2 && head > -.31) return true;
    if (Math.abs(u - (w / 2 - .25)) < .24 && Math.abs(v - (d / 2 - .25)) < .24) return true;
  }
  if (b.kind === "deck" && b.joinery) return houseCollision(b,x,y,z,height);
  if (head <= 0 || u > 1.5 || v > 1.5) return false;
  // Include about 15 cm of body clearance around the solid timbers.
  switch (b.kind) {
    case 'canopy': {
      const edge = Math.max(u, v) > frame.corner - .26;
      const post = Math.min(u, v) > frame.corner - .26;
      const ceiling = edge ? frame.tie : 3.37 - .64 * u;
      return (post && foot < frame.tie) || (head > ceiling && foot < 3.68 - .64 * u);
    }
    case 'arch': {
      // Only the street face carries a bell. Resolve the clapper on a
      // jump without narrowing either end of the walk-through opening.
      const r = b.r & 3;
      const front = (r % 2 ? x - b.x : z - b.z) * (r < 2 ? 1 : -1);
      const d2 = u * u + (front - frame.bell.z) ** 2;
      if (foot < 2.8 && (head > frame.bell.clapper - .038 && d2 < .188 ** 2 ||
                         head > frame.bell.y - .119 && d2 < .281 ** 2)) return true;
      return v < .34 && foot < 3.08 &&
        (u > frame.jamb - .29 || head > 2.57 - .47 * u * u);
    }
    case 'window': return v < .33 && foot < 2.86;
    case 'rail': return v < .25 && y < b.y + frame.railTop;
    case 'trophy': return u < .94 && v < .41 && foot < 2.06;
    default: return false;
  }
}
