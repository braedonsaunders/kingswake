import {skin} from './surfaces.js'
import {glazing,candles} from './glazing.js'
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// ============================================================================
// Seeded PRNG for deterministic procedural textures and weathering
// ============================================================================
function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

// ============================================================================
// Procedural Canvas Texture Generation (with headless Node fallback)
// ============================================================================
function makeCanvas(w, h) {
  if (typeof document !== 'undefined' && typeof document.createElement === 'function') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(w, h);
  }
  return null;
}

function wrapCanvasTexture(canvas, { repeatX = 1, repeatY = 1, srgb = true } = {}) {
  if (!canvas) {
    // Minimal 1x1 fallback DataTexture for headless Node tests
    const data = new Uint8Array([200, 195, 185, 255]);
    const dt = new THREE.DataTexture(data, 1, 1);
    dt.needsUpdate = true;
    return dt;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 4;
  if (srgb) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function paintBannerTexture() {
  const S = 256;
  const col = makeCanvas(S, S);
  if (!col) return wrapCanvasTexture(null);
  const ctx = col.getContext('2d');
  const rand = mulberry32(8111);

  // Rich russet-crimson woven cloth
  const grad = ctx.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#9c3020');
  grad.addColorStop(0.55, '#862619');
  grad.addColorStop(1, '#611910');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  // Subtle fabric weave
  for (let y = 0; y < S; y += 3) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,210,180,0.04)' : 'rgba(20,5,3,0.06)';
    ctx.fillRect(0, y, S, 1.5);
  }
  for (let x = 0; x < S; x += 4) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,210,180,0.03)' : 'rgba(20,5,3,0.05)';
    ctx.fillRect(x, 0, 1.5, S);
  }

  // Muted ochre-gold heraldic border & crown-wake motif
  ctx.fillStyle = '#c89b4b';
  ctx.fillRect(14, 0, 8, S);
  ctx.fillRect(S - 22, 0, 8, S);
  ctx.fillRect(0, 16, S, 8);

  ctx.save();
  ctx.translate(S * 0.5, S * 0.42);
  ctx.fillStyle = '#d4a854';
  ctx.beginPath();
  ctx.moveTo(0, -42);
  ctx.lineTo(30, 0);
  ctx.lineTo(0, 42);
  ctx.lineTo(-30, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#862619';
  ctx.beginPath();
  ctx.moveTo(0, -22);
  ctx.lineTo(15, 0);
  ctx.lineTo(0, 22);
  ctx.lineTo(-15, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  return wrapCanvasTexture(col, { srgb: true });
}

function paintEmberTexture() {
  const S = 256;
  const col = makeCanvas(S, S);
  if (!col) return wrapCanvasTexture(null);
  const ctx = col.getContext('2d');
  const rand = mulberry32(9127);

  const grad = ctx.createRadialGradient(S * 0.5, S * 0.5, 10, S * 0.5, S * 0.5, S * 0.55);
  grad.addColorStop(0, '#fff7cc');
  grad.addColorStop(0.35, '#ffaa28');
  grad.addColorStop(0.75, '#d9480f');
  grad.addColorStop(1, '#4a1406');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, S, S);

  for (let i = 0; i < 90; i++) {
    const x = rand() * S;
    const y = rand() * S;
    const r = 4 + rand() * 14;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(28,12,8,0.45)' : 'rgba(255,215,90,0.35)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  return wrapCanvasTexture(col, { srgb: true });
}

// ============================================================================
// Shared Material Library (lazily created & cached)
// ============================================================================
let _materials = null;

function getMaterials() {
  if (_materials) return _materials;

  const bannerMap = paintBannerTexture();
  const emberMap = paintEmberTexture();

  _materials = {
    limestone: new THREE.MeshStandardMaterial({
      color: new THREE.Color().setRGB(1.28,1.29,1.26),
      roughness: 0.86,
      metalness: 0.03,
      vertexColors: true,
    }),
    granite: new THREE.MeshStandardMaterial({
      roughness: 0.9,
      metalness: 0.05,
      vertexColors: true,
    }),
    plaster: new THREE.MeshStandardMaterial({
      roughness: 0.92,
      metalness: 0.0,
      vertexColors: true,
    }),
    roof: new THREE.MeshStandardMaterial({
      color: new THREE.Color().setRGB(1.58,1.54,1.48),
      roughness: 0.72,
      metalness: 0.08,
      vertexColors: true,
    }),
    timber: new THREE.MeshStandardMaterial({
      color: new THREE.Color().setRGB(1.34,1.42,1.5),
      roughness: 0.84,
      metalness: 0.02,
      vertexColors: true,
    }),
    iron: new THREE.MeshStandardMaterial({
      roughness: 0.48,
      metalness: 0.72,
      vertexColors: true,
    }),
    window: glazing({ name: 'Leaded glass', color: 0x6a675c, emissive: 0xffa040 }),
    banner: new THREE.MeshStandardMaterial({
      map: bannerMap,
      roughness: 0.88,
      metalness: 0.02,
      side: THREE.DoubleSide,
      vertexColors: true,
    }),
    embers: new THREE.MeshStandardMaterial({
      map: emberMap,
      emissive: new THREE.Color('#ff8c24'),
      emissiveMap: emberMap,
      emissiveIntensity: 2.2,
      roughness: 0.35,
      metalness: 0.05,
      vertexColors: true,
    }),
  };

  if(typeof document!=='undefined'){
    const m=_materials
    skin(m.limestone,'ashlar',{unit:3.4,tone:[.56,.52,.44],bump:1.2})
    skin(m.granite,'rubble',{unit:3,tone:[.46,.44,.41],bump:1.3})
    skin(m.plaster,'plaster',{unit:2.4,tone:[.8,.77,.72],own:.1})
    skin(m.roof,'slate',{unit:3,tone:[.4,.4,.41],bump:1.2})
    skin(m.timber,'timber',{unit:[1.4,1.2],tone:[.5,.42,.33],own:.25,bump:1.1})
    skin(m.iron,'iron',{unit:1.2,tone:[.6,.59,.58],rough:.7,bump:.7})
  }
  return _materials;
}

// Candles are lit behind the windows as the day goes.
export function windowGlow(day, time) {
  candles(day, time);
  if (_materials) _materials.window.emissiveIntensity = 1.5 * (1 - 0.94 * day);
}

// ============================================================================
// Architectural Geometry Collector & Procedural Primitives
// Merges all parts per material bucket -> <= 9 draw calls per building
// ============================================================================
const _tmpMat4 = new THREE.Matrix4();
const _tmpQuat = new THREE.Quaternion();
const _tmpEuler = new THREE.Euler();
const _tmpPos = new THREE.Vector3();
const _tmpScale = new THREE.Vector3();
const _tmpColor = new THREE.Color();

class ArchBuilder {
  constructor(groundAoHeight = 2.2) {
    this.buckets = new Map();
    this.groundAoHeight = groundAoHeight;
  }

  _push(bucket, geom, {
    x = 0, y = 0, z = 0,
    rx = 0, ry = 0, rz = 0,
    sx = 1, sy = 1, sz = 1,
    tint = 0xffffff,
    aoBottom = 0.72,
    aoTop = 1.0,
    useWorldGroundAo = true,
  } = {}) {
    const g = geom.index ? geom.toNonIndexed() : geom.clone();

    _tmpEuler.set(rx, ry, rz, 'YXZ');
    _tmpQuat.setFromEuler(_tmpEuler);
    _tmpPos.set(x, y, z);
    _tmpScale.set(sx, sy, sz);
    _tmpMat4.compose(_tmpPos, _tmpQuat, _tmpScale);
    g.applyMatrix4(_tmpMat4);

    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }
    const pos = g.attributes.position;
    const count = pos.count;

    if (!g.attributes.uv) {
      const uvs = new Float32Array(count * 2);
      g.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    }

    // Compute local vertical bounds for part-level + ground-level AO baking
    let minY = Infinity;
    let maxY = -Infinity;
    for (let i = 0; i < count; i++) {
      const py = pos.getY(i);
      if (py < minY) minY = py;
      if (py > maxY) maxY = py;
    }
    const spanY = Math.max(0.001, maxY - minY);

    _tmpColor.setHex(tint);
    const colors = new Float32Array(count * 3);
    const norm = g.attributes.normal;
    for (let i = 0; i < count; i++) {
      const py = pos.getY(i);
      const ny = norm.getY(i);
      const localT = (py - minY) / spanY;
      let ao = aoBottom + (aoTop - aoBottom) * localT;

      // Ground contact ambient occlusion
      if (useWorldGroundAo && py < this.groundAoHeight) {
        const gt = clamp(py / this.groundAoHeight, 0, 1);
        ao *= 0.74 + 0.26 * (gt * gt * (3 - 2 * gt));
      }

      // Subtle downward-facing underside darkening (eaves, corbels, arches)
      if (ny < -0.25) {
        ao *= 0.78;
      }

      colors[i * 3] = clamp(_tmpColor.r * ao, 0, 1.2);
      colors[i * 3 + 1] = clamp(_tmpColor.g * ao, 0, 1.2);
      colors[i * 3 + 2] = clamp(_tmpColor.b * ao, 0, 1.2);
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    // Strip any extra unexpected attributes to guarantee clean mergeGeometries
    for (const key of Object.keys(g.attributes)) {
      if (key !== 'position' && key !== 'normal' && key !== 'uv' && key !== 'color') {
        g.deleteAttribute(key);
      }
    }

    if (!this.buckets.has(bucket)) this.buckets.set(bucket, []);
    this.buckets.get(bucket).push(g);
    geom.dispose();
  }

  // World-UV-scaled box with bottom face at y0
  box(bucket, w, h, d, x, y0, z, opts = {}) {
    const uvScale = opts.uvScale ?? (bucket === 'timber' ? 0.55 : bucket === 'roof' ? 0.65 : 0.36);
    const g = new THREE.BoxGeometry(w, h, d);
    const pos = g.attributes.position;
    const norm = g.attributes.normal;
    const uv = g.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const nx = Math.abs(norm.getX(i));
      const ny = Math.abs(norm.getY(i));
      const px = pos.getX(i);
      const py = pos.getY(i);
      const pz = pos.getZ(i);
      if (nx > 0.5) {
        uv.setXY(i, (pz + d * 0.5) * uvScale, (py + h * 0.5) * uvScale);
      } else if (ny > 0.5) {
        uv.setXY(i, (px + w * 0.5) * uvScale, (pz + d * 0.5) * uvScale);
      } else {
        uv.setXY(i, (px + w * 0.5) * uvScale, (py + h * 0.5) * uvScale);
      }
    }
    this._push(bucket, g, { ...opts, x, y: y0 + h * 0.5, z });
  }

  // Centered box (convenient for rotated rafters/braces)
  boxCenter(bucket, w, h, d, x, y, z, opts = {}) {
    this.box(bucket, w, h, d, x, y - h * 0.5, z, opts);
  }

  // Cylinder/frustum with bottom at y0 and clean world-scaled cylindrical UVs
  cyl(bucket, rTop, rBot, h, segs, x, y0, z, opts = {}) {
    const uvScale = opts.uvScale ?? (bucket === 'roof' ? 0.55 : bucket === 'window' ? 1 : 0.34);
    const g = new THREE.CylinderGeometry(rTop, rBot, h, segs, 1, false);
    const circ = Math.PI * (rTop + rBot);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * Math.max(1, Math.round(circ * uvScale)), uv.getY(i) * h * uvScale);
    }
    this._push(bucket, g, { ...opts, x, y: y0 + h * 0.5, z });
  }

  // Medieval flared conical turret spire (bell-cast profile via LatheGeometry)
  conicalRoof(bucket, radius, height, segs, x, y0, z, opts = {}) {
    const pts = [
      new THREE.Vector2(radius * 1.08, 0),
      new THREE.Vector2(radius * 0.92, height * 0.14),
      new THREE.Vector2(radius * 0.68, height * 0.36),
      new THREE.Vector2(radius * 0.34, height * 0.68),
      new THREE.Vector2(0.03, height),
    ];
    const g = new THREE.LatheGeometry(pts, segs);
    const uvScale = opts.uvScale ?? 0.55;
    const circ = 2 * Math.PI * radius;
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * Math.max(2, Math.round(circ * uvScale)), uv.getY(i) * height * uvScale);
    }
    const ry = opts.ry || 0;
    this._push(bucket, g, { ...opts, x, y: y0, z, ry, aoBottom: 0.78, aoTop: 1.05, useWorldGroundAo: false });

    // Underside soffit disc matched to spire rotation so roof is never hollow
    const soffit = new THREE.CylinderGeometry(radius * 1.02, radius * 1.02, 0.08, segs);
    this._push('timber', soffit, {
      x,
      y: y0 + 0.02,
      z,
      ry,
      tint: 0x7a6552,
      aoBottom: 0.62,
      aoTop: 0.72,
      useWorldGroundAo: false,
    });

    // Forged bronze/iron spire finial
    if (opts.finial !== false) {
      this.cyl('iron', 0.02, 0.06, 0.55, 6, x, y0 + height - 0.05, z, { tint: 0xb89658, useWorldGroundAo: false });
      const orb = new THREE.OctahedronGeometry(0.11, 1);
      this._push('iron', orb, { x, y: y0 + height + 0.16, z, tint: 0xc9a55e, useWorldGroundAo: false });
    }
  }

  // Triangular gable prism (width along X, height Y from y0, thickness along Z)
  gableWall(bucket, w, h, d, x, y0, z, opts = {}) {
    const shape = new THREE.Shape();
    shape.moveTo(-w * 0.5, 0);
    shape.lineTo(w * 0.5, 0);
    shape.lineTo(0, h);
    shape.closePath();

    const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: false });
    g.translate(0, 0, -d * 0.5);
    const uvScale = opts.uvScale ?? 0.36;
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) {
      uv.setXY(i, uv.getX(i) * uvScale, uv.getY(i) * uvScale);
    }
    this._push(bucket, g, { ...opts, x, y: y0, z });
  }

  // Pitched gabled roof (ridge runs along Z by default, span across X; rotate with ry=Math.PI/2 for ridge along X)
  pitchedRoof(spanX, riseY, lengthZ, x, y0, z, {
    ry = 0,
    overhangX = 0.42,
    overhangZ = 0.38,
    thick = 0.15,
    roofBucket = 'roof',
    trimBucket = 'timber',
    roofTint = 0xffffff,
    ridgeFinials = false,
  } = {}) {
    const halfSpan = spanX * 0.5 + overhangX;
    const totalLen = lengthZ + overhangZ * 2;
    const slopeAngle = Math.atan2(riseY, spanX * 0.5);
    const slopeLen = Math.hypot(halfSpan, (halfSpan / (spanX * 0.5)) * riseY);
    const eaveDrop = overhangX * Math.tan(slopeAngle);
    const midY = (riseY - eaveDrop) * 0.5;
    const midX = halfSpan * 0.5;

    const cos = Math.cos(ry);
    const sin = Math.sin(ry);
    const toWorld = (lx, ly, lz) => ({
      wx: x + lx * cos + lz * sin,
      wy: y0 + ly,
      wz: z - lx * sin + lz * cos,
    });

    for (const side of [-1, 1]) {
      const p = toWorld(side * midX, midY, 0);
      const g = new THREE.BoxGeometry(slopeLen, thick, totalLen);
      const uv = g.attributes.uv;
      const pos = g.attributes.position;
      const norm = g.attributes.normal;
      for (let i = 0; i < pos.count; i++) {
        const ny = Math.abs(norm.getY(i));
        if (ny > 0.5) {
          uv.setXY(i, (pos.getZ(i) + totalLen * 0.5) * 0.62, (pos.getX(i) * -side + slopeLen * 0.5) * 0.62);
        } else {
          uv.setXY(i, (pos.getZ(i) + totalLen * 0.5) * 0.4, (pos.getY(i) + thick * 0.5) * 0.4);
        }
      }
      this._push(roofBucket, g, {
        x: p.wx,
        y: p.wy,
        z: p.wz,
        ry,
        rz: -side * slopeAngle,
        tint: roofTint,
        aoBottom: 0.82,
        aoTop: 1.04,
        useWorldGroundAo: false,
      });

      // Verge bargeboards (front & back gable timber trim)
      for (const end of [-1, 1]) {
        const bp = toWorld(side * midX, midY - 0.06, end * (totalLen * 0.5 - 0.05));
        this.boxCenter(trimBucket, slopeLen + 0.04, 0.16, 0.11, bp.wx, bp.wy, bp.wz, {
          ry,
          rz: -side * slopeAngle,
          tint: 0xd0bca5,
          useWorldGroundAo: false,
        });
      }

      // Eave fascia timber
      const ep = toWorld(side * (halfSpan - 0.06), -eaveDrop - 0.06, 0);
      this.boxCenter(trimBucket, 0.11, 0.14, totalLen - 0.04, ep.wx, ep.wy, ep.wz, {
        ry,
        tint: 0xbba48c,
        useWorldGroundAo: false,
      });
    }

    // Ridge beam cap
    const rp = toWorld(0, riseY + 0.05, 0);
    this.boxCenter(roofBucket, 0.24, 0.18, totalLen + 0.06, rp.wx, rp.wy, rp.wz, {
      ry,
      tint: 0xd8e2ee,
      useWorldGroundAo: false,
    });

    if (ridgeFinials) {
      for (const end of [-1, 1]) {
        const fp = toWorld(0, riseY + 0.06, end * (totalLen * 0.5 - 0.08));
        this.cyl('iron', 0.02, 0.05, 0.46, 6, fp.wx, fp.wy, fp.wz, {
          tint: 0xc29e5a,
          useWorldGroundAo: false,
        });
      }
    }
  }

  // Recessed arched stone portal proud of wall face (x, y0, z) with oak door & iron hardware
  archDoor(x, y0, z, w, h, rotY = 0, {
    frameBucket = 'limestone',
    doorBucket = 'timber',
    step = true,
    portcullis = false,
  } = {}) {
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const pt = (lx, ly, lz) => ({
      x: x + lx * cos + lz * sin,
      y: y0 + ly,
      z: z - lx * sin + lz * cos,
    });

    if (step) {
      const sp = pt(0, 0, 0.34);
      this.box('granite', w + 0.62, 0.18, 0.64, sp.x, sp.y, sp.z, { ry: rotY, tint: 0xd0cec8 });
    }

    const jambW = Math.max(0.2, w * 0.16);
    const jambH = h * 0.72;
    const archR = w * 0.5;

    // Left & right projecting stone jambs
    for (const s of [-1, 1]) {
      const jp = pt(s * (w * 0.5 + jambW * 0.42), 0, 0.12);
      this.box(frameBucket, jambW, jambH, 0.38, jp.x, jp.y, jp.z, { ry: rotY, tint: 0xf4eee2 });
    }

    // Faceted stone voussoirs forming the arch crown
    const segs = 7;
    for (let i = 0; i < segs; i++) {
      const t = (i + 0.5) / segs;
      const a = Math.PI * (1 - t);
      const vx = Math.cos(a) * (archR + jambW * 0.38);
      const vy = jambH + Math.sin(a) * (archR + jambW * 0.38);
      const vp = pt(vx, vy, 0.14);
      const isKeystone = i === Math.floor(segs / 2);
      this.boxCenter(
        frameBucket,
        jambW * (isKeystone ? 1.28 : 1.04),
        (Math.PI * archR) / segs + 0.08,
        isKeystone ? 0.44 : 0.38,
        vp.x,
        vp.y,
        vp.z,
        { ry: rotY, rz: a, tint: isKeystone ? 0xffffff : 0xefe9dd, useWorldGroundAo: false },
      );
    }

    // Recessed oak plank door slab (proud of wall face, deeply inset inside jambs)
    const dp = pt(0, 0.04, 0.05);
    this.box(doorBucket, w + 0.04, jambH + archR * 0.85, 0.1, dp.x, dp.y, dp.z, {
      ry: rotY,
      tint: portcullis ? 0x5c4634 : 0x9c7b5c,
      aoBottom: 0.58,
      aoTop: 0.88,
    });

    if (portcullis) {
      // Heavy iron portcullis lattice bars
      const bars = Math.max(5, Math.round(w * 2.2));
      for (let i = 0; i < bars; i++) {
        const bx = -w * 0.44 + (i / (bars - 1)) * w * 0.88;
        const bp = pt(bx, 0.14, 0.14);
        this.box('iron', 0.07, jambH + archR * 0.74, 0.07, bp.x, bp.y, bp.z, { ry: rotY, useWorldGroundAo: false });
      }
      for (let r = 0; r < 4; r++) {
        const by = 0.44 + r * ((jambH + archR * 0.32) / 4);
        const hp = pt(0, by, 0.14);
        this.box('iron', w * 0.94, 0.07, 0.07, hp.x, hp.y, hp.z, { ry: rotY, useWorldGroundAo: false });
      }
    } else {
      // Forged iron strap hinges + ring pull
      for (const hy of [0.46, jambH * 0.78]) {
        const hp = pt(-w * 0.22, hy, 0.11);
        this.box('iron', w * 0.52, 0.07, 0.04, hp.x, hp.y, hp.z, { ry: rotY, useWorldGroundAo: false });
      }
      const ring = pt(w * 0.28, Math.min(1.06, jambH * 0.66), 0.13);
      this.boxCenter('iron', 0.11, 0.14, 0.05, ring.x, ring.y, ring.z, { ry: rotY, useWorldGroundAo: false });
    }
  }

  // Warm amber-lit leaded window anchored cleanly to wall surface (x, yCenter, z)
  warmWindow(x, yCenter, z, w, h, rotY = 0, {
    frameBucket = 'limestone',
    shutters = false,
    arched = false,
  } = {}) {
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const pt = (lx, ly, lz) => ({
      x: x + lx * cos + lz * sin,
      y: yCenter + ly,
      z: z - lx * sin + lz * cos,
    });

    // Emissive warm leaded glass pane proud of wall by 3.5cm inside deeper surround (zero Z-fighting)
    const gp = pt(0, 0, 0.035);
    const pane = new THREE.PlaneGeometry(w, h), at = pane.attributes.uv;
    for (let i = 0; i < at.count; i++) at.setXY(i, at.getX(i) * w, at.getY(i) * h);
    this._push('window', pane, {
      x: gp.x,
      y: gp.y,
      z: gp.z,
      ry: rotY,
      tint: 0xffffff,
      aoBottom: 1,
      aoTop: 1,
      useWorldGroundAo: false,
    });

    // Protruding sill
    const sp = pt(0, -h * 0.5 - 0.06, 0.11);
    this.boxCenter(frameBucket, w + 0.3, 0.13, 0.28, sp.x, sp.y, sp.z, {
      ry: rotY,
      tint: 0xf4eee2,
      useWorldGroundAo: false,
    });

    // Side stone/timber jambs extending past glass plane for recessed depth
    for (const s of [-1, 1]) {
      const jp = pt(s * (w * 0.5 + 0.06), 0, 0.07);
      this.boxCenter(frameBucket, 0.13, h + 0.06, 0.2, jp.x, jp.y, jp.z, {
        ry: rotY,
        tint: 0xeee7d8,
        useWorldGroundAo: false,
      });
    }

    // Header lintel or pointed/arched hood with keystone
    if (arched) {
      const lp = pt(0, h * 0.5 + 0.09, 0.09);
      this.boxCenter(frameBucket, w + 0.26, 0.16, 0.24, lp.x, lp.y, lp.z, {
        ry: rotY,
        tint: 0xf8f3e8,
        useWorldGroundAo: false,
      });
      const kp = pt(0, h * 0.5 + 0.18, 0.11);
      this.boxCenter(frameBucket, w * 0.42, 0.15, 0.26, kp.x, kp.y, kp.z, {
        ry: rotY,
        tint: 0xffffff,
        useWorldGroundAo: false,
      });
    } else {
      const lp = pt(0, h * 0.5 + 0.07, 0.08);
      this.boxCenter(frameBucket, w + 0.28, 0.14, 0.22, lp.x, lp.y, lp.z, {
        ry: rotY,
        tint: 0xf2ebdc,
        useWorldGroundAo: false,
      });
    }

    // Wooden shutters ajar on cottage/smithy windows
    if (shutters) {
      const sw = w * 0.48;
      for (const s of [-1, 1]) {
        const shp = pt(s * (w * 0.5 + sw * 0.56), 0, 0.11);
        this.boxCenter('timber', sw, h, 0.06, shp.x, shp.y, shp.z, {
          ry: rotY - s * 0.24,
          tint: 0xc4a27d,
          useWorldGroundAo: false,
        });
      }
    }
  }

  // Flowing russet heraldic banner hanging from an iron wall bracket
  banner(x, yTop, z, w, h, rotY = 0) {
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const pt = (lx, ly, lz) => ({
      x: x + lx * cos + lz * sin,
      y: yTop + ly,
      z: z - lx * sin + lz * cos,
    });

    const rod = pt(0, 0, 0.18);
    this.boxCenter('iron', w + 0.24, 0.055, 0.055, rod.x, rod.y, rod.z, { ry: rotY, useWorldGroundAo: false });
    const arm = pt(0, 0.02, 0.09);
    this.boxCenter('iron', 0.06, 0.06, 0.24, arm.x, arm.y, arm.z, { ry: rotY, useWorldGroundAo: false });

    // Gently billowing swallowtail cloth geometry
    const segY = 6;
    const segX = 2;
    const g = new THREE.PlaneGeometry(w, h, segX, segY);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      const t = (h * 0.5 - py) / h;
      if (t > 0.85 && Math.abs(px) < w * 0.15) {
        pos.setY(i, py + h * 0.16);
      }
      const wave = Math.sin(t * Math.PI * 1.45) * 0.08 * t + Math.cos((px / w) * Math.PI) * 0.03 * t;
      pos.setZ(i, wave);
    }
    g.computeVertexNormals();

    const cp = pt(0, -h * 0.5 - 0.02, 0.18);
    this._push('banner', g, {
      x: cp.x,
      y: cp.y,
      z: cp.z,
      ry: rotY,
      tint: 0xffffff,
      aoBottom: 0.84,
      aoTop: 1.02,
      useWorldGroundAo: false,
    });
  }

  // Stone chimney stack with corbelled crown & dark flue collar
  chimney(x, y0, z, w, d, h) {
    this.box('granite', w + 0.16, Math.min(1.4, h * 0.35), d + 0.16, x, y0, z, { tint: 0xc8c4bc });
    this.box('limestone', w, h, d, x, y0, z, { tint: 0xdcd6ca });
    this.box('limestone', w + 0.22, 0.18, d + 0.22, x, y0 + h - 0.22, z, { tint: 0xeae4d6, useWorldGroundAo: false });
    this.box('granite', w + 0.1, 0.14, d + 0.1, x, y0 + h - 0.04, z, { tint: 0x999590, useWorldGroundAo: false });
    this.cyl('iron', w * 0.26, w * 0.3, 0.24, 8, x, y0 + h + 0.08, z, { tint: 0x524c48, useWorldGroundAo: false });
  }

  // Row of stone crenellations + corbelled parapet lip along a local X span, rotated by ry
  crenellations(x, y0, z, length, thickness, count, rotY = 0, {
    merlonH = 0.72,
    corbels = true,
  } = {}) {
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    const pt = (lx, ly, lz) => ({
      x: x + lx * cos + lz * sin,
      y: y0 + ly,
      z: z - lx * sin + lz * cos,
    });

    const lp = pt(0, -0.14, 0.04);
    this.box('limestone', length + 0.12, 0.16, thickness + 0.16, lp.x, lp.y, lp.z, {
      ry: rotY,
      tint: 0xf4eee0,
      useWorldGroundAo: false,
    });

    if (corbels) {
      const corbelCount = Math.max(3, Math.round(length * 1.4));
      for (let i = 0; i < corbelCount; i++) {
        const lx = -length * 0.45 + (i / Math.max(1, corbelCount - 1)) * length * 0.9;
        const cp = pt(lx, -0.36, thickness * 0.44);
        this.box('limestone', 0.16, 0.24, 0.22, cp.x, cp.y, cp.z, {
          ry: rotY,
          tint: 0xd8d0c0,
          useWorldGroundAo: false,
        });
      }
    }

    const pitch = length / count;
    const merlonW = pitch * 0.56;
    for (let i = 0; i < count; i++) {
      const lx = -length * 0.5 + (i + 0.5) * pitch;
      const mp = pt(lx, 0, 0);
      this.box('limestone', merlonW, merlonH, thickness, mp.x, mp.y, mp.z, {
        ry: rotY,
        tint: 0xf2ece0,
        useWorldGroundAo: false,
      });
      const cap = pt(lx, merlonH, 0);
      this.box('limestone', merlonW + 0.08, 0.1, thickness + 0.08, cap.x, cap.y, cap.z, {
        ry: rotY,
        tint: 0xffffff,
        useWorldGroundAo: false,
      });
    }
  }

  // Finalize into a THREE.Group with one merged Mesh per used material bucket
  build(kind, footprint) {
    const mats = getMaterials();
    const group = new THREE.Group();
    group.name = `building_${kind}`;

    let drawCalls = 0;
    for (const [bucket, list] of this.buckets.entries()) {
      if (!list.length) continue;
      const merged = mergeGeometries(list, false);
      for (const g of list) g.dispose();
      if (!merged) continue;
      merged.computeBoundingSphere();
      merged.computeBoundingBox();

      const mesh = new THREE.Mesh(merged, mats[bucket]);
      mesh.name = `${kind}_${bucket}`;
      mesh.castShadow = bucket !== 'window' && bucket !== 'embers';
      mesh.receiveShadow = true;
      group.add(mesh);
      drawCalls++;
    }

    group.userData = {
      kind,
      footprint,
      drawCalls,
    };
    return group;
  }
}

// ============================================================================
// 1. COTTAGE (~5 x 5m footprint, ~5.8m tall)
// Timber-framed & limestone harbor cottage with slate-blue gable roof, dormer,
// stone chimney, arched oak doorway, shuttered amber windows, and timber porch.
// ============================================================================
function buildCottage() {
  const b = new ArchBuilder(1.8);

  // Granite foundation plinth (5.0 x 4.65m)
  b.box('granite', 4.95, 0.52, 4.65, 0, 0, -0.05, { tint: 0xc2beb6 });
  b.box('limestone', 5.02, 0.12, 4.72, 0, 0.52, -0.05, { tint: 0xebe4d4 });

  // Lower limestone masonry course (0.64 -> 1.56m)
  b.box('limestone', 4.78, 0.92, 4.46, 0, 0.64, -0.05, { tint: 0xf4eee2 });

  // Upper warm limewash plaster story (1.56 -> 3.04m) with subtle medieval jetty overhang
  // Faces: X = +-2.45, +Z = 2.24, -Z = -2.34
  b.box('plaster', 4.9, 1.48, 4.58, 0, 1.56, -0.05, { tint: 0xf8f2e6 });

  // Front & rear plaster gables (3.04 -> 5.06m)
  b.gableWall('plaster', 4.9, 2.02, 4.56, 0, 3.04, -0.05, { tint: 0xf6efe0 });

  // Half-timber oak framing: horizontal sill & wall-plate beams
  for (const ty of [1.52, 2.98]) {
    b.box('timber', 5.04, 0.16, 4.72, 0, ty, -0.05, { tint: 0xbd9d7b });
  }
  // Corner & intermediate vertical oak posts
  for (const sx of [-2.42, -0.82, 0.82, 2.42]) {
    for (const sz of [-2.32, 2.22]) {
      const isCorner = Math.abs(sx) > 2;
      b.box(
        'timber',
        isCorner ? 0.2 : 0.14,
        isCorner ? 2.52 : 1.5,
        isCorner ? 0.2 : 0.12,
        sx,
        isCorner ? 0.56 : 1.56,
        sz,
        { tint: 0xb08f6e },
      );
    }
  }
  // Side vertical posts
  for (const sz of [-1.1, 0.0, 1.05]) {
    for (const sx of [-2.44, 2.44]) {
      b.box('timber', 0.12, 1.5, 0.14, sx, 1.56, sz, { tint: 0xb08f6e });
    }
  }
  // Diagonal timber braces & gable king-post framing on front & back faces
  for (const sz of [-2.33, 2.23]) {
    for (const side of [-1, 1]) {
      b.boxCenter('timber', 0.11, 1.28, 0.1, side * 1.62, 2.26, sz, { rz: side * 0.58, tint: 0xa88664 });
      b.boxCenter('timber', 0.12, 1.4, 0.1, side * 0.85, 3.68, sz, { rz: side * 0.52, tint: 0xb59574 });
    }
    b.box('timber', 0.14, 1.9, 0.1, 0, 3.06, sz, { tint: 0xb59574 });
    b.box('timber', 2.9, 0.13, 0.1, 0, 3.84, sz, { tint: 0xb59574 });
  }

  // Steep slate-blue shingled gable roof
  b.pitchedRoof(4.92, 2.08, 4.6, 0, 3.04, -0.05, {
    overhangX: 0.44,
    overhangZ: 0.42,
    ridgeFinials: true,
  });

  // Charming gabled roof dormer on +X slope with warm attic window
  b.box('plaster', 1.15, 0.9, 1.15, 1.52, 3.35, 0.25, { tint: 0xf7f0e2, useWorldGroundAo: false });
  b.gableWall('plaster', 1.18, 0.65, 1.15, 1.52, 4.25, 0.25, { ry: Math.PI / 2, useWorldGroundAo: false });
  b.pitchedRoof(1.18, 0.68, 1.22, 1.52, 4.25, 0.25, {
    ry: Math.PI / 2,
    overhangX: 0.2,
    overhangZ: 0.22,
    thick: 0.1,
  });
  b.warmWindow(2.1, 3.85, 0.25, 0.56, 0.62, Math.PI / 2, { frameBucket: 'timber' });

  // Cozy front timber entrance porch (+Z)
  b.box('granite', 1.85, 0.22, 0.95, -0.45, 0, 2.58, { tint: 0xc6c1b8 });
  for (const px of [-1.22, 0.32]) {
    b.box('timber', 0.15, 2.08, 0.15, px, 0.22, 2.92, { tint: 0xb89674 });
    b.boxCenter('timber', 0.11, 0.58, 0.11, px, 2.05, 2.64, { rx: 0.72, tint: 0xa68562 });
  }
  b.box('timber', 1.72, 0.14, 0.14, -0.45, 2.24, 2.92, { tint: 0xb89674 });
  b.pitchedRoof(1.78, 0.62, 0.98, -0.45, 2.34, 2.7, {
    overhangX: 0.18,
    overhangZ: 0.16,
    thick: 0.1,
  });

  // Recessed arched front oak door (+Z, flush against 2.24 wall face)
  b.archDoor(-0.45, 0.2, 2.24, 0.98, 1.88, 0, { step: false });

  // Warm amber-lit leaded windows with timber shutters
  b.warmWindow(1.25, 1.92, 2.24, 0.92, 0.98, 0, { frameBucket: 'timber', shutters: true });
  b.warmWindow(0, 3.55, 2.24, 0.68, 0.76, 0, { frameBucket: 'timber', arched: true });
  b.warmWindow(-2.45, 1.95, 0.55, 0.88, 0.96, -Math.PI / 2, { frameBucket: 'timber', shutters: true });
  b.warmWindow(2.45, 1.95, -0.55, 0.88, 0.96, Math.PI / 2, { frameBucket: 'timber', shutters: true });
  b.warmWindow(0.35, 1.95, -2.34, 0.96, 0.96, Math.PI, { frameBucket: 'timber', shutters: true });

  // Hand-hewn stone chimney on -X side rising past ridge
  b.chimney(-2.48, 0, -0.75, 0.92, 0.98, 5.62);

  // Stacked firewood beside front stone step
  b.box('timber', 1.1, 0.44, 0.42, 1.32, 0.0, 2.52, { tint: 0x9b744f });
  b.box('timber', 0.92, 0.26, 0.34, 1.32, 0.44, 2.52, { tint: 0x865e3d });

  return b.build('cottage', { w: 5.4, d: 5.5, h: 5.8 });
}

// ============================================================================
// 2. SMITHY (~6 x 5m footprint, ~6.4m tall chimney)
// Robust limestone & dark timber forge hall with open covered work-bay on +Z/+X,
// glowing hearth coals, massive stone chimney hood, iron anvil on oak stump,
// quench trough, hanging guild sign, and warm workshop windows.
// ============================================================================
function buildSmithy() {
  const b = new ArchBuilder(1.9);

  // Heavy granite foundation pad (6.0 x 5.0m)
  b.box('granite', 6.0, 0.36, 5.0, 0, 0, 0, { tint: 0xbcb7ae });

  // Enclosed workshop body (-X half: 3.65m wide x 4.56m deep; faces X=-2.875/+0.775, Z=-2.33/+2.23)
  b.box('limestone', 3.65, 2.85, 4.56, -1.05, 0.36, -0.05, { tint: 0xeae3d4 });
  b.gableWall('limestone', 3.65, 1.85, 4.54, -1.05, 3.21, -0.05, { tint: 0xe6dfd0 });

  // Stone corner quoins on workshop body
  for (let i = 0; i < 5; i++) {
    const qy = 0.44 + i * 0.56;
    const wide = i % 2 === 0;
    for (const sx of [-2.88, 0.78]) {
      for (const sz of [-2.32, 2.22]) {
        b.box('limestone', wide ? 0.36 : 0.24, 0.42, wide ? 0.24 : 0.36, sx, qy, sz, { tint: 0xf7f2e6 });
      }
    }
  }

  // Main slate-blue pitched roof over enclosed workshop
  b.pitchedRoof(3.75, 1.92, 4.62, -1.05, 3.2, -0.05, {
    overhangX: 0.4,
    overhangZ: 0.38,
    ridgeFinials: true,
  });

  // Open timber-framed forge veranda on +X side
  for (const pz of [-2.02, 0.0, 2.02]) {
    b.box('granite', 0.38, 0.34, 0.38, 2.72, 0.36, pz, { tint: 0xc5c0b8 });
    b.box('timber', 0.22, 2.38, 0.22, 2.72, 0.7, pz, { tint: 0xa47f5d });
    b.boxCenter('timber', 0.14, 0.85, 0.14, 2.42, 2.78, pz, { rz: -0.78, tint: 0x997553 });
  }
  b.box('timber', 0.22, 0.22, 4.46, 2.72, 2.98, 0, { tint: 0xa47f5d });
  b.box('limestone', 2.05, 1.15, 0.36, 1.75, 0.36, -2.02, { tint: 0xe0d8c8 });

  // Lean-to slate roof sloping over open forge bay
  const leanSlope = 0.46;
  b.boxCenter('roof', 2.68, 0.14, 4.72, 1.9, 3.32, -0.02, {
    rz: -leanSlope,
    tint: 0xe6edf5,
    useWorldGroundAo: false,
  });
  b.boxCenter('timber', 0.14, 0.16, 4.74, 3.05, 2.72, -0.02, { tint: 0x9c7957, useWorldGroundAo: false });

  // Massive stone forge hearth, hood & towering chimney stack
  b.box('granite', 1.75, 1.05, 1.52, 1.48, 0.36, -1.12, { tint: 0xa8a39a });
  b.box('iron', 1.16, 0.26, 0.92, 1.48, 1.24, -1.04, { tint: 0x3b3532 });
  b.box('embers', 0.96, 0.24, 0.72, 1.48, 1.38, -1.02, { tint: 0xffffff, useWorldGroundAo: false });
  b.box('limestone', 1.62, 0.72, 1.38, 1.48, 2.15, -1.12, { tint: 0xd6cfc2 });
  b.chimney(1.48, 2.7, -1.18, 1.18, 1.12, 3.55);

  // Forged iron anvil on a sturdy oak chopping stump (open bay, visible from +Z)
  b.cyl('timber', 0.28, 0.33, 0.66, 10, 1.78, 0.36, 0.92, { tint: 0x8f6b49 });
  b.box('iron', 0.36, 0.22, 0.28, 1.78, 1.02, 0.92, { tint: 0x5c6168 });
  b.box('iron', 0.72, 0.2, 0.3, 1.78, 1.22, 0.92, { tint: 0x767c85 });
  b.cyl('iron', 0.03, 0.12, 0.34, 6, 2.24, 1.28, 0.92, { rz: -Math.PI / 2, tint: 0x767c85 });

  // Oak quench trough with iron bands
  b.box('timber', 0.95, 0.62, 0.56, 2.12, 0.36, -0.05, { tint: 0x8c6848 });
  b.box('iron', 0.98, 0.06, 0.59, 2.12, 0.52, -0.05, { tint: 0x555a60 });
  b.box('iron', 0.98, 0.06, 0.59, 2.12, 0.82, -0.05, { tint: 0x555a60 });

  // Hanging wrought-iron smithy guild sign on front (+Z) corner post
  b.box('iron', 0.05, 0.05, 0.82, 2.72, 2.48, 2.4, { useWorldGroundAo: false });
  b.box('timber', 0.08, 0.48, 0.62, 2.72, 1.96, 2.48, { tint: 0x7f5b3a, useWorldGroundAo: false });
  b.box('iron', 0.11, 0.52, 0.06, 2.72, 1.94, 2.18, { useWorldGroundAo: false });
  b.box('iron', 0.11, 0.52, 0.06, 2.72, 1.94, 2.78, { useWorldGroundAo: false });

  // Workshop arched double-planked front door (+Z)
  b.archDoor(-1.12, 0.36, 2.23, 1.22, 2.08, 0, { step: false });

  // Warm glowing workshop windows
  b.warmWindow(-1.12, 3.85, 2.23, 0.72, 0.78, 0, { frameBucket: 'limestone', arched: true });
  b.warmWindow(-2.875, 1.92, 0.65, 0.96, 1.0, -Math.PI / 2, { frameBucket: 'limestone', shutters: true });
  b.warmWindow(-2.875, 1.92, -0.85, 0.96, 1.0, -Math.PI / 2, { frameBucket: 'limestone', shutters: true });
  b.warmWindow(-1.05, 1.95, -2.33, 1.08, 1.0, Math.PI, { frameBucket: 'limestone', shutters: true });

  return b.build('smithy', { w: 6.1, d: 5.2, h: 6.45 });
}

// ============================================================================
// 3. WATCHTOWER (~4 x 4 x 10m tall)
// Tall fortified limestone harbor watchtower with battered granite base,
// corner quoins, corbelled machicolations & battlements, timber watch gallery,
// steeply pitched slate-blue spire roof, warm beacon windows, and russet banner.
// ============================================================================
function buildWatchtower() {
  const b = new ArchBuilder(2.2);

  // Battered granite foundation plinth (4.0m -> 3.55m across 1.55m height)
  b.cyl('granite', 2.48, 2.8, 1.55, 4, 0, 0, 0, { ry: Math.PI / 4, tint: 0xc2beb6 });
  b.box('limestone', 3.72, 0.18, 3.72, 0, 1.52, 0, { tint: 0xf4eee2 });

  // Main limestone tower shaft (3.44 x 3.44m, y = 1.70 -> 6.85m; faces +-1.72)
  b.box('limestone', 3.44, 5.15, 3.44, 0, 1.7, 0, { tint: 0xf2ece0 });
  b.box('limestone', 3.64, 0.18, 3.64, 0, 4.35, 0, { tint: 0xf8f3e8, useWorldGroundAo: false });

  // Hand-hewn corner quoins running up the shaft
  for (let i = 0; i < 8; i++) {
    const qy = 1.82 + i * 0.62;
    const alt = i % 2 === 0;
    for (const sx of [-1.72, 1.72]) {
      for (const sz of [-1.72, 1.72]) {
        b.box('limestone', alt ? 0.34 : 0.22, 0.44, alt ? 0.22 : 0.34, sx, qy, sz, {
          tint: 0xfcf8ee,
          useWorldGroundAo: false,
        });
      }
    }
  }

  // Overhanging fortified parapet deck (3.88 x 3.88m)
  b.box('limestone', 3.88, 0.34, 3.88, 0, 6.85, 0, { tint: 0xeee8da, useWorldGroundAo: false });
  b.box('timber', 3.3, 0.12, 3.3, 0, 7.16, 0, { tint: 0x9b7a58, useWorldGroundAo: false });

  // 4-sided crenellated battlements
  const halfP = 1.78;
  b.crenellations(0, 7.18, halfP, 3.88, 0.34, 4, 0, { merlonH: 0.66 });
  b.crenellations(0, 7.18, -halfP, 3.88, 0.34, 4, Math.PI, { merlonH: 0.66 });
  b.crenellations(halfP, 7.18, 0, 3.88, 0.34, 4, Math.PI / 2, { merlonH: 0.66 });
  b.crenellations(-halfP, 7.18, 0, 3.88, 0.34, 4, -Math.PI / 2, { merlonH: 0.66 });

  // Open timber watch-belfry posts supporting the pyramidal slate roof
  for (const sx of [-1.32, 1.32]) {
    for (const sz of [-1.32, 1.32]) {
      b.box('timber', 0.2, 1.12, 0.2, sx, 7.18, sz, { tint: 0xa4805c, useWorldGroundAo: false });
      b.boxCenter('timber', 0.14, 0.56, 0.14, sx * 0.82, 8.05, sz, { rz: sx > 0 ? 0.72 : -0.72, useWorldGroundAo: false });
    }
  }
  b.box('timber', 2.86, 0.18, 2.86, 0, 8.18, 0, { tint: 0x9c7856, useWorldGroundAo: false });

  // Glowing hanging watch lantern under the belfry eaves
  b.cyl('iron', 0.04, 0.04, 0.28, 6, 0, 7.9, 0, { useWorldGroundAo: false });
  b.cyl('embers', 0.22, 0.18, 0.36, 6, 0, 7.56, 0, { useWorldGroundAo: false });
  b.cyl('iron', 0.26, 0.24, 0.08, 6, 0, 7.9, 0, { useWorldGroundAo: false });

  // Steep slate-blue pyramidal spire roof rising to 10.0m (aligned to square tower)
  b.conicalRoof('roof', 2.66, 1.66, 4, 0, 8.28, 0, { ry: Math.PI / 4 });

  // Projecting stone doorway surround clearing the battered plinth + steps (+Z)
  b.box('granite', 1.75, 0.42, 0.92, 0, 0, 2.18, { tint: 0xc2beb6 });
  b.box('granite', 1.75, 0.22, 0.42, 0, 0, 2.74, { tint: 0xbcb8b0 });
  b.box('limestone', 1.68, 2.55, 0.46, 0, 0.42, 1.78, { tint: 0xf4eee2 });
  b.archDoor(0, 0.42, 2.01, 1.02, 1.92, 0, { step: false });

  // Warm amber arched watch windows on upper floors (flush to +-1.72 shaft faces)
  b.warmWindow(0, 5.48, 1.72, 0.62, 1.12, 0, { frameBucket: 'limestone', arched: true });
  b.warmWindow(1.72, 5.48, 0, 0.62, 1.12, Math.PI / 2, { frameBucket: 'limestone', arched: true });
  b.warmWindow(-1.72, 5.48, 0, 0.62, 1.12, -Math.PI / 2, { frameBucket: 'limestone', arched: true });
  b.warmWindow(0, 5.48, -1.72, 0.62, 1.12, Math.PI, { frameBucket: 'limestone', arched: true });

  // Arrow slits on lower-mid shaft
  for (const rotY of [Math.PI / 2, -Math.PI / 2, Math.PI]) {
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    b.box('iron', 0.16, 0.88, 0.14, sin * 1.71, 2.85, cos * 1.71, { ry: rotY, tint: 0x1d1a18 });
    b.box('iron', 0.46, 0.14, 0.14, sin * 1.71, 3.24, cos * 1.71, { ry: rotY, tint: 0x1d1a18 });
  }

  // Flowing russet harbor banner on +Z face
  b.banner(0, 4.24, 1.72, 0.76, 1.52, 0);

  return b.build('watchtower', { w: 4.0, d: 4.0, h: 10.2 });
}

// ============================================================================
// 4. WALL (~4 x 1 x 3m tall stone ramparts)
// Tileable 4m defensive curtain wall segment with battered granite base,
// hand-hewn limestone face, corbelled crenellations on outer (+Z) face,
// timber wall-walk decking on inner (-Z) side, and heraldic pennant.
// ============================================================================
function buildWall() {
  const b = new ArchBuilder(1.4);

  // Granite foundation plinth (4.0 x 1.12m, y = 0 -> 0.56m)
  b.box('granite', 4.0, 0.56, 1.12, 0, 0, 0, { tint: 0xc2beb5 });
  b.box('limestone', 4.0, 0.1, 1.16, 0, 0.56, 0, { tint: 0xeee7d8 });

  // Main limestone rampart body (4.0 x 0.96m, y = 0.66 -> 2.14m)
  b.box('limestone', 4.0, 1.48, 0.96, 0, 0.66, 0, { tint: 0xf2ece0 });

  // Subtle end pilasters for clean architectural rhythm when walls are tiled
  for (const sx of [-1.82, 1.82]) {
    b.box('limestone', 0.34, 1.56, 1.06, sx, 0.58, 0.02, { tint: 0xeae3d4 });
  }

  // Inner (-Z) oak wall-walk planking & supporting timber brackets
  b.box('timber', 4.0, 0.12, 0.72, 0, 2.08, -0.22, { tint: 0xa68360, useWorldGroundAo: false });
  for (const sx of [-1.4, 0, 1.4]) {
    b.boxCenter('timber', 0.14, 0.42, 0.24, sx, 1.88, -0.52, { rx: 0.48, tint: 0x916e4d, useWorldGroundAo: false });
  }
  b.box('timber', 4.0, 0.09, 0.09, 0, 2.52, -0.52, { tint: 0x9e7b59, useWorldGroundAo: false });
  for (const sx of [-1.5, 0, 1.5]) {
    b.box('timber', 0.1, 0.46, 0.1, sx, 2.14, -0.52, { tint: 0x9e7b59, useWorldGroundAo: false });
  }

  // Outer (+Z) corbelled parapet & crenellations topping at 3.0m
  b.crenellations(0, 2.22, 0.34, 4.0, 0.34, 4, 0, { merlonH: 0.68, corbels: true });

  // Recessed arrow loop slit at center outer face
  b.box('iron', 0.14, 0.78, 0.12, 0, 1.05, 0.45, { tint: 0x1b1917 });
  b.box('iron', 0.42, 0.12, 0.12, 0, 1.4, 0.45, { tint: 0x1b1917 });

  // Russet wall pennant at center
  b.banner(0, 2.02, 0.48, 0.52, 0.96, 0);

  return b.build('wall', { w: 4.0, d: 1.16, h: 3.0 });
}

// ============================================================================
// 5. BEACON (Grand white limestone 5 x 5 x 17m lighthouse)
// Monumental harbor landmark recognizable across the lake: octagonal buttressed
// granite & pale limestone plinth, tapering white-limestone shaft with belt
// courses & warm recessed windows, corbelled viewing balcony with wrought-iron
// balustrade, blazing glazed lantern room, and slate-blue cupola with spire.
// ============================================================================
function buildBeacon() {
  const b = new ArchBuilder(2.6);
  const OCT_APOTHEM = Math.cos(Math.PI / 8); // exact flat-face apothem ratio for 8-sided prism

  // Heavy octagonal granite seawall plinth (5.0m diameter, y = 0 -> 1.55m)
  b.cyl('granite', 2.38, 2.66, 1.55, 8, 0, 0, 0, { ry: Math.PI / 8, tint: 0xc8c3ba });
  b.cyl('limestone', 2.46, 2.46, 0.22, 8, 0, 1.55, 0, { ry: Math.PI / 8, tint: 0xf7f2e6 });

  // 3 cardinal battered limestone buttresses anchoring the tower base (+Z holds portico)
  for (let i = 1; i < 4; i++) {
    const rotY = (i * Math.PI) / 2;
    const cos = Math.cos(rotY);
    const sin = Math.sin(rotY);
    b.box('limestone', 0.92, 3.4, 0.72, sin * 2.02, 0.2, cos * 2.02, { ry: rotY, tint: 0xf4eee2 });
    b.box('limestone', 0.84, 0.52, 0.52, sin * 1.92, 3.6, cos * 1.92, { ry: rotY, tint: 0xf9f5eb });
  }

  // Grand arched limestone entrance portico facing +Z (front face at z = 2.04 + 0.525 = 2.565)
  b.box('granite', 2.35, 0.34, 1.15, 0, 0, 2.28, { tint: 0xc7c2b9 });
  b.box('granite', 2.05, 0.18, 0.55, 0, 0, 2.92, { tint: 0xbeb9b0 });
  b.box('limestone', 2.15, 2.75, 1.05, 0, 0.34, 2.04, { tint: 0xf8f4ea });
  b.pitchedRoof(2.2, 0.78, 1.08, 0, 3.06, 2.06, { overhangX: 0.18, overhangZ: 0.16, thick: 0.11 });
  b.archDoor(0, 0.34, 2.565, 1.12, 2.14, 0, { step: false });

  // Tapering white-limestone octagonal tower shaft (y = 1.75 -> 12.15m)
  b.cyl('limestone', 1.88, 2.24, 5.25, 8, 0, 1.75, 0, { ry: Math.PI / 8, tint: 0xfaf6ec });
  b.cyl('limestone', 2.04, 2.08, 0.28, 8, 0, 6.95, 0, { ry: Math.PI / 8, tint: 0xffffff, useWorldGroundAo: false });
  b.cyl('limestone', 1.56, 1.86, 4.95, 8, 0, 7.2, 0, { ry: Math.PI / 8, tint: 0xfcf9f2, useWorldGroundAo: false });

  // Helper returning exact octagonal flat-face distance at height y
  const shaftApothem = (y) => {
    const r = y < 7.0
      ? 2.24 + ((1.88 - 2.24) * (y - 1.75)) / 5.25
      : 1.86 + ((1.56 - 1.86) * (y - 7.2)) / 4.95;
    return r * OCT_APOTHEM;
  };

  // Recessed warm amber staircase windows seated flush on the tapered limestone faces
  const shaftWindows = [
    { y: 4.5, ang: 0 },
    { y: 5.7, ang: Math.PI / 2 },
    { y: 6.35, ang: Math.PI },
    { y: 8.6, ang: -Math.PI / 2 },
    { y: 9.8, ang: 0 },
    { y: 10.6, ang: Math.PI / 2 },
  ];
  for (const sw of shaftWindows) {
    const dist = shaftApothem(sw.y);
    b.warmWindow(Math.sin(sw.ang) * dist, sw.y, Math.cos(sw.ang) * dist, 0.56, 1.08, sw.ang, {
      frameBucket: 'limestone',
      arched: true,
    });
  }

  // Corbelled stone viewing balcony (y = 11.7 -> 12.56m)
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const cx = Math.sin(ang) * 1.66;
    const cz = Math.cos(ang) * 1.66;
    b.box('limestone', 0.28, 0.62, 0.56, cx, 11.68, cz, { ry: ang, tint: 0xeee8da, useWorldGroundAo: false });
  }
  b.cyl('limestone', 2.34, 2.16, 0.34, 8, 0, 12.22, 0, { ry: Math.PI / 8, tint: 0xfcf9f2, useWorldGroundAo: false });

  // Stone corner piers + wrought-iron balcony balustrade
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    const bx = Math.sin(ang) * 2.12;
    const bz = Math.cos(ang) * 2.12;
    b.box('limestone', 0.24, 0.92, 0.24, bx, 12.56, bz, { ry: ang, tint: 0xf5efe2, useWorldGroundAo: false });

    const nextAng = ang + Math.PI / 4;
    const midAng = (ang + nextAng) * 0.5;
    const span = 2 * 2.12 * Math.sin(Math.PI / 8);
    const rx = Math.sin(midAng) * 2.02;
    const rz = Math.cos(midAng) * 2.02;
    b.box('iron', span, 0.06, 0.06, rx, 13.34, rz, { ry: midAng, useWorldGroundAo: false });
    b.box('iron', span, 0.05, 0.05, rx, 12.76, rz, { ry: midAng, useWorldGroundAo: false });
    for (const f of [-0.3, 0, 0.3]) {
      const fx = rx + Math.cos(midAng) * (f * span);
      const fz = rz - Math.sin(midAng) * (f * span);
      b.box('iron', 0.04, 0.62, 0.04, fx, 12.74, fz, { ry: midAng, useWorldGroundAo: false });
    }
  }

  // Glazed & blazing octagonal lantern room (y = 12.56 -> 15.1m)
  b.cyl('limestone', 1.44, 1.48, 0.68, 8, 0, 12.56, 0, { ry: Math.PI / 8, tint: 0xf7f2e6, useWorldGroundAo: false });
  // Lower glowing leaded lantern sash + upper blazing incandescent beacon drum
  b.cyl('window', 1.32, 1.32, 0.78, 8, 0, 13.24, 0, { ry: Math.PI / 8, tint: 0xfff4d6, useWorldGroundAo: false });
  b.cyl('embers', 1.2, 1.24, 0.98, 8, 0, 14.02, 0, { ry: Math.PI / 8, tint: 0xffffff, useWorldGroundAo: false });
  // Iron corner mullions & glazing cornice rings around lantern
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4 + Math.PI / 8;
    b.box('iron', 0.1, 1.84, 0.1, Math.sin(ang) * 1.38, 13.2, Math.cos(ang) * 1.38, {
      ry: ang,
      useWorldGroundAo: false,
    });
  }
  b.cyl('iron', 1.42, 1.42, 0.09, 8, 0, 13.98, 0, { ry: Math.PI / 8, useWorldGroundAo: false });
  b.cyl('iron', 1.52, 1.44, 0.18, 8, 0, 14.96, 0, { ry: Math.PI / 8, useWorldGroundAo: false });

  // Slate-blue bell-cast lantern cupola rising to 17.0m (with golden spire finial)
  b.conicalRoof('roof', 1.54, 1.62, 8, 0, 15.1, 0, { ry: Math.PI / 8 });

  // Russet harbor pennants seated flush to upper shaft face
  const bannerDist = shaftApothem(11.2);
  b.banner(0, 11.4, bannerDist, 0.82, 1.95, 0);
  b.banner(0, 11.4, -bannerDist, 0.82, 1.95, Math.PI);

  return b.build('beacon', { w: 5.2, d: 5.2, h: 17.1 });
}

// ============================================================================
// 6. KEEP (Impressive 16 x 12 x 19m stone castle)
// Monumental harbor citadel inspired by Kingswake's skyline:
// - Battered granite plinth foundation (16 x 12m)
// - Pale hand-hewn limestone curtain walls with corbelled battlements
// - 4 corner cylindrical turrets with bell-cast slate-blue conical spires
// - Grand +Z recessed gatehouse arch with iron portcullis & twin bartizans
// - Steeply pitched slate-blue great hall wings
// - Soaring central donjon keep rising to ~19m with corner turret spirelets,
//   warm amber arched cathedral windows, and flowing russet banners.
// ============================================================================
function buildKeep() {
  const b = new ArchBuilder(2.8);

  // 1. Massive battered granite foundation plinth (15.8 x 11.8m, y = 0 -> 1.55m)
  b.box('granite', 15.8, 1.55, 11.8, 0, 0, 0, { tint: 0xc2bdb4 });
  b.box('limestone', 16.0, 0.22, 12.0, 0, 1.55, 0, { tint: 0xf4eee2 });

  // 2. Main castle lower fortress curtain body (14.8 x 10.8m; faces +-7.40 X, +-5.40 Z)
  b.box('limestone', 14.8, 6.45, 10.8, 0, 1.77, 0, { tint: 0xf5efe3 });

  // Stone belt courses wrapping main fortress body
  b.box('limestone', 15.15, 0.22, 11.15, 0, 5.1, 0, { tint: 0xfbf7ee, useWorldGroundAo: false });
  b.box('limestone', 15.2, 0.26, 11.2, 0, 8.05, 0, { tint: 0xffffff, useWorldGroundAo: false });

  // Rhythm buttresses along side & rear curtain walls
  for (const sx of [-4.2, 0, 4.2]) {
    b.box('limestone', 0.85, 6.4, 0.55, sx, 1.75, -5.55, { tint: 0xeee8da });
  }
  for (const sz of [-2.0, 2.0]) {
    b.box('limestone', 0.55, 6.4, 0.85, -7.55, 1.75, sz, { tint: 0xeee8da });
    b.box('limestone', 0.55, 6.4, 0.85, 7.55, 1.75, sz, { tint: 0xeee8da });
  }

  // 3. Crenellated curtain battlements on all 4 walls
  b.crenellations(0, 8.32, 5.32, 11.6, 0.44, 10, 0, { merlonH: 0.78 });
  b.crenellations(0, 8.32, -5.32, 11.6, 0.44, 10, Math.PI, { merlonH: 0.78 });
  b.crenellations(7.32, 8.32, 0, 7.8, 0.44, 7, Math.PI / 2, { merlonH: 0.78 });
  b.crenellations(-7.32, 8.32, 0, 7.8, 0.44, 7, -Math.PI / 2, { merlonH: 0.78 });

  // 4. Four corner cylindrical limestone towers with flared slate-blue conical spires
  const corners = [
    { x: -7.1, z: 5.1, h: 11.2, spireH: 4.1, r: 1.65 },
    { x: 7.1, z: 5.1, h: 11.2, spireH: 4.1, r: 1.65 },
    { x: -7.1, z: -5.1, h: 12.2, spireH: 4.4, r: 1.72 },
    { x: 7.1, z: -5.1, h: 12.2, spireH: 4.4, r: 1.72 },
  ];
  for (const c of corners) {
    b.cyl('granite', c.r + 0.16, c.r + 0.34, 1.75, 12, c.x, 0, c.z, { tint: 0xc2bdb4 });
    b.cyl('limestone', c.r - 0.08, c.r + 0.06, c.h - 1.75, 12, c.x, 1.75, c.z, { tint: 0xf7f2e6 });
    b.cyl('limestone', c.r + 0.1, c.r + 0.1, 0.22, 12, c.x, 5.1, c.z, { tint: 0xffffff, useWorldGroundAo: false });
    b.cyl('limestone', c.r + 0.28, c.r - 0.04, 0.56, 12, c.x, c.h - 0.45, c.z, {
      tint: 0xf2ece0,
      useWorldGroundAo: false,
    });
    b.cyl('limestone', c.r + 0.26, c.r + 0.26, 0.45, 12, c.x, c.h + 0.08, c.z, {
      tint: 0xfaf6ec,
      useWorldGroundAo: false,
    });
    b.conicalRoof('roof', c.r + 0.36, c.spireH, 12, c.x, c.h + 0.48, c.z);

    // Outward-facing tower windows seated cleanly against drum surface
    const outAng = Math.atan2(c.x, c.z);
    b.warmWindow(
      c.x + Math.sin(outAng) * (c.r - 0.04),
      c.h - 2.2,
      c.z + Math.cos(outAng) * (c.r - 0.04),
      0.56,
      1.15,
      outAng,
      { frameBucket: 'limestone', arched: true },
    );
    b.warmWindow(
      c.x + Math.sin(outAng) * (c.r - 0.01),
      6.4,
      c.z + Math.cos(outAng) * (c.r - 0.01),
      0.48,
      0.98,
      outAng,
      { frameBucket: 'limestone', arched: true },
    );
  }

  // 5. Grand front (+Z) projecting gatehouse (front face at z = 5.38 + 0.775 = 6.155)
  // Split flanking granite plinth piers so the grand recessed archway opens cleanly to the threshold
  for (const sx of [-1.96, 1.96]) {
    b.box('granite', 1.38, 1.55, 1.72, sx, 0, 5.42, { tint: 0xc0bbb2 });
  }
  b.box('limestone', 4.9, 9.95, 1.55, 0, 0.35, 5.38, { tint: 0xf8f3e8 });
  b.gableWall('limestone', 4.9, 2.2, 1.52, 0, 10.3, 5.38, { tint: 0xf8f3e8, useWorldGroundAo: false });
  b.pitchedRoof(4.96, 2.25, 1.65, 0, 10.3, 5.38, {
    overhangX: 0.3,
    overhangZ: 0.3,
    ridgeFinials: true,
  });
  // Twin gatehouse flanking bartizan turretlets
  for (const sx of [-2.48, 2.48]) {
    b.cyl('limestone', 0.68, 0.52, 2.9, 8, sx, 8.2, 5.95, { tint: 0xf9f5eb, useWorldGroundAo: false });
    b.conicalRoof('roof', 0.78, 2.15, 8, sx, 11.08, 5.95);
  }
  // Wide stone entry steps & recessed arched gate with iron portcullis
  b.box('granite', 3.9, 0.32, 1.15, 0, 0, 6.26, { tint: 0xc8c3ba });
  b.box('granite', 3.5, 0.16, 0.52, 0, 0, 6.95, { tint: 0xbeb9b0 });
  b.archDoor(0, 0.3, 6.155, 2.55, 3.65, 0, { step: false, portcullis: true });

  // Gatehouse upper lancet windows (flush to 6.155 face)
  b.warmWindow(-0.85, 7.2, 6.155, 0.68, 1.48, 0, { frameBucket: 'limestone', arched: true });
  b.warmWindow(0.85, 7.2, 6.155, 0.68, 1.48, 0, { frameBucket: 'limestone', arched: true });
  b.warmWindow(0, 9.75, 6.155, 0.78, 1.24, 0, { frameBucket: 'limestone', arched: true });

  // 6. Flanking Great Hall wings inside the curtain (Z faces: +3.40 / -4.00)
  for (const sx of [-4.45, 4.45]) {
    b.box('limestone', 4.2, 2.4, 7.4, sx, 8.15, -0.3, { tint: 0xf4eee2, useWorldGroundAo: false });
    b.gableWall('limestone', 4.2, 2.15, 7.36, sx, 10.55, -0.3, { tint: 0xf4eee2, useWorldGroundAo: false });
    b.pitchedRoof(4.24, 2.18, 7.44, sx, 10.55, -0.3, {
      overhangX: 0.32,
      overhangZ: 0.32,
      ridgeFinials: true,
    });
    b.warmWindow(sx, 9.4, 3.4, 0.72, 1.35, 0, { frameBucket: 'limestone', arched: true });
    b.warmWindow(sx, 9.4, -4.0, 0.72, 1.35, Math.PI, { frameBucket: 'limestone', arched: true });
  }

  // 7. Soaring Central Donjon Keep (6.4 x 6.2m at z=-0.65; faces X=+-3.20, Z=+2.45/-3.75)
  b.box('limestone', 6.4, 6.55, 6.2, 0, 8.15, -0.65, { tint: 0xfaf6ec, useWorldGroundAo: false });
  b.box('limestone', 6.68, 0.24, 6.48, 0, 11.6, -0.65, { tint: 0xffffff, useWorldGroundAo: false });
  b.box('limestone', 6.76, 0.28, 6.56, 0, 14.55, -0.65, { tint: 0xffffff, useWorldGroundAo: false });

  // Donjon battlements around top parapet (y = 14.8m)
  b.crenellations(0, 14.8, 2.42, 6.6, 0.38, 6, 0, { merlonH: 0.7 });
  b.crenellations(0, 14.8, -3.72, 6.6, 0.38, 6, Math.PI, { merlonH: 0.7 });
  b.crenellations(3.22, 14.8, -0.65, 6.4, 0.38, 6, Math.PI / 2, { merlonH: 0.7 });
  b.crenellations(-3.22, 14.8, -0.65, 6.4, 0.38, 6, -Math.PI / 2, { merlonH: 0.7 });

  // Steep cathedral-proportioned slate-blue donjon gable roof (peaks ~19.1m)
  b.gableWall('limestone', 6.1, 3.7, 5.7, 0, 14.8, -0.65, { tint: 0xfaf6ec, useWorldGroundAo: false });
  b.pitchedRoof(6.15, 3.75, 5.8, 0, 14.8, -0.65, {
    overhangX: 0.38,
    overhangZ: 0.38,
    ridgeFinials: true,
  });

  // 4 slender corbelled corner spirelets crowning the central donjon
  for (const sx of [-3.22, 3.22]) {
    for (const sz of [-3.72, 2.42]) {
      b.cyl('limestone', 0.62, 0.44, 2.2, 8, sx, 13.4, sz, { tint: 0xfbf7ee, useWorldGroundAo: false });
      b.conicalRoof('roof', 0.74, 2.25, 8, sx, 15.58, sz);
    }
  }

  // Grand stone chimneys rising behind the hall wings
  b.chimney(-4.6, 10.6, -2.5, 0.96, 0.96, 3.6);
  b.chimney(4.6, 10.6, -2.5, 0.96, 0.96, 3.6);

  // 8. Warm amber-lit arched windows flush across curtain walls & soaring donjon
  for (const sx of [-4.45, 4.45]) {
    b.warmWindow(sx, 6.35, 5.4, 0.84, 1.56, 0, { frameBucket: 'limestone', arched: true });
    b.warmWindow(sx, 3.45, 5.4, 0.66, 1.24, 0, { frameBucket: 'limestone', arched: true });
  }
  for (const sx of [-4.2, -1.8, 1.8, 4.2]) {
    b.warmWindow(sx, 6.35, -5.4, 0.82, 1.52, Math.PI, { frameBucket: 'limestone', arched: true });
  }
  for (const sz of [-2.4, 0, 2.4]) {
    b.warmWindow(7.4, 6.35, sz, 0.8, 1.48, Math.PI / 2, { frameBucket: 'limestone', arched: true });
    b.warmWindow(-7.4, 6.35, sz, 0.8, 1.48, -Math.PI / 2, { frameBucket: 'limestone', arched: true });
  }
  // Donjon high royal hall windows (readable across the lake)
  for (const sx of [-1.45, 0, 1.45]) {
    b.warmWindow(sx, 12.9, 2.45, 0.82, 1.85, 0, { frameBucket: 'limestone', arched: true });
    b.warmWindow(sx, 12.9, -3.75, 0.82, 1.85, Math.PI, { frameBucket: 'limestone', arched: true });
  }
  for (const sz of [-1.95, 0.65]) {
    b.warmWindow(3.2, 12.9, sz, 0.82, 1.8, Math.PI / 2, { frameBucket: 'limestone', arched: true });
    b.warmWindow(-3.2, 12.9, sz, 0.82, 1.8, -Math.PI / 2, { frameBucket: 'limestone', arched: true });
  }

  // 9. Flowing russet-crimson royal banners across gatehouse, curtain & donjon
  b.banner(-3.45, 7.85, 5.4, 0.92, 2.45, 0);
  b.banner(3.45, 7.85, 5.4, 0.92, 2.45, 0);
  b.banner(-1.75, 9.65, 6.155, 0.72, 2.05, 0);
  b.banner(1.75, 9.65, 6.155, 0.72, 2.05, 0);
  b.banner(0, 14.35, 2.45, 1.15, 2.85, 0);
  b.banner(0, 14.35, -3.75, 1.15, 2.85, Math.PI);

  return b.build('keep', { w: 16.2, d: 12.4, h: 19.1 });
}

// ============================================================================
// Prototype Cache & Public API
// ============================================================================
const BUILDERS = {
  cottage: buildCottage,
  smithy: buildSmithy,
  watchtower: buildWatchtower,
  wall: buildWall,
  beacon: buildBeacon,
  keep: buildKeep,
};

const _prototypeCache = new Map();

/**
 * Create a grounded fantasy medieval harbor building centered at origin (0,0,0),
 * Y-up, front facing +Z, scaled in meters.
 *
 * Supported kinds: 'cottage' | 'smithy' | 'watchtower' | 'wall' | 'beacon' | 'keep'
 *
 * Shared BufferGeometries and MeshStandardMaterials are cached per kind and
 * reused across clones, with <= 10 draw calls per building.
 *
 * @param {string} kind
 * @returns {THREE.Group}
 */
export function building(kind = 'cottage') {
  const key = typeof kind === 'string' ? kind.toLowerCase().trim() : 'cottage';
  const normalized = BUILDERS[key] ? key : 'cottage';

  let proto = _prototypeCache.get(normalized);
  if (!proto) {
    proto = BUILDERS[normalized]();
    _prototypeCache.set(normalized, proto);
  }

  // Clone shares all BufferGeometries & Materials without re-allocating GPU buffers
  const instance = proto.clone(true);
  instance.userData = {
    ...proto.userData,
    footprint: { ...proto.userData.footprint },
  };
  return instance;
}
