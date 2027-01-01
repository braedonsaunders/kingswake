import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {parts,share,afloat} from './walks.js'
import {echoById} from '../shared/echoes.js'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {sites,siteById} from '../shared/sites.js'
import {townAt} from '../shared/lakeside.js'
import {keeps,tunes} from '../shared/keeps.js'
import {hoards,hoardIds,letters,adrift} from '../shared/treasure.js'
import {allowed,opening} from '../shared/talk.js'
import {places} from '../shared/places.js'
import {tickDrift,grantMap} from '../server/drift.js'
import {bank,story} from '../src/soundbank.js'
import {placeBeds,placeTracks} from '../src/audioPlaces.js'

const atlas=loadAtlas(),copy=v=>JSON.parse(JSON.stringify(v)),list=v=>v===undefined?[]:[v].flat()
const index=k=>JSON.parse(readFileSync(new URL('../public/sound/'+k+'/index.json',import.meta.url)))
function party(){
 const events=[],w=new World(null,e=>events.push(copy(e))),p=w.add('one','Iris'),q=w.add('two','Gareth')
 q.first={s:3};w.action(q,{type:'expedition',op:'yard'})
 return {w,p,q,v:w.w.province,book:w.w.province.sites,events}
}
// Puts somebody within reach of a mark, on whatever is there to stand on.
const pass=(w,n=.4)=>{for(let i=0;i<n*10+1;i++)w.tick()}

test('every place is complete: its pages, gifts, rumours, maps and sounds all exist',()=>{
 assert.equal(siteById.size,sites.length)
 const fx=index('fx'),music=index('music'),flags=new Set(['bearoff'])
 for(const s of sites)for(const m of s.marks)for(const n of Object.values(m.talk?.nodes||{}))for(const c of n.choices||[])list(c.flag).forEach(k=>flags.add(k))
 for(const s of sites){
  assert.ok(s.far&&(s.secret||s.line&&(s.way||s.rumour&&s.talk)),s.id)
  assert.equal(new Set(s.marks.map(m=>m.id)).size,s.marks.length,s.id)
  const gives=(o,where)=>{
   for(const k of [...list(o.keep),...list(o.take)])assert.ok(keeps[k],where+' keep '+k)
   for(const k of list(o.maps))assert.ok(hoards[k],where+' map '+k)
   for(const k of list(o.heard))assert.ok(siteById.has(k),where+' heard '+k)
   if(o.sound&&o.sound!=='note')assert.ok(bank[o.sound]||story[o.sound],where+' sound '+o.sound)
  }
  for(const m of s.marks){
   gives(m,s.id+'.'+m.id)
   assert.ok(['talk','read','go','once','steps','count','fling','lures','sit','berries','sweat','roll','board','ring','chess','birl','hear','opens','lost','force','doing','line'].some(k=>m[k]),s.id+'.'+m.id+' does nothing')
   for(const [id,n] of Object.entries(m.talk?.nodes||{})){
    const at=s.id+'.'+m.id+'/'+id
    assert.ok(n.text,at)
    for(const c of n.choices||[]){
     gives(c,at);assert.ok(c.say,at)
     if(c.to)assert.ok(m.talk.nodes[c.to],at+' leads to '+c.to)
    }
    for(const o of [n,...n.choices||[]])for(const k of list(o.need?.keep))assert.ok(keeps[k],at+' needs '+k)
   }
  }
  gives(s.solved||{},s.id)
 }
 for(const k of placeBeds)assert.ok(fx[k]?.loop,k)
 for(const k of [...placeTracks,...tunes.map(t=>t.id)])assert.ok(music[k]>20,k)
 for(const n of [0,1,2,3])assert.ok(fx['note'+n]?.at.length)
})

test('every place is on somebody’s round, so that all of them are walked',()=>{
 const files=readdirSync(new URL('.',import.meta.url)).filter(f=>/^walks\.\d+\.test\.js$/.test(f)).map(f=>+f.split('.')[1]).sort((a,b)=>a-b)
 assert.deepEqual(files,Array.from({length:parts},(_,i)=>i+1));assert.deepEqual([...files.flatMap(share),...afloat,].map(s=>s.id).sort(),sites.map(s=>s.id).sort());
})

test('drawings lead to real ground, and each hoard is dug up once for everybody',()=>{
 for(const [id,h] of Object.entries(hoards)){
  assert.ok(!atlas.water(h.x,h.z)&&atlas.height(h.x,h.z)>.3,id+' is under water')
  assert.ok(sites.every(s=>Math.hypot(s.x-h.x,s.z-h.z)>s.r),id+' is inside a place')
 }
 const {w,p,q,book,events}=party(),h=hoards.oak
 assert.ok(grantMap(w,p,'oak'));assert.deepEqual(p.maps,['oak']);assert.deepEqual(q.maps,[])
 assert.equal(events.at(-1).only,p.id)
 // Dig with the spade, as a player does.
 p.travel={x:h.x,y:atlas.height(h.x,h.z)+.02,z:h.z+1.6,yaw:0,pitch:-.7,steps:0}
 p.travel.y=atlas.height(p.travel.x,p.travel.z)
 p.gear.shovel=true
 const gold=p.gold
 for(let i=0;i<8&&!book.found['hoard.oak'];i++){w.action(p,{type:'expedition',op:'attack',...{tool:'shovel'},stroke:0});p.tool='shovel';pass(w,.5)}
 assert.equal(book.found['hoard.oak'],'Iris')
 assert.equal(p.gold,gold+h.gold+14)
 assert.ok(events.some(e=>e.type==='hoard'&&e.id==='oak'))
 for(let i=0;i<4;i++){w.action(p,{type:'expedition',op:'attack',stroke:0});pass(w,.5)}
 assert.equal(p.gold,gold+h.gold+14)
 q.maps=[...hoardIds].filter(k=>k!=='oak');assert.equal(grantMap(w,q),false)
})

test('the lake brings things to those who sail, and nothing at all to those who do not',()=>{
 const {w,p,v,events}=party(),s=p.ship
 pass(w,3);assert.equal((v.drift||[]).length,0)
 p.travel=null
 Object.assign(s,{active:true,yard:false,anchor:false,x:-12000,z:-2000,yaw:1.57,speed:5,driftAt:0})
 const met={}
 for(let n=0;n<900&&!(Object.keys(met).length===4&&p.maps.length&&p.tales.some(t=>t.startsWith('letter.')));n++){
  w.w.time=(n%2?1700:300)+2400*n;s.driftAt=0
  tickDrift(w)
  for(const o of v.drift.slice()){
   assert.ok(atlas.height(o.x,o.z)<-1,'adrift on land')
   assert.ok(Math.hypot(o.x-s.x,o.z-s.z)<340)
   const back={x:s.x,z:s.z};Object.assign(s,{x:o.x+4,z:o.z});w.w.time+=1;tickDrift(w);Object.assign(s,back);met[o.k]=true
  }
 }
 assert.deepEqual(Object.keys(met).sort(),Object.keys(adrift).sort())
 assert.ok(events.some(e=>e.type==='fished'&&e.only===p.id&&e.text))
 assert.ok(p.maps.length&&p.maps.every(k=>hoards[k]))
 assert.ok(p.tales.some(t=>t.startsWith('letter.')))
 assert.ok(v.drift.length<=6)
 assert.ok(letters.length>=12)
})

test('a lute is heard by everybody near, and thrown a coin in the street',()=>{
 const {w,p,q}=party()
 w.action(p,{type:'tune'});assert.ok(!p.tune)
 p.keeps.push('lute');w.action(p,{type:'tune'})
 assert.equal(p.tune,tunes[0].id);assert.ok(w.snap().players.find(o=>o.id===p.id).tuneEnd>w.w.time)
 pass(w,1);w.action(p,{type:'tune'});assert.equal(p.tuneEnd,0)
 pass(w,1);w.action(p,{type:'tune'});assert.equal(p.tune,tunes[1].id)
 const gold=p.gold;pass(w,tunes[1].t+2)
 assert.equal(p.tune,null);assert.ok(p.gold>gold)
 assert.ok(!('keeps' in w.snap().players[0]),'keepsakes are nobody else’s business')
})

test('names and landmarks are entered as they are reached, and an older save is brought up to date',()=>{
 const {w,p}=party(),at=places.find(o=>o.name==='Goose Islands')||places[0]
 p.travel={x:at.x,y:atlas.height(at.x,at.z),z:at.z,yaw:0,pitch:0,steps:0};pass(w,2)
 assert.ok(p.places.includes(at.id))
 const save=copy(w.save())
 for(const u of Object.values(save.people||save.players||{}))for(const k of ['places','sights','keeps','heard','tales','maps','beasts','tune'])delete u[k]
 if(save.w?.province){delete save.w.province.sites;delete save.w.province.drift}
 const again=new World(save),u=again.add('one','Iris')
 for(const k of ['places','sights','keeps','heard','tales','maps','beasts'])assert.deepEqual(u[k],[],k)
 assert.doesNotThrow(()=>pass(again,3))
 for(const k of ['found','open','state'])assert.ok(again.w.province.sites[k],k)
})

test('people talk on the first quay and in the inns, and never repeat themselves',()=>{
 const {w,p,events}=party(),said=()=>events.filter(e=>e.type==='rumour')
 pass(w,20);assert.equal(said().length,0)
 pass(w,10);assert.deepEqual(said().map(e=>e.id),['westair']);assert.deepEqual(p.heard,['westair'])
 const town=townAt(atlas,p.travel.x,p.travel.z),inn=town.lots.find(l=>l.room),at=town.world(inn.x,inn.z)
 for(let i=0;i<50;i++){Object.assign(p.travel,{...at,y:inn.y+.1});w.w.time+=500;pass(w,2)}
 const ids=said().map(e=>e.id),old=ids.filter(k=>k[0]==='~')
 assert.equal(new Set(ids).size,ids.length);assert.equal(ids.length-old.length,sites.filter(s=>s.rumour).length)
 assert.ok(old.length>3&&ids.slice(1,3).some(k=>k[0]==='~'),'the other lake comes up early');assert.ok(old.every(k=>{const e=echoById.get(k.slice(1));return Math.hypot(e.sx-at.x,e.sz-at.z)<9000}))
 assert.ok(said().every(e=>e.only===p.id))
})

test('nobody greets a stranger like an old friend',()=>{
 const p={keeps:[],tales:[],places:[],sights:[]},w={province:{sites:{open:{},found:{},state:{}}}}
 for(const s of sites)for(const m of s.marks)if(m.talk)for(const night of [false,true]){
  const id=opening(m.talk,p,w,s,night),n=m.talk.nodes[id]
  assert.ok(allowed(n,p,w,s,night),s.id+'.'+m.id+' opens with '+id)
 }
})

test('the bottle stays visible for a wader, swimmer or rower and is taken once, by hand',()=>{
 for(const mode of [{y:.2},{swim:true,y:-.55},{row:'skiff',y:.1}]){
  const {w,p,q,v,events}=party()
  const at={x:-12000,z:-2000}
  Object.assign(p.ship,at,{active:true,anchor:true})
  p.travel={...at,...mode};q.travel={...at,...mode}
  const o={id:'drifter',k:'bottle',...at,z:at.z-(mode.row?4:2),t:w.w.time-1}
  v.drift=[o];w.w.time=Math.ceil(w.w.time)
  tickDrift(w)
  const take=who=>w.action(who,{type:'bottle',id:o.id})
  q.travel.z+=12;take(q)
  q.travel.z=at.z
  assert.equal(v.drift.length,1)
  take(p);take(q)
  assert.equal(v.drift.length,0)
  assert.deepEqual(events.filter(e=>e.type==='fished'||e.type==='map').map(e=>e.only),[p.id])
 }
})
