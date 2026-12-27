// One thing going wrong is no reason for everything to stop. Each part of a
// frame, or of a tick, is run on its own: what fails is written down the first
// few times and skipped, and the rest of the world carries on.
export function guard(log=(name,e)=>console.error('['+name+']',e)){
 const seen=new Map()
 const run=(name,fn,otherwise)=>{
  try{return fn()}catch(e){
   const n=(seen.get(name)||0)+1;seen.set(name,n)
   if(n<4||n%3000===0)log(name,e,n)
   return otherwise
  }
 }
 run.seen=seen
 return run
}
