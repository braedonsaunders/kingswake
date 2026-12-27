// Two people on one lake: names over heads, marks on the chart, and the way
// back to each other on foot, at sea and at home. URL=… node tests/crew.mjs
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
import {steady,pulse} from './harness.mjs'
const url=process.env.URL||'http://127.0.0.1:4181/',out=process.env.OUT||'output/crew';mkdirSync(out,{recursive:true})
const wait=ms=>new Promise(r=>setTimeout(r,ms)),errors=[],browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist',...steady]})
const open=async()=>{
 const c=await browser.newContext({viewport:{width:1280,height:760}}),p=await c.newPage();p.setDefaultTimeout(90000)
 await p.addInitScript(pulse);await p.addInitScript(()=>{localStorage.kwOptions??=JSON.stringify({quality:'balanced',mute:true})})
 p.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message)){errors.push(e.message);console.log(e.stack.slice(0,500))}});p.on('console',m=>m.type()==='error'&&!/vite|24678|404/.test(m.text())&&errors.push(m.text().slice(0,300)));return p
}
const st=p=>p.evaluate(()=>JSON.parse(window.render_game_to_text())),snap=(p,n)=>p.screenshot({path:out+'/'+n+'.jpg',type:'jpeg',quality:92})
const until=async(p,f,t=90000)=>{const end=Date.now()+t;let s;while(Date.now()<end){s=await st(p).catch(()=>null);if(s&&f(s))return s;await wait(120)}throw Error('Timeout '+f+' '+JSON.stringify([s?.mode,s?.travel]))}
const join=async(p,name)=>{await p.keyboard.press('Escape');await wait(500);await snap(p,'pause-'+name);await p.click('.crewmates button')}
try{
 const a=await open();await a.goto(url);await a.click('[data-do="new"]');await wait(400);await a.fill('#name','Rowan');await a.click('#start-btn');await until(a,s=>s.mode==='play')
 await a.keyboard.press('Escape');await wait(500);await a.click('[data-do="invite"]');await wait(300);const link=await a.inputValue('#link');await a.keyboard.press('Escape');await wait(300);if((await st(a)).mode!=='play')await a.keyboard.press('Escape')
 const b=await open();await b.goto(link);await b.click('[data-do="enter"]');await wait(300);await b.fill('#name','Iris');await b.click('#start-btn');await until(b,s=>s.mode==='play');await wait(2500)
 await a.keyboard.down('KeyW');await wait(3200);await a.keyboard.up('KeyW');await wait(600);await snap(b,'1-name');await snap(a,'1-other')
 console.log('tag',await b.textContent('#crew-tags'))
 // Rowan sails. Iris follows from the quay.
 await a.keyboard.press('KeyN');await until(a,s=>s.mode==='nav');await wait(1200);await a.click('#depart, [data-nav="depart"]');await until(a,s=>s.nav?.page==='helm');await a.keyboard.press('KeyW');await a.keyboard.press('KeyW');await wait(9000);await snap(b,'2-from-shore')
 console.log('from shore',await b.textContent('#crew-tags'))
 await join(b,'sea');await until(b,s=>s.mode==='nav'&&s.nav?.page==='helm',25000).catch(async e=>{await snap(b,'stuck');throw e});await wait(3000);await snap(b,'3-at-sea');await snap(a,'3-at-sea-other')
 const [A,B]=[(await st(a)).nav.ship,(await st(b)).nav.ship],gap=Math.hypot(A.x-B.x,A.z-B.z);console.log('ships apart',gap.toFixed(0));assert.ok(gap<220)
 await b.keyboard.press('KeyM');await wait(1500);await snap(b,'4-chart');await b.keyboard.press('Escape');await wait(500)
 assert.deepEqual(errors,[]);console.log('ok crew')
}catch(e){console.log(errors.slice(0,5));throw e}finally{await browser.close()}
