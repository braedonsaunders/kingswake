// Two people on the lake that everybody shares, one after the other: OUT=dir node tests/shared.mjs
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {resolve} from 'node:path'
import {pulse,steady,wait} from './harness.mjs'
const out=resolve(process.env.OUT||'output/shared');mkdirSync(out,{recursive:true})
const data=mkdtempSync(out+'/saves-'),errors=[];let server,url
async function up(){
 const B=process.env.BUILT;server=spawn(process.execPath,B?[B+'/server/index.js']:['server/index.js','--dev'],{env:{...process.env,...(B?{KINGSWAKE_BUILD:B+'/dist'}:{}),PORT:'0',KINGSWAKE_DATA:data},stdio:['ignore','pipe','inherit']})
 let line='';while(!/listening on \d+/.test(line))line+=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0]);url='http://127.0.0.1:'+line.match(/listening on (\d+)/)[1]+'/'
}
const down=async()=>{const gone=once(server,'close');server.kill('SIGTERM');await gone}
process.once('exit',()=>server?.kill())
const save=()=>{const f=data+'/'+'lake.json';return {f,s:JSON.parse(readFileSync(f,'utf8'))}}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist',...steady]})
// Each has a browser of their own, which remembers them. The port changes, so what it remembers is carried over.
async function visit(who,kept={}){
 const page=await (await browser.newContext({viewport:{width:1280,height:760}})).newPage();page.setDefaultTimeout(60000)
 page.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))errors.push(who+': '+e.message)})
 await page.addInitScript(pulse);await page.addInitScript(k=>{for(const n in k)localStorage[n]??=k[n];localStorage.kwOptions??=JSON.stringify({quality:'balanced',mute:true})},kept)
 await page.goto(url);await page.waitForSelector('#menu .action');await wait(700)
 const snap=n=>page.screenshot({path:out+'/'+n+'.jpg',quality:90}),menu=await page.textContent('#menu')
 // As somebody new, as somebody from the list, or as whoever was here last.
 return {page,snap,menu,async play(name,known){
  if(!name)await page.click('[data-do="continue"]')
  else if(known){await page.click('[data-do="who"]');await wait(500);await snap(who+'-list');await page.click('#dialog .card:has-text("'+name+'")')}
  else{await page.click('#menu .action');await wait(400);if(await page.$('#dialog .card'))await page.click('[data-do="new"]');await page.fill('#name',name);await wait(500);await snap(who+'-start');await page.click('#start-btn')}
  await page.waitForFunction(()=>document.getElementById('loading')?.hidden&&JSON.parse(window.render_game_to_text()).mode!=='loading',null,{timeout:60000,polling:150});await wait(900)
 },kept:()=>page.evaluate(()=>({...localStorage})),leave:()=>page.context().close()}
}
const must=(ok,text)=>{if(!ok)throw Error(text);console.log('ok',text)}
try{
 await up()
 const a=await visit('rowan');must(/Play/.test(a.menu)&&!/voyage|friend|Saved/i.test(a.menu),'one way in');await a.snap('1-front')
 await a.play('Rowan');await a.snap('2-pier');const mine=await a.kept();must(mine.kwName==='Rowan'&&!mine.kwLake&&!mine.kwToken,'only the name is remembered');await a.leave();await wait(500)
 await down();const {f,s}=save(),t=s.w.time;for(const p of Object.values(s.people))p.left.at-=11*36e5;s.w.time+=9000;writeFileSync(f,JSON.stringify(s));await up();await wait(3000)
 const b=await visit('buddy');await b.play('Buddy');await b.page.keyboard.press('Escape');await wait(400);must(!/Invite/.test(await b.page.textContent('#dialog')),'nobody has to be invited');await b.page.keyboard.press('Escape');await wait(300);must(!/While you were away/.test(await b.page.textContent('body')),'nothing to tell somebody new')
 const c=await visit('rowan');must(/Buddy is on the lake now/.test(c.menu),'on another computer: '+c.menu.trim());await c.snap('3-again')
 await c.play('Rowan',true);const page=await c.page.textContent('#dialog');await c.snap('4-away');must(/While you were away/.test(page)&&/Buddy/.test(page)&&/11 hours/.test(page),'is told about Buddy: '+page.slice(0,200))
 await c.page.click('[data-do="resume"]');await wait(400);must((await c.page.evaluate(()=>JSON.parse(window.render_game_to_text()).mode))==='play','and is back in the street')
 // The same character from a third place asks first.
 const e=await visit('third',mine);must(/Continue/.test(e.menu)&&/as Rowan/.test(e.menu),'one press where they were last');await e.page.click('[data-do="continue"]');await wait(500);must(/Rowan is on the lake/.test(await e.page.textContent('#dialog')),'asks before taking over');await e.snap('5-twice');await e.leave()
 await b.leave();await c.leave();await down();const later=save().s;must(Object.keys(later.people).length===2&&later.w.time>t+9000,'one lake, two people, and it went on')
 must(!errors.length,'no errors '+errors.join(' | '));console.log('shared ok')
}finally{await browser.close();server.kill();rmSync(data,{recursive:true,force:true})}
