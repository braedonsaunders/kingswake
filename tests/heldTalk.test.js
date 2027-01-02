// A person you are speaking to stays where you see them, on the server too.
import test from 'node:test'
import {registerHooks} from 'node:module'
import {sailing} from '../shared/navy.js'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {gangway} from '../shared/gangway.js'
import {walkable} from '../shared/lakeside.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
import {townKey} from '../shared/citizens.js'
import {readJob,stepTarget,locateJob} from '../shared/jobs.js'
import {createJobs} from '../src/jobs.js'
import {peopleNear} from '../server/citizens.js'

test('an action finds somebody held in talk where they stopped, not where their round would be',()=>{
 const w=new World(),p=w.add('one','Marin'),port=w.atlas.ports.find(o=>o.id==='west'),d=district(w.atlas,port)
 p.travel={...d.spawn};p.district='west'
 const law=w.w.province.justice,place=t=>{attend(d,t,'',law);return d.npc.map(n=>({x:n.x,z:n.z,walk:n.walk}))}
 // Somebody who is under way now and would be well out of reach in a while.
 let i=-1,t=0
 for(t=200;t<2600&&i<0;t+=5){const a=place(t),b=place(t+12);i=a.findIndex((n,j)=>n.walk&&Math.hypot(b[j].x-n.x,b[j].z-n.z)>7)}
 assert.ok(i>=0);t-=5
 const was=place(t)[i]
 law.stops={[townKey('west',i)]:{at:t,until:t+20,resume:t,a:0}}
 w.w.time=t+12
 w.action(p,{type:'prefs',autoRefill:true});w.action(p,{type:'sign'})
 const n=d.npc[i]
 assert.ok(Math.hypot(n.x-was.x,n.z-was.z)<.3,'moved '+Math.hypot(n.x-was.x,n.z-was.z))
})

test('Tam can finish his answer where he took cover after the fourth slaver fell',()=>{
 const world=new World(),p=world.add('one','Sailor'),{w}=world
 w.time=5291
 p.district=''
 const id='drift.things',key='the-pound.tam'
 p.jobs.open[id]={s:4,b:[0],n:0}
 const entry=readJob(id,p.jobs)
 const home=stepTarget(entry,w.time,w,p.id)
 assert.equal(home.personKey,key)
 w.province.casualties??={}
 w.province.casualties[key]={hit:w.time-6,alarm:w.time+4,ox:home.x,oz:home.z,dx:2.65,dz:-6.7,face:0}
 const tam=peopleNear(world,home,20).find(o=>o.key===key)
 p.travel={x:tam.x,z:tam.z,y:tam.y,yaw:0,pitch:0,steps:0}
 assert.ok(!locateJob(entry,p,w.time,w).here)
 world.action(p,{type:'justice',op:'greet',key})
 assert.equal(w.province.justice.stops[key]?.by,p.id)
 w.time+=2.5
 assert.ok(locateJob(entry,p,w.time,w).here)
 assert.ok(!locateJob(entry,{...p,id:p.id+1},w.time,w).here)
 assert.ok(!locateJob(entry,p,w.time+5,w).here)
 w.time+=1.1
 world.action(p,{type:'justice',op:'greet',key})
 w.time+=3
 assert.ok(locateJob(entry,p,w.time,w).here)
 world.action(p,{type:'job',op:'step',id,rev:p.jobs.rev})
 assert.ok(p.jobs.done[id])
})

test('the active West speaker opens the quest empty-handed or with a cutlass, with other topics still available',()=>{
 const world=new World(),p=world.add('one','Sailor'),{w}=world
 const g={w,p},api={chart:()=>world.atlas}
 let page
 api.converse=(site,mark)=>{page=mark.talk}
 const jobs=createJobs(g,api)
 for(const [id,s,ref] of [
  ['shanty.cut',2,'big-cut.dorn'],['oak.stone',0,'oak.court'],['oak.stone',1,'listening-stone.linden'],
  ['drift.things',0,'drift.market'],['drift.things',4,'the-pound.tam'],['bell.blood',0,'bell.court'],
  ['bell.blood',1,'bell.local'],['cairn.brothers',0,'cairn.market'],['cairn.brothers',1,'cairn.court']
 ]){
  const [place,who]=ref.split('.')
  p.jobs.track=id
  p.jobs.open={[id]:{s,b:[0],n:0}}
  const e=readJob(id,p.jobs)
  assert.equal(e.step.who,ref)
  for(const tool of ['hands','sword']){
   p.tool=tool
   page=null
   const [answer]=jobs.conversations(place,who,null,()=>{})
   assert.ok(answer?.current,ref)
   answer.run()
   assert.equal(page.nodes.first.text,e.step.text)
   assert.ok(page.nodes.first.choices.some(c=>c.more))
  }
 }
})

test('on Haddo the compass leads back to the anchored skiff while the chart keeps Kit',()=>{
 const world=new World(),p=world.add('one','Marin'),{w}=world,id='still.witness'
 p.jobs.open={[id]:{s:0,b:[],n:0}};p.jobs.track=id
 p.travel={x:-33524,y:15,z:2684,yaw:0}
 Object.assign(p.ship,{active:true,anchor:true,hull:'skiff',x:-33564,z:2675})
 const g={p,w,walker:p.travel},jobs=createJobs(g,{chart:()=>world.atlas})
 const pin=jobs.pin()
 assert.equal(jobs.guide().target.x,p.ship.x)
 assert.match(jobs.guide().text,/skiff.*Still Water/i)
 assert.notEqual(pin.x,p.ship.x)
 g.walker=p.travel=null
 assert.match(jobs.guide().text,/Kit Gannet/)
 assert.equal(jobs.guide().target.x,pin.x)
 g.walker=p.travel={x:p.ship.x,z:p.ship.z,row:'own.1'}
 assert.match(jobs.guide().text,/Kit Gannet/)
})

test('both Still Water finds keep the task and reach on the helm until the rail prompt takes over',()=>{
 const world=new World(),p=world.add('one','Marin'),{w}=world
 p.travel=null;p.ship.active=true
 const jobs=createJobs({p,w},{chart:()=>world.atlas})
 for(const [id,s,label] of [['still.witness',2,/cut net/],['still.colours',1,/pot/]]){
  p.jobs.open={[id]:{s,b:[],n:0}};p.jobs.track=id
  const {x,z}=jobs.pin()
  Object.assign(p.ship,{x,z:z+12})
  assert.match(jobs.pin().name,label)
  assert.match(jobs.pin().tip,/6 m/)
  assert.ok(!jobs.rail())
  p.ship.z=z+5
  assert.match(jobs.rail().text,label)
  assert.equal(jobs.pin().tip,'')
 }
})

test('beside a plank Here means the wreck bidder has the prompt, not the boat',()=>{
 const world=new World(),p=world.add('one','Marin'),{w}=world,id='drift.things'
 p.jobs.open={[id]:{s:0,b:[],n:0}};p.jobs.track=id
 const g={p,w},jobs=createJobs(g,{chart:()=>world.atlas})
 const {x,z,personKey}=jobs.guide().spot.target
 assert.match(personKey,/^town\.drift\./)
 g.walker=p.travel={x,z:z-1,yaw:0}
 assert.match(jobs.guide(null,null).text,/Turn around/)
 p.travel.yaw=Math.PI
 assert.doesNotMatch(jobs.guide(null,null).text,/Here/)
 assert.match(jobs.guide(null,personKey).text,/Here/)
})

test('a cut at the last slaver misses Tam, but a deliberate cut still hurts him',()=>{
 for(const aimed of [false,true]){
  const world=new World(),p=world.add('one','Marin'),{w}=world,id='drift.things'
  w.time=5291
  p.jobs.open[id]={s:4,b:[1],n:0}
  const tam=stepTarget(readJob(id,p.jobs),w.time,w,p.id)
  p.jobs.open[id]={s:3,b:[1],n:3}
  p.district=''
  p.tool='sword'
  p.travel={x:tam.x-.65,z:tam.z+1.05,y:tam.y,yaw:aimed?Math.atan2(.65,1.05):0,pitch:0,steps:0}
  world.tick()
  const slaver=w.province.enemies.find(e=>e.jobSpawn?.jobId===id)
  Object.assign(slaver,{x:p.travel.x,z:p.travel.z-1.95,y:p.travel.y,stun:w.time+5})
  const hp=slaver.hp
  world.action(p,{type:'expedition',op:'attack'})
  for(let i=0;i<4;i++)world.tick()
  assert.equal(!!w.province.casualties?.['the-pound.tam']?.hit,aimed)
  assert.equal(slaver.hp<hp,!aimed)
  assert.equal(!!p.justice?.level,aimed)
 }
})

test('the fir and the first fire stay legible on a through course to Sylhaven',async t=>{
 const hooks=registerHooks({load(url,ctx,next){
  return url.endsWith('.css')?{format:'module',source:'',shortCircuit:true}:next(url,ctx)
 }})
 t.after(()=>hooks.deregister())
 const {hudUI}=await import('../src/navyUI.js')
 const world=new World(),p=world.add('one','Marin'),{w}=world
 p.jobs.track='oak.stone'
 const rec={s:0,n:0,b:[]}
 p.jobs.open={'oak.stone':rec}
 p.jobs.flags=['elf']
 p.travel=null
 Object.assign(p.ship,{active:true,pilot:true,route:[world.atlas.ports.find(o=>o.id==='oak')]})
 const g={p,w},jobs=createJobs(g,{chart:()=>world.atlas})
 assert.match(jobs.crossingHint(),/Tab.*Elven fir/)
 p.ship.ensign='elf'
 assert.match(jobs.crossingHint(),/lamps/)
 Object.assign(p.ship,{x:-30140,z:2540})
 rec.fire={}
 assert.match(jobs.crossingHint(),/Go ashore.*2 timber/)
 assert.ok(p.ship.pilot&&p.ship.route.length)
 const out={},s=p.ship
 hudUI((k,v)=>out[k]=v,s,8,w.time,sailing(s,w.time),s.route[0],null,'Pilot steering  ·  P to cancel',null,'',false,null,100,false,null,null,null,jobs.crossingHint())
 assert.match(out.log,/Pilot steering.*West Bay.*bonfire/)
 g.walker=p.travel={x:p.ship.x,z:p.ship.z,yaw:0}
 p.goods.wood=2
 assert.match(jobs.guide().text,/Press B.*any free ground/)
 assert.equal(jobs.guide().target,null)
 assert.ok(jobs.pin().x!==p.travel.x)
 p.goods.wood=1
 assert.match(jobs.guide().text,/Fell a tree/)
 rec.fire={id:1,...p.travel}
 assert.equal(jobs.crossingHint(),undefined)
 assert.match(jobs.guide().text,/tent|Gather/)
})

test('the pot and the fir lead across the quay to the second plank even with the skiff selected',()=>{
 const world=new World(),a=world.add('one','Marin'),p=world.add('two','Fern'),{w}=world
 const dock=gangway(world.atlas,w.province,p.ship),town=dock.at.D
 assert.ok(dock.at.centre>10)
 const rec={s:1,n:0,b:[]}
 p.jobs.track='still.colours'
 p.jobs.open={'still.colours':rec}
 const g={p,w},jobs=createJobs(g,{chart:()=>world.atlas})
 function follow(to){
  const q=g.walker
  for(let i=0;i<1200;i++){
   const {target}=jobs.guide(town,null)
   const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz)
   if(Math.hypot(to.x-q.x,to.z-q.z)<1)return
   const x=q.x+dx*.1/d,z=q.z+dz*.1/d
   assert.ok(town.ground(x,z)>.5&&walkable(world.atlas,q,x,z,w.province),'blocked at '+JSON.stringify(town.local(x,z)))
   Object.assign(q,{x,z,y:town.ground(x,z)})
  }
  assert.fail('never arrived')
 }
 const at=(x,z)=>g.walker=p.travel={...town.world(x,z),y:town.level(x,z),yaw:0}
 at(0,40)
 follow(dock.foot)
 rec.s=2
 follow(town.world(1.5,3.9))
 w.province.berths=[{...p.ship,owner:p.id}]
 p.ship={...a.ship,hull:'skiff',name:'Thumb Knot'}
 p.jobs.open={'oak.stone':{s:0,n:0,b:[]}}
 p.jobs.track='oak.stone'
 p.jobs.flags=['elf']
 at(0,-6)
 assert.match(jobs.guide(town,null).text,/Daybreak.*Elven fir/)
 follow(dock.foot)
})
