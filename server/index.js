import {writer} from './save.js'
import {evening} from './evening.js'
import {pace,local} from './pace.js'
import {prepare,paths,scouting} from './prepare.js'
import http from 'node:http'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {renameSync,existsSync,mkdirSync} from 'node:fs'
import {isIPv4} from 'node:net'
import {WebSocketServer} from 'ws'
import {hurry} from './townLife.js'
import {World} from './world.js'
import {makeAccounts} from './accounts.js'
import {earthArchive} from '../shared/earthArchive.js'
import {hearths} from './holds.js'
import {homecoming,farewell} from './homecoming.js'
import {byName,enlist} from './crew.js'
import {ashore} from './expedition.js'
import {lore} from '../shared/talk.js'
import {roadThreat} from '../shared/marches.js'
import {tidings} from '../shared/tidings.js'
import {guard} from '../shared/guard.js'
import {readSave} from './readSave.js'
import {makeLibrary} from './library.js'

import {gameBook} from './games.js'
import {starts,buildStart} from './starts.js'
import {gameScope} from './gameScope.js'

const root=process.env.KINGSWAKE_BUILD?resolve(process.env.KINGSWAKE_BUILD):fileURLToPath(new URL('../dist',import.meta.url))
const dir=resolve(process.env.KINGSWAKE_DATA||'data')
const rooms=new Map(),games=gameBook(dir,rooms,()=>ending)
mkdirSync(dir,{recursive:true,mode:0o700})
const port=Number(process.env.PORT||4179),host=process.env.HOST||'127.0.0.1'
// Open to anybody with the address, behind a proxy that says who is calling.
const open=process.env.KINGSWAKE_PUBLIC==='1',origin=process.env.KINGSWAKE_ORIGIN||''
const release=process.env.KINGSWAKE_RELEASE||'local'
const dev=process.argv.includes('--dev')
const meter=pace(process.env.KINGSWAKE_PROFILE==='1')
const library=makeLibrary({root,release})
const httpServer=http.createServer((req,res)=>{
 if(req.url==='/metrics'){
  if(!local(req)){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
  const games=Object.fromEntries(Array.from(rooms,([id,r])=>[id,r.meter.read(r.clients.size)]))
  return res.end(JSON.stringify({...meter.read(rooms.get('main')?.clients.size||0),games}))
 }
 // A new release waits until nobody is out on the water.
 if(req.url==='/health'){res.setHeader('Cache-Control','no-store');res.setHeader('X-Kingswake',release);res.setHeader('X-Kingswake-Playing',playing());return res.end('Kingswake')}
 res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff')
 if(open){res.setHeader('X-Frame-Options','SAMEORIGIN');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()')}
 if(req.url==='/games'){
  if(ending||origin&&req.method==='POST'&&req.headers.origin!==origin){res.writeHead(403);return res.end()}
  let who
  try{who=accounts.knows(req)}catch{res.writeHead(503);return res.end()}
  return games.request(req,res,who).catch(()=>{res.writeHead(503);res.end()})
 }
 if(accounts.stops(req,res))return
 if(open){if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}}
 if(vite)return vite.middlewares(req,res)
 return library.serve(req,res)
})
const vite=dev?await (await import('vite')).createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'spa'}):null
// Most of what the lake says ten times a second is a few names and numbers over
// and over.
const ws=new WebSocketServer({noServer:true,maxPayload:8192,perMessageDeflate:open&&{threshold:512,clientNoContextTakeover:true,serverMaxWindowBits:15,zlibDeflateOptions:{level:2,memLevel:8}}})
// Who is calling, as far as the proxy knows. Somebody on this side of it, or a
// proxy that does not say, is nobody in particular.
function caller(req){
 const from=String(req.headers['x-forwarded-for']||'').split(',').map(s=>s.trim().replace(/^::ffff:/,'')).filter(s=>/^[\da-fA-F:.]{3,45}$/.test(s)).reverse()
 return from.find(ip=>isIPv4(ip)?!/^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(ip):!/^(::1$|f[cde])/i.test(ip))||''
}
// Anybody may look at the front page. Only somebody we know gets on the lake,
// and somebody new is asked for a word first, when there is one.
const accounts=makeAccounts({file:resolve(dir,'accounts.json'),word:process.env.KINGSWAKE_PASSWORD,open,caller,
 game:key=>{const {id,name}=games.last(key);return {id,name}},
 here:key=>[...rooms.get(games.last(key).id)?.clients||[]].filter(c=>c.key!==key).map(c=>c.p.name),
 position(key){
  const people=rooms.get(games.last(key).id)?.world.people
  if(!people||!Object.hasOwn(people,key))return
  const p=people[key]
  return p.travel||p.ship
 }
})
httpServer.on('upgrade',(req,sock,head)=>{
 if(req.url!=='/lake'||ws.clients.size>=64||origin&&req.headers.origin!==origin)return sock.destroy()
 let who=null;try{who=accounts.knows(req)}catch(e){console.error('Nobody could be let on',e.message)}
 if(!who)return sock.end('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')
 const ip=open?caller(req):'';if(ip&&[...ws.clients].filter(c=>c.ip===ip).length>=16)return sock.destroy()
 ws.handleUpgrade(req,sock,head,c=>{c.ip=ip;c.who=who;c.agent=String(req.headers['user-agent']||'').match(/(Edg|OPR|Firefox|Chrome|Version)\/\d+/)?.[0]||'';ws.emit('connection',c)})
})
// A browser that is building a town or waking its graphics card hears nothing
// for a while, and does not answer either. It is not gone. Only somebody who
// says nothing for a minute is, or for three while the world is still loading.
const quiet=c=>Date.now()-c.heard>(c.loading?18e4:c.room?6e4:2e4)
// Whoever has moved or done something lately. An open page nobody sits at may
// be given a new version.
const playing=()=>[...ws.clients].filter(c=>c.room&&Date.now()-c.stirred<6e5).length
// Said while they were still on their way to where they have been put. If the
// page never owns up to having heard of it, it is believed again after a while.
const elsewhere=(c,a)=>a.op==='move'&&['expedition','skiff','transport'].includes(a.type)&&a.placed!==undefined&&a.placed!==c.placed&&Date.now()-c.placedAt<12e3
function cut(c,why){c.why??=why;c.terminate()}
function send(c,m,state=false){
 if(c.readyState!==1)return false
 // The next one says all that they missed. Do not pile them up in front of
 // somebody who is not listening just now.
 if(state&&c.bufferedAmount>131072){c.skipped=(c.skipped||0)+1;return false}
 // A missed cut or position correction would desynchronize the client.
 if(c.bufferedAmount>=8388608){cut(c,'too far behind');return false}
 if(state)m=c.room.tale.since(c.rev,c.view,c.shipChanges)
 c.send(typeof m==='string'?m:JSON.stringify(m));return true
}
function groundAhead(c){
 const page=c.ground.move(c.p)
 if(page)send(c,{type:'earthPage',...page})
}
// Ten times a second: what is new since each of them last heard.
function tell(room){
 const {tale,world,clients}=room
 tale.look(world.snap())
 for(const c of clients){
  groundAhead(c)
  if(send(c,null,true))c.rev=tale.rev
 }
}
function load(game=games.resolve('main')){
 const {id}=game
 if(rooms.has(id))return rooms.get(id)
 const file=games.file(game)
 if(id==='main'){
  const before=resolve(dir,'0'.repeat(24)+'.json')
  if(!existsSync(file)&&existsSync(before))renameSync(before,file)
 }else if(rooms.size-Number(rooms.has('main'))>=4)throw Error('Four other games are open. Try again in two minutes.')
 const run=gameScope()
 const saved=readSave(file,id==='main')
 if(!saved&&existsSync(file))throw Error('This game could not be opened. Its save is unchanged.')
 const room=run(()=>makeRoom(file,saved,game,run))
 rooms.set(id,room)
 return room
}
function makeRoom(file,saved,game,run){
 const clients=new Set()
 let report
 const broadcast=m=>{
  report?.reply(m)
  const str=JSON.stringify(m)
  for(const c of clients)if(!m.only||m.only===c.p.id){
   if((m.type==='earth'||m.type==='earthPage'&&m.append)&&!c.ground.includes(m.e))continue
   if(m.only&&m.travel)groundAhead(c)
   // Somebody has been put somewhere. What their page says about where they
   // are does not count until it has heard so.
   if(m.only&&m.type==='expedition'&&(m.fell||m.boarders?.op==='thrown')){
    c.waking=++c.placed;c.placedAt=Date.now();send(c,{...m,placed:c.placed,waking:c.waking})
   }
   else if(m.only&&(m.type==='expedition'&&m.travel||m.type==='transport'&&m.op==='back')){c.placed++;c.placedAt=Date.now();send(c,{...m,placed:c.placed})}
   else send(c,str)
  }
 }
 if(saved)saved.people=byName(saved.people)
 const world=saved||game.id==='main'?new World(saved,broadcast):buildStart(starts.get(game.point),[],broadcast)
 // The invite is enough to witness the opening together. This grants
 // no clan rights and follows the room across reconnects.
 world.openingParty=!game.public&&!!starts.get(game.point)?.opening
 world.standing=true
 const timing=game.id==='main'?meter:pace(process.env.KINGSWAKE_PROFILE==='1')
 prepare(world);world.paths=paths(world);world.scout=scouting(world)
 world.safe=timing.guard(guard((name,e)=>console.error('Part of the lake failed',game.id,name,e?.stack||e)))
 if(timing!==meter)timing.start()
 const room={game,run,meter:timing,ticks:0,idle:Date.now(),world,clients,broadcast,file,watch:earthArchive(world.earth),joining:new Map(),tale:tidings(roadThreat)}
 world.joining=room.joining
 room.report=report=evening(room)
 world.onDeath=report.death
 room.save=writer(room,()=>ending?Infinity:due-performance.now())
 return room
}
if(dev&&process.send)process.on('message',m=>{if(m?.enemy)rooms.get('main')?.world.w.fleet.enemies.push(m.enemy)})
ws.on('connection',c=>{
 meter.sent(c)
 let bucket=0,stamp=Date.now()
 c.born=c.heard=c.stirred=Date.now();c.said={};c.placed=c.placedAt=0
 c.on('pong',()=>c.heard=Date.now())
 c.on('error',err=>cut(c,err.code||err.message))
 c.on('message',async data=>{
  if(ending||c.joining||c.room?.busy)return
  c.heard=Date.now()
  if(Date.now()-stamp>1000){stamp=Date.now();bucket=0}
  if(++bucket>400)return
  let a
  try{a=JSON.parse(data)}catch{return}
  if(c.readyState!==1||!a||typeof a.type!=='string')return
  if(a.type==='graphics'){
   if(c.room&&['slow','still'].includes(a.event))c.room.run(()=>c.room.report.graphics(c,a))
   const t=k=>String(a[k]??'').replace(/[^\x20-\x7e]/g,' ').slice(0,k==='why'?700:120)
   const event=/^[a-z]{3,8}$/.test(a.event)?a.event:'lost'
   if(c.room&&(c.lostTold=(c.lostTold||0)+1)<26){console.log(`${new Date().toISOString()} game ${c.room.game.id} graphics ${event} person ${c.p.id}: ${['chip','quality','tries','settled','screen','secs','why'].map(k=>k+' '+t(k)).join(', ')}`)}
   return
  }
  // A packet already in flight when the player died belongs to the old fight.
  if(c.waking&&a.type!=='still'){
   if(a.type==='awake'&&a.waking===c.waking)c.waking=0
   return
  }
  if(a.type==='still')c.loading=a.loading===true
  // The same thing over and over is a page left open, not somebody playing.
  else{const text=String(data);if(c.said[a.type]!==text){if(Object.keys(c.said).length>40)c.said={};c.said[a.type]=text;c.stirred=c.heard}}
  try{
   if(!c.room){
    if(a.type!=='join')return c.close(1008)
    // A page that has been open since before the last release cannot read this lake.
    if(release!=='local'&&!(a.v>=5))throw Error('There is a new version of Kingswake. Reload the page to get it.')
    c.joining=true
    const {key}=c.who,room=load(games.resolve(a.game,key))
    return await room.run(async()=>{
     const {world,joining}=room
     while(joining.has(key))await joining.get(key)
     if(c.readyState!==1||ending||room.busy)return
     const {name,fresh}=enlist(world.people,c.who)
     // The same person again: a second tab, another computer, or a line that
     // dropped before we noticed. The newest one is where they are now.
     for(const x of [...room.clients])if(x.key===key){send(x,{type:'moved'});x.why='opened again';leave(x,true);x.close(1000)}
     if(room.clients.size+joining.size>=6)throw Error('The server is full. Six people are playing already.')
     const previous=world.people[key]&&{...world.people[key]},place=world.returning.get(previous?.id)
     const player=world.add(key,name)
     // Reserve the berth but keep the player out of fights and snapshots
     // until the save is durable. A second tab waits for this one.
     let opening,ok
     try{
      opening=games.arrive(room,player,key,fresh)
      world.active.delete(player.id)
      const ready=Promise.all([room.save(),world.scout([player])])
      joining.set(key,ready)
      ok=(await ready)[0]
     }finally{
      joining.delete(key)
      if(!ok){
       world.remove(player,!!place)
       if(place)world.returning.set(player.id,place)
       if(previous)world.people[key]=previous
       else{delete world.people[key];if(world.w.serial===player.id)world.w.serial--}
      }
     }
     if(!ok)throw Error('Unable to save the game. Try again shortly.')
     if(c.readyState!==1||ending){world.remove(player,true);return}
     world.active.set(player.id,player);c.joining=false
     const news=homecoming(world,player);farewell(world,player)
     c.key=key;c.room=room;c.p=player
     games.visited(room,c)
     if(open)console.log(`${new Date().toISOString()} game ${room.game.id} came person ${player.id}, ${room.clients.size+1} aboard, ${c.agent||'unknown'}`)
     c.shipChanges=a.shipChanges===true
     room.tale.look(world.snap());c.rev=room.tale.rev;c.view=room.tale.view(player.id,()=>player.soar.eye)
     const all=room.tale.welcome(c.view)
     c.ground=room.watch()
     room.clients.add(c)
     room.report.join(c)
     send(c,{type:'welcome',game:games.welcome(room,key),doorTime:Date.now(),id:c.p.id,release,fresh:opening,rev:c.rev,...c.ground.welcome(c.p),lore:lore(c.p),hearths:hearths(room.world),...all,news,fleetNotice:player.fleetNotice,said:room.world.said.slice(-30).map(({id,name,text})=>({id,name,text}))})
     const aboard=player.travel?.aboard||!player.travel&&player.ship?.active
     room.broadcast({type:'notice',text:name+(aboard?' returned aboard '+player.ship.name:' came ashore')})
    })
   }else if(!elsewhere(c,a)){
    const room=c.room
    if(a.type==='eveningNote'){
     const result=await room.run(()=>room.report.note(c,a))
     return send(c,{type:'eveningNote',saved:result===true,text:result===true?'Note saved.':result})
    }
    if(a.type==='repeatPrompt')return room.run(()=>room.report.prompt(c,a))
    if(!room.game.testing&&['testing','soar','season','wardrobe'].includes(a.type))return
    room.run(()=>room.report.action(c,a))
   }
  }catch(err){
   c.joining=false
   console.error('Game request failed',err.message)
   send(c,{type:'error',text:!c.room?err.message:'Could not complete that action.'})
   if(!c.room)c.close()
  }
 })
 c.on('close',(code,reason)=>{
  const s=t=>((Date.now()-t)/1000).toFixed(1)+' s',at=c.p?` person ${c.p.id}`:' before joining'
  if(open)console.log(`${new Date().toISOString()} game ${c.room?.game.id||'none'} gone${at}: ${c.why||String(reason)||'closed'} (${code}), after ${s(c.born)}, last heard ${s(c.heard)} ago${c.loading?', while loading':''}${c.skipped?`, ${c.skipped} skipped`:''}, ${c.agent||'unknown'}`)
  meter.sent(c);leave(c)
 })
})
function leave(c,back=false){
 const room=c.room
 if(!room)return
 c.room=null
 room.run(()=>room.report.leave(c))
 room.run(()=>room.world.safe('leave',()=>room.world.remove(c.p,true)));room.world.active.delete(c.p.id);room.clients.delete(c)
 room.idle=Date.now()
 games.visited(room,c)
 if(back)return
 room.broadcast({type:'notice',text:c.p.name+' departed'})
 room.run(room.save)
}
// The lake keeps real time. When the computer is busy a timer comes late, and
// a tick that is left out moves every ship back from where its captain has it.
let ticks=0,due
// Time asleep is extra simulation between reports. Yield after every step
// so waking, joining or a slow step can end the rush immediately.
function night(room,rest,left,beat){
 const {world}=room
 if(ending||room.busy||!room.clients.size||beat!==ticks||!rest||world.rest!==rest||due-performance.now()<8||hurry(world)===1)return
 const start=performance.now()
 world.safe('tick',()=>world.tick())
 room.meter.extra(start)
 if(left>1)setImmediate(night,room,rest,left-1,beat)
}
function clock(){
 if(ending)return
 const now=performance.now(),expected=due
 if(now<due)return setTimeout(clock,Math.ceil(due-now))
 let turns=1+Math.floor((now-due)/100);due+=100
 // After a long stop there is nothing to catch up with. Go on from here.
 if(turns>150){turns=1;due=now+100}
 // After a short one everything goes on to where it would have been by now, so
 // no ship lies behind where her captain has her. Whatever came at anybody in
 // the meantime, they could not see it, so it does them no harm.
 ticks++
 for(const room of rooms.values()){
  if(room.busy)continue
  if(room.game.id!=='main'&&!room.clients.size){
   if(!room.joining.size&&!room.closing&&Date.now()-room.idle>=120000)closeIdle(room)
   continue
  }
  const start=room.meter===meter?now:performance.now()
  room.run(()=>room.world.safe('turn',()=>turn(room,turns)))
  room.meter.record(start,expected)
 }
 if(ticks%150===0)for(const c of ws.clients){
  if(quiet(c))cut(c,'no answer')
  else c.ping()
 }
 for(const c of ws.clients)(c.room?.meter||meter).sent(c)
 setTimeout(clock,Math.max(0,Math.ceil(due-performance.now())))
}
async function closeIdle(room){
 room.closing=true
 const idle=room.idle,ok=await room.run(room.save)
 room.closing=false
 if(!ok){room.idle=Date.now();return}
 if(room.busy||rooms.get(room.game.id)!==room||room.clients.size||room.joining.size||idle!==room.idle)return
 rooms.delete(room.game.id)
 room.meter.stop()
}
function turn(room,turns){
 if(turns>8)for(const p of room.world.active.values())p.safe=Math.max(p.safe||0,room.world.w.time+turns*.1+1)
 room.ticks++
 if(room.clients.size){
  room.report.tick()
  const {world}=room,steps=hurry(world)
  world.safe('tick',()=>world.tick())
  if(steps>1)setImmediate(night,room,world.rest,steps-1,ticks)
  if(room.ticks%10===0)for(const p of room.world.active.values())room.world.safe('ashore',()=>ashore(room.world,p))
  // Behind the loading screen nobody can see what comes at them.
  if(room.ticks%10===0)for(const c of room.clients)if(c.p&&c.loading&&Date.now()-c.born<150000)c.p.safe=Math.max(c.p.safe||0,room.world.w.time+2.5)
  // After a stall, let the socket breathe between steps. Publish once
  // the ships have caught up, as usual.
  if(turns===1)room.world.safe('tell',()=>tell(room))
  room.world.scout()
 }else room.world.safe('tick',()=>room.world.tick())
 // Written down as it goes along, less often when there is a great deal of it
 // and less often still while nobody is looking.
 if(room.ticks%(!room.clients.size?600:room.size>1e6?100:20)===0)room.save()
}
// Everything is written down first, and again at the very end. Whoever is out
// there is told, and has a moment to stop what they are doing.
let mending=false,ending=false
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{
 if(ending)return
 const put=async()=> (await Promise.all(Array.from(rooms.values(),room=>room.run(()=>{
  for(const p of room.world.active.values())farewell(room.world,p)
  return ending?Promise.all([room.save(),room.report.close()]).then(([saved])=>saved):room.save()
 })))).every(Boolean)
 const end=async()=>{ending=true;process.exit(await put()?0:1)}
 if(mending||!open||!playing())return end()
 mending=true;put()
 for(const room of rooms.values())room.broadcast({type:'mending',in:10})
 setTimeout(end,1e4)
})
if(!dev)await library.ready()
// If it cannot be read it is left alone, and whoever wants to join is told so.
try{load()}catch(err){console.error('The lake did not open',err.message)}
meter.start();due=performance.now()+100;setTimeout(clock,100)
httpServer.listen(port,host,()=>console.log('Kingswake listening on '+httpServer.address().port+(open?', open to anybody with the address':'')+(process.env.KINGSWAKE_PASSWORD?', and a word for somebody new':'')))
