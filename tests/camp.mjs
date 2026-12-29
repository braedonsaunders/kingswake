// The first evening of a town, in a real browser. PART=sleep|meet|glass|soon, each on
// its own server, so that all of them can be run at once.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {outpostError,walkable} from '../shared/lakeside.js'
import {tentOf} from '../shared/works.js'
import {at,doorway} from '../shared/foundation.js'
import {tickHolds} from '../server/holds.js'
const part=process.env.PART||'sleep',turn=+(process.env.R||0),X=-18390,Z=2271,{sin,cos,PI,hypot,atan2,round,abs}=Math
process.env.VITE_DIAG='1'
let hold,cabin,camp,bank
const v=await voyage('camp-'+part,({world,p,w})=>{
 const s=w.province;p.travel={x:X,z:Z+7,y:world.atlas.height(X,Z+7),yaw:0,pitch:0,steps:0};p.ship.active=false;p.district=''
 p.goods.wood=2;w.time=300
 const act=(kind,x,z,r=0)=>{const n=s.builds.length;world.action(p,{type:'expedition',op:'plan',kind,x,z,r});return s.builds.length>n&&s.builds.at(-1)}
 camp=act('camp',X,Z,turn);hold=s.holds[0]
 Object.assign(w.province.hearths[w.province.holds[0].id].stock,{wood:120,stone:80,ore:20,food:60,gold:60})
 for(const kind of ['cabin','cabin','store','fishery'])for(let r=9,ok=false;r<60&&!ok;r+=2)for(let i=0;i<20&&!ok;i++){
  const a=i*PI/10+r,x=round(X+r*sin(a)),z=round(Z+r*cos(a)),k=abs(sin(a))>abs(cos(a))?(sin(a)>0?3:1):cos(a)>0?2:0
  if(s.builds.some(o=>hypot(o.x-x,o.z-z)<7.5)||outpostError(s,world.atlas,{kind,x,z,r:k}))continue
  p.travel.x=x+9;p.travel.z=z;ok=act(kind,x,z,k);if(ok&&kind==='cabin')cabin??=ok
 }
 for(const b of s.builds){b.done=true;b.count=b.total;b.paid={...b.cost}}
 hold.grade=1;const d=()=>s.hearths[hold.id]
 for(let i=0;i<9000&&d().folk.length<4;i++){w.time=round((w.time+.1)*10)/10;d().next=0;if(d().boat)d().boat.in=Math.min(d().boat.in,w.time),d().boat.stay=0;tickHolds(world)}
 for(let i=0;i<900;i++){w.time=round((w.time+.1)*10)/10;tickHolds(world)}
 w.time=part==='sleep'?1640:part==='soon'?500:620;for(const q of d().folk){q.at=w.time;delete q.p}
 Object.assign(d(),{callAt:1e9,next:1e9,boat:null,raidAt:part==='soon'?w.time+118:1e9,fare:{in:7,out:5,was:[14,11]}})
 if(part==='meet'){w.time=1450;for(const q of d().folk)q.at=1450;while(w.time<1586){w.time=round((w.time+.1)*10)/10;tickHolds(world)}}
 // Dry ground with the lake in front of it, for a rod.
 for(let r=10;r<80&&!bank;r+=1)for(let i=0;i<40&&!bank;i++){const a=i*PI/20,x=X+r*sin(a),z=Z+r*cos(a);if(world.atlas.height(x,z)>.25&&world.atlas.height(x+7*sin(a),z+7*cos(a))<-.9&&walkable(world.atlas,p.travel,x,z,s)&&!s.builds.some(b=>hypot(b.x-x,b.z-z)<6))bank={x,z,a}}
 p.tool=part==='glass'?'rod':'axe';p.gear={...p.gear,sheathed:true};p.travel.x=X;p.travel.z=Z+7;p.travel.y=world.atlas.height(X,Z+7)
},{quality:process.env.QUALITY||'balanced',options:{god:true}})
const {page}=v,prompt=async()=>(await v.state()).prompt||'',said=async()=>JSON.stringify(await prompt())
const land=async(x,z)=>{await page.evaluate(([x,z])=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x,z,yaw:0}),250)},[x,z]);await wait(900)}
const facing=async(o,pitch=-.12)=>{const q=(await v.state()).travel;await v.face(atan2(o.x-q.x,q.z-o.z),pitch);await wait(350)}
try{
 await wait(3500)
 if(part==='sleep'){
  const t=tentOf(camp),a=atan2(X-t.x,Z-t.z),seen={}
  await land(t.x+2.4*sin(a),t.z+2.4*cos(a));await facing(t);seen.tent=await said();await v.snap('tent')
  // From the open side, at the edge of the warmth.
  const b=a+PI*.75;await land(X+3.9*sin(b),Z+3.9*cos(b));await facing({x:X,z:Z});seen.fire=await said();await v.snap('fire')
  const d=doorway(cabin,1.5);await land(d.x,d.z);await facing(cabin,-.03);seen.door=await said();await v.snap('door')
  const room=at(cabin,0,.45),bed=at(cabin,1.27,.72)
  await v.walk(room.x,room.z,{near:.25,t:5000});await facing(cabin,0);seen.room=await said()
  await facing(bed,-.78);await facing(bed,-.78);seen.bed=await said();await v.snap('bed')
  await page.keyboard.press('KeyG');await wait(700);await v.snap('book');seen.food=await page.evaluate(()=>[...document.querySelectorAll('*')].filter(e=>/They eat about/.test(e.textContent)&&!e.children.length).map(e=>e.textContent)[0]);await page.keyboard.press('KeyG');await wait(400)
  await v.key('KeyE');await wait(2500);seen.after=await page.evaluate(()=>({resting:!!window.kw.p.resting,time:window.kw.w.time}));await v.snap('asleep');await wait(3000);seen.later=await page.evaluate(()=>window.kw.w.time)
  console.log(JSON.stringify(seen,null,1));assert.match(seen.tent,/tent until dawn/);assert.match(seen.fire,/fire until dawn/);assert.doesNotMatch(seen.door+seen.room,/Sleep until dawn/);assert.match(seen.bed,/Sleep until dawn/);assert.match(seen.food,/Yesterday 14 came in and 11 were eaten/);assert.ok(seen.after.resting);assert.ok(seen.later>seen.after.time+20,'the night did not hurry')
 }
 if(part==='meet'){
  // The fire is under them and it is time for bed, but somebody is being looked in the face.
  const near=()=>page.evaluate(()=>{const g=window.kw,l=[...g.holds.live.values()][0],f=[...l.folk.values()].filter(f=>f.seen&&!f.who.flat&&!f.q.p&&!f.q.st).map(f=>({x:f.x,z:f.z,n:f.q.n.split(' ')[0],d:Math.hypot(f.x-l.h.x,f.z-l.h.z)})).sort((a,b)=>a.d-b.d)[0];return {f,t:g.w.time}})
  let ok=false;for(let i=0;i<8&&!ok;i++){const {f,t}=await near();if(!f||f.d>4.5){await wait(700);continue}
   const l=f.d||1;await land(f.x+1.6*(f.x-X)/l,f.z+1.6*(f.z-Z)/l);await facing(f,-.1);const said=await prompt();console.log(round(t),f.n,JSON.stringify(said));ok=t>1590&&said.includes(f.n);if(!ok)await wait(600)}
  await v.snap('meet');assert.ok(ok,'the bed got in first')
 }
 if(part==='glass'){
  const on=()=>page.evaluate(()=>window.kw.scope.on);await v.key('KeyT',90);await wait(900);const tap=await on();await v.snap('glass');await v.key('KeyT',90);await wait(300);const again=await on()
  await page.keyboard.down('KeyT');await wait(700);const held=await on();await page.keyboard.up('KeyT');await wait(200);const gone=await on();console.log({tap,again,held,gone});assert.deepEqual([tap,again,held,gone],[true,false,true,false])
  await land(bank.x,bank.z);await v.face(PI-bank.a,-.12);await wait(300);await v.key('KeyK');await wait(1800);await v.snap('rod')
  const head=await page.evaluate(()=>[...document.querySelectorAll('#angling header h3')].map(e=>e.textContent));console.log(head,hold.name);assert.ok(head.includes(hold.name),'the heading says '+head)
 }
 if(part==='soon'){
  const card=()=>page.evaluate(()=>document.body.innerText.match(/A grey boat[^\n]*/)?.[0]);let first,t0=Date.now();while(!(first=await card())&&Date.now()-t0<15000)await wait(200)
  console.log(first);await wait(600);await v.snap('soon');assert.match(first||'',/a long way out/)
  const call=()=>page.evaluate(()=>!!Object.values(window.kw.hearths)[0]?.call);assert.ok(!await call())
 }
 assert.deepEqual(v.errors,[]);console.log('ok',part)
}catch(e){await v.snap('wrong');console.log('FAILED',part,e.message);process.exitCode=1}
finally{await v.close?.()}
