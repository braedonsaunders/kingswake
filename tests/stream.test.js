import {survey} from '../shared/seaSurvey.js'
import {readFileSync} from 'node:fs'
import {hashOf} from '../server/library.js'
import {roadVersion} from '../shared/roadIndex.js'
import {chartTables} from '../tools/chartTables.mjs'
import {readTables} from '../src/chartTables.js'
import {ways} from '../shared/galleyWays.js'
import {relief,reaches} from '../shared/mattawaData.js'
import folk from '../shared/folkBook.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {buildStreamData} from '../tools/streamPlugin.mjs'
import {places as fullPlaces} from '../shared/settle/index.js'
import {planPlace,buildTalk} from '../shared/settle/kit.js'
import {echoes as fullEchoes} from '../shared/echoes.js'
import {hydrateSettleSite} from '../src/dialogueStream.js'

test('streamPlugin strips the prose into per-place hashed shards and round-trips cleanly',async()=>{
 const data=await buildStreamData(process.cwd())
 // Verify substantial raw size reduction for settlements
 const rawSettle=JSON.stringify(fullPlaces).length
 const slimSettle=JSON.stringify(Object.values(data.settleSlim).flat()).length
 assert.ok(slimSettle<rawSettle*.75,`${slimSettle} of ${rawSettle} left in settle`)

 // Verify echoes size reduction
 const rawEchoes=JSON.stringify(fullEchoes).length
 const slimEchoes=JSON.stringify(data.echoSlim).length
 assert.ok(slimEchoes<rawEchoes*.6,`${slimEchoes} of ${rawEchoes} left in visions`)
 for(const e of data.echoSlim)assert.ok(!e.text&&!e.more&&e._h,e.id)

 // Verify a slim settlement starts _slim (never opens empty) and hydrates to exact original talk/finds/jobs
 const origPlace=fullPlaces.find(p=>p.people?.length&&p.finds?.length&&p.jobs?.length)
 assert.ok(origPlace,'found rich settlement')
 const slimPlace=structuredClone(Object.values(data.settleSlim).flat().find(p=>p.id===origPlace.id))
 assert.ok(slimPlace._h&&!slimPlace.text)
 const site=planPlace(slimPlace)
 const personMark=site.marks.find(m=>m.personId===origPlace.people[0].id)
 assert.equal(personMark.talk._slim,true,'slim person talk must be flagged so converse waits instead of opening empty')
 const findMark=site.marks.find(m=>m._find)
 assert.equal(findMark._slim,true)

 const shardName=`s.${origPlace.id}.${slimPlace._h}.json`
 assert.ok(data.shards.has(shardName),'settlement shard emitted')
 hydrateSettleSite(site,JSON.parse(data.shards.get(shardName)))
 assert.equal(personMark.talk._slim,undefined)
 assert.equal(site.line,origPlace.text)
 const origTalk=buildTalk(origPlace,origPlace.people[0])
 assert.equal(personMark.talk.nodes.first.text,origTalk.nodes.first.text)
 assert.equal(findMark._slim,undefined)
 assert.equal(findMark.read[1],origPlace.finds[0].text)
 assert.deepEqual(site.settle.jobs,origPlace.jobs)

 // Verify echo shard round-trip
 const origEcho=fullEchoes[0]
 const slimEcho=data.echoSlim[0]
 const eShard=JSON.parse(data.shards.get(`e.${origEcho.id}.${slimEcho._h}.json`))
 assert.equal(eShard.text,origEcho.text)
 assert.equal(eShard.more,origEcho.more)
 assert.deepEqual(eShard.from,origEcho.from)
})

test('the road chart uses the server’s immutable cache key',()=>{
 assert.equal(roadVersion,hashOf(readFileSync('public/lake/roads/network.bin')))
})

test('the built chart keeps road sheets separate and preserves galley tracks, soundings and relief',async()=>{
 const {settleSlim}=await buildStreamData()
 const url=URL.createObjectURL(new Blob([chartTables({settleSlim})]))
 try{
  const data=await readTables(url)
  const plain=x=>JSON.parse(JSON.stringify(x,(_,v)=>v instanceof Int32Array?Array.from(v):v))
  assert.equal('roads' in data,false)
  assert.deepEqual(plain(data.galley),ways)
  assert.deepEqual(data.reaches,reaches)
  assert.equal(Buffer.from(data.survey).toString('base64'),survey)
  assert.equal(Buffer.from(data.relief).toString('base64'),relief)
  assert.deepEqual(data.folk,plain(folk))
  assert.deepEqual(data.settleSlim,plain(settleSlim))
 }finally{URL.revokeObjectURL(url)}
})
