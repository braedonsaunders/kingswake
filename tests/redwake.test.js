import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {tickCards} from '../server/cards.js'
import {fogAt} from '../shared/fog.js'
import {think} from '../shared/cards.js'
import {tickJobs} from '../server/jobs.js'
import {matches} from '../src/chartIndex.js'
import {tickWaypoints} from '../server/waypoint.js'
import {tendHouse} from '../server/redwake.js'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import {siteById,markAt,siteFloor} from '../shared/sites.js'
import {orders,rankOf} from '../shared/orders.js'
import {resolvePerson,stepTarget,ready,readJob,jobById} from '../shared/jobs.js'
import {house,housePose,moorings} from '../shared/driftingHouse.js'
import {castsNear,castPeople} from '../shared/population.js'
import {movingToWorld,syncMovingSiteRide,reconnectOnMovingSite} from '../shared/movingSites.js'
import {reserveAt} from '../shared/reserves.js'
import {lanes} from '../shared/lanes.js'
import {ways} from '../shared/galleyWays.js'
import {iceClock,bearingIce} from '../shared/ice.js'
import {yearStartFor} from '../shared/season.js'
import {plot,range} from '../shared/navy.js'
import {tickSkiffs} from '../server/skiffs.js'
import {launch} from '../shared/skiffs.js'

function match(world,p){
 const play=a=>world.action(p,{type:'cards',...a})
 play({op:'sit',rival:'elm'})
 const t=world.tables?.get(p.id)
 assert.ok(t,'Annis deals')
 for(let i=0;i<500&&!t.m.over;i++){
  if(!t.m.turn){
   const a=think(t.m,0,.6,()=>.4,4)
   play(a?{op:'play',u:a.u,w:a.w}:{op:'enough'})
  }
  world.w.time+=1
  tickCards(world)
 }
 assert.ok(t.m.over&&!t.m.over.left)
}
const crew=orders.redwake,site=siteById.get(house)
function fixture(count,winter){
 const world=new World(),{w,atlas}=world
 w.time=1600
 const date=month=>{
  w.yearStart=yearStartFor(w.time,month,8)
  iceClock(atlas,w,plot)
  tendHouse(world)
 }
 date(winter?1:7)
 for(const port of atlas.ports)attend(district(atlas,port),w.time)
 const party=['Wren','Pike'].slice(0,count).map(name=>world.add(name.toLowerCase(),name))
 if(count===2)w.clans=[{id:++w.serial,name:'Needles',lead:party[0].id,with:party.map(p=>p.id),asked:[]}]
 const act=(p,id,op,choice)=>world.action(p,{type:'job',op,id,rev:p.jobs.rev,choice})
 for(const p of party){
  act(p,'redwake','joinOrder')
  p.ship.active=false;p.atYard=false;p.district=''
 }
 const target=(p,id)=>stepTarget(readJob(id,p.jobs),w.time,w,p.id)
 function at(p,id,extra={}){
  const who=(readJob(id,p.jobs).step?.who||jobById(id).giver)?.split('.')[0]
  const port=atlas.ports.find(port=>port.id===who)
  if(port)attend(district(atlas,port),w.time)
  const pos=target(p,id)
  assert.ok(pos&&!pos.hidden,id+' can be found')
  const {x,z}=pos,y=pos.y??Math.max(atlas.height(x,z),siteFloor(x,z,2,1,w.time,w.province.sites.state))
  p.travel={x,z,y,steps:0,yaw:0,...extra}
  syncMovingSiteRide(p.travel,w.time,w.province.sites.state)
 }
 function tick(){
  w.time=Math.round((w.time+.1)*10)/10
  tickJobs(world)
 }
 return {world,w,date,party,act,target,at,tick}
}

for(const count of [1,2])for(const winter of [false,true])for(const path of [0,1]){
 test('Redwake · '+count+' aboard · '+(winter?'ice':'water')+' · choice '+path,()=>{
  const {world,w,party,act,at,tick,target}=fixture(count,winter),[first,mate]=party
  for(const id of [...crew.quests,...crew.contacts]){
   for(const p of party){
    assert.ok(ready(jobById(id),p.jobs),id)
    at(p,id)
    act(p,id,p===first?'accept':'join')
    assert.ok(p.jobs.open[id],id+' signed')
   }
   const current=p=>readJob(id,p.jobs)
   for(let i=0;i<20&&!first.jobs.done[id];i++){
    const {index,step}=current(first)
    if(step.ice&&winter)tick()
    const now=current(first).step,k=now.trick
    if(step.ice){const m=target(first,id);assert.equal(!!now.frozen,bearingIce(world.atlas,m.x,m.z),k)}
    if(!k){
     if(id==='red.funeral'&&!index)assert.match(now.text,path?/shirt/:/honesty/)
     if(!now.afloat)for(const p of party)at(p,id)
     for(const p of party)if(current(p).index===index&&!p.jobs.done[id])act(p,id,'step',path)
    }else{
     act(first,id,'step')
     assert.equal(current(first).index,index,'no journal bypass')
     const row=!now.frozen&&['stroke','lid','picket'].includes(k)
     for(const p of party){
      p.tool='hands'
      at(p,id,{posture:['wax','seal','dip','catch','seam','bung','scuttle','pennant','smear'].includes(k)?2:['inspect','shoes','papers','lift'].includes(k)?0:1})
      if(row){
       const q=p.travel
       q.row='punt'+first.id;q.seat=p===first?0:1
       ;(w.province.skiffs??={})[q.row]={...launch(q.x,q.z,0),of:first.id}
      }
      if(['dip','well','halyard','warp','sock','scuttle','oar','pennant'].includes(k)&&!now.frozen)Object.assign(p.travel,{swim:true,depth:k==='scuttle'?0:1})
      if(['ports','muster','resin','burn'].includes(k))p.tool='lantern'
      if(k==='annis'){p.travel.y=1.7;match(world,p)}
      if(k==='duel'||k==='bind'){
       p.tool='sword'
       world.action(p,{type:'expedition',op:'move',...p.travel,pitch:0,guard:true,tool:'sword'})
      }
      if(k==='sheets'&&p===mate){p.travel.x+=6;p.tool='lantern'}
     }

     if(k==='oar')while((fogAt(w.time,632,1795).inside)<.4)w.time++
     for(let j=0;j<170&&party.some(p=>!p.jobs.done[id]&&current(p).index===index);j++){
      for(const p of party)if(k==='stroke'&&w.time%7<4)p.travel.x+=.04
      if(k==='well'&&winter&&w.province.breathing?.length)for(const p of party)Object.assign(p.travel,{swim:true,depth:1})
      if(k==='scuttle'&&!now.frozen)for(const p of party)if(p.travel.rung)p.travel.y=1
      tick()
     }
    }
    for(const p of party)assert.ok(p.jobs.done[id]||current(p).index===index+1,id+' '+(k||now.do)+' '+index+' '+p.name)
   }
   for(const p of party)assert.ok(p.jobs.done[id],id)
  }
  for(const p of party){
   assert.equal(rankOf(p,'redwake'),5)
   assert.equal(p.jobs.orders.redwake.standing,21)
   assert.equal(p.ship.officers.boarding.origin,'Redwake')
   assert.ok(p.keeps.includes('red-lining')&&p.gear.cloak>=2)
   for(const [key,ends] of Object.entries({measure:['finger','water'],wake:['lost','grave'],late:['truth','lie'],fees:['tools','both'],funeral:['wrestle','tip'],well:['shelter','witness'],rate:['rate','chest'],pine:['pine','own'],captain:['block','warp'],widow:['nan','passage'],decline:['refuse','disarm'],mist:['fog','steel'],black:['books','surety']}))
    assert.equal(p.jobs.done['red.'+key].e,ends[path])
  }
 })
}

test('One lake berth for early and late hands, on the chart, aboard and after resuming',()=>{
 const {world,w,party:[a,b],date}=fixture(2,false),state=w.province.sites.state
 const changes=w.province.jobs.changes
 b.jobs.orders.redwake.standing=13
 for(const i of [0,1,2]){
  const here=housePose(w.time,state),foot=movingToWorld(0,5,here)
  assert.ok(range(here,moorings[i])<9)
  const found=matches({p:a,w,players:[]},world.atlas.ports,here,'drifting house').find(o=>o.key==='s.'+house)
  assert.ok(found&&range(found,here)<.01)
  if(!i)world.action(a,{type:'waypoint',op:'set',...found,track:'site',id:house})
  tickWaypoints(world)
  assert.ok(a.waypoint&&range(a.waypoint,here)<.01)
  assert.ok(castsNear(world.atlas,here,80,w).find(c=>c.id===house))
  const people=castPeople(world,here,80,true)
  const clerk=people.find(o=>o.key===house+'.hem')
  const mark=markAt(site,site.marks.find(m=>m.id==='hem'),w.time,w)
  assert.ok(clerk&&range(mark,clerk)<.1)
  for(const p of [a,b]){
   const goal=stepTarget(readJob('red.measure',p.jobs),w.time,w,p.id)
   assert.ok(range(goal,mark)<.05)
  }
  a.travel={...foot,y:here.y+.94}
  assert.ok(syncMovingSiteRide(a.travel,w.time,state))
  const saved=structuredClone(a.travel)
  if(i<2)changes[i?'red.captain':'red.funeral']={place:house}
  tendHouse(world)
  assert.equal(state.redBerth||0,i,'wait for the visitor')
  a.travel={x:20000,z:500}
  date(1)
  assert.ok(bearingIce(world.atlas,here.x,here.z))
  assert.deepEqual(housePose(w.time,state),housePose(w.time+800,state))
  assert.equal(state.redBerth||0,i,'wait for a thaw')
  w.province.skiffs={punt:{tied:{site:house}}}
  date(7)
  assert.equal(state.redBerth||0,i,'wait for the punt')
  delete w.province.skiffs.punt
  tendHouse(world)
  assert.ok(reconnectOnMovingSite(saved,w.time+1,state))
  assert.ok(range(saved,housePose(w.time+1,state))<6)
 }
})

test('All three anchor sweeps clear the reserve and both shipping networks',()=>{
 const {atlas}=new World()
 for(const {x,z} of moorings){
  for(let i=-24;i<=24;i+=4)for(let j=-24;j<=24;j+=4){
   assert.ok(!reserveAt(x+i,z+j))
   assert.ok(atlas.height(x+i,z+j)<-3)
  }
  function check(path,n,scale){
   for(let i=n;i<path.length;i+=n){
    const a=path[i-n]/scale,b=path[i-n+1]/scale,dx=path[i]/scale-a,dz=path[i+1]/scale-b
    const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)))
    assert.ok(Math.hypot(x-a-t*dx,z-b-t*dz)>140)
   }
  }
  for(const [,,path] of lanes)check(path,2,1)
  for(const section of Object.values(ways))for(const [,path] of section)check(path,3,10)
 }
})

test('Nan’s first customer cannot be followed in daylight or standing in plain view',()=>{
 const {w,act,at,tick,party:[p]}=fixture(1,false),id='red.sole'
 at(p,id);act(p,id,'accept');at(p,id,{posture:1})
 w.time=690
 for(let i=0;i<80;i++)tick()
 assert.equal(p.jobs.open[id].s,0)
 w.time=1610;p.travel.posture=0
 for(let i=0;i<18;i++)tick()
 assert.ok(p.jobs.open[id].held>w.time)
 assert.ok(resolvePerson(house+'.patch','',w.time,false,w).hidden)
})

test('A thaw changes the passage in the saved book, never the passenger’s choice',()=>{
 const {world,w,date,at,tick,party:[p]}=fixture(1,false),id='red.measure'
 p.jobs.done['red.sole']=1
 p.jobs.open[id]={s:2,b:[0],t:w.time,n:0}
 at(p,id,{row:'punt',seat:0})
 w.province.skiffs={punt:{...launch(p.travel.x,p.travel.z,0),of:p.id,tied:{site:house,lx:-7.6,lz:1}}}
 for(let i=0;i<80;i++)tick()
 assert.equal(readJob(id,p.jobs).index,2,'a tied boat cannot take the passenger through')
 date(1);tick()
 assert.equal(readJob(id,p.jobs).step.frozen,true)
 const copy=new World(JSON.parse(JSON.stringify(world.save()))),rowan=copy.add('wren','Wren')
 assert.equal(readJob(id,rowan.jobs).step.frozen,true)
 copy.w.yearStart=yearStartFor(copy.w.time,7,8)
 iceClock(copy.atlas,copy.w,plot)
 tendHouse(copy)
 tickJobs(copy)
 const open=readJob(id,rowan.jobs)
 assert.ok(!open.step.frozen)
 assert.equal(open.step.trick,'lid')
 assert.equal(open.index,2)
 assert.deepEqual(open.record.b,[0])
})

function bout(count=1){
 const f=fixture(count,true)
 for(const p of f.party){
  p.jobs.orders.redwake.standing=15
  for(const id of crew.quests.slice(0,15))p.jobs.done[id]={b:[]}
  const id='red.decline'
  f.at(p,id);f.act(p,id,'accept')
  f.at(p,id);f.act(p,id,'step',1)
  f.at(p,id)
  assert.equal(readJob(id,p.jobs).step.trick,'duel')
 }
 return f
}
test('Patch · surrender closes the fight even mid-cut and is personal across a save',()=>{
 const id='red.decline',{world,party:[p,mate],act,tick}=bout(2)
 world.action(p,{type:'expedition',op:'move',...p.travel,pitch:0,tool:'sword'})
 world.action(p,{type:'expedition',op:'attack'})
 act(p,id,'surrender')
 for(let i=0;i<100;i++)tick()
 assert.equal(readJob(id,mate.jobs).step.trick,'duel')
 const saved=new World(world.save()),back=saved.add('wren','Wren')
 const step=readJob(id,back.jobs).step
 assert.equal(step.options.length,1)
 assert.equal(step.options[0].end,'yield')
 act(p,id,'step',1)
 assert.equal(p.jobs.open[id].s,2)
 act(p,id,'step',0)
 assert.equal(p.jobs.done[id].e,'yield')
})
test('Patch · losing three exchanges always stops alive',()=>{
 const id='red.decline',{party:[p],tick}=bout()
 p.tool='sword'
 for(let i=0;i<110;i++)tick()
 assert.equal(readJob(id,p.jobs).step.options.length,1)
 assert.equal(readJob(id,p.jobs).step.options[0].end,'yield')
})
test('Patch · only the second distinct, deliberate decision can kill. Nan remembers even after an earlier truth',()=>{
 const id='red.decline',{world,party:[p],tick,act}=bout()
 world.action(p,{type:'expedition',op:'move',...p.travel,pitch:0,tool:'sword',guard:true})
 for(let i=0;i<70;i++)tick()
 assert.equal(p.jobs.open[id].guards,2)
 act(p,id,'step',2)
 assert.match(readJob(id,p.jobs).step.options[1].say,/Kill Patch/)
 act(p,id,'step',1)
 assert.ok(p.jobs.open[id],'repeated input cannot finish')
 for(let i=0;i<16;i++)tick()
 act(p,id,'step',1)
 assert.equal(p.jobs.done[id].e,'dead')
 p.jobs.open['red.home']={s:3,b:[]}
 p.jobs.done['red.late']={e:'truth'}
 assert.match(readJob('red.home',p.jobs).step.text,/table stands level/)
})
test('A false order in my own name carries the stated fine and suspends only my watch',()=>{
 const {party:[p],act,at}=fixture(1,false),id='red.pine'
 act(p,'cutwardens','joinOrder')
 p.jobs.orders.redwake.standing=10
 for(const j of crew.quests.slice(0,10))p.jobs.done[j]={b:[]}
 at(p,id);act(p,id,'accept');at(p,id)
 assert.match(readJob(id,p.jobs).step.text,/240 silver.*600 silver/)
 act(p,id,'step',1)
 assert.equal(p.justice.towns.salt.fine,24)
 assert.equal(p.jobs.orders.cutwardens.state,'expelled')
 assert.equal(rankOf(p,'redwake'),3)
})

test('A late arrival cannot inherit a contract on Patch or the other player’s lethal decision',()=>{
 const {party:[a,b],act,at}=bout(2),id='red.decline'
 act(b,id,'abandon')
 at(b,id)
 act(b,id,'join')
 assert.deepEqual(b.jobs.open[id].b,[])
 assert.equal(readJob(id,b.jobs).step.who,house+'.hem')
 assert.equal(readJob(id,a.jobs).step.trick,'duel')
})

test('The covered berth bails a Diver dry. Clearing the Pines gives it up.',()=>{
 const {world,w,party:[p]}=fixture(1,false)
 const pos=movingToWorld(7.6,1,housePose(w.time,w.province.sites.state))
 const skiff=launch(pos.x,pos.z,0)
 w.province.skiffs={punt:skiff}
 p.travel={...pos,y:-.5,steps:0,row:'punt',seat:0}
 p.jobs.orders.redwake.standing=8
 world.action(p,{type:'skiff',op:'tie'})
 skiff.bilge=55
 tickSkiffs(world)
 assert.ok(skiff.tied?.covered)
 assert.equal(skiff.bilge,0)
 p.jobs.done['red.table']={e:'confess'}
 tickSkiffs(world)
 assert.ok(!skiff.tied.covered)
})
