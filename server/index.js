import http from 'node:http'
import {fileURLToPath} from 'node:url'
import {resolve,extname,sep} from 'node:path'
import {readdirSync,readFileSync,writeFileSync,renameSync,existsSync,createReadStream,mkdirSync,statSync} from 'node:fs'
import {readFile,readdir,writeFile} from 'node:fs/promises'
import {isIPv4} from 'node:net'
import {randomBytes,createHash} from 'node:crypto'
import {WebSocketServer} from 'ws'
import {hurry} from './townLife.js'
import {World} from './world.js'
import {makeGate} from './gate.js'
import {hearths} from './holds.js'
import {homecoming} from './homecoming.js'
import {ashore} from './expedition.js'
import {lore} from '../shared/talk.js'
import {guard} from '../shared/guard.js'
import {goods,plans} from '../shared/rules.js'

const root=process.env.KINGSWAKE_BUILD?resolve(process.env.KINGSWAKE_BUILD):fileURLToPath(new URL('../dist',import.meta.url))
const dir=resolve(process.env.KINGSWAKE_DATA||'data')
mkdirSync(dir,{recursive:true,mode:0o700})
const port=Number(process.env.PORT||4179),host=process.env.HOST||'127.0.0.1'
// Open to anybody with the address, behind a proxy that says who is calling.
const open=process.env.KINGSWAKE_PUBLIC==='1',most=Number(process.env.KINGSWAKE_LAKES||200),origin=process.env.KINGSWAKE_ORIGIN||''
const release=process.env.KINGSWAKE_RELEASE||'local'
// One lake that everybody who gets this far can sail on, together or in turns.
// It never stops. The setting is 1, or the code of a voyage that is to be it.
const common=process.env.KINGSWAKE_SHARED==='1'?'0'.repeat(24):/^[a-f0-9]{24}$/.test(process.env.KINGSWAKE_SHARED||'')?process.env.KINGSWAKE_SHARED:''
const dev=process.argv.includes('--dev')
const types={'.ktx2':'image/ktx2','.json':'application/json','.bin':'application/octet-stream','.m':'application/octet-stream','.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.jpg':'image/jpeg','.mp3':'audio/mpeg','.png':'image/png','.wasm':'application/wasm','.glb':'model/gltf-binary','.svg':'image/svg+xml','.ico':'image/x-icon'}
const httpServer=http.createServer((req,res)=>{
 // A new release waits until nobody is out on the water.
 if(req.url==='/health'){res.setHeader('Cache-Control','no-store');res.setHeader('X-Kingswake',release);res.setHeader('X-Kingswake-Playing',playing());if(common)res.setHeader('X-Kingswake-Shared',rooms.get(common)?.clients.size||0);return res.end('Kingswake')}
 // An invitation is in the address. It is nobody else's business.
 res.setHeader('Referrer-Policy','no-referrer');res.setHeader('X-Content-Type-Options','nosniff')
 if(open){res.setHeader('X-Frame-Options','SAMEORIGIN');res.setHeader('Permissions-Policy','camera=(), microphone=(), geolocation=()')}
 if(gate?.stops(req,res))return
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
 res.setHeader('Cache-Control',name.startsWith('/assets/')?(gate?'private':'public')+', max-age=31536000, immutable':'no-cache')
 res.setHeader('ETag',tag)
 res.setHeader('Vary','Accept-Encoding')
 if(req.headers['if-none-match']?.includes(tag)){res.writeHead(304);return res.end()}
 res.setHeader('Content-Type',types[extname(path)])
 let from=path,size=file.size
 if(/\bbr\b/.test(req.headers['accept-encoding']||'')){
  const small=statSync(path+'.br',{throwIfNoEntry:false})
  if(small?.isFile()&&small.mtimeMs>=file.mtimeMs){from=path+'.br';size=small.size;res.setHeader('Content-Encoding','br')}
 }
 res.setHeader('Content-Length',size)
 if(req.method==='HEAD')return res.end()
 createReadStream(from).on('error',()=>res.destroy()).pipe(res)
})
// The same file is the same file, whenever and wherever it was copied. A new
// release only sends people what is new in it.
const tags=new Map()
async function label(){
 const list=(await readdir(root,{recursive:true,withFileTypes:true})).filter(e=>e.isFile()&&!e.name.endsWith('.br')).map(e=>resolve(e.parentPath,e.name))
 const next=async()=>{for(let f;f=list.pop();)tags.set(f,createHash('sha256').update(await readFile(f)).digest('base64url').slice(0,16))}
 await Promise.all([next(),next(),next(),next()])
}
const vite=dev?await (await import('vite')).createServer({server:{middlewareMode:true,hmr:false,ws:false},appType:'spa'}):null
// What the lake says ten times a second is nearly what it said last time.
const ws=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:open&&{threshold:512,clientNoContextTakeover:true,serverMaxWindowBits:15,zlibDeflateOptions:{level:2,memLevel:8}}})
// Who is calling, as far as the proxy knows. Somebody on this side of it, or a
// proxy that does not say, is nobody in particular.
function caller(req){
 const from=String(req.headers['x-forwarded-for']||'').split(',').map(s=>s.trim().replace(/^::ffff:/,'')).filter(s=>/^[\da-fA-F:.]{3,45}$/.test(s)).reverse()
 return from.find(ip=>isIPv4(ip)?!/^(10\.|127\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|100\.(6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.)/.test(ip):!/^(::1$|f[cde])/i.test(ip))||''
}
// Nobody gets past without the password, when there is one.
const gate=makeGate(process.env.KINGSWAKE_PASSWORD,{assets:resolve(root,'assets'),caller})
const lately=new Map()
// So many new lakes an hour from one house, and so many from everywhere.
function mayStart(ip){
 const now=Date.now();for(const [k,l] of lately){const q=l.filter(t=>now-t<36e5);q.length?lately.set(k,q):lately.delete(k)}
 const all=lately.get('*')||[],own=lately.get(ip)||[]
 if(all.length>=120||ip&&own.length>=12)return false
 lately.set('*',[...all,now]);if(ip)lately.set(ip,[...own,now]);return true
}
httpServer.on('upgrade',(req,sock,head)=>{
 if(req.url!=='/lake'||ws.clients.size>=64||origin&&req.headers.origin!==origin||gate&&!gate.knows(req))return sock.destroy()
 const ip=open?caller(req):'';if(ip&&[...ws.clients].filter(c=>c.ip===ip).length>=16)return sock.destroy()
 ws.handleUpgrade(req,sock,head,c=>{c.ip=ip;c.agent=String(req.headers['user-agent']||'').match(/(Edg|OPR|Firefox|Chrome|Version)\/\d+/)?.[0]||'';ws.emit('connection',c)})
})
const rooms=new Map()
// A browser that is building a town or waking its graphics card hears nothing
// for a while, and does not answer either. It is not gone. Only somebody who
// says nothing for a minute is, or for three while the world is still loading.
const quiet=c=>Date.now()-c.heard>(c.loading?18e4:c.room?6e4:2e4)
// Whoever has moved or done something lately. An open page nobody sits at may
// be given a new version.
const playing=()=>[...ws.clients].filter(c=>c.room&&Date.now()-c.stirred<6e5).length
function cut(c,why){c.why??=why;c.terminate()}
function send(c,m,state=false){
 if(c.readyState!==1)return
 // The next one says it all again. Do not pile them up in front of somebody
 // who is not listening just now.
 if(state&&c.bufferedAmount>131072)return void(c.skipped=(c.skipped||0)+1)
 // A missed cut or position correction would desynchronize the client.
 if(c.bufferedAmount>=8388608)return cut(c,'too far behind')
 c.send(typeof m==='string'?m:JSON.stringify(m))
}
// In between, without holding anybody up. Whoever saves in the meantime is right.
async function jot(room){
 if(room.jotting||room.unsaved)return
 room.jotting=true;const n=room.saves,file=room.file
 try{
  await writeFile(file+'.new',JSON.stringify(room.world.save()),{mode:0o600,flush:true})
  if(room.saves===n&&rooms.get(room.code)===room)renameSync(file+'.new',file)
 }catch{save(room)}
 room.jotting=false
}
function save(room){
 const file=room.file;room.saves++
 try{
  writeFileSync(file+'.tmp',JSON.stringify(room.world.save()),{mode:0o600,flush:true})
  renameSync(file+'.tmp',file)
 }catch(err){
  if(!room.unsaved){
   console.error('Lake save failed',err.code)
   room.world.msg('Unable to save the lake. Retrying shortly.')
  }
  room.unsaved=true
  return false
 }
 if(room.unsaved)room.world.msg('Lake saved')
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
     !record(w.stock)||!Object.keys(goods).every(k=>Number.isFinite(w.stock[k]))||
     !record(people)||!Object.values(people).every(p=>record(p?.skills)&&record(p.gear)&&record(p.perks))||
     !Array.isArray(earth)||!earth.every(e=>[e?.x,e?.y,e?.z,e?.r].every(Number.isFinite)&&e.r>0&&e.r<=2.16)||
     (w.province&&(!Array.isArray(w.province.builds)||!w.province.builds.every(b=>record(b?.paid)&&typeof b.kind==='string'&&Object.hasOwn(plans,b.kind))||
      !record(w.province.logs)||!record(w.province.damage)||!record(w.province.felled))))
   throw Error('Invalid lake data')
  return saved
 }catch{
  // Never replace an unreadable save with a new, empty world.
  throw Error('Could not load this lake. Its save has been left untouched.')
 }
}
function load(code){
 if(rooms.has(code))return rooms.get(code)
 if(rooms.size>=12)throw Error('Lakes are busy. Try again shortly.')
 const file=resolve(dir,code+'.json')
 const clients=new Set()
 const broadcast=m=>{
  const str=JSON.stringify(m)
  for(const c of clients)if(!m.only||m.only===c.p.id)send(c,str,m.type==='state')
 }
 const world=new World(readSave(file),broadcast)
 world.safe=guard((name,e)=>console.error('Part of a lake failed',name,e?.stack||e))
 world.standing=code===common
 const room={code,world,clients,broadcast,file,saves:0}
 rooms.set(code,room)
 return room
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
    if(a.type!=='join'||typeof a.token!=='string'||!/^[-0-9a-f]{32,64}$/.test(a.token))return c.close(1008)
    // A page that has been open since before the last release cannot read this lake.
    if(release!=='local'&&!(a.v>=2))throw Error('There is a newer Kingswake. Reload this page to get it.')
    if(a.code!=null&&typeof a.code!=='string')throw Error('That invitation is no longer available.')
    if(a.code==='shared')a.code=common||'none'
    const code=a.code||randomBytes(12).toString('hex')
    if(typeof code!=='string'||!/^[a-f0-9]{24}$/.test(code)||a.code&&code!==common&&!rooms.has(code)&&!existsSync(resolve(dir,code+'.json')))throw Error('That invitation is no longer available.')
    // Anybody with the address can start a lake. There is a limit to how many.
    if(!a.code&&(readdirSync(dir).length>most||open&&!mayStart(c.ip)))throw Error('Every lake is taken. Ask a friend for an invitation.')
    const room=load(code)
    const key=createHash('sha256').update(a.token+code).digest('hex')
    const name=(typeof a.name==='string'?a.name:'').replace(/[^\p{L}\d _-]/gu,'').slice(0,20).trim()||'Wayfarer'
    // The same person again: a second tab, or a line that dropped before we
    // noticed. The newest one is where they are now.
    for(const x of [...room.clients])if(x.key===key){send(x,{type:'moved'});x.why='opened again';leave(x,true);x.close(1000)}
    if(room.clients.size>=6)throw Error('This shore has six players already.')
    const {world}=room
    const previous=world.people[key]&&{...world.people[key]}
    const player=world.add(key,name,a.meet===true)
    if(!save(room)){
     world.remove(player)
     if(previous)world.people[key]=previous
     else{delete world.people[key];world.w.serial--}
     if(!a.code)rooms.delete(code)
     throw Error('Unable to save this lake. Try again shortly.')
    }
    c.key=key;c.room=room;c.p=player
    // Enough to tell two lakes apart. The whole of it would be an invitation.
    c.lake=createHash('sha256').update(code).digest('hex').slice(0,6)
    if(open)console.log(`${new Date().toISOString()} came lake ${c.lake} person ${player.id}, ${room.clients.size+1} aboard, ${c.agent||'unknown'}`)
    room.clients.add(c)
    send(c,{type:'welcome',id:c.p.id,code,release,earth:room.world.earth,lore:lore(c.p),hearths:hearths(room.world),...room.world.snap(),news:homecoming(world,player)})
    room.broadcast({type:'notice',text:name+' came ashore'})
   }else c.room.world.action(c.p,a)
  }catch(err){
   console.error('Game request failed',err.message)
   send(c,{type:'error',text:!c.room?err.message:'Could not complete that action.'})
   if(!c.room)c.close()
  }
 })
 c.on('close',(code,reason)=>{
  const s=t=>((Date.now()-t)/1000).toFixed(1)+' s',at=c.lake?` lake ${c.lake} person ${c.p.id}`:' before joining'
  if(open)console.log(`${new Date().toISOString()} gone${at}: ${c.why||String(reason)||'closed'} (${code}), after ${s(c.born)}, last heard ${s(c.heard)} ago${c.loading?', while loading':''}${c.skipped?`, ${c.skipped} skipped`:''}, ${c.agent||'unknown'}`)
  leave(c)
 })
})
function leave(c,back=false){
 if(!c.room)return
 const room=c.room
 c.room=null
 room.world.safe('leave',()=>room.world.remove(c.p));room.world.active.delete(c.p.id);room.clients.delete(c)
 if(back)return
 room.broadcast({type:'notice',text:c.p.name+' departed'})
 if(save(room)&&!room.clients.size&&!room.world.standing)rooms.delete(room.code)
}
let ticks=0
setInterval(()=>{
 ticks++
 for(const room of rooms.values()){
  if(room.clients.size){
   // A night slept through goes by in a dozen seconds.
   for(let n=hurry(room.world);n--;)room.world.safe('tick',()=>room.world.tick())
   if(ticks%10===0)for(const p of room.world.active.values())room.world.safe('ashore',()=>ashore(room.world,p))
   room.broadcast({type:'state',...room.world.snap()})
  }else if(room.world.standing)room.world.safe('tick',()=>room.world.tick())
  // Empty ones are put away. The rest are written down as they go along.
  if(room.world.standing&&!room.clients.size){if(ticks%600===0)jot(room)}
  else if(ticks%20===0){if(room.clients.size&&!room.unsaved)jot(room);else if(save(room)&&!room.clients.size)rooms.delete(room.code)}
 }
 if(ticks%150===0)for(const c of ws.clients){
  if(quiet(c))cut(c,'no answer')
  else c.ping()
 }
},100)
// Everything is written down first, and again at the very end. Whoever is out
// there is told, and has a moment to stop what they are doing.
let mending=false
for(const sig of ['SIGINT','SIGTERM'])process.on(sig,()=>{
 const put=()=>{let ok=true;for(const room of rooms.values())if(!save(room))ok=false;return ok}
 const end=()=>process.exit(put()?0:1)
 if(mending||!open||!playing())return end()
 mending=true;put()
 for(const room of rooms.values())room.broadcast({type:'mending',in:10})
 setTimeout(end,1e4)
})
if(!dev&&existsSync(root))await label()
// It is out there before anybody asks for it. If it cannot be read it is left
// alone, and whoever wants to join is told so.
if(common)try{load(common)}catch(err){console.error('The shared lake did not open',err.message)}
httpServer.listen(port,host,()=>console.log('Kingswake listening on '+httpServer.address().port+(gate?', behind a password':open?', open to anybody with the address':'')))
