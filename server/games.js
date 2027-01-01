import {randomUUID} from 'node:crypto'
import {existsSync,readFileSync,renameSync,writeFileSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {calendar,yearStartFor} from '../shared/season.js'
import {starts,placePlayer} from './starts.js'

const cards=Array.from(starts.values(),({id,title,line,group,minutes,picture})=>({id,title,line,group,minutes,picture}))
const main={id:'main',name:'Lake Nipissing',public:true,testing:true,point:'july'}
const allowed=(game,key)=>game&&(game.public||game.owner===key||game.members.includes(key))
function title(s){
 const name=typeof s==='string'&&s.trim().replace(/\s+/g,' ')
 if(!name||name.length>36||/\p{C}/u.test(name))throw Error('Give the game a name of up to 36 letters.')
 return name
}

// Admission and the list live outside the saves. The id in a private
// invitation is a bearer token, distinct from the id in logs and cards.
export function gameBook(dir,rooms){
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
 function last(key){
  const game=Object.hasOwn(book.last,key)&&find(book.last[key].id)
  return allowed(game,key)?game:main
 }
 function view(game,key){
  const {id,name,point,testing,played}=game,room=rooms.get(id)
  const people=room?[...room.clients].map(c=>c.p.name):[]
  return {id,name,testing,played,people,owner:game.owner===key,public:game.public,
   picture:starts.get(point)?.picture||'july',date:room?calendar(room.world.w):game.date}
 }
 function resolve(id,key){
  const game=find(id??'main')
  if(allowed(game,key))return game
  const invitation=typeof id==='string'&&book.games.find(g=>g.invite===id)
  if(!invitation)throw Error('This game is private.')
  return invitation
 }
 function create(a,key){
  if(unreadable)throw Error('Could not read the games list.')
  if(book.games.length>=20)throw Error('There are already 20 games. Delete one to make room.')
  const point=starts.get(a.point)
  if(!point)throw Error('Choose a starting point.')
  const name=title(a.name),id=randomUUID()
  const source=rooms.get(last(key).id)?.world.people[key]
  const look=a.keep?(source?.look||book.last[key]?.look):undefined
  const game={id,name,owner:key,members:[],invite:randomUUID(),point:point.id,public:a.public===true,testing:a.testing===true,look,
   date:calendarFor(point)}
  mkdirSync(join(root,id),{recursive:true,mode:0o700})
  book.games.push(game)
  try{write()}catch(e){book.games.pop();throw e}
  return {id}
 }
 function arrive(room,p,key,fresh){
  const game=room.game
  if(!fresh||game===main)return fresh
  const point=starts.get(game.point)
  if(game.owner===key&&game.look)p.look=game.look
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
  return {...view(g,key),invite:g===main?'main':g.invite}
 }
 async function request(req,res,who){
  const answer=(code,o)=>{res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'no-store'});res.end(JSON.stringify(o))}
  if(!who)return answer(401,{error:'Sign in first.'})
  const {key}=who
  if(req.method==='GET')return answer(200,{cards,games:[main,...book.games].filter(g=>allowed(g,key)).map(g=>view(g,key))})
  if(req.method!=='POST'||!/^application\/json\b/.test(req.headers['content-type']||''))return answer(405,{})
  try{
   let body=''
   for await(const chunk of req.setEncoding('utf8')){
    body+=chunk
    if(body.length>2048)return answer(413,{})
   }
   const a=JSON.parse(body)
   if(a?.op==='create')return answer(200,create(a,key))
   answer(400,{error:'Choose a game.'})
  }catch(e){answer(400,{error:e.code||e instanceof SyntaxError?'Could not save the game.':e.message})}
 }
 return {resolve,request,arrive,visited,welcome,last,view,file:g=>g===main?join(dir,'lake.json'):join(root,g.id,'lake.json')}
}
function calendarFor(point){
 const month=point.month||7,day=point.day||9
 return calendar({time:0,yearStart:yearStartFor(0,month,day)})
}
