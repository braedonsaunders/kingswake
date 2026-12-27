import {sites} from '../shared/discover.js'

// The same neatline bounds both the survey and its inverse. North is -Z.
const SIZE = 1152, MID = SIZE / 2, EDGE = 32, SCALE = 8
const ink = '#402b20', gold = '#e6ad4f', vellum = '#ffebba', red = '#9b3321'
const tau = Math.PI * 2
const map = v => MID + SCALE * v
const sheets = new WeakMap()

export function chartPoint(canvas, event) {
  const r = canvas.getBoundingClientRect()
  if (!r.width || !r.height) return null
  const x = ((event.clientX - r.left) / r.width * SIZE - MID) / SCALE
  const z = ((event.clientY - r.top) / r.height * SIZE - MID) / SCALE
  return Math.abs(x) <= 68 && Math.abs(z) <= 68 ? {x,z} : null
}

function draw(c, fill, stroke, width) {
  if (fill) { c.fillStyle = fill; c.fill() }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke() }
}

function line(c, points, stroke = ink, width = 2, fill = null) {
  c.beginPath()
  c.moveTo(points[0], points[1])
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i+1])
  if (fill) c.closePath()
  draw(c, fill, stroke, width)
}

function circle(c, x, y, r, fill, stroke = ink, width = 2) {
  c.beginPath()
  c.arc(x,y,r,0,tau)
  draw(c, fill, stroke, width)
}

function motif(c, x, y, size, paint) {
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  paint(c)
  c.restore()
}

function randomSource() {
  let seed = 1277
  return () => (seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296
}

// Sample at the same quarter-metre spacing as the boat passage test.
// A wet tunnel only replaces its roof on the chart when a crew can pass.
const N = 545
function survey(t) {
  const h = new Float32Array(N*N)
  for (let j = 0, k = 0; j < N; j++) {
    for (let i = 0; i < N; i++,k++) {
      const x = i/4-68, z = j/4-68, y = t.height(x,z)
      h[k] = t.water(x,z) ? (y < 0 ? y : t.canBoat(x,z) ? -2.5 : y) : Math.max(.05,y)
    }
  }
  return h
}

// Interpolate crossings between soundings. In saddle cells use the centre
// height to decide which diagonally opposite banks belong together.
function contour(c, h, level, color, weight) {
  c.beginPath()
  for (let j = 0; j < N-1; j++) {
    for (let i = 0, k = j*N; i < N-1; i++,k++) {
      const a = h[k]-level, b = h[k+1]-level, d = h[k+N]-level, e = h[k+N+1]-level
      const mask = (a>0) | (b>0)<<1 | (e>0)<<2 | (d>0)<<3
      if (!mask || mask === 15) continue
      const x = EDGE + 2*i, y = EDGE + 2*j
      const top = x+2*a/(a-b), right = y+2*b/(b-e)
      const bottom = x+2*d/(d-e), left = y+2*a/(a-d)
      switch (mask) {
        case 1: case 14: c.moveTo(x,left); c.lineTo(top,y); break
        case 2: case 13: c.moveTo(top,y); c.lineTo(x+2,right); break
        case 3: case 12: c.moveTo(x,left); c.lineTo(x+2,right); break
        case 4: case 11: c.moveTo(x+2,right); c.lineTo(bottom,y+2); break
        case 6: case 9: c.moveTo(top,y); c.lineTo(bottom,y+2); break
        case 7: case 8: c.moveTo(x,left); c.lineTo(bottom,y+2); break
        default:
          if ((a+b+d+e > 0) === (a > 0)) {
            c.moveTo(top,y); c.lineTo(x+2,right)
            c.moveTo(x,left); c.lineTo(bottom,y+2)
          } else {
            c.moveTo(x,left); c.lineTo(top,y)
            c.moveTo(x+2,right); c.lineTo(bottom,y+2)
          }
      }
    }
  }
  if (!level) draw(c,null,'#ffedb6c9',7)
  draw(c,null,color,weight)
}

function wash(c,h,rng) {
  const paper = c.createImageData(SIZE,SIZE), pixels = paper.data
  const grain = Float32Array.from({length:256*256}, () => rng()-.5)
  function noise(u,v) {
    const i = Math.floor(u), j = Math.floor(v), a = u-i, b = v-j
    const k = (j&255)*256, l = ((j+1)&255)*256, p = i&255, q = (i+1)&255
    return (grain[k+p]*(1-a)+grain[k+q]*a)*(1-b)+(grain[l+p]*(1-a)+grain[l+q]*a)*b
  }
  for (let y = 0, p = 0; y < SIZE; y++) {
    for (let x = 0; x < SIZE; x++,p+=4) {
      const edge = Math.min(x,y,SIZE-1-x,SIZE-1-y)
      const cloud = noise(x/91,y/91)*25 + noise(x/24,y/24)*15 + noise(x/6,y/6)*10
      let tint = cloud + (rng()-.5)*27 + noise(x/9,y)*9
      let r = 221, g = 184, b = 120
      if (edge >= EDGE) {
        const i = (x-EDGE)>>1, j = (y-EDGE)>>1, k = j*N+i
        const u = (x&1)*.5, v = (y&1)*.5
        const alt = (h[k]*(1-u)+h[k+1]*u)*(1-v)+(h[k+N]*(1-u)+h[k+N+1]*u)*v
        if (alt < 0) {
          const deep = Math.min(1,Math.sqrt(-alt/5.9))
          r = 182-118*deep
          g = 217-95*deep
          b = 188-47*deep
          tint += noise(x/38,y/3)*13 + 9*(1-y/SIZE)
        } else {
          const hill = Math.min(1,alt/11), grass = Math.max(0,1-Math.abs(alt-3)/3)
          const slope = h[k+N+1]-h[k]
          tint += Math.max(-51, Math.min(30, slope*64))
          r = 246-55*hill-26*grass
          g = 218-70*hill-11*grass
          b = 155-54*hill-13*grass
        }
        tint -= Math.max(0,58-edge)*.83
      } else tint -= Math.max(0,19-edge)*3.5
      pixels[p] = r+tint
      pixels[p+1] = g+tint
      pixels[p+2] = b+tint*.92
      pixels[p+3] = 255
    }
  }
  c.putImageData(paper,0,0)
}

function engraving(c,h,rng) {
  const glints = []
  for (let i = 0; i < 9000; i++) {
    const a = 6+Math.floor(rng()*(N-12)), b = 6+Math.floor(rng()*(N-12))
    const k = b*N+a, x = EDGE+2*a, y = EDGE+2*b
    if (h[k] < -3) {
      if (i > 2400) continue
      const w = 3+rng()*13
      line(c,[x-w,y,x-w*.35,y-1,x+w*.35,y+1,x+w,y],
        rng()>.3 ? '#f4efc94a' : '#173f5159',.8+rng()*1.6)
      if (i < 320 && Math.hypot(x-177,y-183) > 125 &&
          !(y > 958 && (x < 280 || x > 752))) glints.push([x,y,w,rng()*tau])
    } else if (h[k] > .7) {
      const dx = h[k+2]-h[k-2], dy = h[k+2*N]-h[k-2*N]
      const length = Math.hypot(dx,dy)
      if (length < .48 || length > 6) continue
      const s = (3+rng()*6)/length
      line(c,[x,y,x+dx*s,y+dy*s],dx+dy < 0 ? '#4c2c1a67' : '#80552b36',1.35)
    }
  }
  for (const v of [-3.8,-2,-.85]) contour(c,h,v,'#ffefc084',1.5)
  for (let v = 1.75; v < 18; v += 1.75) contour(c,h,v,'#6842248c',1.4)
  contour(c,h,0,'#432f20',3.35)
  return glints
}

function frame(c) {
  for (const [inset,width,color] of [[4,6,ink],[11,2,ink],[17,1,ink],[25,2,ink],[31,4,ink],[34,1.5,vellum]]) {
    c.lineWidth = width
    c.strokeStyle = color
    c.strokeRect(inset,inset,SIZE-2*inset,SIZE-2*inset)
  }
  c.save()
  for (let side = 0; side < 4; side++) {
    for (let i = 0; i < 34; i++) {
      c.fillStyle = i%2 ? '#fbdda1' : (i%4 ? ink : red)
      c.fillRect(EDGE+32*i,18,32,6)
      if (!(i%2)) line(c,[EDGE+32*i,26,EDGE+32*i,39],ink,2)
    }
    motif(c,31,31,1,ctx => {
      line(ctx,[0,-25,25,0,0,25,-25,0],ink,3,gold)
      for (let i = 0; i < 4; i++) {
        line(ctx,[0,0,-5,-7,0,-18,5,-7],ink,1.5,red)
        ctx.rotate(tau/4)
      }
      circle(ctx,0,0,4,vellum)
    })
    c.translate(SIZE,0)
    c.rotate(tau/4)
  }
  c.restore()
}

function compass(c) {
  circle(c,0,0,83,'#e7be7e',ink,3)
  circle(c,0,0,78,vellum)
  circle(c,0,0,65,'#d89344')
  circle(c,0,0,59,'#f6e0a7')
  for (let i = 0; i < 64; i++) {
    line(c,[0,66,0,i%4 ? 72 : 78],ink,i%4 ? 1.5 : 3)
    c.rotate(tau/64)
  }
  for (const [n,r,w,color] of [[8,56,8,'#956533'],[4,77,11,'#245068'],[4,94,15,red]]) {
    c.save()
    if (n === 8) c.rotate(tau/16)
    else if (r === 77) c.rotate(tau/8)
    for (let i = 0; i < n; i++) {
      line(c,[0,-r,w,-w,0,0,-w,-w],ink,2,vellum)
      line(c,[0,-r,w,-w,0,0],ink,1.4,color)
      c.rotate(tau/n)
    }
    c.restore()
  }
  circle(c,0,0,13,gold,ink,3)
  circle(c,0,0,6,red)
  c.font = '700 28px Cinzel, Georgia, serif'
  for (const [letter,x,y] of [['N',0,-111],['S',0,112],['E',110,0],['W',-111,0]]) {
    lettering(c,letter,x,y,ink,vellum,5)
  }
}

function cartouche(c) {
  for (const s of [-1,1]) {
    c.save()
    c.scale(s,1)
    line(c,[106,-18,164,-14,144,9,161,37,89,31,89,13],ink,3,'#d7a459')
    line(c,[89,31,126,18,89,10],ink,2,'#81502b')
    c.restore()
  }
  c.beginPath()
  c.moveTo(-126,-28)
  c.quadraticCurveTo(0,-49,126,-28)
  c.lineTo(126,20)
  c.quadraticCurveTo(0,3,-126,20)
  c.closePath()
  draw(c,'#f5da98',ink,3)
  c.font = '700 30px Cinzel, Georgia, serif'
  lettering(c,'West Reach',0,-9,ink,vellum,2)
}

// Terrain edits mutate sparse columns in place. Keep a copy of just those
// columns so subsequent draws can reuse all the pigment and contour work.
function current(t, sheet) {
  if (!sheet || !t.cuts) return false
  for (let i = 0; i < t.cuts.length; i++) {
    const col = t.cuts[i]
    if (!col) continue
    const old = sheet.columns[i]
    if (!old) return false
    for (let k = 0; k < col.length; k++) if (col[k] !== old[k]) return false
  }
  return true
}

function makeSheet(t) {
  const base = document.createElement('canvas')
  base.width = base.height = SIZE
  const c = base.getContext('2d'), rng = randomSource(), h = survey(t)
  c.lineCap = c.lineJoin = 'round'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  wash(c,h,rng)
  c.save()
  c.beginPath()
  c.rect(EDGE,EDGE,SIZE-2*EDGE,SIZE-2*EDGE)
  c.clip()
  for (let i = 0; i < 32; i++) {
    const a = i*tau/32
    line(c,[177,183,177+1600*Math.cos(a),183+1600*Math.sin(a)],'#422e2436',1.3)
  }
  const glints = engraving(c,h,rng)
  c.restore()
  frame(c)
  motif(c,177,183,1,compass)
  motif(c,933,1015,1,cartouche)
  motif(c,172,1030,1,ctx => {
    ctx.font = 'bold 24px Georgia, serif'
    lettering(ctx,'20 metres',0,-24,vellum,ink,4)
    for (let i = 0; i < 4; i++) {
      const x = i*40-80
      line(ctx,[x,0,x+40,0,x+40,9,x,9],ink,2,i%2 ? vellum : ink)
    }
  })
  const sheet = {base,glints,columns:t.cuts?.map(col => col?.slice())}
  sheets.set(t,sheet)
  return sheet
}

function pine(c) {
  line(c,[-7,1,10,1],'#5f472572',2.5)
  line(c,[0,1,0,-10],ink,2)
  const outline = [0,-25,-5,-15,-3,-16,-7,-9,-4,-10,-9,-4,0,-6,9,-4,4,-11,7,-10,3,-16,5,-15]
  line(c,outline,'#353722',1.6,'#516044')
  line(c,[0,-24,-4,-16,-2,-17,-5,-11,-2,-12,-6,-6,-1,-9],null,0,'#b7b372')
}

function town(c, kind, planned) {
  if (planned) {
    c.setLineDash([5,4])
    line(c,[-14,-12,14,-12,14,12,-14,12],red,3,'#ffebbbad')
    return
  }
  if (kind === 'wall') {
    line(c,[-16,-5,16,-5,16,5,-16,5],ink,2,'#ac865d')
    line(c,[-15,-3,15,-3],vellum,2.5)
    return
  }
  line(c,[-16,7,19,7],'#58351d88',5)
  if (kind === 'cottage' || kind === 'smithy') {
    line(c,[-13,6,-13,-8,-5,-17,13,-8,13,6],ink,2.2,vellum)
    line(c,[-15,-6,-5,-19,6,-6,16,-6,7,-19,-5,-19],ink,2.3,red)
    line(c,[-7,5,-7,-2,-3,-2,-3,5],ink,1.5,ink)
    line(c,[6,-2,9,-2],ink,4)
    if (kind === 'smithy') line(c,[7,-17,7,-24,12,-24,12,-10],ink,2,'#b68866')
    return
  }
  if (kind === 'beacon') {
    for (let i = -2; i <= 2; i++) {
      const a = i*.76
      line(c,[14*Math.sin(a),-19-14*Math.cos(a),23*Math.sin(a),-19-23*Math.cos(a)],'#86421c',2.5)
    }
    line(c,[-11,6,-6,-14,6,-14,11,6],ink,2.6,vellum)
    line(c,[-7,-14,-7,-23,7,-23,7,-14],ink,2,gold)
    line(c,[-10,-23,0,-31,10,-23],ink,2,red)
    line(c,[-6,-1,6,-6],red,4)
    return
  }
  function tower(x,y) {
    c.save()
    c.translate(x,y)
    line(c,[-10,6,-8,-12,-11,-15,-11,-22,-6,-22,-6,-18,-2,-18,-2,-22,2,-22,2,-18,6,-18,6,-22,11,-22,11,-15,8,-12,10,6],ink,2.2,vellum)
    line(c,[3,-12,7,-12,9,5,3,5],null,0,'#ac8155')
    line(c,[-8,-13,8,-13],ink,1.5)
    line(c,[-2,-7,-2,-3],ink,3)
    c.restore()
  }
  if (kind === 'keep') {
    tower(0,-14)
    line(c,[0,-36,0,-50],ink,2)
    line(c,[0,-50,18,-46,0,-42],ink,1.5,red)
    line(c,[-13,-11,13,-11,13,6,-13,6],ink,2,'#c9a173')
    tower(-15,0)
    tower(15,0)
    line(c,[-4,6,-4,-1,0,-5,4,-1,4,6],ink,2,ink)
  } else tower(0,0)
}

// Moored vessels from the harbour scene, arranged by their actual hulls.
const fleet = [[-15,8,.82],[24,12,.92],[-28,-18,1.14],[17,-20,1],[57,-4,1.06]]
function ship(c) {
  line(c,[-27,11,-12,10,-5,12,8,11,18,12,29,9],'#fcf6ce',2.5)
  line(c,[-17,16,-4,15,11,16],'#fcf6ceab',1.5)
  line(c,[-3,3,-3,-36],ink,2.5)
  line(c,[-3,-36,15,-34,-3,-29],ink,1.5,red)
  line(c,[-19,-25,10,-25],ink,2.4)
  c.beginPath()
  c.moveTo(-16,-25)
  c.quadraticCurveTo(-10,-16,-17,-6)
  c.quadraticCurveTo(-4,-10,9,-6)
  c.quadraticCurveTo(15,-15,8,-25)
  c.closePath()
  draw(c,vellum,ink,2)
  line(c,[-2,-22,-2,-11],red,3)
  line(c,[-7,-18,3,-18],red,3)
  line(c,[11,-6,15,-20,24,-4],ink,1.8,'#f3d99e')
  line(c,[-24,-3,-14,0,12,0,25,-2,16,8,-16,8],ink,2.6,'#7f4228')
  line(c,[-17,2,17,2],gold,1.8)
}

function lettering(c,text,x,y,color,halo,width) {
  c.lineWidth = width
  c.strokeStyle = halo
  c.strokeText(text,x,y)
  c.fillStyle = color
  c.fillText(text,x,y)
}

function title(c,text,x,y,size,angle=0) {
  c.save()
  c.translate(x,y)
  c.rotate(angle)
  c.font = '700 '+size+'px Cinzel, Georgia, serif'
  const half = c.measureText(text).width/2
  const glow = c.createRadialGradient(0,0,0,0,0,1)
  glow.addColorStop(0,'#ffedbded')
  glow.addColorStop(.65,'#ffedbdd1')
  glow.addColorStop(1,'#ffedbd00')
  c.save()
  c.scale(half+72,size*1.37)
  c.fillStyle = glow
  c.fillRect(-1,-1,2,2)
  c.restore()
  lettering(c,text,0,0,ink,'#ffebbd',7)
  for (const s of [-1,1]) {
    c.save()
    c.scale(s,1)
    c.translate(half+14,0)
    line(c,[0,0,11,-5,44,0,11,5],ink,1.7,gold)
    circle(c,11,0,3,red,null)
    c.restore()
  }
  c.restore()
}

function crown(c) {
  line(c,[-19,8,-24,-10,-10,0,0,-15,10,0,24,-10,19,8],ink,2.5,gold)
  line(c,[-19,12,19,12],ink,3.5)
  for (const x of [-24,0,24]) circle(c,x,x ? -10 : -15,3.2,red,ink,1.5)
  line(c,[0,0,4,3,0,6,-4,3],red,1,red)
}

const offsets = {forge:[113,-12],oak:[-27,-53],ship:[4,-68],light:[-8,-80],charter:[-45,42]}
function discovery(c, site, found) {
  const x = map(site.x), y = map(site.z)
  motif(c,x,y,found ? 1 : .78,ctx => {
    const fill = found ? '#94341d' : '#f8e7b7'
    const trim = found ? '#ffe49c' : '#6e4525'
    circle(ctx,0,0,15,fill,ink,2.5)
    circle(ctx,0,0,13,null,trim,1.5)
    line(ctx,[0,-10,3,-3,9,0,3,3,0,10,-3,3,-9,0,-3,-3],trim,1,trim)
  })
  if (found) {
    const [dx,dy] = offsets[site.id] || [0,-37]
    c.font = 'italic bold 27px Georgia, serif'
    lettering(c,site.name,x+dx,y+dy,ink,vellum,6)
  }
}

function player(c,p,self) {
  const x = map(p.x), y = map(p.z)
  const color = self ? '#c73521' : '#174c90'
  if (!self && p.name) {
    c.font = 'bold 25px Georgia, serif'
    const left = 47+c.measureText(p.name).width/2
    lettering(c,p.name,Math.max(left,Math.min(SIZE-left,x)),y < 94 ? y+40 : y-40,color,vellum,6)
  }
  motif(c,x,y,self ? 1 : .82,ctx => {
    ctx.rotate(p.yaw || 0)
    circle(ctx,0,0,21,'#fff0c9',ink,3)
    circle(ctx,0,0,17,color,ink,1.5)
    line(ctx,[0,-30,12,12,0,6,-12,12],ink,3,'#fff8d9')
    line(ctx,[0,-17,0,2,-6,6],null,0,gold)
  })
}

function waypoint(c) {
  circle(c,0,0,11,'#ffe193',ink,3)
  circle(c,0,0,5,red,null)
  line(c,[0,0,0,-61],vellum,8)
  line(c,[0,0,0,-61],ink,4)
  line(c,[0,-57,21,-61,45,-54,32,-43,44,-32,21,-38,0,-34],ink,3,red)
  line(c,[5,-53,21,-56,35,-52],gold,2)
  line(c,[11,-46,17,-52,23,-46,17,-40],gold,1,gold)
  circle(c,0,-62,4,gold)
}

export function drawChart(canvas, game) {
  if (canvas.width !== SIZE) canvas.width = SIZE
  if (canvas.height !== SIZE) canvas.height = SIZE
  const c = canvas.getContext('2d')
  const {t,w,p,pin} = game
  let sheet = sheets.get(t)
  if (!current(t,sheet)) sheet = makeSheet(t)
  c.save()
  c.resetTransform()
  c.lineCap = c.lineJoin = 'round'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.drawImage(sheet.base,0,0)
  const time = performance.now()*.0016
  for (const [x,y,r,phase] of sheet.glints) {
    const light = Math.sin(time+phase+x*.013)**8
    if (light < .15) continue
    c.globalAlpha = light*.8
    line(c,[x-r*.7,y,x,y-1,x+r*.7,y],'#fff7cf',2)
    if (light > .94 && r > 11) line(c,[x,y-4,x,y+3],'#fff7cf',1.5)
  }
  c.globalAlpha = 1
  const buildings = [...(game.blocks || []),...(w.builds || [])].sort((a,b)=>a.z-b.z)
  for (const n of game.nodes || []) {
    if (n.type !== 'pine' || w.felled?.[n.id] || n.s < .91 || t.height(n.x,n.z)<.65) continue
    if (buildings.some(b => Math.abs(b.x-n.x)<2.6 && Math.abs(b.z-n.z)<2.6)) continue
    motif(c,map(n.x),map(n.z),n.s*.92,pine)
  }
  for (const b of buildings) {
    motif(c,map(b.x),map(b.z),1,ctx => {
      if (b.kind === 'wall') ctx.rotate((b.r || 0)*tau/4)
      town(ctx,b.kind,b.done === false)
    })
  }
  for (const [x,z,s] of fleet) motif(c,map(x),map(z),s,ship)
  if (!p.boat) motif(c,map(.85),map(11.8),.67,ship)
  title(c,'North Landing',MID,146,36)
  motif(c,MID,94,1,crown)
  title(c,'Alderwatch',MID,924,35,-.035)
  c.font = 'italic bold 34px Georgia, serif'
  lettering(c,'The Narrows',MID,475,'#253d41','#f8e6b9',6)
  for (const site of sites) discovery(c,site,w.found?.[site.id])
  for (const other of game.players || []) {
    if (other.id !== p.id) player(c,other,false)
  }
  player(c,p,true)
  if (pin) {
    const x = map(pin.x), y = map(pin.z)
    motif(c,x,y,1,ctx => {
      ctx.scale(x > SIZE-58 ? -1 : 1,y < 80 ? -1 : 1)
      waypoint(ctx)
    })
  }
  c.restore()
}
