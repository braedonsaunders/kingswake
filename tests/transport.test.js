import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {roadLines,track,roadAt,roadFloor} from '../shared/roads.js'
import {finds} from '../shared/dealers.js'
import {vehicle,machines,priceOf,stockAt} from '../shared/transport.js'
import {country,driveStep,park} from '../shared/driving.js'
import {rideInput} from '../src/rideInput.js'
import {nearby} from '../shared/goods.js'
import {lidOf,trunks} from '../shared/trunks.js'
import {driver} from './driver.mjs'
import {distance} from '../shared/rules.js'
const take=(w,p,id)=>w.action(p,{type:'transport',op:'take',id})
function start(){
 const w=new World(),p=w.add('rowan','Rowan')
 p.first={s:3}
 return {w,p}
}
const stand=(w,p,q)=>p.travel={x:q.x,z:q.z,y:w.atlas.height(q.x,q.z),yaw:q.yaw,pitch:0,steps:0}
const road={x:-22445,z:-536,yaw:-1.79}
function own(w,p){
 const v=vehicle(++w.w.serial,'horse',p.id,{...road,y:w.atlas.height(road.x,road.z)})
 w.w.province.vehicles[v.id]=v
 stand(w,p,road);take(w,p,v.id)
 return road
}
test('each abandoned vehicle can be claimed once and only its owner can ride it',()=>{
 const {w,p}=start(),q=w.add('two','Two')
 for(const at of finds){
  p.gold=0
  stand(w,p,at);p.travel.y=at.y
  take(w,p,at.id)
  assert(p.travel.ride,at.id)
  assert.equal(p.gold,0);assert.equal(priceOf(at),0)
  assert(!stockAt(w.w,at,1).length)
  q.travel={...at};take(w,q,at.id);take(w,q,p.travel.ride)
  assert(!q.travel.ride)
 }
 assert.equal(Object.keys(w.w.province.vehicles).length,5)
})
test('a rider uses the road, cannot steer with forged walk packets, parks on leave and returns after a save',()=>{
 const {w,p}=start(),at=own(w,p)
 p.gold=8
 const id=p.travel.ride,me=driver(w,p),{v}=me
 for(let i=0;i<40;i++)me.go({turn:i<7?-.4:0,go:1,fast:true})
 assert(distance(at,v)>15,'went '+distance(at,v))
 assert(v.v<=machines[v.kind].speed+.5)
 assert(distance(me.s,v)<.01)
 w.action(p,{type:'expedition',op:'move',x:0,y:30,z:0,yaw:1,pitch:0})
 assert.equal(p.travel.ride,id);assert(distance(p.travel,v)<1)
 const parked=[v.x,v.z]
 w.remove(p)
 assert.equal(v.v,0)
 const after=new World(JSON.parse(JSON.stringify(w.save()))),r=after.add('rowan','Rowan')
 const o=after.snap().w.province.vehicles[id]
 assert.deepEqual([o.x,o.z],parked)
 take(after,r,id);assert.equal(r.travel.ride,id)
 assert.equal(r.gold,8)
})
// A field without anything in it, and what is put there.
const field=(rocks=[],bite=.8)=>({chart:{},land:{builds:[]},sky:{},road:()=>false,height:()=>0,iced:()=>false,bite:()=>bite,near:()=>rocks,free:()=>true})
const at0={x:0,z:0,y:0,yaw:0}
const run=(world,kind,c,seconds,s=park(world,{kind,...at0}))=>{for(let t=0;t<seconds-1e-6;t+=1/60)driveStep(world,s,typeof c==='function'?c(t,s):c,1/60);return s}
test('every one of them gathers way, has weight and comes to a stand when braked',()=>{
 for(const kind of ['car','buggy','carriage','horse']){
  const world=field(),s=run(world,kind,{go:1,fast:true},1),early=s.u
  assert(early>.4&&early<machines[kind].speed*.6,kind+' leaps to '+early)
  run(world,kind,{go:1,fast:true},9,s)
  assert(s.u>machines[kind].speed*.55&&s.u<machines[kind].speed*1.15,kind+' goes '+s.u)
  const from=-s.z,fast=s.u;run(world,kind,{},.5,s)
  assert(s.u>fast*.55,kind+' keeps going when let go')
  let t=0;while(Math.abs(s.u)>.1&&t<8){run(world,kind,{brake:true},.1,s);t+=.1}
  assert(t>.6&&t<5,kind+' stops in '+t+' s')
  assert(-s.z-from>3)
  run(world,kind,{go:-1},2.5,s);assert(s.u<-.6,kind+' backs up')
 }
})
test('what is run into takes the speed that was aimed at it and no more',()=>{
 for(const kind of ['car','buggy']){
  const tree={x:.95,z:-22,y:0,radius:.4,height:9,type:'tree',R:.3}
  let hit=0,least=99;const s=run(field([tree]),kind,(t,s)=>{if(s.knock){hit=Math.max(hit,s.knock)}if(hit)least=Math.min(least,Math.hypot(s.u,s.w));return {go:1,fast:true}},8)
  assert(hit>.5,kind+' touched it')
  assert(least>1.2,kind+' stopped dead at a glancing blow: '+least)
  assert(s.z<-26,kind+' went on past it to '+s.z)
 }
 const wall={x:0,z:-22,y:0,radius:.9,height:9,type:'tree',R:.9}
 let deepest=0;run(field([wall]),'car',(t,s)=>{deepest=Math.max(deepest,-s.z);return {go:1,fast:true}},5)
 assert(deepest<22-.9-1.4,'went into the trunk '+deepest)
})
test('small stones are ridden over, and a horse takes a rock in its stride',()=>{
 const stone={x:0,z:-14,y:0,radius:.6,height:.42,type:'rock'},rock={...stone,z:-26,radius:.7,height:.95}
 for(const kind of ['car','buggy','carriage','horse']){
  const s=run(field([stone]),kind,{go:1,fast:true},8)
  assert(s.z<-30,kind+' was held up by a stone at '+s.z)
 }
 let top=0;const h=run(field([rock]),'horse',(t,s)=>{top=Math.max(top,s.y);return {go:1,fast:true}},5)
 assert(h.z<-34&&top>.7,'jumped '+top+' and got to '+h.z)
})
test('a car slides with the hand brake on and holds the road without it',()=>{
 const road=()=>field([],1.02),grip=run(road(),'car',t=>({go:1,fast:true,turn:t>3?.5:0}),5)
 let most=0;run(road(),'car',(t,s)=>{most=Math.max(most,Math.abs(s.w));return {go:t<3?1:0,fast:true,turn:t>3?1:0,hand:t>3&&t<4}},5)
 assert(Math.abs(grip.w)<1.6&&most>2,grip.w+' against '+most)
 assert(Math.abs(grip.yaw)>.3)
})
test('the same drive comes out the same at sixty and at twenty pictures a second',()=>{
 for(const kind of ['car','carriage','horse']){
  const go=n=>{const w=field(),s=park(w,{kind,...at0});for(let i=0;i<5*n;i++)driveStep(w,s,{go:1,fast:true,turn:i>2*n?.25:0},1/n);return s}
  const a=go(60),b=go(20);assert(Math.hypot(a.x-b.x,a.z-b.z)<1.2,kind+' '+Math.hypot(a.x-b.x,a.z-b.z))
 }
})
test('the lake believes a drive, and sends back a leap across the map',()=>{
 const {w,p}=start();own(w,p)
 const me=driver(w,p),{v}=me;me.go({go:1},12);assert.equal(me.back,null)
 const was={x:v.x,z:v.z};me.tell({x:v.x+90});assert.deepEqual([v.x,v.z],[was.x,was.z]);assert.equal(me.back.why,'speed')
 w.tick();me.back=null;me.tell({x:NaN});assert.equal(me.back,null);assert.equal(v.x,was.x)
 // Four seconds behind the wheel that nobody heard of until now.
 for(let i=0;i<40;i++)w.tick();me.tell({x:was.x+60});assert.equal(me.back,null);assert.equal(v.x,was.x+60);me.tell({x:was.x})
 // Nobody else can drive it, and somebody who says nothing stands still.
 const q=w.add('two','Two');q.travel={...p.travel};w.action(q,{type:'transport',op:'move',id:v.id,x:v.x+1,y:v.y,z:v.z,yaw:0,v:3});assert.equal(v.x,was.x)
 me.again().go({go:1},8);assert(v.v>1);for(let i=0;i<16;i++)w.tick();assert.equal(v.v,0)
})
test('every kind has a trunk its owner can fill, lock and drive off with',()=>{
 const {w,p}=start(),land=w.w.province,friend=w.add('two','Two'),at=road
 for(const [i,kind] of ['horse','buggy','carriage','car'].entries()){
  const y=w.atlas.height(at.x,at.z),v=land.vehicles[900+i]=vehicle(900+i,kind,p.id,{...at,y}),send=(who,o)=>w.action(who,{type:'goods',...o})
  const lid=lidOf(v),beside=who=>who.travel={x:lid.x,z:lid.z,y,yaw:0,pitch:0,steps:0}
  beside(p);beside(friend);p.goods.wood=20
  const mine=nearby(w.w,p).find(c=>c.vehicle);assert.equal(mine.id,v.id);assert.equal(mine.name,trunks[kind].name)
  assert(!nearby(w.w,friend).some(c=>c.vehicle),'private until unlocked')
  send(p,{op:'move',from:'pack',to:'chest',id:v.id,key:'wood',n:12});assert.equal(land.trunks[v.id].goods.wood,12);assert.equal(p.goods.wood,8)
  send(friend,{op:'move',from:'chest',to:'pack',id:v.id,key:'wood',n:2});assert.equal(land.trunks[v.id].goods.wood,12)
  send(friend,{op:'lock',at:'chest',id:v.id,locked:false});assert.equal(land.trunks[v.id].locked,true)
  send(p,{op:'lock',at:'chest',id:v.id,locked:false});send(friend,{op:'move',from:'chest',to:'pack',id:v.id,key:'wood',n:2});assert.equal(land.trunks[v.id].goods.wood,10)
  // No more than it holds.
  p.goods.wood=9999;send(p,{op:'move',from:'pack',to:'chest',id:v.id,key:'wood',n:2000});assert.equal(land.trunks[v.id].goods.wood,10);p.goods.wood=0
  // In the seat it is always at hand, and from the road it is not once it drives.
  Object.assign(v,{x:at.x+30,v:3});p.travel={x:v.x,z:v.z,y,yaw:0,ride:v.id};assert(nearby(w.w,p).some(c=>c.vehicle));assert(!nearby(w.w,friend).some(c=>c.vehicle))
  const back=new World(JSON.parse(JSON.stringify(w.save())));assert.equal(back.w.province.trunks[v.id].goods.wood,10)
  p.travel={x:0,z:0,y:0,yaw:0};delete land.vehicles[v.id];friend.goods.wood=0
 }
})
test('roads stay above water on land or a bridge',()=>{
 const {w}=start()
 for(const [from,to,,line] of roadLines){
  for(let i=2;i<line.length;i+=2){
   const X=line[i-2],Z=line[i-1],n=Math.ceil(Math.hypot(line[i]-X,line[i+1]-Z)/2)
   for(let j=0;j<=n;j++){
    const x=X+(line[i]-X)*j/n,z=Z+(line[i+1]-Z)*j/n
    assert(Math.max(w.atlas.height(x,z),roadFloor(x,z,Infinity))>0&&track(x,z),[from,to,x,z].join(' '))
   }
  }
 }
})

test('steering angles differ inside and outside a bend, and nothing turns under the seat that should not',async()=>{
 const {fits}=await import('../src/rides.js'),{makes,wheelsOf}=await import('../shared/driving.js')
 // The picture and the sums stand on the same wheels.
 for(const kind of ['car','buggy','carriage'])for(const [i,[l,f]] of wheelsOf(makes[kind]).entries()){
  const [x,,z,side]=fits[kind].wheels[i]
  assert.equal(Math.sign(f),side);assert(Math.abs(z+l)<.03,kind+' '+i);assert(Math.abs(Math.abs(x)-makes[kind].half)<.06,kind+' '+i)
 }
})
test('The force and material of the hardest contact survive to the end of the frame',()=>{
 for(const type of ['rock','tree','vehicle']){
  const w=field([{type,x:0,y:0,z:-3,radius:.7,R:.7,height:3}])
  for(const kind of ['car','buggy','carriage','horse']){
   const s=park(w,{kind,...at0,v:30})
   driveStep(w,s,{},.1)
   assert.ok(s.knock>5,kind+' '+type);assert.equal(s.material,type,kind)
  }
 }
})
test('Impacts are heard at the seat with the struck material and the force of the blow',async()=>{
 const {rideSound}=await import('../src/rideSound.js'),calls=[]
 const sound=rideSound({sound:{emit:(key,o)=>calls.push({key,...o})}})
 for(const kind of ['car','plane','buggy','carriage','horse']){
  for(const [material,key] of Object.entries({rock:'rockfall',tree:'creak',fence:'snap',water:'plunge',wall:'stone',person:'thump',ice:'iceboom',vehicle:['car','plane'].includes(kind)?'metal':'ride-crash'})){
   calls.length=0
   sound.impact(kind,material,1)
   assert.ok(calls.some(o=>o.key===key&&!o.at&&o.v>.8),kind+' '+material)
   if(kind==='car'&&material==='rock')assert.equal(calls[0].key,'ride-crash')
   const loud=calls[0].v
   sound.impact(kind,material,.1)
   assert.ok(calls.at(-1).v<loud)
  }
 }
})
test('a horse holds walk, trot and gallop on keyboard and controller and straightens cleanly on release',()=>{
 const kb=(keys,run=false)=>rideInput('horse',{run},k=>keys.includes(k)?1:0,{on:false})
 const padIn=(rt,run=false)=>rideInput('horse',{run},()=>0,{on:true,L:{x:0,y:0},value:i=>i===7?rt:0,down:()=>false})
 const walkKb=kb(['KeyW','AltLeft']),trotKb=kb(['KeyW']),gallopKb=kb(['KeyW','ShiftLeft'],true),idleAlt=kb(['AltLeft'])
 assert.equal(walkKb.slow,true);assert.equal(walkKb.fast,false)
 assert.equal(trotKb.slow,false);assert.equal(trotKb.fast,false)
 assert.equal(gallopKb.slow,false);assert.equal(gallopKb.fast,true)
 const walkPad=padIn(.3),trotPad=padIn(.65),gallopPad=padIn(.95),runPad=padIn(.65,true)
 assert.equal(walkPad.slow,true);assert.equal(walkPad.fast,false)
 assert.equal(trotPad.slow,false);assert.equal(trotPad.fast,false)
 assert.equal(gallopPad.fast,true);assert.equal(runPad.fast,true)
 const w=field()
 assert.equal(run(w,'horse',idleAlt,1.5).u,0,'holding Alt alone does not move')
 const sw=run(w,'horse',walkKb,3),st=run(w,'horse',trotKb,3),sg=run(w,'horse',gallopKb,5)
 assert(sw.u>1.8&&sw.u<2.8,'walk speed '+sw.u)
 assert(st.u>4.2&&st.u<5.8,'trot speed '+st.u)
 assert(sg.u>10,'gallop speed '+sg.u)
 const sp=run(w,'horse',walkPad,3)
 assert(sp.u>1.4&&sp.u<2.6,'pad walk speed '+sp.u)
 // Turn through a bend then release: yaw rate settles quickly without overshooting.
 const turn=run(w,'horse',{go:1,turn:1},1.6),yawAtRelease=turn.yaw
 run(w,'horse',{go:1,turn:0},.25,turn)
 assert(Math.abs(turn.r)<.08,'still turning after release: '+turn.r)
 assert(Math.abs(Math.atan2(Math.sin(turn.yaw-yawAtRelease),Math.cos(turn.yaw-yawAtRelease)))<.16,'overshot bend')
})
test('an unsteered horse follows the ruts around a curving road and crosses freely at a wide angle',()=>{
 const {w}=start(),world=country(w.atlas,w.w.province,{})
 const bend={x:-21898.8,z:-1258.3,yaw:-.251}
 const s=park(world,{kind:'horse',...bend,y:w.atlas.height(bend.x,bend.z)})
 const startYaw=s.yaw
 for(let t=0;t<6;t+=1/60)driveStep(world,s,{go:1,turn:0},1/60)
 const rt=roadAt(s.x,s.z,6)
 assert(rt&&rt.edge<.6,'drifted off road: '+rt?.edge)
 const turned=Math.atan2(Math.sin(s.yaw-startYaw),Math.cos(s.yaw-startYaw))
 assert(Math.abs(turned)>.2,'did not follow bend: '+turned)
 // Crossing at right angles is not pulled onto the road.
 const cross=park(world,{kind:'horse',x:bend.x,z:bend.z,yaw:bend.yaw+Math.PI/2,y:w.atlas.height(bend.x,bend.z)})
 const crossYaw=cross.yaw
 for(let t=0;t<1.2;t+=1/60)driveStep(world,cross,{go:1,turn:0},1/60)
 assert(Math.abs(Math.atan2(Math.sin(cross.yaw-crossYaw),Math.cos(cross.yaw-crossYaw)))<.05,'crossing was pulled')
})
test('from the seat the trunk can be packed and emptied, and food can be eaten',()=>{
 const {w,p}=start();own(w,p);const id=p.travel.ride,land=w.w.province;assert(id)
 const send=a=>w.action(p,{type:'goods',id,...a})
 p.goods.wood=20;send({op:'move',from:'pack',to:'chest',key:'wood',n:20});assert.equal(p.goods.wood,0);assert.equal(land.trunks[id].goods.wood,20)
 send({op:'all',from:'chest',to:'pack'});assert.equal(p.goods.wood,20);assert.equal(land.trunks[id].goods.wood||0,0)
 p.goods.food=2;p.food=40;w.action(p,{type:'use',kind:'food'});assert.equal(p.goods.food,1);assert(p.food>40)
 // Nobody swings an axe from the saddle.
 p.tool='';w.action(p,{type:'expedition',op:'tool',kind:'axe'});assert.notEqual(p.tool,'axe')
})
