// node tests/switchRelease.mjs <previous built checkout> [next built checkout ...]
// Stop with two pages still open. Reuse the port, lake and account cookies.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {setTimeout as wait} from 'node:timers/promises'
import {chromium} from 'playwright'

const names=['Trial Helm','Trial Cabin']
const manifest=readFileSync(new URL('../deploy/k8s/app/game.yaml',import.meta.url),'utf8')
const grace=Number(/terminationGracePeriodSeconds:\s*(\d+)/.exec(manifest)[1])*1000

async function seed(root,dir){
 const {World}=await import(pathToFileURL(join(root,'server/world.js')))
 const world=new World(),{w,atlas}=world
 const [a,b]=names.map(name=>world.add(name.toLowerCase(),name))
 for(const p of [a,b]){p.first={s:9};p.atYard=false;p.district='';p.god=true}
 a.travel=null
 Object.assign(a.ship,{active:true,x:5000,z:0,anchor:true,speed:0,sail:0,canvas:0,ambush:1e9})
 const x=-18390,z=2271,y=atlas.height(x,z)+.16
 b.ship.active=false
 b.travel={x,y,z,yaw:0,pitch:0,steps:0}
 w.province.builds.push({kind:'cabin',id:++w.serial,x,y,z,r:0,owner:b.id,done:true,count:10,total:10,paid:{wood:8,stone:2}})
 writeFileSync(join(dir,'lake.json'),JSON.stringify(world.save()))
}

export async function rehearse(previous,current,dir){
 let server,closed,browser,port=0,expired=false,errors=0
 const builds=Array.isArray(current)?current:[current]
 const timeout=setTimeout(()=>{expired=true;browser?.close();server?.kill('SIGTERM')},Math.min(790000,230000+(builds.length-1)*90000))
 const url=()=>'http://127.0.0.1:'+port
 async function start(root,release){
  assert.ok(existsSync(join(root,'dist/index.html')),'Build both releases first')
  const start=performance.now()
  server=spawn(process.execPath,['server/index.js'],{cwd:root,env:{...process.env,HOST:'127.0.0.1',PORT:String(port),KINGSWAKE_BUILD:join(root,'dist'),KINGSWAKE_DATA:dir,KINGSWAKE_RELEASE:release,KINGSWAKE_PUBLIC:'1',KINGSWAKE_PASSWORD:'',KINGSWAKE_ORIGIN:''}})
  closed=once(server,'close')
  server.stderr.on('data',()=>errors++)
  let ready=false
  server.stdout.on('data',b=>{
   const m=/listening on (\d+)/.exec(b)
   if(m){port=Number(m[1]);ready=true}
  })
  while(!ready){
   assert.ok(!expired&&server.exitCode===null&&performance.now()-start<90000,'Server did not start')
   await wait(25)
  }
  const r=await fetch(url()+'/health',{signal:AbortSignal.timeout(3000)})
  assert.equal(r.headers.get('x-kingswake'),release)
  console.log(release,'ready after',Math.round(performance.now()-start),'ms')
 }
 async function stop(){
  const at=performance.now()
  if(server.exitCode===null)server.kill('SIGTERM')
  const deadline=setTimeout(()=>server.kill('SIGKILL'),grace)
  let code
  try{[code]=await closed}finally{clearTimeout(deadline);server=null}
  assert.equal(code,0,'Did not save and exit within the deployment grace period')
  console.log('Stopped after',Math.round(performance.now()-at),'ms')
 }
 const lake=()=>JSON.parse(readFileSync(join(dir,'lake.json')))
 const check=async(page,i)=>{
  await page.waitForFunction(i=>{
   if(!window.render_game_to_text||!document.getElementById('loading')?.hidden)return false
   const {mode,player:p}=JSON.parse(render_game_to_text())
   return i?mode==='play'&&p.travel&&!p.travel.swim:mode==='nav'&&p.ship.active&&!p.travel
  },i,{timeout:65000,polling:250})
  return page.evaluate(()=>{
   const {player:p}=JSON.parse(render_game_to_text()),q=p.travel||p.ship
   return {id:p.id,x:q.x,z:q.z,gold:p.gold,ship:p.ship.id}
  })
 }
 try{
  const original=lake()
  await start(previous,'before')
  browser=await chromium.launch({channel:'chrome'})
  const pages=await Promise.all(names.map(async(name,i)=>{
   const page=await browser.newPage({viewport:{width:800,height:540}})
   let loaded
   page.on('response',response=>{
    if(response.request().resourceType()==='document'&&response.frame()===page.mainFrame())loaded=response.headers()['x-kingswake']
   })
   await page.addInitScript(()=>{localStorage.kwOptions=JSON.stringify({quality:'low',mute:true})})
   const r=await page.request.post(url()+'/me/new',{data:{name,password:'red canoe'}})
   assert.ok(r.ok())
   await page.goto(url())
   await page.click('[data-do="continue"]')
   const before=await check(page,i)
   assert.ok(before.id===original.people[name.toLowerCase()].id)
   assert.equal(loaded,'before')
   return {page,before,release:()=>loaded}
  }))
  for(const [turn,root] of builds.entries()){
   const release='after-'+(turn+1),at=performance.now()
   await Promise.all(pages.map(async({page})=>{
    const key=turn%2?'KeyD':'KeyA'
    await page.keyboard.down(key)
    await wait(180)
    await page.keyboard.up(key)
   }))
   const update=pages.map(({page})=>page.getByText(/The game is about to update/).first().waitFor({state:'visible',timeout:15000}))
   await Promise.all([...update,stop()])
   // The lake keeps running through the warning. A crew can earn crowns
   // between the first frame and the last save.
   const checkpoint=lake()
   await Promise.all(pages.map(({page})=>page.getByText('Updating Kingswake',{exact:true}).first().waitFor({state:'visible',timeout:5000})))
   const changed=pages.map(async({page},i)=>{
    const start=await page.evaluate(()=>performance.timeOrigin)
    try{
     await page.waitForFunction(t=>performance.timeOrigin!==t,start,{timeout:95000,polling:250})
    }catch(e){
     const status=await page.evaluate(()=>{
      const state=window.render_game_to_text&&JSON.parse(render_game_to_text())
      return {mode:state?.mode,page:state?.page,health:performance.getEntriesByType('resource').filter(r=>r.name.endsWith('/health')).length}
     })
     throw Error(names[i]+' did not reload. '+JSON.stringify(status),{cause:e})
    }
   })
   await Promise.all([...changed,start(root,release)])
   await Promise.all(pages.map(async({page,before,release:loaded},i)=>{
    const after=await check(page,i)
    assert.equal(loaded(),release)
    const p=checkpoint.people[names[i].toLowerCase()],q=p.travel||p.ship
    assert.ok(after.id===before.id&&after.ship===before.ship,'Character or ship changed')
    assert.ok(after.gold===p.gold,'Purse changed since shutdown')
    assert.ok(Math.hypot(after.x-q.x,after.z-q.z)<2,'Moved on reload')
   }))
   console.log(release,'both playing after',Math.round(performance.now()-at),'ms')
  }
  await browser.close();browser=null
  await stop()
  const saved=lake()
  for(const {before} of pages)assert.ok(Object.values(saved.people).some(p=>p.id===before.id))
  const b=saved.people[names[1].toLowerCase()]
  assert.ok(saved.w.province.builds.some(o=>o.kind==='cabin'&&o.owner===b.id&&Math.hypot(b.travel.x-o.x,b.travel.z-o.z)<2))
  assert.equal(errors,0,'Unexpected server errors')
  console.log('Both pages showed the update, reloaded and resumed play')
 }finally{
  clearTimeout(timeout)
  try{await browser?.close()}finally{if(server)await stop()}
 }
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const previous=resolve(process.argv[2]),current=process.argv.length>3?process.argv.slice(3).map(root=>resolve(root)):[resolve('.')]
 const dir=mkdtempSync(join(tmpdir(),'kw-switch-'))
 try{await seed(previous,dir);await rehearse(previous,current,dir)}
 finally{rmSync(dir,{recursive:true,force:true})}
}
