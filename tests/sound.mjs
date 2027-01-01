import {sale,castOff} from './castOff.mjs'
// Listens to the real game in a real page: starts its own server with its own
// saves, visits a town, a camp and a sea fight, and records what comes out.
//   OUT=/some/folder node tests/sound.mjs [town] [camp] [sea]
import {chromium} from 'playwright'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {mkdirSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {resolve} from 'node:path'
import {moods,tavern} from '../src/soundbank.js'
import {known} from './harness.mjs'
import assert from 'node:assert/strict'
import {World} from '../server/world.js'
import {marches} from '../shared/marches.js'
import {district} from '../shared/streets.js'

const out=resolve(process.env.OUT||'output/sound'),wanted=process.argv.slice(2)
mkdirSync(out,{recursive:true})
const data=mkdtempSync(out+'/saves-'),world=new World(),{atlas}=world
const west=atlas.ports.find(p=>p.id==='west'),town=district(atlas.source||atlas,west),face=town.npc.find(n=>n.role==='market')
function visitor(name,x,y,z,yaw=0){
 const p=world.add(name.toLowerCase(),name)
 p.shipless=false;p.travel={x,z,y,yaw,pitch:-.05,steps:0};p.district='west'
 return p
}
const post=town.local(face.x,face.z),by=town.world(post.x-2,post.z)
visitor('Iris',by.x,face.y,by.z,Math.atan2(face.x-by.x,by.z-face.z))
const inn=town.lots.find(q=>q.room),room=town.world(inn.x,inn.z+inn.d*.2)
visitor('Mab',room.x,inn.y,room.z,town.yaw)
const camp=marches[0],hunter=visitor('Alba',camp.x,atlas.height(camp.x,camp.z+9),camp.z+9)
Object.assign(hunter,{tool:'sword'});Object.assign(hunter.gear,{steel:true,coat:true});hunter.skills.fighting=6
writeFileSync(data+'/lake.json',JSON.stringify(world.save()))
const server=spawn(process.execPath,['server/index.js','--dev'],{env:{...process.env,PORT:process.env.PORT||'0',KINGSWAKE_DATA:data},stdio:['ignore','pipe','inherit']})
const closed=once(server,'close'),errors=[]
let browser
try{
 let line=''
 while(!/listening on \d+/.test(line))line+=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(20000)}))[0])
 const url='http://127.0.0.1:'+line.match(/listening on (\d+)/)[1]+'/'
 browser=await chromium.launch({channel:'chrome',headless:true,args:['--autoplay-policy=no-user-gesture-required']})
 async function visit(name,scene){
  const page=await browser.newPage({viewport:{width:1100,height:680}})
  page.setDefaultTimeout(60000)
  // Another dev server may hold the port that Vite reloads pages through.
  const noise=/websocket/i
  page.on('pageerror',e=>{if(noise.test(e.message))return;console.log(e.stack.slice(0,700));errors.push(e.message)})
  page.on('console',m=>{if(m.type()==='error'&&!noise.test(m.text())){console.log(m.text().slice(0,400));errors.push(m.text().slice(0,120))}})
  page.on('response',r=>{if(r.url().includes('/sound/')&&r.status()>=400)errors.push(r.status()+' '+r.url())})
  await page.addInitScript(name=>{
   if(name)localStorage.kwName=name
   localStorage.kwOptions=JSON.stringify({quality:'low',volume:75,music:48,voice:100})
   const heard=window.heard={starts:0,files:[],tracks:[],seconds:0,subtitles:[]},Real=window.AudioContext,link=AudioNode.prototype.connect
   window.AudioContext=class extends Real{constructor(o){super(o);window.ears=this}}
   AudioNode.prototype.connect=function(to,...r){
    if(window.ears&&to===window.ears.destination&&!window.tap){window.tap=window.ears.createMediaStreamDestination();link.call(this,window.tap)}
    return link.call(this,to,...r)
   }
   const start=AudioBufferSourceNode.prototype.start,get=window.fetch
   AudioBufferSourceNode.prototype.start=function(...a){heard.starts++;heard.seconds+=a[2]||0;return start.apply(this,a)}
   window.fetch=(u,...r)=>{if(String(u).includes('/sound/'))heard.files.push(String(u).replace(/.*\/sound\//,''));return get(u,...r)}
   const play=HTMLMediaElement.prototype.play
   HTMLMediaElement.prototype.play=function(){heard.tracks.push(this.src.replace(/.*\/sound\//,''));return play.call(this)}
   window.record=seconds=>new Promise(done=>{
    const parts=[],rec=new MediaRecorder(window.tap.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:192000})
    rec.ondataavailable=e=>parts.push(e.data)
    rec.onstop=()=>{const f=new FileReader();f.onload=()=>done(f.result.split(',')[1]);f.readAsDataURL(new Blob(parts))}
    rec.start();setTimeout(()=>rec.stop(),seconds*1000)
   })
   setInterval(()=>{const s=document.getElementById('subtitle');if(s&&!s.hidden&&heard.subtitles.at(-1)!==s.textContent)heard.subtitles.push(s.textContent)},60)
  },name)
  if(name)await known(page,url,name)
  await page.goto(url)
  const state=()=>page.evaluate(()=>JSON.parse(window.render_game_to_text()))
  const until=async(fn,t=60000)=>{
   await page.waitForFunction(()=>window.render_game_to_text&&document.querySelector('#loading')?.hidden,null,{timeout:t})
   const end=Date.now()+t
   while(Date.now()<end){const s=await state();if(fn(s))return s;await page.waitForTimeout(150)}
   const s=await state()
   throw Error('Timeout '+fn+' '+JSON.stringify([s.mode,s.page,s.district,s.nav?.page,errors]))
  }
  const tape=async(name,seconds)=>writeFileSync(out+'/'+scene+'-'+name+'.webm',Buffer.from(await page.evaluate(n=>window.record(n),seconds),'base64'))
  const report=async()=>{
   const h=await page.evaluate(()=>({...window.heard,state:window.ears?.state,rate:window.ears?.sampleRate,memory:performance.memory?.usedJSHeapSize}))
   console.log('\n'+scene,h.state,h.starts+' sounds',h.files.length+' files',JSON.stringify(h.tracks));console.log(' '+h.files.join(' '));console.log(h.subtitles.map(s=>'  > '+s).join('\n'))
   assert.equal(h.state,'running');assert.ok(h.starts>3)
   return h
  }
  return {page,state,until,tape,report,key:k=>page.keyboard.press(k)}
 }
 const scenes={
  async town(){
   const {page,state,until,tape,report,key}=await visit('Iris','town')
   await page.click('[data-do="continue"]');await until(o=>o.mode==='play'&&o.travel)
   await page.mouse.click(550,340);await tape('street',12)
   await until(o=>/Osric/.test(o.prompt),5000)
   await key('e')
   const talk=await until(o=>o.page==='talk'||o.page==='realm',5000)
   if(talk.page==='talk'){
    await page.getByText('Buy or sell goods',{exact:true}).first().click({timeout:5000})
    await until(o=>o.page==='realm',5000)
   }
   await tape('talk',14)
   await page.screenshot({path:out+'/talk.jpg',quality:80})
   // Talking face to face has no book tabs. Open the book from the pier.
   await key('Escape');await until(o=>o.mode==='play')
   await key('g');await until(o=>o.page==='realm')
   for(const tab of ['local','court']){await page.click('nav [data-realm="'+tab+'"]',{timeout:5000});await page.waitForTimeout(2500)}
   await key('Escape');await until(o=>o.mode==='play');await page.waitForTimeout(500)
   await key('l');await until(o=>o.page==='quests');await tape('quest',10);await key('Escape')
   await until(o=>o.mode==='play')
   await page.keyboard.down('s');await tape('walk',4);await page.keyboard.up('s')
   const h=await report()
   assert.ok(h.files.some(f=>f.startsWith('voice/west/')),'the merchant speaks')
   await page.close()
  },
  async inn(){
   const {page,until,tape,report}=await visit('Mab','inn')
   await page.click('[data-do="continue"]');await until(o=>o.mode==='play'&&o.travel)
   await page.mouse.click(550,340);await tape('room',14)
   await page.screenshot({path:out+'/inn.jpg',quality:80})
   const h=await report()
   assert.ok(tavern.evening.some(id=>h.tracks.includes('music/'+id+'.mp3'))&&h.files.includes('fx/tavern.mp3'),'the band plays')
   await page.close()
  },
  async camp(){
   const {page,until,tape,report}=await visit('Alba','camp')
   await page.click('[data-do="continue"]');await until(o=>o.mode==='play'&&o.travel)
   await page.mouse.click(550,340);await page.keyboard.down('x')
   await tape('fight',22);await page.keyboard.up('x')
   const h=await report()
   assert.ok(h.files.some(f=>f.startsWith('voice/bark/bandit')),'the bandits shout')
   assert.ok(moods.skirmish.tracks.some(id=>h.tracks.includes('music/'+id+'.mp3')),'the fight has music')
   await page.close()
  },
  async sea(){
   const {page,until,tape,report,key}=await visit('','sea')
   await tape('menu',.2).catch(()=>{})
   await page.fill('#pass','red canoe');await page.fill('#name','Ross');
   await page.click('#start-btn');await sale(page,true);await until(o=>o.nav?.page==='yard');await tape('yard',6)
   await page.click('[data-nav="depart"]');await castOff(page);await until(o=>o.nav?.page==='helm')
   for(const k of ['w','w','w'])await key(k),await page.waitForTimeout(600)
   await tape('sail',14)
   await key('i');await tape('hail',12)
   for(const k of ['q','e','x','b'])await key(k),await page.waitForTimeout(300)
   ;await tape('battle',18)
   await page.screenshot({path:out+'/sea.jpg',quality:80})
   const h=await report()
   assert.ok(h.files.some(f=>f.startsWith('voice/bark/bosun')),'the bosun answers')
   await page.close()
  }
 }
 for(const k of wanted.length?wanted:Object.keys(scenes))await scenes[k]()
 assert.deepEqual(errors,[]);console.log('\nPASS')
}finally{
 await browser?.close();server.kill();await closed;rmSync(data,{recursive:true,force:true})
}
