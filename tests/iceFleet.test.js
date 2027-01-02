import {workRunners} from '../server/iceRig.js'
import {tickTransport} from '../server/transport.js'
import {crawl,bunker,worn,rigLimit} from '../shared/iceFleet.js'
import {recipes} from '../shared/workshop.js'
import {warmAt} from '../shared/conditions.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {yearStartFor} from '../shared/season.js'
import {iceHeight} from '../shared/ice.js'
import {checkIce} from '../server/ice.js'
import {rigs,kitKey,patterns,rigSpeed} from '../shared/iceFleet.js'
import {towPlace,sailStep,towing} from '../shared/iceRig.js'
import {park,country,report} from '../shared/driving.js'
import {ahead,seats} from '../shared/transport.js'

function lake(kind){
 const game=new World(),{w,atlas}=game,p=game.add('rowan','Rowan'),r=rigs[kind],tier=r.first+2
 w.time=680;w.yearStart=yearStartFor(w.time,1,7);checkIce(game)
 const stand=q=>{p.shipless=false;p.district='';p.travel={y:iceHeight,yaw:0,pitch:0,steps:0,...q}}
 stand({x:-23000,z:850})
 const action=(op,a={})=>game.action(p,{type:'transport',op,...a})
 p.workshop={[kitKey(tier)]:1,[r.hut]:1}
 action('launch',{tier})
 const v=Object.values(w.province.vehicles).find(v=>v.kind===kind)
 assert.ok(v)
 const ground=country(atlas,w.province,{time:w.time})
 return {game,w,p,v,ground,action,stand}
}
for(const [kind,r] of Object.entries(rigs))test(r.name+' uses all three material grades and packs its own house',()=>{
 const {v,p,stand,action}=lake(kind),id=v.id
 for(let n=r.first;n<=r.first+2;n++){
  const cost=patterns()[kitKey(n)][3]
  for(const m of ['wood','metal','cloth'])assert.ok(cost[m+n]>0)
 }
 assert.equal(rigSpeed(v.tier,true),rigSpeed(v.tier,false)*.82)
 assert.equal(seats[kind].length,r.berths.length)
 stand(ahead(v,0,r.width+.85))
 action('hitch',{id});assert.ok(towing(v))
 assert.equal(v.hut.heated,r.first>=7)
 assert.match(recipes[r.hut][6],v.hut.heated?/^Heated.*dry faster/:/^Unheated/)
 const at=towPlace(v)
 action('bolt',{id});assert.ok(v.hut.bolted)
 assert.ok(Math.hypot(v.hut.x-at.x,v.hut.z-at.z)<.04)
 action('hitch',{id});assert.ok(towing(v))
 assert.equal(p.workshop[r.hut],0)
})
test('A reaching yacht warns, hikes, settles on release and costs four seconds if pushed over',()=>{
 const {v,w,ground,action,stand}=lake('yacht'),s=park(ground,v)
 stand(ahead(v,0,2))
 action('take',{id:v.id})
 const step=(draw,puff=11)=>{
  s.x=v.x;s.z=v.z
  sailStep(ground,s,{go:draw},.05,{yaw:Math.PI/2,speed:puff})
 }
 for(let i=0;i<200;i++)step(1)
 assert.ok(s.u===rigSpeed(6,false)&&s.hike>.85&&s.lift>.15&&!s.capsized)
 for(let i=0;i<15;i++)step(0)
 assert.ok(s.lift<.06&&s.u>rigSpeed(6,false)*.9)
 for(let i=0;i<40&&!s.capsized;i++)step(1,14)
 assert.ok(s.capsized)
 action('move',report(v.id,s))
 assert.equal(v.rightAt,w.time+4)
 assert.equal(v.v,0)
})

test('Cutter slides under helm, bites on release and has only one bow swivel',()=>{
 const {ground,w,v,action,stand}=lake('cutter'),s=park(ground,v)
 s.u=rigSpeed(9,false)
 const wind={yaw:Math.PI/2,speed:10}
 for(let i=0;i<6;i++)sailStep(ground,s,{go:1,turn:1},.05,wind)
 assert.ok(Math.abs(s.w)>2)
 for(let i=0;i<15;i++)sailStep(ground,s,{go:1,turn:0},.05,wind)
 assert.ok(Math.abs(s.w)<.1)
 stand(ahead(v,0,2));action('take',{id:v.id})
 for(const yaw of [Math.PI,0,0,0])action('swivel',{yaw})
 assert.equal(w.fleet.shots.length,1)
 assert.equal(w.fleet.shots[0].kind,'bolt')
 const {x,z}=s,stop=s.u**2/(2*rigs.cutter.brake)
 for(let i=0;i<110;i++)sailStep(ground,s,{brake:true},.05,wind)
 assert.equal(s.u,0)
 const run=Math.hypot(s.x-x,s.z-z)
 assert.ok(Math.abs(run-stop)<.5,[run,stop])
})

test('A cold boiler crawls. Timber and saved charcoal raise steam in a minute',()=>{
 const {game,ground,w,p,v,stand,action}=lake('steam')
 stand(ahead(v,0,2.4));action('take',{id:v.id})
 const s=park(ground,v),wind={yaw:Math.PI,speed:16}
 const step=()=>sailStep(ground,s,{go:1},.05,wind)
 step();assert.ok(s.u>0&&s.u<crawl)
 action('move',{...report(v.id,s),v:7});assert.equal(v.v,0)
 p.goods.wood=1;action('stoke')
 assert.equal(p.goods.wood,0);assert.equal(v.fuel,60)
 p.workshop.forgeCoal=1;action('stoke')
 assert.equal(v.fuel,240);assert.equal(p.workshop.forgeCoal,0)
 p.goods.ammo=1;action('arm');action('swivel',{yaw:0})
 assert.equal(w.fleet.shots[0].kind,'round');assert.equal(p.goods.ammo,0)
 assert.equal(v.boilAt,w.time+60)
 w.time+=60;ground.sky.time=w.time
 for(let i=0;i<8;i++)step()
 action('move',report(v.id,s));tickTransport(game);assert.ok(v.v>1&&v.fuel<240)
 assert.equal(game.w.province.vehicles[v.id],v)
})

test('The relic drives two independent swivels and three furnished bays on a single tow',()=>{
 const {v,w,action,stand,ground}=lake('dread')
 stand(ahead(v,0,3.1))
 action('hitch',{id:v.id});assert.equal(v.hut.furniture.filter(f=>f.kind==='cot').length,3)
 action('take',{id:v.id})
 for(let i=0;i<3;i++)action('swivel',{yaw:0})
 assert.deepEqual(w.fleet.shots.map(o=>o.i),[0,1])
 v.fuel=180
 const s=park(ground,v)
 for(let i=0;i<360;i++)sailStep(ground,s,{go:1},.05,{yaw:Math.PI,speed:17})
 assert.equal(s.u,rigSpeed(15,true))
})

test('Every rig, house and kiln load keeps its own workshop output, separate from medicines',()=>{
 for(const [key,pattern] of Object.entries(patterns())){
  assert.deepEqual(recipes[key],pattern)
  assert.equal(Object.values(recipes).filter(r=>r[4]===key).length,1,key)
 }
 assert.equal(recipes.mixcharcoal[4],'charcoal')
 assert.equal(recipes.forgeCoal[0],'kiln')
})
test('The banked fire warms the whole crew before the boiler can turn the wheels',()=>{
 const {game,p,v,w,action,stand}=lake('steam')
 stand(ahead(v,0,2.4));action('take',{id:v.id})
 const q=game.add('fern','Fern')
 q.travel={...ahead(v,0,-2.4),yaw:v.yaw,y:v.y};q.district=''
 game.action(q,{type:'transport',op:'passenger',id:v.id})
 assert.equal(q.travel.passenger,1)
 assert.equal(warmAt(w,q,game.atlas),false)
 p.goods.wood=1;action('stoke')
 assert.ok(warmAt(w,q,game.atlas))
 action('move',{...v,x:v.x+1,v:2})
 assert.equal(v.v,0)
 assert.equal(v.fuel,60)
 w.time+=60;action('move',{...v,x:v.x+.15,v:1.5});tickTransport(game)
 assert.equal(v.fuel,59.9)
})

for(const kind of ['steam','dread'])test(kind+' takes a mixed rack, boils for a minute and drives for thirty',()=>{
 const {game,w,p,v,stand,action,ground}=lake(kind)
 const hold={goods:{wood:4,forgeCoal:9,ore:1},lay:[],locked:true}
 ;(w.province.trunks??={})[v.id]=hold
 stand(ahead(v,0,3));action('take',{id:v.id})
 const guest=game.add('iris','Iris')
 guest.travel={...ahead(v,0,-3),y:v.y,yaw:0}
 game.action(guest,{type:'transport',op:'passenger',id:v.id})
 assert.ok(guest.travel.passenger)
 game.action(guest,{type:'transport',op:'stoke'})
 assert.equal(v.fuel,0)
 action('stoke');action('stoke')
 assert.equal(v.fuel,bunker)
 assert.deepEqual(hold.goods,{wood:1,forgeCoal:0,ore:1})
 assert.equal(v.boilAt,w.time+60)
 const cold=park(ground,v)
 for(let i=0;i<120;i++)sailStep(ground,cold,{go:1},.05,{yaw:Math.PI,speed:20})
 assert.equal(cold.u,crawl)
 w.time+=59.9;v.v=1
 workRunners(game,p,v);assert.equal(v.fuel,bunker)
 assert.equal(rigLimit(v,w.time,true),crawl)
 w.time=v.boilAt;v.v=0
 for(let i=0;i<200;i++)workRunners(game,p,v)
 assert.equal(v.fuel,bunker)
 v.v=1
 for(let i=0;i<17999;i++)workRunners(game,p,v)
 assert.equal(v.fuel,.1)
 workRunners(game,p,v)
 assert.equal(v.fuel,0)
 assert.equal(rigLimit(v,w.time,false),crawl)
 assert.equal(v.boilerUse,1800)
 v.v=0
 action('stoke');assert.equal(v.fuel,60);assert.equal(v.boilAt,w.time+60)
 assert.equal(hold.goods.wood,0)
})

test('only the stationary crew can overhaul and both rack and pack pay once',()=>{
 const {game,w,v,p,action,stand}=lake('steam')
 v.fuel=80;v.v=7;v.runnerUse=3599.9;v.boilerUse=3401
 workRunners(game,p,v)
 assert.ok(worn(v))
 const normal=rigSpeed(v.tier,false)
 assert.equal(rigLimit(v,w.time,false),normal*.85)
 const hold={goods:{ore:1},lay:[]}
 ;(w.province.trunks??={})[v.id]=hold
 stand(ahead(v,0,2.3))
 const fix=()=>action('overhaul',{id:v.id})
 p.goods.wood=2;fix();assert.ok(worn(v))
 v.v=0
 const stranger=game.add('iris','Iris')
 stranger.travel={...p.travel};stranger.goods.wood=stranger.goods.ore=1
 game.action(stranger,{type:'transport',op:'overhaul',id:v.id})
 assert.ok(worn(v))
 p.goods.wood=0;fix()
 assert.ok(worn(v));assert.equal(hold.goods.ore,1)
 p.goods.wood=2;fix();fix()
 assert.equal(hold.goods.ore,0);assert.equal(p.goods.wood,1)
 assert.equal(v.runnerUse+v.boilerUse,0)
 assert.equal(rigLimit(v,w.time,false),normal)
})

test('each grade can reach its advertised speed on clear ice with and without its own hut',()=>{
 const speeds=[10,11,12,18,20,22,28,32,35,35,39,42,45,48,50]
 for(const [kind,r] of Object.entries(rigs)){
  const {ground,v,action,stand}=lake(kind)
  stand(ahead(v,0,r.width+.85))
  action('hitch',{id:v.id})
  if(r.engine)v.fuel=600
  for(let n=r.first;n<r.first+3;n++){
   v.tier=n
   const mph=speeds[n-1]
   assert.ok(patterns()[kitKey(n)][6].includes(' '+mph+' mph'))
   for(const tow of [false,true]){
    v.hut.bolted=!tow
    const s=park(ground,v)
    for(let i=0;i<200;i++){
     s.x=v.x;s.z=v.z
     sailStep(ground,s,{go:1},.1,{yaw:kind==='runner'?0:Math.PI/2,speed:10})
    }
    assert.ok(Math.abs(s.u/.44704-mph*(tow?.82:1))<.01,[kind,n,tow,s.u])
   }
  }
 }
})
test('no free push under sail, powered rigs keep their pace, and every tow costs 15–20 percent',()=>{
 for(let n=1;n<=15;n++){
  const loss=1-rigSpeed(n,true)/rigSpeed(n,false)
  assert.ok(loss>=.15&&loss<=.2)
 }
 for(const k of Object.keys(rigs)){
  const {ground,v}=lake(k),s=park(ground,v)
  if(rigs[k].engine)v.fuel=600
  for(let i=0;i<180;i++){
   ground.sky.time=300+i*17
   sailStep(ground,s,{go:1},.1,{yaw:Math.PI,speed:i%2?0:25})
   s.x=v.x;s.z=v.z
  }
  assert.equal(s.u,rigs[k].engine?rigSpeed(v.tier,false):0)
 }
})

test('kiln charcoal is cargo, and a partly raised boiler and worn runners survive reload',()=>{
 const {game,p,w,v,stand,action}=lake('steam')
 const site={id:++w.serial,kind:'cabin',done:true,x:-18390,z:2275,y:0,owner:p.id}
 const kiln={id:++w.serial,kind:'kiln',x:site.x,z:site.z-1}
 site.furniture=[kiln];w.province.builds.push(site)
 stand({x:site.x,y:0,z:site.z})
 p.goods.wood=2;w.workshop.known.fire=true
 game.action(p,{type:'workshop',op:'craft',base:site.id,id:kiln.id,kind:'forgeCoal'})
 assert.equal(p.goods.wood,0);assert.equal(p.goods.forgeCoal,1)
 stand(ahead(v,0,2.4));action('take',{id:v.id});action('stoke')
 assert.equal(v.fuel,180);assert.equal(p.goods.forgeCoal,0)
 v.runnerUse=3600;v.boilerUse=3100
 w.time+=15
 const g=new World(JSON.parse(JSON.stringify(game.save())))
 const copy=g.w.province.vehicles[v.id]
 assert.equal(copy.boilAt-g.w.time,45)
 assert.equal(copy.fuel,180);assert.equal(copy.boilerUse,3100)
 assert.ok(worn(copy))
 assert.equal(rigLimit(copy,g.w.time,false),crawl)
 assert.equal(rigLimit(copy,copy.boilAt,false),rigSpeed(copy.tier,false)*.85)
})

test('at the last coal, accept coasting but reject more acceleration and stored distance',()=>{
 const {game,w,p,v,action,stand}=lake('steam')
 stand(ahead(v,0,2.4));action('take',{id:v.id})
 v.fuel=.1;v.v=8
 workRunners(game,p,v)
 assert.equal(v.fuel,0)
 const move=speed=>action('move',{...v,z:v.z-.6,v:speed})
 const start=v.z
 move(8);assert.equal(v.z,start)
 move(7.8);assert.equal(v.v,7.8)
 action('move',{...v,v:7.87});assert.equal(v.v,7.8)
 move(crawl);assert.equal(v.v,crawl)
 const z=v.z
 w.time+=100
 for(let n=0;n<40;n++)move(crawl)
 assert.ok(z-v.z>0&&z-v.z<4)
})

test('a drift slows the sails while both powered rigs keep moving at full speed',()=>{
 for(const kind of Object.keys(rigs)){
  const {v,ground}=lake(kind),s=park(ground,v),max=rigSpeed(v.tier,false)
  if(rigs[kind].engine)v.fuel=100
  const wind={speed:14,yaw:kind==='runner'?0:Math.PI/2}
  // Same patch of deep snow, fair weather and full sail for each rig.
  s.x=-22980;s.z=850;s.u=max
  sailStep(ground,s,{go:1},.05,wind)
  assert.equal(s.surface,'drift',kind)
  assert.equal(s.u===max,!!rigs[kind].engine,kind)
 }
})
