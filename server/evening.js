import {readFileSync,statSync} from 'node:fs'
import {rename,writeFile} from 'node:fs/promises'
import {dirname,join} from 'node:path'
import {readJob,stepTask} from '../shared/jobs.js'
import {calendar,dateLine} from '../shared/season.js'
import {placeAt} from '../shared/gazetteer.js'
import {holdAt} from '../shared/holds.js'

const limit=200000
const clean=(s,n=120)=>typeof s==='string'?s.replace(/[\p{Cc}\p{Cf}\s]+/gu,' ').trim().slice(0,n):''
const tag=s=>typeof s==='string'&&/^[\w.-]{1,40}$/.test(s)?s:''
const line=row=>JSON.stringify(row)+'\n'

// Keep a little history beside each lake, independent of its generations.
// Reserve space for notes even on an evening with many repeated commands.
function book(file){
 const rows=[],notes=[]
 let bytes=0,letters=0
 function add(row){
  const text=line(row),size=Buffer.byteLength(text)
  if(row.kind==='note'){notes.push(text);letters+=size}
  else rows.push(text)
  bytes+=size
  fit(limit)
 }
 function fit(max){
  while(bytes>max){
   const note=!rows.length||letters>60000
   const size=Buffer.byteLength((note?notes:rows).shift())
   if(note)letters-=size
   bytes-=size
  }
 }
 try{
  if(statSync(file).size>limit)throw Error()
  for(const text of readFileSync(file,'utf8').split('\n'))if(text){
   const row=JSON.parse(text)
   if(row.kind==='visit'&&row.open){row.open=false;row.interrupted=true}
   add(row)
  }
 }catch(e){
  if(e.code!=='ENOENT')console.error('Could not read evening report',e.code||'invalid report')
 }
 let writing,again=false
 async function write(visits){
  do{
   again=false
   const current=visits().map(line).join('')
   fit(limit-Buffer.byteLength(current))
   try{
    await writeFile(file+'.new',notes.join('')+rows.join('')+current,{mode:0o600,flush:true})
    await rename(file+'.new',file)
   }catch(e){
    console.error('Could not write evening report',e.code)
    if(!again)return false
   }
  }while(again)
  return true
 }
 return {add,flush(visits){
  if(writing)again=true
  else writing=write(visits).finally(()=>{writing=null})
  return writing
 }}
}

function step(world,p){
 const entry=readJob(p.jobs?.track,p.jobs)
 if(!entry||entry.done)return ''
 const title=entry.job.title+' · '+(entry.index+1)
 return clean(title+' · '+stepTask(entry,p,world.w),180)
}
function place(world,p){
 const q=p.soar?.air||p.soar?.eye||p.travel||p.ship,{x,y,z}=q||{}
 if(!Number.isFinite(x)||!Number.isFinite(z))return {place:'Lake Nipissing'}
 const port=world.atlas.nearest(x,z)
 const where=holdAt(world.w.province,x,z)?.name||
  (port&&Math.hypot(x-port.x,z-port.z)<600?port.name:placeAt(x,z)?.name)||'Lake Nipissing'
 return {place:clean(where,60),x:Math.round(x),y:Math.round(y||0),z:Math.round(z)}
}

// Read just the timings from pictureWatch. In particular never save the
// graphics log, script URLs, packets, conversations or invitation links.
function frames(a){
 if(typeof a.why!=='string')return
 const gap=/^(\d{1,8}) ms\b/.exec(a.why)
 if(!gap)return
 if(a.event==='still')return {stall:+gap[1]}
 if(a.event!=='slow')return
 const slow=/^(\d+) ms a picture, (\d{1,5}) at worst 5%, (\d{1,5}) at worst 1%/.exec(a.why)
 if(!slow)return
 const tail=/(\d{1,6}) over 120 ms, longest (\d{1,5})/.exec(a.why)
 return {median:+slow[1],p95:+slow[2],p99:+slow[3],over:tail&&+tail[1],longest:tail&&+tail[2]}
}

export function evening(room,now=Date.now){
 const {world,game}=room,visits=new Map()
 const history=book(join(dirname(room.file),'evening.jsonl'))
 let next=0,attempt
 function update(v,at){
  const {p}=v.c,j=p.jobs,id=j?.track,record=j?.open?.[id]
  if(v.step&&v.playing){
   const ms=(v.spent.get(v.key)||0)+Math.max(0,at-v.last)
   v.spent.set(v.key,ms)
   if(ms>v.ms){v.ms=ms;v.longest=v.step}
  }
  v.last=at
  v.playing=!v.c.loading&&!world.still.has(p.id)
  if(v.id!==id||v.rev!==j?.rev||v.index!==record?.s){
   v.id=id;v.rev=j?.rev;v.index=record?.s
   v.key=id+'/'+record?.s
   v.step=world.safe('journal report',()=>step(world,p),'')
  }
 }
 function visit(v,open){
  update(v,now())
  return {kind:'visit',who:v.c.p.name,at:v.at,end:v.last,open,longest:v.longest,ms:v.ms}
 }
 function flush(){return history.flush(()=>Array.from(visits.values(),v=>visit(v,true)))}
 function event(p,kind,details){
  const v=visits.get(p)
  if(!v)return
  update(v,now())
  const {w}=world
  const here=world.safe('report place',()=>place(world,p))
  history.add({kind,who:p.name,at:v.last,time:w.time,when:calendar(w).day+' '+dateLine(w),...here,step:v.step,...details})
 }
 function leave(c){
  const v=visits.get(c.p)
  if(!v)return
  history.add(visit(v,false));visits.delete(c.p)
 }
 return {
  join(c){
   const at=now(),v={c,at,last:at,ms:0,spent:new Map()}
   visits.set(c.p,v);update(v,at)
  },
  leave(c){leave(c);return flush()},
  close(){for(const {c} of visits.values())leave(c);return flush()},
  tick(){
   const at=now()
   for(const v of visits.values())update(v,at)
   if(at>=next){next=at+30000;flush()}
  },
  death(p){event(p,'death',{cause:clean(p.fellBy,32)||'fight'})},
  graphics(c,a){
   const stats=frames(a)
   if(!stats)return
   const after=c.frameAfter??={}
   if(now()>=(after[a.event]||0)){
    after[a.event]=now()+1000
    event(c.p,'frame',{...stats,quality:tag(clean(a.quality).split(' ')[0]),view:tag(a.settled)})
   }
  },
  prompt(c,a){
   const text=clean(a.prompt)
   if(!text||now()<(c.promptAfter||0))return
   c.promptAfter=now()+2000
   event(c.p,'repeat',{text})
  },
  async note(c,a){
   const text=clean(a.text,240)
   if(!game.testing||!text||!visits.has(c.p))return 'Cannot save that note.'
   if(now()<(c.noteAfter||0))return 'Wait a moment before sending another note.'
   c.noteAfter=now()+5000
   const eye=Array.isArray(a.eye)?a.eye.slice(0,5).map(n=>Number.isFinite(n)?Math.round(n*100)/100:null):undefined
   event(c.p,'note',{text,view:clean(a.view,32),eye})
   return await flush()?true:'Could not save the note. Try again.'
  },
  // Only a private, unvoiced reply made while handling this very action.
  // A silent return is normal for movement, poses and most successful actions.
  action(c,a){
   const watch=!['say','sign','still','look','prefs','point'].includes(a.type)&&a.op!=='move'
   if(watch)attempt={c,a}
   try{
    const result=world.action(c.p,a)
    if(result===false&&attempt)this.reply({type:'notice',only:c.p.id,text:'Refused'})
   }finally{attempt=null}
  },
  reply(m){
   if(!attempt||m.type!=='notice'||m.sound||m.only!==attempt.c.p.id)return
   const {c,a}=attempt
   attempt=null
   const action=[tag(a.type),tag(a.op),tag(a.kind)].filter(Boolean).join(' ')
   if(!action||c.reply===action&&now()<c.replyAfter)return
   c.reply=action;c.replyAfter=now()+1000
   event(c.p,'reply',{action,text:clean(m.text,150)})
  }
 }
}
