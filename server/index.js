import {writer} from './save.js'
import {pace,local} from './pace.js'
import {prepare,paths,scouting} from './prepare.js'
import http from 'node:http'
import {fileURLToPath} from 'node:url'
import {resolve,extname,sep} from 'node:path'
import {readFileSync,renameSync,existsSync,createReadStream,mkdirSync,statSync} from 'node:fs'
import {readFile,readdir} from 'node:fs/promises'
import {isIPv4} from 'node:net'
import {createHash} from 'node:crypto'
import {WebSocketServer} from 'ws'
import {hurry} from './townLife.js'
import {World} from './world.js'
import {makeAccounts} from './accounts.js'
import {hearths} from './holds.js'
import {homecoming,farewell} from './homecoming.js'
import {byName,enlist} from './crew.js'
import {ashore} from './expedition.js'
import {lore} from '../shared/talk.js'
import {roadThreat} from '../shared/marches.js'
import {tidings} from '../shared/tidings.js'
import {guard} from '../shared/guard.js'
import {readSave} from './readSave.js'

const root=process.env.KINGSWAKE_BUILD?resolve(process.env.KINGSWAKE_BUILD):fileURLToPath(new URL('../dist',import.meta.url))
const dir=resolve(process.env.KINGSWAKE_DATA||'data')
mkdirSync(dir,{recursive:true,mode:0o700})
const port=Number(process.env.PORT||4179),host=process.env.HOST||'127.0.0.1'
// Open to anybody with the address, behind a proxy that says who is calling.
const open=process.env.KINGSWAKE_PUBLIC==='1',origin=process.env.KINGSWAKE_ORIGIN||''
const release=process.env.KINGSWAKE_RELEASE||'local'
const dev=process.argv.includes('--dev')
const types={'.ktx2':'image/ktx2','.json':'application/json','.bin':'application/octet-stream','.glb':'model/gltf-binary','.m':'application/octet-stream','.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.png':'image/png','.wasm':'application/wasm','.glb':'model/gltf-binary','.svg':'image/svg+xml','.ico':'image/x-icon'}
const meter=pace(process.env.KINGSWAKE_PROFILE==='1')
const httpServer=http.createServer((req,res)=>{
 if(req.url==='/metrics'){
  if(!local(req)){res.writeHead(404);return res.end()}
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'no-store'})
  return res.end(JSON.stringify(meter.read(room?.clients.size||0)))
 }
 // A new release waits until nobody is out on the water.
 if(req.url==='/health'){res.setHeader('Cache-Control','no-store');res.setHeader('X-Kingswake',release);res.setHeader('X-Kingswake-Playing',playing());return res.end('Kingswake')}
 res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff')
 if(open){res.setHeader('X-Frame-Options','SAMEORIGIN');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()')}
 if(accounts.stops(req,res))return
 if(open){if(req.method!=='GET'&&req.method!=='HEAD'){res.writeHead(405);return res.end()}}
 if(vite)return vite.middlewares(req,res)
 // People have spaces in their names, and so do the folders their voices are in.
 let name=(req.url||'/').split('?')[0]
 try{name=decodeURIComponent(name)}catch{}
 const path=resolve(root,'.'+(name==='/'?'/index.html':name))
 let file
 if(path.startsWith(root+sep)&&types[extname(path)]){
  try{file=statSync(path,{throwIfNoEntry:false})}catch{}
 }
 if(!file?.isFile()){
  res.writeHead(404);return res.end('Not found')
 }
 // Pictures and models keep their names from one build to the next, so the
 // browser asks whether they have changed and is mostly told that they have not.
 const tag='"'+(tags.get(path)||file.size.toString(36)+'-'+Math.round(file.mtimeMs).toString(36))+'"'
 res.setHeader('Cache-Control',name.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache')
 res.setHeader('ETag',tag)
 res.setHeader('Vary','Accept-Encoding')
 if(req.headers['if-none-match']?.includes(tag)){res.writeHead(304);return res.end()}
 res.setHeader('Content-Type',types[extname(path)])
 let from=path,size=file.size
 if(/\bbr\b/.test(req.headers['accept-encoding']||'')){
  const small=statSync(path+'.br',{throwIfNoEntry:false})
  if(small?.isFile()&&small.mtimeMs>=file.mtimeMs){from=path+'.br';size=small.size;res.setHeader('Content-Encoding','br')}
 }
 if(name==='/'||name==='/index.html'){res.setHeader('Content-Length',size);return front(req,res,path)}
 // Film and music are asked for piece by piece, and Safari plays nothing else.
 let part
 if(from===path&&/^(video|audio)/.test(types[extname(path)])){
  res.setHeader('Accept-Ranges','bytes')
  const m=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'')
  if(m&&(m[1]||m[2])){
   const start=m[1]?+m[1]:Math.max(0,size-m[2]),end=m[1]&&m[2]?Math.min(+m[2],size-1):size-1
   if(start>end){res.writeHead(416,{'Content-Range':'bytes */'+size});return res.end()}
   part={start,end};res.statusCode=206;res.setHeader('Content-Range',`bytes ${start}-${end}/${size}`);size=end-start+1
  }
 }
 res.setHeader('Content-Length',size)
 if(req.method==='HEAD')return res.end()
 createReadStream(from,part).on('error',()=>res.destroy()).pipe(res)
})
// Whoever is sent the link sees a picture of the place first, and for that the
// picture has to say where it is.
function front(req,res,path){
 const host=String(req.headers['x-forwarded-host']||req.headers.host||''),at=/^[\w.:-]+$/.test(host)?(/^https\b/.test(req.headers['x-forwarded-proto']||'')?'https://':'http://')+host:''
 const page=Buffer.from(readFileSync(path,'utf8').replace('content="/art/','content="'+at+'/art/'))
 res.removeHeader('Content-Encoding');res.setHeader('Content-Length',page.length);res.end(req.method==='HEAD'?undefined:page)
}
// The same file is the same file, whenever and wherever it was copied. A new
// release only sends people what is new in it.
const tags=new Map()
async function label(){
 const list=(await readdir(root,{recursive:true,withFileTypes:true})).filter(e=>e.isFile()&&!e.name.endsWith('.br')).map(e=>resolve(e.parentPath,e.name))
 const next=async()=>{for(let f;f=list.pop();)tags.set(f,createHash('sha256').update(await readFile(f)).digest('base64url').slice(0,16))}
 await Promise.all([next(),next(),next(),next()])
}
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
const accounts=makeAccounts({file:resolve(dir,'accounts.json'),word:process.env.KINGSWAKE_PASSWORD,open,caller,here:key=>room?[...room.clients].filter(c=>c.key!==key).map(c=>c.p.name):[]})
httpServer.on('upgrade',(req,sock,head)=>{
 if(req.url!=='/lake'||ws.clients.size>=64||origin&&req.headers.origin!==origin)return sock.destroy()
 let who=null;try{who=accounts.knows(req)}catch(e){console.error('Nobody could be let on',e.message)}
 if(!who)return sock.end('HTTP/1.1 401 Unauthorized\r\nConnection: close\r\nContent-Length: 0\r\n\r\n')
 const ip=open?caller(req):'';if(ip&&[...ws.clients].filter(c=>c.ip===ip).length>=16)return sock.destroy()
 ws.handleUpgrade(req,sock,head,c=>{c.ip=ip;c.who=who;c.agent=String(req.headers['user-agent']||'').match(/(Edg|OPR|Firefox|Chrome|Version)\/\d+/)?.[0]||'';ws.emit('connection',c)})
})
// There is one lake. It is out there whether anybody is on it or not.
let room=null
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
 if(state)m=room.tale.since(c.rev,c.view)
 c.send(typeof m==='string'?m:JSON.stringify(m));return true
}
// Ten times a second: what is new since each of them last heard.
function tell(){
 const {tale,world,clients}=room
 tale.look(world.snap())
 for(const c of clients)if(send(c,null,true))c.rev=tale.rev
}
function load(){
 const file=resolve(dir,'lake.json'),before=resolve(dir,'0'.repeat(24)+'.json')
 // What it was called for its first afternoon.
 if(!existsSync(file)&&existsSync(before))renameSync(before,file)
 const clients=new Set()
 const broadcast=m=>{
  const str=JSON.stringify(m)
  for(const c of clients)if(!m.only||m.only===c.p.id){
   // Somebody has been put somewhere. What their page says about where they
   // are does not count until it has heard so.
   if(m.only&&m.type==='expedition'&&(m.fell||m.boarders?.op==='thrown')){
    c.waking=++c.placed;c.placedAt=Date.now();send(c,{...m,placed:c.placed,waking:c.waking})
   }
   else if(m.only&&(m.type==='expedition'&&m.travel||m.type==='transport'&&m.op==='back')){c.placed++;c.placedAt=Date.now();send(c,{...m,placed:c.placed})}
   else send(c,str)
  }
 }
 const saved=readSave(file);if(saved)saved.people=byName(saved.people)
 const world=new World(saved,broadcast);world.standing=true
 // A ship that is only there while somebody sails cannot be put into a save.
 // The browser tests send it over once they are aboard.
 if(dev&&process.send)process.on('message',m=>{if(m?.enemy)world.w.fleet.enemies.push(m.enemy)})
 prepare(world);world.paths=paths(world);world.scout=scouting(world)
 world.safe=meter.guard(guard((name,e)=>console.error('Part of the lake failed',name,e?.stack||e)))
 room={world,clients,broadcast,file,joining:new Map(),tale:tidings(roadThreat)}
 room.save=writer(room,()=>ending?Infinity:due-performance.now())
 return room
}
ws.on('connection',c=>{
 meter.sent(c)
 let bucket=0,stamp=Date.now()
 c.born=c.heard=c.stirred=Date.now();c.said={};c.placed=c.placedAt=0
 c.on('pong',()=>c.heard=Date.now())
 c.on('error',err=>cut(c,err.code||err.message))
 c.on('message',async data=>{
  if(ending||c.joining)return
  c.heard=Date.now()
  if(Date.now()-stamp>1000){stamp=Date.now();bucket=0}
  if(++bucket>400)return
  let a
  try{a=JSON.parse(data)}catch{return}
  if(c.readyState!==1||!a||typeof a.type!=='string')return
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
    const {world,joining}=room||load(),{key}=c.who
    while(joining.has(key))await joining.get(key)
    if(c.readyState!==1||ending)return
    const {name,fresh}=enlist(world.people,c.who)
    // The same person again: a second tab, another computer, or a line that
    // dropped before we noticed. The newest one is where they are now.
    for(const x of [...room.clients])if(x.key===key){send(x,{type:'moved'});x.why='opened again';leave(x,true);x.close(1000)}
    if(room.clients.size+joining.size>=6)throw Error('The server is full. Six people are playing already.')
    const previous=world.people[key]&&{...world.people[key]}
    const player=world.add(key,name)
    // Reserve the berth but keep the player out of fights and snapshots
    // until the save is durable. A second tab waits for this one.
    world.active.delete(player.id)
    world.scout([player])
    const saved=room.save();joining.set(key,saved)
    const ok=await saved
    joining.delete(key)
    if(!ok){
     world.remove(player)
     if(previous)world.people[key]=previous
     else{delete world.people[key];if(world.w.serial===player.id)world.w.serial--}
     throw Error('Unable to save the game. Try again shortly.')
    }
    if(c.readyState!==1||ending){world.remove(player);return}
    world.active.set(player.id,player);c.joining=false
    const news=homecoming(world,player);farewell(world,player)
    c.key=key;c.room=room;c.p=player
    if(open)console.log(`${new Date().toISOString()} came person ${player.id}, ${room.clients.size+1} aboard, ${c.agent||'unknown'}`)
    room.tale.look(world.snap());c.rev=room.tale.rev;c.view=room.tale.view(player.id,()=>c.eye)
    const all=room.tale.welcome(c.view)
    room.clients.add(c)
    send(c,{type:'welcome',doorTime:Date.now(),id:c.p.id,release,fresh,rev:c.rev,earth:room.world.earth,lore:lore(c.p),hearths:hearths(room.world),...all,news,said:room.world.said.slice(-30).map(({id,name,text})=>({id,name,text}))})
    room.broadcast({type:'notice',text:name+' came ashore'})
   }else if(!elsewhere(c,a)){
    // A lookout can fly without moving or saving the body.
    if(a.type==='soar'&&(a.op==='up'||a.op==='view')){
     if(a.op==='up')c.eye=null
     if(Number.isFinite(a.x)&&Number.isFinite(a.z)&&Math.abs(a.x)<=48000&&Math.abs(a.z)<=21000)c.eye={x:a.x,z:a.z}
     if(a.op==='view')return
    }
    c.room.world.action(c.p,a)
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
  if(open)console.log(`${new Date().toISOString()} gone${at}: ${c.why||String(reason)||'closed'} (${code}), after ${s(c.born)}, last heard ${s(c.heard)} ago${c.loading?', while loading':''}${c.skipped?`, ${c.skipped} skipped`:''}, ${c.agent||'unknown'}`)
  meter.sent(c);leave(c)
 })
})
function leave(c,back=false){
 if(!c.room)return
 c.room=null
 room.world.safe('leave',()=>room.world.remove(c.p));room.world.active.delete(c.p.id);room.clients.delete(c)
 if(back)return
 room.broadcast({type:'notice',text:c.p.name+' departed'})
 room.save()
}
// The lake keeps real time. When the computer is busy a timer comes late, and
// a tick that is left out moves every ship back from where its captain has it.
let ticks=0,due
// Time asleep is extra simulation between reports. Yield after every step
// so waking, joining or a slow step can end the rush immediately.
function night(world,rest,left,beat){
 if(ending||beat!==ticks||!rest||world.rest!==rest||due-performance.now()<8||hurry(world)===1)return
 const start=performance.now()
 world.safe('tick',()=>world.tick())
 meter.extra(start)
 if(left>1)setImmediate(night,world,rest,left-1,beat)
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
 if(turns>8&&room)for(const p of room.world.active.values())p.safe=Math.max(p.safe||0,room.world.w.time+turns*.1+1)
 ticks++
 if(room?.clients.size){
  const {world}=room,steps=hurry(world)
  world.safe('tick',()=>world.tick())
  if(steps>1)setImmediate(night,world,world.rest,steps-1,ticks)
  if(ticks%10===0)for(const p of room.world.active.values())room.world.safe('ashore',()=>ashore(room.world,p))
  // After a stall, let the socket breathe between steps. Publish once
  // the ships have caught up, as usual.
  if(turns===1)room.world.safe('tell',tell)
  room.world.scout()
 }else if(room)room.world.safe('tick',()=>room.world.tick())
 // Written down as it goes along, less often when there is a great deal of it
 // and less often still while nobody is looking.
 if(room&&ticks%(!room.clients.size?600:room.size>1e6?100:20)===0)room.save()
 if(ticks%150===0)for(const c of ws.clients){
  if(quiet(c))cut(c,'no answer')
  else c.ping()
 }
 for(const c of ws.clients)meter.sent(c)
 if(room)meter.record(now,expected)
 setTimeout(clock,Math.max(0,Math.ceil(due-performance.now())))
}
// Everything is written down first, and again at the very end. Whoever is out
// there is told, and has a moment to stop what they are doing.
let mending=false,ending=false
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{
 if(ending)return
 const put=()=>{if(!room)return true;for(const p of room.world.active.values())farewell(room.world,p);return room.save()}
 const end=async()=>{ending=true;process.exit(await put()?0:1)}
 if(mending||!open||!playing())return end()
 mending=true;put()
 room.broadcast({type:'mending',in:10})
 setTimeout(end,1e4)
})
if(!dev&&existsSync(root))await label()
// If it cannot be read it is left alone, and whoever wants to join is told so.
try{load()}catch(err){console.error('The lake did not open',err.message)}
meter.start();due=performance.now()+100;setTimeout(clock,100)
httpServer.listen(port,host,()=>console.log('Kingswake listening on '+httpServer.address().port+(open?', open to anybody with the address':'')+(process.env.KINGSWAKE_PASSWORD?', and a word for somebody new':'')))
