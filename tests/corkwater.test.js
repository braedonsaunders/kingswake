import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {siteById,toWorld,siteFloor} from '../shared/sites.js'
import {reserveAt} from '../shared/reserves.js'
import {villagePoses} from '../shared/villager.js'
import {castPeople} from '../shared/population.js'
import {walkable,nearbyGround} from '../shared/lakeside.js'
import {cutPoint} from '../shared/spells.js'
import {opening,choices} from '../shared/talk.js'
import {giveWay} from '../src/settle/corkwater.js'
import {float,snag} from '../shared/corkLine.js'
import {yearStartFor} from '../shared/season.js'
import {createJobs} from '../src/jobs.js'

const world=new World(),{atlas,w}=world,site=siteById.get('corkwater')
const deck=id=>site.floors.find(f=>f._prop?.id===id)
test('a short drift while reading the net preserves contact only for the same boat and mark',()=>{
 const lake=new World(),p=lake.add('net','Holly'),id='corkwater.line'
 p.jobs.track=id
 p.jobs.open={[id]:{s:1,b:[],n:0}}
 const stage=()=>p.jobs.open[id].s
 const act=op=>lake.action(p,{type:'job',op,id,rev:p.jobs.rev,choice:1})
 for(const [index,point] of [[1,float],[2,snag]]){
  const at=toWorld(site,point.x,point.z)
  p.travel={...at,y:0,row:ownId(p),yaw:0,pitch:0,seat:1}
  const jobs=createJobs({p,w:lake.w,walker:p.travel},{chart:()=>lake.atlas})
  p.travel.z-=4
  assert.match(jobs.offer().text,index===1?/float/:/Nev/)
  p.travel.z-=8
  act('alongside');act('step')
  assert.equal(stage(),index)
  p.travel.z=at.z;act('alongside')
  p.travel.z-=12;p.travel.row='different'
  act('step');assert.equal(stage(),index)
  p.travel.row=ownId(p);lake.w.time+=50
  act('step');assert.equal(stage(),index)
  p.travel.z=at.z;act('alongside')
  p.travel.z-=32;act('step');assert.equal(stage(),index)
  p.travel.z+=20;lake.w.time+=21
  act('step');assert.equal(stage(),index+1)
 }
})
test('Nev has already gone when the canoe comes alongside Sella’s pier',()=>{
 const lake=new World(),p=lake.add('row','Rowan'),id='corkwater.line'
 lake.w.time=1216
 p.travel={x:-35155.6,z:4974.8,y:0,row:ownId(p)}
 const net=toWorld(site,snag.x,snag.z)
 const nev=()=>castPeople(lake,p.travel,145,true).filter(o=>o.key==='corkwater.nev')
 for(const s of [0,1,2,3]){
  p.jobs.open={[id]:{s,b:[]}}
  const cast=nev()
  assert.equal(cast.length,1)
  assert.equal(distance(net,cast[0])<2,s<3)
 }
})
test('The white float rides beside the canoe and the far end stays with Nev',()=>{
 const net={position:{...float},rotation:{y:0},scale:{}}
 const dx=snag.x-float.x,dz=snag.z-float.z
 for(const yaw of [0,.39,1.57,3.14])for(const offset of [-.2,0,.2]){
  const c=Math.cos(yaw),s=Math.sin(yaw),start=toWorld(site,float.x,float.z)
  for(let i=-50;i<=50;i++){
   const x=start.x+offset*c+i*s/10,z=start.z+offset*s-i*c/10
   giveWay(net,site,[{at:{x,z,yaw}}])
   const a=net.rotation.y,p=net.position,k=net.scale.x,q=toWorld(site,p.x,p.z)
   if(Math.abs(i)<=24)assert.ok(Math.abs((q.x-x)*c+(q.z-z)*s)>1.45)
   assert.ok(Math.abs(p.x+k*(dx*Math.cos(a)+dz*Math.sin(a))-snag.x)<1e-6)
   assert.ok(Math.abs(p.z+k*(dz*Math.cos(a)-dx*Math.sin(a))-snag.z)<1e-6)
  }
  assert.deepEqual(net.position,float)
 }
})
test('both stages can be walked and the mouth of the Cut is visible from the long one',()=>{
 for(let x=-68;x<=68;x+=2)for(let z=-68;z<=68;z+=2)assert.ok(!reserveAt(site.x+x,site.z+z))
 for(const [id,start] of [['line',-4],['short',9]]){
  const pier=deck(id),x=pier.x,p=toWorld(site,x,start)
  p.y=atlas.height(p.x,p.z)
  for(let z=start+.1;z<pier._prop.to[1];z+=.1){
   const q=toWorld(site,x,z)
   assert.ok(walkable(atlas,p,q.x,q.z,w.province),id+' blocked at '+z)
   Object.assign(p,q,{y:nearbyGround(atlas,p,q.x,q.z,w.province)})
  }
  assert.ok(Math.abs(p.y-pier.y-site.y)<.02)
  assert.ok(atlas.height(p.x,p.z)<-1)
 }
 const q=toWorld(site,.1,44.8),end=cutPoint(68,2),h=site.y+deck('line').y+1.65
 for(let i=1;i<=600;i++){
  const t=i/600
  assert.ok(atlas.height(q.x+t*(end.x-q.x),q.z+t*(end.z-q.z))<h*(1-t)+1.5*t)
 }
})

test('the families walk up from both jetties on the boards, shelter, and keep a night watch',()=>{
 const visits=new Set(),outside={}
 for(let t=0;t<2400;t++){
  w.time=t
  const folk=castPeople(world,site,68,true)
  for(const p of folk){
   assert.ok(p.y>.05,p.key+' below the surface at '+t)
   const y=siteFloor(p.x,p.z,8)
   if(atlas.height(p.x,p.z)<0){
    assert.ok(Math.abs(p.y-y)<.04,p.key+' off the boards at '+t)
    visits.add(p.key)
   }
  }
  if([580,720,1458,1790].includes(t))outside[t]=[...villagePoses(site,w).values()].filter(p=>!p.hidden&&!p.indoors).length
 }
 assert.ok(visits.has('corkwater.sella')&&visits.has('corkwater.nev'))
 assert.ok(outside[720]>=8&&outside[580]===0)
 assert.ok(outside[1790]>=2&&outside[1790]<outside[1458])
})

test('Sella waits for each question, including a second hearing in another order',()=>{
 const mark=site.marks.find(m=>m.id==='sella'),p={tales:[]}
 w.time=720
 let id=opening(mark.talk,p,w,site,false)
 for(const [key,word] of [['east','turned over'],['chain','lips'],['break','spring'],['rivets','dwarven rivet'],['soldiers','frost'],['chain','lips']]){
  const ask=choices(site,mark,id,p,w,false).find(c=>c.to===key+'0')
  assert.ok(ask,key)
  id=ask.to
  const more=choices(site,mark,id,p,w,false)
  if(more.length===1)id=more[0].to
  assert.ok(mark.talk.nodes[id].line.includes(word))
 }
})

import {readJob,stepTarget} from '../shared/jobs.js'
import {ownId} from '../shared/skiffs.js'
import {distance} from '../shared/rules.js'
import {floatable} from '../shared/flotilla.js'
import {specs} from '../shared/navy.js'

const line='corkwater.line'
test('Sella warns about winter under the recorded handover while the lake is open',async()=>{
 const lake=new World(),p=lake.add('row','Rowan'),w=lake.w
 w.time=720
 p.jobs.open={[line]:{s:5,b:[0],supper:3}}
 p.jobs.track=line
 const e=readJob(line,p.jobs),q=stepTarget(e,w.time,w,p.id)
 p.travel={x:q.x,z:q.z,y:q.y,yaw:0,pitch:0}
 for(const month of [5,1]){
  w.yearStart=yearStartFor(w.time,month,5)
  let page
  const jobs=createJobs({p,w,walker:p.travel},{chart:()=>lake.atlas,converse:(_,mark)=>{page=mark.talk.nodes.first}})
  await jobs.conversations('corkwater','sella').find(o=>o.current).run()
  assert.equal(page.text,e.step.text)
  if(month===5)assert.match(page.tail,/east.*winter/)
  else assert.ok(!page.tail)
 }
})
function step(lake,p,id,choice){
 const e=readJob(id,p.jobs),q=stepTarget(e,lake.w.time,lake.w,p.id)
 p.travel={x:q.x,z:q.z,y:Math.max(0,lake.atlas.height(q.x,q.z)),yaw:0,pitch:0}
 if(id===line&&[1,2].includes(e.index))p.travel.row=ownId(p)
 lake.action(p,{type:'job',op:'step',id,choice,rev:p.jobs.rev})
 assert.ok(p.jobs.done[id]||p.jobs.open[id]?.s===e.index+1,id+' '+e.index)
}
for(const choice of [0,1])test('the family skiff survives the button auction and the link choice '+choice,()=>{
 const a=new World();a.w.shanty.phase='after'
 const p=a.add('row','Rowan')
 a.w.time=720
 const uid=p.ship.uid,wood=17
 p.ship.goods.wood=wood
 p.jobs.open={[line]:{s:0,b:[],n:0}}
 p.jobs.done={'shanty.morning':1,'shanty.cut':1}
 p.jobs.track=line
 step(a,p,line)
 a.action(p,{type:'sky',id:'iron'})
 assert.ok(!p.sawIron)
 step(a,p,line)
 const cast=castPeople(a,p.travel,145,true).filter(q=>q.key==='corkwater.nev')
 assert.equal(cast.length,1)
 assert.ok(distance(cast[0],stepTarget(readJob(line,p.jobs),a.w.time,a.w))<2)
 step(a,p,line,choice)
 step(a,p,line)
 step(a,p,line)
 p.jobs.open[line].supper=3
 step(a,p,line)
 assert.equal(p.ship.hull,'skiff')
 assert.ok(!p.shipless&&p.ship.waiting&&distance(p.ship,site)<67)
 assert.ok(floatable(a.atlas,p.ship,specs(p.ship)))
 assert.ok(a.w.province.skiffs[ownId(p)])
 assert.equal(p.auction.uid,uid)
 const skiff=p.ship.uid
 a.w.time=1458
 a.action(p,{type:'sky',id:'iron'})
 assert.equal(p.sawIron,true)
 a.remove(p)
 const notices=[],b=new World(JSON.parse(JSON.stringify(a.save())),m=>{if(m.type==='notice')notices.push(m.text)})
 const q=b.add('row','Rowan')
 assert.equal(q.sawIron,true)
 assert.deepEqual(q.jobs.done[line].b,[choice])
 assert.equal(q.ship.uid,skiff)
 step(b,q,'haddo.light')
 b.w.time=1710
 step(b,q,'haddo.light')
 b.w.time=720
 step(b,q,'still.witness')
 step(b,q,'still.witness')
 step(b,q,'still.witness')
 assert.ok(q.jobs.open['drift.things'])
 // Resume the auction after the rescue, which has its own co-op tests.
 q.jobs.done['drift.things']=1
 delete q.jobs.open['drift.things']
 q.jobs.open['still.boat']={s:0,n:0,b:[]}
 step(b,q,'still.boat',choice)
 if(choice)step(b,q,'still.boat')
 assert.ok(notices.some(text=>/^Daybreak.*Still Water.*Runner Skiff plans/.test(text)))
 assert.equal(q.ship.uid,uid)
 assert.equal(q.ship.goods.wood,wood)
 assert.equal(q.ships.filter(s=>s.uid===skiff).length,1)
 assert.ok(!q.auction&&q.jobs.open['oak.stone'])
})
import {meeting,visits,roadside,traveller,wizard} from '../shared/rook.js'
import {district} from '../shared/streets.js'

test('Rook follows seven pages, waits until out of sight and leaves only the reader who spoke to him',()=>{
 const lake=new World(),p=lake.add('reed','Reed'),other=lake.add('wit','Wit')
 const g={p,clock:0}
 for(const v of visits){
  const at=roadside(lake.atlas,v),q=p.travel=g.walker={...at,z:at.z+1.5,yaw:0}
  p.jobs.open={};p.jobs.done={}
  assert.equal(meeting(lake.atlas,p,q,5),undefined)
  if(v.step)p.jobs.open[v.job]={s:v.step,n:0,b:[]}
  else p.jobs.done[v.job]={b:[0]}
  const port=lake.atlas.ports.find(t=>t.id===v.place)
  if(port)assert.ok(!district(lake.atlas,port).runner(at.x,at.z),v.place)
  assert.ok(at.y>0&&!reserveAt(at.x,at.z),v.place)
  const [man]=traveller(g,lake.atlas,q,80)
  assert.equal(man.visit,v)
  assert.equal(man.name,wizard)
  const greet={type:'justice',op:'greet',key:man.key}
  q.x+=12;lake.action(p,greet);q.x-=12
  assert.ok(!p.rook?.includes(v.place))
  g.talking=man.key
  lake.action(p,greet)
  assert.equal(traveller(g,lake.atlas,q,80)[0],man)
  assert.ok(p.rook.includes(v.place))
  g.talking=null
  assert.equal(traveller(g,lake.atlas,q,80)[0],man)
  const start={...man.at}
  g.clock+=1.1
  assert.equal(traveller(g,lake.atlas,q,80)[0].at.clip,'walk')
  assert.ok(distance(start,man.at)>.2)
  q.yaw=Math.PI
  assert.equal(traveller(g,lake.atlas,q,80).length,0)
  q.yaw=0
  assert.equal(traveller(g,lake.atlas,q,80).length,0)
  other.jobs=p.jobs
  assert.equal(meeting(lake.atlas,other,q,5).visit,v)
 }
 lake.remove(p)
 const loaded=new World(JSON.parse(JSON.stringify(lake.save())))
 assert.deepEqual(loaded.add('reed','Reed').rook,visits.map(v=>v.place))
})

import {makePeople} from '../src/peopleRegistry.js'

test('the travelling stranger has a title and a story, with no crew equipment to manage',()=>{
 const p={id:1,hp:100,jobs:{done:{[line]:{b:[0]}}}}
 const q={...roadside(atlas,visits[0]),yaw:0}
 q.z+=1.7
 let mark
 const g={p,walker:q,w:world.w,mode:'play',clock:5,converse(s,m){mark=m}}
 const [person]=traveller(g,atlas,q,80)
 const hand={shown:true,greet(){}},one={person,key:person.key,hand,cast:{id:'road'},...person.at}
 g.population={live:new Map([[person.key,one]]),hold(){}}
 const offer=makePeople(g).offer(q)
 assert.ok(offer.text.includes(wizard))
 assert.ok(!offer.person.friend)
 offer.go()
 assert.equal(mark.talk.title,'Traveller')
 assert.match(mark.talk.nodes.first.text,/blister/)
})
