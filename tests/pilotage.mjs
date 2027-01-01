// Off the pier and back on to it, as it is seen: a sheet of pictures of each.
import {voyage,wait} from './harness.mjs'
import {helm} from './helm.js'
import assert from 'node:assert/strict'
const hull=process.env.HULL||'swift',v=await voyage('pilotage',({world,p})=>{
 p.shipless=false;world.w.time=+(process.env.AT||60);p.ship.hull=hull;p.ship.port=process.env.PORT||'west';world.action;const s=p.ship
 return import('../server/navy.js').then(({pullUp,portOf})=>{pullUp(world,s,portOf(world,s.port));helm(p);p.district=''})
},{width:1200,height:720})
const {page}=v,ship=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()).player.ship),state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
try{
 await page.waitForFunction(()=>/Cast off/.test(document.getElementById('prompt').textContent),null,{timeout:60000});await v.snap('0-wheel')
 await page.keyboard.press('KeyE');const t0=Date.now();let i=0
 for(;i<56;i++){await v.snap('1-off-'+String(i).padStart(2,'0'));await wait(Math.max(0,(i+1)*900-(Date.now()-t0)));if(i>3&&!(await ship()).pilotage)break}
 const s=await ship();assert.ok(s.active&&!s.pilotage&&s.speed>1.5);console.log('off in',((Date.now()-t0)/1000).toFixed(1),'s, speed',s.speed.toFixed(1))
 await wait(3000);await v.snap('2-away')
 await page.keyboard.down('KeyS');await wait(1700);await page.keyboard.up('KeyS')
 await page.waitForFunction(()=>/Dock at/.test(document.getElementById('nv-use')?.textContent||''),null,{timeout:20000})
 await page.keyboard.press('KeyF');const t1=Date.now()
 for(i=0;i<50;i++){await v.snap('3-in-'+String(i).padStart(2,'0'));await wait(Math.max(0,(i+1)*900-(Date.now()-t1)));if((await state()).mode==='play')break}
 await wait(600);await v.snap('4-landing');await wait(2200);await v.snap('5-deck');const q=await state();assert.equal(q.mode,'play');assert.ok(q.travel?.aboard);console.log('in after',((Date.now()-t1)/1000).toFixed(1),'s')
 assert.deepEqual(v.errors||[],[])
}finally{await v.close()}
