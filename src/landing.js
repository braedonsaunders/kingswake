let title
export const atTitle=()=>!!title

// Only one turn is outstanding, even when a sheet and the survey both
// become ready. A hidden page waits for visibility without polling.
export function beginTitle(low){
 if(title)return
 const events=['keydown','input','pointerdown','pointermove','wheel','touchstart']
 const pending=[],limit=low||navigator.hardwareConcurrency<=4?4:8
 let scheduled=false,quiet=0,spent=0,timer,frame
 function resume(){
  clearTimeout(timer)
  globalThis.cancelAnimationFrame?.(frame)
  spent=0;scheduled=false;schedule()
 }
 function pause(){quiet=performance.now()+180}
 function schedule(){
  if(!title||scheduled||!pending.length||document.hidden)return
  scheduled=true
  const wait=quiet-performance.now()
  if(wait>0)timer=setTimeout(run,wait)
  else if(spent>=limit){
   // A slow compositor can leave the CPU idle for several film frames.
   // Offer one more background slice after two missed refreshes.
   frame=requestAnimationFrame(resume)
   timer=setTimeout(resume,34)
  }
  else if(globalThis.scheduler?.postTask)scheduler.postTask(run,{priority:'background'})
  else setTimeout(run,0)
 }
 function run(){
  if(!title||document.hidden){scheduled=false;return}
  if(performance.now()<quiet){scheduled=false;schedule();return}
  const start=performance.now()
  pending.shift()?.()
  queueMicrotask(()=>{scheduled=false;spent+=performance.now()-start;schedule()})
 }
 function visibility(){
  if(!document.hidden)schedule()
 }
 document.addEventListener('visibilitychange',visibility)
 for(const e of events)window.addEventListener(e,pause,{capture:true,passive:true})
 title={
  wait:()=>new Promise(done=>{pending.push(done);schedule()}),
  end(){
   clearTimeout(timer)
   globalThis.cancelAnimationFrame?.(frame)
   document.removeEventListener('visibilitychange',visibility)
   for(const e of events)window.removeEventListener(e,pause,true)
   for(const done of pending.splice(0))done()
  }
 }
}
export function endTitle(){
 title?.end()
 title=null
}

// Give input, loading art and sound a turn before starting more work.
// Yield a browser task, since a resolved promise alone does not paint.
export function nextTask(){
 if(title)return title.wait()
 return globalThis.scheduler?.yield?.()??new Promise(done=>setTimeout(done,0))
}

// A fresh node graph needs its own turn even if the last one was small.
export const separate=Symbol()

export async function assemble(parts){
 let until=performance.now()+12
 for(;;){
  const step=parts.next()
  if(step.done)return step.value
  if(title||step.value===separate||performance.now()>=until){
   await nextTask()
   until=performance.now()+12
  }
 }
}
