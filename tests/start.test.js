// The beginning: burned Shanty Bay, a canoe, and the story up to the first ship.
import test from 'node:test'
import assert from 'node:assert/strict'
import {siteById,toWorld} from '../shared/sites.js'
import {dens} from '../shared/greatBeasts.js'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import {World} from '../server/world.js'
import {walkable} from '../shared/lakeside.js'
import {distance} from '../shared/rules.js'
import {near,ownId,reachable,floats,spotOn} from '../shared/skiffs.js'
import {allJobs,readJob,stepTarget,storyStart,flattenSteps,guideLine} from '../shared/jobs.js'
import {noShip,startPlace} from '../shared/start.js'
import {placeById} from '../shared/jobs.js'
import {found} from '../server/holds.js'
import {dug} from '../shared/fairways.js'
import {tickJobs,onJobHuntKill,onJobClearKill} from '../server/jobs.js'
const fresh=saved=>{
 const heard=[],world=new World(saved,m=>heard.push(m));world.w.time=640
 const last=p=>heard.filter(m=>m.type==='notice'&&m.only===p.id).at(-1)?.text
 const stand=(p,q)=>{p.travel={x:q.x,z:q.z,y:world.atlas.height(q.x,q.z),yaw:0,pitch:0,steps:0}}
 // Walks a job to its end, always with the first answer.
 function play(p,id){
  for(let i=0;p.jobs.open[id]&&i<20;i++){
   if(id==='haddo.light')world.w.time=1720
   if(id==='corkwater.line'&&p.jobs.open[id].s===5)p.jobs.open[id].supper=3
   const e=readJob(id,p.jobs),to=stepTarget(e,world.w.time,world.w,p.id);p.jobs.rev||=0
   stand(p,to);p.goods.wood=20;p.goods.juniper=3;p.gold=Math.max(p.gold||0,12)
   if(e.step.wet&&!to.ice){
    const depth=-e.step.floor-.59
    Object.assign(p.travel,{y:e.step.floor,depth,swim:true})
    assert.ok(walkable(world.atlas,p.travel,to.x,to.z,world.w.province)&&p.travel.swim&&p.travel.depth>=1.05,id+' dive')
   }else if(to.ice)p.travel.y=to.y
   if(e.step.do==='slay'){p.gifts={...p.gifts,[dens[e.step.beast].gift]:{at:world.w.time}};tickJobs(world);continue}
   if(e.step.do==='clear'||e.step.do==='hunt'){(e.step.do==='hunt'?onJobHuntKill:onJobClearKill)(world,p,{kind:e.step.animal,...to,jobSpawn:{owner:p.id,jobId:id}});continue}
   world.action(p,{type:'job',op:'step',id,rev:p.jobs.rev,...(e.step.do==='choose'&&{choice:0})})
  }
 }
 return {world,w:world.w,heard,last,stand,play}
}
test('a newcomer stands on the landing with a canoe of their own, and so does the next one',()=>{
 const s=fresh(),a=s.world.add('a','Rowan'),b=s.world.add('b','Iris'),all=s.w.province.skiffs,bay=placeById(startPlace)
 for(const p of [a,b]){
  assert.ok(p.shipless&&p.travel&&!p.travel.swim);assert.ok(distance(p.travel,bay)<60);assert.ok(p.travel.y>.25)
  const mine=all[ownId(p)];assert.ok(mine&&floats(s.world.atlas,s.w.province,mine));assert.ok(distance(mine,p.travel)<20)
 }
 assert.ok(distance(a.travel,b.travel)>1);assert.ok(distance(all[ownId(a)],all[ownId(b)])>2.5)
 // Down the beach, and in.
 const mine=all[ownId(a)];let in_=null
 for(let k=0;k<1&&!in_;k+=.02){const q={x:a.travel.x+(mine.x-a.travel.x)*k,z:a.travel.z+(mine.z-a.travel.z)*k};q.y=Math.max(-.6,s.world.atlas.height(q.x,q.z));if(reachable(mine,q))in_=q}
 assert.ok(in_,'nobody can reach the canoe from the beach');Object.assign(a.travel,in_)
 assert.ok(near(s.world.atlas,s.w.province,a.travel,9).some(o=>o.id===ownId(a)))
 s.world.action(a,{type:'skiff',op:'take',id:ownId(a)});assert.equal(a.travel.row,ownId(a))
})
test('the story starts by itself, for newcomers and for old hands',()=>{
 const s=fresh(),p=s.world.add('a','Rowan');assert.equal(p.jobs.track,storyStart().id)
 s.world.remove(p);delete p.jobs.open[storyStart().id];p.jobs.track='town-bowls';p.jobs.open['town-bowls']={s:0,b:[]};delete p.shipless
 const q=s.world.add('a','Rowan');assert.ok(q.jobs.open[storyStart().id]);assert.equal(q.jobs.track,'town-bowls','it pushed aside what they were doing')
})
test('nobody sails, and nobody takes their ship, before Osric has sold it',()=>{
 const s=fresh(),p=s.world.add('a','Rowan'),rev=p.ship.rev
 for(const a of [{type:'expedition',op:'board',rev},{type:'expedition',op:'yard'},{type:'navy',op:'depart',rev,port:'west'}]){s.world.action(p,a);assert.ok(!p.ship.active&&!p.atYard&&p.travel);assert.equal(s.last(p),noShip)}
})
test('the story can be played from the burned house to its last page, and a ship comes early',()=>{
 const s=fresh(),p=s.world.add('a','Rowan'),seen=[]
 let early=0
 for(let id=storyStart().id;id;){if(p.shipless)early++;seen.push(id);assert.ok(p.jobs.open[id],id+' did not open by itself');s.play(p,id);assert.ok(p.jobs.done[id],id+' is stuck');id=allJobs().find(j=>j.id===id).next}
 assert.equal(early,3,'the row-skiff comes before the auction');assert.ok(!p.shipless)
 assert.deepEqual(seen.sort(),allJobs().filter(j=>j.main).map(j=>j.id).sort())
})
test('whoever has a ship already is not sold another',()=>{
 const s=fresh(),p=s.world.add('a','Rowan');delete p.shipless;p.jobs.open={'still.witness':{s:0,b:[],n:0}};p.jobs.done={'shanty.morning':1,'shanty.cut':1}
 s.play(p,'still.witness');s.play(p,'drift.things');assert.ok(p.jobs.done['still.boat']);assert.ok(!p.jobs.open['still.boat'])
})
test('a fire of one’s own finishes Osric’s errand, whoever of the clan lit it',()=>{
 const s=fresh(),p=s.world.add('a','Rowan');p.jobs.open={'still.smoke':{s:0,b:[],n:0}}
 s.stand(p,{x:-4220,z:1890});tickJobs(s.world,1);assert.ok(p.jobs.open['still.smoke'])
 found(s.world,p,{id:77,x:-4220,z:1890});tickJobs(s.world,1);assert.ok(p.jobs.done['still.smoke'])
})
test('a guest without a ship can always get home',()=>{
 const s=fresh(),p=s.world.add('a','Rowan');s.stand(p,{x:-4220,z:1890});delete s.w.province.skiffs[ownId(p)]
 s.world.action(p,{type:'mate',op:'home'});assert.ok(distance(p.travel,placeById(startPlace))<60);assert.ok(s.w.province.skiffs[ownId(p)])
 delete p.shipless;s.stand(p,{x:-4220,z:1890});s.world.action(p,{type:'mate',op:'home'});assert.equal(p.travel.x,-4220)
})
test('every job of the story is reached from the one before it',()=>{
 const main=allJobs().filter(j=>j.main),seen=new Set();for(let j=storyStart();j&&!seen.has(j.id);j=main.find(o=>o.id===j.next))seen.add(j.id)
 assert.deepEqual(main.map(j=>j.id).filter(id=>!seen.has(id)),[]);for(const j of main)assert.ok(flattenSteps(j.steps,[]).list.length)
})
test('the real Big Cut is the way out, and nobody digs there',()=>{
 const s=fresh(),chart=s.world.atlas,land=s.w.province,X=-35560,Z=4850,W=170,H=80,seen=new Uint8Array(W*H)
 const afloat=(i,j)=>[...Array(12).keys()].some(k=>floats(chart,land,{x:X+i,z:Z+j,yaw:k*Math.PI/12,y:0}))
 const q=[[10,8]];seen[10+8*W]=1
 while(q.length){const [i,j]=q.pop();for(let u=-1;u<2;u++)for(let v=-1;v<2;v++){const a=i+u,b=j+v;if(a>=0&&b>=0&&a<W&&b<H&&!seen[a+b*W]&&afloat(a,b)){seen[a+b*W]=1;q.push([a,b])}}}
 assert.ok(seen[-35400-X+(4918-Z)*W],'a canoe cannot get through the cut')
 for(let x=-35600;x<-35410;x+=6)for(let z=4830;z<4925;z+=6)assert.equal(chart.height(x,z),chart.raw(x,z))
 assert.ok(!dug.some(d=>Math.hypot(d.x+35465,d.z-4899)<400))
})
test('a shared fire opens the Cut for both, one camp survives a departure, and each bids separately',()=>{
 const s=fresh(),a=s.world.add('a','Rowan'),b=s.world.add('b','Iris'),c=s.world.add('c','Grey')
 a.kin=[b.id,c.id];b.kin=[a.id];c.kin=[a.id]
 for(const p of [a,b])p.jobs.open['shanty.morning'].s=2
 const target=id=>stepTarget(readJob(id,a.jobs),s.w.time,s.w,a.id)
 for(const p of [a,b,c])s.stand(p,target('shanty.morning'))
 s.play(a,'shanty.morning')
 assert.equal(b.jobs.track,'shanty.cut')
 assert.ok(b.jobs.open['shanty.cut'])
 assert.equal(c.jobs.open['shanty.morning'].s,0)
 for(const p of [a,b])s.stand(p,target('shanty.cut'))
 tickJobs(s.world)
 const camp=()=>s.w.province.enemies.filter(e=>e.jobSpawn?.jobId==='shanty.cut')
 assert.equal(camp().length,3)
 s.world.remove(a);tickJobs(s.world)
 assert.equal(camp().length,3)
 for(const p of [a,b]){
  p.jobs.open={'still.boat':{s:0,b:[],n:0}}
  p.jobs.done={'shanty.morning':1,'shanty.cut':1,'still.witness':1}
 }
 s.world.add('a','Rowan')
 for(const p of [a,b])s.stand(p,target('still.boat'))
 s.play(a,'still.boat')
 assert.ok(b.shipless&&b.jobs.open['still.boat'])
 s.play(b,'still.boat')
 for(const p of [a,b])assert.ok(!p.shipless&&p.jobs.open['drift.things'])
})
test('an old shared completion reconnects to the next chapter without another payout',()=>{
 const s=fresh(),p=s.world.add('a','Rowan')
 s.world.remove(p)
 p.jobs.open={};p.jobs.track='';p.jobs.done={'shanty.morning':1,'shanty.cut':1,'still.witness':1,'still.boat':1}
 const wood=p.goods.wood
 s.world.add('a','Rowan')
 assert.ok(!p.shipless&&p.jobs.open['drift.things'])
 assert.equal(p.goods.wood,wood)
})
test('a parked cart sets both wheels on the bank and turns its solid with it',()=>{
 const {world}=fresh(),s=[...siteById.values()].find(o=>o.settle?.id===startPlace)
 const cart=s.settle.props.find(o=>o.type==='cart')
 const wheel=x=>{
  const q=toWorld(s,cart.x+x*Math.cos(cart.a),cart.z-x*Math.sin(cart.a))
  return world.atlas.height(q.x,q.z)
 }
 assert.ok(Math.abs(wheel(.82)-wheel(-.82))<.15)
 assert.equal(s.solids.find(o=>o._prop===cart).a,cart.a)
})
test('the guide follows a moving speaker and gives metres until close enough to speak',()=>{
 const s=fresh(),p=s.world.add('a','Rowan')
 p.jobs.open['shanty.morning'].s=1
 const e=readJob('shanty.morning',p.jobs),to=stepTarget(e,s.w.time,s.w,p.id)
 s.stand(p,to)
 const live=new Map([[to.personKey,{x:to.x+4,z:to.z}]])
 const line=guideLine(e,p,s.w,live)
 assert.equal(line.target.x,to.x+4)
 assert.match(line.text,/4 m/)
 p.travel.x+=2
 assert.match(guideLine(e,p,s.w,live).text,/Here/)
 // Stopped for a greeting well away from the scheduled position.
 p.travel.x=to.x+9
 live.set(to.personKey,{x:to.x+10,z:to.z})
 assert.match(guideLine(e,p,s.w,live).text,/Here/)
 p.travel.swim=true
 assert.doesNotMatch(guideLine(e,p,s.w,live).text,/Here/)
})

test('at night the job points to the door of a sleeping keeper and lets a caller knock',()=>{
 const s=fresh(),p=s.world.add('a','Rowan'),id='oak.stone'
 s.w.time=2010
 p.jobs.open={[id]:{s:1,b:[],n:0}}
 const e=readJob(id,p.jobs),t=stepTarget(e,s.w.time,s.w,p.id)
 assert.ok(t.hidden)
 s.stand(p,t)
 assert.match(guideLine(e,p,s.w).text,/Knock for Linden Vay/)
 s.world.action(p,{type:'job',op:'step',id,rev:p.jobs.rev})
 assert.equal(readJob(id,p.jobs).step.do,'find')
 s.w.time=660
 assert.match(guideLine(e,p,s.w).text,/Talk to Linden Vay/)
})

test('paying and going to the judge lead to the same four slavers and keep both decisions',()=>{
 const s=fresh(),a=s.world.add('a','Rowan'),b=s.world.add('b','Iris'),id='drift.things'
 a.kin=[b.id];b.kin=[a.id]
 for(const [i,p] of [a,b].entries()){
  p.jobs.open={[id]:{s:3,b:[i],n:0}}
  s.stand(p,stepTarget(readJob(id,p.jobs),s.w.time,s.w,p.id))
 }
 tickJobs(s.world)
 const band=s.w.province.enemies.filter(e=>e.jobSpawn?.jobId===id)
 assert.equal(band.length,4)
 for(const e of band)onJobClearKill(s.world,b,e)
 for(const [i,p] of [a,b].entries()){
  assert.equal(readJob(id,p.jobs).step.who,'the-pound.tam')
  assert.deepEqual(p.jobs.open[id].b,[i])
 }
})

test('finishing a tracked side job puts the open story back on the compass',()=>{
 const s=fresh(),p=s.world.add('a','Rowan'),id='still.smoke'
 p.jobs.open[id]={s:0,b:[],n:0}
 p.jobs.track=id
 s.w.province.holds=[{owner:p.id}]
 tickJobs(s.world)
 assert.ok(p.jobs.done[id])
 assert.equal(p.jobs.track,'shanty.morning')
})

test('a roper who stops to speak can still take the grease when his rounds move on',()=>{
 const s=fresh(),p=s.world.add('a','Rowan'),id='west-arm-ferry.tallow-sheaves',key='west-arm-ferry.oss'
 const pos=t=>stepTarget(readJob(id,p.jobs),t,s.w,p.id)
 const here=pos(832)
 s.w.time=850
 assert.ok(distance(here,pos(s.w.time))>5.5)
 s.stand(p,here)
 s.w.province.justice.stops={[key]:{at:832,resume:832,until:855,by:p.id}}
 const act=op=>s.world.action(p,{type:'job',op,id,rev:p.jobs.rev})
 act('accept')
 assert.ok(p.jobs.open[id])
 p.goods.grease=1
 act('step')
 assert.equal(p.jobs.open[id].s,1)
})

test('the bear and handler stay clear of the freed captive at the ice house',()=>{
 const s=fresh(),p=s.world.add('a','Rowan'),id='drift.things'
 p.jobs.done={'still.boat':1,'oak.stone':1}
 p.jobs.open={[id]:{s:4,n:0,b:[0]}}
 const rescue=stepTarget(readJob(id,p.jobs),s.w.time,s.w,p.id)
 s.stand(p,rescue)
 assert.ok(distance(dens.pound,rescue)>dens.pound.r+15)
 for(let i=0;i<30;i++)s.world.tick()
 assert.ok(s.w.province.enemies.some(e=>e.handler==='pound'))
 s.world.action(p,{type:'job',op:'step',id,rev:p.jobs.rev})
 assert.ok(p.jobs.open['bell.blood'])
})

test('recruiters do not double when companions approach by different paths or return with different counts',()=>{
 const s=fresh(),a=s.world.add('a','Rowan'),b=s.world.add('b','Iris'),id='cairn.brothers'
 a.kin=[b.id];b.kin=[a.id]
 for(const p of [a,b]){
  p.jobs.open={[id]:{s:2,b:[],n:0}}
  p.jobs.track=id
  s.stand(p,stepTarget(readJob(id,p.jobs),s.w.time,s.w,p.id))
 }
 const camp=()=>s.w.province.enemies.filter(e=>e.jobSpawn?.jobId===id&&e.hp>0)
 // One is at the far end of the hall. Both are in range of the camp.
 b.travel.z+=97
 tickJobs(s.world)
 assert.equal(camp().length,4)
 // On return one sailor has killed three, the other one.
 for(const p of [a,b])p.travel.z+=220
 tickJobs(s.world)
 assert.equal(camp().length,0)
 a.travel.z-=220;b.travel.z-=317
 a.jobs.open[id].n=3;b.jobs.open[id].n=1
 tickJobs(s.world)
 assert.equal(camp().length,3)
 for(let i=0;i<3;i++){
  const e=camp()[0]
  e.hp=0
  onJobClearKill(s.world,b,e)
  tickJobs(s.world)
  assert.equal(camp().length,2-i)
 }
 for(const p of [a,b])assert.equal(p.jobs.track,'thorn.oars')
})

test('Pip’s room follows his day and the fire sends a newcomer for timber first',()=>{
 const s=fresh(),p=s.world.add('a','Rowan'),id='shanty.morning'
 p.jobs.open[id].s=1
 s.w.time=120
 const e=readJob(id,p.jobs),pip=stepTarget(e,s.w.time,s.w,p.id)
 assert.match(guideLine(e,p,s.w).text,/smokehouse/i)
 const away=new Map([[pip.personKey,{x:pip.x+14,z:pip.z}]])
 assert.doesNotMatch(guideLine(e,p,s.w,away).text,/smokehouse/i)
 s.w.time=720
 assert.doesNotMatch(guideLine(e,p,s.w).text,/smokehouse/i)
 p.jobs.open[id].s=2
 const fire=readJob(id,p.jobs)
 assert.match(guideLine(fire,p,s.w).text,/axe.*split.*4 timber/)
 p.goods.wood=4
 assert.match(guideLine(fire,p,s.w).text,/fire for Annis/i)
})

test('the first camp keeps its bearing inside the fight radius but the fight still counts',()=>{
 const s=fresh(),p=s.world.add('a','Rowan'),id='shanty.cut'
 p.jobs.open[id]={s:0,b:[],n:2}
 const e=readJob(id,p.jobs),target=stepTarget(e,s.w.time,s.w,p.id)
 const from=(dx,dz)=>{
  s.stand(p,{x:target.x+dx,z:target.z+dz})
  return guideLine(e,p,s.w)
 }
 const ridge=from(-32,0)
 assert.equal(ridge.spot.here,true)
 assert.equal(ridge.spot.camp,'Camp 32 m east')
 assert.match(ridge.text,/2\/3.*Camp 32 m east/)
 assert.match(from(0,23).text,/Camp 23 m north/)
 assert.match(from(0,1).text,/Here/)
 assert.match(from(0,400).text,/Big Cut.*400 m/)
})

test('stepping off the Shanty Bay landing stops at the canoe and E still boards it',()=>{
 const {world,w}=fresh(),p=world.add('a','Rowan'),q=p.travel,v=w.province,id=ownId(p),b=v.skiffs[id]
 for(let i=0;i<28;i++){
  const {x,z}=spotOn(b,0,-2.1+i*.1)
  if(!walkable(world.atlas,q,x,z,v))break
 }
 assert.ok(q.swim&&distance(q,b)>.9&&distance(q,b)<1.2)
 assert.ok(reachable(b,q))
 world.action(p,{type:'skiff',op:'take',id})
 assert.equal(p.travel.row,id)
})

test('Lew shows the price before the choice and leaves the judge open to a short purse',()=>{
 const s=fresh(),id='drift.things'
 for(const [i,gold] of [7.6,12].entries()){
  const p=s.world.add(i?'a':'b',i?'Rowan':'Iris')
  p.gold=gold
  p.jobs.open={[id]:{s:1,b:[],n:0}}
  const page=()=>readJob(id,p.jobs)
  const send=choice=>{
   const {atlas}=s.world
   attend(district(atlas,atlas.ports.find(port=>port.id==='drift')),s.w.time,'',s.w.province.justice)
   s.stand(p,stepTarget(page(),s.w.time,s.w,p.id))
   s.world.action(p,{type:'job',op:'step',id,rev:p.jobs.rev,choice})
  }
  const price=page().step.options[0].cost
  send(0)
  if(!i){
   assert.equal(page().step.do,'choose','cannot be left owing money')
   assert.match(s.last(p),/44 silver/)
   send(1)
   assert.equal(page().step.who,'drift.court')
  }else{
   assert.equal(p.gold,0)
   assert.equal(page().step.who,'drift.market')
  }
  assert.deepEqual(price,{gold:12})
  send()
  assert.equal(page().step.do,'clear')
  assert.equal(p.gold,i?3:gold)
 }
})

test('a hunter returning to the Pound can still see where the camp is inside the fight radius',()=>{
 const s=fresh(),p=s.world.add('a','Rowan'),id='drift.things'
 p.jobs.open[id]={s:3,b:[1],n:1}
 const e=readJob(id,p.jobs),target=stepTarget(e,s.w.time,s.w,p.id)
 s.stand(p,{x:target.x-32,z:target.z})
 const clue=guideLine(e,p,s.w)
 assert.equal(clue.spot.here,true)
 assert.match(clue.text,/1\/4.*Camp 32 m east/)
})
