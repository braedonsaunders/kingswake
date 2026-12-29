import {around} from '../shared/traffic.js'
import http from 'node:http'
import {fileURLToPath} from 'node:url'
import {resolve,extname,sep} from 'node:path'
import {readFileSync,writeFileSync,renameSync,existsSync,createReadStream,mkdirSync,statSync} from 'node:fs'
import {readFile,readdir,writeFile} from 'node:fs/promises'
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
import {tidings} from '../shared/tidings.js'
import {guard} from '../shared/guard.js'
import {chestSize} from '../shared/goods.js'
import {goodsVersion,validGoods} from './goods.js'
import {plans} from '../shared/rules.js'

const root=process.env.KINGSWAKE_BUILD?resolve(process.env.KINGSWAKE_BUILD):fileURLToPath(new URL('../dist',import.meta.url))
const dir=resolve(process.env.KINGSWAKE_DATA||'data')
mkdirSync(dir,{recursive:true,mode:0o700})
const port=Number(process.env.PORT||4179),host=process.env.HOST||'127.0.0.1'
// Open to anybody with the address, behind a proxy that says who is calling.
const open=process.env.KINGSWAKE_PUBLIC==='1',origin=process.env.KINGSWAKE_ORIGIN||''
const release=process.env.KINGSWAKE_RELEASE||'local'
const dev=process.argv.includes('--dev')
const types={'.ktx2':'image/ktx2','.json':'application/json','.bin':'application/octet-stream','.glb':'model/gltf-binary','.m':'application/octet-stream','.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.mp4':'video/mp4','.webm':'video/webm','.mp3':'audio/mpeg','.png':'image/png','.wasm':'application/wasm','.glb':'model/gltf-binary','.svg':'image/svg+xml','.ico':'image/x-icon'}
const httpServer=http.createServer((req,res)=>{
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
const ws=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:open&&{threshold:512,clientNoContextTakeover:true,serverMaxWindowBits:15,zlibDeflateOptions:{level:2,memLevel:8}}})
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
function cut(c,why){c.why??=why;c.terminate()}
function send(c,m,state=false){
 if(c.readyState!==1)return false
 // The next one says all that they missed. Do not pile them up in front of
 // somebody who is not listening just now.
 if(state&&c.bufferedAmount>131072){c.skipped=(c.skipped||0)+1;return false}
 // A missed cut or position correction would desynchronize the client.
 if(c.bufferedAmount>=8388608){cut(c,'too far behind');return false}
 c.send(typeof m==='string'?m:JSON.stringify(m));return true
}
// Ten times a second: what is new since each of them last heard.
function tell(){
 const {tale,world,clients}=room
 tale.look(world.snap())
 for(const c of clients)if(send(c,tale.since(c.rev),true))c.rev=tale.rev
}
// In between, without holding anybody up. Whoever saves in the meantime is right.
async function jot(){
 if(room.jotting||room.unsaved)return
 room.jotting=true;const n=room.saves,file=room.file
 try{
  const text=JSON.stringify(room.world.save());room.size=text.length
  await writeFile(file+'.new',text,{mode:0o600,flush:true})
  if(room.saves===n)renameSync(file+'.new',file)
 }catch{save()}
 room.jotting=false
}
function save(){
 const file=room.file;room.saves++
 try{
  writeFileSync(file+'.tmp',JSON.stringify(room.world.save()),{mode:0o600,flush:true})
  renameSync(file+'.tmp',file)
 }catch(err){
  if(!room.unsaved){
   console.error('Lake save failed',err.code)
   room.world.msg('Unable to save the game. Trying again shortly.')
  }
  room.unsaved=true
  return false
 }
 if(room.unsaved)room.world.msg('Game saved')
 room.unsaved=false
 return true
}
function readSave(file){
 if(!existsSync(file))return null
 try{
  const saved=JSON.parse(readFileSync(file,'utf8'))
  const {w,people,earth=[]}=saved
  const record=o=>o&&typeof o==='object'&&!Array.isArray(o)
  if(!record(w)||!Number.isFinite(w.time)||!Number.isSafeInteger(w.serial)||
     !record(people)||!Object.values(people).every(p=>record(p?.skills)&&record(p.gear)&&record(p.perks))||
     !Array.isArray(earth)||!earth.every(e=>[e?.x,e?.y,e?.z,e?.r].every(Number.isFinite)&&e.r>0&&e.r<=2.16)||
     (w.province&&(!Array.isArray(w.province.builds)||!w.province.builds.every(b=>record(b?.paid)&&typeof b.kind==='string'&&Object.hasOwn(plans,b.kind))||
      !record(w.province.logs)||!record(w.province.damage)||!record(w.province.felled))))
   throw Error('Invalid lake data')
  if(saved.version==null&&record(saved.w?.stock)&&['food','wood','gold','stone','ore'].every(k=>Number.isFinite(saved.w.stock[k]))||Number.isInteger(saved.version)&&saved.version>=0&&saved.version<goodsVersion){
   const base=file.slice(0,-5)+'.before-'+new Date().toISOString().replaceAll(':','-')
   let archive=base+'.json'
   for(let n=1;existsSync(archive);n++)archive=base+'-'+n+'.json'
   renameSync(file,archive)
   console.log('Archived older lake as '+archive+'. Starting a new lake.')
   return null
  }
  const coins=o=>Number.isSafeInteger(o?.gold)&&o.gold>=0
  if(saved.version!==goodsVersion||
     !Object.values(people).every(p=>coins(p)&&validGoods(p.goods)&&validGoods(p.held)&&validGoods(p.ship?.goods)&&(!p.own||validGoods(p.own.goods)))||
     !w.province?.builds?.every(b=>!chestSize(b)||validGoods(b.goods))||
     !Object.values(w.province.trunks||{}).every(t=>validGoods(t.goods))||
     !w.province?.piles?.every(o=>validGoods(o.goods)&&[o.x,o.y,o.z].every(Number.isFinite))||
     !Object.values(w.province.hearths||{}).every(d=>coins(d.stock)&&validGoods(d.stock)))
   throw Error('Invalid goods')
  return saved
 }catch{
  // Never replace an unreadable save with a new, empty world.
  throw Error('The server could not load its saved game. The file has not been changed.')
 }
}
function load(){
 const file=resolve(dir,'lake.json'),before=resolve(dir,'0'.repeat(24)+'.json')
 // What it was called for its first afternoon.
 if(!existsSync(file)&&existsSync(before))renameSync(before,file)
 const clients=new Set()
 const broadcast=m=>{
  const str=JSON.stringify(m)
  for(const c of clients)if(!m.only||m.only===c.p.id)send(c,str)
 }
 const saved=readSave(file);if(saved)saved.people=byName(saved.people)
 const world=new World(saved,broadcast);world.standing=true
 // A ship that is only there while somebody sails cannot be put into a save.
 // The browser tests send it over once they are aboard.
 if(dev&&process.send)process.on('message',m=>{if(m?.enemy)world.w.fleet.enemies.push(m.enemy)})
 // Populate the shipping lanes before a first shot at the starting pier.
 const west=world.atlas.ports.find(p=>p.id==='west')
 if(west)around(world.atlas,world.w.time,west.x,west.z,860)
 world.safe=guard((name,e)=>console.error('Part of the lake failed',name,e?.stack||e))
 return room={world,clients,broadcast,file,saves:0,tale:tidings()}
}
ws.on('connection',c=>{
 let bucket=0,stamp=Date.now()
 c.born=c.heard=c.stirred=Date.now();c.said={}
 c.on('pong',()=>c.heard=Date.now())
 c.on('error',err=>cut(c,err.code||err.message))
 c.on('message',data=>{
  c.heard=Date.now()
  if(Date.now()-stamp>1000){stamp=Date.now();bucket=0}
  if(++bucket>85)return
  let a
  try{a=JSON.parse(data)}catch{return}
  if(c.readyState!==1||!a||typeof a.type!=='string')return
  if(a.type==='still')c.loading=a.loading===true
  // The same thing over and over is a page left open, not somebody playing.
  else{const text=String(data);if(c.said[a.type]!==text){if(Object.keys(c.said).length>40)c.said={};c.said[a.type]=text;c.stirred=c.heard}}
  try{
   if(!c.room){
    if(a.type!=='join')return c.close(1008)
    // A page that has been open since before the last release cannot read this lake.
    if(release!=='local'&&!(a.v>=5))throw Error('There is a new version of Kingswake. Reload the page to get it.')
    const {world}=room||load(),{key}=c.who,{name,fresh}=enlist(world.people,c.who)
    // The same person again: a second tab, another computer, or a line that
    // dropped before we noticed. The newest one is where they are now.
    for(const x of [...room.clients])if(x.key===key){send(x,{type:'moved'});x.why='opened again';leave(x,true);x.close(1000)}
    if(room.clients.size>=6)throw Error('The server is full. Six people are playing already.')
    const previous=world.people[key]&&{...world.people[key]}
    const player=world.add(key,name)
    if(!save()){
     world.remove(player)
     if(previous)world.people[key]=previous
     else{delete world.people[key];world.w.serial--}
     throw Error('Unable to save the game. Try again shortly.')
    }
    const news=homecoming(world,player);farewell(world,player)
    c.key=key;c.room=room;c.p=player
    if(open)console.log(`${new Date().toISOString()} came person ${player.id}, ${room.clients.size+1} aboard, ${c.agent||'unknown'}`)
    const all=room.world.snap();room.tale.look(all);c.rev=room.tale.rev
    room.clients.add(c)
    send(c,{type:'welcome',id:c.p.id,release,fresh,rev:c.rev,earth:room.world.earth,lore:lore(c.p),hearths:hearths(room.world),...all,news,said:room.world.said.slice(-30).map(({id,name,text})=>({id,name,text}))})
    room.broadcast({type:'notice',text:name+' came ashore'})
   }else c.room.world.action(c.p,a)
  }catch(err){
   console.error('Game request failed',err.message)
   send(c,{type:'error',text:!c.room?err.message:'Could not complete that action.'})
   if(!c.room)c.close()
  }
 })
 c.on('close',(code,reason)=>{
  const s=t=>((Date.now()-t)/1000).toFixed(1)+' s',at=c.p?` person ${c.p.id}`:' before joining'
  if(open)console.log(`${new Date().toISOString()} gone${at}: ${c.why||String(reason)||'closed'} (${code}), after ${s(c.born)}, last heard ${s(c.heard)} ago${c.loading?', while loading':''}${c.skipped?`, ${c.skipped} skipped`:''}, ${c.agent||'unknown'}`)
  leave(c)
 })
})
function leave(c,back=false){
 if(!c.room)return
 c.room=null
 room.world.safe('leave',()=>room.world.remove(c.p));room.world.active.delete(c.p.id);room.clients.delete(c)
 if(back)return
 room.broadcast({type:'notice',text:c.p.name+' departed'})
 save()
}
// The lake keeps real time. When the computer is busy a timer comes late, and
// a tick that is left out moves every ship back from where its captain has it.
let ticks=0,due=performance.now()+100
setInterval(()=>{
 const now=performance.now();if(now<due-12)return
 let turns=1+Math.max(0,Math.floor((now-due)/100));due+=turns*100
 // After a long stop there is nothing to catch up with. Go on from here.
 if(turns>12){turns=1;due=now+100}
 ticks++
 if(room?.clients.size){
  // A night slept through goes by in a dozen seconds.
  for(;turns--;)for(let n=hurry(room.world);n--;)room.world.safe('tick',()=>room.world.tick())
  if(ticks%10===0)for(const p of room.world.active.values())room.world.safe('ashore',()=>ashore(room.world,p))
  room.world.safe('tell',tell)
 }else if(room)for(;turns--;)room.world.safe('tick',()=>room.world.tick())
 // Written down as it goes along, less often when there is a great deal of it
 // and less often still while nobody is looking.
 if(room&&ticks%(!room.clients.size?600:room.size>1e6?100:20)===0){if(room.unsaved)save();else jot()}
 if(ticks%150===0)for(const c of ws.clients){
  if(quiet(c))cut(c,'no answer')
  else c.ping()
 }
},20)
// Everything is written down first, and again at the very end. Whoever is out
// there is told, and has a moment to stop what they are doing.
let mending=false
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{
 const put=()=>{if(!room)return true;for(const p of room.world.active.values())farewell(room.world,p);return save()}
 const end=()=>process.exit(put()?0:1)
 if(mending||!open||!playing())return end()
 mending=true;put()
 room.broadcast({type:'mending',in:10})
 setTimeout(end,1e4)
})
if(!dev&&existsSync(root))await label()
// If it cannot be read it is left alone, and whoever wants to join is told so.
try{load()}catch(err){console.error('The lake did not open',err.message)}
httpServer.listen(port,host,()=>console.log('Kingswake listening on '+httpServer.address().port+(open?', open to anybody with the address':'')+(process.env.KINGSWAKE_PASSWORD?', and a word for somebody new':'')))
