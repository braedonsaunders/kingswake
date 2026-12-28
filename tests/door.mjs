// Coming in for the first time, and again: sign up on the title, be known the
// next time, sign in from another computer, and be told what is wrong.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,mkdtempSync,readFileSync,rmSync,statSync} from 'node:fs'
import {resolve} from 'node:path'
import {pulse,steady,wait} from './harness.mjs'
const out=resolve(process.env.OUT||'output/door');mkdirSync(out,{recursive:true})
const data=mkdtempSync(out+'/lake-'),B=process.env.BUILT,errors=[]
const server=spawn(process.execPath,B?[B+'/server/index.js']:['server/index.js','--dev'],{env:{...process.env,...(B?{KINGSWAKE_BUILD:B+'/dist'}:{}),PORT:'0',KINGSWAKE_DATA:data,KINGSWAKE_PASSWORD:'Red Canoe'},stdio:['ignore','pipe','inherit']})
process.once('exit',()=>server.kill())
let line='';while(!/listening on \d+/.test(line))line+=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0])
const url='http://127.0.0.1:'+line.match(/listening on (\d+)/)[1]+'/',browser=await chromium.launch({channel:'chrome',headless:true,args:['--ignore-gpu-blocklist',...steady]})
const visit=async(size={width:1600,height:900},at=url,context)=>{
 context??=await browser.newContext({viewport:size});const page=await context.newPage();page.setDefaultTimeout(30000)
 page.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))errors.push(e.message)})
 await page.addInitScript(pulse);await page.addInitScript(()=>{localStorage.kwOptions??=JSON.stringify({quality:'balanced',mute:true})})
 await page.goto(at);await page.waitForSelector('#menu .action');await page.evaluate(()=>document.fonts.ready);await wait(700)
 return {page,context,snap:n=>page.screenshot({path:out+'/'+n+'.jpg',quality:92}),says:async re=>{await page.waitForFunction(s=>new RegExp(s,'i').test(document.getElementById('who-says')?.textContent||''),re.source,{timeout:9000});console.log('  told:',await page.textContent('#who-says'))},
  playing:()=>page.waitForFunction(()=>document.getElementById('loading')?.hidden&&!['loading','menu'].includes(JSON.parse(window.render_game_to_text()).mode),null,{timeout:60000,polling:120})}
}
try{
 const a=await visit(),{page}=a
 await a.snap('1-title');assert.equal(await page.evaluate(()=>document.activeElement.id),'name')
 await page.keyboard.press('Enter');await a.says(/Enter a name/)
 await page.keyboard.type('Marin');await page.keyboard.press('Tab');await page.keyboard.type('oar');await page.keyboard.press('Enter');await a.says(/six characters/)
 await page.fill('#pass','two oars');await page.keyboard.press('Enter');await a.says(/need an invite code/)
 await page.fill('#word','blue canoe');await page.click('#start-btn');await a.says(/invite code is not right/);await a.snap('2-word')
 await page.click('#peek');assert.equal(await page.getAttribute('#pass','type'),'text');await page.click('#peek')
 await page.fill('#word','red-canoe');await page.keyboard.press('Enter');await a.playing();await wait(1500);await a.snap('3-ashore')
 assert.deepEqual(await page.evaluate(()=>[kw.p.name,localStorage.kwName]),['Marin','Marin']);console.log('ok a new person')
 // The same browser, another day.
 await page.reload();await page.waitForSelector('[data-do="continue"]');await wait(900);await a.snap('4-again');await page.click('[data-do="continue"]');await a.playing();console.log('ok known the next time')
 // A friend with the link never hears about a word, on a smaller screen.
 const b=await visit({width:1280,height:720},url+'#invite=red%20canoe');assert.equal(await b.page.isHidden('#word-row'),true);assert.ok(!b.page.url().includes('canoe'));await b.snap('5-friend')
 await b.page.fill('#name','marin');await b.page.fill('#pass','not hers');await b.page.click('#start-btn');await b.says(/Marin is taken/)
 await b.page.fill('#name','Buddy');await b.page.fill('#pass','swordfish');await b.page.click('#start-btn');await b.playing();console.log('ok a friend with the link')
 // On another computer, and wrong first.
 const c=await visit({width:1024,height:600});await c.page.click('[data-do="turn"]');await c.snap('6-sign-in')
 await c.page.fill('#name','Marin');await c.page.fill('#pass','three oars');await c.page.click('#start-btn');await c.says(/Wrong password/)
 await c.page.fill('#pass','two oars');await c.page.click('#start-btn');await c.playing()
 await page.waitForFunction(()=>/somewhere else/i.test(document.getElementById('dialog').textContent),null,{timeout:9000});await a.snap('7-moved');console.log('ok on another computer, and the first one is told')
 // Signing out is the end of it for that browser.
 await c.page.reload();await c.page.waitForSelector('[data-do="continue"]');await wait(900);await c.snap('8-somebody-on');assert.match(await c.page.textContent('#menu'),/Buddy is on the lake now/)
 await c.page.click('[data-do="out"]');await c.page.waitForSelector('#who');await c.page.reload();await c.page.waitForSelector('#who');assert.equal((await (await c.page.request.get(url+'me')).json()).name,'');console.log('ok signed out')
 const book=readFileSync(data+'/accounts.json','utf8');assert.ok(!/two oars|swordfish/.test(book));assert.equal(statSync(data+'/accounts.json').mode&0o77,0);const lake=readFileSync(data+'/lake.json','utf8');for(const p of Object.values(JSON.parse(book).people))assert.ok(p.hash&&!lake.includes(p.hash)&&!lake.includes(p.salt))
 assert.deepEqual(errors,[]);console.log('ok door')
}finally{await browser.close();const gone=once(server,'exit');server.kill();await gone;rmSync(data,{recursive:true,force:true})}
