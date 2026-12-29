import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {delivery,passage} from '../shared/flotilla.js'
import {mooring} from '../shared/harbours.js'
import {barriers,touching} from '../shared/fending.js'
import {range,specs,offset,draught,wrap} from '../shared/navy.js'
import {lasts} from '../shared/pilotage.js'

const chart=new World().atlas
function crossing(from,to,hull){
 const boat={hull,fit:{},port:from.id},h=specs(boat),at=mooring(from,boat,chart),q=mooring(to,boat,chart)
 Object.assign(boat,{x:at.x,z:at.z,yaw:at.yaw})
 const ships=[from,to].map((p,i)=>({...specs({hull:'swift',fit:{}}),...offset(p,45,-80),yaw:p.yaw,id:100+i}))
 const r=passage(chart,boat,{x:q.x,z:q.z,yaw:q.yaw,port:to.id},12,{ships})
 const name=hull+' '+from.id+' to '+to.id
 assert.ok(r?.off&&r.into,name)
 assert.ok(range(delivery(r,12),at)<.01,name)
 assert.ok(range(delivery(r,12+r.secs),q)<.1,name)
 let patch,origin
 const check=(t,old)=>{
  const p=delivery(r,t)
  if(!origin||range(origin,p)>60){origin=p;patch=barriers(chart,p,h.L+65,[],ships)}
  assert.equal(touching(patch,p,h),0,name+' touching at '+t)
  for(const l of [-.46,-.23,0,.23,.46]){
   const v=offset(p,0,h.L*l)
   assert.ok(chart.height(v.x,v.z)<=-Math.min(draught(h),1.05),name+' aground at '+t)
  }
  if(old)assert.ok(range(old,p)<3&&Math.abs(wrap(p.yaw-old.yaw))<.16,name+' jump at '+t)
  return p
 }
 for(const plan of [r.off,r.into]){
  let last
  for(let n=0;n<lasts(plan);n+=.1)last=check(plan.at+n,last)
  check(plan.at+lasts(plan),last)
 }
 // The open-water clock is compressed. Sample by distance there.
 const t=12+lasts(r.off),speed=Math.max(r.length/(r.sea-2*r.slow),2*r.tip/r.slow)
 for(let u=0;u<r.sea;u+=4/speed)check(t+u)
}
// NAVY_SWEEP=1 runs every ordered pair at three displacements.
test('the crew pilot recalls past piers and moored hulls at both ends',()=>{
 const ports=chart.ports
 if(process.env.NAVY_SWEEP==='1'){
  const failed=[]
  for(const hull of ['swift','trader','crown'])for(const a of ports)for(const b of ports)if(a!==b)try{crossing(a,b,hull)}catch(e){failed.push(e.message);console.error(e.message)}
  assert.deepEqual(failed,[])
 }else for(const [a,b,hull] of [['west','oak','swift'],['ash','west','swift'],['thorn','cairn','trader'],['saint','bell','crown']])crossing(ports.find(p=>p.id===a),ports.find(p=>p.id===b),hull)
})

test('a ship waits off if another captain takes her place on the way',async()=>{
 const {underway}=await import('../server/flotilla.js')
 for(const late of [false,true]){
  const notices=[],w=new World(undefined,m=>{if(m.type==='notice')notices.push(m.text)}),owner=w.add('owner','Rowan'),other=w.add('other','Jack'),[west,oak]=w.atlas.ports
  const s=owner.ship
  owner.first={s:3};other.first={s:3}
  const berth=mooring(oak,s,w.atlas),start=mooring(west,s,w.atlas)
  Object.assign(s,{port:west.id,x:start.x,z:start.z,yaw:start.yaw})
  const occupy=()=>Object.assign(other.ship,{active:false,port:oak.id,x:berth.x,z:berth.z,yaw:berth.yaw})
  if(!late)occupy()
  else Object.assign(other.ship,{active:true,anchor:false})
  owner.travel={x:oak.landX,z:oak.landZ,y:1,yaw:0,steps:0}
  w.w.fleet.enemies=[]
  w.action(owner,{type:'fleet',op:'send',uid:s.uid})
  assert.ok(s.eta,late+' '+notices.at(-1))
  if(late){
   const r=w.deliveries[s.uid]
   assert.ok(r.into)
   w.w.time=r.into.at-.15;underway(w)
   occupy()
  }
  w.w.time=s.eta;underway(w)
  assert.ok(s.waiting&&!s.eta&&!s.harbourPlan)
  assert.ok(range(s,berth)>specs(s).B)
  assert.equal(touching(barriers(w.atlas,s,55,[],[{...specs(other.ship),...other.ship}]),s,specs(s)),0)
 }
})

test('ship recall that is not possible says why for chase, search, custody and already underway',async()=>{
 const {recallBlock}=await import('../shared/flotilla.js')
 assert.ok(recallBlock,'expected recallBlock export')
 const notices=[],w=new World(undefined,m=>{if(m.type==='notice')notices.push(m.text)})
 const p=w.add('captain','Rowan'),[west,oak]=w.atlas.ports,s=p.ship
 p.first={s:3};w.w.fleet.enemies=[]
 const start=mooring(west,s,w.atlas)
 Object.assign(s,{port:west.id,x:start.x,z:start.z,yaw:start.yaw})
 p.travel={x:oak.landX,z:oak.landZ,y:1,yaw:0,steps:0}
 const send=()=>{const n=notices.length;w.action(p,{type:'fleet',op:'send',uid:s.uid});return notices.slice(n).at(-1)||''}

 p.justice={level:2,fine:8,pursuit:true,searching:false}
 const chasedMsg=send()
 assert.match(chasedMsg,/watch.*chasing/i)
 assert.equal(recallBlock(w.w,p,s,w.w.time),chasedMsg)

 p.justice={level:2,fine:8,pursuit:true,searching:true}
 const searchMsg=send()
 assert.match(searchMsg,/watch.*searching/i)
 assert.equal(recallBlock(w.w,p,s,w.w.time),searchMsg)

 p.justice={level:0,until:w.w.time+10,duration:10}
 const custodyMsg=send()
 assert.match(custodyMsg,/custody/i)

 // Once search is over (only unpaid fine remains), recall works
 p.justice={level:2,fine:8,pursuit:false,searching:false}
 assert.equal(recallBlock(w.w,p,s,w.w.time),'')
 const okMsg=send()
 assert.ok(s.eta,'recall succeeds after search ends: '+okMsg)

 // Sending again while already underway says why instead of failing silently
 const etaMsg=send()
 assert.match(etaMsg,/already on the way/i)
})
