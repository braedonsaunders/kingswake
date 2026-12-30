// Bespoke 1-metre-standard WebGPU PBR architecture, cloth tents, rideable
// 8-animal carousel, playable Ring Toss & High-Striker games, 3 silly midway
// vignettes, warm evening lantern pools, and 64-person throng crowd for
// Noelville Travelling Fair (Highway 535). Pure Three.js PBR (zero GLSL).
import * as T from 'three'
import { registerProp } from './registry.js'
import {
  addPart, mergeParts, beamGeo, onKitClose,
  sharedTimberMaterial, sharedPaintedWoodMaterial, sharedMetalMaterial,
  sharedSignboardMaterial, addCastBellParts
} from '../wonders/stopArt.js'
import { seeded } from '../../shared/rules.js'
import { from } from '../../shared/plan.js'
import { hourOf } from '../../shared/settle/kit.js'
import { spin } from '../../shared/wonders.js'
import { fairWatch, fairLife } from '../../shared/fairLife.js'
import { ringTossWave, strikerWave } from '../../shared/fairGames.js'
import { outfit } from '../wardrobe.js'
import { clips } from '../throng.js'

const { PI, sin, cos, abs, min, max, hypot, atan2 } = Math

function makeRng(seed) {
  let s = (seed | 0) || 1
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296 }
}

function addBox(parts, w, h, d, cx, yBot, cz, col, rotY = 0, rotX = 0, rotZ = 0) {
  const g = new T.BoxGeometry(w, h, d)
  if (rotX) g.rotateX(rotX)
  if (rotZ) g.rotateZ(rotZ)
  if (rotY) g.rotateY(rotY)
  g.translate(cx, yBot + h * 0.5, cz)
  addPart(parts, g, col)
}

function addCyl(parts, rTop, rBot, h, segs, cx, yBot, cz, col, rx = 0, ry = 0, rz = 0) {
  const g = new T.CylinderGeometry(rTop, rBot, h, segs)
  if (rx) g.rotateX(rx)
  if (rz) g.rotateZ(rz)
  if (ry) g.rotateY(ry)
  g.translate(cx, yBot + h * 0.5, cz)
  addPart(parts, g, col)
}

function addSphere(parts, r, sx, sy, sz, cx, cy, cz, col, segs = 10) {
  const g = new T.SphereGeometry(r, segs, Math.max(6, segs - 2))
  if (sx !== 1 || sy !== 1 || sz !== 1) g.scale(sx, sy, sz)
  g.translate(cx, cy, cz)
  addPart(parts, g, col)
}

// ---------------------------------------------------------------------------
// PROCEDURAL CANVAS TEXTURES (Trodden earth, patchy fine straw, warm pools)
// ---------------------------------------------------------------------------
let _midwayGroundMat = null
function sharedMidwayGroundMaterial() {
  if (_midwayGroundMat) return _midwayGroundMat
  const c = document.createElement('canvas')
  c.width = c.height = 512
  const ctx = c.getContext('2d')
  const rng = makeRng(7711)

  // Warm compacted Ontario fairground clay & trodden dirt base
  ctx.fillStyle = '#735a42'
  ctx.fillRect(0, 0, 512, 512)

  // Organic damp & dusty trodden earth patches (smooth, varied, zero confetti!)
  for (let i = 0; i < 420; i++) {
    const x = rng() * 512, y = rng() * 512
    const rx = 14 + rng() * 44, ry = 10 + rng() * 34
    const pick = rng()
    ctx.fillStyle = pick < 0.38
      ? 'rgba(84,64,46,0.22)'
      : pick < 0.72
        ? 'rgba(132,106,77,0.18)'
        : 'rgba(102,80,58,0.20)'
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, rng() * PI, 0, PI * 2)
    ctx.fill()
  }

  // Subtle gritty gravel & tiny trodden dust grain
  for (let i = 0; i < 2400; i++) {
    const x = rng() * 512, y = rng() * 512
    const r = 0.7 + rng() * 1.5
    ctx.fillStyle = rng() < 0.5 ? 'rgba(54,40,28,0.28)' : 'rgba(154,132,102,0.24)'
    ctx.fillRect(x, y, r, r)
  }

  // Very sparse, tiny crushed chaff flecks (2-5 px, NOT confetti!)
  ctx.lineWidth = 0.9
  for (let i = 0; i < 180; i++) {
    const x = rng() * 512, y = rng() * 512
    const len = 2.5 + rng() * 4.5
    const a = rng() * PI
    ctx.strokeStyle = rng() < 0.5 ? 'rgba(196,164,96,0.34)' : 'rgba(174,142,82,0.28)'
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + cos(a) * len, y + sin(a) * len)
    ctx.stroke()
  }

  const tex = new T.CanvasTexture(c)
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  tex.repeat.set(8, 9)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  _midwayGroundMat = new T.MeshStandardMaterial({
    map: tex,
    roughness: 0.96,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  })
  return _midwayGroundMat
}

// Fine dense golden straw bedding texture (used ONLY in organic patches at the
// pig pen, bales, and stall edges, leaving main walking lines worn bare!)
let _strawPatchMat = null
function sharedStrawPatchMaterial() {
  if (_strawPatchMat) return _strawPatchMat
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')
  const rng = makeRng(3319)

  // Soft organic multi-lobe base wash so straw blends naturally into bare earth
  for (let b = 0; b < 14; b++) {
    const bx = 128 + (rng() - 0.5) * 90, by = 128 + (rng() - 0.5) * 90
    const br = 36 + rng() * 44
    const g = ctx.createRadialGradient(bx, by, 4, bx, by, br)
    g.addColorStop(0, 'rgba(176,140,66,0.34)')
    g.addColorStop(0.65, 'rgba(158,124,58,0.16)')
    g.addColorStop(1, 'rgba(140,108,52,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 256, 256)
  }

  // Hundreds of fine short golden hay/straw blades concentrated in the patch
  for (let i = 0; i < 1600; i++) {
    const rad = Math.pow(rng(), 0.72) * 116
    const ang = rng() * PI * 2
    const x = 128 + cos(ang) * rad
    const y = 128 + sin(ang) * rad
    const alpha = max(0, min(1, 1.15 - rad / 118)) * (0.45 + rng() * 0.45)
    const len = 4 + rng() * 9
    const a = rng() * PI
    ctx.strokeStyle = rng() < 0.45
      ? `rgba(226,192,108,${alpha.toFixed(2)})`
      : rng() < 0.8
        ? `rgba(198,160,78,${alpha.toFixed(2)})`
        : `rgba(148,112,50,${alpha.toFixed(2)})`
    ctx.lineWidth = 0.8 + rng() * 0.9
    ctx.beginPath()
    ctx.moveTo(x - cos(a) * len * 0.5, y - sin(a) * len * 0.5)
    ctx.lineTo(x + cos(a) * len * 0.5, y + sin(a) * len * 0.5)
    ctx.stroke()
  }

  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  _strawPatchMat = new T.MeshStandardMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    roughness: 0.95,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  })
  return _strawPatchMat
}

// Soft worn-bare packed-dirt trail decal (shows heavy boot traffic along the midway!)
let _wornPathMat = null
function sharedWornPathMaterial() {
  if (_wornPathMat) return _wornPathMat
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(64, 64, 6, 64, 64, 62)
  g.addColorStop(0, 'rgba(82,62,43,0.48)')
  g.addColorStop(0.6, 'rgba(92,70,49,0.24)')
  g.addColorStop(1, 'rgba(92,70,49,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  _wornPathMat = new T.MeshStandardMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    roughness: 0.94,
    metalness: 0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2
  })
  return _wornPathMat
}

// Warm golden radial lantern light-pool texture for evening ground pools!
let _lightPoolTex = null
function sharedLightPoolTexture() {
  if (_lightPoolTex) return _lightPoolTex
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 126)
  g.addColorStop(0, 'rgba(255,210,120,0.92)')
  g.addColorStop(0.32, 'rgba(255,176,78,0.58)')
  g.addColorStop(0.68, 'rgba(235,134,42,0.18)')
  g.addColorStop(1, 'rgba(210,104,24,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  _lightPoolTex = new T.CanvasTexture(c)
  _lightPoolTex.colorSpace = T.SRGBColorSpace
  return _lightPoolTex
}

// Subtle woven canvas texture so cloth tents read unmistakably as fabric, not wood boards!
let _clothTex = null
function sharedClothTexture() {
  if (_clothTex) return _clothTex
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#f4f0e6'
  ctx.fillRect(0, 0, 128, 128)
  for (let y = 0; y < 128; y += 2) {
    ctx.fillStyle = y % 4 === 0 ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.03)'
    ctx.fillRect(0, y, 128, 1)
  }
  for (let x = 0; x < 128; x += 2) {
    ctx.fillStyle = x % 4 === 0 ? 'rgba(0,0,0,0.04)' : 'rgba(255,255,255,0.025)'
    ctx.fillRect(x, 0, 1, 128)
  }
  _clothTex = new T.CanvasTexture(c)
  _clothTex.wrapS = _clothTex.wrapT = T.RepeatWrapping
  _clothTex.repeat.set(3, 3)
  _clothTex.colorSpace = T.SRGBColorSpace
  return _clothTex
}

// ---------------------------------------------------------------------------
// REAL DRAPED CLOTH TENT BUILDER (Sagging catenary roof, scalloped valance,
// pleated tied-back cloth curtains, guy ropes & oak pegs, backlit evening glow!)
// ---------------------------------------------------------------------------
function addClothTent(
  wParts, clothParts, mParts, lanternPos, poolPos,
  { cx, cz, w, d, wallH = 2.35, ridgeH = 3.55, yaw = 0, stripeA = 0xa82a22, stripeB = 0xf0e4cc, openFront = true, openSides = false, signText = null, signSub = null, host, disposables }
) {
  const cs = cos(yaw), sn = sin(yaw)
  const pt = (lx, ly, lz) => [cx + lx * cs + lz * sn, ly, cz - lx * sn + lz * cs]
  const addCQuad = (p0, p1, p2, p3, col) => {
    const verts = new Float32Array([
      p0[0], p0[1], p0[2], p1[0], p1[1], p1[2], p2[0], p2[1], p2[2],
      p0[0], p0[1], p0[2], p2[0], p2[1], p2[2], p3[0], p3[1], p3[2]
    ])
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.BufferAttribute(verts, 3))
    g.computeVertexNormals()
    addPart(clothParts, g, col)
  }

  const hw = w * 0.5, hd = d * 0.5

  // 1. Slim rounded ash tent poles, ridge beam, and projecting wooden mast finials
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(wParts, beamGeo(pt(sx * (hw - 0.08), 0, sz * (hd - 0.08)), pt(sx * (hw - 0.08), wallH + 0.06, sz * (hd - 0.08)), 0.048, 0.044, 6), 0x866748)
      // Tensioned guy rope & angled oak ground peg staked cleanly 1.25 m out!
      const gx = sx * (hw + 1.15), gz = sz * (hd + 0.92)
      addPart(wParts, beamGeo(pt(sx * (hw + 0.08), wallH - 0.02, sz * (hd + 0.02)), pt(gx, 0.14, gz), 0.012, 0.012, 5), 0xc9b48a)
      addPart(wParts, beamGeo(pt(gx - sx * 0.08, 0.0, gz - sz * 0.06), pt(gx + sx * 0.09, 0.34, gz + sz * 0.07), 0.028, 0.022, 5), 0x6f5136)
    }
    addPart(wParts, beamGeo(pt(sx * (hw - 0.06), wallH, -hd), pt(sx * (hw - 0.06), wallH, hd), 0.036, 0.036, 5), 0x8a6c4c)
  }
  // Centre ridge masts rising proud with brass tips & cloth pennants
  for (const sz of [-1, 1]) {
    addPart(wParts, beamGeo(pt(0, wallH - 0.05, sz * (hd - 0.08)), pt(0, ridgeH + 0.52, sz * (hd - 0.08)), 0.05, 0.034, 6), 0x8c6d4d)
    const tip = new T.SphereGeometry(0.065, 7, 6)
    const tp = pt(0, ridgeH + 0.55, sz * (hd - 0.08))
    tip.translate(tp[0], tp[1], tp[2])
    addPart(mParts, tip, 0xd8ac48)
  }
  addPart(wParts, beamGeo(pt(0, ridgeH, -hd - 0.06), pt(0, ridgeH, hd + 0.06), 0.044, 0.044, 6), 0x907050)

  // 2. SAGGING CATENARY STRIPED CANVAS ROOF (8 strips along Z x 5 sag steps down each slope!)
  const nStripes = Math.max(6, Math.round(d / 0.68))
  const nU = 5
  const eaveOver = 0.24
  for (let i = 0; i < nStripes; i++) {
    const z0 = -hd - 0.12 + (i / nStripes) * (d + 0.24)
    const z1 = -hd - 0.12 + ((i + 1) / nStripes) * (d + 0.24)
    const col = i % 2 === 0 ? stripeA : stripeB
    // Slight ridge-to-ridge longitudinal drape sag between end masts
    const zSag = z => -0.09 * Math.max(0, 1 - Math.pow(z / (hd + 0.12), 2))
    for (const side of [-1, 1]) {
      for (let u = 0; u < nU; u++) {
        const t0 = u / nU, t1 = (u + 1) / nU
        const x0 = side * (hw + eaveOver) * t0
        const x1 = side * (hw + eaveOver) * t1
        // Authentic gravity catenary curve + soft fabric ripple fold along stripe edges!
        const yAt = (t, z) => {
          const base = ridgeH + (wallH - 0.08 - ridgeH) * t
          const catenary = -0.22 * sin(PI * t)
          const ripple = 0.024 * sin((z + hd) * 3.8) * sin(PI * t)
          return base + catenary + zSag(z) * (1 - 0.55 * t) + ripple
        }
        const a = pt(x0, yAt(t0, z0), z0)
        const b = pt(x1, yAt(t1, z0), z0)
        const c = pt(x1, yAt(t1, z1), z1)
        const dPt = pt(x0, yAt(t0, z1), z1)
        if (side > 0) addCQuad(a, b, c, dPt, col)
        else addCQuad(a, dPt, c, b, col)
      }
    }
    // 3. SCALLOPED HANGING VALANCE TABS along both side eaves (curved cloth tongues!)
    const zMid = (z0 + z1) * 0.5
    for (const side of [-1, 1]) {
      const ex = side * (hw + eaveOver)
      const valTop = wallH - 0.06
      const valEdge = wallH - 0.34
      const valDip = wallH - 0.48
      const flapOut = side * 0.05
      // Two angled cloth triangles forming a soft hanging scallop tongue
      const pL = pt(ex, valTop, z0), pR = pt(ex, valTop, z1)
      const pBL = pt(ex + flapOut, valEdge, z0 + (z1 - z0) * 0.16)
      const pBM = pt(ex + flapOut * 1.25, valDip, zMid)
      const pBR = pt(ex + flapOut, valEdge, z1 - (z1 - z0) * 0.16)
      addCQuad(pL, pBL, pBM, pR, col)
      addCQuad(pR, pBM, pBR, pL, col)
    }
  }

  // Front & back gable valance scallops (cloth triangles draping beneath the ridge!)
  const nGable = 6
  for (const sz of [-1, 1]) {
    const gz = sz * (hd + 0.12)
    for (let k = 0; k < nGable; k++) {
      const f0 = -1 + (k / nGable) * 2
      const f1 = -1 + ((k + 1) / nGable) * 2
      const x0 = f0 * (hw + eaveOver), x1 = f1 * (hw + eaveOver)
      const y0 = ridgeH - (ridgeH - wallH + 0.08) * abs(f0) - 0.18 * sin(PI * abs(f0))
      const y1 = ridgeH - (ridgeH - wallH + 0.08) * abs(f1) - 0.18 * sin(PI * abs(f1))
      const col = k % 2 === 0 ? stripeA : stripeB
      addCQuad(
        pt(x0, y0, gz), pt(x1, y1, gz),
        pt(x1, y1 - 0.32, gz + sz * 0.04), pt(x0, y0 - 0.32, gz + sz * 0.04),
        col
      )
    }
  }

  // 4. PLEATED DRAPED BACK & SIDE CLOTH CURTAINS (wavy fabric folds, tied back at openings!)
  const buildPleatedCurtain = (xStart, zStart, xEnd, zEnd, hTop, hBot, nFolds, colA, colB, tieBack = false) => {
    const dx = xEnd - xStart, dz = zEnd - zStart
    const len = hypot(dx, dz) || 1
    const nx = -dz / len, nz = dx / len
    const nV = 4
    for (let f = 0; f < nFolds; f++) {
      const u0 = f / nFolds, u1 = (f + 1) / nFolds
      const col = f % 2 === 0 ? colA : colB
      for (let v = 0; v < nV; v++) {
        const t0 = v / nV, t1 = (v + 1) / nV
        const y0 = hTop + (hBot - hTop) * t0
        const y1 = hTop + (hBot - hTop) * t1
        // Tie-back cinches the curtain gracefully toward xStart/zStart near mid-height!
        const cinch = t => tieBack ? (0.45 + 0.55 * Math.pow(t - 0.52, 2) * 3.2) : 1.0
        const c0 = min(1, cinch(t0)), c1 = min(1, cinch(t1))
        const pleat = (u, t) => 0.065 * sin(u * nFolds * PI) * (0.4 + 0.6 * t)
        const px = (u, c, t) => xStart + dx * u * c + nx * pleat(u, t)
        const pz = (u, c, t) => zStart + dz * u * c + nz * pleat(u, t)
        addCQuad(
          pt(px(u0, c0, t0), y0, pz(u0, c0, t0)),
          pt(px(u1, c0, t0), y0, pz(u1, c0, t0)),
          pt(px(u1, c1, t1), y1, pz(u1, c1, t1)),
          pt(px(u0, c1, t1), y1, pz(u0, c1, t1)),
          col
        )
      }
    }
  }

  // Back wall (-X): full pleated striped cloth curtain draping softly to ground
  buildPleatedCurtain(-hw + 0.08, -hd + 0.08, -hw + 0.08, hd - 0.08, wallH - 0.06, 0.06, 8, stripeA, stripeB, false)
  // Front wall (+X): tied-back welcoming cloth drapes gathered at both front corner poles!
  if (openFront) {
    buildPleatedCurtain(hw - 0.08, -hd + 0.08, hw - 0.08, -hd * 0.25, wallH - 0.06, 0.08, 3, stripeA, stripeB, true)
    buildPleatedCurtain(hw - 0.08, hd - 0.08, hw - 0.08, hd * 0.25, wallH - 0.06, 0.08, 3, stripeB, stripeA, true)
  }
  // End walls (-Z and +Z): half-draped cloth curtains (or tied open for breezy pie/judging pavilions!)
  if (openSides) {
    for (const sz of [-1, 1]) {
      buildPleatedCurtain(-hw + 0.08, sz * (hd - 0.08), -hw * 0.15, sz * (hd - 0.08), wallH - 0.06, 0.08, 3, stripeA, stripeB, true)
      buildPleatedCurtain(hw - 0.08, sz * (hd - 0.08), hw * 0.25, sz * (hd - 0.08), wallH - 0.06, 0.08, 3, stripeB, stripeA, true)
    }
  } else {
    for (const sz of [-1, 1]) {
      buildPleatedCurtain(-hw + 0.08, sz * (hd - 0.08), hw * 0.22, sz * (hd - 0.08), wallH - 0.06, 0.08, 5, stripeA, stripeB, false)
      buildPleatedCurtain(hw - 0.08, sz * (hd - 0.08), hw * 0.35, sz * (hd - 0.08), wallH - 0.06, 0.08, 2, stripeB, stripeA, true)
    }
  }

  // Interior warm lantern hanging under ridge + front eave lantern + evening light pool
  const lpIn = pt(0.15, wallH + 0.28, 0)
  lanternPos.push(lpIn)
  const lpFront = pt(hw + 0.18, wallH - 0.22, 0)
  lanternPos.push(lpFront)
  const pp = pt(hw * 0.45, 0.03, 0)
  poolPos.push([pp[0], pp[2], max(w, d) * 0.72])

  // Optional painted wooden hanging booth fascia signboard
  if (signText && host && disposables) {
    const sw = min(d * 0.68, 3.0)
    const sg = new T.BoxGeometry(0.06, 0.56, sw)
    const sm = new T.Mesh(sg, sharedSignboardMaterial('nf-' + signText, signText, signSub || '', cx * 19 + cz * 7))
    const sp = pt(hw + 0.18, wallH + 0.16, 0)
    sm.position.set(sp[0], sp[1], sp[2])
    sm.rotation.y = yaw
    sm.castShadow = true
    host.add(sm)
    disposables.push(sg)
  }
}

// ---------------------------------------------------------------------------
// SCULPTED CAROUSEL MOUNT BUILDERS (Horse, Carved Pig, Carved Nipissing Stag)
// ---------------------------------------------------------------------------
function buildCarouselAnimal(type, coatCol, saddleCol, phase) {
  const grp = new T.Group()
  const p = [], m = []

  // Twisted brass vertical carousel pole running cleanly from deck to canopy
  addCyl(m, 0.032, 0.032, 3.65, 8, 0, 0, 0, 0xdfb24c)
  addCyl(m, 0.056, 0.056, 0.10, 8, 0, 0.02, 0, 0xc99636)
  addCyl(m, 0.056, 0.056, 0.10, 8, 0, 3.45, 0, 0xc99636)

  if (type === 'pig') {
    // Whimsical carved spotted fairground pig mount!
    addSphere(p, 0.34, 1.0, 0.92, 1.65, 0, 1.18, 0, 0xf2b5a8, 10)
    addSphere(p, 0.22, 0.95, 0.95, 1.05, 0, 1.24, 0.54, 0xf5bfb3, 9)
    addCyl(p, 0.11, 0.12, 0.12, 10, 0, 1.14, 0.72, 0xe29285, PI / 2)
    addBox(p, 0.10, 0.12, 0.06, -0.14, 1.38, 0.52, 0xe8a497, 0.2, 0, 0.4)
    addBox(p, 0.10, 0.12, 0.06, 0.14, 1.38, 0.52, 0xe8a497, -0.2, 0, -0.4)
    // Painted blue-ribbon saddle & golden girth
    addBox(p, 0.52, 0.14, 0.46, 0, 1.40, 0.0, 0x244e82)
    addBox(m, 0.56, 0.06, 0.12, 0, 1.44, 0.0, 0xdcb04a)
    for (const [lx, lz, tilt] of [[-0.18, 0.34, -0.25], [0.18, 0.34, 0.2], [-0.18, -0.34, 0.25], [0.18, -0.34, -0.18]]) {
      addPart(p, beamGeo([lx, 1.02, lz], [lx, 0.62, lz + tilt], 0.055, 0.04, 6), 0xe9a99d)
    }
  } else if (type === 'stag') {
    // Graceful carved cream-and-gold Nipissing stag with gilded antlers!
    addCyl(p, 0.22, 0.25, 1.02, 10, 0, 1.24, 0, coatCol, PI / 2)
    addPart(p, beamGeo([0, 1.36, 0.36], [0, 1.88, 0.64], 0.12, 0.08, 8), coatCol)
    addBox(p, 0.16, 0.18, 0.34, 0, 1.78, 0.78, coatCol, 0, 0.22)
    // Gilded branching stag antlers!
    for (const sx of [-1, 1]) {
      addPart(m, beamGeo([sx * 0.06, 1.96, 0.64], [sx * 0.26, 2.28, 0.52], 0.024, 0.014, 5), 0xe2b74c)
      addPart(m, beamGeo([sx * 0.16, 2.12, 0.58], [sx * 0.32, 2.24, 0.68], 0.018, 0.01, 5), 0xe2b74c)
      addPart(m, beamGeo([sx * 0.18, 2.16, 0.56], [sx * 0.14, 2.34, 0.44], 0.016, 0.01, 5), 0xe2b74c)
    }
    addBox(p, 0.42, 0.12, 0.46, 0, 1.44, -0.02, saddleCol)
    addBox(m, 0.45, 0.05, 0.10, 0, 1.48, -0.02, 0xdcb04a)
    for (const [lx, lz, zEnd] of [[-0.14, 0.36, 0.66], [0.14, 0.36, 0.50], [-0.14, -0.36, -0.62], [0.14, -0.36, -0.46]]) {
      addPart(p, beamGeo([lx, 1.16, lz], [lx, 0.60, zEnd], 0.044, 0.030, 6), coatCol)
    }
  } else {
    // Sculpted trotting painted carousel horse with arched neck, mane, saddle & brass stirrups!
    addCyl(p, 0.26, 0.28, 1.08, 10, 0, 1.24, 0, coatCol, PI / 2)
    addSphere(p, 0.25, 0.92, 0.95, 1.0, 0, 1.26, 0.44, coatCol, 8)
    addSphere(p, 0.26, 0.95, 0.96, 1.0, 0, 1.26, -0.44, coatCol, 8)
    addPart(p, beamGeo([0, 1.38, 0.40], [0, 1.88, 0.68], 0.15, 0.10, 8), coatCol)
    addBox(p, 0.18, 0.20, 0.38, 0, 1.78, 0.80, coatCol, 0, 0.26)
    // Flowing carved mane & sweeping tail
    addPart(p, beamGeo([0, 1.48, 0.30], [0, 1.94, 0.56], 0.048, 0.038, 6), 0x3b2618)
    addPart(p, beamGeo([0, 1.32, -0.54], [0, 0.82, -0.84], 0.068, 0.035, 6), 0x3b2618)
    // Pointed ears
    addBox(p, 0.04, 0.12, 0.05, -0.06, 1.95, 0.68, coatCol)
    addBox(p, 0.04, 0.12, 0.05, 0.06, 1.95, 0.68, coatCol)
    // Painted saddle blanket, gold trim, and brass stirrups
    addBox(p, 0.48, 0.15, 0.52, 0, 1.46, -0.02, saddleCol)
    addBox(m, 0.51, 0.05, 0.12, 0, 1.50, -0.02, 0xdcb04a)
    for (const sx of [-1, 1]) {
      addPart(m, beamGeo([sx * 0.25, 1.40, 0.04], [sx * 0.28, 1.02, 0.06], 0.012, 0.012, 4), 0x4b321c)
      addBox(m, 0.06, 0.08, 0.06, sx * 0.28, 0.96, 0.06, 0xd8ac48)
    }
    // Raised prancing wooden legs
    for (const [lx, lz, zEnd, yEnd] of [
      [-0.16, 0.38, 0.68, 0.66], [0.16, 0.38, 0.52, 0.58],
      [-0.16, -0.38, -0.66, 0.58], [0.16, -0.38, -0.48, 0.64]
    ]) {
      addPart(p, beamGeo([lx, 1.16, lz], [lx, yEnd, zEnd], 0.056, 0.036, 6), coatCol)
    }
  }

  const pGeo = mergeParts(p), mGeo = mergeParts(m)
  const pMesh = new T.Mesh(pGeo, sharedPaintedWoodMaterial())
  const mMesh = new T.Mesh(mGeo, sharedMetalMaterial())
  pMesh.castShadow = mMesh.castShadow = true
  grp.add(pMesh, mMesh)
  return { group: grp, phase, geos: [pGeo, mGeo] }
}

// ---------------------------------------------------------------------------
// MAIN FAIRGROUND BUILDER
// ---------------------------------------------------------------------------
export function buildNoelvilleFair(kit) {
  const { root, site: s, ground } = kit
  const baseY = ground(0, 0)
  const host = new T.Group()
  host.name = 'Noelville Travelling Fair Architecture'
  host.position.set(0, baseY, 0)
  root.add(host)

  const disposables = []
  const wParts = [], pParts = [], mParts = [], clothParts = []
  const lanternPos = []
  const poolPos = []
  const rng = makeRng(53519)

  // Dedicated backlit woven-cloth material for all striped tents & carousel canopy!
  const canvasMat = new T.MeshStandardMaterial({
    map: sharedClothTexture(),
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.0,
    side: T.DoubleSide,
    emissive: new T.Color(0xff9c3c),
    emissiveIntensity: 0.0
  })
  disposables.push(canvasMat)

  // -------------------------------------------------------------------------
  // 1. TRODDEN EARTH APRON + WORN WALKING PATHS + PATCHY GOLDEN STRAW BEDDING
  // -------------------------------------------------------------------------
  const apronGeo = new T.PlaneGeometry(54, 62, 24, 28)
  apronGeo.rotateX(-PI / 2)
  const posAttr = apronGeo.attributes.position
  for (let i = 0; i < posAttr.count; i++) {
    const lx = posAttr.getX(i), lz = posAttr.getZ(i)
    posAttr.setY(i, ground(lx, lz) - baseY + 0.03)
  }
  apronGeo.computeVertexNormals()
  const apronMesh = new T.Mesh(apronGeo, sharedMidwayGroundMaterial())
  apronMesh.receiveShadow = true
  host.add(apronMesh)
  disposables.push(apronGeo)

  // Organic worn-bare walking paths down the centre spine, round the carousel & dance floor
  const wornSpots = [
    [0, 26, 4.6, 8.0], [0, 18, 5.0, 9.5], [0, 10, 5.4, 9.0], [0, 4.5, 6.2, 5.0],
    [-5.8, -1.5, 4.0, 11.0], [5.8, -1.5, 4.0, 11.0],
    [0, -11.5, 11.5, 7.0], [-4.5, 10.2, 5.0, 3.2], [4.5, 10.6, 5.0, 3.2]
  ]
  const wornGeo = new T.PlaneGeometry(1, 1)
  wornGeo.rotateX(-PI / 2)
  disposables.push(wornGeo)
  for (const [wx, wz, sx, sz] of wornSpots) {
    const wm = new T.Mesh(wornGeo, sharedWornPathMaterial())
    wm.position.set(wx, ground(wx, wz) - baseY + 0.042, wz)
    wm.scale.set(sx, 1, sz)
    wm.receiveShadow = true
    host.add(wm)
  }

  // PATCHY GOLDEN STRAW BEDDING: thick around Barnabe's pig pen, straw bales, and
  // stall skirts, leaving the trodden walking lanes cleanly bare!
  const strawPatches = [
    // Thick golden bedding filling Barnabe's prize-pig pen & spilling under rails
    [9.2, -1.5, 5.2, 5.4, 0.1],
    [8.2, -2.8, 3.4, 3.0, 0.7],
    [10.2, -0.3, 3.2, 3.2, -0.4],
    [7.0, -1.5, 2.2, 3.2, 0.2],
    // Under the straw-bale stacks & stall skirts (never on walking spine!)
    [-11.8, 12.2, 3.2, 2.6, 0.4],
    [11.2, 12.8, 3.0, 2.6, -0.5],
    [-11.8, -5.0, 3.6, 3.2, 0.3],
    [11.4, -5.2, 3.0, 2.6, -0.3],
    [7.6, 17.4, 2.6, 2.4, 0.8],
    [-7.6, 17.4, 2.6, 2.4, -0.6],
    [-4.8, 9.2, 2.0, 1.8, 0.5], // spilled hay tufts under the oversized turnip!
    [16.5, 21.5, 4.4, 3.6, 0.2], // hitching rail straw
    [22.0, -15.0, 5.0, 4.2, 0.4] // edge barn straw
  ]
  const patchGeo = new T.PlaneGeometry(1, 1)
  patchGeo.rotateX(-PI / 2)
  disposables.push(patchGeo)
  for (const [px, pz, sx, sz, rot] of strawPatches) {
    const pm = new T.Mesh(patchGeo, sharedStrawPatchMaterial())
    pm.position.set(px, ground(px, pz) - baseY + 0.048, pz)
    pm.rotation.y = rot
    pm.scale.set(sx, 1, sz)
    pm.receiveShadow = true
    host.add(pm)
  }

  // Sculpted twine-tied golden straw bales stacked neatly near the pig pen & tent edges
  const bales = [
    [11.3, 1.4, 0, 0.15], [11.5, 2.2, 0, -0.2], [11.4, 1.8, 0.52, 0.05],
    [11.1, -4.6, 0, 0.4], [10.4, -5.1, 0, -0.2], [10.8, -4.8, 0.52, 0.2],
    [-11.8, 13.6, 0, 0.28], [-11.2, 14.3, 0, -0.15],
    [-11.8, -5.8, 0, -0.35], [-11.6, -6.6, 0, 0.15],
    [10.8, 14.0, 0, 0.5], [11.5, 13.5, 0, -0.2],
    [-5.8, 22.8, 0, 0.1], [5.8, 22.8, 0, -0.1]
  ]
  for (const [bx, bz, by, ba] of bales) {
    addBox(pParts, 0.94, 0.52, 0.56, bx, by + (ground(bx, bz) - baseY), bz, 0xcfaa58, ba)
    for (const tx of [-0.26, 0.26]) {
      const tw = new T.BoxGeometry(0.032, 0.54, 0.58)
      tw.rotateY(ba)
      tw.translate(bx + cos(ba) * tx, by + 0.27 + (ground(bx, bz) - baseY), bz - sin(ba) * tx)
      addPart(mParts, tw, 0x5c462c)
    }
  }

  // -------------------------------------------------------------------------
  // 2. GRAND HIGHWAY 535 ENTRANCE ARCH (x: 0, z: +23.0) + ENTRY KIOSKS
  // -------------------------------------------------------------------------
  const gz = 23.0
  for (const sx of [-3.2, 3.2]) {
    addPart(wParts, beamGeo([sx, 0, gz], [sx, 4.85, gz], 0.15, 0.12, 8), 0x7b5c3e)
    addPart(wParts, beamGeo([sx, 0, gz - 0.62], [sx, 4.05, gz - 0.62], 0.11, 0.09, 6), 0x6f5236)
    addPart(wParts, beamGeo([sx, 2.75, gz], [sx * 0.62, 3.9, gz], 0.08, 0.08, 6), 0x87684a)
    addPart(wParts, beamGeo([sx, 4.8, gz], [sx, 6.6, gz], 0.06, 0.035, 6), 0x927454)
    addBox(clothParts, 0.95, 0.34, 0.03, sx + Math.sign(sx) * 0.48, 6.1, gz, sx < 0 ? 0xb42d24 : 0x26527d)
  }
  addPart(wParts, beamGeo([-3.7, 4.0, gz], [3.7, 4.0, gz], 0.13, 0.13, 8), 0x7f6041)
  addPart(wParts, beamGeo([-3.7, 4.9, gz], [3.7, 4.9, gz], 0.11, 0.11, 8), 0x7f6041)
  addPart(wParts, beamGeo([-3.7, 4.9, gz], [0, 6.0, gz], 0.11, 0.09, 6), 0x8d6e4e)
  addPart(wParts, beamGeo([3.7, 4.9, gz], [0, 6.0, gz], 0.11, 0.09, 6), 0x8d6e4e)
  addBox(pParts, 0.38, 0.38, 0.12, 0, 5.4, gz, 0xd9a738)
  const archBoardGeo = new T.BoxGeometry(5.1, 0.92, 0.08)
  const archBoard = new T.Mesh(
    archBoardGeo,
    sharedSignboardMaterial('noelville-grand-arch', 'NOELVILLE FAIR', 'CAROUSEL · GAMES · DANCE', 1093)
  )
  archBoard.position.set(0, 4.44, gz)
  archBoard.castShadow = archBoard.receiveShadow = true
  host.add(archBoard)
  disposables.push(archBoardGeo)
  lanternPos.push([-2.5, 3.68, gz], [0, 3.68, gz], [2.5, 3.68, gz])
  poolPos.push([0, gz - 0.5, 5.8])

  // Compact striped cloth entry kiosks flanking the arch (pulled tighter!)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, {
    cx: -5.4, cz: 20.6, w: 2.3, d: 2.6, wallH: 2.15, ridgeH: 3.0, yaw: -0.32,
    stripeA: 0xa62c22, stripeB: 0xf1e5cd, openFront: true, openSides: true,
    signText: 'TICKETS', signSub: 'MIDWAY', host, disposables
  })
  addBox(wParts, 0.62, 0.94, 1.8, -4.6, 0, 20.3, 0x846444, -0.32)

  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, {
    cx: 5.4, cz: 20.6, w: 2.3, d: 2.6, wallH: 2.15, ridgeH: 3.0, yaw: PI + 0.32,
    stripeA: 0x24527e, stripeB: 0xf1e5cd, openFront: true, openSides: true,
    signText: 'PROGRAMME', signSub: 'PRIZES', host, disposables
  })
  addBox(wParts, 0.62, 0.94, 1.8, 4.6, 0, 20.3, 0x846444, PI + 0.32)

  // -------------------------------------------------------------------------
  // 3. THREE SMALL MIDWAY STALLS (Pulling the open middle together!)
  // -------------------------------------------------------------------------
  // 3A. Cold Cider & Lemonade Barrel Stand (-5.6, +15.8)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, {
    cx: -5.6, cz: 15.8, w: 2.0, d: 2.5, wallH: 2.1, ridgeH: 2.85, yaw: 0.04,
    stripeA: 0x2c6443, stripeB: 0xf3e7cc, openFront: true, openSides: true,
    signText: 'COLD CIDER', signSub: 'LEMONADE · 1¢', host, disposables
  })
  addBox(wParts, 0.66, 0.92, 1.9, -4.9, 0, 15.8, 0x7c5d3e)
  for (const bz of [15.2, 16.3]) {
    addCyl(wParts, 0.32, 0.30, 0.86, 10, -5.6, 0, bz, 0x7e5836)
    addCyl(mParts, 0.33, 0.33, 0.04, 10, -5.6, 0.22, bz, 0x2c2e33)
    addCyl(mParts, 0.33, 0.33, 0.04, 10, -5.6, 0.66, bz, 0x2c2e33)
    addCyl(mParts, 0.025, 0.02, 0.16, 6, -5.26, 0.52, bz, 0xd8ac48, 0, 0, PI / 2)
  }
  for (let mg = 0; mg < 5; mg++) {
    addCyl(mParts, 0.055, 0.05, 0.13, 8, -4.82, 0.92, 15.2 + mg * 0.24, 0xc8ccd0)
  }
  // Yellow lemon crate right beside the stand
  addBox(wParts, 0.48, 0.34, 0.56, -4.85, 0, 14.5, 0x9b7a52)
  for (let lm = 0; lm < 6; lm++) {
    addSphere(pParts, 0.055, 1.25, 0.9, 0.9, -4.95 + (lm % 3) * 0.11, 0.36, 14.38 + Math.floor(lm / 3) * 0.18, 0xe8cc38, 6)
  }

  // 3B. Candied Apple & Taffy Two-Wheeled Handcart (+5.6, +15.6)
  const acx = 5.6, acz = 15.6
  addBox(pParts, 1.15, 0.52, 1.75, acx, 0.44, acz, 0xa82a22)
  addBox(wParts, 1.24, 0.07, 1.84, acx, 0.94, acz, 0xeadbc0)
  // Two wooden spoked cart wheels
  for (const wz of [acz - 0.55, acz + 0.55]) {
    const wh = new T.TorusGeometry(0.42, 0.045, 7, 16)
    wh.rotateY(PI / 2)
    wh.translate(acx - 0.62, 0.44, wz)
    addPart(wParts, wh, 0x6f5136)
    for (let sp = 0; sp < 4; sp++) {
      const a = sp * PI / 4
      addPart(wParts, beamGeo([acx - 0.62, 0.44 + sin(a) * 0.4, wz + cos(a) * 0.4], [acx - 0.62, 0.44 - sin(a) * 0.4, wz - cos(a) * 0.4], 0.016, 0.016, 4), 0x7d5d3f)
    }
  }
  // Striped scalloped cart canopy on 4 brass-tipped posts
  for (const [dx, dz] of [[-0.56, -0.82], [0.56, -0.82], [-0.56, 0.82], [0.56, 0.82]]) {
    addPart(wParts, beamGeo([acx + dx, 0.96, acz + dz], [acx + dx, 2.28, acz + dz], 0.032, 0.028, 5), 0x8f7152)
  }
  for (let sI = 0; sI < 6; sI++) {
    const z0 = acz - 0.96 + (sI / 6) * 1.92
    const z1 = acz - 0.96 + ((sI + 1) / 6) * 1.92
    const col = sI % 2 === 0 ? 0xb42b22 : 0xf4ead4
    addBox(clothParts, 0.86, 0.05, (z1 - z0), acx - 0.36, 2.38, (z0 + z1) * 0.5, col, 0, 0, 0.28)
    addBox(clothParts, 0.86, 0.05, (z1 - z0), acx + 0.36, 2.38, (z0 + z1) * 0.5, col, 0, 0, -0.28)
  }
  // Tray of glistening crimson candied apples on wooden sticks!
  addBox(wParts, 0.72, 0.06, 0.92, acx - 0.14, 1.0, acz, 0x8b6745)
  for (let ap = 0; ap < 9; ap++) {
    const ax = acx - 0.34 + (ap % 3) * 0.20
    const az = acz - 0.28 + Math.floor(ap / 3) * 0.28
    addSphere(pParts, 0.068, 1, 0.95, 1, ax, 1.11, az, ap % 3 === 0 ? 0xb91f1c : 0xd42b24, 7)
    addCyl(wParts, 0.01, 0.01, 0.18, 5, ax, 1.15, az, 0xe8d5b0)
  }
  lanternPos.push([acx - 0.65, 2.15, acz])
  poolPos.push([acx - 0.5, acz, 3.6])

  // 3C. Spinning Pinwheel & Ribbon Cart (+6.4, +5.8)
  const pcx = 6.4, pcz = 5.8
  addBox(pParts, 1.05, 0.88, 1.65, pcx, 0, pcz, 0x2a547d)
  addBox(wParts, 1.18, 0.08, 1.76, pcx, 0.88, pcz, 0xe4d4b8)
  for (const [dx, dz] of [[-0.5, -0.78], [0.5, -0.78], [-0.5, 0.78], [0.5, 0.78]]) {
    addPart(wParts, beamGeo([pcx + dx, 0.92, pcz + dz], [pcx + dx, 2.24, pcz + dz], 0.03, 0.026, 5), 0x8b6d4e)
  }
  for (let sI = 0; sI < 6; sI++) {
    const z0 = pcz - 0.92 + (sI / 6) * 1.84
    const z1 = pcz - 0.92 + ((sI + 1) / 6) * 1.84
    const col = sI % 2 === 0 ? 0xd99b2a : 0xf3e7cf
    addBox(clothParts, 0.82, 0.05, (z1 - z0), pcx - 0.34, 2.34, (z0 + z1) * 0.5, col, 0, 0, 0.26)
    addBox(clothParts, 0.82, 0.05, (z1 - z0), pcx + 0.34, 2.34, (z0 + z1) * 0.5, col, 0, 0, -0.26)
  }
  // 6 animated spinning colourful paper pinwheels on wooden dowels!
  const pinwheelRotors = []
  const pwCols = [0xc83026, 0x2a6094, 0xe0aa30, 0x2f7d4c, 0xc84e88, 0xe2722a]
  for (let k = 0; k < 6; k++) {
    const px = pcx - 0.34 + (k % 2) * 0.42
    const pz = pcz - 0.56 + Math.floor(k / 2) * 0.54
    const h = 0.58 + (k % 3) * 0.14
    addCyl(wParts, 0.012, 0.012, h, 5, px, 0.95, pz, 0xd8c39a)
    const pwG = new T.Group()
    pwG.position.set(px - 0.03, 0.95 + h, pz)
    const blades = []
    for (let b = 0; b < 4; b++) {
      const bg = new T.BoxGeometry(0.018, 0.16, 0.085)
      bg.translate(0, 0.085, 0)
      bg.rotateX(b * PI / 2)
      addPart(blades, bg, b % 2 === 0 ? pwCols[k] : 0xf4ead4)
    }
    const mg = mergeParts(blades)
    disposables.push(mg)
    pwG.add(new T.Mesh(mg, sharedPaintedWoodMaterial()))
    host.add(pwG)
    pinwheelRotors.push({ grp: pwG, spd: 2.2 + (k % 3) * 0.9 })
  }
  lanternPos.push([pcx - 0.58, 2.12, pcz])
  poolPos.push([pcx - 0.5, pcz, 3.6])

  // -------------------------------------------------------------------------
  // 4. 10.6 m RIDEABLE 8-ANIMAL CAROUSEL (x: 0, z: -2.5, exact spin(wTime)!)
  // -------------------------------------------------------------------------
  const cx = 0, cz = -2.5, cR = 5.0
  addCyl(wParts, cR + 0.12, cR + 0.24, 0.56, 16, cx, 0, cz, 0x674b32)
  addCyl(pParts, cR + 0.14, cR + 0.14, 0.12, 16, cx, 0.48, cz, 0x9c2a22)
  // Front boarding steps at +Z (z = +2.6..+3.1)
  addBox(wParts, 2.5, 0.18, 0.44, cx, 0.0, cz + cR + 0.55, 0x7e6043)
  addBox(wParts, 2.5, 0.36, 0.44, cx, 0.0, cz + cR + 0.16, 0x866749)
  // Hand-crank cast-iron flywheel & wooden gear-box beside the steps
  addBox(wParts, 0.70, 0.92, 0.54, cx + 2.1, 0, cz + cR + 0.34, 0x6a4e35)
  const fw = new T.TorusGeometry(0.45, 0.044, 8, 20)
  fw.translate(cx + 2.1, 1.02, cz + cR + 0.65)
  addPart(mParts, fw, 0x2f3136)
  for (let sp = 0; sp < 4; sp++) {
    const sa = sp * PI / 4
    addPart(mParts, beamGeo(
      [cx + 2.1 + cos(sa) * 0.43, 1.02 + sin(sa) * 0.43, cz + cR + 0.65],
      [cx + 2.1 - cos(sa) * 0.43, 1.02 - sin(sa) * 0.43, cz + cR + 0.65],
      0.02, 0.02, 5
    ), 0x383a3f)
  }
  // 8 outer eave posts + canopy lanterns
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4 + PI / 8
    const px = cx + sin(a) * (cR - 0.18), pz = cz + cos(a) * (cR - 0.18)
    addPart(wParts, beamGeo([px, 0.55, pz], [px, 4.18, pz], 0.08, 0.07, 6), 0xefe4cc)
    lanternPos.push([cx + sin(a) * (cR + 0.16), 3.72, cz + cos(a) * (cR + 0.16)])
  }
  poolPos.push([cx, cz, 7.6], [cx, cz + cR + 0.9, 4.2])
  // Central octagonal mahogany & gilded gear drum
  addCyl(wParts, 0.96, 1.08, 3.62, 8, cx, 0.56, cz, 0x6c3224)
  addCyl(mParts, 1.14, 1.14, 0.14, 16, cx, 3.55, cz, 0xd4a442)
  addCyl(mParts, 1.10, 1.10, 0.12, 16, cx, 1.15, cz, 0xd4a442)

  // 16-panel SAGGING CLOTH conical striped canopy + scalloped valance (goes into clothParts so it glows warm at evening!)
  const nSeg = 16, nRings = 4
  for (let i = 0; i < nSeg; i++) {
    const a0 = (i / nSeg) * PI * 2, a1 = ((i + 1) / nSeg) * PI * 2, am = (a0 + a1) * 0.5
    const rOut = cR + 0.44, rIn = 1.06, yOut = 4.10, yIn = 7.52
    const col = i % 2 === 0 ? 0xa82a22 : 0xf1e6ce
    for (let rk = 0; rk < nRings; rk++) {
      const u0 = rk / nRings, u1 = (rk + 1) / nRings
      const rr0 = rIn + (rOut - rIn) * u0, rr1 = rIn + (rOut - rIn) * u1
      const yy0 = yIn + (yOut - yIn) * u0 - 0.24 * sin(PI * u0)
      const yy1 = yIn + (yOut - yIn) * u1 - 0.24 * sin(PI * u1)
      const verts = new Float32Array([
        cx + sin(a0) * rr1, yy1, cz + cos(a0) * rr1,
        cx + sin(a1) * rr1, yy1, cz + cos(a1) * rr1,
        cx + sin(a1) * rr0, yy0, cz + cos(a1) * rr0,
        cx + sin(a0) * rr1, yy1, cz + cos(a0) * rr1,
        cx + sin(a1) * rr0, yy0, cz + cos(a1) * rr0,
        cx + sin(a0) * rr0, yy0, cz + cos(a0) * rr0
      ])
      const sg = new T.BufferGeometry()
      sg.setAttribute('position', new T.BufferAttribute(verts, 3))
      sg.computeVertexNormals()
      addPart(clothParts, sg, col)
    }
    // Curved scalloped cloth valance apron
    const vx = cx + sin(am) * (rOut - 0.02), vz = cz + cos(am) * (rOut - 0.02)
    const pL = [cx + sin(a0) * rOut, yOut, cz + cos(a0) * rOut]
    const pR = [cx + sin(a1) * rOut, yOut, cz + cos(a1) * rOut]
    const pM = [vx, yOut - 0.56, vz]
    const pBL = [cx + sin(a0 + (a1 - a0) * 0.2) * (rOut + 0.04), yOut - 0.42, cz + cos(a0 + (a1 - a0) * 0.2) * (rOut + 0.04)]
    const pBR = [cx + sin(a1 - (a1 - a0) * 0.2) * (rOut + 0.04), yOut - 0.42, cz + cos(a1 - (a1 - a0) * 0.2) * (rOut + 0.04)]
    const sv = new Float32Array([
      ...pL, ...pBL, ...pM,
      ...pL, ...pM, ...pR,
      ...pR, ...pM, ...pBR
    ])
    const svGeo = new T.BufferGeometry()
    svGeo.setAttribute('position', new T.BufferAttribute(sv, 3))
    svGeo.computeVertexNormals()
    addPart(clothParts, svGeo, i % 2 === 0 ? 0x9c261f : 0xe9dcb9)
    // Gilded cornice trim
    const mg = new T.BoxGeometry(2.06, 0.09, 0.09)
    mg.rotateY(am)
    mg.translate(vx, 4.14, vz)
    addPart(mParts, mg, 0xd8ac48)
  }
  // Upper lantern drum + 10.6 m gilded spire + pennant
  addCyl(clothParts, 1.16, 1.16, 0.96, 8, cx, 7.52, cz, 0xf2e8d2)
  const capCone = new T.ConeGeometry(1.40, 0.98, 8)
  capCone.translate(cx, 8.95, cz)
  addPart(clothParts, capCone, 0xa22820)
  addCyl(mParts, 0.045, 0.075, 1.65, 8, cx, 9.20, cz, 0xdcb04a)
  addSphere(mParts, 0.18, 1, 1, 1, cx, 10.72, cz, 0xe8be54, 10)
  addBox(clothParts, 1.45, 0.42, 0.03, cx + 0.72, 10.18, cz, 0xb82c24)

  // ANIMATED ROTATING TURNTABLE + 8 MOVING CARVED ANIMALS (exact PI/4 slots synced with do:'ride'!)
  const carouselRotor = new T.Group()
  carouselRotor.name = 'Noelville Carousel Rotor'
  carouselRotor.position.set(cx, 0.56, cz)
  host.add(carouselRotor)

  const deckGeo = new T.CylinderGeometry(cR - 0.35, cR - 0.35, 0.07, 16)
  const deckMesh = new T.Mesh(deckGeo, sharedTimberMaterial())
  deckMesh.position.y = 0.035
  deckMesh.receiveShadow = true
  carouselRotor.add(deckMesh)
  disposables.push(deckGeo)

  const animalSpecs = [
    ['horse', 0xf2ead8, 0xa82a22],
    ['horse', 0x8f4e2a, 0x274e78],
    ['pig',   0xf2b5a8, 0x244e82],
    ['horse', 0x2c2a28, 0xc89632],
    ['horse', 0xc99652, 0x2e6442],
    ['stag',  0xe8dcc2, 0x8e2b24],
    ['horse', 0xa33d2b, 0xe6d9b8],
    ['horse', 0x7b756c, 0x24507a]
  ]
  const animalGroups = []
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4
    const trackR = 3.65
    const [type, coat, saddle] = animalSpecs[i]
    const built = buildCarouselAnimal(type, coat, saddle, a)
    built.group.position.set(sin(a) * trackR, 0, cos(a) * trackR)
    built.group.rotation.y = a + PI / 2
    carouselRotor.add(built.group)
    disposables.push(...built.geos)
    animalGroups.push(built)
  }

  // -------------------------------------------------------------------------
  // 5. WEST MIDWAY CLOTH TENTS (pulled inward to x = -9.2..-9.6!)
  // -------------------------------------------------------------------------
  // 5A. COBALT & CREAM RING-TOSS CLOTH TENT (-9.2, +10.2) + LIVE GLIDING RING & BOTTLES!
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, {
    cx: -9.2, cz: 10.2, w: 3.5, d: 5.0, wallH: 2.35, ridgeH: 3.5, yaw: 0,
    stripeA: 0x234c78, stripeB: 0xf1e6cf, openFront: true, openSides: false,
    signText: 'RING TOSS', signSub: '3 RINGS · WIN PRIZES', host, disposables
  })
  // Striped counter skirt + oak counter top
  addBox(clothParts, 0.72, 0.90, 4.1, -7.8, 0, 10.2, 0x244a72)
  addBox(wParts, 0.86, 0.08, 4.25, -7.8, 0.90, 10.2, 0x8b6b49)
  // Shelf holding silly plush turnip & kazoo display prizes inside the booth!
  addBox(wParts, 0.42, 0.06, 3.6, -10.35, 1.55, 10.2, 0x7b5c3e)
  for (let kp = 0; kp < 3; kp++) {
    const kz = 9.0 + kp * 1.15
    addSphere(pParts, 0.16, 1, 1.18, 1, -10.35, 1.76, kz, 0x7d3a7a, 8)
    addCyl(pParts, 0.02, 0.07, 0.24, 6, -10.35, 1.92, kz, 0x3b7a3e)
  }
  // 10 green glass milk bottles arranged in two neat pyramids on the counter
  const bottleGroup = new T.Group()
  bottleGroup.position.set(-8.0, 0.98, 10.2)
  host.add(bottleGroup)
  const botParts = []
  for (const rowZ of [-0.95, 0.95]) {
    for (let bi = 0; bi < 3; bi++) addCyl(botParts, 0.032, 0.068, 0.28, 8, -0.1, 0, rowZ + (bi - 1) * 0.20, 0x3d8b55)
    for (let bi = 0; bi < 2; bi++) addCyl(botParts, 0.032, 0.068, 0.28, 8, 0.1, 0, rowZ + (bi - 0.5) * 0.20, 0x4ca066)
  }
  const botGeo = mergeParts(botParts)
  disposables.push(botGeo)
  bottleGroup.add(new T.Mesh(botGeo, sharedPaintedWoodMaterial()))
  // Stack of spare hemp rings on the counter corner
  for (let r = 0; r < 5; r++) {
    const tor = new T.TorusGeometry(0.11, 0.02, 6, 12)
    tor.rotateX(PI / 2)
    tor.translate(-7.62, 1.0 + r * 0.035, 11.75)
    addPart(wParts, tor, 0xd4b67c)
  }
  // LIVE ANIMATED GLIDING HEMP AIMING RING + TOSSED FLYING RING!
  const aimRingGeo = new T.TorusGeometry(0.125, 0.022, 8, 16)
  aimRingGeo.rotateX(PI / 2)
  const aimRingMat = new T.MeshStandardMaterial({ color: 0xe6c174, emissive: 0x704810, emissiveIntensity: 0.35, roughness: 0.6 })
  const aimRingMesh = new T.Mesh(aimRingGeo, aimRingMat)
  aimRingMesh.position.set(-7.75, 1.38, 10.2)
  host.add(aimRingMesh)
  const thrownRingMesh = new T.Mesh(aimRingGeo, aimRingMat)
  thrownRingMesh.visible = false
  host.add(thrownRingMesh)
  disposables.push(aimRingGeo, aimRingMat)

  // 5B. CRIMSON & CREAM PIE & CIDER LONG-TABLE PAVILION (-9.6, -1.5)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, {
    cx: -9.6, cz: -1.5, w: 3.8, d: 8.2, wallH: 2.4, ridgeH: 3.65, yaw: 0,
    stripeA: 0xa82d24, stripeB: 0xf2e6cf, openFront: true, openSides: true,
    signText: 'PIE & CIDER TABLE', signSub: 'BLUE RIBBON BAKING', host, disposables
  })
  // 6.4 m linen-draped trestle table laden with 9 detailed blueberry & apple pies + cider jugs!
  addBox(wParts, 1.25, 0.84, 6.4, -8.7, 0, -1.5, 0x7a5b3c)
  addBox(clothParts, 1.36, 0.44, 6.56, -8.7, 0.46, -1.5, 0xf2ead6)
  for (let pi = 0; pi < 9; pi++) {
    const pz = -4.3 + pi * 0.70
    const px = -8.7 + (pi % 2 === 0 ? -0.18 : 0.22)
    addCyl(mParts, 0.22, 0.17, 0.06, 12, px, 0.90, pz, 0xc4c8cc)
    addCyl(pParts, 0.21, 0.21, 0.055, 12, px, 0.94, pz, pi % 2 === 0 ? 0xd9a156 : 0xc6883e)
    // Rich dark blueberry filling peeks through lattice crust!
    addCyl(pParts, 0.15, 0.15, 0.015, 10, px, 0.99, pz, pi % 3 === 0 ? 0x3b2654 : 0x9c4824)
  }
  for (let ji = 0; ji < 4; ji++) {
    const jz = -3.7 + ji * 1.55
    addCyl(pParts, 0.08, 0.12, 0.34, 10, -8.25, 0.90, jz, 0xb88652)
    addCyl(pParts, 0.05, 0.08, 0.10, 8, -8.25, 1.24, jz, 0x6b4528)
  }
  // Wooden benches right alongside the pie table
  addBox(wParts, 0.42, 0.45, 5.2, -7.2, 0, -1.5, 0x7d5e3f)

  // 5C. OCHRE & CREAM MAPLE TAFFY & QUILT CLOTH TENT (-9.4, -10.8)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, {
    cx: -9.4, cz: -10.8, w: 3.4, d: 4.8, wallH: 2.3, ridgeH: 3.4, yaw: 0.12,
    stripeA: 0xc2862b, stripeB: 0xf2e7cf, openFront: true, openSides: false,
    signText: 'MAPLE TAFFY', signSub: 'SUGAR ON SNOW', host, disposables
  })
  addBox(wParts, 0.78, 0.88, 3.4, -8.2, 0, -10.8, 0x7e5f40, 0.12)
  // Trough of crushed ice & golden maple taffy ribbons
  addBox(pParts, 0.56, 0.14, 2.2, -8.2, 0.88, -10.8, 0xe8eff4, 0.12)
  for (let tf = 0; tf < 4; tf++) {
    addBox(pParts, 0.05, 0.03, 0.45, -8.15, 1.02, -11.5 + tf * 0.48, 0xc26c1c, 0.35)
  }

  // -------------------------------------------------------------------------
  // 6. EAST MIDWAY ATTRACTIONS (pulled inward to x = +8.8..+10.4!)
  // -------------------------------------------------------------------------
  // 6A. 7.8 m HIGH-STRIKER BELL TOWER (+8.8, +10.6, facing -X!)
  const hx = 8.8, hz = 10.6
  addBox(wParts, 1.8, 0.24, 1.8, hx, 0, hz, 0x6b4f34)
  addBox(wParts, 0.54, 7.2, 0.42, hx + 0.15, 0.24, hz, 0x805e3e)
  // Painted cream gauge board with crimson & gold strength bars (6..20 ft!)
  addBox(pParts, 0.08, 6.7, 0.48, hx - 0.14, 0.50, hz, 0xf2e6ce)
  for (let gStep = 0; gStep < 7; gStep++) {
    const gCol = gStep >= 5 ? 0xb82920 : gStep >= 3 ? 0xd99b2a : 0x26527d
    addBox(pParts, 0.09, 0.12, 0.40, hx - 0.15, 1.15 + gStep * 0.88, hz, gCol)
  }
  // Twin steel guide rails & oak fulcrum lever + iron strike pad
  for (const rz of [-0.14, 0.14]) {
    addPart(mParts, beamGeo([hx - 0.24, 0.45, hz + rz], [hx - 0.24, 7.25, hz + rz], 0.018, 0.018, 6), 0x3b3e45)
  }
  addBox(wParts, 1.35, 0.22, 0.34, hx - 0.85, 0.24, hz, 0x7c5a38)
  addCyl(mParts, 0.24, 0.24, 0.16, 12, hx - 1.30, 0.42, hz, 0x2e3036)
  // Heavy oak fairground mallet leaning cleanly beside the block!
  addPart(wParts, beamGeo([hx - 1.25, 0.15, hz + 0.82], [hx - 1.05, 1.25, hz + 0.64], 0.032, 0.028, 6), 0x947350)
  addCyl(wParts, 0.15, 0.15, 0.34, 10, hx - 1.02, 1.08, hz + 0.62, 0x62452b, 0, 0.3, PI / 2)
  // Gilded High-Striker signboard
  const hsSignGeo = new T.BoxGeometry(0.08, 0.62, 2.3)
  const hsSign = new T.Mesh(hsSignGeo, sharedSignboardMaterial('nf-high-striker', 'HIGH-STRIKER', 'RING THE BELL!', 5357))
  hsSign.position.set(hx - 0.22, 2.95, hz + 1.45)
  hsSign.castShadow = true
  host.add(hsSign)
  disposables.push(hsSignGeo)
  // Overhead gallows arm & ANIMATED SWINGING BRASS CROWN BELL!
  addPart(wParts, beamGeo([hx + 0.15, 7.35, hz], [hx - 0.38, 7.35, hz], 0.09, 0.08, 6), 0x7a5b3c)
  const crownBellGroup = new T.Group()
  crownBellGroup.position.set(hx - 0.24, 7.32, hz)
  host.add(crownBellGroup)
  const bellParts = []
  addCastBellParts(bellParts, { scale: 0.36, yTop: 0, bodyHex: 0xdcb04a, rimHex: 0xf2cd6a, innerHex: 0x4b3b18 })
  const bellGeo = mergeParts(bellParts)
  disposables.push(bellGeo)
  crownBellGroup.add(new T.Mesh(bellGeo, sharedMetalMaterial()))
  // Animated sliding cast-iron puck
  const puckGeo = new T.CylinderGeometry(0.18, 0.18, 0.16, 12)
  const puckMesh = new T.Mesh(puckGeo, sharedMetalMaterial())
  puckMesh.position.set(hx - 0.24, 0.72, hz)
  puckMesh.castShadow = true
  host.add(puckMesh)
  // Animated glowing brass timing pointer sliding along the lower gauge!
  const ptrGeo = new T.BoxGeometry(0.14, 0.12, 0.62)
  const ptrMat = new T.MeshStandardMaterial({ color: 0xf2c852, emissive: 0xb87014, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.7 })
  const strikerPtrMesh = new T.Mesh(ptrGeo, ptrMat)
  strikerPtrMesh.position.set(hx - 0.32, 1.4, hz)
  host.add(strikerPtrMesh)
  disposables.push(puckGeo, ptrGeo, ptrMat)
  lanternPos.push([hx - 0.55, 4.2, hz + 0.9], [hx - 0.55, 4.2, hz - 0.9])
  poolPos.push([hx - 1.1, hz, 4.6])

  // 6B. BARNABE'S PRIZE-PIG PEN & PINE-GREEN CLOTH JUDGING PAVILION (+9.8, -1.5)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, {
    cx: 10.6, cz: -1.5, w: 3.4, d: 5.6, wallH: 2.35, ridgeH: 3.45, yaw: PI,
    stripeA: 0x2d6443, stripeB: 0xf2e6ce, openFront: true, openSides: true,
    signText: 'PRIZE LIVESTOCK', signSub: 'BLUE RIBBON JUDGING', host, disposables
  })
  // Split-rail cedar paddock fence enclosing Barnabe's deep golden straw pen!
  const pX0 = 7.4, pX1 = 11.2, pZ0 = -3.8, pZ1 = 0.8
  const penPosts = [
    [pX0, pZ0], [pX0, -1.5], [pX0, pZ1],
    [9.3, pZ0], [pX1, pZ0], [pX1, -1.5], [pX1, pZ1], [9.3, pZ1]
  ]
  for (const [fx, fz] of penPosts) {
    addPart(wParts, beamGeo([fx, 0, fz], [fx, 1.12, fz], 0.068, 0.06, 6), 0x795d40)
  }
  const railEdges = [
    [pX0, pZ0, pX0, pZ1], [pX1, pZ0, pX1, pZ1],
    [pX0, pZ0, pX1, pZ0], [pX0, pZ1, pX1, pZ1]
  ]
  for (const [ax, az, bx, bz] of railEdges) {
    for (const ry of [0.42, 0.88]) {
      addPart(wParts, beamGeo([ax, ry, az], [bx, ry, bz], 0.045, 0.042, 6), 0x8d6f4e)
    }
  }
  // Low sculpted mound of golden straw bedding inside the pen
  addSphere(pParts, 1.75, 1.0, 0.09, 1.18, 9.25, 0.04, -1.5, 0xd8b45c, 10)
  // Wooden feed trough
  addBox(wParts, 0.56, 0.34, 1.32, 8.15, 0, -2.95, 0x6f5236)
  // Chalked judging slate right on the front fence!
  const slateGeo = new T.BoxGeometry(0.06, 0.72, 1.48)
  const slateMesh = new T.Mesh(slateGeo, sharedSignboardMaterial('nf-barnabe', 'BARNABÉ · 412 LBS', '1ST PRIZE · NOELVILLE', 4121))
  slateMesh.position.set(pX0 - 0.08, 1.38, -2.45)
  slateMesh.castShadow = true
  host.add(slateMesh)
  disposables.push(slateGeo)

  // BARNABE THE ROSY PRIZE HOG wearing his huge blue-and-gold silk 1st-Prize rosette!
  const pigGroup = new T.Group()
  pigGroup.position.set(9.2, 0.16, -1.35)
  pigGroup.rotation.y = -PI / 2 + 0.25
  host.add(pigGroup)
  const pigP = [], pigM = []
  addSphere(pigP, 0.52, 0.96, 0.88, 1.45, 0, 0.58, 0, 0xf2b5a8, 12)
  addSphere(pigP, 0.32, 0.92, 0.92, 1.05, 0, 0.64, 0.72, 0xf6c0b4, 10)
  addCyl(pigP, 0.15, 0.16, 0.16, 10, 0, 0.52, 1.0, 0xe29285, PI / 2)
  addBox(pigP, 0.14, 0.18, 0.06, -0.20, 0.84, 0.68, 0xeba799, 0.22, 0, 0.38)
  addBox(pigP, 0.14, 0.18, 0.06, 0.20, 0.84, 0.68, 0xeba799, -0.22, 0, -0.38)
  for (const [lx, lz] of [[-0.24, 0.44], [0.24, 0.44], [-0.24, -0.44], [0.24, -0.44]]) {
    addCyl(pigP, 0.088, 0.072, 0.42, 8, lx, 0, lz, 0xe8a497)
  }
  const tailT = new T.TorusGeometry(0.085, 0.022, 6, 12)
  tailT.translate(0, 0.70, -0.78)
  addPart(pigP, tailT, 0xe49688)
  // Oversized blue-and-gold silk First-Prize rosette pinned on Barnabe's shoulder!
  addCyl(pigP, 0.22, 0.22, 0.05, 16, 0.49, 0.70, 0.20, 0x1d4b96, 0, 0, PI / 2)
  addCyl(pigM, 0.11, 0.11, 0.07, 12, 0.51, 0.70, 0.20, 0xe8bc48, 0, 0, PI / 2)
  addBox(pigP, 0.03, 0.44, 0.09, 0.51, 0.28, 0.14, 0x2052a4, 0, 0, 0.12)
  addBox(pigP, 0.03, 0.44, 0.09, 0.51, 0.28, 0.26, 0x2052a4, 0, 0, -0.10)
  const pigGeoP = mergeParts(pigP), pigGeoM = mergeParts(pigM)
  disposables.push(pigGeoP, pigGeoM)
  const pigMeshP = new T.Mesh(pigGeoP, sharedPaintedWoodMaterial())
  const pigMeshM = new T.Mesh(pigGeoM, sharedMetalMaterial())
  pigMeshP.castShadow = pigMeshM.castShadow = true
  pigGroup.add(pigMeshP, pigMeshM)

  // -------------------------------------------------------------------------
  // 7. THREE SILLY SCENES YOU CAN FIND BY WALKING!
  // -------------------------------------------------------------------------
  // SCENE 1: SOMEONE STRUGGLING WITH AN ENORMOUS STUFFED PRIZE TURNIP (-5.0, +9.0)
  const turnipGroup = new T.Group()
  turnipGroup.position.set(-5.0, 0, 9.0)
  host.add(turnipGroup)
  const tP = [], tCloth = []
  // Oversized stitched purple-and-cream felt turnip held awkwardly forward-right so BOTH winner and prize read!
  const tx0 = 0.56, tz0 = 0.34
  addSphere(tCloth, 0.48, 1.0, 1.15, 0.94, tx0, 1.38, tz0, 0x7b3380, 14) // deep purple crown
  addSphere(tCloth, 0.43, 0.96, 0.74, 0.90, tx0, 0.96, tz0, 0xf2e8cf, 12) // cream lower bulb
  const tRoot = new T.ConeGeometry(0.14, 0.42, 8)
  tRoot.rotateX(PI)
  tRoot.translate(tx0, 0.50, tz0)
  addPart(tCloth, tRoot, 0xe8d9b8)
  // Giant goofy button eyes & crooked crimson ribbon bow facing midway!
  addSphere(tP, 0.068, 1, 1, 0.6, tx0 + 0.36, 1.44, tz0 + 0.22, 0x1e1d20, 8)
  addSphere(tP, 0.068, 1, 1, 0.6, tx0 + 0.18, 1.46, tz0 + 0.38, 0x1e1d20, 8)
  addBox(tCloth, 0.28, 0.12, 0.09, tx0 + 0.32, 1.08, tz0 + 0.30, 0xc22a24, 0.65, 0.1, 0.22)
  // Towering leafy green felt turnip-greens sticking 2.4 m into the air!
  for (let lf = 0; lf < 7; lf++) {
    const la = (lf / 7) * PI * 2
    const lx = tx0 + cos(la) * 0.20, lz = tz0 + sin(la) * 0.20
    addBox(tCloth, 0.18, 0.68, 0.05, lx, 1.84, lz, lf % 2 === 0 ? 0x2e7a3d : 0x42944d, la, 0.36, 0.20)
  }
  // Dropped straw hat lying on the dirt at the winner's boots!
  addCyl(tP, 0.24, 0.26, 0.04, 12, -0.45, 0.02, 0.32, 0xd8be78)
  addCyl(tP, 0.13, 0.14, 0.12, 10, -0.45, 0.05, 0.32, 0xcca95e)
  const turnipGeoC = mergeParts(tCloth), turnipGeoP = mergeParts(tP)
  disposables.push(turnipGeoC, turnipGeoP)
  const tMeshC = new T.Mesh(turnipGeoC, canvasMat)
  const tMeshP = new T.Mesh(turnipGeoP, sharedPaintedWoodMaterial())
  tMeshC.castShadow = tMeshP.castShadow = true
  turnipGroup.add(tMeshC, tMeshP)

  // SCENE 2: MADAME CELESTE - THE FORTUNE TELLER WHO IS ALWAYS WRONG (+10.4, -10.2)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, {
    cx: 10.4, cz: -10.2, w: 3.1, d: 3.6, wallH: 2.25, ridgeH: 3.35, yaw: PI - 0.12,
    stripeA: 0x29245e, stripeB: 0x5c367a, openFront: true, openSides: false,
    signText: 'MADAME CÉLESTE', signSub: 'ALWAYS RIGHT*', host, disposables
  })
  // Draped round velvet fortune table, brass claw stand, glowing crystal ball, tarot spread & candle!
  const fx = 9.55, fz = -10.2
  addCyl(clothParts, 0.62, 0.72, 0.84, 14, fx, 0, fz, 0x3b225e)
  addCyl(clothParts, 0.64, 0.64, 0.06, 14, fx, 0.82, fz, 0xd4a63c) // gold tassel trim
  // Brass claw tripod & glowing milky-violet crystal ball!
  addCyl(mParts, 0.08, 0.14, 0.14, 8, fx, 0.88, fz, 0xdcb04a)
  const orbGeo = new T.SphereGeometry(0.18, 14, 12)
  const orbMat = new T.MeshStandardMaterial({
    color: 0xd8c8ff, emissive: 0x8b6eff, emissiveIntensity: 0.75,
    roughness: 0.12, metalness: 0.15
  })
  const crystalOrb = new T.Mesh(orbGeo, orbMat)
  crystalOrb.position.set(fx, 1.14, fz)
  host.add(crystalOrb)
  disposables.push(orbGeo, orbMat)
  // Scattered tarot cards & brass candlestick on the velvet table
  for (let tc = 0; tc < 5; tc++) {
    const ta = -0.7 + tc * 0.35
    addBox(pParts, 0.10, 0.012, 0.16, fx - 0.32 + (tc % 2) * 0.06, 0.88, fz - 0.32 + tc * 0.16, tc % 2 === 0 ? 0xf2e4bc : 0xdcb252, ta)
  }
  addCyl(mParts, 0.04, 0.07, 0.16, 8, fx + 0.18, 0.88, fz + 0.36, 0xd8ac48)
  addCyl(pParts, 0.025, 0.025, 0.18, 6, fx + 0.18, 1.04, fz + 0.36, 0xf6eed8)
  // Visitor velvet stool in front of the fortune table
  addCyl(wParts, 0.24, 0.24, 0.48, 10, fx - 1.05, 0, fz, 0x6b4b32)
  addCyl(clothParts, 0.26, 0.26, 0.10, 10, fx - 1.05, 0.46, fz, 0x8c2842)
  // Decorative gilded crescent moon hanging above the entrance
  const moonT = new T.TorusGeometry(0.24, 0.045, 6, 14, PI * 1.35)
  moonT.rotateY(PI / 2)
  moonT.translate(8.85, 2.55, -10.2)
  addPart(mParts, moonT, 0xe8be54)

  // SCENE 3: BOY REGRETTING THE PIES BEHIND THE PIE TENT (-13.45, -3.55)
  const pbx = -13.45, pbz = -3.55
  // Slatted apple crate tucked BEHIND him as a backrest (never clipping his legs!)
  addBox(wParts, 0.68, 0.52, 0.56, pbx - 0.42, 0, pbz + 0.96, 0x8d6c47, 0.22)
  // Second crate right beside him holding one accusatory half-eaten blueberry pie!
  addBox(wParts, 0.58, 0.46, 0.52, pbx - 0.92, 0, pbz - 0.05, 0x846340, -0.25)
  addCyl(mParts, 0.25, 0.19, 0.06, 14, pbx - 0.92, 0.46, pbz - 0.05, 0xd6dce2)
  addCyl(pParts, 0.22, 0.22, 0.055, 10, pbx - 0.92, 0.50, pbz - 0.05, 0xd8a056) // golden crust rim
  addCyl(pParts, 0.16, 0.16, 0.03, 10, pbx - 0.95, 0.54, pbz - 0.07, 0x3b205a) // dark blueberry filling
  // FIVE gleaming empty crimped-tin pie plates arrayed cleanly in front of his knees!
  const emptyTins = [
    [pbx + 0.56, pbz - 0.42, 0.2],
    [pbx + 0.18, pbz - 0.82, -0.3],
    [pbx - 0.36, pbz - 0.92, 0.5],
    [pbx + 0.72, pbz + 0.18, -0.4],
    [pbx + 0.34, pbz - 1.24, 0.1]
  ]
  for (let ti = 0; ti < emptyTins.length; ti++) {
    const [tx, tz, ta] = emptyTins[ti]
    addCyl(mParts, 0.24, 0.18, 0.055, 14, tx, 0.035, tz, 0xd8dee4)
    addCyl(pParts, 0.15, 0.15, 0.02, 10, tx + 0.02, 0.085, tz - 0.01, 0x472368) // purple blueberry smear!
    if (ti === 0) addCyl(mParts, 0.014, 0.014, 0.26, 6, tx + 0.18, 0.06, tz + 0.06, 0xe0e4e8, PI / 2, ta)
  }
  // Blueberry-stained crumpled linen napkin + crooked straw hat on the dirt
  addBox(clothParts, 0.34, 0.03, 0.30, pbx + 0.04, 0.04, pbz - 0.48, 0xf2ece0, 0.4)
  addBox(clothParts, 0.16, 0.036, 0.14, pbx + 0.04, 0.046, pbz - 0.48, 0x4b246e, 0.4)
  addCyl(pParts, 0.26, 0.28, 0.04, 12, pbx - 0.75, 0.04, pbz - 0.68, 0xd8be78)
  addCyl(pParts, 0.14, 0.15, 0.12, 10, pbx - 0.75, 0.07, pbz - 0.68, 0xc9a85c)
  lanternPos.push([pbx + 0.2, 2.25, pbz + 0.8])
  poolPos.push([pbx, pbz, 3.6])

  // -------------------------------------------------------------------------
  // 8. RAISED FIDDLE & EVENING DANCE STAGE (x: 0, z: -17.6, facing +Z!)
  // -------------------------------------------------------------------------
  const sz = -17.6
  addBox(wParts, 8.6, 0.74, 4.4, 0, 0, sz, 0x6f5136)
  addBox(pParts, 8.75, 0.14, 4.55, 0, 0.64, sz, 0x9c2a22)
  addBox(wParts, 1.5, 0.36, 0.7, -4.7, 0, sz + 1.0, 0x7c5d3e)
  addBox(wParts, 1.5, 0.36, 0.7, 4.7, 0, sz + 1.0, 0x7c5d3e)
  // Draped cloth stage acoustic canopy (sagging & warmly backlit!)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, {
    cx: 0, cz: sz - 0.1, w: 4.5, d: 8.4, wallH: 3.65, ridgeH: 4.75, yaw: -PI / 2,
    stripeA: 0xa22820, stripeB: 0xf1e5cd, openFront: true, openSides: true,
    host, disposables
  })
  const stageBoardGeo = new T.BoxGeometry(6.6, 0.92, 0.08)
  const stageBoard = new T.Mesh(
    stageBoardGeo,
    sharedSignboardMaterial('noelville-dance-stage', 'NOELVILLE GRAND DANCE', 'FIDDLES · REELS · EVENING LANTERNS', 1894)
  )
  stageBoard.position.set(0, 3.45, sz + 2.26)
  stageBoard.castShadow = true
  host.add(stageBoard)
  disposables.push(stageBoardGeo)
  // Stage instruments: upright bass & snare drum
  addCyl(pParts, 0.24, 0.28, 1.15, 10, -2.95, 0.80, sz + 0.4, 0x8b4a22)
  addPart(wParts, beamGeo([-2.95, 1.95, sz + 0.4], [-2.95, 2.55, sz + 0.4], 0.04, 0.03, 6), 0x4b2e1b)
  addCyl(pParts, 0.26, 0.26, 0.32, 12, 2.85, 0.80, sz + 0.6, 0xf0e4c8)
  addCyl(pParts, 0.27, 0.27, 0.06, 12, 2.85, 0.80, sz + 0.6, 0xa82a22)
  addCyl(pParts, 0.27, 0.27, 0.06, 12, 2.85, 1.08, sz + 0.6, 0xa82a22)
  // 6 warm footlights along the front lip of the stage
  for (let fl = 0; fl < 6; fl++) {
    const fxL = -3.2 + fl * 1.28
    addBox(mParts, 0.26, 0.16, 0.22, fxL, 0.74, sz + 2.05, 0x2c2f34)
    lanternPos.push([fxL, 0.90, sz + 2.10])
  }
  // Warm golden pools across the ENTIRE dance floor so evening dancing glows warmly!
  poolPos.push(
    [0, -14.2, 6.4], [-3.4, -12.2, 5.4], [3.4, -12.2, 5.4],
    [0, -10.2, 5.8], [-3.2, -9.2, 4.6], [3.2, -9.2, 4.6]
  )

  // -------------------------------------------------------------------------
  // 9. OVERHEAD BUNTING STRINGS, FESTIVE LANTERN GLOBES & HALOS
  // -------------------------------------------------------------------------
  const flagCols = [0xc22b22, 0x265480, 0xe0aa30, 0x2f6c48, 0xf2e6ce]
  const buntingSpans = [
    [-3.2, 4.1, gz, -5.0, 2.9, 16.0],
    [3.2, 4.1, gz, 5.0, 2.9, 16.0],
    [-5.0, 2.9, 16.0, -7.2, 3.3, 10.2],
    [5.0, 2.9, 16.0, 7.6, 4.1, 10.6],
    [-7.2, 3.3, 10.2, 7.6, 4.1, 10.6],
    [-7.4, 3.3, 10.2, -2.8, 4.1, 1.8],
    [7.4, 4.1, 10.6, 2.8, 4.1, 1.8],
    [-7.6, 3.3, -1.5, -4.6, 4.1, -2.5],
    [7.4, 3.3, -1.5, 4.6, 4.1, -2.5],
    [-7.4, 3.3, -10.5, -4.2, 3.7, -15.4],
    [8.4, 3.2, -10.2, 4.2, 3.7, -15.4],
    [-4.2, 3.7, -15.4, 4.2, 3.7, -15.4],
    // Front festoon cable spanning right in front of the dance crowd (warm front fill!)
    [-5.6, 3.2, -8.8, 5.6, 3.2, -8.8]
  ]
  for (let bi = 0; bi < buntingSpans.length; bi++) {
    const [x0, y0, z0, x1, y1, z1] = buntingSpans[bi]
    const nSegs = 9
    for (let k = 0; k < nSegs; k++) {
      const u0 = k / nSegs, u1 = (k + 1) / nSegs, um = (u0 + u1) * 0.5
      const sag = u => -0.52 * sin(PI * u)
      const px0 = x0 + (x1 - x0) * u0, py0 = y0 + (y1 - y0) * u0 + sag(u0), pz0 = z0 + (z1 - z0) * u0
      const px1 = x0 + (x1 - x0) * u1, py1 = y0 + (y1 - y0) * u1 + sag(u1), pz1 = z0 + (z1 - z0) * u1
      addPart(mParts, beamGeo([px0, py0, pz0], [px1, py1, pz1], 0.011, 0.011, 4), 0x3b3834)
      const fx = (px0 + px1) * 0.5, fy = (py0 + py1) * 0.5, fz = (pz0 + pz1) * 0.5
      const ang = atan2(x1 - x0, z1 - z0)
      const fGeo = new T.ConeGeometry(0.16, 0.34, 3)
      fGeo.rotateX(PI)
      fGeo.rotateY(ang)
      fGeo.translate(fx, fy - 0.18, fz)
      addPart(clothParts, fGeo, flagCols[(bi * 3 + k) % flagCols.length])
      if (k === 2 || k === 4 || k === 6) {
        lanternPos.push([fx, fy - 0.24, fz])
        if (k === 4) poolPos.push([fx, fz, 4.4])
      }
    }
  }

  // Instanced warm paper & glass festoon lanterns (1 draw call!)
  const globeGeo = new T.SphereGeometry(0.15, 8, 6)
  const globeMat = new T.MeshStandardMaterial({
    color: 0xffeec6,
    emissive: 0xffa838,
    emissiveIntensity: 0.3,
    roughness: 0.28,
    metalness: 0.0
  })
  disposables.push(globeGeo, globeMat)
  const lanternInst = new T.InstancedMesh(globeGeo, globeMat, lanternPos.length)
  const tmpM = new T.Matrix4()
  for (let i = 0; i < lanternPos.length; i++) {
    const [lx, ly, lz] = lanternPos[i]
    tmpM.makeTranslation(lx, ly, lz)
    lanternInst.setMatrixAt(i, tmpM)
  }
  lanternInst.instanceMatrix.needsUpdate = true
  host.add(lanternInst)

  // Soft golden additive halo globes around every festoon lantern at evening (1 draw call!)
  const haloGeo = new T.SphereGeometry(0.42, 7, 6)
  const haloMat = new T.MeshBasicMaterial({
    color: 0xffb44c,
    transparent: true,
    opacity: 0.0,
    blending: T.AdditiveBlending,
    depthWrite: false
  })
  disposables.push(haloGeo, haloMat)
  const haloInst = new T.InstancedMesh(haloGeo, haloMat, lanternPos.length)
  for (let i = 0; i < lanternPos.length; i++) {
    const [lx, ly, lz] = lanternPos[i]
    tmpM.makeTranslation(lx, ly, lz)
    haloInst.setMatrixAt(i, tmpM)
  }
  haloInst.instanceMatrix.needsUpdate = true
  host.add(haloInst)

  // Soft warm golden GROUND LIGHT POOLS under lanterns, tents, carousel & dance floor (1 draw call!)
  const poolGeo = new T.PlaneGeometry(1, 1)
  poolGeo.rotateX(-PI / 2)
  const poolMat = new T.MeshBasicMaterial({
    map: sharedLightPoolTexture(),
    transparent: true,
    opacity: 0.0,
    blending: T.AdditiveBlending,
    depthWrite: false
  })
  disposables.push(poolGeo, poolMat)
  const poolInst = new T.InstancedMesh(poolGeo, poolMat, poolPos.length)
  const tmpPos = new T.Vector3(), tmpQ = new T.Quaternion(), tmpS = new T.Vector3()
  for (let i = 0; i < poolPos.length; i++) {
    const [px, pz, rad] = poolPos[i]
    tmpPos.set(px, ground(px, pz) - baseY + 0.058, pz)
    tmpS.set(rad, 1, rad)
    tmpM.compose(tmpPos, tmpQ, tmpS)
    poolInst.setMatrixAt(i, tmpM)
  }
  poolInst.instanceMatrix.needsUpdate = true
  host.add(poolInst)

  // -------------------------------------------------------------------------
  // 10. WARMER, STRONGER EVENING LIGHTS (including foreground face-fill for dance!)
  // -------------------------------------------------------------------------
  const isEveningOn = g => (hourOf(g?.w?.time) >= 17.5 || hourOf(g?.w?.time) < 5.5) ? 1 : 0
  if (kit.lights) {
    kit.lights.push(
      // Dance floor foreground face-fill (right in front of the front dancers so faces glow warm!)
      { x: 0,    y: 2.65, z: -7.4,  power: 64, colour: 0xffb054, on: isEveningOn },
      { x: -3.6, y: 2.75, z: -9.8,  power: 56, colour: 0xffac4c, on: isEveningOn },
      { x: 3.6,  y: 2.75, z: -9.8,  power: 56, colour: 0xffac4c, on: isEveningOn },
      // Stage footlight wash
      { x: 0,    y: 2.95, z: -15.2, power: 76, colour: 0xffae48, on: isEveningOn },
      // Carousel golden canopy light
      { x: 0,    y: 3.85, z: -2.5,  power: 72, colour: 0xffa840, on: isEveningOn },
      { x: 0,    y: 3.20, z: 4.5,   power: 62, colour: 0xffa43c, on: isEveningOn },
      // Ring Toss & High-Striker booths
      { x: -6.8, y: 2.85, z: 10.2,  power: 62, colour: 0xffa642, on: isEveningOn },
      { x: 6.8,  y: 2.85, z: 10.6,  power: 62, colour: 0xffa642, on: isEveningOn },
      // Entrance arch & Fortune Teller booth
      { x: 0,    y: 3.55, z: 20.5,  power: 66, colour: 0xffa840, on: isEveningOn },
      { x: 8.6,  y: 2.35, z: -10.2, power: 36, colour: 0xffb466, on: isEveningOn }
    )
  }

  // Merge static timber, painted-wood, metal, and backlit cloth meshes (only 4 static draws!)
  const wGeo = mergeParts(wParts), pGeo = mergeParts(pParts), mGeo = mergeParts(mParts), cGeo = mergeParts(clothParts)
  disposables.push(wGeo, pGeo, mGeo, cGeo)
  const wMesh = new T.Mesh(wGeo, sharedTimberMaterial())
  const pMesh = new T.Mesh(pGeo, sharedPaintedWoodMaterial())
  const mMesh = new T.Mesh(mGeo, sharedMetalMaterial())
  const cMesh = new T.Mesh(cGeo, canvasMat)
  for (const mm of [wMesh, pMesh, mMesh, cMesh]) {
    mm.castShadow = mm.receiveShadow = true
    host.add(mm)
  }

  // -------------------------------------------------------------------------
  // 11. LIVE 64-PERSON FAIRGROUND CROWD VIA SHARED g.towns.throng
  //     (Exact thr_xch9yg66sk contract: offset=0 for paired dancers,
  //      clips.dance.secs for dance run, h.hide() off-duty, h.leave() on range/close!)
  // -------------------------------------------------------------------------
  const company = fairWatch()
  const activeHands = new Map()
  const fairOrigin = { x: s.x, z: s.z, a: s.yaw || 0 }
  const danceSecs = clips.dance?.secs || 4.654

  function spawnHand(q, throng) {
    const r = seeded(q.seed)
    const look = outfit(q.as, r)
    const size = (q.as === 'lad' || q.as === 'lass' || q.as === 'cub') ? 0.74 : 0.94 + r() * 0.11
    let hat = null
    if (q.job === 'caller' || q.booth === 'ring') hat = { name: 'topper', tint: 0x3b261b }
    else if (q.job === 'silly-fortune') hat = { name: 'tuque', tint: 0x47286a }
    else if (q.as === 'guard') hat = { name: 'peaked', tint: 0x223044 }
    else if (q.seed % 4 === 0 && q.as !== 'goodwife' && q.as !== 'maid' && q.as !== 'crone' && q.job !== 'silly-pie-boy') {
      hat = { name: 'tuque', tint: q.seed % 2 ? 0x9b3126 : 0x294666 }
    }
    const hand = throng.add({ as: q.as, look, size, hat })
    // Paired evening dancers MUST have offset = 0 so couples stay in exact lock-step!
    hand.offset = q.pair != null ? 0 : r() * 6
    return hand
  }

  function clearCrowd() {
    for (const h of activeHands.values()) h.leave()
    activeHands.clear()
    for (const q of company) q.hand = null
  }

  let nextFairAudio = 6

  // Live animation loop
  const prevTurn = kit.turn
  kit.turn = env => {
    prevTurn?.(env)
    const { t, g, state, night, d } = env
    const wTime = g?.w?.time ?? t
    const h = hourOf(wTime)
    const evening = h >= 17.5 || h < 5.5
    const glow = evening ? 1 : max(0, min(1, (night || 0) * 1.45))

    // 1. Spin 8-animal carousel in EXACT sync with shared/wonders.js spin(wTime) & motion.js!
    carouselRotor.rotation.y = spin(wTime)
    for (let i = 0; i < animalGroups.length; i++) {
      animalGroups[i].group.position.y = 0.22 * sin(wTime * 2.1 + animalGroups[i].phase)
    }

    // 2. Gentle snuffling sway for Barnabe the Prize Pig
    pigGroup.rotation.y = -PI / 2 + 0.25 + 0.08 * sin(t * 0.9)
    pigGroup.position.y = 0.16 + 0.015 * abs(sin(t * 2.2))

    // 3. Silly Scene 1: Wobbling oversized 2.3 m prize turnip swaying in the winner's arms!
    turnipGroup.rotation.z = sin(t * 2.2) * 0.11
    turnipGroup.rotation.x = cos(t * 1.6) * 0.05
    turnipGroup.position.x = -5.0 + sin(t * 1.4) * 0.07

    // 4. Silly Scene 2: Mystical pulsing crystal ball glow
    orbMat.emissiveIntensity = 0.55 + 0.45 * glow + 0.2 * sin(t * 2.8)

    // 5. Spinning paper pinwheels on the small midway cart
    for (let i = 0; i < pinwheelRotors.length; i++) {
      pinwheelRotors[i].grp.rotation.x = t * pinwheelRotors[i].spd
    }

    // 6. Evening visual transformation: backlit cloth tents, bright lanterns, halos & ground pools!
    globeMat.emissiveIntensity = 0.30 + 3.1 * glow
    haloMat.opacity = 0.30 * glow
    haloInst.visible = glow > 0.02
    poolMat.opacity = 0.56 * glow
    poolInst.visible = glow > 0.02
    canvasMat.emissiveIntensity = 0.20 * glow

    // 7. Ring Toss live aiming ring sweep + thrown flying ring & wobbled bottles!
    const rtWave = ringTossWave(wTime)
    aimRingMesh.position.set(-7.62, 1.42 + 0.04 * sin(t * 4), 10.2 + rtWave.x * 1.15)
    aimRingMesh.rotation.z = rtWave.x * 0.18
    const rtState = state?.state?.[s.id + '.ringtoss']
    const rtAge = rtState ? (wTime - rtState.at) : -1
    if (rtAge >= 0 && rtAge < 2.2) {
      const u = min(1, rtAge / 0.65)
      thrownRingMesh.visible = true
      const tx = -7.2 + (-8.05 + 7.2) * u
      const ty = 1.38 + sin(u * PI) * 0.68 - u * 0.28
      const tz = 10.2 + (rtState.x || 0) * 1.05 * u
      thrownRingMesh.position.set(tx, ty, tz)
      thrownRingMesh.rotation.y = rtAge * 8
      bottleGroup.rotation.z = rtAge > 0.55 ? sin((rtAge - 0.55) * 24) * max(0, 1 - (rtAge - 0.55) / 1.2) * 0.06 : 0
    } else {
      thrownRingMesh.visible = false
      bottleGroup.rotation.z = 0
    }

    // 8. High-Striker live strength gauge pointer + launching iron puck + ringing crown bell!
    const hsWave = strikerWave(wTime)
    strikerPtrMesh.position.y = 0.95 + hsWave.power * 2.15
    const hsState = state?.state?.[s.id + '.striker']
    const hsAge = hsState ? (wTime - hsState.at) : -1
    if (hsAge >= 0 && hsAge < 4.2) {
      const u = hsAge < 0.85 ? hsAge / 0.85 : max(0, 1 - (hsAge - 0.85) / 2.4)
      const peak = 1.2 + 5.15 * (hsState.score ?? 0.85)
      puckMesh.position.y = 0.72 + peak * sin(min(1, u) * PI * 0.5)
      if (hsState.bell && hsAge > 0.65 && hsAge < 3.6) {
        crownBellGroup.rotation.z = sin((hsAge - 0.65) * 18) * max(0, 1 - (hsAge - 0.65) / 2.9) * 0.36
      } else {
        crownBellGroup.rotation.z = 0
      }
    } else {
      puckMesh.position.y = 0.72 + 0.05 * abs(sin(t * 1.2))
      crownBellGroup.rotation.z = 0
    }

    // 9. Gentle spatial existing audio cues (zero new voiced lines!)
    if (d < 55 && g?.sound?.emit && t >= nextFairAudio) {
      nextFairAudio = t + (evening ? 7.5 : 11.5)
      if (evening) {
        const atDance = from(fairOrigin, 0, -13.5)
        g.sound.emit((Math.floor(t) % 2 === 0) ? 'clap' : 'isle-fiddler', { at: { x: atDance.x, y: s.y + 1.8, z: atDance.z } })
      } else {
        const atPig = from(fairOrigin, 9.2, -1.5)
        g.sound.emit((Math.floor(t) % 3 === 0) ? 'pig' : 'creak', { at: { x: atPig.x, y: s.y + 1.2, z: atPig.z } })
      }
    }

    // 10. Update 64-person fairground crowd through shared g.towns.throng!
    //     (Ports drives the shared crowd tick.)
    const throng = g?.towns?.throng
    const chart = g?.shore
    if (!throng) return
    if (d > 140) {
      if (activeHands.size) clearCrowd()
      return
    }
    const yawSite = s.yaw || 0
    for (const q of company) {
      const p = q.pose
      const visible = fairLife(q, wTime, p, t)
      if (!q.hand) {
        if (!visible) continue
        q.hand = spawnHand(q, throng)
        activeHands.set(q.id, q.hand)
      }
      if (!visible) {
        q.hand.hide()
        continue
      }
      const wp = from(fairOrigin, p.x, p.z)
      const wy = (chart ? chart.height(wp.x, wp.z) : s.y + ground(p.x, p.z)) + 0.055 + (p.yOff || 0)
      const run = p.clip === 'dance' ? p.cycles * danceSecs : p.run
      q.hand.put(wp.x, wy, wp.z, yawSite + p.a, p.clip, run, p.prop)
    }
  }

  onKitClose(kit, () => {
    clearCrowd()
    host.removeFromParent()
    for (const d of disposables) d.dispose()
  })
}

// Far landmark silhouette visible 350+ m down Highway 535
export function distantNoelvilleFair(b, s) {
  if (s.settle?.id !== 'noelville-fairground') return
  b.round('plain', 0xa82a22, 0, 4.1, -2.5, 5.2, 3.4, 1.1, 12)
  b.round('plain', 0xf0e5ce, 0, 7.5, -2.5, 1.2, 1.0, 1.2, 8)
  b.round('brass', 0xd8ac48, 0, 8.5, -2.5, 0.12, 2.1, 0.06, 6)
  b.box('plain', 0xb82c24, 0.7, 10.2, -2.5, 1.4, 0.4, 0.08)
  b.beam('oak', 0x7b5c3e, [-3.2, 0, 23.0], [-3.2, 4.9, 23.0], 0.16, 0.12)
  b.beam('oak', 0x7b5c3e, [3.2, 0, 23.0], [3.2, 4.9, 23.0], 0.16, 0.12)
  b.box('plain', 0x7c251d, 0, 4.4, 23.0, 5.2, 0.9, 0.14)
  b.box('oak', 0x7b5c3e, 8.8, 0, 10.6, 0.6, 7.3, 0.6)
  b.box('brass', 0xd8ae4a, 8.8, 7.3, 10.6, 0.4, 0.4, 0.4)
  b.box('plain', 0x234c78, -9.2, 2.5, 10.2, 3.6, 1.5, 5.0)
  b.box('plain', 0xa82d24, -9.6, 2.6, -1.5, 4.0, 1.6, 8.2)
  b.box('plain', 0x2d6443, 10.6, 2.5, -1.5, 3.4, 1.4, 5.6)
  b.box('plain', 0x29245e, 10.4, 2.4, -10.2, 3.1, 1.3, 3.6)
  b.box('plain', 0xa22820, 0, 3.6, -17.6, 8.6, 1.6, 4.6)
}

registerProp('noelville-fair-ground', buildNoelvilleFair)
