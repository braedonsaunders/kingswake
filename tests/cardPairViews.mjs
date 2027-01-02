// Two real clients on High. Replace the two controllers with the delayed
// action plans in cardPairs, keeping the public game and the card intact.
// Run node tests/cardPairViews.mjs ship-queen through the crew queue.
// OUT sets the picture/log directory. RATE defaults to real time.
import {fork} from 'node:child_process'
import {once} from 'node:events'
import {fileURLToPath} from 'node:url'
import {mkdirSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {chromium} from 'playwright'
import {starts} from '../server/starts.js'
import {World} from '../server/world.js'
import {cards,drive} from './cardPairs.mjs'
import {pulse,steady,known,wait} from './harness.mjs'
import {looked} from './skipOpening.mjs'

const point=process.argv[2],rate=+process.env.RATE||1
if(!cards.includes(point)||!Number.isFinite(rate)||rate<1||rate>4)throw Error('Expected a card id and a rate between 1 and 4')
if(process.argv[3]==='lake'){
 const spec=starts.get(point),place=spec.place,tick=World.prototype.tick
 let game,run,finished=false,n=0,play=false
 spec.place=(w,...args)=>{game=w;return place(w,...args)}
 process.on('message',m=>{if(m==='play')play=true})
 World.prototype.tick=function(){
  if(this!==game)return tick.call(this)
  if(!play||finished)return
  run??=drive(this,point)
  // Optional faster replay batches the same 100 ms world ticks. After
  // victory keep watching the unattended boats all the way to 180 s.
  const pace=run.finished&&rate>1?4:rate
  const ticks=Math.floor((n+1)*pace)-Math.floor(n*pace)
  for(let i=0;i<ticks;i++){
   tick.call(this)
   run.step()
   if(this.w.time-run.start>=180){finished=true;process.send({result:run.result()});return}
  }
  if(n++%10===0)process.send({t:this.w.time-run.start})
 }
 await import('../server/index.js')
}else{
 const out=resolve(process.env.OUT||'output/paired'),errors=[],pages=[],log=[]
 mkdirSync(out,{recursive:true})
 const dir=mkdtempSync(out+'/duo-')
 const server=fork(fileURLToPath(import.meta.url),[point,'lake','--dev'],{env:{...process.env,VITE_DIAG:'1',PORT:'0',KINGSWAKE_DATA:dir},stdio:['ignore','pipe','inherit','ipc']})
 const closed=once(server,'close')
 let browser,result,elapsed=0
 const stop=setTimeout(()=>browser?.close(),270000)
 try{
  let line='',port
  while(!(port=line.match(/listening on (\d+)/)?.[1]))line+=String((await once(server.stdout,'data',{signal:AbortSignal.timeout(45000)}))[0])
  const url='http://127.0.0.1:'+port+'/'
  browser=await chromium.launch({channel:'chrome',args:steady})
  for(const name of ['Rowan','Iris']){
   const p=await browser.newPage({viewport:{width:1280,height:720}})
   pages.push(p)
   p.on('pageerror',e=>{if(!/WebSocket closed/.test(e.message))errors.push(e.message)})
   p.on('console',m=>{if(m.type()==='error'&&!/vite|24678|404/.test(m.text())&&errors.length<12)errors.push(m.text().slice(0,230))})
   await p.addInitScript(pulse)
   await p.addInitScript(()=>{
    localStorage.kwOptions=JSON.stringify({quality:'high',mute:true})
    const send=WebSocket.prototype.send
    WebSocket.prototype.send=function(data){
     if(typeof data==='string'&&data.startsWith('{')){
      const a=JSON.parse(data)
      if(a.op==='move'||a.type==='navy'&&a.op==='helm')return
     }
     return send.call(this,data)
    }
    // The keyboard prediction would otherwise fight the test controller.
    setInterval(()=>{
     const g=window.kw,q=g?.walker,v=g?.players?.find(o=>o.id===g.p?.id)?.travel
     if(!q||!v)return
     Object.assign(q,v)
     const snapshot=g.players.find(o=>o.id===g.p.id)
     g.p.tool=snapshot.tool
     g.p.guard=snapshot.guard
     if(v.row&&g.skiffs?.boat)Object.assign(g.skiffs.boat,g.w.province.skiffs[v.row])
     if(g.swimmer&&v.swim)g.swimmer.depth=v.depth||0
    },25)
   })
   await known(p,url,name)
  }
  const [a]=pages
  const {id}=await (await a.request.post(url+'games',{data:{op:'create',name:'Two hunters',point,public:true}})).json()
  if(!id)throw Error('No card for '+point)
  server.on('message',m=>{if(m.result)result=m.result;else elapsed=m.t})
  await Promise.all(pages.map(async(p,i)=>{
   if(i)await wait(750)
   await p.goto(url+'?game='+id,{timeout:50000})
   await p.waitForFunction(()=>window.kw?.p&&document.querySelector('#loading')?.hidden,null,{timeout:126000})
   await p.waitForFunction(()=>document.querySelector('#dialog.mirror .mr')||['play','nav'].includes(kw.mode))
   if(await p.locator('#dialog.mirror .mr').count())await looked(p)
   await p.waitForFunction(()=>['play','nav'].includes(kw.mode))
  }))
  const check=()=>Promise.all(pages.map(p=>p.evaluate(()=>{
   const {w,p,mode,walker:q,options}=kw
   return [Math.round(w.time),mode,options.quality,p.god||false,Math.round(p.hp),Math.round(q?.x??p.ship.x),Math.round(q?.z??p.ship.z),document.querySelector('#prompt')?.innerText?.slice(0,60)]
  })))
  const first=await check()
  console.log('start',point,first)
  if(first.some(row=>row[2]!=='high'||row[3]))throw Error('A client is not on High or has god mode on')
  // Join order can differ from page order under load. Always observe
  // the same side of a crossing when checking the helm camera.
  const seats=await Promise.all(pages.map(p=>p.evaluate(()=>kw.p.id)))
  const firstSeat=pages[seats.indexOf(Math.min(...seats))]
  server.send('play')
  let snapped=false
  while(!result){
   await wait(950)
   const state=await check()
   log.push(state)
   if(!snapped&&elapsed>(point==='millwright'?4.2:point.startsWith('ship-')?11:2)){
    snapped=true
    await firstSeat.screenshot({path:out+'/'+point+'.jpg',quality:88})
   }
  }
  console.log('finish',point,JSON.stringify({...result,trace:undefined}),log.at(-1),errors.slice(0,4))
  writeFileSync(out+'/'+point+'.json',JSON.stringify({result,errors,log,rate,seats}))
  if(errors.length||result.seconds!==180||log.some(row=>row.some(c=>c[2]!=='high'||c[3])))throw Error('Check the client log for '+point)
 }catch(err){
  console.error(point,err.message,errors.slice(0,5))
  for(const p of pages)if(!p.isClosed())console.error(await p.evaluate(()=>[window.kw?.mode,document.body.innerText.slice(-175)]).catch(()=>null))
  process.exitCode=1
 }finally{
  clearTimeout(stop)
  try{await browser?.close()}finally{server.kill();await closed;rmSync(dir,{recursive:true,force:true})}
 }
}
