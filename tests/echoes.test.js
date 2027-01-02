import {readFileSync} from 'node:fs'
import spots from '../shared/echoSpots.js'
// Human memories have a surveyed spot and a source, everybody
// standing near hears it, and people in the inns know the way to the next one.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {echoes,awake,echoById,eras,reach,listeners,hearsay,nextEcho} from '../shared/echoes.js'
import {stages} from '../src/echoStage.js'
import {reserveAt} from '../shared/reserves.js'
import {townAt} from '../shared/lakeside.js'
const {hypot,sin,cos}=Math

test('every echo is told in full, and every waking one has a scene to show',()=>{
 assert.equal(new Set(echoes.map(e=>e.id)).size,echoes.length);assert.ok(awake.length===30)
 for(const e of echoes){
  assert.ok(eras[e.era],e.id);assert.ok(e.name&&e.when&&e.text.length>40,e.id);assert.ok(e.from?.length,'no source for '+e.id)
  if(!e.kept)assert.ok(Number.isFinite(e.sx+e.sz+e.sy),e.id)
 }
 for(const e of awake)assert.equal(typeof stages[e.id],'function','no scene for '+e.id)
 for(const k of Object.keys(stages))assert.ok(echoById.has(k),'a scene for nobody: '+k)
})
test('no stone lies on reserve land, in a town or in the wrong element',()=>{
 const {atlas}=new World()
 for(const e of awake){
  assert.ok(!reserveAt(e.sx,e.sz),e.id+' is on a reserve');assert.ok(!townAt(atlas,e.sx,e.sz),e.id+' is in a town')
  const h=atlas.height(e.sx,e.sz);assert.ok(e.stand==='water'?h<-.6:h>.1,e.id+' '+h.toFixed(2))
 }
 for(const [i,a]of awake.entries())for(const b of awake.slice(i+1))assert.ok(hypot(a.sx-b.sx,a.sz-b.sz)>reach(a)+reach(b),a.id+' on top of '+b.id)
})
function pair(id){
 const heard=[],world=new World(undefined,m=>heard.push(m)),e=echoById.get(id),put=(p,d)=>{p.ship.active=false;p.travel={x:e.sx+sin(e.yaw)*d,z:e.sz+cos(e.yaw)*d,y:e.sy,yaw:0,pitch:0,steps:0}}
 const a=world.add('a','Rowan'),b=world.add('b','Wren'),c=world.add('c','Ash');put(a,2);put(b,20);put(c,400)
 return {world,heard,e,a,b,c,put,of:p=>heard.filter(m=>m.type==='echo'&&m.only===p.id)}
}
test('one hand on the stone and everybody near it hears',()=>{
 const {world,heard,e,a,b,c,put,of}=pair('west-bay-camps'),gold=a.gold
 put(a,60);world.action(a,{type:'echo',id:e.id});assert.equal(of(a).length,0,'too far to touch')
 put(a,2);world.action(a,{type:'echo',id:e.id})
 assert.deepEqual([a,b,c].map(p=>p.echoes.length),[1,1,0]);assert.equal(of(a)[0].by,0);assert.equal(of(b)[0].by,a.id);assert.equal(of(c).length,0)
 assert.equal(of(a)[0].rank,listeners[0].title);assert.ok(a.gold>gold)
 const paid=a.gold;world.w.time+=5;world.action(a,{type:'echo',id:e.id})
 assert.equal(of(a).length,2,'it can be heard again');assert.equal(of(a)[1].first,false);assert.equal(a.gold,paid,'but it pays once')
 assert.ok(!('echoes' in world.snap().players[0]));const lore=heard.findLast(m=>m.type==='lore'&&m.only===a.id).lore;assert.deepEqual(lore.echoes,[e.id])
 for(const id of [undefined,7,'nothing',echoes.find(e=>e.kept).id]){world.w.time+=5;world.action(a,{type:'echo',id})}
 assert.equal(of(a).length,2)
 const again=new World(JSON.parse(JSON.stringify(world.save()))).add('a','Rowan');assert.deepEqual(again.echoes,[e.id])
})
test('a ship heaves to for a lamp on the water',()=>{
 const world=new World(),p=world.add('a','Rowan'),e=awake.find(e=>e.stand==='water');p.travel=null
 Object.assign(p.ship,{active:true,x:e.sx+30,z:e.sz,sail:3,anchor:false});world.action(p,{type:'echo',id:e.id})
 assert.deepEqual(p.echoes,[e.id]);assert.equal(p.ship.sail,0)
})
test('the first quay sends a newcomer to the stone down the shore',()=>{
 const heard=[],world=new World(undefined,m=>heard.push(m)),p=world.add('a','Rowan'),q=world.atlas.ports.find(q=>q.id==='west'),town=townAt(world.atlas,q.x,q.z)
 const lot=town.lots.find(l=>l.room),at=town.world(lot.x,lot.z);p.ship.active=false;p.travel={x:at.x,z:at.z,y:lot.y,yaw:0,pitch:0,steps:0}
 for(let i=0;i<10*600&&!p.heard.some(k=>k[0]==='~');i++){world.tick(.1);Object.assign(p.travel,{x:at.x,z:at.z});p.hp=100;p.hunger=100}
 assert.equal(p.heard[0],'roundair');assert.ok(p.heard.includes('~west-bay-camps'),p.heard.join())
 const told=heard.find(m=>m.type==='rumour'&&m.id==='~west-bay-camps');assert.ok(told&&told.only===p.id)
 assert.equal(nextEcho(p,p.travel)[1].id===echoById.get('west-bay-camps').id,false)
 for(const e of awake)assert.ok(hearsay(e).length>20)
})

test('Veil-Sight opens the same scene out to sixty metres until the gift fades',()=>{
 const {world,e,a,put,of}=pair('west-bay-camps')
 const touch=d=>{put(a,d);world.action(a,{type:'echo',id:e.id})}
 Object.assign(a,{gifts:{veilsight:{}},blood:'veilsight',untilBlood:world.w.time+6})
 touch(61);assert.equal(of(a).length,0)
 touch(59);assert.equal(of(a).length,1)
 world.w.time+=7
 touch(59);assert.equal(of(a).length,1)
 touch(2);assert.equal(of(a).length,2)
 assert.equal(of(a)[1].first,false)
})

test('the survey and the source table cover every surviving memory',()=>{
 const rows=readFileSync(new URL('../docs/history.md',import.meta.url),'utf8').split('\n').filter(s=>/^\| \d+\. /.test(s))
 assert.equal(rows.length,103)
 const live=rows.filter(s=>/\| (keep|retell) \|/.test(s))
 assert.equal(live.length,echoes.length)
 assert.equal(rows.filter(s=>s.includes('| goes |')).length+live.length,103)
 for(const [i,e] of echoes.entries()){
  assert.match(live[i],/\(<https?:\/\//,e.id)
  assert.ok(e.from.some(host=>live[i].includes(host)),e.id)
  assert.doesNotMatch([e.name,e.when,e.text,e.more,hearsay(e)].join(' '),/\b(?:1[5-9]|20)\d{2}\b|\b(?:radioactive|radar|uranium|airliner|diesel|jet|movie|hockey|steamship)\b/i,e.id)
 }
 assert.deepEqual(Object.keys(spots).sort(),awake.map(e=>e.id).sort())
 for(const e of awake){
  assert.ok(!reserveAt(e.x,e.z),e.id)
  assert.ok(hypot(e.sx-e.at[0],e.sz-e.at[1])<=e.within+.02,e.id)
 }
})

test('both listeners can reach every rank and replaying the last story never pays twice',()=>{
 const {world,a,b,of}=pair(awake[0].id)
 const hear=e=>{
  for(const p of [a,b])Object.assign(p.travel,{x:e.sx,z:e.sz,y:e.sy})
  world.w.time+=4
  world.action(a,{type:'echo',id:e.id})
 }
 for(const e of awake)hear(e)
 for(const p of [a,b]){
  assert.deepEqual(of(p).filter(m=>m.rank).map(m=>m.rank),listeners.map(r=>r.title))
  assert.equal(of(p).at(-1).n,awake.length)
  assert.equal(of(p).at(-1).of,awake.length)
  assert.equal(nextEcho(p,p.travel),undefined)
 }
 const paid=[a.gold,b.gold]
 hear(awake.at(-1))
 assert.deepEqual([a.gold,b.gold],paid)
})

test('earned discoveries stay credited, but counts and final rewards stop at the last rank',()=>{
 const {world,a,of}=pair('west-bay-camps')
 a.echoes=Array.from({length:awake.length+2},(_,i)=>'heard-'+i)
 const gold=a.gold
 world.action(a,{type:'echo',id:'west-bay-camps'})
 assert.equal(of(a)[0].n,awake.length)
 assert.equal(of(a)[0].rank,undefined)
 assert.equal(a.gold,gold+7)
})
