// node tests/zoneBalance.mjs. Start just inside reach on the Ash road,
// or at the edge of the wolf pack. A rout ends a fight. Compare reading
// the tells with constant same-line attack and with taking every hit.
import {World} from './sailors.js'
import {byRoad} from '../shared/marches.js'
import {nearbyGrove} from '../shared/grove.js'
import {setRank,maxHealth,maxStamina} from '../shared/growth.js'
import {zoneOf} from '../shared/duel.js'
import {armour} from '../shared/armour.js'
import {fighters} from '../shared/combat.js'
import {armCaptain} from '../shared/heavy.js'
import {bodyHeight} from '../shared/hunt.js'
import {distance} from '../shared/rules.js'
import {walkable} from '../shared/lakeside.js'
import {clearing} from './huntSites.mjs'
const camp=byRoad.get('road-ash')

function fight(rank,kind,plan){
 let fallen=false
 const world=new World(null,m=>{if(m.fell||m.kind==='hurt'&&m.fatal)fallen=true}),p=world.add('a','Walker'),{w}=world,v=w.province
 p.tool='sword';p.district='';w.time=500
 for(const tree of ['oneHanded','blade','block','heavyArmor'])setRank(p,tree,rank)
 if(rank>1){
  const tier=rank===50?5:10
  p.gear.steel=tier
  for(const [k,a] of Object.entries(armour))if(a.make===(rank===50?'mail':'parade')){
   p.gear[k]=tier;p.worn[a.at]=k
  }
  for(const stat of ['strength','stamina','health'])p.growth.spent[stat]=tier
 }
 p.hp=maxHealth(p);p.stamina=maxStamina(p)
 let foes,line=0
 if(kind==='wolf'){
  const {id}=clearing(world,p,'wolf',8)
  world.tick()
  foes=Object.values(v.tracks).filter(o=>o.group===v.tracks[id].group)
 }else{
  const x=camp.x+9,z=camp.z+9
  for(const n of nearbyGrove(world.atlas.source,x,z,40))v.felled[n.id]=-1
  p.travel={x,z,y:world.atlas.height(x,z),yaw:0,pitch:0,steps:0}
  Object.assign(v.encounters[camp.id],{spawned:true,looted:false,cleared:false})
  const e={id:++w.serial,kind,wild:true,index:0,group:camp.id,x,z:z-2.2,y:world.atlas.height(x,z-2.2),
   angle:Math.PI,walk:0,next:0,wind:0,beat:0,target:p.id,alert:3}
  if(kind==='dwarf'){armCaptain(e,'hammer');e.look={people:'dwarf'}}
  else e.hp=fighters[kind].hp
  v.enemies.push(e);foes=[e]
  world.tick()
 }
 const q=p.travel
 for(let i=1;i<1500;i++){
  if(fallen||p.down||p.travel!==q||p.hp<=0)return -i/10
  if(foes.every(o=>o.hp<=0||o.flee>w.time||o.fled||o.yield))return i/10
  const e=foes.filter(o=>o.hp>0).sort((a,b)=>Number(!!b.wind)-Number(!!a.wind)||distance(q,a)-distance(q,b))[0]
  const d=distance(q,e),left=(e.beast?e.launch:e.wind)-w.time
  q.yaw=Math.atan2(e.x-q.x,q.z-e.z)
  if(e.beast)q.pitch=Math.atan2(e.y+bodyHeight(e)*.68-q.y-1.61,d)
  if(d>1.7&&!(p.stagger>w.time)){
   const x=q.x+.26*Math.sin(q.yaw),z=q.z-.26*Math.cos(q.yaw)
   if(walkable(world.atlas,q,x,z,v)){q.x=x;q.z=z}
  }
  const read=plan==='read'
  p.guard=read&&left>0&&left<=.19
  if(p.guard)p.zone=zoneOf(e)
  else if(plan==='rush'||read&&d<2.45&&!(world.marches.cool.get(p.id)>w.time)&&!(left>0&&left<.54)&&p.stamina>24){
   const power=read&&e.plate&&e.open>w.time&&p.stamina>48
   world.action(p,{type:'combat',move:power?'heavy':'attack',zone:read?['right','top','low'][line++%3]:'right'})
  }
  world.tick()
 }
 throw Error(kind+' did not settle under '+plan)
}
for(const kind of ['bandit','vanguard','dwarf','wolf'])for(const rank of [1,50,100]){
 const test=plan=>fight(rank,kind,plan)
 console.log(kind,rank,...['read','rush','idle'].map(test))
}
