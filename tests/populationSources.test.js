import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {peopleNear,streetPeople,harm,noticeWeapon} from '../server/citizens.js'
import {roadTargets,start} from '../server/wayfarers.js'
import {clear} from '../server/justice.js'
import {poseOf} from '../server/steamers.js'
import {ships} from '../shared/steamers.js'
import {child,reactionAt} from '../shared/citizens.js'
import {district} from '../shared/streets.js'
import {homeAt} from '../shared/farms.js'
import {familyPose} from '../shared/farmRounds.js'
import {family} from '../shared/farmFolk.js'
import {hulls,vessel} from '../shared/navy.js'
import {sites} from '../shared/sites.js'
import {travellers} from '../shared/sitePeople.js'
import {journeys} from '../shared/wayfarers.js'
import {roadCompany} from '../shared/roadPeople.js'

const game=new World(),{w,atlas}=game,p=game.add('one','Marin'),times=[120,605,1320,1700]
const close=(o,q)=>Math.hypot(o.x-q.x,o.z-q.z)
function check(t){
 const k=t.key
 assert.ok(k&&Number.isFinite(t.x+t.y+t.z+t.angle),String(k))
 p.travel={x:t.x,y:t.y,z:t.z+3,yaw:0};p.tool='musket'
 noticeWeapon(game,p,[t],null,()=>true)
 assert.ok(reactionAt(w,k),k)
 if(t.roadParty){
  assert.ok(!child(t)&&t.hp>0,k)
 }else{
  // Existing friends warn once. A second hit always reaches the same person.
  if(t.friend)harm(game,p,t,1,null,[],clear)
  const hit=harm(game,p,t,1,null,[],clear)
  assert.equal(!!hit,!child(t),k)
 }
 delete w.province.casualties[k]
 p.travel=null
}
function forward(t,b){
 if(!b)return
 const d=close(t,b)
 if(d>.0005&&d<.04&&Math.cos(b.angle-t.angle)>.99)
  assert.ok((t.x-b.x)*Math.sin(t.angle)+(t.z-b.z)*Math.cos(t.angle)>.8*d,t.key)
}
test('all road parties and their companions have one seat apiece, children can only be scared',()=>{
 for(const j of journeys){
  const people=roadCompany(j)
  for(const time of times){
   w.time=time
   const a=start(j,time)
   game.traffic=new Map([[j.id,a]])
   const list=roadTargets(game,a.v,'all')
   assert.deepEqual(list.map(t=>t.key),people.map(t=>t.key))
   if(j.role==='school')assert.equal(roadTargets(game,a.v).length,0)
   for(const t of list)check(t)
  }
 }
 game.traffic.clear()
})
test('farm, pen, hold, child, volunteer and landmark contacts follow their shifts',()=>{
 const h=homeAt(atlas.source,-271,-55),f=family(h),seen=new Set()
 const x=-18350,z=2231,v=w.province,hold={id:987,x,z}
 v.holds=[hold];v.hearths={}
 const adult={id:7,n:'Mara',k:'maid',a:'idle',x,z,f:0},kid={...adult,id:8,k:'lass',kid:true,x:x+4}
 v.hearths[hold.id]={folk:[adult],kids:[kid],call:{st:'line',aid:{x:x+6,y:atlas.height(x+6,z),z,angle:0}}}
 for(const time of times){
  w.time=time
  const list=peopleNear(game,h,110)
  for(const t of list){
   check(t);seen.add(t.key)
   if(!t.key.startsWith(h.id+'.'))continue
   const id=t.key.slice(h.id.length+1)
   if(!['kid','man','wife'].includes(id))continue
   const next=familyPose(h,id,{...w,time:time+.005},f)
   if(next?.moving)forward(t,{...next,angle:next.a})
  }
  const folk=peopleNear(game,hold,20).filter(t=>t.hold===hold)
  assert.equal(folk.length,3)
  for(const t of folk)check(t)
  for(const s of sites)if(!s.settle&&!s.echo){
   const group=travellers(game,s,false)
   for(const t of group){check(t);seen.add(t.key)}
  }
 }
 for(const key of ['camp.host','music.leader','fleche.dibble','westair.pilot',h.id+'.sheepfold.keeper',h.id+'.kid'])assert.ok(seen.has(key),key)
})
test('hulls, active steamer watches and town residents can all react',()=>{
 for(const time of times){
  w.time=time
  for(const {id} of ships){
   const s=poseOf(game,id),group=peopleNear(game,s,50).filter(t=>t.token&&t.deck.id===id)
   assert.ok(group.length,id)
   for(const t of group)check(t)
  }
  for(const hull in hulls){
   const s=p.ship=vessel(401,{x:-17000,z:1500},hull)
   const group=peopleNear(game,s,80).filter(t=>t.ship===s)
   if(s.crew&&hulls[hull].hands>=2)assert.ok(group.length,hull)
   for(const t of group)check(t)
  }
  for(const port of atlas.ports){
   const d=district(atlas.source,port),list=streetPeople(d,w,[p],true)
   assert.ok(list.length,port.id)
   assert.equal(new Set(list.map(t=>t.key)).size,list.length)
   for(const t of list)check(t)
  }
 }
})
test('events draw the right occupants at the right stage, without duplicating a pursuit',async()=>{
 const {crossings}=await import('../shared/roads.js')
 const {meetingPerson}=await import('../shared/eventPeople.js')
 w.time=600
 for(const o of crossings){
  const list=peopleNear(game,o.booth,2).filter(q=>q.key===o.id+'.keeper')
  assert.equal(list.length,1,o.id);check(list[0])
 }
 const x=-18350,z=2231,point={x,z},v=w.province
 const meet=(kind,state)=>({id:kind,kind,t0:590,ttl:120,x0:x,z0:z,yaw:.4,vx:.4,vz:-.2,seed:5,side:-1,state})
 const list=[meet('sofa','idle'),meet('hat','owner'),meet('net','idle'),meet('wagon','safe')]
 game.waterMeetings={live:new Map(list.map(m=>[m.id,m]))}
 assert.ok(!meetingPerson(meet('hat','seeking'),600))
 assert.ok(!meetingPerson(meet('wagon','idle'),600))
 const b={k:'trade',at:590,in:610,stay:45,p:[x,z,x+40,z],v:2}
 v.holds=[{id:1,x,z}];v.hearths={1:{folk:[],kids:[],boat:b}}
 w.quarrel={camp:'test',until:710,verge:{x,z,yaw:0}}
 v.jobs={escorts:{one:{x,z,owner:p.id,as:'clerk',name:'Mara',yaw:0,walk:1}}}
 const group=peopleNear(game,point,70)
 for(const prefix of ['meeting.','escort.','yawl.','verge.']){
  const people=group.filter(t=>t.key.startsWith(prefix))
  assert.equal(people.length,{'meeting.':4,'escort.':1,'yawl.':2,'verge.':2}[prefix],prefix)
  for(const t of people)check(t)
 }
 const crew=()=>peopleNear(game,point,70).filter(t=>t.key.startsWith('yawl.'))
 w.time=611;assert.equal(crew().length,1)
 b.k='raid';assert.equal(crew().length,0)
 const d=district(atlas.source,atlas.ports.find(o=>o.id==='west'))
 const r={who:'magpie',x:d.boards.x,z:d.boards.z,y:d.boards.y,angle:0}
 v.rogues=[r]
 const thief=()=>streetPeople(d,w,[],true).filter(t=>t.key==='rogue.magpie')
 assert.equal(thief().length,1);check(thief()[0])
 v.thieves={magpie:{port:'west',until:900}}
 assert.equal(thief().length,1);check(thief()[0])
})
test('the admirer follows one trail for both clients, including the fall from the pier',async()=>{
 const {walkAdmirers}=await import('../server/admirer.js')
 const {admirerAt}=await import('../shared/admirer.js')
 const key='fan.'+p.id
 p.fan={state:'follow'}
 for(let i=0;i<22;i++){
  p.travel={x:-18420+i,y:3,z:2220,yaw:Math.PI/2}
  walkAdmirers(game)
 }
 const at=admirerAt(p,w.time),list=peopleNear(game,p.travel,20).filter(t=>t.key===key)
 assert.equal(list.length,1)
 assert.ok(at.x<p.travel.x&&at.x>-18420)
 assert.equal(at.x,list[0].x)
 assert.equal(at.angle,-Math.PI/2)
 check(list[0])
 p.fan={state:'dunk',at:w.time,from:at,edge:3,x:at.x+3,z:at.z,fx:at.x,fz:at.z}
 w.time+=2.7
 const drop=admirerAt(p,w.time)
 assert.ok(drop.flail)
 assert.equal(peopleNear(game,at,10).find(t=>t.key===key).y,drop.y)
 w.time+=2
 assert.ok(!admirerAt(p,w.time))
 delete p.fan
})
