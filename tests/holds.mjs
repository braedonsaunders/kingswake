// A town of one's own in a real browser. MODE=models looks at every building,
// MODE=life lets a settled town run for a while, MODE=start founds one by hand.
import {voyage,wait} from './harness.mjs'
import {outpostError} from '../shared/lakeside.js'
import {roleOf} from '../shared/works.js'
import {grades} from '../shared/holds.js'
import {tickHolds} from '../server/holds.js'
const mode=process.env.MODE||'life',X=-18390,Z=2271,{sin,cos,PI,hypot}=Math
const quality=process.env.QUALITY||'balanced',hour=+(process.env.HOUR||700),width=+(process.env.W||1440),height=+(process.env.H||860)
const only=process.env.ONLY?.split(',')
export function raise({world,p,w},kinds,{grade=0,step=2}={}){
 const v=w.province,made=[]
 const act=a=>world.action(p,{type:'expedition',op:'plan',...a})
 p.travel={x:X,z:Z+6,y:world.atlas.height(X,Z+6),yaw:0,pitch:0,steps:0}
 p.goods.wood=2
 act({kind:'camp',x:X,z:Z,r:0});const h=v.holds[0];if(!h)throw Error('No fire was lit: '+outpostError(v,world.atlas,{kind:'camp',x:X,z:Z,r:0}))
 Object.assign(w.province.hearths[w.province.holds[0].id].stock,{wood:400,stone:300,ore:80,food:60,gold:120})
 h.grade=5
 for(const kind of kinds){
  let done=false
  for(let r=7;r<60&&!done;r+=step)for(let i=0;i<20&&!done;i++){
   const a=i*PI/10+r,x=Math.round(X+r*sin(a)),z=Math.round(Z+r*cos(a))
   // The front looks at the fire.
   const k=Math.abs(sin(a))>Math.abs(cos(a))?(sin(a)>0?3:1):cos(a)>0?2:0,b={kind,x,z,r:k}
   if(v.builds.some(o=>hypot(o.x-x,o.z-z)<(kind==='lamp'?3.4:6.8))||outpostError(v,world.atlas,b))continue
   p.travel.x=x+9;p.travel.z=z;const n=v.builds.length;act({kind,x,z,r:k});if(v.builds.length>n){done=true;made.push(v.builds.at(-1))}
  }
  if(!done)console.log('no room for',kind)
 }
 for(const b of v.builds){b.done=true;b.count=b.total;b.paid={...b.cost}}
 h.grade=grade;return {h,made}
}
// A house of six bays with a loft, drawn piece by piece: a cookhouse with beds.
function draw({world,w},h){
 const v=w.province,H=(x,z)=>world.atlas.height(x,z);let at=null
 for(let r=9;r<60&&!at;r+=1.5)for(let i=0;i<28&&!at;i++){const x=Math.round(X+r*sin(i*PI/14)),z=Math.round(Z+r*cos(i*PI/14));if(v.builds.some(b=>hypot(b.x-x-3,b.z-z-1.5)<9))continue;const hs=[];for(let a=-2;a<=8;a+=2)for(let c=-2;c<=5.5;c+=2)hs.push(H(x+a,z+c));if(Math.max(...hs)-Math.min(...hs)<.9&&Math.min(...hs)>.2)at={x,z,y:Math.max(...hs)+.12}}
 if(!at)return console.log('no room for a house')
 const W=(kind,mat='timber')=>({kind,mat}),roof=(kind='gable',r=0)=>({kind,mat:'shake',r}),bays=[]
 for(let i=0;i<3;i++)for(let j=0;j<2;j++){
  const J={roof:roof('gable',1),floor:{kind:'pine',r:0}};if(j===1)J.e00=W(i===1?'door':'window',i===1?'timber':'lime');if(j===0)J.e02=W(i===1?'window':'wall','lime');if(i===2)J.e01=W(j?'window':'wall','lime');if(i===0)J.e03=W(j?'wall':'window','lime')
  if(j===1&&i===1)J.e00.open=true
  const b={id:++w.serial,kind:'deck',x:at.x+i*3,z:at.z+j*3,y:at.y,r:0,owner:1,done:true,count:3,total:3,paid:{wood:3},cost:{wood:3},joinery:J,joinRev:1,furniture:[],trestle:true,posts:[1,1,1,1]};v.builds.push(b);bays.push(b)
 }
 const put=(b,kind,x,z,r=0)=>b.furniture.push({id:++w.serial,kind,x:b.x+x,z:b.z+z,r,rev:0})
 put(bays[0],'pot',0,-.7);put(bays[2],'supper',0,0,1);put(bays[4],'cot',.5,0);put(bays[5],'cot',.5,.1);put(bays[1],'stool',0,0);put(bays[3],'lamp',1,-.9)
 return {at,bays}
}
const kinds=['store','cabin','woodyard','masonry','fishery','garden','kitchen','well','lamp','table','market','tavern']
let made,hold
process.env.VITE_DIAG='1'
const v=await voyage('holds-'+mode,o=>{
 const town=mode==='models'?only||kinds:mode==='start'?[]:['store','cabin','cabin','woodyard','fishery','cabin','garden','masonry','lamp','lamp','lamp','well','kitchen','table','cabin','market','tavern','cabin','watchtower','cabin']
 if(mode!=='start'){const t=raise(o,town,{grade:mode==='models'?5:3});made=t.made;hold=t.h}
 if(process.env.HOUSE)hold.house=draw(o,hold)
 o.w.time=hour
 if(mode==='life'){
  // Let them come ashore and find their feet before anybody looks.
  const n=+(process.env.FOLK||14),d=()=>o.w.province.hearths[hold.id];const from=o.w.time
  for(let i=0;i<20000&&d().folk.length<n;i++){o.w.time=Math.round((o.w.time+.1)*10)/10;d().next=0;if(d().boat)d().boat.in=Math.min(d().boat.in,o.w.time),d().boat.stay=0;tickHolds(o.world)}
  console.log(d().folk.length,'people after',(o.w.time-from).toFixed(0),'s');for(let i=0;i<600;i++){o.w.time=Math.round((o.w.time+.1)*10)/10;tickHolds(o.world)}
  o.w.time=hour;for(const q of d().folk){q.at=hour;delete q.p}
 }
 if(mode==='start')Object.assign(o.p.goods,{wood:30,stone:12,food:12,ore:2})
 o.ashore(X,Z+5,undefined,0)
},{width,height,quality,dpr:+(process.env.DPR||1),options:{god:true}})
try{
 await wait(5000)
 if(mode==='models'){
  // Stand in front of each and look at it.
  for(const b of made){
   const f=[[0,1],[1,0],[0,-1],[-1,0]][b.r],far=b.kind==='tavern'?8:b.kind==='lamp'?3:6
   await v.page.evaluate(([x,z,a])=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x,z,yaw:a}),250)},[b.x+f[0]*far+f[1]*1.6,b.z+f[1]*far-f[0]*1.6,0])
   await wait(900)
   const q=(await v.state()).travel;await v.face(Math.atan2(b.x-q.x,q.z-b.z),b.kind==='lamp'?.12:-.06);await wait(500);await v.snap(b.kind)
  }
 }
 if(mode==='life'){
  const q=(await v.state()).travel
  for(let i=0;i<6;i++){await v.face(i*PI/3,-.04);await wait(400);await v.snap('round-'+i)}
 }
 if(process.env.PERF){
  // What the place costs: whole frames, and the share the town's own code has.
  const look=async(name,a)=>{await v.face(a,-.04);await wait(1500);console.log(name,await v.page.evaluate(async()=>{
   const h=window.kw.holds,f=h.update,own=[],list=[];h.update=(...a)=>{const t=performance.now();f(...a);own.push(performance.now()-t)}
   let last=performance.now();const end=last+5000;while(performance.now()<end){await new Promise(requestAnimationFrame);const t=performance.now();list.push(t-last);last=t}
   h.update=f;list.sort((a,b)=>a-b);own.sort((a,b)=>a-b);const at=(l,q)=>+(l[Math.floor(l.length*q)]||0).toFixed(2);return JSON.stringify({fps:Math.round(list.length/5),half:at(list,.5),p95:at(list,.95),p99:at(list,.99),worst:at(list,.9999),own:[at(own,.5),at(own,.99),at(own,.9999)]})}))}
  await look('to the fire',0);await look('to the yards',2.1);await look('away',4.2)
 }
 if(mode==='life'&&process.env.UI){
  // The pages: the build menu, the book, and a word with somebody.
  await v.page.keyboard.press('KeyG');await wait(700);await v.snap('ui-book')
  await v.page.click('[data-hb="tab/folk"]');await wait(300);await v.snap('ui-folk')
  await v.page.click('.hb-folk [data-hb^="job/"]');await wait(400);await v.snap('ui-job')
  await v.page.click('[data-hb="tab/work"]');await wait(300);await v.snap('ui-work')
  await v.page.keyboard.press('KeyG');await wait(400)
  const at=await v.page.evaluate(()=>{const l=[...window.kw.holds.live.values()][0],f=[...l.folk.values()].find(f=>f.seen&&!['walk','log','stone','sack','fish','crop','plank'].includes(f.q.a)&&!f.q.p);return f&&{x:f.x,z:f.z,a:f.a,id:f.q.id}})
  if(at){
   const R=1.9;await v.page.evaluate(([x,z])=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x,z,yaw:0}),120)},[at.x-R*sin(at.a),at.z-R*cos(at.a)]);await wait(600)
   const q=(await v.state()).travel;await v.face(Math.atan2(at.x-q.x,q.z-at.z),-.05);await wait(300);await v.page.keyboard.press('KeyE');await wait(1500);await v.snap('ui-talk')
   await v.page.click('[data-hold="wish"]').catch(e=>console.log(e.message.slice(0,200)));await wait(1300);await v.snap('ui-wish')
   await v.page.click('[data-hold="work"]').catch(e=>console.log(e.message.slice(0,200)));await wait(900);await v.snap('ui-give')
   await v.page.click('[data-hold="job/0"],[data-hold="hello"]').catch(()=>{});await wait(900);await v.snap('ui-given');await v.page.click('.replies .leave').catch(()=>{});await wait(500)
  }
  await v.page.keyboard.press('KeyB');if((await v.state()).survey?.first)await v.page.keyboard.press('KeyV');await wait(1200);await v.snap('ui-build');await v.page.click('[data-do="choose-store"]').catch(()=>{});await wait(900);await v.snap('ui-build-work')
 }
 if(mode==='start'){
  await v.page.keyboard.press('KeyB');if((await v.state()).survey?.first)await v.page.keyboard.press('KeyV');await wait(1500);await v.snap('start-0');await v.page.mouse.move(width*.6,height*.45);await wait(700);await v.snap('start-1')
  for(const [x,y] of [[.6,.45],[.7,.5],[.55,.35],[.65,.6],[.75,.4]]){await v.page.mouse.move(width*x,height*y);await wait(400);if(await v.page.evaluate(()=>!window.kw.survey?.error&&window.kw.survey?.ghost)){await v.page.mouse.click(width*x,height*y);break}}
  await wait(900);await v.snap('start-2');await v.page.keyboard.press('KeyB');await wait(1500);await v.snap('start-3')
  if(process.env.BOAT){
   await wait(5000);const p=await v.page.evaluate(()=>{const b=Object.values(window.kw.hearths)[0].boat;return [b.p.slice(-4),b.in-window.kw.w.time]});console.log(p);const [[a,b,x,z]]=p,L=hypot(x-a,z-b)
   await v.page.evaluate(([x,z])=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x,z,yaw:0}),150)},[x+(x-a)/L*6+3,z+(z-b)/L*6+7]);await wait(p[1]*1000-15000)
  }
  for(let i=0;i<9;i++){
   await wait(process.env.BOAT?2400:3600);const b=await v.page.evaluate(()=>{const l=[...window.kw.holds.live.values()][0];return l&&{boat:l.boat&&{x:l.boat.x,z:l.boat.z},folk:[...l.folk.values()].filter(f=>f.seen).map(f=>({x:f.x,z:f.z,a:f.q.a}))}}),q=(await v.state()).travel,at=process.env.BOAT?b?.boat||b?.folk[0]:b?.folk[0]||b?.boat
   if(at)await v.face(Math.atan2(at.x-q.x,q.z-at.z),-.03);await wait(250);await v.snap('start-4'+i)
  }
  console.log(await v.page.evaluate(()=>JSON.stringify([window.kw.w.province.holds,window.kw.survey?.error])))
 }
 if(process.env.HOUSE&&hold.house){
  // Round the outside, then in by the door.
  const {at}=hold.house,c={x:at.x+3,z:at.z+1.5};console.log(JSON.stringify(await v.page.evaluate(()=>window.kw.w.time)))
  const go=async(x,z,lx,lz,pitch,n)=>{await v.page.evaluate(([x,z])=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x,z,yaw:0}),140)},[x,z]);await wait(700);const q=(await v.state()).travel;await v.face(Math.atan2(lx-q.x,q.z-lz),pitch);await wait(500);await v.snap(n)}
  await go(c.x-4,c.z+8,c.x,c.z,.05,'house-front');await go(c.x+9,c.z+4,c.x,c.z,.05,'house-side');await go(c.x,c.z+3.6,c.x-3,c.z-2,-.08,'house-door')
  for(let i=0;i<4;i++){await wait(2600);await v.snap('house-in-'+i)}
  await v.page.keyboard.press('KeyB');if((await v.state()).survey?.first)await v.page.keyboard.press('KeyV');await wait(900);await v.page.click('[data-do="house"]').catch(()=>{});await wait(1300);await v.snap('house-plan');await v.page.keyboard.press('KeyB')
 }
 if(mode==='life'&&process.env.CLOSE){
  // Walk up to each of them in turn.
  const n=await v.page.evaluate(()=>[...window.kw.holds.live.values()][0].folk.size)
  for(let i=0;i<Math.min(n,+process.env.CLOSE);i++){
   const at=await v.page.evaluate(i=>{const f=[...[...window.kw.holds.live.values()][0].folk.values()][i];return f.seen&&{x:f.x,z:f.z,a:f.a,clip:f.clip,doing:f.q.a,n:f.q.n}},i);if(!at)continue
   const a=at.a+.45,R=2.7;await v.page.evaluate(([x,z])=>{window.kwSend('soar',{op:'up'});setTimeout(()=>window.kwSend('soar',{op:'land',x,z,yaw:0}),120)},[at.x-R*sin(a),at.z-R*cos(a)]);await wait(520)
   const q=(await v.state()).travel,f=await v.page.evaluate(i=>{const f=[...[...window.kw.holds.live.values()][0].folk.values()][i];return {x:f.x,z:f.z}},i)
   await v.face(Math.atan2(f.x-q.x,q.z-f.z),-.1);await wait(250);await v.snap('folk-'+String(i).padStart(2,'0'));console.log(i,at.n,at.doing,at.clip)
  }
 }
 console.log('errors',v.errors.length,v.errors.slice(0,3))
}finally{await v.close()}
