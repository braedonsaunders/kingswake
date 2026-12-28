// Two people on the lake that everybody shares, one after the other: OUT=dir node tests/shared.mjs
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,mkdtempSync,readdirSync,readFileSync,writeFileSync,rmSync} from 'node:fs'
import {resolve} from 'node:path'
import {pulse,steady,wait} from './harness.mjs'
const out=resolve(process.env.OUT||'output/shared');mkdirSync(out,{recursive:true})
const data=mkdtempSync(out+'/saves-'),errors=[];let server,url
async function up(){
 const B=process.env.BUILT;server=spawn(process.execPath,B?[B+'/server/index.js']:['server/index.js','--dev'],{env:{...process.env,...(B?{KINGSWAKE_BUILD:B+'/dist'}:{}),PORT:'0',KINGSWAKE_DATA:data,KINGSWAKE_SHARED:'1'},stdio:['ignore','pipe','inherit']})
 let line='';while(!/listening on \d+/.test(line))line+=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0]);url='http://127.0.0.1:'+line.match(/listening on (\d+)/)[1]+'/'
}
const down=async()=>{const gone=once(server,'close');server.kill('SIGTERM');await gone}
process.once('exit',()=>server?.kill())
const save=()=>{const f=data+'/'+readdirSync(data).find(f=>f.endsWith('.json'));return {f,s:JSON.parse(readFileSync(f,'utf8'))}}
const browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist',...steady]})
// Each has a browser of their own, which remembers them. The port changes, so what it remembers is carried over.
async function visit(who,kept={}){
 const page=await (await browser.newContext({viewport:{width:1280,height:760}})).newPage();page.setDefaultTimeout(60000)
 page.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))errors.push(who+': '+e.message)})
 await page.addInitScript(pulse);await page.addInitScript(k=>{for(const n in k)localStorage[n]??=k[n];localStorage.kwOptions??=JSON.stringify({quality:'balanced',mute:true})},kept)
 await page.goto(url);await page.waitForSelector('[data-do="lake"]')
 const snap=n=>page.screenshot({path:out+'/'+n+'.jpg',quality:90}),menu=await page.textContent('#menu')
 return {page,snap,menu,async play(name){
  await page.click('[data-do="lake"]');if(name){await page.fill('#name',name);await snap(who+'-start');await page.click('#start-btn')}
  await page.waitForFunction(()=>document.getElementById('loading')?.hidden&&JSON.parse(window.render_game_to_text()).mode!=='loading',null,{timeout:60000,polling:150});await wait(900)
 },kept:()=>page.evaluate(()=>({...localStorage})),leave:()=>page.context().close()}
}
const must=(ok,text)=>{if(!ok)throw Error(text);console.log('ok',text)}
try{
 await up()
 const a=await visit('rowan');must(/Play/.test(a.menu)&&/Private voyages/.test(a.menu),'the front page offers the lake');await a.snap('1-front')
 await a.play('Rowan');await a.snap('2-pier');const mine=await a.kept();must(mine.kwShared,'remembered');await a.leave();await wait(500)
 await down();const {f,s}=save(),t=s.w.time;for(const p of Object.values(s.people))p.left.at-=11*36e5;s.w.time+=9000;writeFileSync(f,JSON.stringify(s));await up();await wait(3000)
 const b=await visit('buddy');await b.play('Buddy');must(!/While you were away/.test(await b.page.textContent('body')),'nothing to tell somebody new')
 const c=await visit('rowan',mine);must(/Continue/.test(c.menu),'and comes back with one press');must(/Somebody is on the lake/.test(c.menu)||/on the lake now/.test(c.menu),'sees that somebody is there');await c.snap('3-again')
 await c.play();const page=await c.page.textContent('#dialog');await c.snap('4-away');must(/While you were away/.test(page)&&/Buddy/.test(page)&&/11 hours/.test(page),'is told about Buddy: '+page.slice(0,200))
 await c.page.click('[data-do="resume"]');await wait(400);must((await c.page.evaluate(()=>JSON.parse(window.render_game_to_text()).mode))==='play','and is back in the street')
 await b.leave();await c.leave();await down();const later=save().s;must(Object.keys(later.people).length===2&&later.w.time>t+9000,'one lake, two people, and it went on')
 must(!errors.length,'no errors '+errors.join(' | '));console.log('shared ok')
}finally{await browser.close();server.kill();rmSync(data,{recursive:true,force:true})}
