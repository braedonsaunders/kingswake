import {amounts,testingItems} from '../shared/testing.js'
import {BEST} from '../shared/armour.js'
import {guns,isGun} from '../shared/arms.js'
import {newItem} from '../shared/kit.js'
import {specs} from '../shared/navy.js'
import {vehicle,ahead,machines} from '../shared/transport.js'
import {loadedTrunk} from '../shared/trunks.js'
import {boiler,restFloats} from '../shared/floatplane.js'
import {burden,weights} from '../shared/goods.js'
import {gearWeight,hasGear} from '../shared/equipment.js'
import {cure} from './conditions.js'
import {give} from './goods.js'
import {vehicleSite} from './dealers.js'
import {issueGear} from './workshop.js'
import {kitAction} from './kit.js'
import {soarAction} from './soar.js'
import {seasonAction} from './season.js'
import {paidOff,pauseWarrant} from './reputation.js'

// Keep the undo list with the session. Never take an object back from a new
// owner or remove a seat while somebody is still in it.
const placed=new WeakMap()
function remove(world,p,all){
 const land=world.w.province,list=placed.get(p)||[]
 let n=0,kept=false
 for(let i=list.length-1;i>=0;i--){
  const v=list[i]
  if(land.vehicles[v.id]===v&&v.owner===p.id){
   if([...world.active.values()].some(o=>o.travel?.ride===v.id)||loadedTrunk(land,v)){
    kept=true
    if(!all)break
    continue
   }
   delete land.vehicles[v.id]
   if(land.trunks)delete land.trunks[v.id]
   n++
  }
  list.splice(i,1)
  if(n&&!all)break
 }
 return kept?'Leave the vehicle and empty its storage first.':n?'Removed '+n+'.':'Nothing to remove.'
}
function* inFront(world,q,plane){
 for(let d=plane?5:3;d<=(plane?85:18);d+=plane?4:2){
  for(const angle of [0,-.48,.48,-.94,.94]){
   const yaw=q.yaw+angle,{x,z}=ahead({...q,yaw},d)
   yield {x,z,y:world.atlas.height(x,z),yaw:plane?yaw:yaw+Math.PI/2}
  }
 }
}
function launch(world,spots){
 const {atlas,w}=world,others=Object.values(w.province.vehicles)
 for(const q of spots){
  if(q.y>-.7||others.some(o=>Math.hypot(o.x-q.x,o.z-q.z)<10))continue
  const clear=(d,r)=>{const a=ahead(q,d,r);return atlas.water(a.x,a.z)&&atlas.height(a.x,a.z)<-.5}
  if(clear(0,0)&&clear(4,0)&&clear(-4,0)&&clear(0,5)&&clear(0,-5))return q
 }
}
function put(world,p,o){
 const q=p.soar?.air||p.travel||p.ship
 if(!q)return 'Stand outside first.'
 const {w}=world,land=w.province,list=placed.get(p)||[]
 if(list.length>=40)return 'Clear the previous vehicles first.'
 const plane=o.key==='plane',spots=inFront(world,q,plane)
 const at=plane?launch(world,spots):vehicleSite(world,spots,o.key)
 if(!at)return plane?'Face clear water and try again.':'Face open ground and try again.'
 const v=vehicle(++w.serial,o.key,p.id,at)
 if(plane)restFloats(world.atlas,v)
 land.vehicles[v.id]=v
 list.push(v);placed.set(p,list)
 return machines[o.key].name+' · '+Math.round(Math.hypot(q.x-v.x,q.z-v.z))+' m ahead'
}
function grant(world,p,o,n,grade,wear){
 const k=o.key,v=world.w.province.vehicles[p.travel?.ride]
 const full='No room in your pack.'
 if(o.op==='gear'||o.pieces){
  const {weight,most}=burden(p)
  const added=(o.pieces||[k]).reduce((n,key)=>n+(hasGear(p,key)?0:gearWeight(key)),0)
  if(weight+added+(isGun(k)?10*(weights.powder+weights.shot):0)>most)return full
 }
 switch(o.op){
  case 'go':{
   if(p.flight||p.travel?.rail||p.travel?.ride||p.travel?.row||p.travel?.aboard||p.ship?.board||p.mate)return 'Step off first.'
   if(p.ship?.bill)return 'Deliver or release your cargo first.'
   const flying=p.soar
   if(!flying)soarAction(world,p,{op:'up'})
   if(!p.soar)return
   soarAction(world,p,{op:'land',x:o.x,z:o.z,yaw:0})
   if(!p.soar)return o.name
   if(!flying)soarAction(world,p,{op:'down'})
   return
  }
  case 'month':seasonAction(world,p,{op:'preview',month:Number(k)});return k==='0'?null:o.name+' preview'
  case 'sky':delete p.testSky;return 'Live sky'
  case 'time':(p.testSky??={}).time=k;return o.name+' preview'
  case 'weather':(p.testSky??={}).front=o.front;return o.name+' preview'
  case 'points':p.skills[k]+=n;return o.name+' +'+n
  case 'talent':
   p.skills[o.skill]=Math.max(p.skills[o.skill],o.rank)
   p.perks[k]=true
   return o.name+' learned'
  case 'pardon':{
   const j=p.justice
   if(j?.until>world.w.time)return 'Finish serving your sentence first.'
   if(j){
    for(const t of Object.values(j.towns||{}))t.fine=0
    p.justice={...paidOff(j),level:0,fine:0}
    pauseWarrant(p)
   }
   return 'Wanted level cleared'
  }
  case 'vehicle':return put(world,p,o)
  case 'goods':
  case 'rounds':
   if(!give(p,o.op==='rounds'?{powder:n,shot:n}:{[k]:n}))return full
   if(o.op==='goods')newItem(p,k)
   return o.name+' × '+n
  case 'gear':
   if(isGun(k)){
    if(!give(p,{powder:10,shot:10}))return full
    ;(p.loaded??={})[k]=guns[k].holds
   }
   issueGear(p,k,o.graded?grade:undefined)
   return o.name+' added'
  case 'set':
  case 'piece':
   if(wear&&p.travel?.swim)return 'Leave the water to put it on.'
   for(const key of o.pieces){
    issueGear(p,key,grade,true)
    if(wear)kitAction(world,p,{type:'wear',kind:key,on:true})
   }
   return o.name+(wear?' equipped':' added')
  case 'heal':
   p.hp=100;cure(p,'cold',...Object.keys(p.ills||{}))
   return 'Full health'
  case 'feed':p.food=100;return 'Fed'
  case 'fuel':
   if(v?.kind!=='plane'||v.owner!==p.id)return 'Get in your floatplane first.'
   v.fuel=boiler;return 'Boiler full'
  case 'repair':{
   if(v?.kind==='plane'&&v.owner===p.id){v.hp=100;return 'Floatplane repaired'}
   const s=p.ship
   if(!s?.active||s.lost||p.mate||p.travel&&!p.travel.deck)return 'Board your ship or floatplane first.'
   s.hp=specs(s).hp;s.rig=100;s.fire=0
   return 'Ship repaired'
  }
 }
}
export function testingAction(world,p,a){
 if(!p.god||p.hp<=0||p.down)return
 const {id,n=1,grade=1,wear=false}=a
 if(id==='undo'||id==='clear')return world.msg(remove(world,p,id==='clear'),'',p.id)
 const o=testingItems.get(id)
 if(!o||!amounts.includes(n)||!o.stack&&n!==1||!Number.isInteger(grade)||grade<1||grade>(o.graded?BEST:1)||typeof wear!=='boolean'||wear&&!o.pieces)return
 const text=grant(world,p,o,n,grade,wear)
 if(text)world.msg(text,'',p.id)
}
