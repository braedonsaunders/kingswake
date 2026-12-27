import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {echoById} from '../shared/echoes.js'
import {World} from '../server/world.js'
import {loadAtlas} from '../server/atlas.js'
import {sites,siteById,markAt,reachMark,siteBlocked} from '../shared/sites.js'
import {walkable,townAt} from '../shared/lakeside.js'
import {keeps,tunes} from '../shared/keeps.js'
import {hoards,hoardIds,letters,adrift} from '../shared/treasure.js'
import {allowed,choices,isNight,opening} from '../shared/talk.js'
import {places} from '../shared/places.js'
import {tickDrift,grantMap} from '../server/drift.js'
import {bank,story} from '../src/soundbank.js'
import {placeBeds,placeTracks} from '../src/audioPlaces.js'

const atlas=loadAtlas(),copy=v=>JSON.parse(JSON.stringify(v)),list=v=>v===undefined?[]:[v].flat()
const index=k=>JSON.parse(readFileSync(new URL('../public/sound/'+k+'/index.json',import.meta.url)))
function party(){
 const events=[],w=new World(null,e=>events.push(copy(e))),p=w.add('one','Iris'),q=w.add('two','Gareth')
 w.action(p,{type:'expedition',op:'land'})
 return {w,p,q,v:w.w.province,book:w.w.province.sites,events}
}
// Puts somebody within reach of a mark, on whatever is there to stand on.
function stand(p,id,mark){
 const s=siteById.get(id),m=s.marks.find(m=>m.id===mark),at=markAt(s,m)
 p.travel={x:at.x+.4,y:at.y,z:at.z,yaw:0,pitch:0,steps:0}
 return [s,m]
}
const pass=(w,n=.4)=>{for(let i=0;i<n*10+1;i++)w.tick()}
function say(w,p,id,mark,node,words){
 const [s,m]=stand(p,id,mark),i=m.talk.nodes[node].choices.findIndex(c=>c.say.includes(words))
 assert.ok(i>=0,node+': '+words)
 w.action(p,{type:'site',site:id,mark,node,choice:i});pass(w)
 return m.talk.nodes[node].choices[i]
}
function turn(w,p,id,mark,to){
 const [s,m]=stand(p,id,mark)
 for(let i=0;i<m.steps&&(w.w.province.sites.state[id+'.'+mark]??m.start??0)!==to;i++){w.action(p,{type:'site',site:id,mark});pass(w)}
 assert.equal(w.w.province.sites.state[id+'.'+mark],to)
}

test('every place is complete: its pages, gifts, rumours, maps and sounds all exist',()=>{
 assert.equal(siteById.size,sites.length)
 const fx=index('fx'),music=index('music'),flags=new Set(['bearoff'])
 for(const s of sites)for(const m of s.marks)for(const n of Object.values(m.talk?.nodes||{}))for(const c of n.choices||[])list(c.flag).forEach(k=>flags.add(k))
 for(const s of sites){
  assert.ok(s.far&&(s.secret||s.line&&(s.small||s.rumour&&s.talk)),s.id)
  assert.equal(new Set(s.marks.map(m=>m.id)).size,s.marks.length,s.id)
  const gives=(o,where)=>{
   for(const k of [...list(o.keep),...list(o.take)])assert.ok(keeps[k],where+' keep '+k)
   for(const k of list(o.maps))assert.ok(hoards[k],where+' map '+k)
   for(const k of list(o.heard))assert.ok(siteById.has(k),where+' heard '+k)
   if(o.sound&&o.sound!=='note')assert.ok(bank[o.sound]||story[o.sound],where+' sound '+o.sound)
  }
  for(const m of s.marks){
   gives(m,s.id+'.'+m.id)
   assert.ok(['talk','read','go','once','steps','count','fling','lures','sit','berries','sweat','roll','board','ring','chess','birl','hear','opens','lost'].some(k=>m[k]),s.id+'.'+m.id+' does nothing')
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

test('every place can be walked to and through, and gates keep people out until they open',()=>{
 const {w,v}=party(),D=.5
 function flood(s,open){
  v.sites.open=open
  const seen=new Set(),q=[],got=new Set()
  const add=p=>{const k=Math.round(p.x/D)+','+Math.round(p.z/D)+','+Math.round(p.y/.9);if(!seen.has(k)){seen.add(k);q.push(p)}}
  for(let a=0;a<24;a++){const x=s.x+Math.sin(a*Math.PI/12)*(s.r+6),z=s.z+Math.cos(a*Math.PI/12)*(s.r+6),y=atlas.height(x,z);add({x,z,y:Math.max(y,-.59),swim:y<-.59,depth:0})}
  const wanted=s.marks.filter(m=>!m.deep)
  for(let i=0;i<q.length&&got.size<wanted.length;i++){
   const p=q[i]
   for(const m of wanted)if(!got.has(m)&&reachMark(p,s,m)){
    got.add(m)
    for(const to of [m.go,...Object.values(m.talk?.nodes||{}).flatMap(n=>(n.choices||[]).map(c=>c.go))])if(to){const t=markAt(s,to);assert.ok(!siteBlocked(t.x,t.y,t.z,v.sites),s.id+'.'+m.id+' leads into a wall');add({...t,swim:false,depth:0})}
   }
   for(let a=0;a<8;a++){
    const n={...p},x=(Math.round(p.x/D)+Math.round(Math.sin(a*Math.PI/4)))*D,z=(Math.round(p.z/D)+Math.round(Math.cos(a*Math.PI/4)))*D
    if(Math.hypot(x-s.x,z-s.z)<=s.r+9&&walkable(w.atlas,n,x,z,v))add(n)
   }
  }
  return wanted.filter(m=>!got.has(m)).map(m=>m.id)
 }
 for(const s of sites){
  const gates=[...new Set([...s.solids.map(o=>o.gate),s.solved?.gate].filter(Boolean))]
  assert.deepEqual(flood(s,Object.fromEntries(gates.map(k=>[s.id+'.'+k,'x']))),[],s.id+' cannot be reached')
 }
 assert.deepEqual(flood(siteById.get('mine'),{}),['heart'])
 assert.deepEqual(flood(siteById.get('haven'),{}),['steward','archive','gardener','window'])
})

test('the four locks of the lake open only when they are read correctly',()=>{
 const {w,p,book}=party(),read={
  nightglass:{bear:1,fish:4,heron:7},ferrymen:{bell0:1,bell1:1}
 }
 for(const [id,set] of Object.entries(read)){
  const gate=id+'.'+siteById.get(id).solved.gate
  const marks=Object.entries(set)
  for(const [k,n] of marks.slice(0,-1))turn(w,p,id,k,n)
  assert.ok(!book.open[gate],gate)
  turn(w,p,id,...marks.at(-1))
  assert.equal(book.open[gate],'Iris')
 }
 assert.ok(p.keeps.includes('fare'))
 for(const id of ['mine','sisters']){
  // The answer is written at the place itself. Here every answer is tried.
  const s=siteById.get(id),wheels=s.marks.filter(m=>m.steps),good=[]
  const go=(i,r)=>{if(i===wheels.length){if(s.solved.test(k=>r[k]))good.push(r);return}for(let n=0;n<wheels[i].steps;n++)go(i+1,{...r,[wheels[i].id]:n})}
  go(0,{})
  assert.equal(good.length,1,id)
  for(const m of wheels)turn(w,p,id,m.id,good[0][m.id])
  assert.ok(book.open[id+'.'+s.solved.gate],id)
 }
 assert.ok(p.keeps.includes('chord'))
})

test('a letter lost at Frank’s Bay lets a garrison go home, once, and only by night',()=>{
 const {w,p,q,book}=party(),fort=siteById.get('lavase'),captain=fort.marks.find(m=>Object.values(m.talk?.nodes||{}).some(n=>n.need?.keep==='letter'))
 const lady=siteById.get('brigade').marks.find(m=>m.talk&&Object.values(m.talk.nodes).some(n=>(n.choices||[]).some(c=>c.keep==='letter')))
 const [node,page]=Object.entries(lady.talk.nodes).find(([,n])=>(n.choices||[]).some(c=>c.keep==='letter'))
 w.w.time=300;say(w,p,'brigade',lady.id,node,page.choices.find(c=>c.keep).say)
 assert.ok(p.keeps.includes('letter'));assert.ok(!q.keeps.includes('letter'))
 const [last,end]=Object.entries(captain.talk.nodes).find(([,n])=>(n.choices||[]).some(c=>c.open==='relieved')),c=end.choices.find(c=>c.open==='relieved')
 assert.ok(!isNight(w.w.time));say(w,p,'lavase',captain.id,last,c.say)
 assert.ok(!book.open['lavase.relieved'],'nobody is there by day')
 w.w.time=1700;say(w,q,'lavase',captain.id,last,c.say)
 assert.ok(!book.open['lavase.relieved'],'only whoever has the letter')
 say(w,p,'lavase',captain.id,last,c.say)
 assert.equal(book.open['lavase.relieved'],'Iris')
 assert.ok(p.keeps.includes('button')&&!p.keeps.includes('letter'))
})

test('a page only offers what the server will allow',()=>{
 const {w,p}=party(),[s,m]=stand(p,'camp','bear')
 const known=m.talk.nodes.known.choices
 assert.ok(known.some(c=>c.need?.keep==='pan'))
 assert.ok(!choices(s,m,'known',p,w.w,false).some(c=>c.need?.keep==='pan'))
 const i=known.findIndex(c=>c.need?.keep==='pan')
 w.action(p,{type:'site',site:'camp',mark:'bear',node:'known',choice:i});pass(w)
 assert.ok(!w.w.province.sites.open['camp.settled'])
 p.keeps.push('pan')
 w.action(p,{type:'site',site:'camp',mark:'bear',node:'known',choice:i});pass(w)
 assert.equal(w.w.province.sites.open['camp.settled'],'Iris')
 for(const bad of [{},{node:'nope',choice:0},{node:'known',choice:99},{node:'known',choice:-1},{node:'constructor',choice:0},{node:'known',choice:'0'}])assert.doesNotThrow(()=>{w.action(p,{type:'site',site:'camp',mark:'bear',...bad});pass(w)})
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
 const gold=w.w.stock.gold
 for(let i=0;i<8&&!book.found['hoard.oak'];i++){w.action(p,{type:'expedition',op:'attack',...{tool:'shovel'},stroke:0});p.tool='shovel';pass(w,.5)}
 assert.equal(book.found['hoard.oak'],'Iris')
 assert.equal(w.w.stock.gold,gold+h.gold+14)
 assert.ok(events.some(e=>e.type==='hoard'&&e.id==='oak'))
 for(let i=0;i<4;i++){w.action(p,{type:'expedition',op:'attack',stroke:0});pass(w,.5)}
 assert.equal(w.w.stock.gold,gold+h.gold+14)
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
 const gold=w.w.stock.gold;pass(w,tunes[1].t+2)
 assert.equal(p.tune,null);assert.ok(w.w.stock.gold>gold)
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
 assert.deepEqual(Object.keys(again.w.province.sites).sort(),['found','open','state'])
})

test('people talk on the first quay and in the inns, and never repeat themselves',()=>{
 const {w,p,events}=party(),said=()=>events.filter(e=>e.type==='rumour')
 pass(w,20);assert.equal(said().length,0)
 pass(w,10);assert.deepEqual(said().map(e=>e.id),['camp']);assert.deepEqual(p.heard,['camp'])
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
