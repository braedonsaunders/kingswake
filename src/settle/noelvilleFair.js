// Bespoke 1-metre-standard WebGPU PBR architecture, cloth tents, rideable
// 8-animal carousel, playable Ring Toss & High-Striker games, 3 silly midway
// vignettes, soft native WebGPU lantern glows & evening pools, and 64-person
// throng crowd for Noelville Travelling Fair (Highway 535). Pure Three.js PBR.
import * as T from 'three'
import { registerProp } from './registry.js'
import {
  addPart, mergeParts, beamGeo, onKitClose,
  sharedTimberMaterial, sharedPaintedWoodMaterial, sharedMetalMaterial,
  addCastBellParts
} from '../wonders/stopArt.js'
import { burning } from '../flames.js'
import { seeded } from '../../shared/rules.js'
import { hourOf } from '../../shared/settle/kit.js'
import { spin } from '../../shared/wonders.js'
import { fairWatch, fairLife } from '../../shared/fairLife.js'
import { ringTossWave, strikerWave } from '../../shared/fairGames.js'
import { outfit } from '../wardrobe.js'
import { clips } from '../throng.js'

const { PI, sin, cos, abs, min, max, hypot, atan2, pow } = Math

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

function addSphere(parts, r, sx, sy, sz, cx, cy, cz, col, segs = 10, rx = 0, ry = 0, rz = 0) {
  const g = new T.SphereGeometry(r, segs, max(6, segs - 2))
  if (sx !== 1 || sy !== 1 || sz !== 1) g.scale(sx, sy, sz)
  if (rx) g.rotateX(rx)
  if (rz) g.rotateZ(rz)
  if (ry) g.rotateY(ry)
  g.translate(cx, cy, cz)
  addPart(parts, g, col)
}

// ---------------------------------------------------------------------------
// 1. SITE-MAPPED 1024x1024 FAIRGROUND TERRAIN TEXTURE (1 DRAW CALL!)
//    Feathered irregular clearing border, trampled grass islands, twin wagon
//    wheel tracks, worn bare walking lines, sawdust round the High-Striker,
//    thick golden straw at Barnabe's pig pen & hay bales, damp puddle rims!
// ---------------------------------------------------------------------------
let _midwayGroundMat = null
function sharedMidwayGroundMaterial() {
  if (_midwayGroundMat) return _midwayGroundMat
  const W = 1024, H = 1024
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')
  const rng = makeRng(7711)

  // Map fair-local (lx in [-27, +27], lz in [-31, +31]) -> canvas pixel (px, py)
  const px = lx => ((lx + 27) / 54) * W
  const py = lz => ((lz + 31) / 62) * H
  const rxS = m => (m / 54) * W
  const ryS = m => (m / 62) * H

  // A. Organic feathered fairground earth footprint (melts into surrounding meadow!)
  const blobs = [
    [0, 2, 23.5, 24.5, 0.96],
    [0, 24.5, 11.5, 7.5, 0.92],   // Highway 535 road entrance apron
    [-14, -4, 11.5, 14.5, 0.88],  // West fairhouse & pie-boy yard
    [14.5, -2, 11.5, 15.0, 0.88], // East livestock & forge yard
    [0, -14.5, 15.0, 10.5, 0.92], // Evening dance & stage lawn
    [-19, -14, 9.5, 9.5, 0.78],   // NW barn edge
    [19.5, -14, 9.5, 9.5, 0.78],  // NE barn edge
    [15, 20.5, 9.0, 7.5, 0.80]    // Hitching rail verge
  ]
  for (const [bx, bz, rx, rz, alpha] of blobs) {
    const cx = px(bx), cy = py(bz), rad = max(rxS(rx), ryS(rz))
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(rxS(rx) / rad, ryS(rz) / rad)
    const g = ctx.createRadialGradient(0, 0, rad * 0.42, 0, 0, rad)
    g.addColorStop(0, `rgba(116,91,66,${alpha})`)
    g.addColorStop(0.74, `rgba(110,87,62,${(alpha * 0.86).toFixed(2)})`)
    g.addColorStop(0.92, `rgba(98,84,56,${(alpha * 0.36).toFixed(2)})`)
    g.addColorStop(1, 'rgba(92,84,52,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(0, 0, rad, 0, PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // Keep subsequent earth/detail strokes strictly inside the feathered clearing alpha!
  ctx.globalCompositeOperation = 'source-atop'

  // B. Organic variegated loam, clay & dusty sandy patches (breaks up uniformity!)
  for (let i = 0; i < 620; i++) {
    const x = rng() * W, y = rng() * H
    const rx = 18 + rng() * 64, ry = 14 + rng() * 52
    const pick = rng()
    ctx.fillStyle = pick < 0.34
      ? 'rgba(84,64,45,0.22)'
      : pick < 0.68
        ? 'rgba(138,111,80,0.19)'
        : 'rgba(98,79,56,0.20)'
    ctx.beginPath()
    ctx.ellipse(x, y, rx, ry, rng() * PI, 0, PI * 2)
    ctx.fill()
  }

  // C. TRAMPLED GRASS ISLANDS (olive & moss turf poking up in low-traffic pockets!)
  const grassIslands = [
    // Perimeter & between-tent grassy pockets
    [-20.5, 17.5, 5.2, 4.4], [20.5, 16.5, 5.0, 4.2],
    [-19.5, 4.0, 4.8, 5.6],  [19.5, 6.2, 4.6, 5.2],
    [-18.8, -10.5, 4.4, 4.8], [18.5, -10.5, 4.6, 4.8],
    [-12.2, 16.8, 3.6, 3.0], [12.4, 16.6, 3.8, 3.0],
    [-13.0, 4.8, 3.4, 2.8],  [13.4, 4.8, 3.6, 3.0],
    [-13.8, -7.2, 3.0, 2.4], [13.8, -6.5, 3.2, 2.6],
    [-7.8, -16.8, 3.8, 3.0], [8.2, -16.8, 3.8, 3.0],
    // Small surviving trampled-grass tufts near the midway edges & between stalls!
    [-3.6, 13.4, 2.3, 1.8],  [3.8, 7.6, 2.1, 1.7],
    [-4.8, 4.2, 2.0, 1.6],   [4.7, -6.8, 2.2, 1.8],
    [-5.0, -7.4, 2.0, 1.6],  [-9.8, 22.8, 4.2, 3.2],
    [9.8, 22.8, 4.2, 3.2],   [0, -23.5, 9.5, 3.6]
  ]
  for (const [gx, gz, rx, rz] of grassIslands) {
    const cx = px(gx), cy = py(gz)
    // Soft multi-lobe olive turf base
    for (let k = 0; k < 4; k++) {
      const ox = cx + (rng() - 0.5) * rxS(rx) * 0.7
      const oy = cy + (rng() - 0.5) * ryS(rz) * 0.7
      const rr = rxS(rx) * (0.45 + rng() * 0.45)
      const g = ctx.createRadialGradient(ox, oy, rr * 0.12, ox, oy, rr)
      g.addColorStop(0, 'rgba(84,100,48,0.68)')
      g.addColorStop(0.55, 'rgba(94,102,54,0.38)')
      g.addColorStop(1, 'rgba(96,94,54,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(ox, oy, rr, 0, PI * 2)
      ctx.fill()
    }
    // Fine crushed grass blades inside the island
    ctx.lineWidth = 1.1
    for (let b = 0; b < 55; b++) {
      const a = rng() * PI * 2, d = Math.sqrt(rng())
      const bx = cx + cos(a) * rxS(rx) * 0.8 * d
      const by = cy + sin(a) * ryS(rz) * 0.8 * d
      const ba = rng() * PI, bl = 3 + rng() * 6
      ctx.strokeStyle = rng() < 0.55 ? 'rgba(68,86,38,0.52)' : 'rgba(116,126,64,0.44)'
      ctx.beginPath()
      ctx.moveTo(bx, by)
      ctx.lineTo(bx + cos(ba) * bl, by + sin(ba) * bl)
      ctx.stroke()
    }
  }

  // D. CURVING TWIN WAGON WHEEL TRACKS (entering from Hwy 535, looping round carousel & barns!)
  const drawWagonTrack = (pts, halfGauge = 0.74, alpha = 0.44) => {
    for (const side of [-1, 1]) {
      // Soft dust shoulder outside each rut
      ctx.beginPath()
      for (let i = 0; i < pts.length; i++) {
        const [x0, z0] = pts[i]
        const [xp, zp] = pts[max(0, i - 1)], [xn, zn] = pts[min(pts.length - 1, i + 1)]
        const tx = xn - xp, tz = zn - zp, len = hypot(tx, tz) || 1
        const nx = -tz / len, nz = tx / len
        const wx = px(x0 + nx * side * halfGauge), wz = py(z0 + nz * side * halfGauge)
        if (i === 0) ctx.moveTo(wx, wz); else ctx.lineTo(wx, wz)
      }
      ctx.lineCap = 'round'; ctx.lineJoin = 'round'
      ctx.strokeStyle = `rgba(148,122,90,${(alpha * 0.45).toFixed(2)})`
      ctx.lineWidth = 11
      ctx.stroke()
      // Darker compacted mud/clay wheel rut core
      ctx.strokeStyle = `rgba(62,45,30,${alpha.toFixed(2)})`
      ctx.lineWidth = 5.5
      ctx.stroke()
      ctx.strokeStyle = `rgba(48,34,22,${(alpha * 0.55).toFixed(2)})`
      ctx.lineWidth = 2.4
      ctx.stroke()
    }
  }
  // Main wagon entry curving east around carousel toward barn & hitching rails
  drawWagonTrack([
    [0.0, 30.5], [0.2, 24.5], [0.8, 18.0], [2.4, 13.0], [4.4, 7.5],
    [5.8, 1.5], [5.8, -5.5], [4.8, -11.0], [9.5, -14.5], [16.5, -15.5]
  ], 0.76, 0.46)
  // Secondary supply-wagon spur curving west around carousel toward west barn & fairhouse
  drawWagonTrack([
    [-0.4, 29.0], [-0.8, 22.5], [-2.2, 16.5], [-4.2, 10.5], [-5.4, 3.5],
    [-5.6, -4.5], [-5.2, -10.5], [-10.5, -14.2], [-16.8, -15.2]
  ], 0.74, 0.36)
  // Hitching-rail turnout right inside Highway 535 arch
  drawWagonTrack([
    [1.6, 26.5], [5.5, 24.2], [11.2, 22.4], [16.2, 21.2]
  ], 0.72, 0.38)

  // E. WORN-BARE PACKED BOOT TRAFFIC LANES (centre spine, carousel apron, dance floor)
  const wornSpots = [
    [0, 24.5, 4.4, 6.5], [0, 17.5, 4.8, 8.2], [0, 10.2, 5.2, 7.6], [0, 4.2, 5.8, 4.4],
    [-5.6, -1.5, 3.6, 9.5], [5.6, -1.5, 3.6, 9.5],
    [0, -11.6, 10.5, 6.4], [-5.2, 10.2, 4.2, 2.8], [5.2, 10.6, 4.2, 2.8]
  ]
  for (const [wx, wz, sx, sz] of wornSpots) {
    const cx = px(wx), cy = py(wz), rad = max(rxS(sx), ryS(sz)) * 0.5
    ctx.save()
    ctx.translate(cx, cy)
    ctx.scale(rxS(sx) * 0.5 / rad, ryS(sz) * 0.5 / rad)
    const g = ctx.createRadialGradient(0, 0, rad * 0.1, 0, 0, rad)
    g.addColorStop(0, 'rgba(80,60,42,0.34)')
    g.addColorStop(0.65, 'rgba(92,70,48,0.16)')
    g.addColorStop(1, 'rgba(92,70,48,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(0, 0, rad, 0, PI * 2)
    ctx.fill()
    ctx.restore()
  }

  // F. FRESH PALE SAWDUST CIRCLE AROUND HIGH-STRIKER (+8.8, +10.6) & CAROUSEL CRANK (+2.1, +2.9)!
  const drawSawdust = (sx, sz, radM, count) => {
    const cx = px(sx), cy = py(sz), rPx = rxS(radM)
    const g = ctx.createRadialGradient(cx, cy, rPx * 0.12, cx, cy, rPx)
    g.addColorStop(0, 'rgba(218,186,122,0.78)')
    g.addColorStop(0.58, 'rgba(206,172,110,0.48)')
    g.addColorStop(0.85, 'rgba(182,148,92,0.18)')
    g.addColorStop(1, 'rgba(170,136,84,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(cx, cy, rPx, 0, PI * 2)
    ctx.fill()
    for (let i = 0; i < count; i++) {
      const a = rng() * PI * 2, d = pow(rng(), 0.65) * rPx * 0.96
      const x = cx + cos(a) * d, y = cy + sin(a) * d
      const al = max(0, min(1, 1.08 - d / rPx)) * (0.45 + rng() * 0.45)
      ctx.fillStyle = rng() < 0.5
        ? `rgba(236,208,146,${al.toFixed(2)})`
        : `rgba(194,158,96,${al.toFixed(2)})`
      const szP = 1.1 + rng() * 2.1
      ctx.fillRect(x, y, szP, szP * (0.6 + rng() * 0.8))
    }
  }
  drawSawdust(8.2, 10.6, 3.3, 620)  // Thick pale sawdust ring around High-Striker mallet pad!
  drawSawdust(2.1, 2.9, 1.8, 180)   // Smaller sawdust scatter by carousel hand-crank

  // G. PATCHY FINE GOLDEN STRAW BEDDING (thick at Barnabe's pen & bales, ZERO on walking lanes!)
  const drawStraw = (sx, sz, radX, radZ, blades) => {
    const cx = px(sx), cy = py(sz), rxP = rxS(radX), ryP = ryS(radZ)
    for (let b = 0; b < 5; b++) {
      const ox = cx + (rng() - 0.5) * rxP * 0.6, oy = cy + (rng() - 0.5) * ryP * 0.6
      const r = max(rxP, ryP) * (0.45 + rng() * 0.35)
      const g = ctx.createRadialGradient(ox, oy, r * 0.1, ox, oy, r)
      g.addColorStop(0, 'rgba(188,150,72,0.50)')
      g.addColorStop(0.65, 'rgba(168,132,62,0.22)')
      g.addColorStop(1, 'rgba(150,116,54,0)')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(ox, oy, r, 0, PI * 2)
      ctx.fill()
    }
    for (let i = 0; i < blades; i++) {
      const a = rng() * PI * 2, d = pow(rng(), 0.72)
      const x = cx + cos(a) * rxP * d, y = cy + sin(a) * ryP * d
      const al = max(0, min(1, 1.12 - d)) * (0.45 + rng() * 0.45)
      const len = 3 + rng() * 6.5, ang = rng() * PI
      ctx.strokeStyle = rng() < 0.48
        ? `rgba(228,194,108,${al.toFixed(2)})`
        : rng() < 0.82
          ? `rgba(198,160,78,${al.toFixed(2)})`
          : `rgba(148,112,48,${al.toFixed(2)})`
      ctx.lineWidth = 0.75 + rng() * 0.75
      ctx.beginPath()
      ctx.moveTo(x - cos(ang) * len * 0.5, y - sin(ang) * len * 0.5)
      ctx.lineTo(x + cos(ang) * len * 0.5, y + sin(ang) * len * 0.5)
      ctx.stroke()
    }
  }
  drawStraw(9.3, -1.5, 3.0, 3.2, 850)   // Barnabe's deep straw bedding pen
  drawStraw(7.2, -1.5, 1.4, 2.2, 220)   // Spilled straw right under Barnabe's front fence
  drawStraw(11.2, 1.8, 1.8, 1.6, 180)   // Bale stacks & stall skirts
  drawStraw(10.8, -4.8, 1.8, 1.6, 180)
  drawStraw(-11.6, 13.8, 1.8, 1.6, 170)
  drawStraw(-11.8, -5.8, 2.0, 1.8, 180)
  drawStraw(11.2, 13.6, 1.8, 1.6, 170)
  drawStraw(-5.0, 9.0, 1.3, 1.2, 95)    // Spilled straw tuft under the giant prize turnip
  drawStraw(16.2, 21.4, 2.6, 2.1, 210)  // Hitching rail straw
  drawStraw(21.5, -14.8, 2.8, 2.4, 220) // Edge barn straw

  // H. DAMP DARK MUD COLLARS AROUND THE TWO RAINWATER PUDDLE DIPS
  for (const [mx, mz, mr] of [[3.0, 13.2, 2.3], [-3.2, 18.0, 1.85]]) {
    const cx = px(mx), cy = py(mz), rPx = rxS(mr)
    const g = ctx.createRadialGradient(cx, cy, rPx * 0.25, cx, cy, rPx)
    g.addColorStop(0, 'rgba(42,30,19,0.72)')
    g.addColorStop(0.65, 'rgba(54,39,25,0.42)')
    g.addColorStop(1, 'rgba(66,48,32,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(cx, cy, rPx, 0, PI * 2)
    ctx.fill()
  }

  // I. Fine gritty soil pebbles & dust speckle across the clearing
  for (let i = 0; i < 3600; i++) {
    const x = rng() * W, y = rng() * H
    const r = 0.8 + rng() * 1.4
    ctx.fillStyle = rng() < 0.5 ? 'rgba(48,35,24,0.26)' : 'rgba(158,134,104,0.22)'
    ctx.fillRect(x, y, r, r)
  }

  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  _midwayGroundMat = new T.MeshStandardMaterial({
    map: tex,
    transparent: true,
    alphaTest: 0.02,
    depthWrite: true,
    roughness: 0.95,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1
  })
  return _midwayGroundMat
}

// Glossy reflective rainwater puddle material (1 draw call for both wagon-rut puddles!)
let _puddleMat = null
function sharedPuddleMaterial() {
  if (_puddleMat) return _puddleMat
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')
  // Irregular multi-lobe wagon-rut rainwater puddle (dark muddy rim + subtle reflective water core)
  const lobes = [
    [64, 64, 42, 48], [52, 42, 26, 30], [74, 86, 28, 30], [78, 56, 22, 24], [50, 78, 22, 24]
  ]
  for (const [lx, ly, rx, ry] of lobes) {
    ctx.save()
    ctx.translate(lx, ly)
    ctx.scale(1, ry / rx)
    const g = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx)
    g.addColorStop(0, 'rgba(44,48,50,0.78)')
    g.addColorStop(0.55, 'rgba(46,44,38,0.62)')
    g.addColorStop(0.82, 'rgba(48,36,24,0.34)')
    g.addColorStop(1, 'rgba(48,36,24,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(0, 0, rx, 0, PI * 2)
    ctx.fill()
    ctx.restore()
  }
  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  _puddleMat = new T.MeshStandardMaterial({
    map: tex,
    transparent: true,
    depthWrite: false,
    roughness: 0.10,
    metalness: 0.18,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2
  })
  return _puddleMat
}

// Warm golden radial lantern light-pool texture for evening ground pools!
let _lightPoolTex = null
function sharedLightPoolTexture() {
  if (_lightPoolTex) return _lightPoolTex
  const c = document.createElement('canvas')
  c.width = c.height = 256
  const ctx = c.getContext('2d')
  const g = ctx.createRadialGradient(128, 128, 4, 128, 128, 106)
  g.addColorStop(0, 'rgba(255,214,128,0.88)')
  g.addColorStop(0.30, 'rgba(255,178,80,0.48)')
  g.addColorStop(0.62, 'rgba(235,136,44,0.12)')
  g.addColorStop(0.88, 'rgba(215,108,26,0.02)')
  g.addColorStop(1, 'rgba(210,104,24,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 256, 256)
  _lightPoolTex = new T.CanvasTexture(c)
  _lightPoolTex.colorSpace = T.SRGBColorSpace
  return _lightPoolTex
}

// Subtle woven canvas texture so cloth tents read unmistakably as fabric!
let _carvedMat = null
function sharedCarvedMaterial() {
  if (_carvedMat) return _carvedMat
  _carvedMat = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.46,
    metalness: 0.04
  })
  return _carvedMat
}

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
// 2. SHARED SIGNBOARD ATLAS (ALL 12 FAIR SIGNS IN 1 MATERIAL & 1 DRAW CALL!)
// ---------------------------------------------------------------------------
function buildSignAtlasMesh(signSpecs) {
  const cols = 3, rows = 4
  const cellW = 340, cellH = 256
  const W = cols * cellW, H = rows * cellH
  const c = document.createElement('canvas')
  c.width = W; c.height = H
  const ctx = c.getContext('2d')
  ctx.fillStyle = '#3b2b1d'
  ctx.fillRect(0, 0, W, H)

  const geos = []
  for (let idx = 0; idx < signSpecs.length; idx++) {
    const sp = signSpecs[idx]
    const col = idx % cols, row = Math.floor(idx / cols)
    const ox = col * cellW, oy = row * cellH
    const rng = makeRng(1901 + idx * 97)

    // Painted weathered timber board background
    ctx.fillStyle = sp.slate ? '#25292d' : '#3a2b1e'
    ctx.fillRect(ox + 2, oy + 2, cellW - 4, cellH - 4)
    for (let y = 8; y < cellH - 8; y += 3) {
      ctx.fillStyle = rng() < 0.5 ? 'rgba(255,235,200,0.03)' : 'rgba(0,0,0,0.08)'
      ctx.fillRect(ox + 6, oy + y, cellW - 12, 2)
    }
    // Warm cream/gilt inner painted border
    ctx.strokeStyle = sp.slate ? '#cfd5d8' : '#e2be68'
    ctx.lineWidth = 4
    ctx.strokeRect(ox + 12, oy + 12, cellW - 24, cellH - 24)
    ctx.strokeStyle = sp.slate ? 'rgba(220,226,230,0.38)' : 'rgba(226,190,104,0.42)'
    ctx.lineWidth = 1.5
    ctx.strokeRect(ox + 19, oy + 19, cellW - 38, cellH - 38)

    // Crisp aspect-corrected main headline + sub-line (zero horizontal stretch!)
    const boardAspect = max(1.2, sp.w / max(0.2, sp.h))
    const cellAspect = cellW / cellH
    const squashX = min(1, cellAspect / boardAspect)
    ctx.save()
    ctx.translate(ox + cellW * 0.5, oy + cellH * 0.5)
    ctx.scale(squashX, 1)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = sp.slate ? '#f2f4f0' : '#f7ead0'
    const availW = (cellW - 56) / squashX
    let mainSize = 68
    ctx.font = `700 ${mainSize}px Georgia, serif`
    while (mainSize > 24 && ctx.measureText(sp.title).width > availW) {
      mainSize -= 2
      ctx.font = `700 ${mainSize}px Georgia, serif`
    }
    ctx.fillText(sp.title, 0, sp.sub ? -cellH * 0.11 : 0)
    if (sp.sub) {
      let subSize = 36
      ctx.font = `600 ${subSize}px Georgia, serif`
      while (subSize > 16 && ctx.measureText(sp.sub).width > availW) {
        subSize -= 1
        ctx.font = `600 ${subSize}px Georgia, serif`
      }
      ctx.fillStyle = sp.slate ? '#d8e0d6' : '#e8c26b'
      ctx.fillText(sp.sub, 0, cellH * 0.21)
    }
    ctx.restore()

    // Build 3D signboard box with exact atlas UVs on all outward faces!
    // Convention: faceAxis='z' => board spans X (w) x Y (h) x Z (thick), readable from +Z/-Z
    //             faceAxis='x' => board spans Z (w) x Y (h) x X (thick), readable from +X/-X
    const u0 = (ox + 4) / W, u1 = (ox + cellW - 4) / W
    const v1 = 1 - (oy + 4) / H, v0 = 1 - (oy + cellH - 4) / H
    const edgeU = (ox + 3) / W, edgeV = 1 - (oy + 3) / H
    const bx = sp.faceAxis === 'z' ? sp.w : sp.thick
    const bz = sp.faceAxis === 'z' ? sp.thick : sp.w
    const g = new T.BoxGeometry(bx, sp.h, bz)
    const uv = g.attributes.uv
    // BoxGeometry face groups: 0:+x, 1:-x, 2:+y, 3:-y, 4:+z, 5:-z (4 verts each)
    const setFaceUV = (faceIdx, flipU = false) => {
      const base = faceIdx * 4
      const a = flipU ? u1 : u0, b = flipU ? u0 : u1
      uv.setXY(base + 0, a, v1)
      uv.setXY(base + 1, b, v1)
      uv.setXY(base + 2, a, v0)
      uv.setXY(base + 3, b, v0)
    }
    const collapseEdge = faceIdx => {
      const base = faceIdx * 4
      for (let k = 0; k < 4; k++) uv.setXY(base + k, edgeU, edgeV)
    }
    if (sp.faceAxis === 'z') {
      collapseEdge(0); collapseEdge(1); collapseEdge(2); collapseEdge(3)
      setFaceUV(4, false); setFaceUV(5, false)
    } else {
      setFaceUV(0, false); setFaceUV(1, false)
      collapseEdge(2); collapseEdge(3); collapseEdge(4); collapseEdge(5)
    }
    if (sp.yaw) g.rotateY(sp.yaw)
    g.translate(sp.x, sp.y, sp.z)
    geos.push(g)
  }

  // Merge non-indexed geometries preserving UVs & normals into 1 single draw call!
  const posArr = [], normArr = [], uvArr = []
  for (const g of geos) {
    const ng = g.index ? g.toNonIndexed() : g
    const p = ng.attributes.position, n = ng.attributes.normal, u = ng.attributes.uv
    for (let i = 0; i < p.count; i++) {
      posArr.push(p.getX(i), p.getY(i), p.getZ(i))
      normArr.push(n.getX(i), n.getY(i), n.getZ(i))
      uvArr.push(u.getX(i), u.getY(i))
    }
    if (ng !== g) ng.dispose()
    g.dispose()
  }
  const merged = new T.BufferGeometry()
  merged.setAttribute('position', new T.Float32BufferAttribute(posArr, 3))
  merged.setAttribute('normal', new T.Float32BufferAttribute(normArr, 3))
  merged.setAttribute('uv', new T.Float32BufferAttribute(uvArr, 2))

  const tex = new T.CanvasTexture(c)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  const mat = new T.MeshStandardMaterial({ map: tex, roughness: 0.78, metalness: 0.04 })
  const mesh = new T.Mesh(merged, mat)
  mesh.name = 'Noelville Signboard Atlas'
  mesh.castShadow = false
  mesh.receiveShadow = true
  return { mesh, disposables: [merged, mat, tex] }
}

// ---------------------------------------------------------------------------
// 3. REAL 3D FLUTED PIE HELPER (Lattice crust, crimped rim, deep pewter tin!)
// ---------------------------------------------------------------------------
function addPie(mParts, pParts, cx, yBot, cz, { kind = 'blueberry', eaten = 'whole', rotY = 0, tiltX = 0, tiltZ = 0 } = {}) {
  const localM = [], localP = []
  const tinCol = 0x8d949b
  const fillCol = kind === 'apple' ? 0x943d18 : 0x2b1448
  const crustCol = 0xd29448
  const crimpCol = 0xdda254

  // Flared brushed-pewter pie pan + rolled metal rim lip
  const pan = new T.CylinderGeometry(0.205, 0.145, 0.056, 16)
  pan.translate(0, 0.028, 0)
  addPart(localM, pan, tinCol)
  const rim = new T.TorusGeometry(0.206, 0.011, 6, 16)
  rim.rotateX(PI / 2)
  rim.translate(0, 0.055, 0)
  addPart(localM, rim, 0x9da4ab)

  if (eaten === 'empty') {
    // Recessed brushed-pewter pan interior + rich glossy purple berry jam smears + flaky crust crumbs!
    const inner = new T.CylinderGeometry(0.175, 0.175, 0.004, 14)
    inner.translate(0, 0.057, 0)
    addPart(localM, inner, 0x6f767d)
    const sm1 = new T.CylinderGeometry(0.105, 0.105, 0.008, 10)
    sm1.scale(1.18, 1, 0.82)
    sm1.translate(0.02, 0.061, -0.01)
    addPart(localP, sm1, fillCol)
    const sm2 = new T.CylinderGeometry(0.068, 0.068, 0.008, 8)
    sm2.translate(-0.055, 0.061, 0.045)
    addPart(localP, sm2, 0x3d1c64)
    for (let cr = 0; cr < 5; cr++) {
      const ca = cr * 1.35 + 0.3
      const crGeo = new T.BoxGeometry(0.044, 0.022, 0.028)
      crGeo.rotateY(ca)
      crGeo.translate(cos(ca) * 0.135, 0.064, sin(ca) * 0.135)
      addPart(localP, crGeo, crustCol)
    }
  } else if (eaten === 'half') {
    // Cutaway half-eaten pie (220 deg wedge!) with oozing blueberry filling & lattice!
    const arc = PI * 1.25
    const fill = new T.CylinderGeometry(0.18, 0.145, 0.052, 12, 1, false, 0, arc)
    fill.translate(0, 0.056, 0)
    addPart(localP, fill, fillCol)
    // Glossy berry ooze pooling into the missing half!
    const ooze = new T.SphereGeometry(0.065, 8, 6)
    ooze.scale(1.3, 0.25, 1.0)
    ooze.translate(-0.05, 0.038, -0.04)
    addPart(localP, ooze, 0x3c1866)
    // Crimped golden crust bumps along the surviving arc
    for (let k = 0; k <= 8; k++) {
      const a = (k / 8) * arc
      const bump = new T.SphereGeometry(0.026, 6, 5)
      bump.scale(1.2, 0.85, 0.9)
      bump.translate(sin(a) * 0.186, 0.078, cos(a) * 0.186)
      addPart(localP, bump, crimpCol)
    }
    // Partial golden lattice strips over the remaining pie half
    for (let l = -1; l <= 1; l++) {
      const st = new T.BoxGeometry(0.16, 0.015, 0.026)
      st.translate(0.06, 0.088, l * 0.058)
      addPart(localP, st, crustCol)
    }
    // Fork stuck at a jaunty angle into the remaining slice!
    const fk = new T.CylinderGeometry(0.007, 0.007, 0.21, 5)
    fk.rotateZ(-0.55)
    fk.translate(0.11, 0.14, 0.02)
    addPart(localM, fk, 0xbec5cc)
  } else {
    // Whole delicious mounded pie with 12 crimped golden crust flutes & woven lattice top!
    const fill = new T.SphereGeometry(0.185, 14, 8, 0, PI * 2, 0, PI * 0.5)
    fill.scale(1, 0.34, 1)
    fill.translate(0, 0.052, 0)
    addPart(localP, fill, fillCol)
    // 12 sculpted golden scalloped crust crimps around the tin rim
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * PI * 2
      const bump = new T.SphereGeometry(0.028, 6, 5)
      bump.scale(1.2, 0.82, 0.92)
      bump.translate(cos(a) * 0.188, 0.072, sin(a) * 0.188)
      addPart(localP, bump, crimpCol)
    }
    // Woven golden lattice pastry strips (4 x 4 criss-cross arched softly over filling!)
    for (let s = -1.5; s <= 1.5; s += 1) {
      const off = s * 0.072
      const len = 2 * Math.sqrt(max(0.004, 0.175 * 0.175 - off * off))
      const rise = 0.106 - abs(s) * 0.008
      const barA = new T.BoxGeometry(len, 0.015, 0.024)
      barA.translate(0, rise, off)
      addPart(localP, barA, crustCol)
      const barB = new T.BoxGeometry(0.024, 0.015, len)
      barB.translate(off, rise + 0.008, 0)
      addPart(localP, barB, crimpCol)
    }
  }

  const place = (src, dst) => {
    for (const part of src) {
      if (tiltX) part.rotateX(tiltX)
      if (tiltZ) part.rotateZ(tiltZ)
      if (rotY) part.rotateY(rotY)
      part.translate(cx, yBot, cz)
      dst.push(part)
    }
  }
  place(localM, mParts)
  place(localP, pParts)
}

// ---------------------------------------------------------------------------
// 4. REAL DRAPED CLOTH TENT BUILDER (Shared draws + signboards in 1 atlas!)
// ---------------------------------------------------------------------------
function addClothTent(
  wParts, clothParts, mParts, lanternPos, poolPos, signSpecs,
  { cx, cz, w, d, wallH = 2.35, ridgeH = 3.55, yaw = 0, stripeA = 0xa82a22, stripeB = 0xf0e4cc, openFront = true, openSides = false, signText = null, signSub = null }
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

  // 1. Slim rounded ash tent poles, ridge beam, tensioned guy ropes & oak pegs
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      addPart(wParts, beamGeo(pt(sx * (hw - 0.08), 0, sz * (hd - 0.08)), pt(sx * (hw - 0.08), wallH + 0.06, sz * (hd - 0.08)), 0.048, 0.044, 6), 0x866748)
      const gx = sx * (hw + 1.15), gz = sz * (hd + 0.92)
      addPart(wParts, beamGeo(pt(sx * (hw + 0.08), wallH - 0.02, sz * (hd + 0.02)), pt(gx, 0.14, gz), 0.012, 0.012, 5), 0xc9b48a)
      addPart(wParts, beamGeo(pt(gx - sx * 0.08, 0.0, gz - sz * 0.06), pt(gx + sx * 0.09, 0.34, gz + sz * 0.07), 0.028, 0.022, 5), 0x6f5136)
    }
    addPart(wParts, beamGeo(pt(sx * (hw - 0.06), wallH, -hd), pt(sx * (hw - 0.06), wallH, hd), 0.036, 0.036, 5), 0x8a6c4c)
  }
  for (const sz of [-1, 1]) {
    addPart(wParts, beamGeo(pt(0, wallH - 0.05, sz * (hd - 0.08)), pt(0, ridgeH + 0.52, sz * (hd - 0.08)), 0.05, 0.034, 6), 0x8c6d4d)
    const tip = new T.SphereGeometry(0.065, 7, 6)
    const tp = pt(0, ridgeH + 0.55, sz * (hd - 0.08))
    tip.translate(tp[0], tp[1], tp[2])
    addPart(mParts, tip, 0xd8ac48)
  }
  addPart(wParts, beamGeo(pt(0, ridgeH, -hd - 0.06), pt(0, ridgeH, hd + 0.06), 0.044, 0.044, 6), 0x907050)

  // 2. Sagging catenary striped canvas roof + scalloped valance tongues
  const nStripes = max(6, Math.round(d / 0.68))
  const nU = 5
  const eaveOver = 0.24
  for (let i = 0; i < nStripes; i++) {
    const z0 = -hd - 0.12 + (i / nStripes) * (d + 0.24)
    const z1 = -hd - 0.12 + ((i + 1) / nStripes) * (d + 0.24)
    const col = i % 2 === 0 ? stripeA : stripeB
    const zSag = z => -0.09 * max(0, 1 - pow(z / (hd + 0.12), 2))
    for (const side of [-1, 1]) {
      for (let u = 0; u < nU; u++) {
        const t0 = u / nU, t1 = (u + 1) / nU
        const x0 = side * (hw + eaveOver) * t0
        const x1 = side * (hw + eaveOver) * t1
        const yAt = (t, z) => {
          const base = ridgeH + (wallH - 0.08 - ridgeH) * t
          const catenary = -0.22 * sin(PI * t)
          const ripple = 0.024 * sin((z + hd) * 3.8) * sin(PI * t)
          return base + catenary + zSag(z) * (1 - 0.55 * t) + ripple
        }
        const a = pt(x0, yAt(t0, z0), z0), b = pt(x1, yAt(t1, z0), z0)
        const c = pt(x1, yAt(t1, z1), z1), dPt = pt(x0, yAt(t0, z1), z1)
        if (side > 0) addCQuad(a, b, c, dPt, col)
        else addCQuad(a, dPt, c, b, col)
      }
    }
    const zMid = (z0 + z1) * 0.5
    for (const side of [-1, 1]) {
      const ex = side * (hw + eaveOver)
      const pL = pt(ex, wallH - 0.06, z0), pR = pt(ex, wallH - 0.06, z1)
      const pBL = pt(ex + side * 0.05, wallH - 0.34, z0 + (z1 - z0) * 0.16)
      const pBM = pt(ex + side * 0.062, wallH - 0.48, zMid)
      const pBR = pt(ex + side * 0.05, wallH - 0.34, z1 - (z1 - z0) * 0.16)
      addCQuad(pL, pBL, pBM, pR, col)
      addCQuad(pR, pBM, pBR, pL, col)
    }
  }

  // Front & back gable valance scallops
  const nGable = 6
  for (const sz of [-1, 1]) {
    const gz = sz * (hd + 0.12)
    for (let k = 0; k < nGable; k++) {
      const f0 = -1 + (k / nGable) * 2, f1 = -1 + ((k + 1) / nGable) * 2
      const x0 = f0 * (hw + eaveOver), x1 = f1 * (hw + eaveOver)
      const y0 = ridgeH - (ridgeH - wallH + 0.08) * abs(f0) - 0.18 * sin(PI * abs(f0))
      const y1 = ridgeH - (ridgeH - wallH + 0.08) * abs(f1) - 0.18 * sin(PI * abs(f1))
      addCQuad(
        pt(x0, y0, gz), pt(x1, y1, gz),
        pt(x1, y1 - 0.32, gz + sz * 0.04), pt(x0, y0 - 0.32, gz + sz * 0.04),
        k % 2 === 0 ? stripeA : stripeB
      )
    }
  }

  // 3. Pleated tied-back cloth curtains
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
        const y0 = hTop + (hBot - hTop) * t0, y1 = hTop + (hBot - hTop) * t1
        const cinch = t => tieBack ? (0.45 + 0.55 * pow(t - 0.52, 2) * 3.2) : 1.0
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

  buildPleatedCurtain(-hw + 0.08, -hd + 0.08, -hw + 0.08, hd - 0.08, wallH - 0.06, 0.06, 8, stripeA, stripeB, false)
  if (openFront) {
    buildPleatedCurtain(hw - 0.08, -hd + 0.08, hw - 0.08, -hd * 0.25, wallH - 0.06, 0.08, 3, stripeA, stripeB, true)
    buildPleatedCurtain(hw - 0.08, hd - 0.08, hw - 0.08, hd * 0.25, wallH - 0.06, 0.08, 3, stripeB, stripeA, true)
  }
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

  lanternPos.push(pt(0.15, wallH + 0.28, 0), pt(hw + 0.18, wallH - 0.22, 0))
  const pp = pt(hw * 0.45, 0.03, 0)
  poolPos.push([pp[0], pp[2], max(w, d) * 0.72])

  // Queue signboard into the single shared atlas instead of spawning a separate Mesh!
  if (signText && signSpecs) {
    const sw = min(d * 0.68, 3.0)
    const sp = pt(hw + 0.18, wallH + 0.16, 0)
    signSpecs.push({
      title: signText, sub: signSub || '',
      x: sp[0], y: sp[1], z: sp[2], yaw, w: sw, h: 0.56, thick: 0.06, faceAxis: 'x'
    })
  }
}

// ---------------------------------------------------------------------------
// 5. SCULPTED CLOSE-UP CAROUSEL ANIMALS (Appended into 2 shared rocker batches!)
//    Real arched horse necks, sculpted heads, flowing manes, ornate saddles &
//    fringed saddlecloths, articulated prancing legs, proud pig, gilded stag!
// ---------------------------------------------------------------------------
function appendCarouselAnimal(dstP, dstM, type, coatCol, saddleCol, posX, posZ, yaw) {
  const p = [], m = []
  const darkTrim = 0x241d18
  const gold = 0xdfb24c

  if (type === 'pig') {
    // PROUD CARVED FAIRGROUND PIG MOUNT (plump contoured body, snout, folded ears, royal saddle!)
    // Sculpted arched ribcage, rounded shoulders, plump ham
    addSphere(p, 0.33, 0.98, 0.94, 1.38, 0, 1.18, 0.04, 0xf2b5a8, 12)
    addSphere(p, 0.27, 0.96, 0.92, 1.12, 0, 1.20, 0.34, 0xf5bfb3, 10) // proud chest
    addSphere(p, 0.29, 0.96, 0.90, 1.10, 0, 1.17, -0.32, 0xeba99c, 10) // plump rump
    // Heavy jowls, sloping brow & upturned flat disc snout with two dark nostrils
    addSphere(p, 0.22, 0.96, 0.92, 1.04, 0, 1.28, 0.56, 0xf6c2b6, 10)
    addSphere(p, 0.14, 1.15, 0.78, 0.85, 0, 1.18, 0.62, 0xf0afa2, 8) // plump cheek jowls
    addCyl(p, 0.105, 0.125, 0.16, 12, 0, 1.15, 0.75, 0xe49285, PI / 2 - 0.18)
    for (const sx of [-0.042, 0.042]) {
      addSphere(p, 0.022, 1, 1.2, 0.6, sx, 1.27, 0.83, 0x542622, 6) // nostrils
      addSphere(p, 0.026, 1, 1, 0.8, sx * 3.1, 1.35, 0.69, 0x1e1a18, 6) // bright eyes
    }
    // Expressive folded pig ears (tilted forward proudly!)
    for (const sx of [-1, 1]) {
      addSphere(p, 0.09, 0.36, 1.1, 0.85, sx * 0.16, 1.46, 0.54, 0xea9e90, 7, 0.35, sx * 0.25, -sx * 0.55)
    }
    // Curly corkscrew tail
    const tail = new T.TorusGeometry(0.068, 0.018, 6, 12, PI * 1.65)
    tail.translate(0, 1.24, -0.62)
    addPart(p, tail, 0xe49688)
    // Royal-blue scalloped carousel saddlecloth with gold braid + breastplate rosette
    addBox(p, 0.54, 0.34, 0.48, 0, 1.14, 0.0, 0x20487c)
    addBox(m, 0.56, 0.05, 0.50, 0, 1.13, 0.0, gold)
    addBox(p, 0.36, 0.10, 0.38, 0, 1.47, 0.0, 0x5c361e)
    addCyl(p, 0.11, 0.11, 0.035, 12, 0, 1.12, 0.50, 0x1e4e94, PI / 2) // breast rosette
    addCyl(m, 0.055, 0.055, 0.045, 10, 0, 1.12, 0.51, gold, PI / 2)
    // Articulated trotting pig legs with dark cloven hooves!
    const pLegs = [
      [-0.18, 0.32, -0.20, 0.46, 0.84, 0.62], [0.18, 0.32, 0.20, 0.26, 0.80, 0.56],
      [-0.18, -0.32, -0.20, -0.48, 0.80, 0.56], [0.18, -0.32, 0.20, -0.36, 0.84, 0.62]
    ]
    for (const [lx, lz, hx, hz, ky, hy] of pLegs) {
      addPart(p, beamGeo([lx, 1.04, lz], [lx, ky, (lz + hz) * 0.5], 0.068, 0.050, 6), 0xeba99d)
      addPart(p, beamGeo([lx, ky, (lz + hz) * 0.5], [lx, hy, hz], 0.048, 0.038, 6), 0xe69f92)
      addCyl(p, 0.042, 0.048, 0.07, 6, lx, hy - 0.05, hz, darkTrim)
    }
  } else if (type === 'stag') {
    // GRACEFUL CARVED NIPISSING STAG (slender contoured body, arched neck, 8-pt gilded antlers!)
    addSphere(p, 0.23, 0.90, 0.95, 1.35, 0, 1.24, 0.26, coatCol, 10)
    addCyl(p, 0.19, 0.21, 0.54, 10, 0, 0.96, -0.02, coatCol, PI / 2)
    addSphere(p, 0.23, 0.90, 0.94, 1.25, 0, 1.24, -0.32, coatCol, 10)
    // Proud curved neck (3 overlapping tapered segments + pale throat ruff)
    addPart(p, beamGeo([0, 1.34, 0.34], [0, 1.66, 0.50], 0.13, 0.105, 8), coatCol)
    addPart(p, beamGeo([0, 1.64, 0.49], [0, 1.94, 0.60], 0.105, 0.082, 8), coatCol)
    addSphere(p, 0.11, 0.85, 1.3, 0.85, 0, 1.46, 0.48, 0xf6efe0, 8) // cream throat ruff
    // Sculpted narrow stag head, dark muzzle, glossy eyes, alert ears
    addSphere(p, 0.11, 0.88, 0.92, 1.25, 0, 1.94, 0.66, coatCol, 9)
    addPart(p, beamGeo([0, 1.92, 0.72], [0, 1.82, 0.96], 0.072, 0.044, 7), coatCol)
    addSphere(p, 0.036, 1.1, 0.85, 0.85, 0, 1.82, 0.98, darkTrim, 6) // dark nose
    for (const sx of [-1, 1]) {
      addSphere(p, 0.022, 1, 1, 0.8, sx * 0.082, 1.96, 0.72, 0x1a1715, 6)
      addSphere(p, 0.055, 0.4, 1.2, 0.6, sx * 0.09, 2.05, 0.60, coatCol, 6, -0.2, 0, -sx * 0.42)
      // 8-point gilded branching antlers
      addPart(m, beamGeo([sx * 0.05, 2.02, 0.63], [sx * 0.25, 2.34, 0.52], 0.022, 0.013, 5), gold)
      addPart(m, beamGeo([sx * 0.14, 2.16, 0.58], [sx * 0.30, 2.26, 0.72], 0.015, 0.009, 5), gold)
      addPart(m, beamGeo([sx * 0.20, 2.24, 0.55], [sx * 0.34, 2.42, 0.56], 0.014, 0.008, 5), gold)
      addPart(m, beamGeo([sx * 0.19, 2.25, 0.55], [sx * 0.15, 2.44, 0.42], 0.014, 0.008, 5), gold)
    }
    // Crimson gold-trimmed saddlecloth & leather saddle
    addBox(p, 0.44, 0.30, 0.48, 0, 1.15, -0.02, saddleCol)
    addBox(m, 0.46, 0.045, 0.50, 0, 1.14, -0.02, gold)
    addBox(p, 0.30, 0.09, 0.36, 0, 1.44, -0.02, 0x5c361e)
    // Articulated bounding legs with dark hooves
    const sLegs = [
      [-0.14, 0.34, 0.56, 0.94, 0.76, 0.66], [0.14, 0.34, 0.48, 0.92, 0.56, 0.58],
      [-0.14, -0.34, -0.56, 0.92, -0.74, 0.58], [0.14, -0.34, -0.44, 0.92, -0.58, 0.64]
    ]
    for (const [lx, lz, kz, ky, hz, hy] of sLegs) {
      addPart(p, beamGeo([lx, 1.18, lz], [lx, ky, kz], 0.048, 0.032, 6), coatCol)
      addPart(p, beamGeo([lx, ky, kz], [lx, hy, hz], 0.030, 0.022, 6), coatCol)
      addCyl(p, 0.026, 0.032, 0.06, 6, lx, hy - 0.04, hz, darkTrim)
    }
  } else {
    // SCULPTED PAINTED CAROUSEL HORSE (arched neck, tapered equine head, flowing mane,
    // ornate cantle/pommel saddle, scalloped fringed saddlecloth, articulated prancing legs!)
    const maneCol = (coatCol === 0x2c2a28 || coatCol === 0x7b756c) ? 0xe8ddc6 : 0x3b2416
    // Contoured torso: muscular barrel chest, dipped waist under saddle, rounded hindquarters
    addSphere(p, 0.27, 0.96, 1.00, 1.18, 0, 1.25, 0.32, coatCol, 11) // chest & shoulder
    addCyl(p, 0.22, 0.23, 0.50, 10, 0, 0.97, 0.0, coatCol, PI / 2)   // sleek dipped waist
    addSphere(p, 0.27, 0.96, 0.98, 1.20, 0, 1.26, -0.34, coatCol, 11) // muscular croup
    // Gilded leather breastplate across chest
    const br = new T.TorusGeometry(0.24, 0.022, 6, 14, PI)
    br.rotateX(0.35)
    br.translate(0, 1.24, 0.44)
    addPart(m, br, gold)

    // 3-segment gracefully arched equine neck (withers -> mid-crest -> poll!)
    addPart(p, beamGeo([0, 1.36, 0.36], [0, 1.66, 0.54], 0.165, 0.135, 9), coatCol)
    addPart(p, beamGeo([0, 1.64, 0.53], [0, 1.92, 0.64], 0.132, 0.102, 9), coatCol)
    addSphere(p, 0.115, 0.88, 0.96, 1.15, 0, 1.95, 0.67, coatCol, 9) // sculpted poll & cheeks

    // Sculpted horse head & tapered muzzle sloping proud forward-down!
    addPart(p, beamGeo([0, 1.94, 0.70], [0, 1.72, 1.02], 0.095, 0.056, 8), coatCol)
    addSphere(p, 0.058, 0.98, 0.88, 1.0, 0, 1.71, 1.03, coatCol, 7) // muzzle tip
    for (const sx of [-1, 1]) {
      addSphere(p, 0.016, 1, 1, 0.8, sx * 0.032, 1.72, 1.07, darkTrim, 5) // nostrils
      addSphere(p, 0.024, 1, 1, 0.8, sx * 0.092, 1.94, 0.76, 0x181513, 6) // dark glossy eyes
      // Alert pointed equine ears
      addPart(p, beamGeo([sx * 0.055, 2.02, 0.65], [sx * 0.075, 2.18, 0.69], 0.032, 0.010, 5), coatCol)
      // Leather bridle cheek-straps, brass bit ring & looping reins back to saddle!
      addPart(m, beamGeo([sx * 0.085, 1.97, 0.68], [sx * 0.062, 1.74, 0.96], 0.011, 0.011, 4), 0x5c331c)
      addSphere(m, 0.024, 1, 1, 1, sx * 0.068, 1.73, 0.97, gold, 6)
      addPart(m, beamGeo([sx * 0.068, 1.73, 0.97], [sx * 0.14, 1.54, 0.24], 0.010, 0.010, 4), 0x6b3a1e)
    }
    // Bridle noseband & browband
    addPart(m, beamGeo([-0.066, 1.77, 0.94], [0.066, 1.77, 0.94], 0.012, 0.012, 4), gold)
    addPart(m, beamGeo([-0.088, 1.99, 0.71], [0.088, 1.99, 0.71], 0.012, 0.012, 4), gold)

    // 5-lock sculpted flowing carved mane cascading along the arched crest!
    const manePts = [
      [0.03, 1.98, 0.56, 0.045, 0.13, 0.11],
      [0.04, 1.85, 0.49, 0.048, 0.15, 0.12],
      [0.05, 1.71, 0.42, 0.050, 0.16, 0.12],
      [0.05, 1.57, 0.35, 0.050, 0.16, 0.12],
      [0.04, 1.44, 0.29, 0.048, 0.14, 0.11]
    ]
    for (const [mx, my, mz, mw, mh, md] of manePts) {
      addSphere(p, 1, mw, mh, md, mx, my, mz, maneCol, 6, 0.42, 0, -0.18)
    }
    // Full sculpted sweeping carved tail arcing off the hindquarters!
    addPart(p, beamGeo([0, 1.35, -0.56], [0, 1.14, -0.78], 0.072, 0.062, 7), maneCol)
    addPart(p, beamGeo([0, 1.14, -0.78], [0, 0.74, -0.84], 0.068, 0.032, 7), maneCol)

    // Ornate carved carousel saddlecloth (draped on both flanks!), gold border, pommel & cantle!
    addBox(p, 0.50, 0.34, 0.56, 0, 1.12, -0.02, saddleCol)
    addBox(m, 0.52, 0.048, 0.58, 0, 1.11, -0.02, gold) // lower gold fringe border
    addBox(p, 0.36, 0.09, 0.42, 0, 1.43, -0.02, 0x5c341a) // leather seat
    addSphere(p, 0.10, 1.4, 0.85, 0.65, 0, 1.54, 0.16, 0x6b3d1e, 7) // high front pommel
    addSphere(p, 0.11, 1.5, 0.95, 0.65, 0, 1.56, -0.20, 0x6b3d1e, 7) // curved rear cantle
    for (const sx of [-1, 1]) {
      addPart(m, beamGeo([sx * 0.25, 1.38, 0.02], [sx * 0.27, 1.00, 0.04], 0.011, 0.011, 4), 0x4b2c16)
      addBox(m, 0.055, 0.075, 0.055, sx * 0.27, 0.94, 0.04, gold)
    }

    // Articulated prancing wooden legs (upper limb -> knee/hock -> lower cannon -> dark hoof!)
    const hLegs = [
      // Left front bent high in a proud prance!
      [-0.16, 0.38, -0.17, 0.62, 1.00, -0.17, 0.54, 0.72],
      // Right front reaching gracefully forward
      [0.16, 0.38, 0.17, 0.56, 0.92, 0.17, 0.74, 0.60],
      // Left hind reaching back
      [-0.16, -0.38, -0.17, -0.56, 0.92, -0.17, -0.72, 0.58],
      // Right hind planted slightly forward
      [0.16, -0.38, 0.17, -0.46, 0.94, 0.17, -0.54, 0.62]
    ]
    for (const [x0, z0, kx, kz, ky, hx, hz, hy] of hLegs) {
      addPart(p, beamGeo([x0, 1.18, z0], [kx, ky, kz], 0.068, 0.044, 6), coatCol)
      addSphere(p, 0.044, 1, 1, 1, kx, ky, kz, coatCol, 5)
      addPart(p, beamGeo([kx, ky, kz], [hx, hy, hz], 0.042, 0.032, 6), coatCol)
      addCyl(p, 0.036, 0.044, 0.065, 7, hx, hy - 0.045, hz, darkTrim)
    }
  }

  // Transform all local parts into the carousel rotor space and append to shared phase batch!
  const pushAll = (src, dst) => {
    for (const g of src) {
      if (yaw) g.rotateY(yaw)
      g.translate(posX, 0, posZ)
      dst.push(g)
    }
  }
  pushAll(p, dstP)
  pushAll(m, dstM)
}

// ---------------------------------------------------------------------------
// 6. MAIN FAIRGROUND BUILDER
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
  const signSpecs = []

  // Dedicated backlit woven-cloth material shared by ALL striped tents & carousel canopy (1 draw!)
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
  // A. LAYERED FAIRGROUND SURFACE (1 terrain draw + 1 glossy puddle draw!)
  // -------------------------------------------------------------------------
  const apronGeo = new T.PlaneGeometry(54, 62, 24, 28)
  apronGeo.rotateX(-PI / 2)
  const posAttr = apronGeo.attributes.position
  for (let i = 0; i < posAttr.count; i++) {
    const lx = posAttr.getX(i), lz = posAttr.getZ(i)
    posAttr.setY(i, ground(lx, lz) - baseY + 0.032)
  }
  apronGeo.computeVertexNormals()
  const apronMesh = new T.Mesh(apronGeo, sharedMidwayGroundMaterial())
  apronMesh.receiveShadow = true
  apronMesh.castShadow = false
  host.add(apronMesh)
  disposables.push(apronGeo)

  // Two glossy wagon-rut rainwater puddles merged into 1 single draw call!
  const pudGeos = []
  for (const [pxP, pzP, sx, sz, rot] of [[2.85, 13.0, 2.15, 3.2, 0.22], [-3.15, 17.8, 1.75, 2.5, -0.28]]) {
    const pg = new T.PlaneGeometry(sx, sz)
    pg.rotateX(-PI / 2)
    pg.rotateY(rot)
    pg.translate(pxP, ground(pxP, pzP) - baseY + 0.044, pzP)
    pudGeos.push(pg)
  }
  const pudPos = [], pudNorm = [], pudUv = []
  for (const pg of pudGeos) {
    const ng = pg.toNonIndexed()
    const pa = ng.attributes.position, na = ng.attributes.normal, ua = ng.attributes.uv
    for (let i = 0; i < pa.count; i++) {
      pudPos.push(pa.getX(i), pa.getY(i), pa.getZ(i))
      pudNorm.push(na.getX(i), na.getY(i), na.getZ(i))
      pudUv.push(ua.getX(i), ua.getY(i))
    }
    ng.dispose(); pg.dispose()
  }
  const puddleGeo = new T.BufferGeometry()
  puddleGeo.setAttribute('position', new T.Float32BufferAttribute(pudPos, 3))
  puddleGeo.setAttribute('normal', new T.Float32BufferAttribute(pudNorm, 3))
  puddleGeo.setAttribute('uv', new T.Float32BufferAttribute(pudUv, 2))
  const puddleMesh = new T.Mesh(puddleGeo, sharedPuddleMaterial())
  puddleMesh.receiveShadow = true
  puddleMesh.castShadow = false
  host.add(puddleMesh)
  disposables.push(puddleGeo)

  // Sculpted twine-tied golden straw bales stacked near Barnabe's pen & tent edges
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
  // B. GRAND HIGHWAY 535 ENTRANCE ARCH (x: 0, z: +23.0) + ENTRY KIOSKS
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
  signSpecs.push({
    title: 'NOELVILLE FAIR', sub: 'CAROUSEL · GAMES · DANCE',
    x: 0, y: 4.44, z: gz, yaw: 0, w: 5.1, h: 0.92, thick: 0.08, faceAxis: 'z'
  })
  lanternPos.push([-2.5, 3.68, gz], [0, 3.68, gz], [2.5, 3.68, gz])
  poolPos.push([0, gz - 0.5, 5.8])

  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, signSpecs, {
    cx: -5.4, cz: 20.6, w: 2.3, d: 2.6, wallH: 2.15, ridgeH: 3.0, yaw: -0.32,
    stripeA: 0xa62c22, stripeB: 0xf1e5cd, openFront: true, openSides: true,
    signText: 'TICKETS', signSub: 'MIDWAY'
  })
  addBox(wParts, 0.62, 0.94, 1.8, -4.6, 0, 20.3, 0x846444, -0.32)

  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, signSpecs, {
    cx: 5.4, cz: 20.6, w: 2.3, d: 2.6, wallH: 2.15, ridgeH: 3.0, yaw: PI + 0.32,
    stripeA: 0x24527e, stripeB: 0xf1e5cd, openFront: true, openSides: true,
    signText: 'PROGRAMME', signSub: 'PRIZES'
  })
  addBox(wParts, 0.62, 0.94, 1.8, 4.6, 0, 20.3, 0x846444, PI + 0.32)

  // -------------------------------------------------------------------------
  // C. THREE SMALL MIDWAY STALLS (Cider barrel stand, Candied apple cart, Pinwheels!)
  // -------------------------------------------------------------------------
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, signSpecs, {
    cx: -5.6, cz: 15.8, w: 2.0, d: 2.5, wallH: 2.1, ridgeH: 2.85, yaw: 0.04,
    stripeA: 0x2c6443, stripeB: 0xf3e7cc, openFront: true, openSides: true,
    signText: 'COLD CIDER', signSub: 'LEMONADE · 1¢'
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
  addBox(wParts, 0.48, 0.34, 0.56, -4.85, 0, 14.5, 0x9b7a52)
  for (let lm = 0; lm < 6; lm++) {
    addSphere(pParts, 0.055, 1.25, 0.9, 0.9, -4.95 + (lm % 3) * 0.11, 0.36, 14.38 + Math.floor(lm / 3) * 0.18, 0xe8cc38, 6)
  }

  // Candied Apple & Taffy Two-Wheeled Handcart (+5.6, +15.6)
  const acx = 5.6, acz = 15.6
  addBox(pParts, 1.15, 0.52, 1.75, acx, 0.44, acz, 0xa82a22)
  addBox(wParts, 1.24, 0.07, 1.84, acx, 0.94, acz, 0xeadbc0)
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
  for (const [dx, dz] of [[-0.56, -0.82], [0.56, -0.82], [-0.56, 0.82], [0.56, 0.82]]) {
    addPart(wParts, beamGeo([acx + dx, 0.96, acz + dz], [acx + dx, 2.28, acz + dz], 0.032, 0.028, 5), 0x8f7152)
  }
  for (let sI = 0; sI < 6; sI++) {
    const z0 = acz - 0.96 + (sI / 6) * 1.92, z1 = acz - 0.96 + ((sI + 1) / 6) * 1.92
    const col = sI % 2 === 0 ? 0xb42b22 : 0xf4ead4
    addBox(clothParts, 0.86, 0.05, z1 - z0, acx - 0.36, 2.38, (z0 + z1) * 0.5, col, 0, 0, 0.28)
    addBox(clothParts, 0.86, 0.05, z1 - z0, acx + 0.36, 2.38, (z0 + z1) * 0.5, col, 0, 0, -0.28)
  }
  addBox(wParts, 0.72, 0.06, 0.92, acx - 0.14, 1.0, acz, 0x8b6745)
  for (let ap = 0; ap < 9; ap++) {
    const ax = acx - 0.34 + (ap % 3) * 0.20, az = acz - 0.28 + Math.floor(ap / 3) * 0.28
    addSphere(pParts, 0.068, 1, 0.95, 1, ax, 1.11, az, ap % 3 === 0 ? 0xb91f1c : 0xd42b24, 7)
    addCyl(wParts, 0.01, 0.01, 0.18, 5, ax, 1.15, az, 0xe8d5b0)
  }
  lanternPos.push([acx - 0.65, 2.15, acz])
  poolPos.push([acx - 0.5, acz, 3.6])

  // Spinning Pinwheel & Ribbon Cart (+6.4, +5.8) - ALL 6 ROTORS IN 1 INSTANCED MESH!
  const pcx = 6.4, pcz = 5.8
  addBox(pParts, 1.05, 0.88, 1.65, pcx, 0, pcz, 0x2a547d)
  addBox(wParts, 1.18, 0.08, 1.76, pcx, 0.88, pcz, 0xe4d4b8)
  for (const [dx, dz] of [[-0.5, -0.78], [0.5, -0.78], [-0.5, 0.78], [0.5, 0.78]]) {
    addPart(wParts, beamGeo([pcx + dx, 0.92, pcz + dz], [pcx + dx, 2.24, pcz + dz], 0.03, 0.026, 5), 0x8b6d4e)
  }
  for (let sI = 0; sI < 6; sI++) {
    const z0 = pcz - 0.92 + (sI / 6) * 1.84, z1 = pcz - 0.92 + ((sI + 1) / 6) * 1.84
    const col = sI % 2 === 0 ? 0xd99b2a : 0xf3e7cf
    addBox(clothParts, 0.82, 0.05, z1 - z0, pcx - 0.34, 2.34, (z0 + z1) * 0.5, col, 0, 0, 0.26)
    addBox(clothParts, 0.82, 0.05, z1 - z0, pcx + 0.34, 2.34, (z0 + z1) * 0.5, col, 0, 0, -0.26)
  }
  const pinwheelSpecs = []
  const pwCols = [0xc83026, 0x2a6094, 0xe0aa30, 0x2f7d4c, 0xc84e88, 0xe2722a]
  for (let k = 0; k < 6; k++) {
    const px = pcx - 0.34 + (k % 2) * 0.42
    const pz = pcz - 0.56 + Math.floor(k / 2) * 0.54
    const h = 0.58 + (k % 3) * 0.14
    addCyl(wParts, 0.012, 0.012, h, 5, px, 0.95, pz, 0xd8c39a)
    pinwheelSpecs.push({ x: px - 0.03, y: 0.95 + h, z: pz, spd: 2.2 + (k % 3) * 0.9, col: pwCols[k] })
  }
  const pwBlades = []
  for (let b = 0; b < 4; b++) {
    const bg = new T.BoxGeometry(0.018, 0.16, 0.085)
    bg.translate(0, 0.085, 0)
    bg.rotateX(b * PI / 2)
    addPart(pwBlades, bg, b % 2 === 0 ? 0xffffff : 0xf4ead4)
  }
  const pwGeo = mergeParts(pwBlades)
  disposables.push(pwGeo)
  const pwInst = new T.InstancedMesh(pwGeo, sharedPaintedWoodMaterial(), pinwheelSpecs.length)
  pwInst.castShadow = false
  const pwTmpCol = new T.Color()
  for (let k = 0; k < pinwheelSpecs.length; k++) {
    pwInst.setColorAt(k, pwTmpCol.setHex(pinwheelSpecs[k].col))
  }
  if (pwInst.instanceColor) pwInst.instanceColor.needsUpdate = true
  host.add(pwInst)
  lanternPos.push([pcx - 0.58, 2.12, pcz])
  poolPos.push([pcx - 0.5, pcz, 3.6])

  // -------------------------------------------------------------------------
  // D. 10.6 m RIDEABLE 8-ANIMAL CAROUSEL (2 shared rocker batches = 6 draws!)
  // -------------------------------------------------------------------------
  const cx = 0, cz = -2.5, cR = 5.0
  addCyl(wParts, cR + 0.12, cR + 0.24, 0.56, 16, cx, 0, cz, 0x674b32)
  addCyl(pParts, cR + 0.14, cR + 0.14, 0.12, 16, cx, 0.48, cz, 0x9c2a22)
  addBox(wParts, 2.5, 0.18, 0.44, cx, 0.0, cz + cR + 0.55, 0x7e6043)
  addBox(wParts, 2.5, 0.36, 0.44, cx, 0.0, cz + cR + 0.16, 0x866749)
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
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4 + PI / 8
    const px = cx + sin(a) * (cR - 0.18), pz = cz + cos(a) * (cR - 0.18)
    addPart(wParts, beamGeo([px, 0.55, pz], [px, 4.18, pz], 0.08, 0.07, 6), 0xefe4cc)
    lanternPos.push([cx + sin(a) * (cR + 0.16), 3.72, cz + cos(a) * (cR + 0.16)])
  }
  poolPos.push([cx, cz, 7.6], [cx, cz + cR + 0.9, 4.2])
  addCyl(wParts, 0.96, 1.08, 3.62, 8, cx, 0.56, cz, 0x6c3224)
  addCyl(mParts, 1.14, 1.14, 0.14, 16, cx, 3.55, cz, 0xd4a442)
  addCyl(mParts, 1.10, 1.10, 0.12, 16, cx, 1.15, cz, 0xd4a442)

  // 16-panel sagging cloth conical striped canopy + scalloped valance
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
    const vx = cx + sin(am) * (rOut - 0.02), vz = cz + cos(am) * (rOut - 0.02)
    const pL = [cx + sin(a0) * rOut, yOut, cz + cos(a0) * rOut]
    const pR = [cx + sin(a1) * rOut, yOut, cz + cos(a1) * rOut]
    const pM = [vx, yOut - 0.56, vz]
    const pBL = [cx + sin(a0 + (a1 - a0) * 0.2) * (rOut + 0.04), yOut - 0.42, cz + cos(a0 + (a1 - a0) * 0.2) * (rOut + 0.04)]
    const pBR = [cx + sin(a1 - (a1 - a0) * 0.2) * (rOut + 0.04), yOut - 0.42, cz + cos(a1 - (a1 - a0) * 0.2) * (rOut + 0.04)]
    const sv = new Float32Array([...pL, ...pBL, ...pM, ...pL, ...pM, ...pR, ...pR, ...pM, ...pBR])
    const svGeo = new T.BufferGeometry()
    svGeo.setAttribute('position', new T.BufferAttribute(sv, 3))
    svGeo.computeVertexNormals()
    addPart(clothParts, svGeo, i % 2 === 0 ? 0x9c261f : 0xe9dcb9)
    const mg = new T.BoxGeometry(2.06, 0.09, 0.09)
    mg.rotateY(am); mg.translate(vx, 4.14, vz)
    addPart(mParts, mg, 0xd8ac48)
  }
  addCyl(clothParts, 1.16, 1.16, 0.96, 8, cx, 7.52, cz, 0xf2e8d2)
  const capCone = new T.ConeGeometry(1.40, 0.98, 8)
  capCone.translate(cx, 8.95, cz)
  addPart(clothParts, capCone, 0xa22820)
  addCyl(mParts, 0.045, 0.075, 1.65, 8, cx, 9.20, cz, 0xdcb04a)
  addSphere(mParts, 0.18, 1, 1, 1, cx, 10.72, cz, 0xe8be54, 10)
  addBox(clothParts, 1.45, 0.42, 0.03, cx + 0.72, 10.18, cz, 0xb82c24)

  // Rotating turntable + 8 fixed twisted brass poles + 2 alternating rocker batches of sculpted mounts!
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
  const poleParts = []
  const evenP = [], evenM = [], oddP = [], oddM = []
  for (let i = 0; i < 8; i++) {
    const a = i * PI / 4
    const trackR = 3.65
    const px = sin(a) * trackR, pz = cos(a) * trackR
    // Stationary brass pole mounted cleanly into the turntable deck & canopy ring
    addCyl(poleParts, 0.032, 0.032, 3.65, 8, px, 0, pz, 0xdfb24c)
    addCyl(poleParts, 0.056, 0.056, 0.10, 8, px, 0.02, pz, 0xc99636)
    addCyl(poleParts, 0.056, 0.056, 0.10, 8, px, 3.45, pz, 0xc99636)
    const [type, coat, saddle] = animalSpecs[i]
    if ((i & 1) === 0) appendCarouselAnimal(evenP, evenM, type, coat, saddle, px, pz, a + PI / 2)
    else appendCarouselAnimal(oddP, oddM, type, coat, saddle, px, pz, a + PI / 2)
  }
  const polesGeo = mergeParts(poleParts)
  disposables.push(polesGeo)
  const polesMesh = new T.Mesh(polesGeo, sharedMetalMaterial())
  polesMesh.castShadow = false
  carouselRotor.add(polesMesh)

  const makeRockerGroup = (pArr, mArr, name) => {
    const g = new T.Group()
    g.name = name
    const pg = mergeParts([...pArr, ...mArr])
    disposables.push(pg)
    const pm = new T.Mesh(pg, sharedCarvedMaterial())
    pm.castShadow = false
    g.add(pm)
    carouselRotor.add(g)
    return g
  }
  const evenMounts = makeRockerGroup(evenP, evenM, 'Carousel Even Mounts')
  const oddMounts = makeRockerGroup(oddP, oddM, 'Carousel Odd Mounts')

  // -------------------------------------------------------------------------
  // E. WEST MIDWAY CLOTH TENTS (Ring Toss, Pie & Cider Table, Maple Taffy)
  // -------------------------------------------------------------------------
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, signSpecs, {
    cx: -9.2, cz: 10.2, w: 3.5, d: 5.0, wallH: 2.35, ridgeH: 3.5, yaw: 0,
    stripeA: 0x234c78, stripeB: 0xf1e6cf, openFront: true, openSides: false,
    signText: 'RING TOSS', signSub: '3 RINGS · WIN PRIZES'
  })
  addBox(clothParts, 0.72, 0.90, 4.1, -7.8, 0, 10.2, 0x244a72)
  addBox(wParts, 0.86, 0.08, 4.25, -7.8, 0.90, 10.2, 0x8b6b49)
  addBox(wParts, 0.42, 0.06, 3.6, -10.35, 1.55, 10.2, 0x7b5c3e)
  for (let kp = 0; kp < 3; kp++) {
    const kz = 9.0 + kp * 1.15
    addSphere(pParts, 0.16, 1, 1.18, 1, -10.35, 1.76, kz, 0x7d3a7a, 8)
    addCyl(pParts, 0.02, 0.07, 0.24, 6, -10.35, 1.92, kz, 0x3b7a3e)
  }
  for (const rowZ of [-0.95, 0.95]) {
    for (let bi = 0; bi < 3; bi++) addCyl(pParts, 0.032, 0.068, 0.28, 8, -8.1, 0.98, 10.2 + rowZ + (bi - 1) * 0.20, 0x3d8b55)
    for (let bi = 0; bi < 2; bi++) addCyl(pParts, 0.032, 0.068, 0.28, 8, -7.9, 0.98, 10.2 + rowZ + (bi - 0.5) * 0.20, 0x4ca066)
  }
  for (let r = 0; r < 5; r++) {
    const tor = new T.TorusGeometry(0.11, 0.02, 6, 12)
    tor.rotateX(PI / 2)
    tor.translate(-7.62, 1.0 + r * 0.035, 11.75)
    addPart(wParts, tor, 0xd4b67c)
  }
  const aimRingGeo = new T.TorusGeometry(0.125, 0.022, 8, 16)
  aimRingGeo.rotateX(PI / 2)
  const aimRingMat = new T.MeshStandardMaterial({ color: 0xe6c174, emissive: 0x704810, emissiveIntensity: 0.35, roughness: 0.6 })
  const aimRingMesh = new T.Mesh(aimRingGeo, aimRingMat)
  aimRingMesh.position.set(-7.75, 1.38, 10.2)
  aimRingMesh.castShadow = false
  host.add(aimRingMesh)
  const thrownRingMesh = new T.Mesh(aimRingGeo, aimRingMat)
  thrownRingMesh.visible = false
  thrownRingMesh.castShadow = false
  host.add(thrownRingMesh)
  disposables.push(aimRingGeo, aimRingMat)

  // PIE & CIDER LONG-TABLE PAVILION (-9.6, -1.5) - 9 real 3D fluted lattice pies!
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, signSpecs, {
    cx: -9.6, cz: -1.5, w: 3.8, d: 8.2, wallH: 2.4, ridgeH: 3.65, yaw: 0,
    stripeA: 0xa82d24, stripeB: 0xf2e6cf, openFront: true, openSides: true,
    signText: 'PIE & CIDER TABLE', signSub: 'BLUE RIBBON BAKING'
  })
  addBox(wParts, 1.25, 0.84, 6.4, -8.7, 0, -1.5, 0x7a5b3c)
  addBox(clothParts, 1.36, 0.44, 6.56, -8.7, 0.46, -1.5, 0xf2ead6)
  for (let pi = 0; pi < 9; pi++) {
    const pz = -4.3 + pi * 0.70
    const px = -8.7 + (pi % 2 === 0 ? -0.18 : 0.22)
    addPie(mParts, pParts, px, 0.90, pz, { kind: pi % 3 === 0 ? 'blueberry' : 'apple', eaten: 'whole', rotY: pi * 0.7 })
  }
  for (let ji = 0; ji < 4; ji++) {
    const jz = -3.7 + ji * 1.55
    addCyl(pParts, 0.08, 0.12, 0.34, 10, -8.25, 0.90, jz, 0xb88652)
    addCyl(pParts, 0.05, 0.08, 0.10, 8, -8.25, 1.24, jz, 0x6b4528)
  }
  addBox(wParts, 0.42, 0.45, 5.2, -7.2, 0, -1.5, 0x7d5e3f)

  // MAPLE TAFFY & QUILT CLOTH TENT (-9.4, -10.8)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, signSpecs, {
    cx: -9.4, cz: -10.8, w: 3.4, d: 4.8, wallH: 2.3, ridgeH: 3.4, yaw: 0.12,
    stripeA: 0xc2862b, stripeB: 0xf2e7cf, openFront: true, openSides: false,
    signText: 'MAPLE TAFFY', signSub: 'SUGAR ON SNOW'
  })
  addBox(wParts, 0.78, 0.88, 3.4, -8.2, 0, -10.8, 0x7e5f40, 0.12)
  addBox(pParts, 0.56, 0.14, 2.2, -8.2, 0.88, -10.8, 0xe8eff4, 0.12)
  for (let tf = 0; tf < 4; tf++) {
    addBox(pParts, 0.05, 0.03, 0.45, -8.15, 1.02, -11.5 + tf * 0.48, 0xc26c1c, 0.35)
  }

  // -------------------------------------------------------------------------
  // F. EAST MIDWAY ATTRACTIONS (High-Striker & Barnabe the 412-lb Reclining Pig!)
  // -------------------------------------------------------------------------
  const hx = 8.8, hz = 10.6
  addBox(wParts, 1.8, 0.24, 1.8, hx, 0, hz, 0x6b4f34)
  addBox(wParts, 0.54, 7.2, 0.42, hx + 0.15, 0.24, hz, 0x805e3e)
  addBox(pParts, 0.08, 6.7, 0.48, hx - 0.14, 0.50, hz, 0xf2e6ce)
  for (let gStep = 0; gStep < 7; gStep++) {
    const gCol = gStep >= 5 ? 0xb82920 : gStep >= 3 ? 0xd99b2a : 0x26527d
    addBox(pParts, 0.09, 0.12, 0.40, hx - 0.15, 1.15 + gStep * 0.88, hz, gCol)
  }
  for (const rz of [-0.14, 0.14]) {
    addPart(mParts, beamGeo([hx - 0.24, 0.45, hz + rz], [hx - 0.24, 7.25, hz + rz], 0.018, 0.018, 6), 0x3b3e45)
  }
  addBox(wParts, 1.35, 0.22, 0.34, hx - 0.85, 0.24, hz, 0x7c5a38)
  addCyl(mParts, 0.24, 0.24, 0.16, 12, hx - 1.30, 0.42, hz, 0x2e3036)
  addPart(wParts, beamGeo([hx - 1.25, 0.15, hz + 0.82], [hx - 1.05, 1.25, hz + 0.64], 0.032, 0.028, 6), 0x947350)
  addCyl(wParts, 0.15, 0.15, 0.34, 10, hx - 1.02, 1.08, hz + 0.62, 0x62452b, 0, 0.3, PI / 2)
  signSpecs.push({
    title: 'HIGH-STRIKER', sub: 'RING THE BELL!',
    x: hx - 0.22, y: 2.95, z: hz + 1.45, yaw: 0, w: 2.3, h: 0.62, thick: 0.08, faceAxis: 'x'
  })
  addPart(wParts, beamGeo([hx + 0.15, 7.35, hz], [hx - 0.38, 7.35, hz], 0.09, 0.08, 6), 0x7a5b3c)
  const crownBellGroup = new T.Group()
  crownBellGroup.position.set(hx - 0.24, 7.32, hz)
  host.add(crownBellGroup)
  const bellParts = []
  addCastBellParts(bellParts, { scale: 0.36, yTop: 0, bodyHex: 0xdcb04a, rimHex: 0xf2cd6a, innerHex: 0x4b3b18 })
  const bellGeo = mergeParts(bellParts)
  disposables.push(bellGeo)
  const bellMesh = new T.Mesh(bellGeo, sharedMetalMaterial())
  bellMesh.castShadow = false
  crownBellGroup.add(bellMesh)
  const puckGeo = new T.CylinderGeometry(0.18, 0.18, 0.16, 12)
  const puckMesh = new T.Mesh(puckGeo, sharedMetalMaterial())
  puckMesh.position.set(hx - 0.24, 0.72, hz)
  puckMesh.castShadow = false
  host.add(puckMesh)
  const ptrGeo = new T.BoxGeometry(0.14, 0.12, 0.62)
  const ptrMat = new T.MeshStandardMaterial({ color: 0xf2c852, emissive: 0xb87014, emissiveIntensity: 0.55, roughness: 0.3, metalness: 0.7 })
  const strikerPtrMesh = new T.Mesh(ptrGeo, ptrMat)
  strikerPtrMesh.position.set(hx - 0.32, 1.4, hz)
  strikerPtrMesh.castShadow = false
  host.add(strikerPtrMesh)
  disposables.push(puckGeo, ptrGeo, ptrMat)
  lanternPos.push([hx - 0.55, 4.2, hz + 0.9], [hx - 0.55, 4.2, hz - 0.9])
  poolPos.push([hx - 1.1, hz, 4.6])

  // BARNABE'S PRIZE-PIG PEN & JUDGING PAVILION (+9.8, -1.5)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, signSpecs, {
    cx: 10.6, cz: -1.5, w: 3.4, d: 5.6, wallH: 2.35, ridgeH: 3.45, yaw: PI,
    stripeA: 0x2d6443, stripeB: 0xf2e6ce, openFront: true, openSides: true,
    signText: 'PRIZE LIVESTOCK', signSub: 'BLUE RIBBON JUDGING'
  })
  const pX0 = 7.4, pX1 = 11.2, pZ0 = -3.8, pZ1 = 0.8
  for (const [fx, fz] of [[pX0, pZ0], [pX0, -1.5], [pX0, pZ1], [9.3, pZ0], [pX1, pZ0], [pX1, -1.5], [pX1, pZ1], [9.3, pZ1]]) {
    addPart(wParts, beamGeo([fx, 0, fz], [fx, 1.12, fz], 0.068, 0.06, 6), 0x795d40)
  }
  for (const [ax, az, bx, bz] of [[pX0, pZ0, pX0, pZ1], [pX1, pZ0, pX1, pZ1], [pX0, pZ0, pX1, pZ0], [pX0, pZ1, pX1, pZ1]]) {
    for (const ry of [0.42, 0.88]) addPart(wParts, beamGeo([ax, ry, az], [bx, ry, bz], 0.045, 0.042, 6), 0x8d6f4e)
  }
  // Sculpted golden straw nest ring + wooden feed trough + 3 rosy apples for Barnabe!
  for (let sw = 0; sw < 28; sw++) {
    const sa = (sw / 28) * PI * 2, sr = 0.72 + (sw % 3) * 0.24
    addBox(pParts, 0.42, 0.05, 0.07, 9.25 + cos(sa) * sr, 0.04, -1.35 + sin(sa) * sr * 1.1, sw % 2 === 0 ? 0xdab65a : 0xc59d48, sa + 0.5, 0.06)
  }
  addBox(wParts, 0.56, 0.34, 1.32, 8.15, 0, -2.95, 0x6f5236)
  for (const [ax, az] of [[8.42, -1.05], [8.26, -0.78], [8.56, -0.62]]) {
    addSphere(pParts, 0.072, 1.05, 0.92, 1.05, ax, 0.15, az, 0xb82420, 7)
  }
  signSpecs.push({
    title: 'BARNABÉ · 412 LBS', sub: '1ST PRIZE · NOELVILLE',
    x: pX0 - 0.08, y: 1.38, z: -2.45, yaw: 0, w: 1.48, h: 0.72, thick: 0.06, faceAxis: 'x', slate: true
  })

  // BARNABE THE 412-LB STAR HOG (LYING DOWN IN STRAW, BREATHING, TWITCHING HIS EARS!)
  const pigGroup = new T.Group()
  pigGroup.name = 'Barnabe 412-lb Prize Hog'
  pigGroup.position.set(9.25, 0.12, -1.35)
  pigGroup.rotation.y = -PI / 2 - 0.24 // 3/4 view toward midway fence & View 5!
  host.add(pigGroup)

  // Breathing reclining torso + heavy resting head + tucked legs + blue silk rosette
  const barnabeBody = new T.Group()
  pigGroup.add(barnabeBody)
  const pigP = [], pigM = []
  // Broad heavy reclining hog shoulders, deep barrel belly settled into straw, plump hams
  addSphere(pigP, 0.54, 1.12, 0.76, 1.48, 0, 0.36, 0.0, 0xf2b5a8, 14)       // heavy main barrel
  addSphere(pigP, 0.44, 1.18, 0.72, 1.05, 0, 0.38, 0.42, 0xf5bfb3, 12)      // broad front shoulders
  addSphere(pigP, 0.46, 1.16, 0.74, 1.08, 0, 0.36, -0.46, 0xeba79a, 12)     // rounded 412-lb hams
  addSphere(pigP, 0.48, 1.24, 0.42, 1.22, -0.08, 0.18, 0.0, 0xeda89c, 10)   // soft belly fold in straw
  // Subtle warm dusty flank patches so he reads like a real fairground champion hog!
  addSphere(pigP, 0.24, 0.9, 0.6, 1.1, 0.36, 0.44, -0.26, 0xdca094, 8)
  addSphere(pigP, 0.18, 0.85, 0.5, 0.95, -0.34, 0.40, 0.14, 0xd89c90, 8)
  // Heavy resting neck roll, sloping forehead, drooping cheeks/jowls & big oval snout on straw!
  addSphere(pigP, 0.33, 1.08, 0.82, 0.98, 0, 0.39, 0.72, 0xf4bab0, 12)      // thick neck roll
  addSphere(pigP, 0.30, 0.98, 0.86, 1.08, 0, 0.36, 0.96, 0xf6c2b6, 12)      // broad head
  addSphere(pigP, 0.22, 1.28, 0.64, 0.88, 0, 0.25, 0.96, 0xefa99b, 10)      // plump drooping jowls
  addCyl(pigP, 0.135, 0.165, 0.22, 12, 0, 0.25, 1.24, 0xe28d80, PI / 2 - 0.1) // big flat snout
  for (const sx of [-0.055, 0.055]) {
    addSphere(pigP, 0.028, 1.0, 1.3, 0.6, sx, 0.32, 1.35, 0x4d221e, 6)      // recessed dark nostrils
    // Sleepy half-closed content hog eyes under soft brow folds
    addBox(pigP, 0.075, 0.022, 0.03, sx * 3.1, 0.44, 1.12, 0x2a1d19, sx * 0.2)
    addSphere(pigP, 0.048, 1.3, 0.55, 0.8, sx * 3.0, 0.48, 1.10, 0xeca496, 6)
  }
  // Tucked-under reclining legs & dark cloven trotters resting comfortably in the straw!
  // Front legs stretched lazily forward under his jowls
  for (const sx of [-1, 1]) {
    addPart(pigP, beamGeo([sx * 0.34, 0.24, 0.52], [sx * 0.42, 0.12, 0.96], 0.098, 0.072, 7), 0xe9a395)
    addCyl(pigP, 0.068, 0.076, 0.09, 7, sx * 0.43, 0.07, 1.00, 0x3b2c25, PI / 2)
    // Hind legs tucked lazily beside his heavy haunch
    addPart(pigP, beamGeo([sx * 0.38, 0.24, -0.46], [sx * 0.48, 0.12, -0.14], 0.105, 0.076, 7), 0xe69f91)
    addCyl(pigP, 0.068, 0.076, 0.09, 7, sx * 0.50, 0.07, -0.10, 0x3b2c25, PI / 2)
  }
  // Curly pink pig tail resting at his rump
  const tailT = new T.TorusGeometry(0.088, 0.024, 6, 12, PI * 1.75)
  tailT.translate(0, 0.38, -0.96)
  addPart(pigP, tailT, 0xe49688)
  // Pleated royal-blue & gold 1st-Prize silk rosette seated cleanly proud on Barnabe's shoulder!
  addCyl(pigP, 0.20, 0.20, 0.048, 16, 0.59, 0.44, 0.24, 0x1b4b99, 0, 0, PI / 2 + 0.36)
  addCyl(pigM, 0.10, 0.10, 0.068, 12, 0.61, 0.45, 0.24, 0xe8bc48, 0, 0, PI / 2 + 0.36)
  addBox(pigP, 0.028, 0.32, 0.082, 0.615, 0.16, 0.18, 0x2052a4, 0, 0, -0.16)
  addBox(pigP, 0.028, 0.32, 0.082, 0.615, 0.16, 0.29, 0x2052a4, 0, 0, -0.10)

  addSphere(pigP, 0.13, 0.32, 1.05, 1.25, 0.28, 0.58, 0.98, 0xec9f91, 8, 0.45, 0.22, -0.62)
  const pigGeoP = mergeParts([...pigP, ...pigM])
  disposables.push(pigGeoP)
  const pigMeshP = new T.Mesh(pigGeoP, sharedCarvedMaterial())
  pigMeshP.castShadow = false
  barnabeBody.add(pigMeshP)

  // Independent animated floppy pig ears (flick / twitch periodically to shoo flies!)
  const makeBarnabeEar = side => {
    const earG = new T.Group()
    earG.position.set(side * 0.22, 0.54, 0.88)
    const ep = []
    addSphere(ep, 0.13, 0.32, 1.05, 1.25, side * 0.06, 0.04, 0.10, 0xec9f91, 8, 0.45, side * 0.22, -side * 0.62)
    addSphere(ep, 0.08, 0.24, 0.85, 0.95, side * 0.09, -0.02, 0.17, 0xe28d80, 7, 0.55, side * 0.25, -side * 0.72)
    const eg = mergeParts(ep)
    disposables.push(eg)
    const em = new T.Mesh(eg, sharedCarvedMaterial())
    em.castShadow = false
    earG.add(em)
    barnabeBody.add(earG)
    return earG
  }
  // Far right ear merged into pig body; prominent front left ear twitches independently!
  const barnabeEarL = makeBarnabeEar(-1)

  // -------------------------------------------------------------------------
  // G. THREE SILLY SCENES YOU CAN FIND BY WALKING!
  // -------------------------------------------------------------------------
  // SCENE 1: SOMEONE STRUGGLING WITH AN ENORMOUS STUFFED PRIZE TURNIP (-5.0, +9.0)
  const turnipGroup = new T.Group()
  turnipGroup.position.set(-5.0, 0, 9.0)
  host.add(turnipGroup)
  const tCloth = []
  const tx0 = 0.56, tz0 = 0.34
  addSphere(tCloth, 0.48, 1.0, 1.15, 0.94, tx0, 1.38, tz0, 0x7b3380, 14)
  addSphere(tCloth, 0.43, 0.96, 0.74, 0.90, tx0, 0.96, tz0, 0xf2e8cf, 12)
  const tRoot = new T.ConeGeometry(0.14, 0.42, 8)
  tRoot.rotateX(PI); tRoot.translate(tx0, 0.50, tz0)
  addPart(tCloth, tRoot, 0xe8d9b8)
  addSphere(tCloth, 0.068, 1, 1, 0.6, tx0 + 0.36, 1.44, tz0 + 0.22, 0x1e1d20, 8)
  addSphere(tCloth, 0.068, 1, 1, 0.6, tx0 + 0.18, 1.46, tz0 + 0.38, 0x1e1d20, 8)
  addBox(tCloth, 0.28, 0.12, 0.09, tx0 + 0.32, 1.08, tz0 + 0.30, 0xc22a24, 0.65, 0.1, 0.22)
  for (let lf = 0; lf < 7; lf++) {
    const la = (lf / 7) * PI * 2
    addBox(tCloth, 0.18, 0.68, 0.05, tx0 + cos(la) * 0.20, 1.84, tz0 + sin(la) * 0.20, lf % 2 === 0 ? 0x2e7a3d : 0x42944d, la, 0.36, 0.20)
  }
  addCyl(tCloth, 0.24, 0.26, 0.04, 12, -0.45, 0.02, 0.32, 0xd8be78)
  addCyl(tCloth, 0.13, 0.14, 0.12, 10, -0.45, 0.05, 0.32, 0xcca95e)
  const turnipGeoC = mergeParts(tCloth)
  disposables.push(turnipGeoC)
  const tMeshC = new T.Mesh(turnipGeoC, canvasMat)
  tMeshC.castShadow = false
  turnipGroup.add(tMeshC)

  // SCENE 2: MADAME CELESTE - THE FORTUNE TELLER WHO IS ALWAYS WRONG (+10.4, -10.2)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, signSpecs, {
    cx: 10.4, cz: -10.2, w: 3.1, d: 3.6, wallH: 2.25, ridgeH: 3.35, yaw: PI - 0.12,
    stripeA: 0x29245e, stripeB: 0x5c367a, openFront: true, openSides: false,
    signText: 'MADAME CÉLESTE', signSub: 'ALWAYS RIGHT*'
  })
  const fx = 9.55, fz = -10.2
  addCyl(clothParts, 0.62, 0.72, 0.84, 14, fx, 0, fz, 0x3b225e)
  addCyl(clothParts, 0.64, 0.64, 0.06, 14, fx, 0.82, fz, 0xd4a63c)
  addCyl(mParts, 0.08, 0.14, 0.14, 8, fx, 0.88, fz, 0xdcb04a)
  const orbGeo = new T.SphereGeometry(0.18, 14, 12)
  const orbMat = new T.MeshStandardMaterial({
    color: 0xd8c8ff, emissive: 0x8b6eff, emissiveIntensity: 0.75,
    roughness: 0.12, metalness: 0.15
  })
  const crystalOrb = new T.Mesh(orbGeo, orbMat)
  crystalOrb.position.set(fx, 1.14, fz)
  crystalOrb.castShadow = false
  host.add(crystalOrb)
  disposables.push(orbGeo, orbMat)
  for (let tc = 0; tc < 5; tc++) {
    addBox(pParts, 0.10, 0.012, 0.16, fx - 0.32 + (tc % 2) * 0.06, 0.88, fz - 0.32 + tc * 0.16, tc % 2 === 0 ? 0xf2e4bc : 0xdcb252, -0.7 + tc * 0.35)
  }
  addCyl(mParts, 0.04, 0.07, 0.16, 8, fx + 0.18, 0.88, fz + 0.36, 0xd8ac48)
  addCyl(pParts, 0.025, 0.025, 0.18, 6, fx + 0.18, 1.04, fz + 0.36, 0xf6eed8)
  addCyl(wParts, 0.24, 0.24, 0.48, 10, fx - 1.05, 0, fz, 0x6b4b32)
  addCyl(clothParts, 0.26, 0.26, 0.10, 10, fx - 1.05, 0.46, fz, 0x8c2842)
  const moonT = new T.TorusGeometry(0.24, 0.045, 6, 14, PI * 1.35)
  moonT.rotateY(PI / 2); moonT.translate(8.85, 2.55, -10.2)
  addPart(mParts, moonT, 0xe8be54)

  // SCENE 3: BOY REGRETTING FIVE BLUEBERRY PIES BEHIND THE PIE TENT (-13.45, -3.55)
  const pbx = -13.45, pbz = -3.55
  addBox(wParts, 0.68, 0.52, 0.56, pbx - 0.42, 0, pbz + 0.96, 0x8d6c47, 0.22)
  addBox(wParts, 0.58, 0.46, 0.52, pbx - 0.92, 0, pbz - 0.05, 0x846340, -0.25)
  // Cutaway half-eaten 3D fluted blueberry pie + fork on the crate beside him!
  addPie(mParts, pParts, pbx - 0.92, 0.46, pbz - 0.05, { kind: 'blueberry', eaten: 'half', rotY: 0.6 })
  // FIVE brushed-pewter empty pie tins (nested, tilted & scattered with crust crumbs + berry smears!)
  addPie(mParts, pParts, pbx + 0.52, 0.035, pbz - 0.42, { kind: 'blueberry', eaten: 'empty', rotY: 0.4 })
  addPie(mParts, pParts, pbx + 0.48, 0.088, pbz - 0.44, { kind: 'blueberry', eaten: 'empty', rotY: 1.7, tiltX: 0.14, tiltZ: -0.10 })
  addPie(mParts, pParts, pbx + 0.08, 0.035, pbz - 0.84, { kind: 'blueberry', eaten: 'empty', rotY: -0.6 })
  addPie(mParts, pParts, pbx - 0.40, 0.035, pbz - 0.88, { kind: 'blueberry', eaten: 'empty', rotY: 0.9, tiltZ: 0.12 })
  addPie(mParts, pParts, pbx + 0.68, 0.035, pbz + 0.12, { kind: 'blueberry', eaten: 'empty', rotY: -1.1 })
  // Softly crumpled 3D folded blueberry-stained cloth napkin (NO flat white square!)
  addSphere(clothParts, 0.13, 1.35, 0.36, 1.05, pbx - 0.02, 0.06, pbz - 0.44, 0xeee5d4, 8, 0.12, 0.5, -0.18)
  addSphere(clothParts, 0.09, 1.2, 0.42, 0.95, pbx + 0.07, 0.07, pbz - 0.48, 0xe8decb, 7, -0.15, 0.2, 0.24)
  addSphere(clothParts, 0.055, 1.2, 0.32, 0.9, pbx + 0.01, 0.082, pbz - 0.44, 0x452068, 6)
  // Crooked straw hat on the dirt
  addCyl(pParts, 0.26, 0.28, 0.04, 12, pbx - 0.75, 0.04, pbz - 0.68, 0xd8be78)
  addCyl(pParts, 0.14, 0.15, 0.12, 10, pbx - 0.75, 0.07, pbz - 0.68, 0xc9a85c)
  lanternPos.push([pbx + 0.2, 2.25, pbz + 0.8])
  poolPos.push([pbx, pbz, 3.6])

  // -------------------------------------------------------------------------
  // H. RAISED FIDDLE & EVENING DANCE STAGE (x: 0, z: -17.6, facing +Z!)
  // -------------------------------------------------------------------------
  const sz = -17.6
  addBox(wParts, 8.6, 0.74, 4.4, 0, 0, sz, 0x6f5136)
  addBox(pParts, 8.75, 0.14, 4.55, 0, 0.64, sz, 0x9c2a22)
  addBox(wParts, 1.5, 0.36, 0.7, -4.7, 0, sz + 1.0, 0x7c5d3e)
  addBox(wParts, 1.5, 0.36, 0.7, 4.7, 0, sz + 1.0, 0x7c5d3e)
  addClothTent(wParts, clothParts, mParts, lanternPos, poolPos, null, {
    cx: 0, cz: sz - 0.1, w: 4.5, d: 8.4, wallH: 3.65, ridgeH: 4.75, yaw: -PI / 2,
    stripeA: 0xa22820, stripeB: 0xf1e5cd, openFront: true, openSides: true
  })
  signSpecs.push({
    title: 'NOELVILLE GRAND DANCE', sub: 'FIDDLES · REELS · EVENING LANTERNS',
    x: 0, y: 3.98, z: sz + 2.40, yaw: 0, w: 6.6, h: 0.92, thick: 0.08, faceAxis: 'z'
  })
  addCyl(pParts, 0.24, 0.28, 1.15, 10, -2.95, 0.80, sz + 0.4, 0x8b4a22)
  addPart(wParts, beamGeo([-2.95, 1.95, sz + 0.4], [-2.95, 2.55, sz + 0.4], 0.04, 0.03, 6), 0x4b2e1b)
  addCyl(pParts, 0.26, 0.26, 0.32, 12, 2.85, 0.80, sz + 0.6, 0xf0e4c8)
  addCyl(pParts, 0.27, 0.27, 0.06, 12, 2.85, 0.80, sz + 0.6, 0xa82a22)
  addCyl(pParts, 0.27, 0.27, 0.06, 12, 2.85, 1.08, sz + 0.6, 0xa82a22)
  for (let fl = 0; fl < 6; fl++) {
    const fxL = -3.2 + fl * 1.28
    addBox(mParts, 0.26, 0.16, 0.22, fxL, 0.74, sz + 2.05, 0x2c2f34)
    lanternPos.push([fxL, 0.90, sz + 2.10])
  }
  poolPos.push(
    [0, -14.2, 6.4], [-3.4, -12.2, 5.4], [3.4, -12.2, 5.4],
    [0, -10.2, 5.8], [-3.2, -9.2, 4.6], [3.2, -9.2, 4.6]
  )

  // -------------------------------------------------------------------------
  // I. OVERHEAD BUNTING, LANTERN GLOBES & NATIVE SOFT-FADE HALOS (burning()!)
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
    [-4.2, 4.92, -15.4, 4.2, 4.92, -15.4],
    [-5.6, 3.2, -8.8, 5.6, 3.2, -8.8]
  ]
  for (let bi = 0; bi < buntingSpans.length; bi++) {
    const [x0, y0, z0, x1, y1, z1] = buntingSpans[bi]
    const nSegs = 9
    for (let k = 0; k < nSegs; k++) {
      const u0 = k / nSegs, u1 = (k + 1) / nSegs
      const sag = u => -0.52 * sin(PI * u)
      const px0 = x0 + (x1 - x0) * u0, py0 = y0 + (y1 - y0) * u0 + sag(u0), pz0 = z0 + (z1 - z0) * u0
      const px1 = x0 + (x1 - x0) * u1, py1 = y0 + (y1 - y0) * u1 + sag(u1), pz1 = z0 + (z1 - z0) * u1
      addPart(mParts, beamGeo([px0, py0, pz0], [px1, py1, pz1], 0.011, 0.011, 4), 0x3b3834)
      const fx = (px0 + px1) * 0.5, fy = (py0 + py1) * 0.5, fz = (pz0 + pz1) * 0.5
      const ang = atan2(x1 - x0, z1 - z0)
      const fGeo = new T.ConeGeometry(0.16, 0.34, 3)
      fGeo.rotateX(PI); fGeo.rotateY(ang); fGeo.translate(fx, fy - 0.18, fz)
      addPart(clothParts, fGeo, flagCols[(bi * 3 + k) % flagCols.length])
      if (k === 2 || k === 4 || k === 6) {
        lanternPos.push([fx, fy - 0.24, fz])
        if (k === 4) poolPos.push([fx, fz, 4.4])
      }
    }
  }

  // Instanced warm paper & glass festoon lantern globes (1 draw call!)
  const globeGeo = new T.SphereGeometry(0.145, 8, 6)
  const globeMat = new T.MeshStandardMaterial({
    color: 0xffeec6,
    emissive: 0xffa838,
    emissiveIntensity: 0.3,
    roughness: 0.28,
    metalness: 0.0
  })
  disposables.push(globeGeo, globeMat)
  const lanternInst = new T.InstancedMesh(globeGeo, globeMat, lanternPos.length)
  lanternInst.castShadow = false
  const tmpM = new T.Matrix4()
  for (let i = 0; i < lanternPos.length; i++) {
    const [lx, ly, lz] = lanternPos[i]
    tmpM.makeTranslation(lx, ly, lz)
    lanternInst.setMatrixAt(i, tmpM)
  }
  lanternInst.instanceMatrix.needsUpdate = true
  host.add(lanternInst)

  // NATIVE SOFT-FADING BILLBOARD LANTERN HALOS via src/flames.js burning()!
  // Smooth inverse-square falloff to true zero alpha (zero hard disc edges!), 1 draw call, 0 ms CPU!
  const haloMesh = burning(lanternPos.map(([lx, ly, lz]) => ['halo', lx, ly, lz, 1.65]))
  haloMesh.visible = false
  host.add(haloMesh)
  disposables.push(haloMesh.geometry) // never dispose shared burning() material

  // Warm golden evening GROUND LIGHT POOLS (1 draw call!)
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
  poolInst.castShadow = false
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
  // J. WARM EVENING POINT LIGHTS (including foreground face-fill for dance!)
  // -------------------------------------------------------------------------
  const isEveningOn = g => (hourOf(g?.w?.time) >= 17.5 || hourOf(g?.w?.time) < 5.5) ? 1 : 0
  if (kit.lights) {
    kit.lights.push(
      { x: 0,    y: 2.65, z: -7.4,  power: 64, colour: 0xffb054, on: isEveningOn },
      { x: -3.6, y: 2.75, z: -9.8,  power: 56, colour: 0xffac4c, on: isEveningOn },
      { x: 3.6,  y: 2.75, z: -9.8,  power: 56, colour: 0xffac4c, on: isEveningOn },
      { x: 0,    y: 2.95, z: -15.2, power: 76, colour: 0xffae48, on: isEveningOn },
      { x: 0,    y: 3.85, z: -2.5,  power: 72, colour: 0xffa840, on: isEveningOn },
      { x: 0,    y: 3.20, z: 4.5,   power: 62, colour: 0xffa43c, on: isEveningOn },
      { x: -6.8, y: 2.85, z: 10.2,  power: 62, colour: 0xffa642, on: isEveningOn },
      { x: 6.8,  y: 2.85, z: 10.6,  power: 62, colour: 0xffa642, on: isEveningOn },
      { x: 0,    y: 3.55, z: 20.5,  power: 66, colour: 0xffa840, on: isEveningOn },
      { x: 8.6,  y: 2.35, z: -10.2, power: 36, colour: 0xffb466, on: isEveningOn }
    )
  }

  // Merge ALL static timber + painted-wood, metal, cloth, and signboards into ONLY 4 draws!
  const wGeo = mergeParts([...wParts, ...pParts]), mGeo = mergeParts(mParts), cGeo = mergeParts(clothParts)
  disposables.push(wGeo, mGeo, cGeo)
  const wMesh = new T.Mesh(wGeo, sharedPaintedWoodMaterial())
  const mMesh = new T.Mesh(mGeo, sharedMetalMaterial())
  const cMesh = new T.Mesh(cGeo, canvasMat)
  wMesh.castShadow = wMesh.receiveShadow = true
  mMesh.castShadow = false; mMesh.receiveShadow = true
  cMesh.castShadow = cMesh.receiveShadow = true
  host.add(wMesh, mMesh, cMesh)

  const signAtlas = buildSignAtlasMesh(signSpecs)
  host.add(signAtlas.mesh)
  disposables.push(...signAtlas.disposables)
  // Freeze static world matrices on all non-moving fairground meshes (saves per-frame matrix traversal)
  host.updateMatrixWorld(true)
  for (const sm of [apronMesh, puddleMesh, wMesh, mMesh, cMesh, signAtlas.mesh, lanternInst, haloMesh, poolInst, crystalOrb]) {
    sm.matrixAutoUpdate = false
    sm.matrixWorldAutoUpdate = false
  }
  polesMesh.matrixAutoUpdate = false
  deckMesh.matrixAutoUpdate = false

  // -------------------------------------------------------------------------
  // K. LIVE 64-PERSON FAIRGROUND CROWD VIA SHARED g.towns.throng
  //    (Exact thr_xch9yg66sk contract + 1.35 m standing-player clearance +
  //     zero-alloc transforms & cached terrain heights for <= 1.5 ms CPU!)
  // -------------------------------------------------------------------------
  const company = fairWatch()
  const activeHands = new Map()
  const yawSite = s.yaw || 0
  const siteCos = cos(yawSite), siteSin = sin(yawSite)
  const danceSecs = clips.dance?.secs || 4.654
  const playerLocal = { x: 0, z: 0 }
  const pwEuler = new T.Euler(0, 0, 0)
  const pwScale = new T.Vector3(1, 1, 1)

  const CROWD_WOMEN = new Set(['goodwife', 'maid', 'crone'])
  function spawnHand(q, throng) {
    const r = seeded(q.seed)
    const isKid = q.as === 'lad' || q.as === 'lass' || q.as === 'cub'
    const isWoman = CROWD_WOMEN.has(q.as)
    // Collapse 17 roles into 4 shared Throng body archetypes (with style: 0) so all 64 fairgoers
    // share just 4 GPU-instanced batches while keeping rich unique dyes, faces, hair, sizes & hats!
    const crowdAs = (isWoman || q.as === 'lass') ? 'goodwife' : 'citizen'
    const look = { ...outfit(crowdAs, r), style: 0 }
    const size = isKid ? 0.72 : 0.94 + r() * 0.11
    let hat = null
    if (q.job === 'silly-fortune') hat = { name: 'tuque', tint: 0x47286a }
    else if ((q.job === 'caller' || q.booth === 'ring' || q.seed % 4 === 0) && !isWoman && q.job !== 'silly-pie-boy') {
      hat = { name: 'tuque', tint: q.seed % 3 === 0 ? 0x9b3126 : q.seed % 3 === 1 ? 0x294666 : 0x3b261b }
    }
    const hand = throng.add({ as: crowdAs, look, size, hat, detail: 2.0 })
    hand.offset = q.pair != null ? 0 : r() * 6
    return hand
  }

  function clearCrowd() {
    for (const h of activeHands.values()) h.leave()
    activeHands.clear()
    for (const q of company) { q.hand = null; q._lx = 1e9; q._lz = 1e9 }
  }

  let nextFairAudio = 6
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
    const bob = 0.22 * sin(wTime * 2.1)
    evenMounts.position.y = bob
    oddMounts.position.y = -bob

    // 2. Barnabe the 412-lb Reclining Hog: slow deep belly breathing + occasional ear flicks!
    const breath = sin(t * 1.45)
    barnabeBody.scale.set(1 + 0.018 * breath, 1 + 0.036 * breath, 1)
    const flickL = pow(max(0, sin(t * 0.62) * sin(t * 11.5)), 8)
    barnabeEarL.rotation.z = flickL * 0.52
    barnabeEarL.rotation.x = flickL * 0.24

    // 3. Silly Scene 1: Wobbling oversized 2.3 m prize turnip
    turnipGroup.rotation.z = sin(t * 2.2) * 0.11
    turnipGroup.rotation.x = cos(t * 1.6) * 0.05
    turnipGroup.position.x = -5.0 + sin(t * 1.4) * 0.07

    // 4. Silly Scene 2: Mystical pulsing crystal ball glow (culled when far across the midway)
    let pLoc = null
    if (g?.walker && Number.isFinite(g.walker.x) && Number.isFinite(g.walker.z)) {
      const wdx = g.walker.x - s.x, wdz = g.walker.z - s.z
      playerLocal.x = wdx * siteCos - wdz * siteSin
      playerLocal.z = wdx * siteSin + wdz * siteCos
      pLoc = playerLocal
    }
    const nearOrb = !pLoc || hypot(pLoc.x - 9.55, pLoc.z + 10.2) < 13
    crystalOrb.visible = nearOrb
    if (nearOrb) orbMat.emissiveIntensity = 0.55 + 0.45 * glow + 0.2 * sin(t * 2.8)

    // 5. Spinning paper pinwheels (1 InstancedMesh update!)
    for (let i = 0; i < pinwheelSpecs.length; i++) {
      const pw = pinwheelSpecs[i]
      tmpPos.set(pw.x, pw.y, pw.z)
      pwEuler.x = t * pw.spd
      tmpQ.setFromEuler(pwEuler)
      tmpM.compose(tmpPos, tmpQ, pwScale)
      pwInst.setMatrixAt(i, tmpM)
    }
    pwInst.instanceMatrix.needsUpdate = true

    // 6. Evening visual transformation: backlit cloth tents, bright globes, soft native halos & pools!
    globeMat.emissiveIntensity = 0.30 + 3.1 * glow
    haloMesh.visible = glow > 0.02
    poolMat.opacity = 0.56 * glow
    poolInst.visible = glow > 0.02
    canvasMat.emissiveIntensity = 0.20 * glow

    // 7. Ring Toss live aiming ring sweep + thrown flying ring
    const nearRing = !pLoc || hypot(pLoc.x + 7.62, pLoc.z - 10.2) < 10
    aimRingMesh.visible = nearRing
    if (nearRing) {
      const rtWave = ringTossWave(wTime)
      aimRingMesh.position.set(-7.62, 1.42 + 0.04 * sin(t * 4), 10.2 + rtWave.x * 1.15)
      aimRingMesh.rotation.z = rtWave.x * 0.18
    }
    const rtState = state?.state?.[s.id + '.ringtoss']
    const rtAge = rtState ? (wTime - rtState.at) : -1
    if (rtAge >= 0 && rtAge < 2.2) {
      const u = min(1, rtAge / 0.65)
      thrownRingMesh.visible = true
      thrownRingMesh.position.set(-7.2 + (-8.05 + 7.2) * u, 1.38 + sin(u * PI) * 0.68 - u * 0.28, 10.2 + (rtState.x || 0) * 1.05 * u)
      thrownRingMesh.rotation.y = rtAge * 8
    } else {
      thrownRingMesh.visible = false
    }

    // 8. High-Striker live strength gauge pointer + launching iron puck + ringing crown bell
    const hsWave = strikerWave(wTime)
    strikerPtrMesh.position.y = 0.95 + hsWave.power * 2.15
    const hsState = state?.state?.[s.id + '.striker']
    const hsAge = hsState ? (wTime - hsState.at) : -1
    if (hsAge >= 0 && hsAge < 4.2) {
      const u = hsAge < 0.85 ? hsAge / 0.85 : max(0, 1 - (hsAge - 0.85) / 2.4)
      const peak = 1.2 + 5.15 * (hsState.score ?? 0.85)
      puckMesh.position.y = 0.72 + peak * sin(min(1, u) * PI * 0.5)
      crownBellGroup.rotation.z = (hsState.bell && hsAge > 0.65 && hsAge < 3.6)
        ? sin((hsAge - 0.65) * 18) * max(0, 1 - (hsAge - 0.65) / 2.9) * 0.36
        : 0
    } else {
      puckMesh.position.y = 0.72 + 0.05 * abs(sin(t * 1.2))
      crownBellGroup.rotation.z = 0
    }

    // 9. Gentle spatial existing audio cues
    if (d < 55 && g?.sound?.emit && t >= nextFairAudio) {
      nextFairAudio = t + (evening ? 7.5 : 11.5)
      if (evening) {
        const ax = s.x + -13.5 * siteSin, az = s.z + -13.5 * siteCos
        g.sound.emit((Math.floor(t) % 2 === 0) ? 'clap' : 'isle-fiddler', { at: { x: ax, y: s.y + 1.8, z: az } })
      } else {
        const ax = s.x + 9.2 * siteCos - 1.5 * siteSin, az = s.z - 9.2 * siteSin - 1.5 * siteCos
        g.sound.emit((Math.floor(t) % 3 === 0) ? 'pig' : 'creak', { at: { x: ax, y: s.y + 1.2, z: az } })
      }
    }

    // 10. Update 64-person crowd through shared g.towns.throng (zero-alloc + player avoidance!)
    const throng = g?.towns?.throng
    const chart = g?.shore
    if (!throng) return
    if (d > 140) {
      if (activeHands.size) clearCrowd()
      return
    }

    for (let i = 0; i < company.length; i++) {
      const q = company[i]
      const p = q.pose
      const visible = fairLife(q, wTime, p, t, pLoc)
      if (!q.hand) {
        if (!visible) continue
        q.hand = spawnHand(q, throng)
        activeHands.set(q.id, q.hand)
        q._lx = 1e9; q._lz = 1e9
      }
      if (!visible) {
        q.hand.hide()
        continue
      }
      const wx = s.x + p.x * siteCos + p.z * siteSin
      const wz = s.z - p.x * siteSin + p.z * siteCos
      if (abs(wx - q._lx) > 0.02 || abs(wz - q._lz) > 0.02) {
        q._lx = wx
        q._lz = wz
        q._wy = (chart ? chart.height(wx, wz) : s.y + ground(p.x, p.z)) + 0.055
      }
      const run = p.clip === 'dance' ? p.cycles * danceSecs : p.run
      q.hand.put(wx, q._wy + (p.yOff || 0), wz, yawSite + p.a, p.clip, run, p.prop)
    }
  }

  onKitClose(kit, () => {
    clearCrowd()
    host.removeFromParent()
    for (const disp of disposables) disp.dispose()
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
