import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {tickHolds} from '../server/holds.js'
import {outpostError} from '../shared/lakeside.js'
import {census} from '../shared/holds.js'
import {townSteps,stepsHTML,foodOutlook} from '../src/townSteps.js'

const X=-18350,Z=2231,{sin,cos,PI,round}=Math
test('a first town is walked through one step at a time, each ticked when it is done',()=>{
 const world=new World(null),p=world.add('k','Tester'),v=world.w.province;p.ship.active=false;p.goods.wood=2
 const plan=(kind,x,z,r=0)=>{p.travel={x:x+7,z,y:1,yaw:0,pitch:0,steps:0};const n=v.builds.length;world.action(p,{type:'expedition',op:'plan',kind,x,z,r});return v.builds.length>n?v.builds.at(-1):null}
 const place=kind=>{for(let r=6;r<44;r+=2)for(let i=0;i<24;i++)for(let k=0;k<4;k++){const b={kind,x:round(X+r*sin(i*PI/12)),z:round(Z+r*cos(i*PI/12)),r:k};if(!outpostError(v,world.atlas,b))return plan(kind,b.x,b.z,k)}}
 const finish=b=>{b.done=true;b.count=b.total;b.paid={...b.cost}}
 assert.ok(plan('camp',X,Z));const h=v.holds[0],d=v.hearths[h.id];Object.assign(d.stock,{wood:60,stone:60,food:40,ore:10,gold:20})
 const now=()=>{const s=townSteps(h,d,census(v,h,d.folk,d.stock,world.atlas));return {...s,id:s.list[s.now]?.id}}
 let s=now();assert.equal(s.id,'store');assert.match(s.hint,/<kbd>B<\/kbd>, open Work and pick Storeyard/);assert.equal(s.list.length,5)
 const store=place('store');s=now();assert.equal(s.id,'store');assert.equal(s.at,store);assert.match(s.hint,/mallet/);finish(store)
 assert.equal(now().id,'folk')
 for(let i=0;i<2400&&d.folk.length<2;i++){world.w.time=round((world.w.time+.1)*10)/10;tickHolds(world)}
 s=now();assert.equal(s.id,'cabin');assert.match(s.hint,/open Homes/);finish(place('cabin'))
 for(const q of d.folk)q.j=0
 s=now();assert.equal(s.id,'yard');assert.match(s.hint,/Woodcutters’ yard or Fishing stage/);const yard=place('woodyard');finish(yard)
 // The last of them says who, where to look, and what to choose.
 s=now();assert.equal(s.id,'work');assert.equal(s.at,d.folk[0]);assert.match(s.hint,new RegExp(d.folk[0].n.split(' ')[0]+' has no work.*<kbd>G</kbd>, open People.*Woodcutters’ yard'))
 d.folk[0].j=yard.id;s=now();assert.equal(s.left,0);assert.equal(s.now,-1)
 assert.equal((stepsHTML(s).match(/class="done"/g)||[]).length,5)
 // And at every size after that, each open line says how.
 for(h.grade=1;h.grade<5;h.grade++){const t=census(v,h,d.folk,d.stock,world.atlas),s=townSteps(h,d,t);assert.ok(s.list.length>=4);for(let i=0;i<s.list.length;i++)assert.ok(s.list[i].done||s.list[i].how().hint,s.list[i].id)}
 h.grade=5;assert.equal(townSteps(h,d,census(v,h,d.folk,d.stock,world.atlas)),null)
})
test('the barge book counts food by the same mouths as the town',async()=>{
 const {rationsLeft}=await import('../src/townSteps.js')
 const h={stock:{food:1},grade:3},d={folk:[{},{}],kids:[{},{}],table:{bread:500}}
 const hungry=rationsLeft(h,d,600,false)
 assert.equal(hungry.line,'1 ration · under a day')
 assert.ok(rationsLeft(h,d,600,true).daily<hungry.daily)
 assert.equal(rationsLeft(h,d,5000,true).daily,hungry.daily)
 assert.equal(rationsLeft(h,{folk:[]},600,false).line,'1 ration')
})
test('a crop ripening, an open food job and a load actually on the way are distinct',()=>{
 const w={time:100},q={a:'fish',at:100,v:1,p:[0,0,8,0]}
 const b={kind:'garden',crop:{at:30,of:160}},slots=[{job:'grower',b,has:[q],most:2}]
 assert.equal(foodOutlook(slots,[q],w),'Harvest ready in 2 min. 1 open food job in Work.')
 b.makes='grain'
 assert.equal(foodOutlook(slots,[q],w),'No rations on the way.')
 q.rations=2
 assert.equal(foodOutlook(slots,[q],w),'Delivery in about 10 s.')
 q.held={};delete b.makes;b.crop.pause=50
 assert.equal(foodOutlook(slots,[q],w),'No rations on the way. 1 open food job in Work.')
})
test('a warning before the last meal distinguishes a spare job from a crop on its way',async()=>{
 const {foodWarning}=await import('../src/townSteps.js')
 const h={grade:1,stock:{food:9}},d={folk:[{},{},{},{}]},t={done:[],count:()=>0},w={time:100}
 const read=()=>foodWarning(h,d,t,w)
 assert.match(read(),/9 rations.*garden/)
 t.done.push({id:8,kind:'garden',done:true,crop:{at:90,of:320}})
 assert.match(read(),/Assign a grower/)
 d.folk[0].j=8
 assert.equal(read(),'')
 h.stock.food=3
 assert.match(read(),/3 rations.*Harvest ready in 6 min/)
 t.done[0].makes='grain';assert.doesNotMatch(read(),/Harvest/)
 h.stock.food=0;assert.match(read(),/No food/)
 d.folk=[];assert.equal(read(),'')
})
