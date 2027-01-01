import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {WebSocket} from 'ws'
import {buildStart,starts} from '../server/practiceStarts.js'
import {readSave} from '../server/readSave.js'
import {World} from '../server/world.js'
import {calendar} from '../shared/season.js'
import {readJob,stepTarget} from '../shared/jobs.js'
import {faces} from '../shared/looks.js'
import {castLane} from '../shared/angling.js'

const people=['Rowan','Iris'].map(name=>({key:name.toLowerCase(),name}))
function folder(t){
 const dir=mkdtempSync(join(tmpdir(),'kw-practice-'))
 t.after(()=>rmSync(dir,{recursive:true,force:true}))
 return dir
}
for(const point of starts.values())test('two players · '+point.id,t=>{
 const file=join(folder(t),'lake.json'),from=buildStart(point,people)
 writeFileSync(file,JSON.stringify(from.save()))
 const world=new World(readSave(file)),{w}=world
 const crew=people.map(({key,name})=>world.add(key,name))
 assert.equal(calendar(w).month,point.month||7)
 const [a,b]=crew.map(p=>p.travel||p.ship)
 assert.ok(Math.hypot(a.x-b.x,a.z-b.z)>.5)
 for(const p of crew){
  const q=p.travel||p.ship
  assert.ok(Number.isFinite(q.x+q.z))
  const entry=readJob(p.jobs.track,p.jobs)
  assert.ok(entry?.step,p.jobs.track)
  const at=stepTarget(entry,w.time,w,p.id)
  assert.ok(at&&Number.isFinite(at.x+at.z),p.jobs.track)
  if(point.opening)assert.ok(p.shipless&&p.practiceOpening)
  if(point.id==='ice'){
   assert.equal(p.worn.body,'furCoat')
   assert.ok(castLane(world.atlas,q,1).ice)
   assert.ok(Object.values(w.province.vehicles).some(v=>v.hut?.bolted))
   assert.ok(crew[0].ship.winterCamp)
  }
 }
 for(let i=0;i<600;i++)world.tick()
})

async function lake(t,practice){
 const dir=mkdtempSync(join(tmpdir(),'kw-server-'))
 const server=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',KINGSWAKE_DATA:dir,KINGSWAKE_PUBLIC:'0',KINGSWAKE_ORIGIN:'',KINGSWAKE_PASSWORD:'',KINGSWAKE_PRACTICE:practice?'1':''},stdio:['ignore','pipe','inherit']})
 const closed=once(server,'close'),clients=[]
 t.after(async()=>{for(const ws of clients)ws.terminate();server.kill();await closed;rmSync(dir,{recursive:true,force:true})})
 const next=(o,event)=>once(o,event,{signal:AbortSignal.timeout(30000)})
 let line=''
 while(!line.match(/listening on (\d+)/))line+=(await next(server.stdout,'data'))[0]
 const url='http://127.0.0.1:'+line.match(/listening on (\d+)/)[1]
 assert.equal((await fetch(url+'/me')).headers.get('X-Kingswake-Practice'),practice?'1':null)
 async function enter({name}){
  const r=await fetch(url+'/me/new',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,password:'red canoe'})})
  const Cookie=r.headers.get('set-cookie').split(';')[0]
  async function back(){
   const ws=new WebSocket(url.replace('http','ws')+'/lake',{headers:{Cookie}})
   clients.push(ws)
   await next(ws,'open')
   const send=a=>ws.send(JSON.stringify(a))
   async function wait(type){
    for(;;){
     const m=JSON.parse((await next(ws,'message'))[0])
     if(m.type===type)return m
    }
   }
   send({type:'join',v:5})
   return {ws,send,wait,back,welcome:await wait('welcome')}
  }
  return back()
 }
 return {dir,enter}
}
test('the ordinary lake ignores practice requests',async t=>{
 const {dir,enter}=await lake(t,false),a=await enter(people[0])
 assert.ok(!Object.hasOwn(a.welcome,'practice'))
 a.send({type:'practice',op:'start',id:'ice'})
 for(let i=0;i<5;i++)await a.wait('state')
 assert.ok(!existsSync(join(dir,'practice')))
 assert.equal(a.ws.readyState,1)
})
test('both accounts return with the same faces and no new sign-in',async t=>{
 const {dir,enter}=await lake(t,true),crew=await Promise.all(people.map(enter))
 const face=faces.find(f=>!f.people||f.people==='human')
 for(const c of crew){
  assert.ok(c.welcome.practice.visit)
  c.send({type:'look',face:face.id,sex:face.sex})
 }
 await Promise.all(crew.map(c=>c.wait('state')))
 const changes=crew.map(c=>c.wait('practice'))
 crew[0].send({type:'practice',op:'start',id:'ice'})
 for(const m of await Promise.all(changes))assert.ok(m.reload,m.text)
 for(const c of crew){
  const {welcome:m}=await c.back()
  assert.equal(m.practice.current,'ice')
  assert.equal(m.practice.visit,false)
  const p=m.players.find(p=>p.id===m.id)
  assert.equal(p.look.face,face.id)
  assert.equal(p.worn.body,'furCoat')
 }
 assert.ok(!existsSync(join(dir,'lake.json')))
})
