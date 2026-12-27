// The small things along the shore, tried with real keys: a swing, a log, a bench, berries, chess, a sauna.
import assert from 'node:assert/strict'
import {voyage,wait} from './harness.mjs'
import {siteById} from '../shared/sites.js'
const only=process.argv.slice(2)
const near=(id,x=0,z=2.4,extra)=>({at,p,w})=>{const s=siteById.get(id);at(id,x,z,undefined,(s.yaw?-s.yaw:0));w.time=900;p.belt=['axe','pick','shovel'];p.tool='hands';extra?.({p,w})}
const odd=async v=>(await v.state()).odd
async function trip(name,setup,run){
 const v=await voyage('odd-'+name,setup)
 try{await wait(4200);await run(v);assert.deepEqual(v.errors,[])}catch(e){await v.snap('failed');throw e}finally{await v.close()}
}
const runs={
 swing:()=>trip('swing',near('swing1',.3,-.9),async v=>{
  await v.snap('0');await v.use('swing1','rope');await v.snap('1');await wait(650);await v.snap('2');await wait(420);await v.snap('3');await wait(450);await v.snap('4');await wait(420);await v.snap('5')
  const s=await v.until(s=>!s.odd.fling);assert.ok(s.travel.swim,'should be in the lake');await wait(1500);await v.snap('6');assert.equal(s.odd.found,1)
 }),
 bench:()=>trip('bench',near('bench2',.8,2),async v=>{
  await v.use('bench2','seat');await wait(3600);await v.snap('1');await wait(16000);await v.snap('2');await v.page.keyboard.down('KeyW');await wait(500);await v.page.keyboard.up('KeyW');await v.until(s=>!s.odd.seat)
 }),
 birl:()=>trip('birl',near('birl1',-1.7,6),async v=>{
  await v.stroll('birl1',[[-1.7,11.6]],{near:.5});await v.use('birl1','log');await v.until(s=>s.odd.birl)
  // Leans against the fall, late and with a heavy hand.
  const end=Date.now()+60000;let held='',shots=0,best=0
  while(Date.now()<end){const s=await odd(v);if(!s.birl||s.birl.off)break;best=s.birl.t;const q=s.birl.a+s.birl.v*.35,k=q>.03?'KeyA':q<-.03?'KeyD':'';if(k!==held){if(held)await v.page.keyboard.up(held);if(k)await v.page.keyboard.down(k);held=k}if(best>4&&!shots++)await v.snap('1');await wait(15)}
  if(held)await v.page.keyboard.up(held);console.log('stood for',best.toFixed(1));await wait(300);await v.snap('2');const s=await v.until(s=>!s.odd.birl);assert.ok(s.travel.swim);await wait(1200);await v.snap('3')
 }),
 berries:()=>trip('berries',near('berries1',.4,3),async v=>{for(let i=0;i<11;i++){await v.use('berries1','patch');await wait(560)}await wait(900);await v.snap('1');await wait(1600);await v.snap('2');await wait(3600);await v.snap('3')}),
 chess:()=>trip('chess',near('chess1',0,2),async v=>{await v.use('chess1','board');await wait(700);await v.snap('1');await v.page.click('[data-odd=move]');await wait(900);await v.snap('2');await v.page.click('[data-odd=go]');await wait(900);await v.snap('3')}),
 sauna:()=>trip('sauna',near('sauna2',0,3.4),async v=>{
  await v.stroll('sauna2',[[0,2.2],[.15,.35]],{near:.35});await v.snap('0');await v.use('sauna2','stones');await wait(900);await v.snap('1');await v.stroll('sauna2',[[.1,2.4],[0,siteById.get('sauna2').shore+6]],{near:.8,run:true,t:20000}).catch(()=>{});await v.page.keyboard.down('KeyW');await v.until(s=>!s.odd.hot);await v.page.keyboard.up('KeyW');await wait(1400);await v.snap('2')
 }),
 lures:()=>trip('lures',near('lures1',.8,2.6),async v=>{await v.snap('0');await v.use('lures1','lure');await wait(700);await v.snap('1')}),
 bell:()=>trip('bell',near('bell1',0,2.4),async v=>{await v.use('bell1','bell');await wait(2200);await v.snap('1')}),
 privy:()=>trip('privy',near('privy1',0,3),async v=>{await v.use('privy1','door');await wait(700);await v.snap('1');await v.page.click('[data-say="0"]');await wait(500);await v.page.click('[data-say="0"]');await wait(500);await v.page.click('[data-say="0"]');await wait(700);await v.snap('2')}),
 slate:()=>trip('slate',near('birl2',-1.7,6,({w})=>{w.province.slate={birl2:[{name:'Jory',t:41.2},{name:'Rowan',t:18.6}]}}),async v=>{await v.use('birl2','board');await wait(600);await v.snap('1')})
}
for(const [name,run] of Object.entries(runs))if(!only.length||only.includes(name)){await run();console.log('ok',name)}
