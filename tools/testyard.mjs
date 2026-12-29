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
import {footing,at} from '../shared/foundation.js'
import {plans} from '../shared/rules.js'
import {cargoKeys,loadOf,chestSize} from '../shared/goods.js'
import {arms} from '../shared/weapons.js'
import {guns} from '../shared/arms.js'
import {armour,armourKeys} from '../shared/armour.js'
import {herbs} from '../shared/medicine.js'
import {refined} from '../shared/refining.js'
import {finds} from '../shared/materials.js'
import {contents} from '../shared/equipment.js'
import {settle} from '../shared/slots.js'
import {tech,furniture,placementError} from '../shared/workshop.js'

const raw=['wood','stone','ore','food','fish','furs','sugar','grain','cloth','meat','hide','pelt','berries',...Object.keys(herbs),...Object.keys(finds),...Object.keys(refined)],fight=['powder','shot','gunparts','broadhead','bodkin','hemlockarrow','firearrow','throwknife','firepot','smokepot','grenade','snare','deadfall','spikes','tripbell']
const rest=cargoKeys.filter(k=>!raw.includes(k)&&!fight.includes(k))
export const kit=[
 {label:'Weapons and ammunition',rack:['bow','steel',...Object.keys(arms),...Object.keys(guns),'bayonet','axe','drill','glass'],goods:Object.fromEntries(fight.map(k=>[k,['powder','shot','broadhead','bodkin'].includes(k)?40:12]))},
 {label:'Armour',rack:armourKeys.filter(k=>!armour[k].free),goods:{}},
 {label:'Materials',goods:Object.fromEntries(raw.map(k=>[k,30]))},
 {label:'Food, medicine and tools',goods:Object.fromEntries(rest.map(k=>[k,10]))}
]
// Every bench there is: one across the back of a stall and one down each side.
const stalls=[['kiln','pot','loom'],['bench','table','desk'],['gunsmith','tanner','still']],stations=stalls.flat()
const plain=(kind,x,z,r,p)=>({kind,x,z,r,owner:p.id,done:false,paid:{},count:0})
function finished({w,atlas},p,o,plan){
 const b={id:++w.serial,...plain(o.kind,o.x,o.z,o.r,p),...o};Object.assign(b,footing(b,atlas,plan));b.paid={...b.cost};b.count=b.total=Object.values(b.cost).reduce((a,n)=>a+n,0);b.done=true;return b
}
// So many in a row on level ground by the fire, with room to stand before them.
function line({w,atlas},home,kind,many,step,p){
 const v=w.province,deck=kind==='deck',near=Object.values(v.vehicles||{}),clear=(x,z)=>near.every(q=>Math.hypot(q.x-x,q.z-z)>5.5)&&!v.builds.some(b=>Math.hypot(b.x-x,b.z-z)<(b.kind==='camp'?deck?5:2.9:b.kind==='deck'||b.yardChest?deck?4.2:2.9:deck?7:6))
 let best=null
 for(let r=0;r<(deck?1:4);r++)for(let x=Math.round(home.x)-24;x<=home.x+24;x++)for(let z=Math.round(home.z)-24;z<=home.z+24;z++){
  const c=Math.cos(r*Math.PI/2),s=Math.sin(r*Math.PI/2),at=Array.from({length:many},(_,i)=>({x:Math.round((x+c*i*step)*2)/2,z:Math.round((z-s*i*step)*2)/2})),mid=at[many>>1],far=Math.hypot(mid.x-home.x,mid.z-home.z)
  if(far<4||far>24)continue
  const h=at.flatMap(q=>[0,deck?2.4:1.8].map(d=>atlas.height(q.x+s*d,q.z+c*d))),rough=Math.max(...h)-Math.min(...h);if(Math.min(...h)<.8||rough>.8)continue
  const score=rough*9+far;if(best&&score>=best.score||!at.every(q=>clear(q.x,q.z)&&!outpostError(v,atlas,plain(kind,q.x,q.z,r,p))))continue
  best={score,at,r,rough,far}
 }
 return best
}
export function stock(world,p){
 const {w,atlas}=world,v=w.province,home=v.holds.find(h=>h.owner===p.id&&h.name==='Bear Landing');if(!home)throw Error('Bear Landing is not theirs')
 const put=[]
 let row=kit.map(k=>v.builds.find(b=>b.yardChest===k.label&&b.owner===p.id))
 if(row.some(b=>!b)){
  if(row.some(Boolean))throw Error('Some of the chests are there and some are not')
  const best=line(world,home,'largeChest',4,2.5,p);if(!best)throw Error('No level ground for the chests')
  row=best.at.map((q,i)=>{const b=finished(world,p,{kind:'largeChest',...q,r:best.r,goods:emptyGoods(),lay:[],locked:false,by:p.name,yardChest:kit[i].label,label:kit[i].label},plans.largeChest);v.builds.push(b);return b})
  put.push(`${row.length} chests ${best.far.toFixed(0)} m from the fire`)
 }
 row.forEach((b,i)=>{
  for(const [k,n] of Object.entries(kit[i].goods))b.goods[k]=Math.max(b.goods[k]||0,n)
  // One of each, unless they already have it on them.
  for(const k of kit[i].rack||[])if(!p.gear[k])(b.rack??={})[k]??=[1]
  b.lay=settle(b.lay,contents(b));const load=loadOf(b.goods);if(load>chestSize(b))throw Error(b.label+' is too full: '+load)
 })
 const missing=cargoKeys.filter(k=>!row.some(b=>b.goods[k]>0));if(missing.length)throw Error('Not in any chest: '+missing)
 for(const k in tech)if(k!=='roots')w.workshop.known[k]=true
 p.gold=Math.max(p.gold,5000)
 // The benches stand in three open stalls, three to a stall, round the sides.
 let bays=v.builds.filter(b=>b.yardBay&&b.owner===p.id)
 if(!bays.length){
  const spot=line(world,home,'deck',3,3,p);if(!spot)throw Error('No level ground for the benches')
  bays=spot.at.map((q,i)=>{const b=finished(world,p,{kind:'deck',...q,r:0,yardBay:true},plans.deck);v.builds.push(b)
   stalls[i].forEach((kind,n)=>{
    // One across the back, then one down each side facing in.
    const {w:wide,d}=furniture[kind],to=[0,1,-1][n],edge=1.18
    const r=[0,1,2,3].find(r=>{const q=at({x:0,z:0,r},0,1);return Math.abs(q.x-to)+Math.abs(q.z-(to?0:1))<.01})
    const x=n?-to*(edge-d/2):0,z=n?edge-wide/2:d/2-edge,f={kind,x:b.x+x,z:b.z+z,r},wrong=placementError(b,f)
    if(wrong)throw Error(furniture[kind].name+': '+wrong)
    ;(b.furniture??=[]).push({...f,id:++w.serial,rev:0})});return b})
  put.push(`${stations.length} benches in ${bays.length} stalls ${spot.far.toFixed(0)} m from the fire`)
 }
 return {row,put,bays}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href){
 const [from,to]=process.argv.slice(2),world=new World(JSON.parse(readFileSync(from))),p=world.people.get?.('wayfarer')||world.people.wayfarer
 const {row,put,bays}=stock(world,p);console.log(put.join('\n')||'Filled up');for(const b of row)console.log(b.id,b.label,b.x,b.z,'r',b.r,'load',loadOf(b.goods),'of',chestSize(b),Object.keys(b.rack||{}).length,'in the rack')
 for(const b of bays)console.log(b.id,'stall',b.x,b.z,'y',b.y,b.furniture.map(f=>f.kind).join())
 if(to)writeFileSync(to,JSON.stringify(world.save()))
}
