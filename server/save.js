import {writeFile,rename} from 'node:fs/promises'

// Coalesce simultaneous arrivals. Requests made after a snapshot belong
// to the next write. Only one writer can ever rename a file.
export function writer(room,remaining){
 let running=false,waiting=[]
 async function write(){
  // Take one consistent snapshot, never half of two different turns.
  // Leave room for a large lake on a slow core. Disk I/O can cross turns.
  const left=remaining()
  if(left<60)return setTimeout(write,Math.max(1,Math.ceil(left)+1))
  const batch=waiting
  waiting=[]
  const {world,file}=room
  let ok=false
  try{
   const text=JSON.stringify(world.save());room.size=text.length
   await writeFile(file+'.new',text,{mode:0o600,flush:true})
   await rename(file+'.new',file)
   ok=true
   if(room.unsaved)world.msg('Game saved')
  }catch(err){
   if(!room.unsaved){
    console.error('Lake save failed',room.game?.id,err.code)
    world.msg('Unable to save the game. Trying again shortly.')
   }
  }
  room.unsaved=!ok
  for(const done of batch)done(ok)
  running=waiting.length>0
  if(running)setImmediate(write)
 }
 return ()=>new Promise(done=>{
  waiting.push(done)
  if(!running){running=true;setImmediate(write)}
 })
}
