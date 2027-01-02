// node tests/growthRoad.mjs · close-range contact to last hit. Between
// fights skip the walk, restore health and breath, and keep all practice.
import assert from 'node:assert/strict'
import {zoneOf} from '../shared/duel.js'
import {World} from './sailors.js'
import {setRank,rank,maxHealth,maxStamina} from '../shared/growth.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {fighters} from '../shared/combat.js'
import {clearing} from './huntSites.mjs'
import {bodyHeight} from '../shared/hunt.js'
const camp=byRoad.get('road-ash')
function begin(r=1){
 const world=new World(),p=world.add('p','Test'),{w}=world,v=w.province
 p.tool='sword';p.district='';w.time=500
 for(const n of nearbyGrove(world.atlas.source,camp.x,camp.z,40))v.felled[n.id]=-1
 for(const tree of ['oneHanded','blade','block','heavyArmor'])setRank(p,tree,r)
 if(r>1){
  p.gear.coat=p.gear.steel=r===50?5:10
  p.worn.body='coat'
  for(const stat of ['strength','stamina','health'])p.growth.spent[stat]=r===50?5:10
 }
 return {world,w,p,v}
}
function meet({world,p,w,v},kind){
 const bear=kind==='bear',x=camp.x+9,z=camp.z+9
 p.hp=maxHealth(p);p.stamina=maxStamina(p)
 let e,line=0
 if(bear){
  const {id}=clearing(world,p,'bear',2)
  world.tick();e=world.marches.hunt.animals[id]
 }else{
  p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}
  Object.assign(v.encounters[camp.id],{spawned:true,looted:false,cleared:false})
  e={id:++w.serial,hp:fighters[kind].hp,kind,wild:true,index:0,group:camp.id,x,z:z-1.8,y:world.atlas.height(x,z-1.8),angle:Math.PI,walk:0,next:0,wind:0,beat:0,target:p.id,alert:3}
  v.enemies.push(e)
  world.tick()
 }
 for(let i=1;i<220&&p.hp>0&&p.travel&&!p.down;i++){
  const q=p.travel,d=Math.hypot(q.x-e.x,q.z-e.z)
  q.yaw=Math.atan2(e.x-q.x,q.z-e.z)
  if(bear)q.pitch=Math.atan2(e.y+bodyHeight(e)*.68-q.y-1.61,d)
  p.guard=e.wind>w.time&&e.wind<w.time+.31
  if(p.guard)p.zone=zoneOf(e)
  else if(!(world.cool.get(p.id)>w.time))world.action(p,{type:'combat',move:'attack',zone:['right','top','low'][line++%3]})
  world.tick()
  if(e.hp<=0)return (i+1)/10
 }
 throw Error(kind+' still standing at '+e.hp+' HP')
}
for(const r of [1,50,100])for(const kind of ['bandit','vanguard','bear']){
 const a=begin(r)
 console.log(r,kind,meet(a,kind),'s',a.p.hp,'HP')
}
const a=begin(),{p,w}=a
for(let i=0;i<100;i++){
 w.time=500+i*36
 meet(a,i%3===0?'vanguard':'bandit')
 if((i+1)%25===0)console.log((i+1)*36/60,'min',p.growth.xp.blade,'XP, blade rank',rank(p,'blade'))
}
assert.equal(p.growth.xp.oneHanded,p.growth.xp.blade)
assert.ok(p.growth.xp.blade>3000&&p.growth.xp.blade<4200)
