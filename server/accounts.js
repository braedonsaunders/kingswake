import {createHmac,randomBytes,scrypt,timingSafeEqual} from 'node:crypto'
import {existsSync,readFileSync,renameSync,statSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {promisify} from 'node:util'
import {cleanName,keyOf} from './crew.js'
// Who somebody is. A name and a password make a person on this lake, and the
// browser they did it in knows them for a year. What is written down is no use
// to whoever finds it, and none of it is ever in the lake itself.
const days=365,cookie='kw_me',tries=10,rest=6e5,most=200,hash=promisify(scrypt)
// A word that whoever runs the lake may ask of somebody new, once. However it
// was written down: Red Canoe, red canoe and red-canoe are one.
const plain=s=>String(s??'').normalize('NFC').trim().toLowerCase().replace(/[\s-]+/g,'-')
const secret=s=>typeof s==='string'?s.normalize('NFKC'):''
export function makeAccounts({file,word='',caller=()=>'',open=false,game,here=()=>[],position=()=>null,now=Date.now}){
 word=plain(word)
 let book={secret:randomBytes(32).toString('base64url'),people:{}},read=0,busy=0
 const salt=randomBytes(32),wrong=new Map()
 const same=(a,b)=>timingSafeEqual(createHmac('sha256',salt).update(a).digest(),createHmac('sha256',salt).update(b).digest())
 // Somebody may have let a person back in from outside while this was running.
 function look(){
  const at=statSync(file,{throwIfNoEntry:false})?.mtimeMs||0
  if(at===read)return
  if(!at){book.people={};read=0;return}
  const b=JSON.parse(readFileSync(file,'utf8'));if(typeof b?.secret!=='string'||typeof b.people!=='object'||!b.people)throw Error('The list of people cannot be read. It has been left alone.')
  book=b;read=at
 }
 function write(){
  writeFileSync(file+'.tmp',JSON.stringify(book),{mode:0o600,flush:true});renameSync(file+'.tmp',file);read=statSync(file).mtimeMs
 }
 try{look()}catch(e){console.error('People not read',e.message)}
 const person=key=>Object.hasOwn(book.people,key)?book.people[key]:null
 const seal=(key,until,turn)=>createHmac('sha256',book.secret).update(key+'\n'+until+'\n'+turn).digest('base64url')
 const pass=key=>{const until=(now()+days*864e5).toString(36);return Buffer.from(key).toString('base64url')+'.'+until+'.'+seal(key,until,person(key).turn)}
 const secure=req=>/^https\b/.test(req.headers['x-forwarded-proto']||'')?'; Secure':''
 const give=(req,res,key)=>res.setHeader('Set-Cookie',cookie+'='+(key?pass(key):'')+'; Path=/; Max-Age='+(key?days*86400:0)+'; HttpOnly; SameSite=Strict'+secure(req))
 // The person whose browser this is, or nobody.
 function knows(req){
  const given=String(req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith(cookie+'='))?.slice(cookie.length+1)
  const [who,until,mark]=String(given||'').split('.');if(!who||!mark||!/^[\da-z]{6,12}$/.test(until))return null
  look();const key=Buffer.from(who,'base64url').toString(),p=person(key)
  return p&&same(mark,seal(key,until,p.turn))&&parseInt(until,36)>now()?{key,name:p.name}:null
 }
 const failed=k=>{const l=(wrong.get(k)||[]).filter(t=>now()-t<rest);l.length?wrong.set(k,l):wrong.delete(k);return l}
 const miss=k=>{if(wrong.size>5000)for(const o of [...wrong.keys()])failed(o);wrong.set(k,[...failed(k),now()])}
 const no=(code,say,field)=>({code,say,field})
 // Whoever says this, one way or the other. A key, or what is the matter.
 async function enter(req,a,fresh){
  const ip='ip '+caller(req),name=cleanName(a.name),key=keyOf(name),given=secret(a.password)
  if(name.length<2)return no(400,'Enter a name, at least two letters.','name')
  if(given.length>200)return no(400,'That password is too long.','pass')
  if(failed(ip).length>=tries||failed('to '+key).length>=tries*4)return no(429,'Too many tries. Wait ten minutes.')
  look();let p=person(key)
  if(!p&&!fresh)return no(404,'There is no account called '+name+'.','name')
  if(!p||p.hash===null){
   if(given.length<6)return no(400,'Choose a password of at least six characters.','pass')
   if(!p){
    if(word&&!same(plain(a.word),word)){miss(ip);return no(403,a.word?'That invite code is not right.':'You need an invite code to create an account. Ask whoever sent you here.','word')}
    if(Object.keys(book.people).length>=most)return no(403,'This server is full. No more accounts can be made.')
    // One house may hold a family. It does not hold a hundred.
    if(open&&failed('new '+ip).length>=tries)return no(429,'Too many new accounts from here. Wait ten minutes.')
   }
   const s=randomBytes(16).toString('base64url'),h=(await hash(given,s,32)).toString('base64url')
   look();if(!p&&person(key))return no(409,'That name was just taken.','name')
   const was=person(key);book.people[key]={name:was?.name||name,salt:s,hash:h,turn:(was?.turn||0)+1,made:was?.made||now()}
   try{write()}catch(e){if(was)book.people[key]=was;else delete book.people[key];console.error('People not saved',e.code);return no(500,'Your account could not be saved. Try again in a moment.')}
   if(!was)miss('new '+ip);return {key,made:!was}
  }
  const right=same((await hash(given,p.salt,32)).toString('base64url'),p.hash)
  if(right){wrong.delete(ip);return {key,made:false}}
  miss(ip);miss('to '+key);await new Promise(r=>setTimeout(r,300))
  return fresh?no(409,'The name '+p.name+' is taken. If it is yours, that is the wrong password.','name'):no(401,'Wrong password.','pass')
 }
 const answer=(res,code,o)=>{res.writeHead(code,{'Content-Type':'application/json'});res.end(JSON.stringify(o))}
 function about(who,locate=false){
  if(!who)return {name:'',word:!!word}
  const info={name:who.name,here:here(who.key)}
  if(game)info.game=game(who.key)
  // Only the verified cookie selects the map square. Never send the
  // saved travel object, which also describes companions and equipment.
  const point=locate&&position(who.key)
  if(Number.isFinite(point?.x)&&Number.isFinite(point.z))info.position={x:point.x,z:point.z}
  return info
 }
 return {
  knows,
  // True when it has been dealt with here.
  stops(req,res){
   const at=String(req.url||'').split('?')[0]
   if(!/^\/me(\/(new|in|out))?$/.test(at))return false
   res.setHeader('Cache-Control','no-store')
   if(at==='/me'){
    if(req.method!=='GET')answer(res,405,{});else try{const who=knows(req);if(who)give(req,res,who.key);answer(res,200,about(who,true))}catch(e){console.error('People not read',e.message);answer(res,500,{})}
    return true
   }
   // Only a page of ours can say this: nobody else's may send it unasked.
   if(req.method!=='POST'||!/^application\/json\b/.test(req.headers['content-type']||'')){answer(res,405,{});return true}
   if(at==='/me/out'){give(req,res,'');answer(res,200,about(null));return true}
   let body='';req.setEncoding('utf8')
   req.on('data',d=>{body+=d;if(body.length>2048)req.destroy()}).on('error',()=>{}).on('end',async()=>{
    let a=null;try{a=JSON.parse(body)}catch{}
    if(!a||typeof a!=='object')return answer(res,400,{})
    if(busy>=8)return answer(res,429,{say:'The server is busy. Try again in a moment.'})
    busy++
    try{
     const r=await enter(req,a,at==='/me/new')
     if(!r.key)return answer(res,r.code,{say:r.say,field:r.field})
     give(req,res,r.key);answer(res,200,{...about({key:r.key,name:person(r.key).name}),made:r.made})
    }catch(e){console.error('Nobody could be let in',e.message);if(!res.headersSent)answer(res,500,{say:'Something went wrong on the server. Try again in a moment.'})}
    finally{busy--}
   })
   return true
  }
 }
}
// Somebody has forgotten their password. The next one they give is theirs, and
// any browser that knew them does not:  node server/accounts.js forget Rowan
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const [,,op,...name]=process.argv,file=(process.env.KINGSWAKE_DATA||'data')+'/accounts.json',book=existsSync(file)?JSON.parse(readFileSync(file,'utf8')):{people:{}},key=keyOf(cleanName(name.join(' '))),p=Object.hasOwn(book.people,key)?book.people[key]:null
 if(op==='forget'&&p){p.hash=null;p.turn++;writeFileSync(file+'.tmp',JSON.stringify(book),{mode:0o600,flush:true});renameSync(file+'.tmp',file);console.log(p.name+' can sign in with a new password now. The first one given is kept.')}
 else{console.log(op==='forget'?'There is nobody of that name.':'node server/accounts.js forget <name>');for(const q of Object.values(book.people))console.log('  '+q.name);process.exitCode=op==='forget'?1:0}
}
