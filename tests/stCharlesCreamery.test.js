import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import '../shared/wonders.js'
import { siteById, markAt } from '../shared/sites.js'
import { ST_CHARLES_CREAMERY_ON } from '../shared/settle/sw-country.js'
import { reserveAt } from '../shared/reserves.js'
import { script } from '../tools/audio/script.mjs'
import { pairAction, leavePair } from '../server/pair.js'
import { pairConfig } from '../shared/pair.js'

test('St-Charles Stone Creamery is ON by default, built into a stone bank cellar, voiced, with Verner Siding rivalry', () => {
  assert.equal(ST_CHARLES_CREAMERY_ON, true, 'ST_CHARLES_CREAMERY_ON is true by default')
  const site = siteById.get('st-charles-creamery')
  assert.ok(site, 'st-charles-creamery registered in siteById')
  assert.equal(site.settle.size, 'village')
  assert.equal(site.settle.on, 'road')
  // Keep > 3 km clear of all new city sites and outside every reserve
  assert.ok(!reserveAt(site.x, site.z), 'outside all First Nations reserves')
  assert.ok(Math.hypot(site.x + 30703, site.z - 3919) > 3000, '> 3 km clear of SW Hwy 64 river city')
  assert.ok(Math.hypot(site.x + 1997, site.z + 13280) > 3000, '> 3 km clear of Sturgeon crossing city')
  const st = site.settle
  const house = (st.buildings || []).find(b => b.id === 'creamery-house')
  assert.ok(house && house.custom === 'creamery-stone-house' && house.open, 'bespoke enterable two-storey stone creamery & cellar present')
  assert.ok(house.y < 0, 'stone creamery cellar floor sits below yard level into the bank')
  const openBuildings = (st.buildings || []).filter(b => b.open)
  assert.ok(openBuildings.length >= 3, 'at least 3 enterable buildings (stone cellar, inn, tinsmith)')
  assert.equal(st.people.length, 4, '4 residents')
  for (const p of st.people) {
    assert.equal(p.voiceAfter, undefined, 'voiceAfter removed for recording: ' + p.id)
  }
  assert.ok(script().filter(r => r.id.includes('st-charles-creamery')).length >= 12, 'voiced lines emitted for recording')
  const germaine = st.people.find(p => p.id === 'germaine')
  assert.ok(germaine, 'head cheesemaker germaine present for Verner Siding cross-errand')
  const germaineText = JSON.stringify(germaine.lines)
  assert.ok(germaineText.includes('Verner Siding') && germaineText.includes('barn ornament'), 'Germaine speaks agreed Verner Siding rivalry lines')
  assert.ok((st.jobs || []).length >= 2, 'at least 2 multi-step jobs')
  assert.ok((st.doings || []).length >= 8, 'at least 8 interactive doings including cellar racks & Verner note')
  // Strict zero em-dash check across settlement, custom renderer and prop builder files
  const swSrc = readFileSync(new URL('../shared/settle/sw-country.js', import.meta.url), 'utf8')
  const propsSrc = readFileSync(new URL('../src/wonders/swPropsC.js', import.meta.url), 'utf8')
  const crSrc = readFileSync(new URL('../src/settle/stCharlesCreamery.js', import.meta.url), 'utf8')
  assert.equal(swSrc.includes('\u2014'), false, 'zero em dashes in sw-country.js')
  assert.equal(propsSrc.includes('\u2014'), false, 'zero em dashes in swPropsC.js')
  assert.equal(crSrc.includes('\u2014'), false, 'zero em dashes in stCharlesCreamery.js')
})

test('Two-player Curd Press turn works solo with Rémi and paired with a second player', () => {
  const site = siteById.get('st-charles-creamery')
  const mark = site.marks.find(m => m.id === 'do.press-turn')
  assert.ok(mark, 'do.press-turn mark present')
  const cfg = pairConfig(site, mark)
  assert.equal(cfg.kind, 'press')

  const mkWorld = () => {
    const msgs = [], emits = [], state = {}
    const world = {
      w: { time: 500, province: { sites: { state } } },
      active: new Map(),
      cool: new Map(),
      msg(text, kind, to) { msgs.push({ text, kind, to }) },
      emit(ev) { emits.push(ev) }
    }
    return { world, msgs, emits, state }
  }
  const at = markAt(site, mark, 500, { time: 500 })
  const mkPlayer = (id, name, dx = 0, dz = 0) => ({
    id, name, hp: 100, down: false, tales: [], ways: [], goods: {},
    travel: { x: at.x + dx, y: at.y, z: at.z + dz, yaw: 0, row: false, swim: false, seat: false, cart: false, deck: false, aboard: false, ride: false }
  })

  // Solo: starts immediately with Rémi Charbonneau fallback
  {
    const { world, msgs, state } = mkWorld()
    const p1 = mkPlayer(1, 'Alice')
    world.active.set(1, p1)
    const ok = pairAction(world, p1, site, mark, { fail: m => assert.fail(m), tell: () => {} })
    assert.equal(ok, true)
    assert.equal(p1.doing?.k, 'signal')
    assert.equal(p1.doing?.track?.solo, 'remi')
    assert.equal(state['st-charles-creamery.signal']?.paired, false)
    assert.ok(msgs.some(m => m.text.includes('Rémi Charbonneau')), 'mentions Rémi fallback')
    leavePair(world, p1, 'step')
    assert.equal(p1.doing, undefined)
  }

  // Two players: first offers, second joins, both get fresh bannock and paired state
  {
    const { world, msgs, state } = mkWorld()
    const p1 = mkPlayer(1, 'Alice', 0, 0)
    const p2 = mkPlayer(2, 'Bob', 2.2, 0)
    world.active.set(1, p1)
    world.active.set(2, p2)
    assert.equal(pairAction(world, p1, site, mark, { fail: m => assert.fail(m), tell: () => {} }), true)
    assert.ok(p1.pair, 'p1 enters waiting offer when p2 is nearby')
    assert.equal(pairAction(world, p2, site, mark, { fail: m => assert.fail(m), tell: () => {} }), true)
    assert.equal(p1.doing?.k, 'signal')
    assert.equal(p2.doing?.k, 'signal')
    assert.equal(state['st-charles-creamery.signal']?.paired, true)
    assert.equal(p1.goods.bannock, 1, 'host receives fresh creamery bannock')
    assert.equal(p2.goods.bannock, 1, 'guest receives fresh creamery bannock')
    assert.ok(msgs.some(m => m.to === 1 && m.text.includes('Bob')), 'host message names partner')
    assert.ok(msgs.some(m => m.to === 2 && m.text.includes('Alice')), 'guest message names host')
    leavePair(world, p1, 'step')
    assert.equal(p1.doing, undefined)
    assert.equal(p2.doing, undefined, 'leaving frees partner on same tick')
  }
})
