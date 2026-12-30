import {skipOpening} from './skipOpening.mjs'
import {sale,castOff,face} from './castOff.mjs'
// Two people on one lake: names over heads, marks on the chart, and the way
// back to each other on foot and at sea. URL=… node tests/crew.mjs
import {fakePad,thumbs} from './gamepad.mjs'
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {steady,pulse} from './harness.mjs'
const url=process.env.URL||'http://127.0.0.1:4181/',out=process.env.OUT||'output/crew';mkdirSync(out,{recursive:true})
const wait=ms=>new Promise(r=>setTimeout(r,ms)),errors=[],browser=await chromium.launch({channel:'chrome',headless:true,args:steady})
const open=async()=>{
 const c=await browser.newContext({viewport:{width:1280,height:760}}),p=await c.newPage();p.setDefaultTimeout(90000)
 await p.addInitScript(pulse);await p.addInitScript(fakePad);await p.addInitScript(()=>{localStorage.kwOptions??=JSON.stringify({quality:'balanced',mute:true})})
 p.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message)){errors.push(e.message);console.log(e.stack.slice(0,500))}});p.on('console',m=>m.type()==='error'&&!/vite|24678|404/.test(m.text())&&errors.push(m.text().slice(0,300)));return p
}
const st=p=>p.evaluate(()=>JSON.parse(window.render_game_to_text())),snap=(p,n)=>p.screenshot({path:out+'/'+n+'.jpg',type:'jpeg',quality:92})
const until=async(p,f,t=90000)=>{const end=Date.now()+t;let s;while(Date.now()<end){s=await st(p).catch(()=>null);if(s&&f(s))return s;await wait(120)}throw Error('Timeout '+f+' '+JSON.stringify([s?.mode,s?.travel]))}
const join=async(p,name)=>{await p.keyboard.press('Escape');await wait(500);await snap(p,'pause-'+name);await p.click('.crewmates [data-do^="mate-"]')}
const start=async name=>{
 const p=await open();await p.goto(url);await p.fill('#name',name);await p.fill('#pass','red canoe');await p.click('#start-btn')
 await until(p,s=>s.mode==='play');await skipOpening(p)
 // People arriving together start on different sides of the pier.
 // The second can be beyond earshot, or looking past the auctioneer.
 if(!await p.evaluate(()=>!!document.pointerLockElement))await p.mouse.click(500,360)
 const {travel:q}=await st(p),o=await p.evaluate(()=>{
  const {x,z}=kw.townAt().npc.find(n=>n.role==='market')
  return {x,z}
 })
 await face(p,Math.atan2(o.x-q.x,q.z-o.z))
 if(Math.hypot(o.x-q.x,o.z-q.z)>2.5){
  await p.keyboard.down('KeyW')
  try{await until(p,s=>/Talk to Osric/.test(s.prompt),3500)}finally{await p.keyboard.up('KeyW')}
 }
 await sale(p);console.log('ashore',name);return p
}
try{
 const a=await start('Rowan'),b=await start('Iris');await wait(1500)
 await a.keyboard.down('KeyW');await wait(3200);await a.keyboard.up('KeyW');await wait(600);await snap(b,'1-name');await snap(a,'1-other')
 console.log('tag',await b.textContent('#crew-tags'))
 // A shared rumour is an offer, not an instruction to replace a friend's pin.
 await a.keyboard.press('KeyL')
 const click=(p,k)=>p.click(k,{timeout:10000})
 await click(a,'[data-q="tab Nearby"]');await click(a,'[data-q="read bowls"]');await click(a,'[data-q="track"]')
 await until(a,s=>s.quests.track==='bowls',6000);await a.keyboard.press('KeyL');await wait(500)
 await a.keyboard.press('Escape');await click(a,'[data-do^="lead-"]');await wait(700)
 assert.ok(!(await st(b)).quests.track)
 await b.keyboard.press('Escape');await snap(b,'rumour')
 await click(b,'[data-do="rumour-bowls"]');await until(b,s=>s.quests.track==='bowls',6000)
 await b.keyboard.press('Escape');await wait(500)
 assert.equal(await b.locator('[data-do="rumour-bowls"]').count(),0)
 await b.keyboard.press('Escape');await wait(400);console.log('ok shared rumour')
 // Rowan sails. Iris follows from the quay.
 await a.keyboard.press('KeyN');await wait(1800);await snap(a,'ship');await until(a,s=>s.mode==='nav');console.log('ship', (await st(a)).nav.page);if((await st(a)).nav.page!=='helm')await a.click('[data-nav="depart"]');await castOff(a);await until(a,s=>s.nav?.page==='helm');await a.keyboard.press('KeyW');await a.keyboard.press('KeyW');await wait(9000);await snap(b,'2-from-shore')
 console.log('from shore',await b.textContent('#crew-tags'))
 await join(b,'sea');await until(b,s=>s.mode==='nav'&&s.nav?.page==='helm',60000).catch(async e=>{await snap(b,'stuck');throw e});await wait(3000);await snap(b,'3-at-sea');await snap(a,'3-at-sea-other')
 const [A,B]=[(await st(a)).nav.ship,(await st(b)).nav.ship],gap=Math.hypot(A.x-B.x,A.z-B.z);console.log('ships apart',gap.toFixed(0));assert.equal(A.id,B.id);assert.ok(gap<10)
 const deck=async()=> (await st(b)).nav.deck
 const startAt=await deck();assert.ok(startAt);await snap(b,'deck')
 await b.keyboard.down('KeyW')
 await until(b,s=>s.nav?.deck?.z<2.25,8000);await b.keyboard.up('KeyW')
 await wait(600)
 console.log('downstairs',await deck())
 await until(a,s=>s.nav?.crew?.[0]?.z<2.5,6000)
 await b.evaluate(()=>document.dispatchEvent(new MouseEvent('mousemove',{bubbles:true,movementX:740})))
 await wait(650);await snap(b,'beside');console.log('near',await deck())
 await until(b,s=>s.nav?.deck?.near==='right',3500)
 await b.keyboard.press('KeyE');await until(a,s=>s.nav?.ship?.stations?.right,6000)
 await until(b,s=>s.nav?.deck?.job==='right',5000);await b.keyboard.press('KeyE');await until(b,s=>!s.nav?.deck?.job,5000)
 const pad=thumbs(b,()=>{});await pad.press('L3',180);await wait(450);await snap(b,'x');console.log('prompt',await b.textContent('#nv-use'),await deck());await pad.press('X',220)
 await until(b,s=>s.nav?.aim?.bank==='right',7000);await snap(b,'gun')
 const before=(await st(a)).nav.ship.ready.right;await pad.press('RT',250)
 await until(a,s=>s.nav?.ship.ready.right>before,6000)
 await pad.press('B',200);await until(a,s=>!s.nav?.ship?.stations?.right,6000)
 const old=(await deck()).z
 await pad.push('L',-.85,0,330);await wait(400);assert.ok(Math.abs((await deck()).z-old)>.3)
 await b.keyboard.press('KeyC');await until(b,s=>s.nav?.page==='jobs');await snap(b,'jobs')
 await b.click('[data-nav="station/watch"]');await until(a,s=>s.nav?.ship?.stations?.watch)
 await b.keyboard.press('KeyC');await until(b,s=>s.nav?.page==='jobs')
 await b.keyboard.press('Digit1');await until(a,s=>s.nav?.ship?.stations?.trim)
 await b.keyboard.press('BracketLeft');await until(a,s=>s.nav?.ship?.trim!=null)
 await snap(b,'trim')
 await b.keyboard.press('KeyM');await wait(1500);await snap(b,'4-chart');await b.keyboard.press('Escape');await wait(500)
 assert.deepEqual(errors,[]);console.log('ok crew')
}catch(e){console.log(errors.slice(0,5));throw e}finally{await browser.close()}
