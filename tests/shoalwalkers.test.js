import {yearStartFor} from '../shared/season.js'
import {checkIce} from '../server/ice.js'
import {bearingIce,iceHeight} from '../shared/ice.js'
import {attend} from '../shared/attend.js'
import {district} from '../shared/streets.js'
import {createJobs} from '../src/jobs.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {doWonder} from '../server/wonders.js'
import {markAt,siteById,siteFloor} from '../shared/sites.js'
import {tickJobs} from '../server/jobs.js'
import {contacts,quests} from '../shared/orders/shoalwalkers.js'
import {rankOf} from '../shared/orders.js'
import {readJob,ready,stepTarget,jobById,resolvePerson} from '../shared/jobs.js'
import {bay,nightBoat,piling,sight} from '../shared/shoal.js'
import {rungOf,climb} from '../shared/ladders.js'

function setup(){
 const world=new World(),p=world.add('wax','Wax'),{w}=world
 w.time=600
 const act=(id,op='step',choice)=>world.action(p,{type:'job',op,id,rev:p.jobs.rev,choice})
 const target=id=>stepTarget(readJob(id,p.jobs),w.time,w,p.id)
 function stand(id,over={}){
  const {x,z}=target(id)
  p.travel={x,z,y:world.atlas.height(x,z),yaw:0,steps:0,...over}
 }
 function tick(n){while(n-->0){w.time=Math.round((w.time+.1)*10)/10;tickJobs(world)}}
 function steer(id,speed=0){
  const {x,z}=target(id)
  p.travel=null
  Object.assign(p.ship,{x,z,speed,active:true,yaw:nightBoat(w,w.time).yaw})
 }
 act('shoalwalkers','joinOrder')
 return {world,p,w,act,tick,target,stand,steer}
}
const low={posture:1},diving={swim:true,depth:1.5,y:-2.09}
for(const choice of [0,1])test('Lot Fourteen, twenty-one signings and personal endings, path '+choice,()=>{
 const {p,w,act,tick,stand,steer,world}=setup()
 for(const [i,j] of quests.entries()){
  const {id}=j
  w.time=600
  assert.ok(ready(jobById(id),p.jobs),id)
  if(i<quests.length-1)assert.ok(!ready(jobById(quests[i+1].id),p.jobs))
  stand(id);act(id,'accept')
  const r=p.jobs.open[id]
  assert.ok(r,id)
  const step=()=>readJob(id,p.jobs).step
  for(const [index,s] of j.steps.entries()){
   assert.equal(step()?.trick,s.trick,id+' step '+index);assert.equal(step(),s,id+' step '+index)
   if(s.do==='choose'||s.do==='ask'){
    w.time=600;stand(id);act(id,'step',choice)
    continue
   }
   act(id,'step')
   assert.equal(r.s,index,'No bypass via the journal')
   switch(s.trick){
    case 'stern':case 'bolts':case 'legs':stand(id,diving);tick(15);break
    case 'rope':stand(id,{swim:true,y:-.59});tick(1);break
    case 'lace':{
     const q=p.travel,l=rungOf(w.province,world.atlas,q)
     assert.equal(l.e,'lee')
     climb(q,1.4,l);tick(21)
     assert.ok(q.swim&&!q.rung)
     break
    }
    case 'wake':w.time=1510;steer(id,9);tick(30);break
    case 'shutter':steer(id);tick(70);assert.ok(!p.ship.unlit);break
    case 'quay':steer(id);if(choice)p.ship.x+=80;tick(26);break
    case 'lamp':case 'wheel':case 'scale':case 'pole':{
     stand(id,{y:siteById.get(s.at).y});tick(16)
     assert.equal(r.s,index,'Proximity cannot operate '+s.use)
     const place=siteById.get(s.at),mark=place.marks.find(m=>s.use===s.at+'.'+m.id)
     doWonder(world,p,place,mark,{fail:assert.fail,say(){},tell(){}})
     tick(s.trick==='wheel'?75:2);p.doing=null
     break
    }
    case 'flash':stand(id);p.tool='lantern';tick(10);p.tool='hands';break
    case 'screen':case 'drum':case 'belay':case 'stack':stand(id,low);tick(20);break
    case 'hook':case 'wet':case 'gleam':case 'can':stand(id,diving);tick(96);break
    case 'bend':case 'tow':case 'tail':case 'garden':
     steer(id,({tail:4,garden:4})[s.trick]||0)
     p.ship.ensign='elf';p.ship.yaw=s.trick==='garden'?Math.PI-siteById.get(s.at).yaw:0;tick(25);break
    case 'gate':case 'pocket':case 'launch':case 'mail':
     steer(id);p.ship.yaw=0
     act(id,'hail',s.trick==='gate'?choice:0);tick(1);break
    case 'bid':case 'measure':
     if(s.trick==='bid')w.time=648
     stand(id,s.trick==='bid'?diving:{});act(id,'hail',choice);tick(1);break
    case 'lift':case 'stamp':case 'chair':case 'pan':stand(id);tick(15);break
    case 'gavel':stand(id,low);tick(14);break
    case 'lever':
     for(let n=0;n<16&&r.s===index;n++){stand(id,choice?{}:low);tick(1)}
     break
    case 'wreck':case 'till':case 'pins':
     w.time=630;stand(id,{...low,...(s.trick==='pins'?{}:{floatPost:'bones'})});tick(20);break
    case 'hoop':case 'pleat':stand(id,low);tick(45);break
    case 'prism':case 'clutch':case 'snag':case 'waltz':{
     const place=siteById.get(s.at),mark=place.marks.find(m=>s.use===s.at+'.'+m.id)
     stand(id,markAt(place,mark,w.time,w))
     tick(1);assert.equal(r.s,index,'Cannot bypass '+s.use)
     const use=()=>doWonder(world,p,place,mark,{fail:assert.fail,say(){},tell(){}})
     use();if(p.pair)use()
     assert.ok(p.wonders[s.use]>r.visits,s.use)
     tick(1);p.doing=null
     break
    }
    default:stand(id,low);tick(17)
   }
  }
  assert.equal(p.jobs.done[id]?.e,j.steps.at(-2).options[choice].end,id)
  assert.equal(rankOf(p,'shoalwalkers'),i<3?1:i<7?2:i<12?3:i<19?4:5)
  assert.equal(p.keeps.filter(k=>k==='shoal-silk').length,i<3?0:1)
 }
})
test('The alderman hears corks. Stillness saves the approach. Standing up resets it.',()=>{
 const {p,tick,stand,act}=setup(),id=quests[0].id
 stand(id);act(id,'accept')
 const rec=p.jobs.open[id]
 stand(id);tick(30);assert.equal(rec.s,0)
 p.travel.posture=1;tick(16)
 stand(id);tick(6);assert.ok(rec.warn)
 p.travel.posture=1;tick(12);assert.equal(rec.s,2)
 stand(id);tick(18);assert.equal(rec.s,0)
})
test('A search costs only the loose tray and the fine. Its duplicate is still reachable.',()=>{
 const {p,steer,tick}=setup(),id=quests[1].id
 const r=p.jobs.open[id]={s:1,b:[]}
 p.gold=37
 steer(id,9);const cargo=JSON.stringify(p.ship.goods)
 tick(125);assert.ok(r.impound);assert.equal(p.gold,31)
 assert.equal(JSON.stringify(p.ship.goods),cargo)
 steer(id);tick(23);assert.equal(r.s,2)
})
test('Lookout warns, loses a submerged target and rings the real alarm on a second look. Recover without a new captain.',()=>{
 const {p,w,stand,tick,world}=setup(),id=quests[2].id
 const r=p.jobs.open[id]={s:0,b:[]}
 p.gold=30
 w.fleet.havens={[bay]:{round:0,lost:{}}}
 w.fleet.enemies.push({...piling,haven:bay,post:0,hull:'mackinaw',hp:20,watch:true,crew:1,fit:{}})
 stand(id,{swim:true,depth:0})
 r.heard=w.time+10
 assert.ok(sight(w,r,p.travel))
 tick(8);assert.ok(r.warn)
 p.travel.depth=.6;tick(4);assert.ok(!r.warn)
 p.travel.depth=0;tick(24)
 assert.ok(r.cut);assert.equal(p.gold,22);assert.ok(w.fleet.havens[bay].alarm>w.time)
 stand(id,diving)
 assert.ok(world.atlas.height(p.travel.x,p.travel.z)<-2)
 tick(16);assert.equal(r.s,3)
 assert.equal(w.fleet.enemies.length,1)
})
test('Answering the search uses the actual hold and purse, and restores the shutter on leave',()=>{
 const {p,act,tick,steer}=setup(),id=quests[1].id
 const r=p.jobs.open[id]={s:1,b:[]}
 p.gold=11
 steer(id,8);act(id,'hail',0);assert.ok(!r.stowed)
 act(id,'hail',1);assert.equal(p.gold,11)
 tick(6);act(id,'hail',1);act(id,'hail',1)
 assert.equal(p.gold,7);assert.ok(r.paid)
 steer(id);tick(26);assert.equal(r.s,2)
 const other=p.jobs.open[id]={s:1,b:[]}
 steer(id)
 p.ship.goods={fish:150000}
 act(id,'hail',0);assert.ok(!other.stowed)
 p.ship.goods={fish:2}
 act(id,'hail',0);assert.equal(other.stowed,p.ship.id)
 act(id,'hail',2);assert.ok(p.ship.unlit)
 act('shoalwalkers','leaveOrder');assert.ok(!p.ship.unlit)
 assert.deepEqual(p.ship.goods,{fish:2})
})
test('There is time for a careful climb on each type of cutter, even with a delayed step',()=>{
 for(const hull of ['mackinaw','swift','scow']){
  const {p,w,tick,stand,world}=setup(),id=quests[2].id
  w.fleet.enemies.push({...piling,haven:bay,post:0,hull,hp:20,watch:true,crew:1})
  const r=p.jobs.open[id]={s:1,b:[]}
  stand(id,{swim:true,y:-.59})
  w.time=620;tick(1)
  assert.equal(p.travel.rung.e,'lee')
  let window=0,passed=false
  for(let i=0;i<125;i++){
   tick(1)
   if(sight(w,r,{...p.travel,y:1})){passed=true;window=0}
   else if(passed)window++
   if(window===4){
    const q=p.travel
    climb(q,1.4,rungOf(w.province,world.atlas,q))
    tick(22)
    break
   }
  }
  assert.equal(r.s,3,hull);assert.ok(!r.cut)
 }
})

for(const choice of [0,1])test('seven private port hand-ins leave the house standing intact, path '+choice,async t=>{
 t.mock.timers.enable({apis:['setInterval']})
 const {world,p,w,stand,target}=setup()
 for(const port of world.atlas.ports)attend(district(world.atlas,port),w.time)
 let mark
 const ui=createJobs({p,w,get walker(){return p.travel}},{chart:()=>world.atlas,converse:(_,o)=>{mark=o},resume(){},
  send:(type,data)=>world.action(p,{type,...data})})
 async function play(id,person,index=0){
  stand(id);mark=null
  if(person)await ui.conversations(...person.split('.')).find(o=>o.job.id===id).run()
  else await ui.offer().go()
  const pick=mark.talk.nodes.first.choices[index]
  assert.ok(!pick.why,id+' '+pick.why)
  mark.pick(pick)
  t.mock.timers.tick(51)
 }
 assert.deepEqual(contacts.map(o=>o.giver.split('.')[0]),['crown','elm','saint','salt','pine','lamp','kiln'])
 p.gold=70
 p.goods.wood=3
 p.goods.food=4
 for(const {id,giver} of contacts){
  const job=jobById(id)
  assert.ok(job.contact&&!job.board&&ready(job,p.jobs))
  const person=resolvePerson(giver).key;assert.equal(target(id).personKey,person)
  await play(id,giver)
  const step=readJob(id,p.jobs).step
  assert.ok(step,id)
  assert.equal(step.site,giver.split('.')[0]+'.pier')
  const option=step.options[choice]
  p.tool=option.need||'hands'
  await play(id,null,choice)
  assert.equal(target(id)?.personKey,person,id)
  const before=p.gold
  await play(id,giver)
  assert.equal(p.jobs.done[id]?.e,option.end,id)
  assert.equal(p.gold,before+job.reward.gold)
  assert.equal(p.jobs.orders.shoalwalkers.standing,0)
 }
})

for(const [chapter,s,fine,flag] of [[8,1,7,'lostGlass'],[13,1,10,'stripped'],[20,3,16,'forfeit']]){
 test('A failed search in chapter '+chapter+' charges once and leaves a way through',()=>{
  const {p,w,tick,stand,target}=setup(),id=quests[chapter-1].id
  p.jobs.orders.shoalwalkers.standing=20
  const r=p.jobs.open[id]={s,t:w.time,b:[],n:0,limit:w.time+1.8}
  p.gold=50
  stand(id)
  if(chapter===8)p.tool='lantern'
  tick(7);assert.ok(r.warn)
  if(chapter!==8){
   w.time+=500
   stand(id);tick(3)
   assert.equal(p.gold,50,'time away cannot trigger a fine')
  }
  tick(42)
  assert.ok(r[flag])
  assert.equal(p.gold,50-fine)
  assert.ok(target(id).name.includes(chapter===13?'tally':'Dive'))
  p.tool='hands'
  for(let n=0;n<24&&r.s===s;n++){stand(id,chapter===13?low:diving);tick(1)}
  assert.equal(p.gold,50-fine)
  assert.equal(r.s,chapter===13?0:s+1)
 })
}
test('The approaches underfoot and underwater match the actual survey and the moving decks',()=>{
 const {p,world,w,target}=setup()
 const depths={screen:1.45,gavel:1.9,hook:1.35,gleam:1.7,wet:1.45}
 for(const job of quests.slice(7))for(const [s,step] of job.steps.entries()){
  const k=step.trick
  if(!k)continue
  p.jobs.open[job.id]={s,t:w.time,b:[],n:0}
  const spot=target(job.id),bed=world.atlas.height(spot.x,spot.z)
  if(['pan','gavel','flash','screen','lift','stack','measure','chair','pins','stamp'].includes(k))assert.ok(bed>.1,k+' '+bed)
  if(['drum','belay','lever','clutch','snag','hoop','pleat'].includes(k)){
   assert.ok(siteFloor(spot.x,spot.z,10,.62,w.time)>0,k)
  }
  if(k==='screen'||k==='gavel')Object.assign(p.jobs.open[job.id],{lostGlass:true,forfeit:true})
  if(depths[k]){
   const q=target(job.id)
   assert.ok(world.atlas.height(q.x,q.z)<-depths[k],k+' dive')
  }
  delete p.jobs.open[job.id]
 }
})
test('Closing the lake on the very tick the first pan falls does not lose the bid',()=>{
 const {p,tick,stand,w}=setup(),id='shoal.hammer'
 const r=p.jobs.open[id]={s:2,b:[],n:0,t:w.time}
 p.jobs.orders.shoalwalkers.standing=20
 stand(id);tick(13)
 assert.equal(r.s,3)
 w.time+=1600
 stand(id,low);tick(13)
 assert.equal(r.s,4)
 assert.ok(!r.forfeit)
})

test('when the bay freezes, listen between the piles and haul the shop out on runners',()=>{
 const {world,p,w,tick,stand,act,target}=setup()
 w.yearStart=yearStartFor(w.time,1,20)
 checkIce(world)
 for(const [id,s] of [['shoal.loft',0],['shoal.onion',1],['shoal.onion',2]]){
  p.jobs.track=id
  p.jobs.open={[id]:{s,b:[],n:0}}
  const {x,z}=target(id)
  assert.ok(bearingIce(world.atlas,x,z))
  stand(id,{y:iceHeight})
  tick(3)
  assert.ok(readJob(id,p.jobs).step.frozen)
  act(id)
  assert.equal(p.jobs.open[id].s,s+1)
 }
})
