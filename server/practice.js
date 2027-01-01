// Only imported by the second server. The page gets descriptions, never
// a world to edit or a file name to send back.
import {randomUUID} from 'node:crypto'
import {renameSync,writeFileSync} from 'node:fs'
import {starts,buildStart,placePlayer} from './practiceStarts.js'

const cards=Array.from(starts.values(),({id,title,line,group,minutes,picture})=>({id,title,line,group,minutes,picture}))
export function practiceLake({send,prepare,install,ending}){
 let switching
 function arrive(world,p,fresh){
  const point=starts.get(world.w.practice)
  if(fresh&&point)placePlayer(world,p,(Object.keys(world.people).length-1)%6,point)
  const opening=!!p.practiceOpening||!point&&!p.look
  delete p.practiceOpening
  return {cards,current:point?.id,visit:fresh||!point,opening,turn:world.w.practiceTurn}
 }
 async function action(c,a){
  const old=c.room,point=starts.get(a.id)
  const fail=text=>send(c,{type:'practice',text})
  if(switching||old.joining.size)return fail('Someone is joining or changing the lake. Try again in a moment.')
  if(a.op!=='start'||!point)return fail('Choose a starting point from the list.')
  // Drain the one writer before replacing its file. A timer or a departure
  // during this write must never queue a second write of the old lake.
  const save=old.save
  switching=save()
  old.save=()=>switching
  try{
   if(!await switching||ending())return fail('The lake could not be saved.')
   const people=Array.from(old.clients,x=>({...x.who,look:x.p.look}))
   if(!people.length)return
   const saved=buildStart(point,people).save()
   saved.w.practiceTurn=randomUUID()
   const text=JSON.stringify(saved),next=prepare(old.file,JSON.parse(text))
   writeFileSync(old.file+'.next',text,{mode:0o600,flush:true})
   renameSync(old.file+'.next',old.file)
   install(next)
   for(const x of old.clients){
    x.room=null
    send(x,{type:'practice',reload:true})
    x.close(1000)
   }
  }catch(e){
   console.error('Practice lake failed',e)
   fail('Could not change the lake. Your game is still here.')
  }finally{
   old.save=save;switching=null
  }
 }
 return {arrive,action,get switching(){return switching}}
}
