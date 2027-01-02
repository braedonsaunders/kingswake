import {setRank} from '../shared/growth.js'
// Grubb & Company call on a town of one's own, in a real browser. PART=pay|fight|
// alone|sunk|bed says how it goes; SOULS how many there are at home; WON how often
// he has been seen off.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {outpostError} from '../shared/lakeside.js'
import {tickHolds} from '../server/holds.js'
const part=process.env.PART||'fight',souls=+(process.env.SOULS||7),won=+(process.env.WON||0),X=-18390,Z=2271,{sin,cos,PI,hypot,atan2}=Math
process.env.VITE_DIAG='1'
let hold
const v=await voyage(process.env.NAME||'raid-'+part,({world,p,w})=>{
 const s=w.province;p.travel={x:X,z:Z+6,y:world.atlas.height(X,Z+6),yaw:0,pitch:0,steps:0};p.ship.active=false;p.district=''
 p.goods.wood=2;w.time=300;p.tool='sword';p.gear={...p.gear,sheathed:false}
 const act=(kind,x,z,r=0)=>{const n=s.builds.length;world.action(p,{type:'expedition',op:'plan',kind,x,z,r});return s.builds.length>n}
 act('camp',X,Z);hold=s.holds[0];hold.grade=5
 Object.assign(w.province.hearths[w.province.holds[0].id].stock,{wood:400,stone:300,ore:80,food:60,gold:120})
 for(const kind of ['store','cabin','cabin','woodyard','garden','cabin','lamp','kitchen',...(process.env.TOWER?['watchtower']:[])])for(let r=7,ok=false;r<60&&!ok;r+=2)for(let i=0;i<20&&!ok;i++){
  const a=i*PI/10+r,x=Math.round(X+r*sin(a)),z=Math.round(Z+r*cos(a)),k=Math.abs(sin(a))>Math.abs(cos(a))?(sin(a)>0?3:1):cos(a)>0?2:0
  if(s.builds.some(o=>hypot(o.x-x,o.z-z)<6.8)||outpostError(s,world.atlas,{kind,x,z,r:k}))continue
  p.travel.x=x+9;p.travel.z=z;ok=act(kind,x,z,k)
 }
 for(const b of s.builds){b.done=true;b.count=b.total;b.paid={...b.cost}}
 hold.grade=2;const d=()=>s.hearths[hold.id]
 for(let i=0;i<20000&&d().folk.length<souls;i++){w.time=Math.round((w.time+.1)*10)/10;d().next=0;if(d().boat)d().boat.in=Math.min(d().boat.in,w.time),d().boat.stay=0;tickHolds(world)}
 for(let i=0;i<400;i++){w.time=Math.round((w.time+.1)*10)/10;tickHolds(world)}
 w.time=+(process.env.T||420);for(const q of d().folk){q.at=w.time;delete q.p}
 Object.assign(d(),{raidAt:w.time+4,raid:{n:won,won},callAt:1e9,next:1e9,boat:null,flags:+(process.env.FLAGS||won)});if(process.env.TOWER){const b=s.builds.find(b=>b.kind==='watchtower');Object.assign(d().folk[2],{j:b.id,own:0})}
 setRank(p,'oneHanded',30);const [ox,oz]=process.env.CAM?[-52,-18]:[3,5];p.travel.x=X+ox;p.travel.z=Z+oz;p.travel.y=world.atlas.height(X+ox,Z+oz)
},{quality:process.env.QUALITY||'balanced',width:+(process.env.W||1440),height:+(process.env.H||860)})
const {page}=v;page.setDefaultTimeout(4000)
const look=()=>page.evaluate(()=>{const g=window.kw,h=g.w.province.holds[0],d=g.hearths[h.id];return {t:g.w.time,call:d.call,boat:g.holds.live.get(h.id)?.boat&&{x:g.holds.live.get(h.id).boat.x,z:g.holds.live.get(h.id).boat.z},men:g.w.province.enemies.map(e=>({id:e.id,x:e.x,z:e.z,y:e.y,hp:e.hp,k:e.kind,n:e.name,calm:e.calm,load:e.load})),me:{x:g.walker.x,z:g.walker.z,hp:g.p.hp},flags:d.flags,mode:g.mode,stock:{...h.stock},acts:d.folk.map(q=>q.a).join()}})
const until=async(f,ms)=>{const end=Date.now()+ms;while(Date.now()<end){const s=await look();if(f(s))return s;await wait(250)}return null}
const toward=async(o,pitch=-.06)=>{const s=await look();await v.look(atan2(o.x-s.me.x,s.me.z-o.z),pitch)}
try{
 await wait(1500);let s=await until(s=>s.call?.seen,60000);assert.ok(s,'no horn');await wait(700);if(s.boat)await toward(s.boat);await wait(400);await v.snap('1-horn')
 for(let i=0;i<3;i++){await wait(5200);s=await look();if(s.boat)await toward(s.boat);await wait(250);await v.snap('2-boat'+i);if(s.call.st!=='sail')break}
 s=await until(s=>s.call?.st==='line',60000);await wait(1500);s=await look();await toward(s.men[0]);await wait(200);await v.snap('3-ashore')
 s=await until(s=>s.call?.st==='talk',60000);assert.ok(s,'he never spoke');await wait(600);s=await look();await toward(s.men[0]);await wait(300);await v.snap('4-line')
 if(part!=='alone'){
  await v.walk(s.men[0].x,s.men[0].z,{near:2.4});s=await look();await toward(s.men[0]);await wait(300);await v.snap('5-near');await v.key('KeyE');await wait(1700);await v.snap('6-talk')
  const click=async t=>{const b=page.locator('.replies button',{hasText:t}).first();await b.click();await wait(1400)}
  if(part==='pay'){await click('skip today');await v.snap('7-price');await click('Pay him');await v.snap('8-paid');await click('Good day');await wait(4000);s=await look();if(s.men[0])await toward(s.men[0]);await v.snap('9-leaving');s=await until(s=>s.call?.st==='over'||!s.call,60000);await wait(900);await v.snap('10-after')}
  if(part==='bed'){await click('What can you do');await v.snap('7-skill');await click('spare bed');await wait(1500);await v.snap('8-in');await wait(6000);await v.snap('9-after')}
  if(part==='count'){await click('count us');await v.snap('7-counted');console.log(await page.locator('.pl-line,.talk').first().innerText())}
  if(part==='fight'){
   await click('count us first');await v.snap('7-counted');await page.keyboard.press('Escape').catch(()=>{});if((await look()).mode==='dialog')await click('take it')
   await wait(600)
  }
 }
 // From a tree nobody has: over the store, and close to the board with the flags.
 if(process.env.CAM){await page.evaluate(()=>{const g=window.kw,h=g.w.province.holds[0],b=g.w.province.builds.find(b=>b.kind==='store'),B=g.holds.live.get(h.id).board,a=Math.atan2(b.x-h.x,b.z-h.z),y=(x,z)=>g.holds&&B.y;g.clean=true
  window.shot=k=>{g.night.pose=k==='flags'?c=>{c.position.set(B.x+4.6*Math.sin(B.a+.35),B.y+2.2,B.z+4.6*Math.cos(B.a+.35));c.lookAt(B.x+.9*Math.cos(B.a),B.y+2.6,B.z-.9*Math.sin(B.a));return true}:c=>{const l=g.w.province.enemies.filter(e=>e.hp>0),folk=[...g.holds.live.get(h.id).folk.values()].filter(f=>f.seen&&/whack|charge|dazed|pans/.test(f.q.a)),e=l.map(e=>({e,d:Math.min(99,...folk.map(f=>Math.hypot(f.x-e.x,f.z-e.z)))})).sort((a,b)=>a.d-b.d)[0]?.e;if(!e)return true;const at=window.at??={x:e.x,z:e.z};at.x+=(e.x-at.x)*.05;at.z+=(e.z-at.z)*.05;const A=Math.atan2(h.x-at.x,h.z-at.z)+1.2;c.position.set(at.x+4.6*Math.sin(A),B.y+2.5,at.z+4.6*Math.cos(A));c.lookAt(at.x,B.y+.9,at.z);return true}};window.shot('flags')});await wait(700);await v.snap('5-flags');await page.evaluate(()=>window.shot('store'))}
 if(part==='fight'||part==='alone'){
  s=await until(s=>s.call?.st==='war',70000);assert.ok(s,'no war');const end=Date.now()+70000;let n=0,at=Date.now()
  while(Date.now()<end){
   s=await look();if(!s.call||s.call.st==='over')break
   const live=s.men.filter(e=>e.hp>0&&!e.calm).sort((a,b)=>hypot(a.x-s.me.x,a.z-s.me.z)-hypot(b.x-s.me.x,b.z-s.me.z)),e=live[0]
   if(e){await toward(e,part==='alone'?-.1:-.05);if(part==='fight'){if(hypot(e.x-s.me.x,e.z-s.me.z)>2.3){await page.keyboard.down('KeyW');await wait(160);await page.keyboard.up('KeyW')}else{await page.mouse.down();await wait(40);await page.mouse.up()}}}
   if(Date.now()-at>2600&&n<14){at=Date.now();await v.snap('w'+n++);console.log(s.t.toFixed(0),s.call.st,s.men.map(e=>e.n+':'+e.hp).join(' | '),'me',s.me.hp,s.acts)}
   await wait(60)
  }
  await wait(1400);await v.snap('x-end');await wait(4000);await v.snap('x-end2');s=await look();console.log('flags',s.flags,JSON.stringify(s.stock))
 }
 assert.deepEqual(v.errors,[]);console.log('ok raid',part)
}catch(e){await v.snap('failed');console.log(JSON.stringify(await look().catch(()=>null)).slice(0,900));throw e}finally{await v.close()}
