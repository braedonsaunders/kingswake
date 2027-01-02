import test from 'node:test'
import assert from 'node:assert/strict'
import {will,spend} from '../shared/will.js'

test('Will cannot be spent asleep, twice or with a bad amount',()=>{
 const p={}
 assert.deepEqual(will(p),{now:100,max:100,awake:false})
 assert.equal(spend(p,1),false)
 p.awakened=true
 for(const n of [0,-5,NaN,Infinity,'2',101])assert.equal(spend(p,n),false)
 assert.ok(spend(p,100))
 assert.equal(spend(p,1),false)
 assert.equal(will(p).now,0)
})

import {World} from '../server/world.js'
import {launch} from '../shared/skiffs.js'
import {cutPoint} from '../shared/spells.js'
const ticks=(lake,n)=>{while(n--)lake.tick()}
function canoe(lake,p,i=0){
 const {x,z}=cutPoint(6,2),id='own.1'
 const v=lake.w.province
 ;(v.skiffs??={})[id]=launch(x,z,1.995)
 p.travel={x,z,y:-.5,row:id,seat:i,yaw:1.995,pitch:0,steps:0}
}
test('both seats wake on the real water, once, without losing the oars',()=>{
 const notes=[]
 const lake=new World(undefined,e=>{if(e.type==='notice'&&/Will powers/.test(e.text))notes.push(e)})
 const a=lake.add('a','A'),b=lake.add('b','B')
 canoe(lake,a);canoe(lake,b,1)
 const {x,z}=a.travel,h=lake.atlas.height(x,z)
 assert.ok(h<0)
 ticks(lake,190)
 assert.ok(a.wisp&&b.wisp&&!a.awakened)
 ticks(lake,60)
 assert.ok(a.awakened&&b.awakened)
 assert.deepEqual(notes.map(m=>m.only).sort(),[a.id,b.id].sort())
 assert.match(notes[0].text,/Hold R or LB.*Press \/ or hold RB/)
 assert.equal(a.travel.row,b.travel.row)
 assert.equal(lake.atlas.height(x,z),h)
 a.will=2;ticks(lake,15)
 assert.ok(a.will<10&&!a.waking)
})
for(const place of ['boat','fire'])test('old save past the Cut at a quiet '+place+' keeps its possessions through 1200 ticks',()=>{
 const orig=new World(),o=orig.add('a','A')
 delete o.awakened;o.breath=57;o.gifts={packscent:{at:123}};o.blood='packscent'
 o.jobs.done['shanty.cut']=1;o.gear.coat=1;o.gear.bow=1;o.goods.gold=37
 if(place==='boat'){
  canoe(orig,o)
  Object.assign(orig.w.province.skiffs['own.1'],{x:8500,z:120})
  Object.assign(o.travel,{x:8500,z:120})
 }else orig.w.province.builds.push({kind:'camp',owner:o.id,done:true,id:902,x:o.travel.x,z:o.travel.z,y:o.travel.y})
 const save=w=>JSON.parse(JSON.stringify(w.save()))
 const old=save(orig),notes=[]
 delete old.materialTiers
 const listen=e=>{if(e.type==='notice'&&/gear now|use Will|draw on Will/.test(e.text))notes.push(e)}
 const lake=new World(old,listen),p=lake.add('a','A')
 assert.equal(will(p).now,57);assert.ok(!('breath'in p))
 ticks(lake,1200)
 assert.ok(p.awakened)
 assert.equal(notes.length,1)
 assert.match(notes[0].text,/tiers.*Will/)
 assert.equal(notes[0].only,p.id)
 const again=new World(save(lake),listen),a=again.add('a','A')
 again.tick()
 assert.equal(notes.length,1)
 assert.ok(a.awakened&&a.gear.coat&&a.gear.bow&&a.gifts.packscent)
 assert.equal(a.goods.gold,37)
 assert.equal(a.ship.hull,o.ship.hull)
})

import {casting,spells,spellBook} from '../shared/spells.js'
import {bearingIce} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'
function mage(){
 const lake=new World(),p=lake.add('a','A')
 lake.w.time=533;lake.w.yearStart=yearStartFor(533,7,8)
 p.awakened=true
 canoe(lake,p)
 Object.assign(lake.w.province.skiffs['own.1'],{x:8500,z:120})
 Object.assign(p.travel,{x:8500,z:120,pitch:-.45})
 const cast=(choose,focus='hand')=>{
  lake.action(p,{type:'magic',choose,focus})
  lake.action(p,{type:'magic'})
 }
 ticks(lake,2)
 return {lake,p,cast}
}
test('at the paddle, only owned foci change cost, and a cloak increases Will',()=>{
 const {p,cast,lake}=mage()
 p.worn={cloak:'cloak'};p.gear.cloak=7
 assert.equal(will(p).max,122)
 cast('bolt','staff');assert.ok(!p.cast)
 p.gear.staff=6;p.gear.wand=6
 const prices=['hand','wand','staff'].map(k=>casting(p,'bolt',k))
 assert.ok(prices[0].cost>prices[1].cost&&prices[1].cost>prices[2].cost)
 assert.ok(prices[0].force<prices[1].force&&prices[1].force<prices[2].force)
 cast('bolt','staff')
 assert.equal(p.will,122-prices[2].cost)
 p.hp-=2;ticks(lake,12)
 assert.ok(!p.cast&&!lake.marches.combat.shots.length)
})
for(const key in spells)test(key+' winds up then leaves the canoe hand',()=>{
 const {lake,p,cast}=mage()
 p.hp=45
 if(key==='frost')p.travel.pitch=-.21
 cast(key)
 assert.ok(p.cast)
 ticks(lake,Math.round(spells[key].wind*10)-1)
 assert.ok(p.cast)
 ticks(lake,6)
 const f=lake.w.province.fields?.find(f=>f.spell===key)
 assert.ok(f)
 assert.equal(f.by,p.id)
 assert.equal(p.cast,undefined)
 if(key==='mend'){ticks(lake,18);assert.ok(p.hp>50)}
 if(key==='light'){ticks(lake,6);assert.ok(p.wisp?.at)}
 if(key==='fire')assert.ok(f.steam)
 if(key==='frost'){
  assert.ok(f.plate)
  assert.ok(bearingIce(lake.atlas,f.x,f.z))
  assert.ok(!bearingIce(lake.atlas,f.x+f.plate*.83,f.z))
  ticks(lake,20)
  assert.ok(bearingIce(lake.atlas,f.x+f.plate*.83,f.z))
  ticks(lake,80)
  assert.ok(!bearingIce(lake.atlas,f.x,f.z))
 }
})

import {enemyCast,spellHit} from '../server/magic.js'
import {tickCombat} from '../server/combat.js'
for(const response of ['stand','guard','step','interrupt','home'])test('a hedge mage gives a fixed warning · '+response,()=>{
 const {lake,p}=mage(),game=lake.marches,q=p.travel
 const e={group:'den-ashpit',index:2,id:999,hp:70,x:q.x,y:0,z:q.z-9,wild:true}
 p.tool='sword';p.gear.sword=1;p.safe=0;q.yaw=0
 if(response==='home')game.w.builds.push({kind:'claim',x:q.x+370,z:q.z})
 const warn=()=>enemyCast(game,e,q,9,true)
 if(response==='home')return assert.equal(warn(),false)
 assert.ok(warn())
 lake.w.time+=1.39
 assert.ok(warn())
 assert.equal(game.combat.shots.length,0)
 if(response==='interrupt')e.hp--
 if(response==='step')q.x+=2
 if(response==='guard')p.guard=true
 lake.w.time+=.11
 warn()
 assert.equal(game.combat.shots.length,response==='interrupt'?0:1)
 assert.ok(!e.casting)
 const hp=p.hp
 for(let i=0;i<9;i++){lake.w.time+=.1;tickCombat(game)}
 assert.equal(p.hp<hp,response==='stand')
})
test('frost heals the wight, lightning skips friends and a wall stops the jump',()=>{
 const {lake,p}=mage(),game=lake.marches,q=p.travel
 game.w.fields=[]
 const at={x:q.x,y:0,z:q.z},wight={...at,hp:40,maxHp:70,den:'icewight',beast:true}
 const shot=spell=>({spell:{spell},source:q,pos:{...at,y:1},damage:12})
 spellHit(game,shot('frost'),at,wight,[])
 assert.equal(wight.hp,60)
 assert.ok(wight.hardened>game.w.time)
 const enemy={...at,x:q.x+2,hp:50,wild:true},hits=[]
 game.hit=o=>hits.push(o)
 spellHit(game,shot('bolt'),at,null,[q,enemy,{...enemy,contact:true}])
 assert.deepEqual(hits,[enemy])
 game.t={...game.t,water:()=>true,ray:()=>at}
 spellHit(game,shot('bolt'),at,null,[enemy])
 assert.deepEqual(hits,[enemy])
})

import {sites,toWorld} from '../shared/sites.js'
import {spellStop,tickMagic} from '../server/magic.js'
import {vehicle,travelSeat} from '../shared/transport.js'
test('the pitch kettle catches a spark and frost puts it out without a blast',()=>{
 const {lake,p}=mage(),game=lake.marches
 game.w.fields=[]
 const site=sites.find(s=>s.settle?.props?.some(o=>o.type==='pitchpot'))
 const pot=site.settle.props.find(o=>o.type==='pitchpot'),q=toWorld(site,pot.x,pot.z)
 const pos={...q,y:site.y+1.3,z:q.z-2}
 const at=spellStop(game,pos,{...q,y:site.y+.44})
 assert.ok(at)
 const hit=spell=>spellHit(game,{spell:{spell},pos,source:p.travel},at,null,[])
 hit('fire')
 const fire=game.w.fields.find(f=>f.k==='firepot')
 assert.ok(fire.hearth&&fire.until>game.w.time)
 hit('frost')
 assert.equal(fire.until,game.w.time)
})
test('the rider can direct light independently of the reins and keep it close',()=>{
 const {lake,p}=mage(),q=p.travel
 const horse=vehicle(++lake.w.serial,'horse',p.id,{x:q.x,y:0,z:q.z,yaw:.4})
 lake.w.province.vehicles[horse.id]=horse
 p.travel=travelSeat(horse)
 lake.action(p,{type:'magic',choose:'light',focus:'hand'})
 lake.action(p,{type:'magic',yaw:2,pitch:-1})
 assert.equal(p.cast.yaw,2)
 ticks(lake,6)
 assert.ok(p.wisp?.until>lake.w.time&&!p.wisp.at)
 assert.equal(p.travel.ride,horse.id)
})
test('from the deck restoration reaches a friend and the lightest attack cannot hurt them',()=>{
 const {lake,p,cast}=mage(),o=lake.add('b','B')
 const q=p.travel
 delete q.row;q.deck={id:p.id};q.y=2;q.yaw=0;q.pitch=-.06
 o.hp=40;o.travel={x:q.x,y:q.y,z:q.z-5,deck:q.deck}
 cast('mend');lake.w.time+=1.61;tickMagic(lake)
 assert.ok(o.heal?.left>0&&!p.heal)
 assert.equal(lake.w.province.fields.at(-1).to,o.id)
 assert.equal(lake.w.province.fields.at(-1).z,o.travel.z)
 lake.w.time+=1
 cast('fire');lake.w.time+=.71;tickMagic(lake)
 assert.equal(lake.marches.combat.shots.at(-1).pos.y,3.52)
 for(let i=0;i<5;i++){lake.w.time+=.1;tickCombat(lake.marches)}
 assert.equal(o.hp,40)
})
test('a frost cast into the canoe leaves the hull clear',()=>{
 const {lake,p,cast}=mage()
 p.travel.pitch=-1.1;cast('frost')
 ticks(lake,11)
 const f=lake.w.province.fields.find(f=>f.spell==='frost')
 assert.ok(f&&!f.plate&&!bearingIce(lake.atlas,f.x,f.z))
})

import {readFileSync} from 'node:fs'
import {Tailor,unfold} from '../src/tailor.js'
import {palm} from '../src/spellHands.js'
import {spellLight} from '../src/spellLight.js'
import {castingPose} from '../src/spellPose.js'
import {tipOf} from '../src/armsHands.js'
import {Scene,Vector3} from 'three'

test('the coal is a closed solid with a dark crust and hot cracks',()=>{
 const scene=new Scene(),g={p:{spell:'fire'}}
 const effects=spellLight(null,g,scene)
 effects.begin(null,0)
 const coal=scene.getObjectByName('Burning crust')
 assert.equal(coal.count,0)
 const {index,attributes:{position,color}}=coal.geometry
 const edges=new Map(),point=new Vector3()
 let dark=0,hot=0
 const names=Array.from({length:position.count},(_,i)=>{
  if(color.getX(i)<.2)dark++
  if(color.getX(i)>5)hot++
  return point.fromBufferAttribute(position,i).toArray().join(',')
 })
 for(let i=0;i<index.count;i++){
  const a=names[index.getX(i)],b=names[index.getX(i%3===2?i-2:i+1)]
  const key=a<b?a+' '+b:b+' '+a
  edges.set(key,(edges.get(key)||0)+1)
 }
 assert.ok(hot&&dark)
 for(const count of edges.values())assert.equal(count,2)
 coal.geometry.dispose();coal.material.dispose();coal.dispose()
})

test('the crook follows through clear of the frost shot on every staff',()=>{
 for(let tier=1;tier<=15;tier++){
  const cast={key:'frost',focus:'staff',tier,start:0,release:1}
  for(const time of [1,1.05,1.1,1.2]){
   const {turn,at,tip}=castingPose(cast,time,{})
   const crook=tipOf('staff',tier).multiplyScalar(10).applyEuler(turn).add(at)
   if(time===1)assert.ok(crook.equals(tip))
   else assert.ok(crook.x/-crook.z-tip.x/-tip.z>.15)
  }
 }
})

test('the first light leaves the wand and joins the server flight before impact',()=>{
 const game={p:{id:5}},view=spellLight({add(){},line(){}},game)
 const pos={x:0,y:1,z:0},tip={x:.32,y:1.5,z:-1}
 const f={by:5,spell:'light',pos,v:{x:0,y:0,z:-11},start:0,land:.6,life:1}
 let prev=0
 for(const t of [0,.04,.08,.12,.16,.2]){
  view.draw(f,t,null,tip)
  const q=game.handLight.at
  if(!t)assert.deepEqual(q,tip)
  assert.ok(q.z<prev)
  prev=q.z
 }
 assert.deepEqual(game.handLight.at,{x:0,y:1,z:-2.2})
 assert.deepEqual(pos,{x:0,y:1,z:0})
})

test('the web between two fingers stays together through each gesture',async()=>{
 const tailor=new Tailor(await unfold(new Response(readFileSync('public/folk/body.bin'))))
 for(const sex of ['w','m']){
  const pattern=tailor.palm(sex),{m,bend}=palm(pattern)
  const a=pattern.position,b=m.geometry.attributes.position.array,ix=pattern.levels[0]
  assert.ok(ix.length>3000)
  const gap=(v,i,j)=>Math.hypot(v[i]-v[j],v[i+1]-v[j+1],v[i+2]-v[j+2])
  const tips=new Set()
  bend({k:1,push:0},1,7.4,{},false)
  const wake=b.slice()
  for(const key of [...Object.keys(spellBook),'wand','staff']){
   bend({key,k:1,push:0,staff:key==='staff'},1,7.4,{},key==='staff'||key==='wand')
   assert.ok(b.some((x,i)=>Math.abs(x-wake[i])>.001),key+' needs a gesture')
   let stretch=0
   for(let k=0;k<ix.length;k++){
    const i=3*ix[k],j=3*ix[k%3===2?k-2:k+1]
    stretch=Math.max(stretch,gap(b,i,j)*100-gap(a,i,j))
   }
   assert.ok(stretch<8,key+' pulled the skin '+stretch+' mm')
   tips.add(Math.round(Math.min(...b)*1000))
  }
  assert.ok(tips.size>=4)
  m.geometry.dispose()
 }
})
