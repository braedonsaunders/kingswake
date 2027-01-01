import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,writeFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {WebSocket} from 'ws'
import {buildStart,starts} from '../server/starts.js'
import {readSave} from '../server/readSave.js'
import {World} from '../server/world.js'
import {calendar} from '../shared/season.js'
import {readJob,stepTarget} from '../shared/jobs.js'
import {castLane} from '../shared/angling.js'

const people=['Rowan','Iris'].map(name=>({key:name.toLowerCase(),name}))
function folder(t){
 const dir=mkdtempSync(join(tmpdir(),'kw-game-'))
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
  if(point.opening)assert.ok(p.shipless)
  if(point.id==='ice'){
   assert.equal(p.worn.body,'furCoat')
   assert.ok(castLane(world.atlas,q,1).ice)
   assert.ok(Object.values(w.province.vehicles).some(v=>v.hut?.bolted))
   assert.ok(crew[0].ship.winterCamp)
  }
 }
 for(let i=0;i<600;i++)world.tick()
})

async function lake(t){
 const dir=mkdtempSync(join(tmpdir(),'kw-server-'))
 const server=spawn(process.execPath,['server/index.js'],{env:{...process.env,PORT:'0',HOST:'127.0.0.1',KINGSWAKE_DATA:dir,KINGSWAKE_PUBLIC:'0',KINGSWAKE_ORIGIN:'',KINGSWAKE_PASSWORD:''},stdio:['ignore','pipe','inherit']})
 const closed=once(server,'close'),clients=[]
 t.after(async()=>{for(const ws of clients)ws.terminate();server.kill();await closed;rmSync(dir,{recursive:true,force:true})})
 const next=(o,event)=>once(o,event,{signal:AbortSignal.timeout(30000)})
 let line=''
 while(!line.match(/listening on (\d+)/))line+=(await next(server.stdout,'data'))[0]
 const url='http://127.0.0.1:'+line.match(/listening on (\d+)/)[1]
 async function enter({name}){
  const r=await fetch(url+'/me/new',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,password:'red canoe'})})
  const Cookie=r.headers.get('set-cookie').split(';')[0]
  const games=async a=>(await fetch(url+'/games',{method:a?'POST':'GET',headers:{Cookie,'Content-Type':'application/json'},body:JSON.stringify(a)})).json()
  const last=async()=>(await (await fetch(url+'/me',{headers:{Cookie}})).json()).game.id
  async function back(game){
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
   send({type:'join',v:5,game})
   const welcome=JSON.parse((await next(ws,'message'))[0])
   return {ws,send,wait,welcome,leave:async()=>{ws.close();await next(ws,'close')}}
  }
  return {back,games,last}
 }
 const metrics=async()=>(await (await fetch(url+'/metrics')).json()).games
 const playing=async()=>+(await fetch(url+'/health')).headers.get('X-Kingswake-Playing')
 return {dir,enter,metrics,playing}
}
test('old pages reach main, only a link admits a guest, chat and time stay in their game',async t=>{
 const {dir,enter,metrics,playing}=await lake(t)
 const [a,b]=await Promise.all(people.map(enter))
 const old=await b.back()
 assert.equal(old.welcome.game.id,'main')
 const {id}=await a.games({op:'create',name:'Oars',point:'january'})
 assert.equal((await b.games()).games.length,1)
 assert.equal((await b.back(id)).welcome.text,'This game is private.')
 const host=await a.back(id),g=host.welcome.game
 assert.equal(g.date.month,1)
 assert.ok(g.owner&&!g.testing&&g.invite!==id)
 const friend=await b.back(g.invite)
 assert.equal(friend.welcome.game.owner,false)
 assert.equal(await playing(),3)
 await old.leave()
 assert.equal(await b.last(),id)
 const said=friend.wait('say')
 host.send({type:'soar',op:'god'})
 host.send({type:'say',game:'main',text:'On the ice'})
 assert.equal((await said).text,'On the ice')
 await host.leave();await friend.leave()
 const main=await b.back()
 assert.equal(main.welcome.said.length,0)
 const count=(await metrics())[id].tick.n
 for(let i=0;i<4;i++)await main.wait('state')
 assert.equal((await metrics())[id].tick.n,count)
 const returned=await b.back(id)
 assert.equal(returned.welcome.id,friend.welcome.id)
 assert.ok(!returned.welcome.fresh&&!returned.welcome.players.some(p=>p.god))
 assert.ok(existsSync(join(dir,'games',id,'lake.json')))
 assert.ok(existsSync(join(dir,'lake.json')))
})
test('public games, four open and twenty stored',async t=>{
 const {enter}=await lake(t)
 const [a,b]=await Promise.all(people.map(enter))
 for(let i=0;i<20;i++){
  const {id}=await a.games({op:'create',point:'july',name:'Game '+i,public:true})
  if(i<4)assert.equal((await b.back(id)).welcome.game.id,id)
  if(i===4)assert.match((await b.back(id)).welcome.text,/Four/)
 }
 assert.match((await a.games({op:'create',point:'july',name:'More'})).error,/20/)
})
