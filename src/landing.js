// Give input, loading art and sound a turn before starting more work.
// Yield a browser task, since a resolved promise alone does not paint.
export function nextTask(){
 return globalThis.scheduler?.yield?.()??new Promise(done=>setTimeout(done,0))
}

// A fresh node graph needs its own turn even if the last one was small.
export const separate=Symbol()

export async function assemble(parts){
 let until=performance.now()+12
 for(;;){
  const step=parts.next()
  if(step.done)return step.value
  if(step.value===separate||performance.now()>=until){
   await nextTask()
   until=performance.now()+12
  }
 }
}
