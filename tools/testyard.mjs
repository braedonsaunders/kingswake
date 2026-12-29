// The owner's yard at Bear Landing: chests with one of everything, the benches,
// and what they need to be used. For a lake that is not running, and never for
// the real one. The ships and the vehicles have their own files beside this one.
// Run again it fills up what has been used, and puts nothing down twice.
//   node tools/testyard.mjs <lake.json> [new.json]     without the second it only says what it would do
import {readFileSync,writeFileSync,realpathSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {World} from '../server/world.js'
import {emptyGoods} from '../server/goods.js'
import {outpostError} from '../shared/lakeside.js'
import {footing} from '../shared/foundation.js'
import {plans} from '../shared/rules.js'
import {works} from '../shared/works.js'
import {cargoKeys,loadOf,chestSize} from '../shared/goods.js'
import {arms} from '../shared/weapons.js'
import {guns} from '../shared/arms.js'
import {armour,armourKeys} from '../shared/armour.js'
import {settle} from '../shared/slots.js'
import {tech,materials,furniture,firstSpace} from '../shared/workshop.js'

const raw=['wood','stone','ore','food','fish','furs','sugar','grain','cloth','meat','hide','pelt','berries'],fight=['powder','shot','gunparts','broadhead','bodkin','firearrow','throwknife','firepot','smokepot','grenade','snare','deadfall','spikes','tripbell']
const rest=cargoKeys.filter(k=>!raw.includes(k)&&!fight.includes(k))
export const kit=[
 {label:'Weapons and ammunition',rack:['bow','steel',...Object.keys(arms),...Object.keys(guns),'bayonet','axe','drill','glass'],goods:Object.fromEntries(fight.map(k=>[k,['powder','shot','broadhead','bodkin'].includes(k)?40:12]))},
 {label:'Armour',rack:armourKeys.filter(k=>!armour[k].free),goods:{}},
 {label:'Materials',goods:Object.fromEntries(raw.map(k=>[k,30]))},
 {label:'Food, medicine and tools',goods:Object.fromEntries(rest.map(k=>[k,10]))}
]
const stations=Object.keys(furniture).filter(k=>furniture[k].group==='Stations')
export function stock(world,p){
 const {w,atlas}=world,v=w.province,home=v.holds.find(h=>h.owner===p.id&&h.name==='Bear Landing');if(!home)throw Error('Bear Landing is not theirs')
 const put=[],chestAt=(x,z,r)=>({kind:'largeChest',x,z,r,owner:p.id,done:false,paid:{},count:0})
 let row=kit.map(k=>v.builds.find(b=>b.yardChest===k.label&&b.owner===p.id))
 if(row.some(b=>!b)){
  if(row.some(Boolean))throw Error('Some of the chests are there and some are not')
  // Four in a line on level ground by the fire, with room to stand before them.
  const near=Object.values(v.vehicles||{}),clear=(x,z,r)=>near.every(q=>Math.hypot(q.x-x,q.z-z)>5)&&!v.builds.some(b=>Math.hypot(b.x-x,b.z-z)<(['largeChest','deck','camp'].includes(b.kind)?2.9:6))
  let best=null
  for(let r=0;r<4;r++)for(let x=home.x-18;x<=home.x+18;x++)for(let z=home.z-18;z<=home.z+18;z++){
   const c=Math.cos(r*Math.PI/2),s=Math.sin(r*Math.PI/2),at=kit.map((_,i)=>({x:Math.round((x+c*i*2.5)*2)/2,z:Math.round((z-s*i*2.5)*2)/2})),h=at.map(q=>atlas.height(q.x,q.z)),front=at.map(q=>atlas.height(q.x+s*1.8,q.z+c*1.8))
   const rough=Math.max(...h,...front)-Math.min(...h,...front),far=Math.hypot(at[1].x-home.x,at[1].z-home.z);if(Math.min(...h,...front)<.8||rough>.8||far<4)continue
   const score=rough*9+far;if(best&&score>=best.score||!at.every(q=>clear(q.x,q.z,r)&&!outpostError(v,atlas,chestAt(q.x,q.z,r))))continue
   best={score,at,r,rough,far}
  }
  if(!best)throw Error('No level ground for the chests')
  row=best.at.map((q,i)=>{
   const b={id:++w.serial,...chestAt(q.x,q.z,best.r),goods:emptyGoods(),lay:[],locked:false,by:p.name,yardChest:kit[i].label,label:kit[i].label};Object.assign(b,footing(b,atlas,plans.largeChest))
   b.paid={...works.largeChest.cost};b.count=b.total=Object.values(b.paid).reduce((a,n)=>a+n,0);b.done=true;v.builds.push(b);return b})
  put.push(`${row.length} chests ${best.far.toFixed(0)} m from the fire`)
 }
 row.forEach((b,i)=>{
  for(const [k,n] of Object.entries(kit[i].goods))b.goods[k]=Math.max(b.goods[k]||0,n)
  // One of each, unless they already have it on them.
  for(const k of kit[i].rack||[])if(!p.gear[k])(b.rack??={})[k]??=[1]
  b.lay=settle(b.lay,b.goods);const load=loadOf(b.goods);if(load>chestSize(b))throw Error(b.label+' is too full: '+load)
 })
 const missing=cargoKeys.filter(k=>!row.some(b=>b.goods[k]>0));if(missing.length)throw Error('Not in any chest: '+missing)
 for(const k in materials)if(k!=='cloth')p.parts[k]=Math.max(p.parts[k]||0,30)
 for(const k in tech)if(k!=='roots')w.workshop.known[k]=true
 p.gold=Math.max(p.gold,5000)
 for(const kind of stations){
  if(v.builds.some(b=>b.owner===p.id&&b.furniture?.some(f=>f.kind===kind)))continue
  let done=false
  for(const b of v.builds.filter(b=>b.owner===p.id&&b.done&&['cottage','cabin'].includes(b.kind)).sort((a,b)=>a.kind<b.kind?1:-1)){const f=firstSpace(b,kind,[]);if(!f)continue;(b.furniture??=[]).push({kind,x:f.x,z:f.z,r:f.r,id:++w.serial,rev:0});put.push(furniture[kind].name+' in the '+b.kind);done=true;break}
  if(!done)put.push('NO ROOM for the '+furniture[kind].name)
 }
 return {row,put}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href){
 const [from,to]=process.argv.slice(2),world=new World(JSON.parse(readFileSync(from))),p=world.people.get?.('wayfarer')||world.people.wayfarer
 const {row,put}=stock(world,p);console.log(put.join('\n')||'Filled up');for(const b of row)console.log(b.id,b.label,b.x,b.z,'r',b.r,'load',loadOf(b.goods),'of',chestSize(b),Object.keys(b.rack||{}).length,'in the rack')
 if(to)writeFileSync(to,JSON.stringify(world.save()))
}
