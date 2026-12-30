import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {cast,script,shouts,french} from '../tools/audio/script.mjs'
import {settleSites} from '../shared/settle/index.js'
import {journeys} from '../shared/wayfarers.js'
import {isFrenchName,isPriest,qcBarkVoice} from '../shared/quebec.js'
import {registerQcSite,qcShoutFrom,qcReact,qcCheckSound,qcClearRain,inRealFight,resetQcLife} from '../src/quebecLife.js'

// Four actors the owner listened to and approved, each at two or three pitches: ten people to the ear.
const QC_IDS=new Set(['4a0Khp1o5b79lIkuf4ia','u7WgLXI5u2QREYzkAB18','1hIScOW98xkqE5ttC10C','xNtG3W2oqJs0cJZuTyBc'])
const mouth=c=>c[0]+' '+(c[3]||1)
const QC_MOUTHS=new Set(Object.keys(cast).filter(k=>k.startsWith('qc-')).map(k=>mouth(cast[k])))
const QC_BARK_VOICES=['qc-felix','qc-don','qc-maude','qc-kasandra']
const QC_EVENTS=['bump','shot','dock','horse','rain','stuck','tool']
const HARD_SWEARS=/\b(tabarnac|câlisse|crisse|ostie|viarge|ciboire)\b/i

test('All ten Quebecois voices are cast and every French adult gets one with accent direction',()=>{
 for(const k of ['qc-felix','qc-pierre','qc-don','qc-darren','qc-louis','qc-old','qc-maude','qc-myriam','qc-kasandra','qc-julie']){
  assert.ok(cast[k]&&QC_IDS.has(cast[k][0]),k)
 }
 const near=script().filter(l=>l.id.startsWith('near.'))
 const byName=new Map()
 for(const row of near)for(const c of row.clips)byName.set(c.who,c)

 let frenchAdults=0
 for(const s of settleSites){
  const seenInPlace=new Set(),frenchHere=[]
  for(const p of s.settle.people||[]){
   // Visitors for a week of the year brought their voice from home.
   if(p.voiceAfter)continue
   const voice=cast[p.name]?.[0]
   if(!voice)continue
   if((p.age||30)<13){
    assert.ok(!QC_IDS.has(voice),'Child kept non-QC voice: '+p.name)
    continue
   }
   if(isFrenchName(p.name)){
    frenchAdults++
    assert.ok(QC_IDS.has(voice),'French adult has QC voice: '+p.name)
    const clip=byName.get(p.name)
    assert.ok(clip?.direct?.includes('thick Québécois accent] '),'Accent direct on '+p.name)
    frenchHere.push([p.name,voice])
    seenInPlace.add(mouth(cast[p.name]))
   }else{
    assert.ok(!QC_IDS.has(voice),'English name stayed non-QC: '+p.name)
   }
  }
  const want=Math.min(frenchHere.length,QC_MOUTHS.size)
  assert.equal(seenInPlace.size,want,`Distinct QC voices in ${s.settle.id} (${seenInPlace.size}/${want})`)
 }
 for(const j of journeys){
  if(!j.name)continue
  const voice=cast[j.name]?.[0]
  if(isFrenchName(j.name)){
   assert.ok(QC_IDS.has(voice),'French wayfarer has QC voice: '+j.name)
   assert.ok(byName.get(j.name)?.direct?.includes('thick Québécois accent] '),j.name)
  }else if(voice){
   assert.ok(!QC_IDS.has(voice),'English wayfarer stayed non-QC: '+j.name)
  }
 }
 assert.ok(frenchAdults>=180,'Expected ~195 French adults, got '+frenchAdults)
})

test('Nobody French is left without the accent, and nobody has a voice that was not approved',()=>{
 const approved=JSON.parse(readFileSync(new URL('../tools/audio/quebec.json',import.meta.url)))
 assert.equal(QC_MOUTHS.size,10)
 const lines=script()
 for(const l of lines)for(const c of l.clips){
  if(isFrenchName(c.who)||c.who in french)assert.match(c.direct,/Québécois/,c.who+' in '+l.id)
  if(/Québécois/.test(c.direct))assert.ok(approved[cast[c.who][0]],c.who+' has no approved voice')
 }
 for(const c of shouts())if(/Québécois/.test(c.direct))assert.ok(approved[cast[c.who][0]],c.who)
})

test('Four Quebecois bark voices have fifteen shouts each covering all 7 live events',()=>{
 const list=shouts()
 for(const who of QC_BARK_VOICES){
  // The same four voices also answer as ship's crew; only the shouts ashore are counted here.
  const mine=list.filter(r=>r.who===who&&QC_EVENTS.includes(r.event))
  assert.equal(mine.length,15,who+' shout count')
  const evs=new Set(mine.map(r=>r.event))
  for(const ev of QC_EVENTS)assert.ok(evs.has(ev),`${who} missing ${ev}`)
  for(const r of mine){
   assert.ok(r.direct.includes('Québécois'),`${who} ${r.event} missing Quebecois tag`)
   assert.ok(!r.text.includes('—'),`em dash in ${who} ${r.event}`)
  }
 }
})

test('Priests, grandmothers, teacher, and children follow swearing and prose rules',()=>{
 const people=[
  ...settleSites.flatMap(s=>(s.settle.people||[]).map(p=>({...p,where:s.settle.id}))),
  ...journeys.filter(j=>j.name).map(j=>({name:j.name,role:j.role,lines:j.lines,where:'road'}))
 ]
 let priestStub=0
 for(const p of people){
  if(!isFrenchName(p.name))continue
  const texts=Object.values(p.lines||{}).flat().filter(Boolean)
  for(const t of texts)assert.ok(!t.includes('—'),`em dash in ${p.name}: ${t}`)
  if((p.age||30)<13){
   for(const t of texts)assert.ok(!HARD_SWEARS.test(t),`child swears: ${p.name}`)
   assert.equal(qcBarkVoice(p),null,'child never barks: '+p.name)
  }
  if(isPriest(p)){
   assert.equal(qcBarkVoice(p),null,'priest never barks: '+p.name)
   for(const t of texts){
    if(HARD_SWEARS.test(t)){
     assert.equal(p.name,'Father Octave Pelletier','only Father Octave stubs his toe: '+p.name)
     assert.match(t,/toe|forget|heard nothing/i)
     priestStub++
    }
   }
  }
  if(/schoolmistress/i.test(p.role||'')||['Philomène Bélanger','Marguerite Bouchard','Joséphine Larocque'].includes(p.name)){
   for(const t of texts)assert.ok(!HARD_SWEARS.test(t),`mild oaths only for ${p.name}: ${t}`)
  }
 }
 assert.equal(priestStub,1,'Exactly one priest toe-stub line')
})

test('qcReact and qcShoutFrom enforce 15 m range, 120 s cooldown, and serious-scene silence',()=>{
 resetQcLife()
 const barks=[]
 const mkGame=(extra={})=>({
  mode:'play',opening:{quiet:false},parley:{on:false},p:{down:false},w:{time:1000,province:{sites:{state:{}}}},
  walker:{x:100,y:0,z:100},
  sound:{main:{on:[]},bark(voice,event,opts){barks.push({voice,event,opts});return true}},
  ...extra
 })
 const kit={toWorld:(x,z)=>({x:100+x,z:100+z})}
 const adult={group:{visible:true},o:{id:'h',x:5,y:0,z:0,indoors:false,person:{name:'Honoré Beauchamp',sex:'m',age:50,role:'blacksmith'}}}
 const priest={group:{visible:true},o:{id:'pr',x:1,y:0,z:0,indoors:false,person:{name:'Abbé Cyrille Fortin',sex:'m',age:54,role:'parish priest'}}}
 const kid={group:{visible:true},o:{id:'kd',x:1,y:0,z:0,indoors:false,person:{name:'Léo Tremblay',sex:'m',age:9,role:'boy'}}}
 const drop=registerQcSite({site:{id:'test-place',y:0},folk:{all:[adult,priest,kid]},kit})

 const g=mkGame()
 // Beyond 15 m -> silent
 assert.equal(qcReact(g,'dock',{x:125,y:0,z:100},100),false)
 // Within 15 m -> adult speaks (priest and kid skipped despite being closer)
 assert.equal(qcReact(g,'dock',{x:100,y:0,z:100},100),true)
 assert.equal(barks.length,1)
 assert.equal(barks[0].opts.by,'Honoré Beauchamp')
 assert.equal(barks[0].event,'dock')
 // Cooldown 120 s -> blocked at 219, allowed at 221
 assert.equal(qcReact(g,'horse',{x:100,y:0,z:100},219),false)
 assert.equal(qcReact(g,'horse',{x:100,y:0,z:100},221),true)
 assert.equal(barks.length,2)
 // Serious story / dialog / opening quiet / player down -> silent
 assert.equal(qcReact(mkGame({mode:'dialog'}),'rain',{x:100,y:0,z:100},400),false)
 assert.equal(qcReact(mkGame({opening:{quiet:true}}),'rain',{x:100,y:0,z:100},400),false)
 assert.equal(qcReact(mkGame({p:{down:true}}),'rain',{x:100,y:0,z:100},400),false)
 assert.equal(qcReact(mkGame({sound:{main:{on:[{}]},bark(){return true}}}),'rain',{x:100,y:0,z:100},400),false)
 // Direct villager bump shout + sound routing check
 assert.equal(qcShoutFrom(g,{id:'test-place',y:0},kit,adult,'bump',400),true)
 assert.equal(barks.at(-1).event,'bump')
 assert.equal(qcCheckSound(g,'rifle-fire',{x:100,y:0,z:100},600),true)
 assert.equal(barks.at(-1).event,'shot')
 assert.equal(qcCheckSound(g,'snap',{x:100,y:0,z:100},800),true)
 assert.equal(barks.at(-1).event,'tool')
 drop()
 resetQcLife()
})

test('Live shouts stay silent during parley/talk, real fights, once per rain shower, never repeat bump takes, and allow low-hp bumps',()=>{
 resetQcLife()
 const barks=[]
 const mkGame=(extra={})=>({
  mode:'play',clock:50,fight:false,opening:{quiet:false},parley:{on:false,busy:false},talking:null,
  p:{down:false,hp:100,justice:{level:0,pursuit:false}},
  w:{time:1000,enemies:[],province:{enemies:[],sites:{state:{}},casualties:{}},fleet:{enemies:[]},justice:{guards:[]}},
  walker:{x:100,y:0,z:100},
  sound:{main:{on:[]},bark(voice,event,opts){barks.push({voice,event,opts});return true}},
  ...extra
 })
 const kit={toWorld:(x,z)=>({x:100+x,z:100+z})}
 const adult1={group:{visible:true},o:{id:'h1',x:5,y:0,z:0,indoors:false,person:{name:'Honoré Beauchamp',sex:'m',age:50,role:'blacksmith'}}}
 const adult2={group:{visible:true},o:{id:'h2',x:6,y:0,z:0,indoors:false,person:{name:'Marcel Robitaille',sex:'m',age:52,role:'ferryman'}}}
 const site={id:'test-place',y:0}
 const drop=registerQcSite({site,folk:{all:[adult1,adult2]},kit})
 const g=mkGame()

 // Silent while a talk or parley transition is open
 assert.equal(qcReact(mkGame({parley:{on:true}}),'dock',{x:100,y:0,z:100},100),false)
 assert.equal(qcReact(mkGame({parley:{busy:true}}),'dock',{x:100,y:0,z:100},100),false)
 assert.equal(qcReact(mkGame({talking:'test-place.h1'}),'dock',{x:100,y:0,z:100},100),false)

 // Low HP alone (hungry/wet/fell off a step, nobody hostile near) still gets a bump shout
 const lowHp=mkGame({p:{down:false,hp:60,justice:{level:0,pursuit:false}}})
 assert.equal(inRealFight(lowHp,site,{x:100,y:0,z:100}),false)
 assert.equal(qcShoutFrom(lowHp,site,kit,adult1,'bump',150),true)
 assert.equal(barks.at(-1).event,'bump')

 // Silent during a real fight (enemies near, recent hurt feedback, recent casualty, active fight)
 const withEnemy=mkGame({w:{time:1000,enemies:[],province:{enemies:[{id:1,hp:40,x:112,z:100}],sites:{state:{}},casualties:{}},fleet:{enemies:[]}}})
 assert.equal(inRealFight(withEnemy,site,{x:100,y:0,z:100}),true)
 assert.equal(qcCheckSound(withEnemy,'rifle-fire',{x:100,y:0,z:100},300),false)
 assert.equal(qcCheckSound(mkGame({feedback:{kind:'hurt',time:48}}),'rifle-fire',{x:100,y:0,z:100},300),false)
 assert.equal(qcCheckSound(mkGame({fight:true}),'rifle-fire',{x:100,y:0,z:100},300),false)

 // Rain: one shout per shower for the whole place until rain clears
 assert.equal(qcShoutFrom(g,site,kit,adult1,'rain',300),true)
 assert.equal(qcShoutFrom(g,site,kit,adult2,'rain',301),false)
 assert.equal(qcReact(g,'rain',{x:100,y:0,z:100},450),false)
 qcClearRain(site.id)
 assert.equal(qcShoutFrom(g,site,kit,adult2,'rain',451),true)

 // Bump cycles through all 5 takes without repeating twice running
 const bumpTakes=[]
 for(let i=0;i<25;i++){
  assert.equal(qcShoutFrom(g,site,kit,adult1,'bump',1000+i*130),true)
  bumpTakes.push(barks.at(-1).opts.take)
 }
 for(let i=1;i<bumpTakes.length;i++){
  assert.notEqual(bumpTakes[i],bumpTakes[i-1])
 }
 assert.equal(new Set(bumpTakes).size,5)

 drop()
 resetQcLife()
})
