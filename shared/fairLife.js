// Pure deterministic crowd scheduler for the Noelville Travelling Fair.
// Uses the same shared throng architecture as shared/quayLife.js so 50-64
// fairgoers walk, queue, play games, admire Barnabe the prize pig, populate
// three silly vignettes, and fill the lantern-lit evening square-dance floor.
import { hourOf } from './settle/kit.js'

const { PI, sin, cos, atan2, hypot } = Math

const CAST = [
  'citizen', 'goodwife', 'artisan', 'maid', 'merchant', 'labourer',
  'smith', 'baker', 'clerk', 'carter', 'tanner', 'crone'
]
const KIDS = ['lad', 'lass', 'cub']

// Two interlocking promenade loops through the tighter bustling midway
const INNER_LOOP = [
  [-2.6, 20.5], [-4.8, 13.0], [-5.2, 4.5], [-5.4, -5.5],
  [-4.2, -11.8], [0.0, -13.0], [4.2, -11.8], [5.4, -5.5],
  [5.2, 4.5], [4.8, 13.0], [2.6, 20.5], [0.0, 22.8]
]
const OUTER_LOOP = [
  [-1.8, 25.5], [-4.4, 18.0], [-6.0, 9.5], [-5.6, -1.5],
  [-5.6, -10.0], [0.0, -14.2], [5.6, -10.0], [5.6, -1.5],
  [6.0, 9.5], [4.4, 18.0], [1.8, 25.5]
]

function loopLen(pts) {
  let L = 0
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]
    L += hypot(b[0] - a[0], b[1] - a[1])
  }
  return L
}

const INNER_LEN = loopLen(INNER_LOOP)
const OUTER_LEN = loopLen(OUTER_LOOP)

// Somebody going the other way round faces that way too. The legs always go
// forward, so the stride is counted in metres walked, never backwards.
function stroll(q, t, out) {
  const loop = q.loop || INNER_LOOP, len = q.loopLen || INNER_LEN
  const walked = t * (q.speed || 0.95), way = q.dir || 1
  sampleLoop(loop, len, (q.phase ?? q.seed % 40) + walked * way, out)
  if (way < 0) out.a += PI
  out.clip = 'walk'
  out.run = walked
}

function sampleLoop(pts, totalLen, dist, out) {
  let d = ((dist % totalLen) + totalLen) % totalLen
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length]
    const seg = hypot(b[0] - a[0], b[1] - a[1])
    if (d <= seg || i === pts.length - 1) {
      const u = seg > 1e-4 ? d / seg : 0
      out.x = a[0] + (b[0] - a[0]) * u
      out.z = a[1] + (b[1] - a[1]) * u
      out.a = atan2(b[0] - a[0], b[1] - a[1])
      return
    }
    d -= seg
  }
}

// Keep walkers, dancers, and midway spectators at least minDist (~1.35 m) clear
// of a standing player so nobody steps into the player's face.
export function avoidPlayer(out, playerLocal, seed = 1, minDist = 1.55) {
  if (!playerLocal) return
  const dx = out.x - playerLocal.x
  const dz = out.z - playerLocal.z
  const d = hypot(dx, dz)
  if (d >= minDist) return
  let ux, uz
  if (d > 0.04) {
    ux = dx / d
    uz = dz / d
  } else {
    const a = ((seed * 2.39996) % (PI * 2) + PI * 2) % (PI * 2)
    ux = cos(a)
    uz = sin(a)
  }
  out.x = playerLocal.x + ux * minDist
  out.z = playerLocal.z + uz * minDist
}

export function fairWatch() {
  const folk = []
  let id = 0
  const add = spec => folk.push({ id: id++, pose: { x: 0, z: 0, a: 0, clip: 'idle', run: 0, prop: null, yOff: 0, cycles: 0 }, ...spec })

  // 1. 18 Strolling Midway Fairgoers (promenade inner & outer loops; 14 become paired evening dancers!)
  for (let i = 0; i < 18; i++) {
    const outer = i % 3 === 0
    const pairIdx = i < 14 ? (i >> 1) : null
    add({
      job: 'stroll',
      as: CAST[(i * 5 + 1) % CAST.length],
      seed: 101 + i * 37,
      loop: outer ? OUTER_LOOP : INNER_LOOP,
      loopLen: outer ? OUTER_LEN : INNER_LEN,
      phase: (i / 18) * (outer ? OUTER_LEN : INNER_LEN),
      speed: 1.02 + (i % 5) * 0.10,
      dir: i % 2 === 0 ? 1 : -1,
      pair: pairIdx,
      role: i % 2,
      eveningRole: i < 14 ? 'dance' : 'lantern-walk',
      danceIdx: i < 14 ? i : -1
    })
  }

  // 2. 8 Tent Barkers & Small Stall Keepers (always staffing the booths & carts!)
  const barkers = [
    { x: -8.3, z: 10.2, a: PI / 2, as: 'merchant', clip: 'wave', booth: 'ring' },
    { x: 8.1, z: 11.7, a: -PI / 2, as: 'smith', clip: 'cheer', booth: 'striker' },
    { x: -8.8, z: -1.5, a: PI / 2, as: 'baker', clip: 'chat', booth: 'pie' },
    { x: -8.5, z: -10.8, a: PI / 2, as: 'goodwife', clip: 'browse', booth: 'taffy' },
    { x: 1.9, z: 3.1, a: 0.2, as: 'artisan', clip: 'tend', booth: 'carousel' },
    { x: -5.8, z: 15.8, a: PI / 2, as: 'maid', clip: 'chat', booth: 'cider' },
    { x: 5.8, z: 15.6, a: -PI / 2, as: 'clerk', clip: 'wave', booth: 'apples' },
    { x: 6.7, z: 5.8, a: -PI / 2, as: 'goodwife', clip: 'chat', booth: 'pinwheel' }
  ]
  for (let i = 0; i < barkers.length; i++) {
    add({
      job: 'barker',
      seed: 401 + i * 29,
      pair: null,
      eveningRole: 'barker',
      ...barkers[i]
    })
  }

  // 3. 16 Queuing Fairgoers (4 real queues: Ring Toss, High-Striker, Pie Table, Carousel Steps!)
  // 4 of them also fill out evening dance pairs (9 total pairs = 18 dancers!)
  const queues = [
    // Ring Toss queue (west side, leaving counter centre open for players & toss sightline!)
    { x: -6.8, z: 11.5, a: -1.8, clip: 'chat', q: 'ring' },
    { x: -6.2, z: 12.4, a: -2.1, clip: 'gaze', q: 'ring' },
    { x: -5.7, z: 13.3, a: -2.3, clip: 'idle', q: 'ring' },
    { x: -6.8, z: 8.6, a: -1.1, clip: 'clap', q: 'ring' },
    // High-Striker queue (east side, watching the mallet & puck!)
    { x: 6.7, z: 10.6, a: PI / 2, clip: 'cheer', q: 'striker' },
    { x: 6.0, z: 11.6, a: 2.0, clip: 'clap', q: 'striker' },
    { x: 5.4, z: 10.9, a: 1.8, clip: 'gaze', q: 'striker' },
    { x: 6.5, z: 9.3, a: 1.2, clip: 'chat', q: 'striker' },
    // Pie & Cider long-table queue
    { x: -7.0, z: -0.5, a: -PI / 2, clip: 'browse', q: 'pie' },
    { x: -7.0, z: -2.1, a: -PI / 2, clip: 'chat', q: 'pie' },
    { x: -6.4, z: -3.3, a: -2.1, clip: 'gaze', q: 'pie' },
    { x: -6.8, z: 0.8, a: -1.1, clip: 'idle', q: 'pie' },
    // Carousel boarding stairs queue (facing carousel front at z = +2.8)
    { x: -0.7, z: 4.1, a: PI, clip: 'gaze', q: 'carousel' },
    { x: 0.6, z: 4.4, a: -2.9, clip: 'chat', q: 'carousel' },
    { x: -1.2, z: 5.3, a: 2.8, clip: 'clap', q: 'carousel' },
    { x: 0.2, z: 5.7, a: PI, clip: 'idle', q: 'carousel' }
  ]
  for (let i = 0; i < queues.length; i++) {
    const isDancePair = i >= 12 // last 4 form pairs 7 & 8 (18 evening dancers total!)
    add({
      job: 'queue',
      as: CAST[(i * 3 + 2) % CAST.length],
      seed: 601 + i * 43,
      pair: isDancePair ? (7 + ((i - 12) >> 1)) : null,
      role: (i - 12) % 2,
      eveningRole: isDancePair ? 'dance' : (i < 8 ? 'watch-dance' : 'lantern-walk'),
      danceIdx: isDancePair ? (14 + (i - 12)) : -1,
      watchIdx: i,
      ...queues[i]
    })
  }

  // 4. 7 Spectators at Barnabe's Pig Pen, Cider Stand, & Entrance Arch (cleanly spaced >= 1.25 m!)
  const watchers = [
    { x: 6.4, z: -3.3, a: 1.15, clip: 'gaze', offEvening: false },
    { x: 6.6, z: 0.9, a: 2.15, clip: 'clap', offEvening: false },
    { x: 7.7, z: 1.4, a: 2.55, clip: 'chat', offEvening: false },
    { x: -4.2, z: 16.0, a: -PI / 2, clip: 'sup', offEvening: false },
    { x: 4.2, z: 15.6, a: PI / 2, clip: 'chat', offEvening: true },
    { x: -2.5, z: 21.8, a: 0.4, clip: 'wave', offEvening: true },
    { x: 2.5, z: 21.5, a: -0.4, clip: 'chat', offEvening: true }
  ]
  for (let i = 0; i < watchers.length; i++) {
    add({
      job: 'watch',
      as: CAST[(i * 7 + 4) % CAST.length],
      seed: 901 + i * 41,
      pair: null,
      eveningRole: watchers[i].offEvening ? 'off-duty' : 'watch-dance',
      watchIdx: 8 + i,
      ...watchers[i]
    })
  }

  // 5. 3 Fiddle & Dance Stage Musicians (standing on raised stage yOff = +0.74!)
  const musicians = [
    { x: -2.1, z: -17.3, a: 0.14, as: 'artisan', clip: 'fiddle', prop: 'fiddle', role: 'fiddler' },
    { x: 0.0, z: -16.6, a: 0.0, as: 'merchant', clip: 'cheer', prop: null, role: 'caller' },
    { x: 2.1, z: -17.3, a: -0.14, as: 'citizen', clip: 'fiddle', prop: 'fiddle', role: 'fiddler' }
  ]
  for (let i = 0; i < musicians.length; i++) {
    add({
      job: 'music',
      seed: 1201 + i * 53,
      pair: null,
      eveningRole: 'music',
      yOff: 0.74,
      ...musicians[i]
    })
  }

  // 6. 9 Fairground Children (skipping, chasing around carousel, gazing at Barnabe & pinwheels!)
  const kidSpecs = [
    { mode: 'orbit', cx: 0, cz: -2.5, r: 6.1, spd: 0.34, ph: 0.4 },
    { mode: 'orbit', cx: 0, cz: -2.5, r: 6.4, spd: 0.34, ph: 0.78 },
    { mode: 'orbit', cx: 0, cz: 15.0, r: 3.0, spd: -0.46, ph: 1.5 },
    { mode: 'orbit', cx: 0, cz: 15.0, r: 3.2, spd: -0.46, ph: 1.95 },
    { mode: 'stand', x: 6.7, z: -1.7, a: PI / 2, clip: 'cheer' },       // cheering at Barnabe!
    { mode: 'stand', x: 5.4, z: 5.6, a: PI / 2, clip: 'gaze' },         // gazing at pinwheel cart!
    { mode: 'stand', x: 5.2, z: 6.8, a: 1.2, clip: 'wave' },            // friend at pinwheel cart!
    { mode: 'stand', x: -1.7, z: 4.6, a: 2.7, clip: 'cheer' },          // excited for carousel!
    { mode: 'stand', x: 4.7, z: 16.5, a: 1.8, clip: 'gaze' }            // eyeing candied apples!
  ]
  for (let i = 0; i < kidSpecs.length; i++) {
    add({
      job: 'kid',
      as: KIDS[i % KIDS.length],
      seed: 1401 + i * 31,
      pair: null,
      eveningRole: i < 5 ? 'watch-dance' : 'off-duty',
      watchIdx: 12 + i,
      ...kidSpecs[i]
    })
  }

  // 7. THREE SILLY SCENES YOU CAN FIND BY WALKING (always visible midday & evening!)
  // Scene A: Someone struggling with an absurdly giant stuffed purple turnip prize!
  add({
    job: 'silly-turnip',
    as: 'clerk',
    seed: 1701,
    pair: null,
    eveningRole: 'silly-turnip',
    x: -5.0,
    z: 9.0,
    a: 0.95
  })
  // Scene B: Madame Celeste, the Fortune Teller Who Is Always Wrong!
  add({
    job: 'silly-fortune',
    as: 'crone',
    seed: 1709,
    pair: null,
    eveningRole: 'silly-fortune',
    x: 10.6,
    z: -10.2,
    a: -PI / 2
  })
  // Scene C: Boy regretting five blueberry pies behind the Pie & Cider Pavilion!
  add({
    job: 'silly-pie-boy',
    as: 'lad',
    seed: 1717,
    pair: null,
    eveningRole: 'silly-pie-boy',
    x: -13.45,
    z: -3.55,
    a: 2.65
  })

  return folk
}

// Compute live local pose for one fairground person.
// Optional playerLocal ({x, z} in fair-local coords) keeps walkers, dancers,
// queues, kids, and spectators >= 1.35 m clear of a standing player.
// Returns true if active, false when off-duty (caller invokes hand.hide()).
export function fairLife(q, worldTime, out, motionT = worldTime, playerLocal = null) {
  const wT = Number(worldTime) || 0
  const t = Number(motionT) || 0
  const h = hourOf(wT)
  const evening = h >= 17.5 || h < 5.5
  out.yOff = q.yOff || 0
  out.prop = null
  out.cycles = 0

  // THREE SILLY SCENES (fixed vignettes, always present day & evening)
  if (q.job === 'silly-turnip') {
    const wobble = sin(t * 2.2) * 0.14
    out.x = q.x + sin(t * 1.4) * 0.08
    out.z = q.z
    out.a = q.a + wobble
    out.clip = 'bear'
    out.run = t
    return true
  }
  if (q.job === 'silly-fortune') {
    out.x = q.x
    out.z = q.z
    out.a = q.a + sin(t * 0.7) * 0.12
    out.clip = ((Math.floor(t / 4.5)) % 2 === 0) ? 'draw' : 'chat'
    out.run = t
    return true
  }
  if (q.job === 'silly-pie-boy') {
    out.x = q.x
    out.z = q.z
    out.a = q.a
    out.clip = 'crouch'
    out.run = t
    return true
  }

  // Stage musicians take the footlit stage in the evening (yOff = +0.74)
  if (q.job === 'music') {
    if (!evening) return false
    out.x = q.x
    out.z = q.z
    out.a = q.a + sin(t * 1.3 + q.seed) * 0.1
    out.clip = q.role === 'fiddler' ? 'fiddle' : ((Math.floor(t / 3.5) % 2) ? 'cheer' : 'clap')
    out.prop = q.prop || null
    out.run = t
    return true
  }

  // EVENING TRANSFORMATION: Paired square-dancing, glowing dance onlookers, lantern strollers!
  if (evening) {
    if (q.eveningRole === 'off-duty') return false

    if (q.eveningRole === 'dance' && q.danceIdx >= 0) {
      // 9 pairs = 18 square-dancers in 3x3 ring grid right in front of the footlit stage!
      const pair = q.danceIdx >> 1
      const partner = q.danceIdx & 1
      const col = (pair % 3) - 1
      const row = Math.floor(pair / 3)
      let cx = col * 3.1
      let cz = -10.3 - row * 1.95
      // If a standing player steps near a couple's ring, gently yield the whole couple's centre
      // so both partners stay face-to-face AND >= 1.35 m clear of the player!
      if (playerLocal) {
        const cdx = cx - playerLocal.x, cdz = cz - playerLocal.z
        const cd = hypot(cdx, cdz)
        const minRing = 2.22 // 1.35 m player clearance + 0.67 m dance orbit radius
        if (cd < minRing) {
          const ux = cd > 0.04 ? cdx / cd : cos(pair * 1.7)
          const uz = cd > 0.04 ? cdz / cd : sin(pair * 1.7)
          cx = playerLocal.x + ux * minRing
          cz = playerLocal.z + uz * minRing
        }
      }
      const orbitAngle = t * 0.92 + pair * 1.05 + partner * PI
      const r = 0.66
      out.x = cx + sin(orbitAngle) * r
      out.z = cz + cos(orbitAngle) * r
      out.a = atan2(cx - out.x, cz - out.z)
      out.clip = 'dance'
      out.cycles = t * 0.36
      out.run = t
      avoidPlayer(out, playerLocal, q.seed, 1.55)
      return true
    }

    if (q.eveningRole === 'watch-dance') {
      const k = q.watchIdx || 0
      const side = (k % 2 === 0) ? -1 : 1
      const slot = Math.floor((k % 16) / 2) / 7
      const ang = side * (0.48 + slot * 0.88)
      const rad = 5.6 + (k % 2) * 1.15
      out.x = sin(ang) * rad
      out.z = -12.0 + cos(ang) * rad
      out.a = atan2(-out.x, -16.8 - out.z)
      out.clip = (k % 3 === 0) ? 'clap' : (k % 3 === 1) ? 'cheer' : 'gaze'
      out.run = t
      avoidPlayer(out, playerLocal, q.seed, 1.55)
      return true
    }

    if (q.eveningRole === 'lantern-walk') {
      stroll(q, t, out)
      avoidPlayer(out, playerLocal, q.seed, 1.55)
      return true
    }

    // Barkers stay behind lit striped booths
    out.x = q.x
    out.z = q.z
    out.a = q.a + sin(t * 0.55 + q.seed) * 0.14
    out.clip = q.clip === 'wave' ? 'cheer' : 'chat'
    out.run = t
    return true
  }

  // MIDDAY / AFTERNOON: bustling promenaders, booth barkers, 4 active queues, 9 lively kids!
  if (q.job === 'stroll') {
    stroll(q, t, out)
    avoidPlayer(out, playerLocal, q.seed, 1.55)
    return true
  }

  if (q.job === 'kid') {
    if (q.mode === 'orbit') {
      const a = q.ph + t * q.spd
      out.x = q.cx + sin(a) * q.r
      out.z = q.cz + cos(a) * q.r
      const sgn = q.spd >= 0 ? 1 : -1
      out.a = atan2(cos(a) * sgn, -sin(a) * sgn)
      out.clip = 'run'
      out.run = Math.abs(t * q.spd * q.r)
      avoidPlayer(out, playerLocal, q.seed, 1.55)
      return true
    }
    out.x = q.x
    out.z = q.z
    out.a = q.a + sin(t * 1.1 + q.seed) * 0.18
    out.clip = q.clip
    out.run = t
    avoidPlayer(out, playerLocal, q.seed, 1.55)
    return true
  }

  // Barkers stay behind booth counters; queues & spectators yield politely to a standing player
  out.x = q.x
  out.z = q.z
  out.a = q.a + sin(t * 0.65 + q.seed) * 0.14
  out.clip = q.clip || 'chat'
  out.run = t
  if (q.job !== 'barker') avoidPlayer(out, playerLocal, q.seed, 1.55)
  return true
}
