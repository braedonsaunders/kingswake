import {setRank} from '../shared/growth.js'
// Chrome with keys and mouse: up the watchtower, the harbour light and the
// rampart, about the top, a shot over the rail, and down again.
import assert from 'node:assert/strict'
process.env.VITE_DIAG='1'
const {voyage,wait}=await import('./harness.mjs'),{nearbyGrove}=await import('../shared/grove.js')
const only=process.argv[2]?.split(',')||['watchtower','beacon','wall']
const spots={}
const v=await voyage('ladders',({world,p,w,ashore})=>{
 const {atlas}=world
 p.shipless=false;p.god=true;w.time=700
 // The flattest bit of shore there is, clear of the towns.
 let best=null
 for(let i=0;i<4000;i++){const x=-21420+(i%64)*14-448,z=-2930+Math.floor(i/64)*14-434;let lo=1e9,hi=-1e9;for(let a=-14;a<=14;a+=7)for(let c=-8;c<=8;c+=8){const y=atlas.height(x+a,z+c);lo=Math.min(lo,y);hi=Math.max(hi,y)}if(lo>1.5&&hi<30&&(!best||hi-lo<best.d))best={x:Math.round(x),z:Math.round(z),y:hi,d:hi-lo}}
 for(const [kind,dx] of [['watchtower',-10],['beacon',0],['wall',9]]){const b={id:++w.serial,kind,x:best.x+dx,z:best.z,y:best.y+.1,r:0,owner:p.id,done:true,paid:{},cost:{},count:1,total:1,baseDepth:3};w.province.builds.push(b);spots[kind]=b}
 for(const n of nearbyGrove(atlas.source||atlas,best.x,best.z,32))w.province.felled[n.id]=-1
 p.goods={...p.goods,wood:20};p.belt=['bow','axe','hammer','pick','shovel',null,null,null];setRank(p,'marksman',20);p.gear.bow=2;p.goods.broadhead=20
 const b=spots[only[0]];ashore(b.x+3,b.z+15,atlas.height(b.x+3,b.z+15),-.2)
},{init:()=>{const W=WebSocket;window.WebSocket=class extends W{constructor(...a){super(...a);this.addEventListener('message',e=>{if(typeof e.data!=='string'||!e.data.includes('"stick"'))return;const find=o=>o&&typeof o==='object'&&(o.move==='stick'||o.op==='stick'||o.type==='stick'||o.kind==='stick'||o.event==='stick'?o.at:Object.values(o).map(find).find(Boolean)),at=find(JSON.parse(e.data));if(at)(window.kwStick??=[]).push(at)})}}}})
const {state,snap,key,page}=v,at=(b,u,w)=>[b.x+u,b.z+w]
const gaze=async(yaw,pitch)=>{for(let i=0;i<5;i++)await v.look(yaw,pitch)}
const text=async()=>(await page.locator('#prompt').textContent())?.trim()
const plan={watchtower:{foot:[0,.55],yaw:0,up:7.04},beacon:{foot:[0,.55],yaw:0,up:13.64},wall:{foot:[0,-1.7],yaw:Math.PI,up:2.674}}
try{
 for(const kind of only){
  const b=spots[kind],{foot,yaw,up}=plan[kind];console.log(kind,b.x,b.y,b.z)
  if(kind!=='wall'){
   if(kind!==only[0])await v.walk(...at(b,0,11),{run:true,near:1.5})
   await gaze(0,.3);await snap(kind+'-0-outside');await v.walk(...at(b,...foot),{near:.35});await gaze(0,.1)
  }else{await v.walk(...at(b,5,-3.5));await v.walk(...at(b,0,-3.6));await gaze(Math.PI,.05);await snap('wall-0-behind');await v.walk(...at(b,...foot),{near:.4});await gaze(yaw,.1)}
  await wait(500);console.log(' foot prompt',await text());assert.match(await text(),/Climb the ladder/);await snap(kind+'-1-foot')
  if(kind!=='wall'){await gaze(0,1.2);await snap(kind+'-1b-looking-up');await gaze(0,.1)}
  await key('KeyE');await wait(800)
  let q=(await state()).travel;assert.ok(q.rung,'on it');console.log(' on it',(q.y-b.y).toFixed(2),await text())
  const T=Date.now();await page.keyboard.down('KeyW');await v.until(s=>s.travel.y>b.y+up*.5);await page.keyboard.up('KeyW');await wait(200);await snap(kind+'-2-half')
  if(kind!=='wall'){q=(await state()).travel;await gaze(q.yaw,-1.2);await snap(kind+'-2b-half-looking-down');await gaze(q.yaw,.2)}
  await page.keyboard.down('KeyW');await v.until(s=>!s.travel.rung);await page.keyboard.up('KeyW');await wait(700)
  q=(await state()).travel;console.log(' top',(q.y-b.y).toFixed(3),'after',Date.now()-T,'ms at',(q.x-b.x).toFixed(2),(q.z-b.z).toFixed(2));assert.ok(Math.abs(q.y-b.y-up)<.01)
  await snap(kind+'-3-top-arrived')
  const out={watchtower:[[1.2,-1.3],[1.3,1.2],[0,1.3]],beacon:[[0,.4],[0,2]],wall:[]}[kind];for(const p of out)await v.walk(...at(b,...p),{near:.25,t:9000})
  await gaze(Math.PI,-.12);await snap(kind+'-4-view');await gaze(Math.PI,-.75);await snap(kind+'-5-over-the-rail')
  // An arrow from up here clears the rail and comes down well out in the clearing.
  if(kind==='watchtower'){
   await gaze(Math.PI,-.3);await key('Digit1');await wait(700);await page.mouse.down({button:'right'});await wait(1300);await snap(kind+'-5b-drawn')
   await page.mouse.down();await wait(80);await page.mouse.up();await wait(260);await snap(kind+'-5c-shot');await page.mouse.up({button:'right'});await wait(1500)
   const hit=await page.evaluate(()=>window.kwStick?.at(-1)),far=hit&&Math.hypot(hit.x-b.x,hit.z-b.z);console.log(' arrow came down',far?.toFixed(1),'m out');assert.ok(far>8,'the arrow cleared the rail')
   await key('Digit2');await wait(300)
  }
  // The hatch from above.
  if(kind!=='wall')await v.walk(...at(b,0,.35),{near:.25,t:9000})
  await gaze(kind==='wall'?0:0,kind==='wall'?-1:-.95);await wait(300);console.log(' top prompt',await text());await snap(kind+'-6-hole');assert.match(await text(),/Climb down/)
  // Leaning on W does not drop them through it.
  if(kind!=='wall'){await key('KeyW',900);assert.ok(Math.abs((await state()).travel.y-b.y-up)<.01,'kept out of the hatch')}
  if(kind!=='wall')await v.walk(...at(b,0,.35),{near:.25,t:9000})
  await gaze(0,kind==='wall'?-1:-.95);await wait(300);assert.match(await text(),/Climb down/)
  await key('KeyE');await wait(800);q=(await state()).travel;assert.ok(q.rung,'on it, going down');await snap(kind+'-7-starting-down')
  await page.keyboard.down('KeyS');await v.until(s=>!s.travel.rung);await page.keyboard.up('KeyS');await wait(500);q=(await state()).travel;console.log(' down',(q.y-b.y).toFixed(3));await snap(kind+'-8-down')
  if(kind!=='wall')await v.walk(...at(b,0,5),{near:.6})
 }
 assert.deepEqual(v.errors.filter(e=>!/403|font/i.test(e)),[]);console.log('PASS')
}catch(e){console.log(e.message,await text());await snap('failed');process.exitCode=1}finally{await v.close()}
