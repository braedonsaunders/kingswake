// Hooks, over the rail, a fight, the chest and the colours, all with keys and a
// mouse. node tests/boarding.mjs (HULL=crown for a bigger one)
import {voyage,wait} from './harness.mjs'
import {vessel} from '../shared/navy.js'
import {hullPlan,form} from '../shared/hullDeck.js'
const HULL=process.env.HULL||'brig',plan=hullPlan(HULL),f=form(HULL)
const fail=m=>{throw Error(m)}
const v=await voyage('boarding',({p,w})=>{
 w.time=640;const s=p.ship;p.travel=null;p.atYard=false;p.first={s:9};p.god=true;p.quests={rev:0,track:'',open:{},done:{},stays:[]}
 Object.assign(s,{active:true,anchor:true,sail:0,canvas:0,x:-17000,z:1500,yaw:1.6,speed:0,grace:1e9,ambush:1e9,total:0})
 const e=vessel(-++w.fleet.seq,{x:s.x+30,z:s.z+12,yaw:1.2},HULL);Object.assign(e,{name:'The Test',company:1,rig:12,sail:0,speed:0});w.fleet.enemies.push(e)
},{width:1000,height:600})
const {page}=v;page.setDefaultTimeout(5000)
const see=()=>v.state(),prompt=()=>page.evaluate(()=>document.getElementById('prompt').innerText)
const press=async(k,ms)=>{await page.keyboard.down(k);await wait(ms);await page.keyboard.up(k)}
try{
 await v.until(s=>s.mode==='nav',60000);await wait(2000);await v.key('KeyF',90)
 await page.waitForSelector('.nv-storm .nv-gold',{timeout:20000});await v.key('KeyE',90)
 let s=await v.until(s=>s.boarding&&!s.boarding.vault,15000);await v.snap('deck')
 const lake=(x,z)=>{const e=s.boarding.at;return {x:e.x+x*Math.cos(e.yaw)-z*Math.sin(e.yaw),z:e.z+x*Math.sin(e.yaw)+z*Math.cos(e.yaw)}}
 const turn=async(x,z,pitch=-.1)=>{const t=lake(x,z),q=s.travel;await v.face(Math.atan2(t.x-q.x,q.z-t.z),pitch)}
 for(let i=0;i<160;i++){
  s=await see();const b=s.boarding;if(!b)fail('off the deck '+JSON.stringify(s.travel));if(b.clear)break
  const m=b.men.map(m=>({x:m[1],z:m[2],d:Math.hypot(m[1]-b.x,m[2]-b.z)})).sort((a,c)=>a.d-c.d)[0];if(!m){await wait(200);continue}
  await turn(m.x,m.z);if(m.d>2.1)await press('KeyW',170);else{await page.mouse.down();await wait(60);await page.mouse.up();await wait(200)}
 }
 s=await v.until(s=>s.boarding?.clear,4000);await v.snap('clear')
 const go=async(x,z,near=.5)=>{for(let i=0;i<70;i++){s=await see();const b=s.boarding;if(!b)fail('lost the deck');const d=Math.hypot(b.x-x,b.z-z);if(d<near)return;await turn(x,z);await press('KeyW',Math.min(260,d*130))}fail('cannot reach '+x+','+z+' from '+JSON.stringify(s.boarding))}
 const stair=f.stairs[0].x;await go(stair-(stair?0:1.2),plan.half*.6-f.run-1.2);await go(stair,plan.half*.6-f.run-.5);await go(stair,plan.half*.6+.8);await go(plan.chest.x+.9,plan.chest.z,.45)
 await turn(plan.chest.x,plan.chest.z,-.5);await wait(250);if(!/chest/.test(await prompt()))fail('no chest: '+await prompt());await v.key('KeyE',90);await wait(900)
 await go(plan.colours.x,plan.colours.z-1,.45);await turn(plan.colours.x,plan.colours.z+4,.1);await wait(250);if(!/colours/.test(await prompt()))fail('no colours: '+await prompt());await v.key('KeyE',90)
 s=await v.until(s=>s.mode==='nav',9000);await wait(1200);s=await see();if(!(s.nav.ship.prizes===1&&!s.nav.ship.board))fail('no prize');await v.snap('prize')
 if(v.errors.length)fail(v.errors[0]);console.log('ok boarding',HULL)
}catch(e){console.log('FAIL',e.message);process.exitCode=1}
await v.close()
