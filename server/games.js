import {openSave} from './readSave.js'
import {randomUUID} from 'node:crypto'
import {existsSync,readFileSync,renameSync,writeFileSync,mkdirSync} from 'node:fs'
import {unlink,writeFile} from 'node:fs/promises'
import {join} from 'node:path'
import {calendar,yearStartFor} from '../shared/season.js'
import {starts,placePlayer} from './starts.js'

const cards=Array.from(starts.values(),({id,title,line,group,minutes,picture,gold})=>({id,title,line,group,minutes,picture,gold}))
const main={id:'main',name:'Lake Nipissing',public:true,testing:true,point:'july'}
const allowed=(game,key)=>game&&!game.deleted&&(game.public||game.owner===key||game.members.includes(key))
function title(s){
 const name=typeof s==='string'&&s.trim().replace(/\s+/g,' ')
 if(!name||name.length>36||/\p{C}/u.test(name))throw Error('Give the game a name of up to 36 letters.')
 return name
}

// Admission and the list live outside the saves. The id in a private
// invitation is a bearer token, distinct from the id in logs and cards.
export function gameBook(dir,rooms,stopping=()=>false){
 const changing=new Set()
 let copying=0
 const root=join(dir,'games'),index=join(root,'index.json')
 let book={games:[],last:{}},unreadable=false
 if(existsSync(index))try{
  const data=JSON.parse(readFileSync(index,'utf8'))
  if(!Array.isArray(data.games)||!data.last)throw Error()
  book=data
 }catch{unreadable=true;console.error('Could not read games list. Left unchanged.')}
 const find=id=>id==='main'?main:book.games.find(g=>g.id===id)
 function write(){
  mkdirSync(root,{recursive:true,mode:0o700})
  writeFileSync(index+'.new',JSON.stringify(book),{mode:0o600,flush:true})
  renameSync(index+'.new',index)
 }
 const file=g=>g===main?join(dir,'lake.json'):join(root,g.id,g.turn?g.turn+'.json':'lake.json')
 // The index commits a restart in one rename. The new generation never
 // shares a filename with an older writer, even across a sudden stop.
 function update(g,fields){
  const before={...g}
  Object.assign(g,fields)
  try{write()}catch(e){
   for(const k of Object.keys(fields))delete g[k]
   Object.assign(g,before)
   throw e
  }
 }
 function forget(path){
  unlink(path).catch(e=>{if(e.code!=='ENOENT')console.error('Could not remove old save',e.code)})
 }
 function expired(g){return g.deleted&&g.deleted+7*864e5<=Date.now()}
 function sweep(){
  const old=book.games.filter(expired)
  if(!old.length)return
  const before=book.games
  book.games=before.filter(g=>!old.includes(g))
  try{write()}catch{book.games=before;return}
  for(const g of old){
   try{
    const {file:active,saved}=openSave(file(g))
    if(saved)forget(active)
   }catch{console.error('Keeping an unreadable lake file.')}
   forget(join(root,g.id,'evening.jsonl'))
  }
 }
 sweep()
 setInterval(sweep,3600000).unref()
 function last(key){
  const game=Object.hasOwn(book.last,key)&&find(book.last[key].id)
  return allowed(game,key)?game:main
 }
 function canCopyMain(room,key){
  return !!room&&Object.hasOwn(room.world.people,key)&&!room.joining.has(key)
 }
 function view(game,key){
  const {id,name,point,testing,played}=game,room=rooms.get(id)
  const people=room?[...room.clients].map(c=>c.p.name):[]
  return {id,name,testing,played,people,owner:game.owner===key,public:game.public,copyMain:game===main&&canCopyMain(room,key),
   picture:starts.get(point)?.picture||'july',date:room?calendar(room.world.w):game.date}
 }
 function resolve(id,key){
  const game=find(id??'main')
  if(allowed(game,key)){
   if(changing.has(game))throw Error('This game is changing. Try again in a moment.')
   return game
  }
  const invitation=typeof id==='string'&&book.games.find(g=>!g.deleted&&g.invite===id)
  if(!invitation)throw Error('This game is private.')
  if(changing.has(invitation))throw Error('This game is changing. Try again in a moment.')
  return invitation
 }
 function space(){
  if(unreadable)throw Error('Could not read the games list.')
  if(book.games.filter(g=>!g.deleted).length+copying>=20)throw Error('There are already 20 games. Delete one to make room.')
 }
 async function create(a,key,room){
  space()
  const point=starts.get(room?.game.point||a.point)
  if(!point)throw Error('Choose a starting point.')
  const name=title(a.name),id=randomUUID()
  const source=rooms.get(last(key).id)?.world.people[key]
  const look=a.keep?(source?.look||book.last[key]?.look):undefined
  const game={id,name,owner:key,members:[],invite:randomUUID(),point:point.id,public:a.public===true,testing:a.testing===true,look,
   date:calendarFor(point)}
  mkdirSync(join(root,id),{recursive:true,mode:0o700})
  if(room){
   game.testing=room.game.testing;game.public=false
   game.date=calendar(room.world.w);game.played=Date.now()
   // No reader can see the copy until its complete file is durable.
   copying++
   try{
    const text=room.run(()=>JSON.stringify(room.world.save()))
    await writeFile(file(game),text,{mode:0o600,flush:true,flag:'wx'})
   }finally{copying--}
  }
  book.games.push(game)
  try{write()}catch(e){book.games.pop();if(room)forget(file(game));throw e}
  return {id}
 }
 async function manage(a,key){
  const g=find(a.id)
  if(g===main&&a.op==='copy'){
   const room=rooms.get(main.id)
   if(!canCopyMain(room,key))throw Error('Play on the main lake before saving a copy.')
   if(room.joining.size)throw Error('Someone is joining. Try again in a moment.')
   return create(a,key,room)
  }
  if(!g||g===main||g.owner!==key||expired(g))throw Error('This game is private.')
  if(changing.has(g))throw Error('This game is changing. Try again in a moment.')
  if(a.op==='restore'&&g.deleted){
   space()
   update(g,{deleted:undefined})
   return {}
  }
  if(g.deleted)throw Error('This game is private.')
  const room=rooms.get(g.id)
  if(a.op==='rename'){
   update(g,{name:title(a.name)})
   room?.broadcast({type:'renamed',name:g.name})
   return {}
  }
  const here=room&&[...room.clients].some(c=>c.key===key)
  if(a.op==='copy'&&here)return create(a,key,room)
  const restart=a.op==='restart'
  if(!restart&&a.op!=='delete'||restart&&!here)throw Error('Choose a game.')
  if(room?.joining.size)throw Error('Someone is joining. Try again in a moment.')
  changing.add(g)
  try{
   if(room){
    room.busy=true
    if(!await room.run(room.save)||stopping())throw Error('Could not save this game. Try again.')
   }
   if(restart){
    const before=room.file,looks=Object.fromEntries(Object.entries(room.world.people).map(([k,p])=>[k,p.look]))
    update(g,{turn:randomUUID(),looks,date:calendarFor(starts.get(g.point)),played:Date.now()})
    forget(before)
   }else update(g,{deleted:Date.now()})
   if(room){
    await room.run(room.report.close)
    rooms.delete(g.id)
    room.meter.stop()
    room.broadcast({type:restart?'restart':'deleted'})
    for(const c of room.clients){c.room=null;c.close(1000)}
    room.clients.clear()
   }
   return {}
  }finally{
   if(room)room.busy=false
   changing.delete(g)
  }
 }
 function arrive(room,p,key,fresh){
  const game=room.game
  if(!fresh||game===main)return fresh
  const point=starts.get(game.point)
  const look=game.looks?.[key]||(game.owner===key&&game.look)
  if(look&&typeof look==='object')p.look=look
  placePlayer(room.world,p,(Object.keys(room.world.people).length-1)%6,point)
  return !!point.opening
 }
 function visited(room,c){
  const {key,p}=c,g=room.game
  if(g===main&&!Object.hasOwn(book.last,key))return
  if(g!==main){
   if(!allowed(g,key))g.members.push(key)
   g.date=calendar(room.world.w);g.played=Date.now()
  }
  if(c.room||book.last[key]?.id===g.id)book.last[key]={id:g.id,look:p.look}
  try{write()}catch(e){console.error('Could not save game list',g.id,e.code)}
 }
 function welcome(room,key){
  const g=room.game
  return {...view(g,key),turn:g.turn,invite:g===main?'main':g.invite}
 }
 async function request(req,res,who){
  const answer=(code,o)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(o))}
  if(!who)return answer(401,{error:'Sign in first.'})
  const {key}=who
  if(req.method==='GET')return answer(200,{cards,deleted:book.games.filter(g=>g.deleted&&!expired(g)&&g.owner===key).map(({id,name,deleted})=>({id,name,until:deleted+7*864e5})),games:[main,...book.games].filter(g=>allowed(g,key)).map(g=>view(g,key))})
  if(req.method!=='POST'||!/^application\/json\b/.test(req.headers['content-type']||''))return answer(405,{})
  try{
   let body=''
   for await(const chunk of req.setEncoding('utf8')){
    body+=chunk
    if(body.length>2048)return answer(413,{})
   }
   const a=JSON.parse(body)
   if(stopping())throw Error('The server is stopping.')
   if(a?.op==='create')return answer(200,await create(a,key))
   if(typeof a?.id==='string')return answer(200,await manage(a,key))
   answer(400,{error:'Choose a game.'})
  }catch(e){answer(400,{error:e.code||e instanceof SyntaxError?'Could not save the game.':e.message})}
 }
 return {resolve,request,arrive,visited,welcome,last,view,file}
}
function calendarFor(point){
 const month=point.month||7,day=point.day||9
 return calendar({time:0,yearStart:yearStartFor(0,month,day)})
}
