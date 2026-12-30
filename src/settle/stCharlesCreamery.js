// Bespoke WebGPU PBR architecture for St-Charles Stone Creamery (Highway 535):
// - Two-storey Nipissing fieldstone rubble creamery house built directly into a
//   real hillside bank, with dressed granite corner quoins, arched cellar entry,
//   steep cedar-shingle roof, fieldstone chimney, verdigris copper dairy cupola,
//   and upper timber receiving gallery with copper curd vat & lactometer bench.
// - Walk-down sunken dressed-granite cellar staircase between rubble cheek walls
//   descending into a dark, cool stone-vaulted cheese cellar lined with cedar
//   curing racks holding ~96 small pungent ripe cellar cheeses, brine crocks,
//   soft native WebGPU burning() lantern halos, warm cellar lights & subtle mist.
// - Layered feathered yard ground apron, dry-stone road piers, upturned milk-can
//   rack, evening lantern pools, and a lively parish crowd via g.towns.throng.
// Pure Three.js standard PBR materials (WebGPU native, zero em dashes).
import * as T from 'three'
import { registerBuilding, registerProp } from './registry.js'
import {
  addPart, mergeParts, beamGeo, onKitClose,
  sharedTimberMaterial, sharedPaintedWoodMaterial, sharedMetalMaterial
} from '../wonders/stopArt.js'
import { burning } from '../flames.js'
import { seeded } from '../../shared/rules.js'
import { hourOf } from '../../shared/settle/kit.js'
import { outfit } from '../wardrobe.js'

const { PI, sin, cos, abs, min, max, hypot, atan2, floor } = Math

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

function addSphere(parts, r, sx, sy, sz, cx, cy, cz, col, segs = 9) {
  const g = new T.SphereGeometry(r, segs, max(6, segs - 2))
  if (sx !== 1 || sy !== 1 || sz !== 1) g.scale(sx, sy, sz)
  g.translate(cx, cy, cz)
  addPart(parts, g, col)
}

function freezeStatic(obj) {
  obj.updateMatrix()
  obj.matrixAutoUpdate = false
  obj.matrixWorldAutoUpdate = false
}

function makeCanvasTex(w, h, draw, { repeat = false, srgb = true } = {}) {
  if (typeof document === 'undefined') return null
  const c = document.createElement('canvas')
  c.width = w; c.height = h
  draw(c.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(c)
  if (srgb) tex.colorSpace = T.SRGBColorSpace
  if (repeat) {
    tex.wrapS = T.RepeatWrapping
    tex.wrapT = T.RepeatWrapping
  }
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

// ---------------------------------------------------------------------------
// 1. SHARED PROCEDURAL PBR MATERIALS (rubble stone, dressed granite, signs, ground)
// ---------------------------------------------------------------------------
let _rubbleMat = null
function sharedRubbleStoneMaterial() {
  if (_rubbleMat) return _rubbleMat
  const rng = makeRng(4419)
  const stones = []
  const W = 512, H = 512
  // Authentic weathered Nipissing Shield fieldstone: cool granite greys, muted dusty rose,
  // subtle pale ochre (half saturation, zero bright orange!) & irregular broken-coursed polygons!
  const palette = [
    [176, 178, 175], [158, 162, 161], [142, 146, 148], [186, 184, 178],
    [176, 166, 162], [166, 156, 153], // muted half-saturation dusty rose gneiss
    [168, 157, 145], [156, 148, 138], // subtle iron-flecked ochre/buff
    [164, 164, 160], [148, 150, 146]  // split grey Shield boulders
  ]
  let rowY = 0, rowIdx = 0
  while (rowY < H) {
    const rowH = 34 + floor(rng() * 34)
    let x = -floor(rng() * 54) - (rowIdx % 2) * 26
    rowIdx++
    while (x < W + 48) {
      const big = rng() < 0.24
      const spall = !big && rng() < 0.24
      const sw = spall ? (22 + floor(rng() * 24)) : big ? (66 + floor(rng() * 44)) : (36 + floor(rng() * 44))
      const sh = (spall ? rowH * 0.62 : big ? rowH * 1.18 : rowH * (0.76 + rng() * 0.34)) - 3
      const jitterY = (rng() - 0.5) * 14
      const base = palette[floor(rng() * palette.length)]
      const shade = 0.88 + rng() * 0.20
      const nVerts = 6 + floor(rng() * 3)
      const pts = []
      for (let k = 0; k < nVerts; k++) {
        const ang = (k / nVerts) * PI * 2 + (rng() - 0.5) * 0.28
        const radK = 0.78 + rng() * 0.26
        pts.push([cos(ang) * radK, sin(ang) * radK])
      }
      stones.push({
        x, y: rowY + jitterY, w: sw - 4, h: sh - 3,
        r: min(255, floor(base[0] * shade)),
        g: min(255, floor(base[1] * shade)),
        b: min(255, floor(base[2] * shade)),
        moss: rng() < 0.18,
        tilt: (rng() - 0.5) * 0.18,
        pts
      })
      x += sw - floor(rng() * 6)
    }
    rowY += rowH
  }

  const drawStoneShape = (ctx, s, ox = 0, oy = 0) => {
    ctx.save()
    ctx.translate(s.x + ox + s.w * 0.5, s.y + oy + s.h * 0.5)
    ctx.rotate(s.tilt)
    const hw = s.w * 0.5, hh = s.h * 0.5
    const pts = s.pts
    ctx.beginPath()
    for (let k = 0; k < pts.length; k++) {
      const a = pts[k], b = pts[(k + 1) % pts.length]
      const mx = ((a[0] + b[0]) * 0.5) * hw, my = ((a[1] + b[1]) * 0.5) * hh
      if (k === 0) ctx.moveTo(mx, my)
      ctx.quadraticCurveTo(b[0] * hw, b[1] * hh, ((b[0] + pts[(k + 2) % pts.length][0]) * 0.5) * hw, ((b[1] + pts[(k + 2) % pts.length][1]) * 0.5) * hh)
    }
    ctx.closePath()
    ctx.fill()
    ctx.restore()
  }

  const map = makeCanvasTex(W, H, ctx => {
    // Recessed lime-sand mortar bed
    ctx.fillStyle = '#cfc9bc'
    ctx.fillRect(0, 0, W, H)
    for (let i = 0; i < 420; i++) {
      ctx.fillStyle = i % 2 ? 'rgba(92,86,74,0.16)' : 'rgba(218,210,192,0.15)'
      ctx.fillRect(rng() * W, rng() * H, 4 + rng() * 14, 3 + rng() * 8)
    }
    for (const s of stones) {
      for (const ox of [0, -W, W]) {
        for (const oy of [0, -H, H]) {
          if (s.x + ox + s.w < -8 || s.x + ox > W + 8 || s.y + oy + s.h < -8 || s.y + oy > H + 8) continue
          // Dark shadow rim in mortar groove
          ctx.fillStyle = 'rgba(72,64,56,0.34)'
          drawStoneShape(ctx, { ...s, w: s.w + 3, h: s.h + 3 }, ox + 1.5, oy + 2.0)
          // Stone face
          ctx.fillStyle = `rgb(${s.r},${s.g},${s.b})`
          drawStoneShape(ctx, s, ox, oy)
          // Top bevel highlight
          ctx.fillStyle = 'rgba(250,245,232,0.22)'
          drawStoneShape(ctx, { ...s, w: s.w * 0.78, h: s.h * 0.42 }, ox + s.w * 0.08, oy + s.h * 0.08)
          if (s.moss) {
            ctx.fillStyle = 'rgba(84,104,64,0.22)'
            drawStoneShape(ctx, { ...s, w: s.w * 0.55, h: s.h * 0.48 }, ox + s.w * 0.1, oy + s.h * 0.44)
          }
        }
      }
    }
  }, { repeat: true, srgb: true })

  const bump = makeCanvasTex(W, H, ctx => {
    ctx.fillStyle = '#2c2c2c'
    ctx.fillRect(0, 0, W, H)
    for (const s of stones) {
      for (const ox of [0, -W, W]) {
        for (const oy of [0, -H, H]) {
          if (s.x + ox + s.w < -8 || s.x + ox > W + 8 || s.y + oy + s.h < -8 || s.y + oy > H + 8) continue
          ctx.fillStyle = '#d4d4d4'
          drawStoneShape(ctx, s, ox, oy)
        }
      }
    }
  }, { repeat: true, srgb: false })

  if (map) map.repeat.set(1.6, 1.6)
  if (bump) bump.repeat.set(1.6, 1.6)
  _rubbleMat = new T.MeshStandardMaterial({
    name: 'St-Charles fieldstone rubble masonry',
    map,
    bumpMap: bump,
    bumpScale: 0.045,
    vertexColors: true,
    roughness: 0.90,
    metalness: 0.03
  })
  _rubbleMat.userData.shared = true
  return _rubbleMat
}

let _graniteMat = null
function sharedDressedGraniteMaterial() {
  if (_graniteMat) return _graniteMat
  const rng = makeRng(4493)
  const map = makeCanvasTex(256, 256, (ctx, W, H) => {
    ctx.fillStyle = '#a8a094'
    ctx.fillRect(0, 0, W, H)
    for (let i = 0; i < 950; i++) {
      const c = rng()
      ctx.fillStyle = c < 0.35 ? 'rgba(66,62,56,0.22)' : c < 0.7 ? 'rgba(215,208,195,0.20)' : 'rgba(136,120,108,0.18)'
      ctx.fillRect(rng() * W, rng() * H, 2 + rng() * 6, 2 + rng() * 5)
    }
    // Chisel grain bands
    ctx.strokeStyle = 'rgba(72,68,62,0.16)'
    ctx.lineWidth = 2
    for (let y = 16; y < H; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
    }
  }, { repeat: true, srgb: true })
  if (map) map.repeat.set(1.5, 1.5)
  _graniteMat = new T.MeshStandardMaterial({
    name: 'St-Charles dressed granite trim',
    map,
    vertexColors: true,
    roughness: 0.84,
    metalness: 0.04
  })
  _graniteMat.userData.shared = true
  return _graniteMat
}

let _fasciaSignMat = null
function sharedCreameryFasciaSignMaterial() {
  if (_fasciaSignMat) return _fasciaSignMat
  const map = makeCanvasTex(1024, 224, (ctx, W, H) => {
    // Deep slate-blue painted pine fascia board with cream & gold lettering
    const bg = ctx.createLinearGradient(0, 0, 0, H)
    bg.addColorStop(0, '#274050')
    bg.addColorStop(1, '#1c2f3c')
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    // Subtle wood plank seams
    ctx.strokeStyle = 'rgba(12,18,24,0.35)'
    ctx.lineWidth = 2
    for (const y of [74, 150]) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
    }
    // Cream border & corner studs
    ctx.strokeStyle = '#efe3c6'
    ctx.lineWidth = 6
    ctx.strokeRect(14, 14, W - 28, H - 28)
    ctx.strokeStyle = '#d4aa54'
    ctx.lineWidth = 2
    ctx.strokeRect(24, 24, W - 48, H - 48)
    ctx.fillStyle = '#f6ecd4'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold 62px Georgia, serif'
    ctx.fillText('FROMAGERIE ST-CHARLES', W * 0.5, 86)
    ctx.fillStyle = '#e4be6c'
    ctx.font = 'bold 34px Georgia, serif'
    ctx.fillText("CAVE D'AFFINAGE · STONE CELLAR CHEESES", W * 0.5, 156)
  })
  _fasciaSignMat = new T.MeshStandardMaterial({
    name: 'St-Charles creamery fascia sign',
    map,
    roughness: 0.72,
    metalness: 0.04
  })
  _fasciaSignMat.userData.shared = true
  return _fasciaSignMat
}

let _vernerBoardMat = null
function sharedVernerChalkboardMaterial() {
  if (_vernerBoardMat) return _vernerBoardMat
  const map = makeCanvasTex(512, 320, (ctx, W, H) => {
    ctx.fillStyle = '#252829'
    ctx.fillRect(0, 0, W, H)
    ctx.strokeStyle = '#6c5238'
    ctx.lineWidth = 14
    ctx.strokeRect(7, 7, W - 14, H - 14)
    ctx.fillStyle = '#ece6d4'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = 'bold 30px Georgia, serif'
    ctx.fillText('GERMAINE\'S CELLAR TALLY', W * 0.5, 54)
    ctx.strokeStyle = 'rgba(236,230,212,0.5)'
    ctx.lineWidth = 2
    ctx.beginPath(); ctx.moveTo(46, 82); ctx.lineTo(W - 46, 82); ctx.stroke()
    ctx.font = 'italic 24px Georgia, serif'
    ctx.fillStyle = '#f2d99b'
    ctx.fillText('Ripe Wash-Rind Rounds: 14 Weeks', W * 0.5, 124)
    ctx.fillStyle = '#dce6e8'
    ctx.font = '21px Georgia, serif'
    ctx.fillText('Verner Siding 3-Ton Cheddar:', W * 0.5, 182)
    ctx.fillStyle = '#f0a288'
    ctx.font = 'bold 22px Georgia, serif'
    ctx.fillText('"Fits through no door & tastes', W * 0.5, 222)
    ctx.fillText('of beeswax, not milk!"', W * 0.5, 254)
  })
  _vernerBoardMat = new T.MeshStandardMaterial({
    name: 'St-Charles cellar rivalry chalkboard',
    map,
    roughness: 0.88,
    metalness: 0.02
  })
  _vernerBoardMat.userData.shared = true
  return _vernerBoardMat
}

let _poolMat = null
function sharedWarmPoolMaterial() {
  if (_poolMat) return _poolMat
  const map = makeCanvasTex(128, 128, (ctx, W, H) => {
    const g = ctx.createRadialGradient(W * 0.5, H * 0.5, 2, W * 0.5, H * 0.5, W * 0.5)
    g.addColorStop(0, 'rgba(255,198,108,0.85)')
    g.addColorStop(0.45, 'rgba(255,164,72,0.34)')
    g.addColorStop(0.82, 'rgba(255,134,48,0.06)')
    g.addColorStop(1, 'rgba(255,120,40,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
  })
  _poolMat = new T.MeshBasicMaterial({
    name: 'St-Charles warm lantern pool',
    map,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: T.AdditiveBlending
  })
  _poolMat.userData.shared = true
  return _poolMat
}

let _wispMat = null
function sharedRipenessWispMaterial() {
  if (_wispMat) return _wispMat
  const map = makeCanvasTex(128, 128, (ctx, W, H) => {
    const g = ctx.createRadialGradient(W * 0.5, H * 0.5, 2, W * 0.5, H * 0.5, W * 0.5)
    g.addColorStop(0, 'rgba(222,226,184,0.42)')
    g.addColorStop(0.55, 'rgba(202,212,164,0.16)')
    g.addColorStop(1, 'rgba(188,198,150,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, W, H)
  })
  _wispMat = new T.MeshBasicMaterial({
    name: 'St-Charles cellar ripeness mist',
    map,
    transparent: true,
    opacity: 0.17,
    depthWrite: false,
    side: T.DoubleSide
  })
  _wispMat.userData.shared = true
  return _wispMat
}

let _yardGroundMat = null
function sharedCreameryGroundMaterial() {
  if (_yardGroundMat) return _yardGroundMat
  const W = 1024, H = 1024
  const rng = makeRng(8842)
  // Maps site-local lx in [-24, +24], lz in [-16, +24] -> pixel (px, py)
  const px = lx => ((lx + 24) / 48) * W
  const py = lz => ((lz + 16) / 40) * H
  const rxS = m => (m / 48) * W
  const ryS = m => (m / 40) * H

  const map = makeCanvasTex(W, H, ctx => {
    // A. Feathered irregular crushed-gravel & dark-earth yard footprint
    const lobes = [
      [0, 10.5, 16.5, 11.5, 0.96],
      [0, 19.5, 9.8, 6.2, 0.92],
      [-11.5, 7.5, 9.0, 8.2, 0.86],
      [11.5, 6.2, 9.2, 8.4, 0.88],
      [0, 1.8, 7.4, 4.6, 0.92]
    ]
    for (const [bx, bz, rx, rz, alpha] of lobes) {
      const cx = px(bx), cy = py(bz), rad = max(rxS(rx), ryS(rz))
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(rxS(rx) / rad, ryS(rz) / rad)
      const g = ctx.createRadialGradient(0, 0, rad * 0.40, 0, 0, rad)
      g.addColorStop(0, `rgba(134,126,114,${alpha})`)
      g.addColorStop(0.72, `rgba(120,112,98,${(alpha * 0.86).toFixed(2)})`)
      g.addColorStop(0.92, `rgba(94,98,66,${(alpha * 0.42).toFixed(2)})`)
      g.addColorStop(1, 'rgba(84,94,58,0)')
      ctx.fillStyle = g
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, PI * 2); ctx.fill()
      ctx.restore()
    }

    ctx.globalCompositeOperation = 'source-atop'

    // B. Strong multi-scale crushed Nipissing gravel, dark damp loam & Shield pink-grit beds
    for (let i = 0; i < 340; i++) {
      const x = rng() * W, y = rng() * H, rad = 18 + rng() * 68
      const p = rng()
      const rgb = p < 0.32
        ? '76,62,48'     // dark damp clay-loam
        : p < 0.62
          ? '158,154,148' // crushed grey granite gravel
          : p < 0.84
            ? '168,140,126' // pink Shield grit
            : '112,94,72'   // trodden ochre dirt
      const rg = ctx.createRadialGradient(x, y, 0, x, y, rad)
      rg.addColorStop(0, 'rgba(' + rgb + ',0.32)')
      rg.addColorStop(0.65, 'rgba(' + rgb + ',0.14)')
      rg.addColorStop(1, 'rgba(' + rgb + ',0)')
      ctx.fillStyle = rg
      ctx.beginPath(); ctx.arc(x, y, rad, 0, PI * 2); ctx.fill()
    }

    // C. Trampled green weed & clover islands breaking up the open yard!
    const weedIslands = [
      [-5.6, 12.2, 2.4, 1.8], [-7.2, 4.4, 2.8, 2.2], [5.8, 13.8, 2.6, 2.1],
      [7.4, 1.8, 2.5, 1.9], [-2.8, 4.8, 1.8, 1.4], [3.6, 5.4, 1.9, 1.5],
      [-4.2, 18.2, 2.4, 1.6], [4.6, 18.0, 2.5, 1.7], [8.8, 11.4, 2.8, 2.2],
      [-10.2, 12.6, 2.6, 2.0], [11.2, 7.4, 2.3, 1.9], [1.6, 15.6, 1.6, 1.3]
    ]
    for (const [wx, wz, wrx, wrz] of weedIslands) {
      const cx = px(wx), cy = py(wz), rad = max(rxS(wrx), ryS(wrz))
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(rxS(wrx) / rad, ryS(wrz) / rad)
      const wg = ctx.createRadialGradient(0, 0, rad * 0.12, 0, 0, rad)
      wg.addColorStop(0, 'rgba(68,94,42,0.78)')
      wg.addColorStop(0.58, 'rgba(84,104,50,0.52)')
      wg.addColorStop(1, 'rgba(94,104,56,0)')
      ctx.fillStyle = wg
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, PI * 2); ctx.fill()
      ctx.restore()
      // Individual grass blades & clover specks inside each weed island
      for (let k = 0; k < 28; k++) {
        const a = rng() * PI * 2, d = rng() * 0.85
        const gx = px(wx + cos(a) * wrx * d), gy = py(wz + sin(a) * wrz * d)
        ctx.fillStyle = k % 5 === 0 ? 'rgba(182,188,128,0.55)' : 'rgba(54,82,32,0.68)'
        ctx.fillRect(gx, gy, 2.2, 3.8)
      }
    }

    // D. Deep dark muddy milk-wagon wheel ruts from Hwy 535 -> weigh-stand -> Curd Press -> tinsmith!
    ctx.lineCap = 'round'
    for (const off of [-0.74, 0.74]) {
      // Soft outer mud shoulder
      ctx.strokeStyle = 'rgba(72,56,40,0.42)'
      ctx.lineWidth = rxS(0.62)
      ctx.beginPath()
      ctx.moveTo(px(off), py(23.5))
      ctx.quadraticCurveTo(px(-1.3 + off), py(15.6), px(0.6 + off), py(10.6))
      ctx.quadraticCurveTo(px(5.2 + off), py(7.8), px(11.4 + off), py(5.4))
      ctx.stroke()
      // Deep dark wheel groove core
      ctx.strokeStyle = 'rgba(46,36,26,0.66)'
      ctx.lineWidth = rxS(0.26)
      ctx.beginPath()
      ctx.moveTo(px(off), py(23.5))
      ctx.quadraticCurveTo(px(-1.3 + off), py(15.6), px(0.6 + off), py(10.6))
      ctx.quadraticCurveTo(px(5.2 + off), py(7.8), px(11.4 + off), py(5.4))
      ctx.stroke()
    }

    // E. Narrow twin cheese-cart wheel tracks swinging from cellar stairs -> Curd Press -> weigh-stand!
    for (const off of [-0.46, 0.46]) {
      ctx.strokeStyle = 'rgba(54,44,34,0.56)'
      ctx.lineWidth = rxS(0.18)
      ctx.beginPath()
      ctx.moveTo(px(off), py(3.1))
      ctx.quadraticCurveTo(px(-2.4 + off), py(6.8), px(-2.8 + off), py(11.5))
      ctx.quadraticCurveTo(px(-3.1 + off), py(14.8), px(-3.6 + off), py(17.2))
      ctx.stroke()
      // Second cart arc swinging right around the Curd Press to the milk-cart
      ctx.strokeStyle = 'rgba(58,46,34,0.46)'
      ctx.lineWidth = rxS(0.16)
      ctx.beginPath()
      ctx.moveTo(px(off), py(3.4))
      ctx.quadraticCurveTo(px(3.2 + off), py(6.2), px(6.8 + off), py(6.0))
      ctx.stroke()
    }

    // F. Dark wet mud rings underneath the two glossy yard rainwater puddles!
    for (const [pux, puz, prx, prz] of [[2.2, 12.8, 1.85, 2.35], [-2.9, 11.2, 1.45, 1.95]]) {
      const cx = px(pux), cy = py(puz), rad = max(rxS(prx), ryS(prz))
      ctx.save()
      ctx.translate(cx, cy)
      ctx.scale(rxS(prx) / rad, ryS(prz) / rad)
      const pg = ctx.createRadialGradient(0, 0, rad * 0.25, 0, 0, rad)
      pg.addColorStop(0, 'rgba(34,28,22,0.82)')
      pg.addColorStop(0.65, 'rgba(52,42,32,0.55)')
      pg.addColorStop(1, 'rgba(62,50,38,0)')
      ctx.fillStyle = pg
      ctx.beginPath(); ctx.arc(0, 0, rad, 0, PI * 2); ctx.fill()
      ctx.restore()
    }

    // G. Pale granite stepping flagstones leading down to the cellar stairs & around the press
    for (let k = 0; k < 16; k++) {
      const fx = px((k % 2 ? 0.56 : -0.56) + (rng() - 0.5) * 0.28)
      const fy = py(3.0 + k * 0.36)
      ctx.fillStyle = k % 2 ? 'rgba(176,170,158,0.78)' : 'rgba(154,148,138,0.72)'
      ctx.beginPath()
      ctx.ellipse(fx, fy, rxS(0.42 + rng() * 0.14), ryS(0.28 + rng() * 0.10), (rng() - 0.5) * 0.35, 0, PI * 2)
      ctx.fill()
    }

    // H. Charcoal-soot & metal grit outside Ovide's tinsmith shop (+12.2, +4.6)
    const sg = ctx.createRadialGradient(px(12.2), py(4.6), 4, px(12.2), py(4.6), rxS(4.6))
    sg.addColorStop(0, 'rgba(46,42,38,0.54)')
    sg.addColorStop(1, 'rgba(46,42,38,0)')
    ctx.fillStyle = sg
    ctx.beginPath(); ctx.arc(px(12.2), py(4.6), rxS(4.6), 0, PI * 2); ctx.fill()

    // I. Dense multi-tone crushed granite gravel grit (grey, pink, white quartz & dark mica)
    for (let i = 0; i < 9500; i++) {
      const rPick = rng()
      ctx.fillStyle = rPick < 0.28
        ? 'rgba(218,214,206,0.40)'
        : rPick < 0.52
          ? 'rgba(186,148,134,0.34)'
          : rPick < 0.78
            ? 'rgba(54,48,40,0.34)'
            : 'rgba(142,138,132,0.32)'
      ctx.fillRect(rng() * W, rng() * H, 1 + rng() * 1.6, 1 + rng() * 1.6)
    }
  })

  _yardGroundMat = new T.MeshStandardMaterial({
    name: 'St-Charles layered gravel yard ground',
    map,
    transparent: true,
    roughness: 0.94,
    metalness: 0.0,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -2
  })
  _yardGroundMat.userData.shared = true
  return _yardGroundMat
}

// ---------------------------------------------------------------------------
// 2. HERO TWO-STOREY RUBBLE-STONE CREAMERY HOUSE & WALK-DOWN CHEESE CELLAR
//    Registered as custom building 'creamery-stone-house' (11.4 x 8.6 m)
//    Building local coords: y = 0 at b._y (-0.95 relative to s.y)
//    +z = front (downhill toward yard & Highway 535), -z = back (into hillside)
// ---------------------------------------------------------------------------
export function buildCreameryStoneHouse(kit, bldg, by) {
  const { root, lights, chimneys, ground } = kit
  const W = bldg.w || 11.4
  const D = bldg.d || 8.6
  const hw = W * 0.5 // 5.7
  const hd = D * 0.5 // 4.3
  const cellH = 2.86
  const upperH = 5.72
  const ridgeH = upperH + (bldg.ridge || 2.8) // 8.52
  const doorW = bldg.door || 2.0

  const host = new T.Group()
  host.name = 'St-Charles Two-Storey Stone Creamery & Cellar'
  host.position.set(bldg.x, by, bldg.z)
  host.rotation.y = bldg.a || 0
  root.add(host)

  const disposables = []
  const rubbleParts = []
  const graniteParts = []
  const timberParts = []
  const paintParts = []
  const metalParts = []
  const rng = makeRng(1898)

  // Stone colour palette (cellar walls darker/damper, upper stone warmer/drier)
  const cellarStone = 0xd6cfc3
  const upperStone = 0xf4efe6
  const dampFloor = 0x625f58
  const trimGranite = 0xe8e2d6
  const darkOak = 0x4f3b28
  const cedar = 0x866748
  const paleCedar = 0x9b7a57
  const shutterBlue = 0x315064
  const verdigris = 0x4c7e6c
  const ironDark = 0x323130
  const copperCol = 0xc47948
  const brassCol = 0xd6ae54

  // -------------------------------------------------------------------------
  // A. CELLAR FLOOR, DRAINAGE CHANNEL & LOWER RUBBLE-STONE WALLS (y = 0..2.86)
  // -------------------------------------------------------------------------
  const wallT = 0.54
  // Thick damp flagstone cellar floor (y = 0.08) + foundation skirt down to -0.45
  addBox(graniteParts, W + 0.16, 0.53, D + 0.16, 0, -0.45, 0, dampFloor)
  // Central narrow recessed-look stone drainage channel along cellar aisle
  addBox(graniteParts, 0.28, 0.025, D - 1.2, 0, 0.075, -0.1, 0x464540)
  // Stone doorway threshold sill
  addBox(graniteParts, doorW + 0.46, 0.14, 0.72, 0, -0.02, hd, trimGranite)

  // Lower storey back wall (-z) - buried straight into the hillside bank!
  addBox(rubbleParts, W, cellH + 0.15, wallT, 0, -0.05, -hd + wallT * 0.5, cellarStone)
  // Lower storey left (-x) & right (+x) walls
  addBox(rubbleParts, wallT, cellH + 0.15, D - wallT, -hw + wallT * 0.5, -0.05, 0, cellarStone)
  addBox(rubbleParts, wallT, cellH + 0.15, D - wallT, hw - wallT * 0.5, -0.05, 0, cellarStone)
  // Lower storey front wall (+z) split around the wide 2.0 m arched cellar doorway!
  const sideW = (W - doorW) * 0.5
  addBox(rubbleParts, sideW, cellH + 0.15, wallT, -hw + sideW * 0.5, -0.05, hd - wallT * 0.5, cellarStone)
  addBox(rubbleParts, sideW, cellH + 0.15, wallT, hw - sideW * 0.5, -0.05, hd - wallT * 0.5, cellarStone)
  // Spandrel stone wall above arched cellar doorway (y = 2.38..2.90)
  addBox(rubbleParts, doorW + 0.2, 0.54, wallT, 0, 2.36, hd - wallT * 0.5, cellarStone)

  // Dressed granite cellar doorway jambs & radiating arch voussoirs!
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 5; k++) {
      const qW = k % 2 === 0 ? 0.34 : 0.26
      addBox(graniteParts, qW, 0.36, wallT + 0.10, sx * (doorW * 0.5 + qW * 0.45), 0.10 + k * 0.38, hd - wallT * 0.5, trimGranite)
    }
  }
  // 9 radiating granite arch voussoirs + proud central keystone!
  const archR = doorW * 0.5 + 0.12
  const archCy = 1.96
  for (let i = 0; i < 9; i++) {
    const ang = -PI * 0.44 + (i / 8) * (PI * 0.88)
    const isKey = i === 4
    const vx = sin(ang) * archR
    const vy = archCy + cos(ang) * (archR * 0.44)
    addBox(
      graniteParts,
      isKey ? 0.26 : 0.22,
      isKey ? 0.42 : 0.32,
      wallT + (isKey ? 0.16 : 0.10),
      vx, vy - 0.16, hd - wallT * 0.5,
      isKey ? 0xd4ccbe : trimGranite,
      0, 0, -ang * 0.65
    )
  }

  // Swung-open heavy iron-strapped dark-oak double cellar doors pinned flat against outer stone wall!
  for (const sx of [-1, 1]) {
    const leafW = doorW * 0.46
    const hingeX = sx * (doorW * 0.5 + 0.02)
    const hingeZ = hd + 0.04
    const swing = -sx * 0.24 // swung wide open against front masonry, doorway 100% clear!
    const dx = sx * cos(0.24) * (leafW * 0.5)
    const dz = sin(0.24) * (leafW * 0.5)
    addBox(timberParts, leafW, 2.02, 0.085, hingeX + dx, 0.10, hingeZ + dz, darkOak, swing)
    for (const hy of [0.48, 1.56]) {
      addBox(metalParts, leafW * 0.78, 0.072, 0.105, hingeX + dx, hy, hingeZ + dz, ironDark, swing)
    }
  }

  // Two recessed arched iron-barred cellar ventilation grates on front cellar wall!
  for (const vx of [-3.55, 3.55]) {
    addBox(graniteParts, 1.18, 0.14, wallT + 0.12, vx, 1.48, hd - wallT * 0.5, trimGranite)
    addBox(graniteParts, 1.18, 0.16, wallT + 0.12, vx, 2.18, hd - wallT * 0.5, trimGranite)
    addBox(metalParts, 0.96, 0.58, 0.08, vx, 1.62, hd - 0.10, 0x1e1d1b) // dark cellar vent recess
    for (let b = -3; b <= 3; b++) {
      addBox(metalParts, 0.026, 0.58, 0.032, vx + b * 0.125, 1.62, hd - 0.02, ironDark)
    }
    addBox(metalParts, 0.98, 0.032, 0.036, vx, 1.90, hd - 0.02, ironDark)
  }

  // -------------------------------------------------------------------------
  // B. WALK-DOWN SUNKEN CUT-STONE CELLAR STAIRCASE (+z: hd to hd + 4.4)
  //    Descends from front yard (by = +0.66) smoothly down to cellar door (by = +0.08)
  // -------------------------------------------------------------------------
  const stairLen = 4.4
  const stairW = 2.48
  const nSteps = 6
  const yBotStair = 0.08
  const yTopStair = 0.90
  for (let i = 0; i < nSteps; i++) {
    const t = i / (nSteps - 1)
    const treadY = yBotStair + t * (yTopStair - yBotStair)
    const zCenter = hd + 0.36 + (i / nSteps) * (stairLen - 0.4)
    const stepD = (stairLen / nSteps) + 0.14
    addBox(graniteParts, stairW, treadY + 0.45, stepD, 0, -0.45, zCenter, i % 2 ? trimGranite : 0xb8b0a3)
  }
  // Flanking rubble-stone retaining cheek walls + dressed granite coping slabs + iron handrails!
  for (const sx of [-1, 1]) {
    const cx = sx * (stairW * 0.5 + 0.28)
    // Stepped rubble retaining cheek wall rising cleanly to yard grade + parapet height
    addBox(rubbleParts, 0.52, 1.48, stairLen + 0.2, cx, -0.35, hd + stairLen * 0.5, cellarStone)
    // Dressed granite coping slabs capping the cheek walls
    addBox(graniteParts, 0.62, 0.14, stairLen + 0.32, cx, 1.12, hd + stairLen * 0.5, trimGranite)
    // Stone end-pier bollard at the top of the stairs
    addBox(rubbleParts, 0.66, 1.56, 0.66, cx, -0.25, hd + stairLen + 0.18, upperStone)
    addBox(graniteParts, 0.78, 0.14, 0.78, cx, 1.31, hd + stairLen + 0.18, trimGranite)
    // Wrought-iron handrail descending along the inner cheek wall
    const hx = sx * (stairW * 0.5 - 0.06)
    addPart(metalParts, beamGeo([hx, 1.54, hd + stairLen - 0.1], [hx, 1.04, hd + 0.25], 0.022, 0.022, 6), ironDark)
    for (const [pz, py] of [[hd + 0.35, 1.06], [hd + 2.2, 1.30], [hd + stairLen - 0.2, 1.52]]) {
      addPart(metalParts, beamGeo([hx, py - 0.48, pz], [hx, py, pz], 0.018, 0.018, 6), ironDark)
    }
  }

  // Tapered stepped rubble-stone bank retaining wing-walls knitting the house into the hillside!
  for (const [wx, wLen, wh, wz] of [
    [-hw - 0.95, 1.9, 2.05, hd - 0.35],
    [-hw - 2.65, 1.8, 1.48, hd - 0.62],
    [-hw - 4.25, 1.7, 0.96, hd - 0.92]
  ]) {
    addBox(rubbleParts, wLen, wh, 0.64, wx, -0.18, wz, cellarStone, 0.16)
    addBox(graniteParts, wLen + 0.10, 0.14, 0.76, wx, wh - 0.18, wz, trimGranite, 0.16)
  }
  for (const [wx, wLen, wh, wz] of [
    [hw + 1.05, 2.0, 1.58, hd - 0.45],
    [hw + 2.85, 1.9, 1.05, hd - 0.82]
  ]) {
    addBox(rubbleParts, wLen, wh, 0.60, wx, -0.18, wz, cellarStone, -0.18)
    addBox(graniteParts, wLen + 0.10, 0.14, 0.72, wx, wh - 0.18, wz, trimGranite, -0.18)
  }

  // -------------------------------------------------------------------------
  // C. INSIDE THE DARK VAULTED STONE CHEESE CELLAR (96 SMALL RIPE CHEESES!)
  // -------------------------------------------------------------------------
  // Heavy hewn-oak vaulted cellar ceiling beams + thick plank ceiling + stone corbels
  addBox(timberParts, W - 0.8, 0.22, D - 0.8, 0, cellH - 0.12, 0, 0x3b2c1e)
  for (const bz of [-2.8, -1.0, 1.0, 2.8]) {
    addBox(timberParts, W - 0.9, 0.24, 0.22, 0, cellH - 0.36, bz, darkOak)
    for (const sx of [-1, 1]) {
      addBox(graniteParts, 0.42, 0.30, 0.28, sx * (hw - wallT - 0.14), cellH - 0.56, bz, trimGranite)
    }
  }
  // Two stout oak ceiling pillars framing the rear cheese alcove
  for (const px of [-2.35, 2.35]) {
    addBox(graniteParts, 0.42, 0.26, 0.42, px, 0.08, -1.85, trimGranite)
    addBox(timberParts, 0.24, cellH - 0.48, 0.24, px, 0.34, -1.85, darkOak)
  }

  // Cheese palette: small intense cave-ripened rounds (washed-rind amber, dusty blue-mould,
  // bloomy white, cloth-bound ochre - NOT giant factory cheddar!)
  const cheeseStyles = [
    { col: 0xd97d32, rind: 0xb65d20, r: 0.135, h: 0.095 }, // Pungent washed-rind orange/amber
    { col: 0xe6d6b0, rind: 0xc2b494, r: 0.145, h: 0.11 },  // Cloth-wrapped aged tomme
    { col: 0xcbd0c8, rind: 0x7e8f94, r: 0.125, h: 0.105 }, // Dusty mould-bloomed cave blue
    { col: 0xc86e2a, rind: 0x994c1a, r: 0.115, h: 0.085 }, // Deeply cured red-smear round
    { col: 0xead49a, rind: 0xbf9c52, r: 0.155, h: 0.115 }  // Wax-ringed golden cellar round
  ]

  const addCheeseRack = (cx, cz, length, rotY, tiers = 3) => {
    const c = cos(rotY), s = sin(rotY)
    const toR = (u, v) => [cx + c * u + s * v, cz - s * u + c * v]
    const depth = 0.68
    const halfL = length * 0.5
    // Cedar upright posts
    const nPosts = max(2, floor(length / 1.4) + 1)
    for (let i = 0; i < nPosts; i++) {
      const u = -halfL + (i / (nPosts - 1)) * length
      for (const v of [-depth * 0.44, depth * 0.44]) {
        const [px, pz] = toR(u, v)
        addBox(timberParts, 0.075, 2.05, 0.075, px, 0.08, pz, cedar, rotY)
      }
    }
    // Cedar curing planks + small ripe cheese rounds!
    for (let tier = 0; tier < tiers; tier++) {
      const sy = 0.52 + tier * 0.58
      addBox(timberParts, length + 0.12, 0.045, depth, cx, sy, cz, paleCedar, rotY)
      // Place compact rows of small pungent cellar rounds along each shelf
      const count = max(3, floor(length / 0.42))
      for (let j = 0; j < count; j++) {
        if (rng() < 0.08) continue // natural hand-picked gaps
        const u = -halfL + 0.24 + (j / max(1, count - 1)) * (length - 0.48) + (rng() - 0.5) * 0.04
        const v = (rng() - 0.5) * 0.18
        const [qx, qz] = toR(u, v)
        const st = cheeseStyles[floor(rng() * cheeseStyles.length)]
        addCyl(paintParts, st.r, st.r * 1.03, st.h, 11, qx, sy + 0.045, qz, st.col)
        // Subtle rind crust band around wheel equator
        addCyl(paintParts, st.r * 1.045, st.r * 1.045, st.h * 0.34, 11, qx, sy + 0.045 + st.h * 0.32, qz, st.rind)
        // Occasional double-stacked tiny cave tomme!
        if (rng() < 0.28) {
          const st2 = cheeseStyles[floor(rng() * cheeseStyles.length)]
          addCyl(paintParts, st2.r * 0.84, st2.r * 0.88, st2.h * 0.86, 10, qx + (rng() - 0.5) * 0.03, sy + 0.045 + st.h, qz, st2.col)
        }
      }
    }
  }

  // Left wall curing racks (-x = -4.55)
  addCheeseRack(-4.55, -0.35, 5.2, PI * 0.5, 3)
  // Right wall curing racks (+x = +4.55)
  addCheeseRack(4.55, -0.35, 5.2, PI * 0.5, 3)
  // Back wall double curing racks (-z = -3.28)
  addCheeseRack(0, -3.28, 7.2, 0, 3)

  // Brine crocks, coarse salt tub, wooden cheese-turning paddle & tasting table inside cellar
  for (const [bx, bz, r, h, col] of [
    [-3.45, 2.55, 0.24, 0.52, 0x865d42],
    [-2.88, 2.72, 0.21, 0.44, 0x77624e],
    [3.42, 2.58, 0.25, 0.54, 0x8d6346],
    [2.85, 2.75, 0.22, 0.46, 0x6d5d50]
  ]) {
    addCyl(paintParts, r * 0.92, r, h, 12, bx, 0.08, bz, col)
    addCyl(timberParts, r * 0.96, r * 0.96, 0.04, 12, bx, 0.08 + h, bz, paleCedar)
  }
  // Low cellar turning bench on left of rear alcove (clear of central walking aisle!)
  addBox(timberParts, 1.55, 0.08, 0.72, -3.1, 0.78, -2.05, paleCedar)
  for (const lx of [-3.76, -2.44]) for (const lz of [-2.32, -1.78]) {
    addBox(timberParts, 0.08, 0.78, 0.08, lx, 0.08, lz, darkOak)
  }
  // Fresh cut ripe wedge & wooden turning paddle resting on the bench
  addCyl(paintParts, 0.16, 0.16, 0.11, 12, -3.25, 0.86, -2.02, 0xd97d32)
  addBox(timberParts, 0.42, 0.025, 0.18, -2.72, 0.86, -2.05, 0xb8966b, 0.25)

  // Cheeky chalked Verner rivalry board mounted on the rear-right cellar oak pillar!
  addBox(timberParts, 1.18, 0.76, 0.05, 2.35, 1.24, -1.70, darkOak)
  const vGeo = new T.PlaneGeometry(1.08, 0.66)
  disposables.push(vGeo)
  const vBoard = new T.Mesh(vGeo, sharedVernerChalkboardMaterial())
  vBoard.position.set(2.35, 1.62, -1.668)
  freezeStatic(vBoard)
  host.add(vBoard)

  // -------------------------------------------------------------------------
  // D. UPPER RUBBLE-STONE DAIRY STOREY, WINDOWS, CUPOLA & CHIMNEY (y = 2.86..10.7)
  // -------------------------------------------------------------------------
  // Heavy dressed-granite stringcourse / belt-course dividing cellar & upper storey
  addBox(graniteParts, W + 0.26, 0.24, D + 0.26, 0, cellH - 0.04, 0, trimGranite)
  // Upper rubble-stone storey masonry shell (y = 3.04..5.74)
  addBox(rubbleParts, W - 0.04, upperH - cellH, D - 0.04, 0, cellH + 0.12, 0, upperStone)

  // Dressed granite corner quoins rising full two-storey height on all 4 corners!
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let k = 0; k < 12; k++) {
        const longX = k % 2 === 0
        const qw = longX ? 0.52 : 0.34
        const qd = longX ? 0.34 : 0.52
        addBox(
          graniteParts, qw, 0.40, qd,
          sx * (hw - qw * 0.46), 0.14 + k * 0.46, sz * (hd - qd * 0.46),
          k % 2 ? trimGranite : 0xb7afa2
        )
      }
    }
  }

  // Tall multi-pane upper dairy windows with granite lintels/sills, slate-blue shutters & lit glass!
  const winGlassGeos = []
  const addWindow = (wx, wy, wz, rotY, hasShutters = true) => {
    const ww = 1.18, wh = 1.62
    const c = cos(rotY), s = sin(rotY)
    const pt = (u, v) => [wx + c * u + s * v, wz - s * u + c * v]
    // Granite sill & lintel
    const [sx, sz] = pt(0, 0.08)
    addBox(graniteParts, ww + 0.34, 0.14, 0.28, sx, wy - 0.12, sz, trimGranite, rotY)
    addBox(graniteParts, ww + 0.38, 0.20, 0.28, sx, wy + wh, sz, trimGranite, rotY)
    // Cream timber sash frame & muntin bars
    const [fx, fz] = pt(0, 0.04)
    addBox(paintParts, ww + 0.08, 0.08, 0.12, fx, wy, fz, 0xefe6d2, rotY)
    addBox(paintParts, ww + 0.08, 0.08, 0.12, fx, wy + wh - 0.08, fz, 0xefe6d2, rotY)
    addBox(paintParts, ww + 0.06, 0.05, 0.10, fx, wy + wh * 0.5 - 0.02, fz, 0xefe6d2, rotY)
    for (const u of [-ww * 0.5, 0, ww * 0.5]) {
      const [mx, mz] = pt(u, 0.05)
      addBox(paintParts, 0.055, wh, 0.10, mx, wy, mz, 0xefe6d2, rotY)
    }
    // Recessed window glass pane (warm amber glow at dusk/evening!)
    const g = new T.PlaneGeometry(ww - 0.06, wh - 0.08)
    if (rotY) g.rotateY(rotY)
    const [gx, gz] = pt(0, 0.03)
    g.translate(gx, wy + wh * 0.5, gz)
    winGlassGeos.push(g)
    // Slate-blue wooden shutters pinned open on both sides
    if (hasShutters) {
      for (const side of [-1, 1]) {
        const [shx, shz] = pt(side * (ww * 0.5 + 0.28), 0.08)
        addBox(paintParts, 0.44, wh, 0.055, shx, wy, shz, shutterBlue, rotY)
      }
    }
  }

  // Front facade: 3 tall upper dairy windows
  for (const wx of [-3.35, 0, 3.35]) addWindow(wx, 3.55, hd, 0, true)
  // East & West gable-end upper windows (2 per side)
  for (const wz of [-1.75, 1.75]) {
    addWindow(hw, 3.55, wz, PI * 0.5, true)
    addWindow(-hw, 3.55, wz, -PI * 0.5, true)
  }
  // Back uphill windows looking out over the ridge
  for (const wx of [-2.8, 2.8]) addWindow(wx, 3.65, -hd, PI, false)

  const winGeo = mergeParts(winGlassGeos)
  disposables.push(winGeo)
  const winMat = new T.MeshStandardMaterial({
    name: 'St-Charles creamery upper window glass',
    color: 0x2a3b48,
    emissive: new T.Color(0xffb452),
    emissiveIntensity: 0.15,
    roughness: 0.22,
    metalness: 0.15
  })
  disposables.push(winMat)
  const winMesh = new T.Mesh(winGeo, winMat)
  freezeStatic(winMesh)
  host.add(winMesh)

  // Crisp painted timber fascia signboard right over the cellar arch!
  addBox(timberParts, 5.25, 0.96, 0.12, 0, 2.48, hd + 0.08, darkOak)
  const signGeo = new T.PlaneGeometry(5.05, 0.84)
  disposables.push(signGeo)
  const signMesh = new T.Mesh(signGeo, sharedCreameryFasciaSignMaterial())
  signMesh.position.set(0, 2.96, hd + 0.148)
  freezeStatic(signMesh)
  host.add(signMesh)

  // -------------------------------------------------------------------------
  // E. UPPER WEST DAIRY RECEIVING GALLERY, COPPER CURD VAT & BANK STEPS
  //    Sits right at y = 2.86 (flush with natural west hillside bank!)
  // -------------------------------------------------------------------------
  const balW = 2.45, balD = 5.4
  const balX = -hw - balW * 0.5
  // Heavy timber deck & diagonal knee-braces anchored into the rubble wall
  addBox(timberParts, balW, 0.16, balD, balX, cellH - 0.08, -0.4, cedar)
  for (const bz of [-2.8, -0.4, 2.0]) {
    addBox(timberParts, 0.18, cellH, 0.18, -hw - balW + 0.14, 0, bz, darkOak)
    addPart(timberParts, beamGeo([-hw, cellH - 0.85, bz], [-hw - balW + 0.18, cellH - 0.06, bz], 0.075, 0.07, 6), darkOak)
  }
  // Timber railing around receiving gallery
  addBox(timberParts, 0.09, 0.96, 0.09, -hw - balW + 0.12, cellH + 0.08, 2.25, darkOak)
  addBox(timberParts, 0.09, 0.96, 0.09, -hw - balW + 0.12, cellH + 0.08, -3.05, darkOak)
  addBox(timberParts, 0.09, 0.08, balD, -hw - balW + 0.12, cellH + 0.96, -0.4, paleCedar)
  addBox(timberParts, balW, 0.08, 0.09, balX, cellH + 0.96, 2.25, paleCedar)
  // Hammered copper curd vat sitting proudly on the upper receiving gallery!
  addCyl(metalParts, 0.62, 0.54, 0.78, 16, balX - 0.05, cellH + 0.08, 0.75, copperCol)
  const vatRim = new T.TorusGeometry(0.62, 0.032, 7, 20)
  vatRim.rotateX(PI / 2); vatRim.translate(balX - 0.05, cellH + 0.86, 0.75)
  addPart(metalParts, vatRim, brassCol)
  // Wooden dairy butterfat testing table & milk cans on the upper gallery
  addBox(timberParts, 0.92, 0.07, 1.35, balX + 0.2, cellH + 0.82, -1.25, paleCedar)
  for (const lz of [-1.82, -0.68]) for (const lx of [balX - 0.18, balX + 0.56]) {
    addBox(timberParts, 0.07, 0.74, 0.07, lx, cellH + 0.08, lz, darkOak)
  }
  // Gleaming tin milk cans waiting beside the upper receiving door
  for (const [mx, mz] of [[balX - 0.35, -1.65], [balX - 0.35, -1.05], [balX + 0.45, 1.65]]) {
    addCyl(metalParts, 0.17, 0.19, 0.48, 10, mx, cellH + 0.08, mz, 0xcad0d4)
    addCyl(metalParts, 0.12, 0.17, 0.14, 10, mx, cellH + 0.56, mz, 0xd4dade)
  }

  // -------------------------------------------------------------------------
  // F. STEEP CEDAR-SHINGLE GABLE ROOF, STONE CHIMNEY, COPPER CUPOLA & HOIST
  // -------------------------------------------------------------------------
  // Gable stone end-walls (triangular stepped fieldstone masonry on -x and +x ends!)
  const nGableTiers = 7
  for (let i = 0; i < nGableTiers; i++) {
    const t0 = i / nGableTiers
    const t1 = (i + 1) / nGableTiers
    const tierH = (ridgeH - upperH) / nGableTiers
    const spanD = D * (1 - (t0 + t1) * 0.5)
    if (spanD < 0.35) continue
    for (const sx of [-1, 1]) {
      addBox(rubbleParts, wallT, tierH + 0.04, spanD, sx * (hw - wallT * 0.5), upperH + i * tierH, 0, upperStone)
    }
  }
  // Steep twin gable roof planes (ridge running east-west along X so broad shingle slope faces Hwy 535!)
  const eaveOverX = 0.72
  const eaveOverZ = 0.68
  const halfSpan = hd + eaveOverZ
  const rise = ridgeH - upperH + 0.25
  const slopeLen = hypot(halfSpan, rise)
  const pitch = atan2(rise, halfSpan)
  for (const sz of [-1, 1]) {
    const midZ = sz * (halfSpan * 0.5)
    const midY = upperH - 0.15 + rise * 0.5
    addBox(paintParts, W + eaveOverX * 2, 0.18, slopeLen + 0.18, 0, midY - 0.09, midZ, 0x6c5846, 0, sz * pitch, 0)
    // Raised cedar shingle course shadow battens for rich 1-m silhouette depth
    for (let k = 1; k <= 5; k++) {
      const f = k / 6
      const rz = sz * (halfSpan * f)
      const ry = ridgeH - f * rise + 0.09
      addBox(timberParts, W + eaveOverX * 2 + 0.04, 0.055, 0.09, 0, ry, rz, 0x574636, 0, sz * pitch, 0)
    }
    // Exposed timber rafter tails along front & back eaves
    for (let rx = -hw - 0.2; rx <= hw + 0.21; rx += 1.15) {
      addBox(timberParts, 0.12, 0.14, 0.72, rx, upperH - 0.24, sz * (hd + 0.28), darkOak, 0, sz * pitch, 0)
    }
  }
  // Heavy timber ridge cap beam
  addBox(timberParts, W + eaveOverX * 2 + 0.12, 0.22, 0.26, 0, ridgeH + 0.02, 0, darkOak)

  // Tall fieldstone dairy chimney rising through the west roof slope (visible from Hwy 535!)
  const chimX = -hw + 1.05, chimZ = -0.65
  addBox(rubbleParts, 1.38, 3.85, 1.38, chimX, upperH + 0.35, chimZ, upperStone)
  addBox(graniteParts, 1.56, 0.18, 1.56, chimX, upperH + 4.18, chimZ, trimGranite)
  addBox(metalParts, 0.56, 0.44, 0.56, chimX, upperH + 4.36, chimZ, ironDark)
  if (chimneys) {
    // Register chimney smoke emitter in site-local coordinates
    const ca = cos(bldg.a || 0), sa = sin(bldg.a || 0)
    chimneys.push({
      x: bldg.x + ca * chimX + sa * chimZ,
      y: by + upperH + 4.82,
      z: bldg.z - sa * chimX + ca * chimZ
    })
  }

  // Iconic Verdigris Copper Square Dairy Cupola centered on the roof ridge (y = 8.2..10.8 m!)
  const cupBase = ridgeH - 0.35
  addBox(paintParts, 1.72, 1.18, 1.72, 0, cupBase, 0, 0xede4d0)
  // Louvered dark cedar ventilator slats on all 4 cupola faces
  for (let lv = 0; lv < 5; lv++) {
    const ly = cupBase + 0.26 + lv * 0.15
    addBox(timberParts, 1.12, 0.06, 1.78, 0, ly, 0, darkOak)
    addBox(timberParts, 1.78, 0.06, 1.12, 0, ly, 0, darkOak)
  }
  // Cupola cornice + pyramid verdigris copper roof + tall brass spire & cheese-wheel weathervane!
  addBox(timberParts, 2.02, 0.14, 2.02, 0, cupBase + 1.16, 0, darkOak)
  const cupRoof = new T.ConeGeometry(1.52, 1.12, 4)
  cupRoof.rotateY(PI * 0.25)
  cupRoof.translate(0, cupBase + 1.84, 0)
  addPart(paintParts, cupRoof, verdigris)
  addCyl(metalParts, 0.032, 0.042, 0.85, 8, 0, cupBase + 2.32, 0, brassCol)
  addSphere(metalParts, 0.09, 1, 1, 1, 0, cupBase + 2.66, 0, brassCol, 8)
  addBox(metalParts, 0.86, 0.045, 0.03, 0.05, cupBase + 2.94, 0, brassCol)

  // Front gable cheese-hoist dormer canopy & projecting pulley beam over the yard!
  addBox(timberParts, 0.20, 0.22, 1.95, 0, upperH + 0.65, hd + 0.72, darkOak)
  addPart(timberParts, beamGeo([0, upperH - 0.15, hd - 0.04], [0, upperH + 0.68, hd + 1.25], 0.08, 0.075, 6), darkOak)
  const pulley = new T.TorusGeometry(0.16, 0.03, 6, 14)
  pulley.rotateY(PI * 0.5); pulley.translate(0, upperH + 0.45, hd + 1.42)
  addPart(metalParts, pulley, ironDark)
  addPart(timberParts, beamGeo([0, upperH + 0.42, hd + 1.42], [0, 3.65, hd + 1.42], 0.018, 0.018, 6), 0xc7b18a)

  // -------------------------------------------------------------------------
  // G. 3 CELLAR LANTERNS + SOFT NATIVE burning() HALOS + RIPENESS MIST WISPS
  // -------------------------------------------------------------------------
  const lanternPts = [
    [0, 2.28, 1.45],
    [-2.45, 2.24, -0.55],
    [2.45, 2.24, -0.55],
    [0, 2.52, hd + 0.36] // warm porch/archway lantern above the cellar stairs!
  ]
  const globeGeos = []
  const haloCoords = []
  for (const [lx, ly, lz] of lanternPts) {
    // Hanging iron rod & lantern hood
    if (lz < hd) {
      addPart(metalParts, beamGeo([lx, cellH - 0.26, lz], [lx, ly + 0.16, lz], 0.014, 0.014, 5), ironDark)
    } else {
      addPart(metalParts, beamGeo([lx, ly + 0.16, hd], [lx, ly + 0.16, lz], 0.018, 0.018, 5), ironDark)
    }
    addCyl(metalParts, 0.06, 0.15, 0.10, 8, lx, ly + 0.08, lz, ironDark)
    addCyl(metalParts, 0.12, 0.08, 0.06, 8, lx, ly - 0.14, lz, ironDark)
    const gg = new T.CylinderGeometry(0.075, 0.068, 0.19, 8)
    gg.translate(lx, ly - 0.01, lz)
    globeGeos.push(gg)
    haloCoords.push(['halo', lx, ly - 0.01, lz, lz < hd ? 1.35 : 1.45, 0.88], ['wick', lx, ly - 0.01, lz, 0.12, 0.18])
  }

  // Merge all static masonry, granite, timber, paint & metal into 5 frozen draws!
  const addMerged = (parts, mat, name, shadow = true) => {
    if (!parts.length) return null
    const geo = mergeParts(parts)
    disposables.push(geo)
    const mesh = new T.Mesh(geo, mat)
    mesh.name = name
    mesh.castShadow = shadow
    mesh.receiveShadow = true
    freezeStatic(mesh)
    host.add(mesh)
    return mesh
  }
  addMerged(rubbleParts, sharedRubbleStoneMaterial(), 'Creamery rubble stone')
  addMerged(graniteParts, sharedDressedGraniteMaterial(), 'Creamery dressed granite')
  addMerged(timberParts, sharedTimberMaterial(), 'Creamery heavy timber')
  addMerged(paintParts, sharedPaintedWoodMaterial(), 'Creamery roof shutters & cheeses')
  addMerged(metalParts, sharedMetalMaterial(), 'Creamery iron & copper')

  const globeGeo = mergeParts(globeGeos)
  disposables.push(globeGeo)
  const globeMat = new T.MeshStandardMaterial({
    name: 'St-Charles cellar lantern glass',
    color: 0xffe4aa,
    emissive: new T.Color(0xff9c34),
    emissiveIntensity: 2.6,
    roughness: 0.18
  })
  disposables.push(globeMat)
  const globeMesh = new T.Mesh(globeGeo, globeMat)
  freezeStatic(globeMesh)
  host.add(globeMesh)

  // Soft native WebGPU additive lantern halos via burning() (zero hard discs!)
  const haloMesh = burning(haloCoords)
  if (haloMesh) {
    host.add(haloMesh)
    disposables.push(haloMesh.geometry)
  }

  // Register real warm PointLights inside the dark stone cellar (ON day & night!) + archway (evening)
  if (lights) {
    const ca = cos(bldg.a || 0), sa = sin(bldg.a || 0)
    const toSite = (lx, ly, lz) => ({
      x: bldg.x + ca * lx + sa * lz,
      y: by + ly,
      z: bldg.z - sa * lx + ca * lz
    })
    for (const [lx, ly, lz, dist, power, alwaysOn] of [
      [0, 2.05, 1.45, 13, 12.5, true],
      [-2.45, 2.02, -0.65, 13, 11.5, true],
      [2.45, 2.02, -0.65, 13, 11.5, true],
      [0, 2.45, hd + 0.55, 12, 6.5, false]
    ]) {
      const p = toSite(lx, ly, lz)
      lights.push({
        x: p.x, y: p.y, z: p.z,
        colour: 0xffa444,
        distance: dist,
        power,
        ...(alwaysOn ? {} : { night: true })
      })
    }
  }

  // Subtle animated cellar-ripeness mist wisps rising from front cellar vent & back cheese rack!
  const wispGeo = new T.PlaneGeometry(0.95, 1.15)
  disposables.push(wispGeo)
  const wisps = []
  for (const [wx, wy, wz, phase] of [
    [-3.55, 1.98, hd + 0.26, 0.0],
    [3.55, 1.98, hd + 0.26, 2.1]
  ]) {
    const wMesh = new T.Mesh(wispGeo, sharedRipenessWispMaterial())
    wMesh.position.set(wx, wy, wz)
    wMesh.rotation.y = phase * 0.7
    host.add(wMesh)
    wisps.push({ mesh: wMesh, x: wx, y: wy, z: wz, phase })
  }

  const prevTurn = kit.turn
  kit.turn = env => {
    prevTurn?.(env)
    const { t, g, night } = env
    const wTime = g?.w?.time ?? t
    const h = hourOf(wTime)
    const evening = h >= 17.5 || h < 5.5
    const glow = evening ? 1 : max(0, min(1, (night || 0) * 1.45))
    winMat.emissiveIntensity = 0.08 + 1.45 * glow
    globeMat.emissiveIntensity = 2.2 + 0.9 * glow + 0.18 * sin(t * 6.5)
    for (let i = 0; i < wisps.length; i++) {
      const w = wisps[i]
      const cyc = ((t * 0.22 + w.phase) % 1 + 1) % 1
      w.mesh.position.y = w.y + cyc * 0.62
      w.mesh.position.x = w.x + sin(t * 1.2 + w.phase) * 0.09
      const sc = 0.65 + sin(cyc * PI) * 0.55
      w.mesh.scale.set(sc, sc, 1)
    }
  }

  onKitClose(kit, () => {
    host.removeFromParent()
    for (const d of disposables) d.dispose()
  })
}

// ---------------------------------------------------------------------------
// 3. CREAMERY YARD GROUND APRON, DRY-STONE PIERS, MILK-CAN RACK & PARISH CROWD
//    Registered as custom prop 'creamery-yard-life'
// ---------------------------------------------------------------------------
function makeCreameryCompany() {
  const specs = [
    // Right in the MIDDLE of the sunlit courtyard around the Curd Press & cheese-cart tracks!
    { id: 'cr-mid-1', role: 'docker', x: 2.35, z: 9.2, a: -1.45, clip: 'chat', mode: 'day' },
    { id: 'cr-mid-2', role: 'goodwife', x: 3.45, z: 8.6, a: 1.75, clip: 'chat', mode: 'day' },
    { id: 'cr-mid-3', role: 'farmer', x: -2.45, z: 10.6, a: 0.55, clip: 'bear', prop: 'crate', mode: 'day' },
    { id: 'cr-mid-4', role: 'maid', x: -1.15, z: 12.2, a: -2.45, clip: 'chat', mode: 'day' },
    { id: 'cr-mid-5', role: 'elder', x: 0.85, z: 13.4, a: -0.45, clip: 'gaze', mode: 'day' },
    // Buyers gathered right at the top of the granite cellar stairs!
    { id: 'cr-buyer-1', role: 'goodwife', x: 2.25, z: 4.1, a: -0.75, clip: 'chat', prop: 'handbasket', mode: 'day' },
    { id: 'cr-buyer-2', role: 'elder', x: 3.45, z: 3.5, a: -2.35, clip: 'chat', mode: 'day' },
    // Farmers unloading & weighing cans at the Highway 535 milk-stand
    { id: 'cr-hauler-1', role: 'docker', x: -2.2, z: 16.0, a: -0.95, clip: 'idle', prop: 'bucket', mode: 'day' },
    { id: 'cr-hauler-2', role: 'farmer', x: -5.4, z: 15.2, a: 0.72, clip: 'chat', mode: 'day' },
    // Comic Verner visitor outside the stone cellar air-vent catching the cheese whiff!
    { id: 'cr-vent-sniffer', role: 'merchant', x: -3.55, z: 0.35, a: PI, clip: 'gaze', mode: 'all' },
    // Active midday walkers crossing right through the heart of the yard!
    { id: 'cr-walk-1', role: 'farmer', loop: [[1.8, 15.2], [2.8, 7.6], [-2.8, 5.4], [-3.8, 12.8]], spd: 0.98, mode: 'day' },
    { id: 'cr-walk-2', role: 'maid', loop: [[-5.6, 8.8], [-0.8, 5.2], [4.8, 6.2], [4.6, 11.8], [-1.8, 13.2]], spd: 0.94, mode: 'all' },
    { id: 'cr-walk-3', role: 'docker', loop: [[6.8, 8.4], [2.2, 10.6], [-1.6, 15.4], [3.6, 15.0]], spd: 1.02, mode: 'day' },
    { id: 'cr-walk-4', role: 'goodwife', loop: [[-3.2, 14.4], [0.9, 11.4], [4.2, 4.8], [-1.8, 4.6]], spd: 0.90, mode: 'day' },
    // Hands near the cooling windmill & tinsmith shop
    { id: 'cr-smith-pal', role: 'smith', x: 9.6, z: 5.8, a: 1.25, clip: 'gaze', mode: 'day' },
    { id: 'cr-dairy-hand', role: 'rover', x: 6.4, z: 10.4, a: -0.95, clip: 'lean', mode: 'all' },
    // Evening lantern visitors outside Céleste's Auberge porch & cellar arch
    { id: 'cr-eve-1', role: 'clerk', x: -8.8, z: 9.6, a: -1.25, clip: 'chat', prop: 'lantern', mode: 'eve' },
    { id: 'cr-eve-2', role: 'goodwife', x: -7.6, z: 10.1, a: 1.85, clip: 'chat', mode: 'eve' }
  ]
  return specs.map((sp, i) => {
    const seed = 9301 + i * 73
    const r = seeded(seed)
    return {
      ...sp,
      seed,
      phase: r() * 6.28,
      hand: null,
      _lx: 1e9,
      _lz: 1e9,
      _wy: 0
    }
  })
}

export function buildCreameryYardAndCrowd(kit) {
  const { root, site: s, ground, lights } = kit
  const baseY = ground(0, 0)
  const host = new T.Group()
  host.name = 'St-Charles Creamery Yard & Stone Piers'
  host.position.set(0, baseY, 0)
  root.add(host)

  const disposables = []
  const rubbleParts = []
  const graniteParts = []
  const timberParts = []
  const metalParts = []

  // A. Layered 1024x1024 feathered gravel/flagstone yard apron (1 draw!)
  const apronGeo = new T.PlaneGeometry(48, 40, 22, 20)
  apronGeo.rotateX(-PI / 2)
  const pa = apronGeo.attributes.position
  for (let i = 0; i < pa.count; i++) {
    const lx = pa.getX(i)
    const lz = pa.getZ(i) + 4.0 // covers lz in [-16, +24]
    pa.setZ(i, lz)
    pa.setY(i, ground(lx, lz) - baseY + 0.036)
  }
  apronGeo.computeVertexNormals()
  const apron = new T.Mesh(apronGeo, sharedCreameryGroundMaterial())
  apron.receiveShadow = true
  apron.castShadow = false
  freezeStatic(apron)
  host.add(apron)
  disposables.push(apronGeo)

  // Two glossy wagon-rut rainwater puddles merged into 1 single reflective draw!
  const pudGeos = []
  for (const [pux, puz, sx, sz, rot] of [[2.2, 12.8, 1.55, 2.05, 0.24], [-2.9, 11.2, 1.25, 1.65, -0.22]]) {
    const pg = new T.CircleGeometry(0.5, 16)
    pg.scale(sx, sz, 1)
    pg.rotateX(-PI / 2)
    pg.rotateY(rot)
    pg.translate(pux, ground(pux, puz) - baseY + 0.048, puz)
    pudGeos.push(pg)
  }
  const pudGeo = mergeParts(pudGeos)
  const pudMat = new T.MeshStandardMaterial({
    name: 'St-Charles yard rainwater puddles',
    color: 0x3b4852,
    roughness: 0.07,
    metalness: 0.22,
    transparent: true,
    opacity: 0.78
  })
  disposables.push(pudGeo, pudMat)
  const pudMesh = new T.Mesh(pudGeo, pudMat)
  pudMesh.receiveShadow = true
  freezeStatic(pudMesh)
  host.add(pudMesh)

  // Tight low splayed weed & clover rosettes tucked right against piers, cheek walls & edges (1 draw!)
  const weedParts = []
  const wRng = makeRng(3317)
  for (const [tx, tz, nBlades] of [
    [-4.6, 17.35, 10], [3.3, 17.45, 10], [-6.6, 17.15, 8], [5.8, 17.25, 8],
    [-2.1, 3.3, 9], [2.1, 3.3, 9], [-5.6, 12.0, 9], [5.8, 13.6, 9],
    [7.2, 1.9, 8], [-7.0, 4.5, 8], [8.8, 11.4, 8], [-3.2, 5.2, 7]
  ]) {
    const gy = ground(tx, tz) - baseY
    for (let k = 0; k < nBlades; k++) {
      const ang = (k / nBlades) * PI * 2 + (wRng() - 0.5) * 0.45
      const rad = 0.06 + wRng() * 0.26
      const bx = tx + cos(ang) * rad
      const bz = tz + sin(ang) * rad
      const bh = 0.10 + wRng() * 0.13
      const col = k % 4 === 0 ? 0x5e7d34 : k % 2 === 0 ? 0x466628 : 0x6d873c
      const blade = new T.ConeGeometry(0.026, bh, 3)
      blade.translate(0, bh * 0.45, 0)
      blade.rotateZ(0.42 + wRng() * 0.38)
      blade.rotateY(ang)
      blade.translate(bx, gy - 0.01, bz)
      addPart(weedParts, blade, col)
    }
  }
  const weedGeo = mergeParts(weedParts)
  disposables.push(weedGeo)
  const weedMesh = new T.Mesh(weedGeo, sharedPaintedWoodMaterial())
  weedMesh.receiveShadow = true
  freezeStatic(weedMesh)
  host.add(weedMesh)

  // B. Dry-stone Highway 535 entrance gate piers & low roadside stone walls!
  const yAt = (lx, lz) => ground(lx, lz) - baseY
  for (const [px, pz, wLen, ang] of [
    [-7.8, 17.6, 5.4, 0.08],
    [6.6, 17.8, 5.8, -0.06]
  ]) {
    const gy = yAt(px, pz)
    addBox(rubbleParts, wLen, 0.88, 0.56, px, gy - 0.14, pz, 0xe2dcd0, ang)
    addBox(graniteParts, wLen + 0.12, 0.12, 0.66, px, gy + 0.74, pz, 0xe5dfd2, ang)
  }
  // Pair of stout rubble-stone entrance piers flanking the gravel turn-in
  for (const [px, pz] of [[-5.0, 17.8], [3.6, 17.9]]) {
    const gy = yAt(px, pz)
    addBox(rubbleParts, 0.82, 1.56, 0.82, px, gy - 0.16, pz, 0xebe5da)
    addBox(graniteParts, 0.96, 0.16, 0.96, px, gy + 1.40, pz, 0xede7da)
  }

  // C. Cedar milk-can drying rack with 6 gleaming upturned 8-gallon tin cans!
  const rackX = 6.2, rackZ = 3.2, rackY = yAt(rackX, rackZ)
  for (const sx of [-1.25, 1.25]) {
    addBox(timberParts, 0.11, 1.15, 0.11, rackX + sx, rackY - 0.05, rackZ, 0x72563c)
  }
  addBox(timberParts, 2.75, 0.09, 0.16, rackX, rackY + 0.96, rackZ, 0x866748)
  addBox(timberParts, 2.75, 0.07, 0.12, rackX, rackY + 0.44, rackZ, 0x866748)
  for (let i = 0; i < 6; i++) {
    const cx = rackX - 1.0 + i * 0.40
    // Upturned gleaming tin milk can perched on wooden peg
    addCyl(metalParts, 0.15, 0.13, 0.44, 10, cx, rackY + 1.05, rackZ, 0xcfd6da, 0.12)
    addCyl(metalParts, 0.10, 0.13, 0.10, 10, cx, rackY + 0.97, rackZ, 0xb8c0c6, 0.12)
  }

  // D. 2 Yard post-lanterns with soft native burning() halos & evening ground pools
  const yardLamps = [
    [3.6, yAt(3.6, 17.9) + 2.38, 17.9],
    [-4.8, yAt(-4.8, 7.6) + 2.48, 7.6]
  ]
  const yHaloCoords = []
  const yPoolGeos = []
  for (const [lx, ly, lz] of yardLamps) {
    const gy = yAt(lx, lz)
    if (lz < 14) {
      addBox(timberParts, 0.14, 2.45, 0.14, lx, gy - 0.08, lz, 0x56412d)
      addBox(timberParts, 0.56, 0.10, 0.10, lx + 0.22, gy + 2.28, lz, 0x56412d)
    } else {
      addPart(metalParts, beamGeo([lx, gy + 1.54, lz], [lx, ly + 0.12, lz], 0.032, 0.028, 6), 0x343230)
    }
    const px = lz < 14 ? lx + 0.42 : lx
    addCyl(metalParts, 0.07, 0.14, 0.10, 8, px, ly + 0.06, lz, 0x343230)
    yHaloCoords.push(['halo', px, ly - 0.04, lz, 1.55, 0.86], ['wick', px, ly - 0.04, lz, 0.13, 0.18])
    const pg = new T.PlaneGeometry(5.6, 5.6)
    pg.rotateX(-PI / 2)
    pg.translate(px, gy + 0.06, lz)
    yPoolGeos.push(pg)
    if (lights) {
      lights.push({ x: px, y: baseY + ly, z: lz, colour: 0xffa846, distance: 12, power: 4.5, night: true })
    }
  }

  const addMerged = (parts, mat, name) => {
    if (!parts.length) return
    const geo = mergeParts(parts)
    disposables.push(geo)
    const mesh = new T.Mesh(geo, mat)
    mesh.name = name
    mesh.castShadow = true
    mesh.receiveShadow = true
    freezeStatic(mesh)
    host.add(mesh)
  }
  addMerged(rubbleParts, sharedRubbleStoneMaterial(), 'Creamery yard stone piers')
  addMerged(graniteParts, sharedDressedGraniteMaterial(), 'Creamery yard stone caps')
  addMerged(timberParts, sharedTimberMaterial(), 'Creamery yard timber')
  addMerged(metalParts, sharedMetalMaterial(), 'Creamery yard milk cans & iron')

  const yHalo = burning(yHaloCoords)
  if (yHalo) {
    host.add(yHalo)
    disposables.push(yHalo.geometry)
  }
  const poolGeo = mergeParts(yPoolGeos)
  disposables.push(poolGeo)
  const poolMat = sharedWarmPoolMaterial().clone()
  disposables.push(poolMat)
  const poolMesh = new T.Mesh(poolGeo, poolMat)
  freezeStatic(poolMesh)
  host.add(poolMesh)

  // E. 12-person lively parish creamery crowd via shared g.towns.throng
  const company = makeCreameryCompany()
  const activeHands = new Map()
  const yawSite = s.yaw || 0
  const siteCos = cos(yawSite), siteSin = sin(yawSite)

  const clearCrowd = () => {
    for (const h of activeHands.values()) h.leave()
    activeHands.clear()
    for (const q of company) q.hand = null
  }

  const spawnHand = (q, throng) => {
    // Share just 2 lightweight archetypes ('goodwife' & 'citizen') to keep CPU minimal!
    const isWoman = q.role === 'goodwife' || q.role === 'maid'
    const sharedAs = isWoman ? 'goodwife' : 'citizen'
    const r = seeded(q.seed)
    const look = { ...outfit(sharedAs, r), style: 0 }
    const hat = !isWoman && (q.role === 'docker' || q.role === 'farmer' || q.role === 'merchant')
      ? { name: 'tuque', tint: q.seed % 3 === 0 ? 0x8f3327 : q.seed % 3 === 1 ? 0x2b4560 : 0x453528 }
      : null
    const h = throng.add({
      as: sharedAs,
      look,
      size: 0.94 + r() * 0.12,
      hat,
      detail: 2.0
    })
    h.offset = r() * 6.0
    return h
  }

  const sampleLoop = (loop, dist) => {
    let total = 0
    for (let i = 0; i < loop.length; i++) {
      const a = loop[i], b = loop[(i + 1) % loop.length]
      total += hypot(b[0] - a[0], b[1] - a[1])
    }
    let d = ((dist % total) + total) % total
    for (let i = 0; i < loop.length; i++) {
      const a = loop[i], b = loop[(i + 1) % loop.length]
      const seg = hypot(b[0] - a[0], b[1] - a[1]) || 1
      if (d <= seg) {
        const u = d / seg
        return { x: a[0] + (b[0] - a[0]) * u, z: a[1] + (b[1] - a[1]) * u, a: atan2(b[0] - a[0], b[1] - a[1]) }
      }
      d -= seg
    }
    return { x: loop[0][0], z: loop[0][1], a: 0 }
  }

  const prevTurn = kit.turn
  kit.turn = env => {
    prevTurn?.(env)
    const { t, g, night, d } = env
    const wTime = g?.w?.time ?? t
    const h = hourOf(wTime)
    const evening = h >= 17.5 || h < 5.5
    const glow = evening ? 1 : max(0, min(1, (night || 0) * 1.45))

    if (yHalo) yHalo.visible = glow > 0.02
    poolMat.opacity = 0.44 * glow
    poolMesh.visible = glow > 0.02

    const throng = g?.towns?.throng
    const chart = g?.shore
    if (!throng) return
    if (d > 130) {
      if (activeHands.size) clearCrowd()
      return
    }

    // Player local position for 1.2 m personal-space courtesy!
    let plx = 1e9, plz = 1e9
    if (g?.walker && Number.isFinite(g.walker.x) && Number.isFinite(g.walker.z)) {
      const wdx = g.walker.x - s.x, wdz = g.walker.z - s.z
      plx = wdx * siteCos - wdz * siteSin
      plz = wdx * siteSin + wdz * siteCos
    }

    for (let i = 0; i < company.length; i++) {
      const q = company[i]
      const onDuty = q.mode === 'all' || (q.mode === 'eve' ? evening : !evening)
      if (!q.hand) {
        if (!onDuty) continue
        q.hand = spawnHand(q, throng)
        activeHands.set(q.id, q.hand)
        q._lx = 1e9; q._lz = 1e9
      }
      if (!onDuty) {
        q.hand.hide()
        continue
      }
      let lx, lz, la, clip, run
      if (q.loop) {
        const dist = (t + q.phase * 7) * q.spd
        const p = sampleLoop(q.loop, dist)
        lx = p.x; lz = p.z; la = p.a; clip = 'walk'; run = dist
      } else {
        lx = q.x; lz = q.z; la = q.a; clip = q.clip; run = t + q.phase
      }
      // Keep >= 1.25 m clear of a standing player!
      const pdx = lx - plx, pdz = lz - plz, pd = hypot(pdx, pdz)
      if (pd < 1.25) {
        const push = 1.28 / (pd || 0.01)
        lx = plx + (pd > 0.01 ? pdx * push : 1.28)
        lz = plz + (pd > 0.01 ? pdz * push : 0)
        la = atan2(plx - lx, plz - lz)
      }
      const wx = s.x + lx * siteCos + lz * siteSin
      const wz = s.z - lx * siteSin + lz * siteCos
      if (abs(wx - q._lx) > 0.03 || abs(wz - q._lz) > 0.03) {
        q._lx = wx; q._lz = wz
        q._wy = (chart ? chart.height(wx, wz) : s.y + ground(lx, lz)) + 0.04
      }
      q.hand.put(wx, q._wy, wz, yawSite + la, clip, run, q.prop || null)
    }
  }

  onKitClose(kit, () => {
    clearCrowd()
    host.removeFromParent()
    for (const d of disposables) d.dispose()
  })
}

// ---------------------------------------------------------------------------
// 4. FAR SILHOUETTE STAND-IN (visible 400+ m down Highway 535!)
// ---------------------------------------------------------------------------
export function distantStCharlesCreamery(b, s) {
  if (s.settle?.id !== 'st-charles-creamery') return
  // Two-storey rubble-stone house massing + steep roof + verdigris cupola + stone chimney!
  const y0 = -0.95
  b.box('rock', 0x9b9386, 0, y0 + 2.85, -5.8, 11.4, 5.7, 8.6)
  b.box('boardwood', 0x6b5745, 0, y0 + 6.9, -5.8, 12.2, 2.5, 9.2)
  // Verdigris copper dairy cupola silhouette
  b.box('plain', 0xede4d0, 0, y0 + 8.8, -5.8, 1.7, 1.2, 1.7)
  b.round('plain', 0x4c7e6c, 0, y0 + 10.0, -5.8, 1.3, 1.1, 0.1, 4)
  // Tall fieldstone chimney
  b.box('rock', 0xa69e90, -4.6, y0 + 8.0, -6.4, 1.35, 3.8, 1.35)
}

registerBuilding('creamery-stone-house', buildCreameryStoneHouse)
registerProp('creamery-yard-life', buildCreameryYardAndCrowd)
registerProp('creamery-cellar-stairs', () => {})
