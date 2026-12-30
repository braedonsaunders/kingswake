import {stepAside} from '../shared/populationMoves.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import '../shared/wonders.js'
import { siteById, markAt } from '../shared/sites.js'
import { reserveAt } from '../shared/reserves.js'
import { script } from '../tools/audio/script.mjs'
import { doWonder } from '../server/wonders.js'
import { fairWatch, fairLife } from '../shared/fairLife.js'
import { ringTossWave, strikerWave, wrongFortune } from '../shared/fairGames.js'
import { keeps } from '../shared/keeps.js'
import { moving } from '../src/wonders/motion.js'

test('Noelville Fair crowd scheduler provides 50+ midday fairgoers, queues, kids, 3 silly scenes, paired evening dance, and >=1.2 m player clearance', () => {
  const company = fairWatch()
  assert.ok(company.length >= 60, 'at least 60 fairgoers in watch')
  const out = {}
  let midVis = 0, kidsVis = 0, sillyVis = 0
  const midPlayer = { x: 6.4, z: -0.2 } // standing right beside Barnabe's spectators
  for (const q of company) {
    if (fairLife(q, 520, out)) {
      stepAside(out,midPlayer,q.seed)
      midVis++
      if (q.job === 'kid') kidsVis++
      if (q.job.startsWith('silly-')) sillyVis++
      if (q.job !== 'barker' && q.job !== 'music' && !q.job.startsWith('silly-')) {
        assert.ok(Math.hypot(out.x - midPlayer.x, out.z - midPlayer.z) >= 1.2, `midday ${q.job} keeps >=1.2 m from player`)
      }
    }
  }
  assert.ok(midVis >= 55, 'at least 55 visible fairgoers at midday, got ' + midVis)
  assert.ok(kidsVis >= 8, 'at least 8 fairground children at midday')
  assert.equal(sillyVis, 3, 'all 3 silly vignettes active at midday')

  let eveVis = 0, eveHidden = 0, dancers = 0, pairedDancers = 0
  const evePlayer = { x: 0.0, z: -10.3 } // standing right in the evening dance floor
  for (const q of company) {
    if (fairLife(q, 1510, out)) {
      stepAside(out,evePlayer,q.seed)
      eveVis++
      if (out.clip === 'dance') {
        dancers++
        assert.ok(out.cycles > 0, 'dance clip sets continuous cycle count')
        if (q.pair != null) pairedDancers++
      }
      if (q.job !== 'barker' && q.job !== 'music' && !q.job.startsWith('silly-')) {
        assert.ok(Math.hypot(out.x - evePlayer.x, out.z - evePlayer.z) >= 1.2, `evening ${q.job} keeps >=1.2 m from player`)
      }
    } else {
      eveHidden++
    }
  }
  assert.ok(eveVis >= 45, 'lively evening crowd')
  assert.ok(eveHidden >= 4, 'off-duty fairgoers hide cleanly at evening')
  assert.equal(dancers, 18, '18 square dancers (9 pairs) in front of stage at evening')
  assert.equal(pairedDancers, 18, 'all 18 dancers carry pair id for offset=0 lock-step')
})

test('Noelville Travelling Fair meets settlement, clearance, voice-ready, audio and zero-em-dash rules', () => {
  const site = siteById.get('noelville-fairground')
  assert.ok(site, 'noelville-fairground registered in siteById')
  assert.equal(site.settle.size, 'village')
  assert.equal(site.settle.on, 'road')
  assert.ok(site.x >= -44000 && site.x <= -30000, 'inside SW x bounds')
  assert.ok(site.z >= 7000 && site.z <= 16000, 'inside SW z bounds')
  assert.ok(!reserveAt(site.x, site.z), 'outside all First Nations reserves')
  assert.ok(Math.hypot(site.x + 30703, site.z - 3919) > 3000, '> 3 km clear of SW Hwy 64 river city')
  assert.ok(Math.hypot(site.x + 1997, site.z + 13280) > 3000, '> 3 km clear of Sturgeon crossing city')
  assert.ok(site.band?.night?.length >= 2, 'evening music band wired via existing tracks')
  const st = site.settle
  for (const b of st.buildings) {
    assert.ok(Math.abs(b.x) >= 26, 'barns and buildings kept strictly to outer edges: ' + b.id)
  }
  assert.equal(st.people.length, 4, '4 residents')
  for (const p of st.people) assert.ok(!p.voiceAfter, p.id + ' ready for voice recording (voiceAfter removed)')
  assert.ok(script().filter(r => r.id.includes('noelville-fairground')).length >= 12, 'fair resident lines appear in voice script when enabled')

  for (const rel of ['../shared/settle/sw-country.js', '../shared/fairLife.js', '../shared/fairGames.js', '../src/settle/noelvilleFair.js']) {
    const src = readFileSync(new URL(rel, import.meta.url), 'utf8')
    assert.equal(src.includes('\u2014'), false, 'zero em dashes in ' + rel)
  }
  const fairSrc = readFileSync(new URL('../src/settle/noelvilleFair.js', import.meta.url), 'utf8')
  assert.equal(fairSrc.includes('onBeforeCompile'), false, 'no WebGL onBeforeCompile hook')
  assert.equal(fairSrc.includes('throng.update'), false, 'never calls throng.update')
})

test('Rideable carousel, Ring Toss, High-Striker (solo & vs friend) with kept silly prizes, and always-wrong fortune teller', () => {
  const site = siteById.get('noelville-fairground')
  const mkWorld = (time = 520) => {
    const msgs = [], emits = [], state = {}
    const world = {
      w: { time, province: { sites: { state, open: {}, found: {} } } },
      active: new Map(),
      cool: new Map(),
      msg(text, kind, to) { msgs.push({ text, kind, to }) },
      emit(ev) { emits.push(ev) }
    }
    return { world, msgs, emits, state }
  }
  const mkPlayer = (id, name, mark, time) => {
    const at = markAt(site, mark, time, { time })
    return {
      id, name, hp: 100, down: false, tales: [], ways: [], heard: [], keeps: [], goods: {}, wonders: {},
      travel: { x: at.x, y: at.y, z: at.z, yaw: 0, row: false, swim: false, seat: false, cart: false, deck: false, aboard: false, ride: false }
    }
  }

  // 1. RIDEABLE CAROUSEL
  {
    const mark = site.marks.find(m => m.id === 'do.ride-carousel')
    assert.ok(mark, 'do.ride-carousel mark present')
    const { world } = mkWorld(520)
    const p1 = mkPlayer(1, 'Alice', mark, 520)
    world.active.set(1, p1)
    let said = null
    doWonder(world, p1, site, mark, { say: e => { said = e }, fail: m => assert.fail(m), tell: () => {} })
    assert.ok(said, 'carousel ride accepted')
    assert.equal(p1.doing?.k, 'sit')
    assert.equal(p1.doing?.track?.mark, 'do.ride-carousel')
    const posA = moving(p1, 522, world.w)
    const posB = moving(p1, 525, world.w)
    assert.ok(posA && posB, 'moving() computes live carousel orbit pose')
    assert.ok(Math.hypot(posB.x - posA.x, posB.z - posA.z) > 1.5, 'rider moves smoothly round the carousel')
  }

  // 2. RING TOSS (Solo 3-ring round + Head-to-Head vs Friend + Kept Silly Prizes!)
  {
    const mark = site.marks.find(m => m.id === 'do.ring-toss')
    assert.ok(mark, 'do.ring-toss mark present')
    let bullT = 500
    for (let t = 500; t < 504; t += 0.02) {
      if (ringTossWave(t).tier === 'bullseye') { bullT = t; break }
    }
    const { world, msgs } = mkWorld(bullT)
    const p1 = mkPlayer(1, 'Alice', mark, bullT)
    const p2 = mkPlayer(2, 'Bob', mark, bullT)
    world.active.set(1, p1)
    world.active.set(2, p2)

    let last = null
    for (let k = 0; k < 3; k++) {
      let t = world.w.time + (k === 0 ? 0 : 1.2)
      while (ringTossWave(t).tier !== 'bullseye') t += 0.02
      world.w.time = t
      doWonder(world, p1, site, mark, { say: e => { last = e }, fail: m => assert.fail(m), tell: () => {} })
    }
    assert.equal(last.done, true)
    assert.equal(last.hits, 3)
    assert.equal(last.keep, 'fair-crown')
    assert.ok(p1.keeps.includes('fair-crown'), 'Alice keeps gilded paper crown')
    assert.ok(keeps['fair-crown'], 'fair-crown registered in shared/keeps.js')

    let bLast = null
    for (let k = 0; k < 3; k++) {
      let t = world.w.time + 1.2
      const want = k === 0 ? 'rim' : 'miss'
      while (ringTossWave(t).tier !== want) t += 0.02
      world.w.time = t
      doWonder(world, p2, site, mark, { say: e => { bLast = e }, fail: m => assert.fail(m), tell: () => {} })
    }
    assert.equal(bLast.done, true)
    assert.equal(bLast.hits, 1)
    assert.ok(bLast.line.includes('Alice'), 'head-to-head result compares against Alice')
    assert.ok(p2.keeps.includes('fair-kazoo'), 'Bob keeps tin midway kazoo')
    assert.ok(msgs.some(m => m.to === 1 && m.text.includes('Bob')), 'Alice receives rival notification')
  }

  // 3. HIGH-STRIKER (Solo bell-ring + Head-to-Head vs Friend + Kept Silly Prizes!)
  {
    const mark = site.marks.find(m => m.id === 'do.high-striker')
    assert.ok(mark, 'do.high-striker mark present')
    let bellT = 600, lowT = 600
    for (let t = 600; t < 606; t += 0.02) {
      if (strikerWave(t).bell) { bellT = t; break }
    }
    for (let t = bellT + 2; t < bellT + 8; t += 0.02) {
      if (strikerWave(t).tier === 'low') { lowT = t; break }
    }
    const { world, msgs } = mkWorld(bellT)
    const p1 = mkPlayer(1, 'Alice', mark, bellT)
    const p2 = mkPlayer(2, 'Bob', mark, lowT)
    world.active.set(1, p1)
    world.active.set(2, p2)

    let r1 = null
    doWonder(world, p1, site, mark, { say: e => { r1 = e }, fail: m => assert.fail(m), tell: () => {} })
    assert.equal(r1.bell, true)
    assert.equal(r1.sound, 'bell-town')
    assert.ok(p1.keeps.includes('fair-pin'), 'Alice keeps crooked top-hat pin for ringing the bell')
    assert.ok(keeps['fair-pin'], 'fair-pin registered in shared/keeps.js')

    world.w.time = lowT
    let r2 = null
    doWonder(world, p2, site, mark, { say: e => { r2 = e }, fail: m => assert.fail(m), tell: () => {} })
    assert.equal(r2.bell, false)
    assert.ok(r2.line.includes('Alice'), 'High-Striker compares Bob against Alice')
    assert.ok(p2.keeps.includes('fair-egg'), 'Bob keeps consolation pickled eggs jar')
    assert.ok(msgs.some(m => m.to === 1 && m.text.includes('Bob')), 'Alice receives striker rival notice')
  }

  // 4. ALWAYS-WRONG FORTUNE TELLER
  {
    const dayDry = wrongFortune(520, { rain: 0, storm: 0 }, 1)
    assert.ok(/midnight|blizzard/i.test(dayDry), 'predicts midnight blizzard at sunny midday')
    const nightDry = wrongFortune(1510, { rain: 0, storm: 0 }, 2)
    assert.ok(/midday sun|noon/i.test(nightDry), 'predicts blinding midday sun at night')
    const rainy = wrongFortune(520, { rain: 0.6, storm: 0.1 }, 3)
    assert.ok(/bone dry|not a drop/i.test(rainy), 'predicts bone dry during rain')
  }
})

test('everybody at the fair faces the way they walk, and their legs go forward', () => {
  const a = {}, b = {}
  for (const now of [520, 1510]) for (const q of fairWatch()) for (let t = 3; t < 60; t += 7.3) {
    if (!fairLife(q, now + t, a) || !['walk', 'run'].includes(a.clip)) continue
    const from = { ...a }
    fairLife(q, now + t + .05, b)
    const dx = b.x - from.x, dz = b.z - from.z, far = Math.hypot(dx, dz)
    if (far < .02) continue
    const facing = (dx * Math.sin(from.a) + dz * Math.cos(from.a)) / far
    if (facing < .7) {
      // Only on the very step that turns a corner.
      fairLife(q, now + t - .3, a); const c = { ...a }; fairLife(q, now + t - .25, b)
      const ex = b.x - c.x, ez = b.z - c.z
      assert.ok((ex * Math.sin(c.a) + ez * Math.cos(c.a)) / Math.hypot(ex, ez) > .7, `${q.job} ${q.id} walks backwards`)
    }
    assert.ok(b.run >= from.run, `${q.job} ${q.id} strides backwards`)
  }
})
