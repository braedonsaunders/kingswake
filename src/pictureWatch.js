// Keeps an eye on the picture itself. When it goes dark all at once, stands still
// or the graphics card complains, one line with what came before it goes to the
// server's log. Nobody else can see what happens on somebody else's screen.
import {graphics} from './gpu.js'
// Two numbers: how far the eye is open, and how light the picture is.
const broken=(gain,light,usual)=>!Number.isFinite(gain)||!Number.isFinite(light)||gain<=0||usual>.02&&light<usual*.08
export function pictureWatch(g,renderer,tell){
 const {device,faults}=renderer.gpu,story=[],canvas=renderer.domElement
 let gaps=[],from=0,slow=0,held=[],previous='loading',cpu=0,stalls=new Map()
 // Which piece of the page held a picture up, by the browser's own account.
 try{new PerformanceObserver(list=>{for(const e of list.getEntries())if(e.duration>120&&g.settled&&held.length<200){const s=e.scripts?.reduce((a,b)=>b.duration>(a?.duration||0)?b:a,null);held.push([e.duration,s?`${Math.round(s.duration)} in ${s.invoker?.slice(0,40)} ${s.sourceURL?.split('/').pop().slice(0,24)}:${s.sourceCharPosition}`:'no script'])}}).observe({type:'long-animation-frame'})}catch{/* An older browser keeps no such account. */}
 let buffer,busy=false,next=0,usual=0,last=0,size='',dark=0,told=0,heard=0,ready=false,made=0
 const at=()=>(performance.now()/1000).toFixed(1)
 const note=text=>{story.push(at()+' '+text);if(story.length>9)story.shift()}
 const say=(event,why)=>{if(event!=='slow'&&told++>14)return;tell({event,chip:graphics().name+' · '+(navigator.hardwareConcurrency||'?')+' cores '+(navigator.deviceMemory||'?')+' GB',quality:g.options.quality+' '+(g.options.resolution||'auto')+(g.options.autoQuality?' measured':''),settled:g.mode,screen:canvas.width+'x'+canvas.height+' in '+innerWidth+'x'+innerHeight+'@'+devicePixelRatio,secs:Math.round(performance.now()/1000),why:why+' | '+story.join('; ')})}
 for(const [who,what] of [[document,'visibilitychange'],[document,'fullscreenchange'],[window,'blur'],[window,'focus']])who.addEventListener(what,()=>{if(what==='visibilitychange')last=0;note(what==='visibilitychange'?document.visibilityState:what==='fullscreenchange'?(document.fullscreenElement?'full screen':'window'):what)})
 async function look(){
  const source=renderer.gpu.meter?.(),t=source&&renderer.backend.get(source).texture
  if(!t)return
  busy=true
  try{
   buffer??=device.createBuffer({size:256,usage:GPUBufferUsage.COPY_DST|GPUBufferUsage.MAP_READ})
   const encoder=device.createCommandEncoder()
   encoder.copyTextureToBuffer({texture:t},{buffer,bytesPerRow:256},[1,1])
   device.queue.submit([encoder.finish()])
   await buffer.mapAsync(GPUMapMode.READ)
   const [gain,light]=new Float32Array(buffer.getMappedRange(0,8));buffer.unmap()
   // A lamp going out is not the end of the picture: twice in a row.
   if(broken(gain,light,usual)){if(++dark===2)say('dark',`eye ${gain} light ${light} before ${usual.toFixed(3)} at height ${(g.walker?.y??0).toFixed(1)}`)}
   else{if(dark>1)note('light again after '+(dark*.4).toFixed(1)+' s');dark=0;usual=usual?usual+(light-usual)*.2:light}
  }catch{/* The device has gone. That is reported elsewhere. */}
  busy=false
 }
 // A gap belongs to the picture that started it. Keep the loading frames
 // in the totals, but distinguish them from the first visible frames.
 return {story,note,finish(ms){cpu=ms},frame(ms,covered){
  const phase=previous,work=cpu
  cpu=0
  previous=covered?'loading':g.opening?.active?'flight':g.mirror?.on?'character':g.mode
  const gap=last?ms-last:0;last=ms
  const k=canvas.width+'x'+canvas.height
  if(k!==size){if(size)note('canvas '+k);size=k}
  if(faults.length>heard){const text=faults[heard];heard=faults.length;note('card: '+text.slice(0,60));say('fault',text.slice(0,140))}
  if(g.mode==='loading'||!g.settled)return
  if(!ready){ready=true;say('ready','')}
  // Shaders asked for since the last picture, and those still being prepared.
  // Count spares at creation. Promoting one moves it between queues
  // without asking for a new program.
  const turns=device.turns,asked=turns?turns.done+turns.waiting+(turns.spare||0):0
  if(gap>600&&!document.hidden){
   note(phase+' stood still '+Math.round(gap)+' ms, frame work '+Math.round(work)+' ms, shaders '+(asked-made)+' new '+(turns?.waiting||0)+' pending')
   if(gap>1500)say('still',Math.round(gap)+' ms')
  }
  // A minute at a time: how a picture drags, and what held it up.
  if(gap>0&&gap<4000&&!document.hidden){
   from||=ms;gaps.push(gap)
   if(gap>120)stalls.set(phase,(stalls.get(phase)||0)+1)
   if(ms-from>60000){
    gaps.sort((a,b)=>a-b);const at=p=>Math.round(gaps[Math.floor(gaps.length*p)])
    const ship=g.mode==='nav'&&g.p?.ship,atSea=ship?.active
    const q=atSea?ship:g.walker||g.p?.travel
    const where=Number.isFinite(q?.x)&&Number.isFinite(q.z)?'at '+[q.x,atSea?ship.lift||0:q.y??0,q.z].map(n=>Math.round(n)).join(',')+(atSea?' aboard '+ship.hull:''):'position unknown'
    if(gaps.length>300&&(at(.5)>21||at(.95)>34||gaps.filter(v=>v>120).length>3)&&slow++<8)say('slow',`${at(.5)} ms a picture, ${at(.95)} at worst 5%, ${at(.99)} at worst 1% · ${where} with ${g.p?.tool} · ${renderer.info?.render?.drawCalls??renderer.info?.render?.calls} draws · ${Math.round((performance.memory?.usedJSHeapSize||0)/1e6)} MB JS heap · ${gaps.filter(v=>v>120).length} over 120 ms [${[...stalls].map(([name,n])=>name+' '+n).join(', ')}], longest ${Math.round(gaps.at(-1))} · ${held.sort((a,b)=>b[0]-a[0]).slice(0,4).map(([n,t])=>Math.round(n)+' ('+t+')').join('; ')}`)
    gaps=[];from=0;held=[];stalls.clear()
   }
  }
  if(ms>next&&!busy){next=ms+400;look()}
  made=asked
 }}
}
