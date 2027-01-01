// The pages behind View are the same ones in a boat as on foot, and the bumpers turn them.
process.env.VITE_DIAG='1'
import assert from 'node:assert/strict'
const {voyage,wait}=await import('./harness.mjs'),{fakePad,thumbs}=await import('./gamepad.mjs'),{vessel}=await import('../shared/navy.js')
const v=await voyage('boatmenu',({p,w})=>{
 w.time=640;p.travel=null;p.atYard=false;p.shipless=false
 Object.assign(p.ship,vessel(p.id,{id:'west',x:-17000,z:1500,yaw:.35},'liner'),{active:true,anchor:false,sail:1,canvas:.3,speed:4,ambush:1e8,grace:1e8})
},{width:1280,height:720,init:fakePad})
const {page}=v
try{
 await v.until(s=>s.mode==='nav',60000);await wait(1200)
 const pad=thumbs(page,v.snap),leaves=()=>page.evaluate(()=>[...document.querySelectorAll('#ledger:not([hidden]) [data-leaf]')].map(e=>e.dataset.leaf+(e.classList.contains('active')?'*':'')))
 await pad.down('A',0);await wait(750);await pad.press('View');await wait(900);await v.snap('open')
 const first=await leaves();assert.equal(first.length,8,'pages at sea: '+first)
 const seen=[]
 for(let i=0;i<8;i++){const at=(await leaves()).find(k=>k.endsWith('*'));seen.push(at);if(i===3)await v.snap('page');await pad.press('RB');await wait(420)}
 assert.equal(new Set(seen).size,8,'RB went through '+seen.join(' '))
 const back=(await leaves()).find(k=>k.endsWith('*'));await pad.press('LB');await wait(420)
 assert.notEqual((await leaves()).find(k=>k.endsWith('*')),back,'LB did nothing')
 await pad.press('B');await v.until(s=>s.mode==='nav',4000)
 assert.equal((await v.state()).nav?.page??'helm','helm')
 console.log('boat menu: ok',seen.join(' '))
}finally{await v.close()}
