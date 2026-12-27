// People take up room, feel an axe, and mind their manners. Keys and mouse.
//  OUT=dir TOWN=west node tests/touch.mjs
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {district} from '../shared/streets.js'
import {rounds} from '../shared/rounds.js'
import {loadAtlas} from '../server/atlas.js'
const port=process.env.TOWN||'west',atlas=loadAtlas(),d=district(atlas,atlas.ports.find(p=>p.id===port)),r=rounds(d)
// Someone about to stand still for a while with room on one side of them.
let pick
for(let t=300;t<1300&&!pick;t++)for(const q of r.who){const s=r.at(q.k,t);if(q.kind==='guard'||s.walk||s.since>1||s.left<26)continue
 for(let i=0;i<16;i++){const a=i*Math.PI/8;let ok=true;for(let k=1;k<=10;k++){const w=d.world(s.x+Math.sin(a)*k*.45,s.z-Math.cos(a)*k*.45);if(d.blocked(w.x,w.z)||Math.abs(d.level(s.x+Math.sin(a)*k*.45,s.z-Math.cos(a)*k*.45)-d.level(s.x,s.z))>.1)ok=false}
  if(ok){const w=d.world(s.x+Math.sin(a)*4.2,s.z-Math.cos(a)*4.2),o=d.world(s.x,s.z);pick={t,act:s.act,from:w,to:o,y:d.ground(w.x,w.z)};break}}
 if(pick)break}
console.log(port,JSON.stringify(pick))
const v=await voyage(process.env.NAME||'touch',({p,w,ashore})=>{w.time=pick.t-3;w.stock.gold=60;ashore(pick.from.x,pick.from.z,pick.y,Math.atan2(pick.to.x-pick.from.x,pick.from.z-pick.to.z));p.district=port;p.ship.marks=30},{quality:process.env.QUALITY||'balanced'})
const near=async()=>{const s=await v.state(),q=s.travel,f=s.folk?.map(b=>({...b,d:Math.hypot(b.x-q.x,b.z-q.z)})).sort((a,b)=>a.d-b.d)[0];return {s,q,f}}
try{
 if((await v.state()).player.tool!=='axe')await v.key('Digit1');await wait(700);await v.snap('drawn')
 await v.key('KeyR');await wait(700);let s=await v.state();console.log('R →',s.player.tool);await v.snap('away');assert.equal(s.player.tool,'hands')
 await v.key('KeyR');await wait(700);s=await v.state();console.log('R again →',s.player.tool);assert.equal(s.player.tool,'axe')
 await v.key('Digit1');await wait(700);s=await v.state();console.log('same number →',s.player.tool);assert.equal(s.player.tool,'hands')
 // Straight at them.
 await v.page.keyboard.down('KeyW');let least=9
 for(let i=0;i<45;i++){const {q,f}=await near();if(f){least=Math.min(least,f.d);if(f.d<4)await v.look(Math.atan2(f.x-q.x,q.z-f.z))}await wait(50)}
 await v.page.keyboard.up('KeyW');console.log('closest',least.toFixed(2),'said',JSON.stringify((await v.state()).heard));await v.snap('against');assert.ok(least>.5&&least<.9)
 await v.key('Digit1');await wait(700)
 const {q,f}=await near();await v.face(Math.atan2(f.x-q.x,q.z-f.z),-.1)
 await v.page.mouse.down();await wait(420);await v.snap('hit');await wait(350);await v.page.mouse.up();await v.snap('hit2');console.log('hit',JSON.stringify((await near()).f),JSON.stringify((await v.state()).heard),JSON.stringify((await v.state()).player.justice))
 for(let i=0;i<7;i++){await v.page.mouse.down();await wait(800);await v.page.mouse.up();const n=await near();if(n.f){await v.look(Math.atan2(n.f.x-n.q.x,n.q.z-n.f.z));if(n.f.down)break}}
 await wait(600);await v.snap('down');console.log('down',JSON.stringify((await near()).f),JSON.stringify((await v.state()).heard));await wait(4000);await v.snap('after')
 assert.deepEqual(v.errors,[]);console.log('ok touch')
}finally{await v.close()}
