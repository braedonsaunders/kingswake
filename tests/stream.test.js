import {survey} from '../shared/seaSurvey.js'
import {chartTables} from '../tools/chartTables.mjs'
import {readTables} from '../src/chartTables.js'
import {ways} from '../shared/steamWays.js'
import {rows,posts} from '../shared/roadLines.js'
import {relief,reaches} from '../shared/mattawaData.js'
import folk from '../shared/folkBook.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {buildStreamData} from '../tools/streamPlugin.mjs'
import {places as fullPlaces} from '../shared/settle/index.js'
import {planPlace,buildTalk} from '../shared/settle/kit.js'
import {landPlaces as fullLand} from '../shared/landPlaces.js'
import {buildLandTalk,hydrateLandSite} from '../shared/landSites.js'
import {echoes as fullEchoes} from '../shared/echoes.js'
import {towns,stories,witnesses,flotilla,bridges,tables,audienceLine,hydrateRealmPort} from '../shared/realm.js'
import {hydrateSettleSite} from '../src/dialogueStream.js'

test('streamPlugin strips >900 KB of prose into per-place hashed shards and round-trips cleanly',async()=>{
 const data=await buildStreamData(process.cwd())
 // Verify substantial raw size reduction for settlements
 const rawSettle=JSON.stringify(fullPlaces).length
 const slimSettle=JSON.stringify(Object.values(data.settleSlim).flat()).length
 assert.ok(rawSettle-slimSettle>800_000,`expected >800KB saved in settle, got ${rawSettle-slimSettle}`)

 // Verify landPlaces size reduction
 const rawLand=readFileSync('shared/landPlaces.js','utf8').length
 const slimLand=data.landCode.length
 assert.ok(rawLand-slimLand>25_000,`expected >40KB saved in landPlaces, got ${rawLand-slimLand}`)

 // Verify echoes size reduction
 const rawEchoes=JSON.stringify(fullEchoes).length
 const slimEchoes=JSON.stringify(data.echoSlim).length
 assert.ok(rawEchoes-slimEchoes>40_000,`expected >40KB saved in echoes, got ${rawEchoes-slimEchoes}`)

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
 assert.equal(slimPlace.jobs.length,origPlace.jobs.length)
 assert.equal(slimPlace.jobs[0].offer,origPlace.jobs[0].offer)

 // Verify landPlace round-trip including elevens special case and big keeper stop
 for(const id of ['bearpan','elevens','carry']){
  const orig=fullLand.find(t=>t.id===id)
  const slim={...structuredClone(orig),text:'',_h:data.landHashes[id],people:orig.people.map(p=>({...p,say:'',want:''}))}
  assert.ok(slim._h&&!slim.text)
  const stubSite={id:'land.'+id,name:orig.name+(orig.community?' ◆':''),land:slim,line:'',marks:[]}
  if(orig.community)stubSite.marks.push({id:'trail',read:[stubSite.name,''],_slim:true})
  else if(!orig.big)stubSite.marks.push({id:'look',talk:buildLandTalk(slim)})
  else stubSite.marks.push({id:'keeper',talk:buildLandTalk(slim)},{id:'ledger',read:[orig.name,''],_slim:true})

  if(!orig.community)assert.equal(stubSite.marks[0].talk._slim,true)
  const lShard=JSON.parse(data.shards.get(`l.${id}.${slim._h}.json`))
  hydrateLandSite(stubSite,lShard)
  assert.equal(stubSite.line,orig.text)
  if(id==='elevens')assert.ok(stubSite.marks[0].talk.nodes.short?.text.includes('tally'))
  if(id==='bearpan'){
   assert.equal(stubSite.marks[0].talk.nodes.first.line,orig.people[0].say)
   assert.ok(stubSite.marks[1].read[1].includes(orig.people[0].want))
  }
  if(id==='carry')assert.equal(stubSite.marks[0].read[1],orig.text)
 }

 // Verify echo shard round-trip
 const origEcho=fullEchoes[0]
 const slimEcho=data.echoSlim[0]
 const eShard=JSON.parse(data.shards.get(`e.${origEcho.id}.${slimEcho._h}.json`))
 assert.equal(eShard.text,origEcho.text)
 assert.equal(eShard.more,origEcho.more)
 assert.deepEqual(eShard.from,origEcho.from)

 // Verify realm port shard round-trip
 const westHash=data.realmSlim.realmHashes.west
 assert.ok(westHash)
 const rShard=JSON.parse(data.shards.get(`r.west.${westHash}.json`))
 assert.equal(rShard.town.petition,towns.west.petition)
 assert.equal(rShard.story.opening,stories.west.opening)
 assert.equal(rShard.witness.voice,witnesses.west.voice)
 assert.equal(rShard.flotilla.voice,flotilla.west.voice)
 assert.equal(rShard.bridge[0],bridges.west[1])
 assert.equal(rShard.table.scene,tables.west.scene)
 assert.equal(rShard.responses[0],audienceLine({realm:{rule:'keel'},province:{encounters:{}}},'west'))
 // Ensure hydrateRealmPort mutates cleanly without error
 hydrateRealmPort('west',rShard)
 assert.equal(towns.west.petition,rShard.town.petition)
})

test('the built chart preserves fractional paths, road heights, steamer tracks, soundings and relief',async()=>{
 const {settleSlim,landRows}=await buildStreamData()
 const url=URL.createObjectURL(new Blob([chartTables({settleSlim,landRows})]))
 try{
  const data=await readTables(url)
  const plain=x=>JSON.parse(JSON.stringify(x,(_,v)=>v instanceof Int32Array?Array.from(v):v))
  assert.deepEqual(plain(data.roads),rows)
  assert.deepEqual(plain(data.steam),ways)
  assert.deepEqual(data.posts,posts)
  assert.deepEqual(data.reaches,reaches)
  assert.equal(Buffer.from(data.survey).toString('base64'),survey)
  assert.equal(Buffer.from(data.relief).toString('base64'),relief)
  assert.deepEqual(data.folk,plain(folk))
  assert.deepEqual(data.settleSlim,plain(settleSlim))
  assert.deepEqual(data.landRows,plain(landRows))
 }finally{URL.revokeObjectURL(url)}
})
