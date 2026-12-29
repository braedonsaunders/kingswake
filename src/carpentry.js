import {snowOn} from './seasonView.js'
import {edgeSlot, lift, paints} from '../shared/joinery.js';
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { skin } from './surfaces.js';
const real = typeof document !== 'undefined';
import { pieces, frame } from '../shared/carpentry.js';

// Finished face of the floor at Y=0, front at +Z. Nothing projects into
// the next bay, including the eaves and the open shutters.
const oak = 0x895935, heart = 0x603d29, tar = 0x412c22, honey = 0xbd8650;
const pine = [0xad7a4c, 0xc18f5e, 0xb18358, 0xa67449, 0xb98a60];
const shakes = [0x82432d, 0x85482f, 0x713d30, 0x905035, 0x773c2a];
const paint = 0x286064, gold = 0xe3ae56, brass = 0xd69a49, iron = 0x514d47;
const sides = [-1, 1], halfPi = Math.PI / 2;

// Tileable grain with fibres bending around knots. One small mipmapped
// texture, also available when constructing the kit without a DOM.
let grainMap;
function woodGrain() {
  if (grainMap) return grainMap;
  const w = 512, h = 128, pixels = new Uint8Array(w * h * 4);
  let seed = 1387;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = x / w * Math.PI * 2, v = y / h * Math.PI * 2;
    const knot = Math.exp(-((x - 145) ** 2 / 347 + (y - 52) ** 2 / 32))
      + .55 * Math.exp(-((x - 379) ** 2 / 145 + (y - 98) ** 2 / 14));
    const phase = v * 11 + 1.7 * Math.sin(u + v * 3) + .8 * Math.sin(3 * u - v)
      + .32 * Math.sin(7 * u + 2 * v) + 18 * knot;
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const fibre = .6 * Math.sin(phase * 3 + Math.sin(4 * u)) + .4 * Math.sin(phase * 5);
    const ring = Math.cos(phase * .5) ** 12;
    const c = 236 + 12 * Math.sin(phase + .8) - 42 * ring + 15 * fibre
      - 86 * knot + (seed / 4294967296 - .5) * 24;
    const i = (x + y * w) * 4;
    pixels[i] = Math.min(255, c + 6);
    pixels[i + 1] = Math.min(255, c);
    pixels[i + 2] = Math.min(255, c - 6 * ring);
    pixels[i + 3] = 255;
  }
  const map = new T.DataTexture(pixels, w, h);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.magFilter = T.LinearFilter;
  map.minFilter = T.LinearMipmapLinearFilter;
  map.generateMipmaps = true;
  map.anisotropy = 4;
  map.colorSpace = T.SRGBColorSpace;
  map.needsUpdate = true;
  grainMap = map;
  return map;
}

// Sawn and weathered oak. The local tint still sets the stain.
export function oakFinish(material) {
  if (!real) { material.map = woodGrain(); return; }
  skin(material, 'timber', { unit: [1.1, .95], tone: [.6, .55, .46], own: .25, bump: 1.1 });
}

// Hew the four long edges of larger stock. Local X follows the grain,
// including on the rafters, braces and uprights.
function stock(length, h, d) {
  if (Math.min(h, d) < .065) return new T.BoxGeometry(length, h, d).toNonIndexed();
  const a = d / 2, b = h / 2, c = Math.min(.014, a * .2, b * .2);
  const section = new T.Shape();
  section.moveTo(-a + c, -b);
  section.lineTo(a - c, -b);
  section.lineTo(a, -b + c);
  section.lineTo(a, b - c);
  section.lineTo(a - c, b);
  section.lineTo(-a + c, b);
  section.lineTo(-a, b - c);
  section.lineTo(-a, -b + c);
  section.closePath();
  return new T.ExtrudeGeometry(section, { depth: length, bevelEnabled: false })
    .translate(0, 0, -length / 2).rotateY(halfPi);
}

const wood = new T.MeshStandardMaterial({ vertexColors: true, roughness: .84 });
const metal = new T.MeshStandardMaterial({ vertexColors: true, roughness: .45, metalness: .65 });
const bone = new T.MeshStandardMaterial({ vertexColors: true, roughness: .74 });
class Workshop {
  batches = new Map();
  board = 0;

  add(mat, geometry, tint, x, y, z) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    g.translate(x, y, z);
    const color = new T.Color(tint), count = g.attributes.position.count;
    const colors = new T.BufferAttribute(new Float32Array(count * 3), 3);
    for (let i = 0; i < count; i++) colors.setXYZ(i, color.r, color.g, color.b);
    g.setAttribute('color', colors);
    if (!this.batches.has(mat)) this.batches.set(mat, []);
    this.batches.get(mat).push(g);
  }

  bar(x, y, z, length, h, d, tint, pitch = 0, alongZ = false, roll = 0) {
    const g = stock(length, h, d);
    const { position: p, uv, normal } = g.attributes;
    const offset = ++this.board * .618;
    const density = real ? .62 : 2;
    for (let i = 0; i < p.count; i++) {
      const u = Math.abs(normal.getX(i)) > .9 ? p.getZ(i) : p.getX(i);
      uv.setXY(i, offset + u * .5, offset * .61 + (p.getY(i) + p.getZ(i) * .7) * density);
    }
    if (roll) g.rotateX(roll);
    g.rotateZ(pitch);
    if (alongZ) g.rotateY(-halfPi);
    this.add(wood, g, tint, x, y, z);
  }

  upright(x, z, bottom, top, width, tint, depth = width) {
    this.bar(x, (top + bottom) / 2, z, top - bottom, width, depth, tint, halfPi);
  }

  // Sloping beam in XY, or ZY with x and z exchanged for side trusses.
  brace(x1, y1, x2, y2, z, h, d, tint, alongZ = false) {
    const mid = (x1 + x2) / 2;
    this.bar(alongZ ? z : mid, (y1 + y2) / 2, alongZ ? mid : z,
      Math.hypot(x2 - x1, y2 - y1), h, d, tint, Math.atan2(y2 - y1, x2 - x1), alongZ);
  }

  band(x, y, z, w, h, d, tint = iron) {
    this.add(metal, new T.BoxGeometry(w, h, d), tint, x, y, z);
  }

  pin(x, y, z, r = .025, tint = brass, up = false) {
    const g = new T.CylinderGeometry(r, r, .014, 8);
    if (!up) g.rotateX(halfPi);
    this.add(metal, g, tint, x, y, z);
  }

  finish(kind) {
    const group = new T.Group();
    group.name = pieces[kind].name;
    for (const [mat, list] of this.batches) {
      const mesh = new T.Mesh(mergeGeometries(list), mat);
      mesh.castShadow = mesh.receiveShadow = true;
      group.add(mesh);
      for (const g of list) g.dispose();
    }
    return group;
  }
}

function platform(s, { w, d }, solid) {
  const run = w / 2 - .25, span = d / 2 - .25;
  for (const sign of sides) {
    if (!solid) for (const z of [-span, span]) {
      const x = sign * run;
      s.upright(x, z, -frame.pileLength, -.27, .185, tar);
      s.band(x, -.36, z, .197, .055, .197);
      if (d > 1) s.brace(x, -.95, x * .43, -.24, z, .11, .12, heart);
    }
    s.bar(0, -.23, sign * span, w - .08, .16, .17, heart);
    s.bar(0, -.135, sign * (d / 2 - .052), w - .02, .115, .09, oak);
  }
  for (const x of [-run, 0, run]) s.bar(x, -.12, 0, d - .12, .09, .125, heart, 0, true);

  // Five boards per metre. Leave a drainage seam of one centimetre,
  // including the two half seams where modules meet.
  for (let i = 0; i < d * 5; i++) {
    const z = .2 * i + .1 - d / 2;
    s.bar(0, -.04, z, w - .01, .08, .19, pine[(i * 3 + Math.floor(i / 4)) % pine.length]);
    for (const x of [-run, run]) s.pin(x, -.005, z + (i % 2 ? .024 : -.024), .014, iron, true);
  }
}

// Painted lozenges with a brass boss repeat across the joinery.
function badge(s, x, y, z, size, sign) {
  s.bar(x, y, z, size, size, .035, gold, Math.PI / 4);
  s.bar(x, y, z + sign * .021, size * .76, size * .76, .02, paint, Math.PI / 4);
  s.pin(x, y, z + sign * .034, size * .15);
}

function canopy(s) {
  const c = frame.corner, tie = frame.tie;
  for (const sign of sides) {
    const x = sign * c;
    for (const z of [-c, c]) {
      s.upright(x, z, -.05, tie + .08, .19, oak);
      s.upright(x, z, 0, .27, .232, heart);
      s.band(x, .25, z, .24, .052, .24);
      s.band(x, 2.01, z, .207, .054, .207);
      s.brace(x, 2.07, x * .59, tie + .05, z, .128, .14, heart);
      s.brace(z, 2.07, z * .59, tie + .05, x, .128, .14, heart, true);
    }
    s.bar(x, tie + .09, 0, 2.95, .18, .18, heart, 0, true);
    s.bar(0, tie + .095, x, 2.81, .19, .19, oak);
    s.upright(0, x, tie + .16, 3.5, .135, heart);
    for (const dir of sides) {
      s.brace(0, 2.7, dir * .66, 3.04, x, .084, .1, honey);
      s.pin(dir * c, tie + .095, x + sign * .098);
    }
    badge(s, 0, tie + .095, x + sign * .106, .205, sign);
  }

  // Close-laid roof boards behind staggered, overlapping cedar shakes.
  const slope = .64, pitch = Math.atan(slope), rise = 3.57;
  for (const sign of sides) {
    for (const z of [-1.4, -.7, 0, .7, 1.4]) {
      s.brace(0, rise - .125, sign * 1.42, rise - .125 - slope * 1.42, z, .126, .112, heart);
    }
    s.brace(0, rise - .045, sign * 1.45, rise - .045 - slope * 1.45, 0, .06, 2.93, oak);
    for (let row = 0; row < 7; row++) {
      const x = .105 + row * .21;
      const start = row % 2 ? -.13 : 0;
      for (let j = 0; j < 12; j++) {
        const lo = Math.max(0, start + j * .27);
        const hi = Math.min(2.97, start + (j + 1) * .27);
        if (hi <= lo) break;
        const tint = shakes[(row * 7 + j * 3 + (row * j) % 7) % shakes.length];
        s.bar(sign * x, rise - slope * x + .02, (lo + hi - 2.97) / 2, .28, .044,
          hi - lo - .006, tint, -sign * (pitch - .075));
      }
    }
    s.bar(sign * 1.42, 2.57, 0, 2.97, .14, .105, paint, 0, true);
    s.bar(sign * 1.475, 2.56, 0, 2.94, .026, .012, gold, 0, true);
  }
  s.bar(0, 3.61, 0, 2.99, .13, .15, heart, 0, true);
  for (const z of [-1.42, 1.42]) s.band(0, 3.61, z, .16, .137, .065, brass);
}

function jambs(s) {
  for (const sign of sides) {
    const x = frame.jamb * sign;
    s.upright(x, 0, -.04, 2.72, .245, oak, .26);
    s.upright(x, 0, 0, .3, .295, heart, .3);
    s.band(x, .28, 0, .3, .05, .31);
    s.band(x, 2.49, 0, .26, .064, .28);
  }
  s.bar(0, 2.73, 0, 2.98, .18, .31, heart);
  s.bar(0, 2.83, 0, 2.99, .065, .38, honey);
}

function windowWall(s) {
  jambs(s);
  // Let the horizontal logs into the jambs, cutting them short for a
  // clear opening from the sill to the head. The rear face has knee braces.
  for (let i = 0; i < 12; i++) {
    const y = .11 + i * .22, tint = pine[(3 * i) % pine.length];
    if (i < 4 || i >= 10) s.bar(0, y, 0, 2.45, .22, .146, tint);
    else for (const side of sides) s.bar(side * .91, y, 0, .63, .22, .146, tint);
  }
  s.bar(0, .095, 0, 2.48, .19, .21, heart);
  s.bar(0, .933, 0, 1.61, .13, .37, oak);
  s.bar(0, 2.164, 0, 1.6, .134, .25, heart);
  s.bar(0, 2.262, 0, 1.7, .065, .29, honey);
  for (const side of sides) {
    s.upright(side * .636, 0, .95, 2.12, .123, heart, .214);
    s.brace(side * 1.23, .17, side * .605, .9, -.101, .1, .082, oak);
    s.brace(side * 1.23, 2.6, side * .712, 2.23, -.1, .094, .08, oak);
    for (let i = 0; i < 4; i++) s.upright(side * (.765 + .123 * i), .113, .983, 2.086, .118, paint, .056);
    s.brace(side * .728, 1.185, side * 1.16, 1.866, .148, .064, .026, paint);
    for (const y of [1.16, 1.885]) {
      s.band(side * .916, y, .16, .455, .048, .022);
      s.add(metal, new T.CylinderGeometry(.022, .022, .105, 8), iron, side * .704, y, .157);
      for (const x of [.773, 1.078]) s.pin(side * x, y, .174, .013);
    }
    for (const x of [-frame.jamb, frame.jamb]) s.pin(x, 2.73, side * .159);
    badge(s, 0, 2.45, side * .09, .196, side);
  }
}

function arch(s) {
  jambs(s);
  // Two bent ribs meet beneath a pegged king block. Shorter boards
  // close the spandrels while leaving the passage open through the middle.
  for (const sign of sides) {
    for (let i = 0; i < 5; i++) {
      const a = i * .25, b = a + .25;
      const y = x => 2.66 - .47 * x * x;
      const low = a - (i ? .009 : 0), high = b + .009;
      s.brace(sign * low, y(low), sign * high, y(high), 0, .182, .243, i % 2 ? oak : heart);
      if (i > 0) {
        s.upright(sign * (a + .125), 0, y(a + .125) + .015, 2.69, .245, paint, .12);
        for (const face of sides) s.pin(sign * (a + .125), (y(a) + y(b)) / 2, face * .126, .023);
      }
    }
    s.bar(sign * frame.jamb, 1.93, 0, .304, .09, .312, honey);
    badge(s, sign * frame.jamb, 2.21, .14, .16, 1);
    badge(s, sign * frame.jamb, 2.21, -.14, .16, -1);
    // Twin sloped boards shed rain from the lintel.
    s.bar(0, 2.945, sign * .173, 2.989, .075, .414, paint, 0, false, sign * .36);
  }
  s.bar(0, 3.024, 0, 2.99, .091, .162, oak);
  s.upright(0, 0, 2.565, 2.864, .222, honey, .338);
  badge(s, 0, 2.72, -.176, .16, -1);
  const { y, z, clapper } = frame.bell;
  s.band(0, 2.795, .279, .05, .052, .29);
  s.add(metal, new T.TorusGeometry(.056, .013, 6, 12), iron, 0, 2.74, z);
  const profile = [[0, .114], [.055, .111], [.079, .082], [.093, -.034],
    [.131, -.102], [.13, -.119], [.11, -.119], [.07, -.035], [.052, .075], [0, .082]];
  s.add(metal, new T.LatheGeometry(profile.map(([x, y]) => new T.Vector2(x, y)).reverse(), 16),
    brass, 0, y, z);
  for (const [radius, elevation] of [[.081, .069], [.096, -.04], [.13, -.11]]) {
    s.add(metal, new T.TorusGeometry(radius, .006, 5, 16).rotateX(halfPi), gold, 0, y + elevation, z);
  }
  s.band(0, 2.519, z, .02, .274, .02);
  s.add(metal, new T.SphereGeometry(.038, 8, 6), iron, 0, clapper, z);
}

function rail(s) {
  const top = frame.railTop;
  for (const sign of sides) {
    const x = 1.387 * sign;
    s.upright(x, 0, -.03, top, .173, oak);
    s.band(x, .145, 0, .186, .058, .186);
    s.bar(x, top - .04, 0, .215, .08, .211, honey);
    s.brace(0, .21, sign * 1.32, .855, .042, .085, .076, oak);
    s.brace(0, .855, sign * 1.32, .21, -.042, .085, .076, oak);
    for (const face of sides) s.pin(sign * .66, .533, face * .086);
  }
  s.upright(0, 0, 0, .93, .123, heart, .18);
  s.bar(0, .184, 0, 2.65, .112, .126, heart);
  s.bar(0, .895, 0, 2.66, .114, .128, paint);
  s.bar(0, .971, 0, 2.657, .06, .177, honey);
  for (const face of sides) badge(s, 0, .545, face * .105, .183, face);
}

function tine(s, a, b, base, tip, tint = 0xe1c796) {
  const start = new T.Vector3(...a), end = new T.Vector3(...b);
  const direction = end.clone().sub(start);
  const mid = start.lerp(end, .5);
  const g = new T.CylinderGeometry(tip, base, direction.length() + .01, 7);
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize()));
  s.add(bone, g, tint, mid.x, mid.y, mid.z);
}

function carvedStag(s) {
  // Templates taken across the muzzle, forehead and neck. Sunken eyes
  // and a lighter lower jaw separate the carving from the shield.
  const sections = [
    [.38, .947, .052, .046], [.346, .966, .08, .066], [.314, 1.023, .086, .091],
    [.284, 1.092, .101, .123], [.238, 1.145, .137, .156], [.172, 1.159, .15, .181],
    [.101, 1.145, .136, .192], [.043, 1.133, .101, .176],
  ];
  const head = new T.CylinderGeometry(1, 1, 1, 12, sections.length - 1, true);
  const { position: p, uv } = head.attributes;
  for (let i = 0; i < p.count; i++) {
    const [z, centre, w, h] = sections[Math.floor(i / 13)];
    p.setXYZ(i, p.getX(i) * w, centre - p.getZ(i) * h, z);
    uv.setXY(i, z, p.getX(i) + .37 * p.getY(i));
  }
  head.computeVertexNormals();
  s.add(wood, head, 0xc98749, 0, 0, 0);
  function oval(x, y, z, w, h, d, angle, tint) {
    s.add(bone, new T.IcosahedronGeometry(1, 1).scale(w, h, d).rotateZ(angle), tint, x, y, z);
  }
  oval(0, .929, .34, .079, .049, .052, 0, 0xdebb82);
  oval(0, .958, .379, .065, .037, .033, 0, 0x321e19);
  for (const sign of sides) {
    oval(sign * .101, 1.146, .264, .033, .021, .021, .32 * sign, tar);
    oval(sign * .106, 1.144, .279, .015, .014, .01, 0, 0xa86d32);
    oval(sign * .105, 1.144, .285, .01, .012, .007, 0, 0x291f1b);
    oval(sign * .098, 1.171, .267, .034, .01, .012, .38 * sign, 0xd4a371);
    oval(sign * .201, 1.248, .175, .128, .052, .035, .399 * sign, 0xb57b45);
    oval(sign * .21, 1.251, .196, .092, .035, .021, .399 * sign, 0xe3c091);
    // The antlers grow outwards before sweeping upwards and forwards.
    const points = [[.077, 1.255, .172], [.189, 1.411, .139], [.379, 1.477, .108],
      [.537, 1.585, .099], [.647, 1.782, .134], [.706, 1.934, .188], [.689, 2.047, .242]]
      .map(([x, y, z]) => [sign * x, y, z]);
    const radius = [.058, .044, .038, .031, .022, .014, .003];
    for (let i = 0; i < points.length - 1; i++) {
      tine(s, points[i], points[i + 1], radius[i], radius[i + 1], i < 2 ? 0xc7a77a : 0xe4cfa7);
    }
    tine(s, points[1], [sign * .155, 1.572, .248], .03, .018);
    tine(s, [sign * .155, 1.572, .248], [sign * .199, 1.715, .336], .019, .002);
    tine(s, points[2], [sign * .31, 1.797, .205], .029, .003);
    tine(s, points[3], [sign * .495, 1.777, .162], .033, .019);
    tine(s, [sign * .495, 1.777, .162], [sign * .421, 1.948, .231], .021, .002);
    tine(s, points[4], [sign * .826, 1.932, .111], .022, .002);
  }
}

function trophy(s) {
  // Braced feet, pegged rails and two axe rests behind the shield.
  for (const sign of sides) {
    const x = sign * .525;
    s.bar(x, .072, 0, .74, .144, .155, heart, 0, true);
    s.upright(x, -.077, 0, 1.28, .119, oak);
    s.brace(.293, .105, -.077, .476, x, .074, .089, oak, true);
    s.band(x, 1.231, -.077, .13, .048, .137);
    for (const y of [.516, .958]) s.bar(x, y, .024, .202, .064, .251, honey, 0, true);
    s.upright(x, .094, .31, 1.324, .052, honey, .065);
    s.band(x, .44, .094, .064, .238, .074);
    for (let i = 0; i < 5; i++) s.band(x, .358 + i * .041, .094, .07, .013, .078, i % 4 ? heart : brass);
    for (const y of [.37, .515, .96]) s.pin(x, y, .134, .017);
    s.band(x, 1.224, .094, .168, .152, .112);
    // Swept axe cheek and a narrow bevel to catch the light.
    const blade = new T.Shape();
    blade.moveTo(0, .057);
    blade.lineTo(.193, .097);
    blade.quadraticCurveTo(.262, -.03, .19, -.212);
    blade.quadraticCurveTo(.106, -.067, 0, -.056);
    blade.closePath();
    const g = new T.ExtrudeGeometry(blade, { depth: .039, bevelThickness: .007, bevelSize: .006, bevelSegments: 1 });
    if (sign < 0) g.rotateY(Math.PI);
    s.add(metal, g, 0xa1a4a0, x + sign * .058, 1.227, .094 - sign * .0195);
    const edge = new T.Shape();
    edge.moveTo(.178, .094);
    edge.lineTo(.193, .097);
    edge.quadraticCurveTo(.262, -.03, .19, -.212);
    edge.lineTo(.177, -.19);
    edge.quadraticCurveTo(.231, -.028, .178, .094);
    const bevel = new T.ExtrudeGeometry(edge, {depth: .055, bevelEnabled: false});
    if (sign < 0) bevel.rotateY(Math.PI);
    s.add(metal, bevel, 0xe2e5e0, x + sign * .058, 1.227, .094 - sign * .0275);
    s.band(x, 1.109, .094, .073, .019, .088, brass);
    s.band(x, 1.059, .094, .064, .085, .082);
    s.pin(x, 1.225, .156);
  }
  for (const y of [.4, .95, 1.189]) s.bar(0, y, -.105, 1.388, .127, .095, heart);
  for (let i = -3; i <= 3; i++) {
    const bottom = .443 + .084 * Math.abs(i), top = 1.413 - .016 * i * i;
    s.upright(i * .1, .005, bottom, top, .097, Math.abs(i) === 3 ? honey : paint, .103);
    s.pin(i * .1, top - .055, .061, .016);
  }
  badge(s, 0, .763, .073, .172, 1);
  carvedStag(s);
}

const builders = { canopy, window: windowWall, arch, rail, trophy };
const masters = new Map();

export function makePiece(kind, solid=false) {
  const key=solid?kind+"Block":kind;
  if (!Object.hasOwn(pieces, kind)) return new T.Group();
  if (!masters.has(key)) {
    if (!wood.map) oakFinish(wood);
    const shop = new Workshop();
    platform(shop, pieces[kind], solid);
    builders[kind]?.(shop);
    masters.set(key, shop.finish(kind));
  }
  return masters.get(key).clone();
}

// Panel work uses the same mortised stock and grain as the original pier.
// A bay reuses the same buffers as its neighbours even when rotated.

const masonry = new T.MeshStandardMaterial({vertexColors:true, roughness:.94});
const plaster = new T.MeshStandardMaterial({vertexColors:true, roughness:.97});
const clay = new T.MeshStandardMaterial({vertexColors:true, roughness:.71, side:T.DoubleSide});
const panelLibrary = new Map();
const ochre=0xd49a56, ivory=0xeee0be, lap=0x563320;
const blocks=[0xa79680,0xb1a696,0x91897f,0xafa99b,0xaca08d];
const roofTiles={
  shake:[0x994729,0xb35d36,0x99452e,0xab5130,0xb36241],
  copper:[0x328682,0x377974,0x459087,0x417a77,0x478f82],
  slate:[0x425267,0x516176,0x53677a,0x455769,0x38485d]
};

class Joiner extends Workshop {
  constructor(tint){
    super();
    [this.paint,this.gold]=paints[tint].slice(1);
  }
  block(x,y,z,w,h,d,c,material=masonry){
    const g=new T.BoxGeometry(w,h,d).toNonIndexed();
    const {position:p,uv}=g.attributes;
    const phase=++this.board*.38197;
    for(let i=0;i<p.count;i++)uv.setXY(i,phase+(p.getX(i)+p.getZ(i))*.66,p.getY(i)*.66+phase*.83);
    this.add(material,g,c,x,y,z);
  }
  // A textured trapezoid with a real lip, used for cut hip shingles.
  tile(a,b,c,d,tint,r){
    const lip=.031;
    const bottom=p=>[p[0],p[1]-lip,p[2]];
    const g=new T.BufferGeometry();
    const vertices=[a,b,c,c,d,a,a,bottom(a),b,bottom(a),bottom(b),b];
    g.setAttribute('position',new T.Float32BufferAttribute(vertices.flat(),3));
    g.setAttribute('uv',new T.Float32BufferAttribute(vertices.flatMap(p=>[p[0]*.6,p[2]*.6]),2));
    g.computeVertexNormals();
    this.add(clay,g.rotateY(r*halfPi),tint,0,0,0);
  }
  crest(x,y,z,r=.125){
    this.bar(x,y,z,r,r,.026,this.gold,Math.PI/4);
    this.bar(x,y,z+.016,r*.72,r*.72,.022,this.paint,Math.PI/4);
    this.pin(x,y,z+.034,r*.118);
  }
  post(x,z,h){
    this.upright(x,z,0,h,.19,heart);
    for(const y of [.13,h-.18]){
      this.bar(x,y,z,.215,.145,.217,this.paint);
      this.bar(x,y+.072,z,.225,.025,.224,this.gold);
    }
    this.bar(x,h-.038,z,.24,.074,.24,oak);
  }
}

function infill(s,mat,left,right,bottom,top){
  const w=right-left,h=top-bottom,x=(left+right)/2,y=(bottom+top)/2,z=1.36;
  if(mat==='stone'){
    const rows=Math.max(1,Math.round(h/.244)),dy=h/rows;
    s.block(x,y,z,w,h,.14,0x524739);
    for(let j=0;j<rows;j++){
      const n=Math.max(1,Math.round(w/.49));
      for(let i=0;i<n+(j%2);i++){
        const a=Math.max(0,i-(j%2)*.5),b=Math.min(n,i+1-(j%2)*.5);
        s.block(left+(a+b)*.5*w/n,bottom+dy*(j+.5),z,(b-a)*w/n-.012,dy-.013,
          .188+.006*((i+j)%3),blocks[(i*7+j*3+Math.floor(j/2))%5]);
      }
    }
  }else if(mat==='lime'){
    s.block(x,y,z,w,h,.14,ivory,plaster);
  }else{
    const n=Math.max(1,Math.ceil(w/.179));
    s.block(x,y,z,w,h,.085,tar);
    for(let i=0;i<n;i++)s.upright(left+(i+.5)*w/n,z,bottom,top,w/n-.006,pine[(i*7+2)%5],.135);
  }
  if(w>.34&&h>.5&&mat!=='stone'){
    const scale=left<0?1:-1;
    for(const side of sides)s.brace(x-scale*(w/2-.045),bottom+.03,x+scale*(w/2-.045),top-.03,z+side*.083,.095,.044,oak);
  }
}

function wallPanel(s,part){
  const {kind,mat}=part;
  if(kind==='ladder'){
    for(const sign of sides){
      const x=.659*sign;
      s.upright(x,1.42,-part.drop,1.06,.102,heart);
      for(const y of [.1,.84,1.023]){
        s.bar(x,y,1.42,.125,.081,.127,s.paint);
        s.bar(x,y+.042,1.42,.133,.018,.129,s.gold);
      }
      for(let y=-.16;y>-part.drop;y-=1.6){
        s.band(x,y,1.42,.125,.092,.121);
        s.pin(x,y,1.486,.023);
      }
    }
    for(let y=-.24;y>-part.drop;y-=.28)s.bar(0,y,1.422,1.345,.071,.086,honey);
    return;
  }
  const rail=kind==='rail',door=kind==='door'||kind==='arch';
  const height=rail?1.01:lift;
  const front=1.36;
  for(const sign of sides)s.post(sign*1.37,front,height);
  s.bar(0,height-.065,front,2.71,.13,.218,heart);
  s.bar(0,height-.154,front,2.62,.061,.242,s.paint);
  s.bar(0,height-.19,front,2.62,.016,.24,s.gold);
  if(rail){
    if(mat==='stone'||mat==='lime')infill(s,mat,-1.29,1.29,.01,.84);
    else for(const sign of sides){
      s.brace(-1.22,.13,1.22,.84,front+sign*.036,.092,.075,sign===1?oak:s.paint);
      for(let i=1;i<=3;i++)s.upright(sign*i*.32,front,.14,.82,.037,honey);
    }
    s.bar(0,.095,front,2.65,.16,.175,heart);
    return;
  }
  if(!door)s.bar(0,.098,front,2.64,.185,.21,heart);
  if(kind==='wall'){
    for(const sign of sides)infill(s,mat,sign===1?.06:-1.29,sign===1?1.29:-.06,.167,2.57);
    s.upright(0,front,.13,2.57,.13,heart,.218);
    s.bar(0,.84,front,2.62,.102,.226,s.paint);
    s.crest(0,.84,1.454,.133);
    return;
  }
  const gap=door?.74:.88;
  for(const side of sides){
    const l=side<0?-1.29:gap+.052;
    infill(s,mat,l,l+1.29-gap-.052,door?.01:.14,2.56);
    s.upright(side*gap,front,.01,2.53,.107,heart,.215);
    for(const y of [.19,2.12])s.bar(side*gap,y,front,.151,.092,.24,s.paint);
  }
  infill(s,mat,-gap,gap,2.22,2.56);
  s.bar(0,2.227,front,2*gap+.28,.134,.227,s.paint);
  s.bar(0,2.295,front,2*gap+.31,.023,.244,s.gold);
  s.crest(0,2.25,1.456,.171);
  if(!door){
    infill(s,mat,-gap,gap,.16,.845);
    s.bar(0,.844,1.34,2.05,.123,.308,s.paint);
    s.bar(0,.898,1.332,2.076,.031,.31,honey);
    for(let i=-1;i<=1;i++){
      const x=i*.414;
      s.upright(x,front,.9,2.18,.047,i?s.paint:heart,.095);
      for(const sign of sides)s.brace(x,1.74,x+sign*.2,1.99,front,.038,.054,honey);
    }
    s.bar(0,1.99,front,1.7,.052,.086,heart);
    for(const sign of sides){
      const x=sign*1.105;
      for(const shift of [-.096,0,.096])s.upright(x+shift,1.463,.933,2.13,.09,s.paint,.039);
      for(const y of [1.045,2.025]){
        s.band(x,y,1.485,.31,.049,.011);
        s.pin(x,y,1.492,.017);
      }
    }
  }else{
    for(const sign of sides)s.brace(.681*sign,1.89,.472*sign,2.17,front,.076,.14,oak);
    if(kind==='arch')return;
    // Sliding leaves stack over the outside cheeks, clear of both rooms.
    for(const sign of sides){
      const center=sign*(part.open?.985:.342),z=part.open?1.413:1.36;
      for(let i=-2;i<=2;i++)s.upright(center+i*.135,z,.019,2.161,.132,s.paint,.069);
      for(const face of sides){
        const a=z+face*.04;
        for(const y of [.27,1.8])s.band(center,y,a,.648,.081,.018);
        s.brace(center-sign*.303,.34,center+sign*.303,1.75,a,.063,.022,oak);
        for(const y of [.27,1.8])for(const i of [-1,0,1])s.pin(center+i*.264,y,a+face*.013,.017,s.gold);
        const x=center-sign*.243;
        s.band(x,1.06,a,.104,.189,.024,tar);
        const pull=new T.TorusGeometry(.051,.012,5,12);
        s.add(metal,pull,s.gold,x,1.04,z+face*.069);
        s.pin(x,1.091,z+face*.076,.024,s.gold);
      }
    }
  }
}

function loftPanel(s,part){
  const flight=part.kind==='stairs';
  for(const sign of sides){
    for(const v of sides)s.post(sign*1.37,v*1.37,lift);
    s.bar(0,lift-.148,sign*1.35,2.8,.117,.19,heart);
    s.bar(sign*1.35,lift-.148,0,2.8,.117,.19,heart,0,true);
  }
  for(let i=0;i<15;i++){
    const narrow=flight&&i<11;
    s.bar(narrow?.71:0,lift-.047,-1.4+i*.2,narrow?1.578:2.99,.094,.195,pine[(i*3)%5]);
  }
  if(!flight)return;
  for(let i=0;i<10;i++){
    const y=.25*(i+1),z=-1.14+.2*i;
    s.bar(-.697,y-.042,z,1.219,.084,.207,pine[(i+2)%5]);
    s.bar(-.697,y-.152,z-.057,1.16,.195,.044,heart);
    s.bar(-.697,y-.032,z-.099,1.225,.044,.035,s.gold);
  }
  for(const x of [-1.174,-.21])s.brace(-1.16,.029,.817,2.5,x,.16,.09,heart,true);
  for(const i of [2,4,6,8,9]){
    const z=-1.14+.2*i;
    s.upright(-.08,z,.25*i,.25*(i+1)+.88,.064,s.paint);
  }
  s.brace(-.729,1.646,.756,3.503,-.08,.102,.105,oak,true);
  s.bar(-.08,3.58,-.116,1.83,.087,.098,s.paint,0,true);
  for(let i=1;i<7;i++)s.upright(-.08,-1+i*.25,lift,3.58,.044,oak);
  s.bar(-.08,lift-.094,-.116,1.83,.129,.116,heart,0,true);
  for(const z of [-.73,.745]){
    s.upright(-.08,z,z<0?.5:2.38,3.66,.107,heart);
    s.bar(-.08,3.67,z,.138,.075,.138,s.gold);
  }
}

function trimPanel(s){
  // Rebated fascia and brass corner keys stay visible even on an open deck.
  for(const side of sides)for(const along of [true,false]){
    const x=along?side*1.464:0,z=along?0:side*1.464;
    const span=along?2.85:2.999;
    s.bar(x,-.127,z,span,.16,.068,s.paint,0,along);
    s.bar(x,-.192,z,span,.019,.07,s.gold,0,along);
    for(const n of [-1,1]){
      s.bar(along?side*1.337:n*1.196,.018,along?n*1.196:side*1.337,.28,.021,.031,s.gold,0,along);
    }
  }
}

function floorPanel(s,kind){
  if(kind==='flag'){
    for(let i=0;i<6;i++)for(let k=0;k<6;k++){
      s.block(-1.25+i*.5,-.015,-1.25+k*.5,.487,.068,.487,blocks[(i*3+k+Math.floor(k/2))%5]);
    }
  }else if(kind==='pine'){
    for(let i=0;i<12;i++)s.bar(0,-.017,-1.375+.25*i,2.99,.071,.247,pine[(i*2+3)%5]);
  }else{
    for(let i=0;i<4;i++)for(let k=0;k<4;k++)for(let j=-1;j<=1;j++){
      const across=(i+k)%2===1;
      s.bar((i-1.5)*.666+(across?j*.22:0),-.017,(k-1.5)*.666+(across?0:j*.22),
        .661,.073,.217,[ochre,oak,honey][j+1],0,across);
    }
    for(const side of sides){
      s.bar(side*1.412,-.017,0,2.999,.079,.156,heart,0,true);
      s.bar(0,-.017,side*1.412,2.658,.079,.156,heart);
      s.bar(side*1.381,.024,0,2.76,.009,.019,s.gold,0,true);
      s.bar(0,.024,side*1.381,2.76,.009,.019,s.gold);
    }
  }
}

// Lay actual lapped courses on each slope. Hip courses shorten toward the
// ridge, with the end shakes cut to the hip instead of intersecting it.
function roofPanel(s,{kind,mat}){
  const hip=kind==='hip',shed=kind==='shed';
  const rise=hip?1.64:shed?1.14:1.32,run=shed?2.98:1.49;
  const base=lift+.09,tiles=roofTiles[mat],rows=shed?12:8;
  for(const side of sides){
    for(const v of sides)s.post(side*1.37,v*1.37,lift);
    for(const along of [false,true]){
      const edge=side*1.37;
      s.bar(along?edge:0,lift-.036,along?0:edge,2.96,.142,.18,s.paint,0,along);
      s.bar(along?edge:0,lift+.024,along?0:edge,2.977,.025,.213,s.gold,0,along);
      for(const a of sides)s.brace(a*1.37,2.16,a*.829,2.709,edge,.112,.146,oak,along);
    }
  }
  for(const r of hip?[0,1,2,3]:shed?[0]:[1,3]){
    for(let i=0;i<rows;i++){
      const f=i/rows,t=(i+1)/rows;
      const width=hip?1-f:1,n=Math.max(1,Math.ceil(width*10));
      const a=1.49-f*run,b=1.49-t*run;
      const y=base+f*rise,h=base+t*rise-.015;
      const rowWidth=hip?a:1.49,topWidth=hip?b:1.49;
      for(let j=0;j<n+(i%2);j++){
        const l=2*Math.max(0,j-i%2*.5)/n-1,u=2*Math.min(n,j+1-i%2*.5)/n-1;
        const dy=((i*13+j*17)%7)*.001;
        s.tile([l*rowWidth,y+dy,a],[u*rowWidth,y+dy,a],[u*topWidth,h+dy,b],[l*topWidth,h+dy,b],tiles[(i*3+j*7+r)%5],r);
      }
    }
  }
  if(hip){
    for(const x of sides)for(const z of sides){
      const g=stock(2.56,.092,.095).rotateZ(Math.atan2(rise,2.08)).rotateY(Math.atan2(z,-x));
      s.add(wood,g,heart,.736*x,base+rise/2,.736*z);
    }
    s.add(metal,new T.SphereGeometry(.105,10,6),s.gold,0,base+rise+.075,0);
    s.add(metal,new T.ConeGeometry(.059,.331,8),s.gold,0,base+rise+.26,0);
    return;
  }
  const slope=Math.atan2(rise,run);
  for(const sign of sides){
    const edge=sign*1.377;
    for(let i=0;i<16;i++){
      const x=(i-7.5)*.181,top=base+rise*(1-(shed?x+1.49:Math.abs(x))/run);
      s.upright(shed?edge:x,shed?x:edge,lift,top-.071,shed?.158:.18,i%3?pine[2]:pine[0],shed?.18:.158);
    }
    for(const v of shed?[1]:sides){
      const p=shed?0:v*.713;
      s.bar(shed?edge:p,base+rise/2-.04,shed?p:edge,Math.hypot(run,rise)-.12,.108,.161,heart,-v*slope,shed);
      s.bar(shed?edge:p,base+rise/2+.022,shed?p:edge,Math.hypot(run,rise)-.12,.064,.178,s.gold,-v*slope,shed);
    }
    if(!shed){
      s.upright(0,edge,lift,base+rise,.11,s.paint,.205);
      for(const v of sides)s.brace(0,lift,v*.76,lift+.615,edge,.091,.181,heart);
      s.bar(0,lift+.55,edge,.353,.353,.22,s.gold,Math.PI/4);
      s.bar(0,lift+.55,edge,.275,.275,.229,s.paint,Math.PI/4);
    }
  }
  if(shed)infillBack(s,base+rise);
  s.bar(0,base+rise+.031,shed?-1.405:0,2.981,.096,.173,heart,0,!shed);
  s.bar(0,base+rise+.082,shed?-1.405:0,2.99,.029,.098,s.gold,0,!shed);
}
function infillBack(s,h){
  for(let i=-7;i<=7;i++)s.upright(i*.188,-1.37,lift,h-.059,.186,pine[(i+7)%5],.123);
  s.bar(0,(h+lift)/2,-1.378,2.862,.111,.176,s.paint);
}

export function panelModel(slot,part,tint='sound',raised=false){
  if(!wood.map)oakFinish(wood);
  if(!clay.map){
    if(real){
      skin(clay,'plaster',{unit:2,tone:[.78,.72,.66],bump:1.2});
      skin(plaster,'plaster',{unit:2,tone:[.84,.82,.78],own:.1});
      skin(masonry,'cottage',{unit:2.2,tone:[.58,.52,.44],bump:1.2});
    }else clay.map=plaster.map=woodGrain();
  }
  const key=[part.kind,part.mat,part.drop,!!part.open,tint].join(':');
  if(!panelLibrary.has(key)){
    const s=new Joiner(tint);
    if(edgeSlot(slot))wallPanel(s,part);
    else if(slot==='loft')loftPanel(s,part);
    else if(slot==='roof')roofPanel(s,part);
    else if(slot==='floor')floorPanel(s,part.kind);
    else if(slot==='trim')trimPanel(s);
    const panel=s.finish('deck');
    if(slot==='roof'||part.kind==='trestle'||part.kind==='deck')panel.traverse(m=>{
      if(!m.isMesh)return;
      const original=m.material;
      m.material=original.clone();
      m.material.onBeforeCompile=original.onBeforeCompile;
      snowOn(m.material);
    });
    panelLibrary.set(key,panel);
  }
  const model=panelLibrary.get(key).clone();
  model.name=part.kind;
  model.userData.socket=slot;
  model.rotation.y=(edgeSlot(slot)?Number(slot[2]):part.r||0)*halfPi;
  model.position.y=(slot==='roof'&&raised||edgeSlot(slot)&&slot[1]==='1')?lift:0;
  return model;
}
export function fitPanels(root,b){
  root.userData.joinRev=b.joinRev||0;
  if(b.kind!=='deck')return;
  root.userData.deckId=b.id;
  const j=b.joinery;
  if(!j)return;
  for(const slot of Object.keys(j)){
    root.add(panelModel(slot,j[slot],j.trim?.paint,!!j.loft));
  }
}
