// Keeps an eye on the picture itself. When it goes dark all at once, stands still
// or the graphics card complains, one line with what came before it goes to the
// server's log. Nobody else can see what happens on somebody else's screen.
import {graphics} from './gpu.js'
// Two numbers: how far the eye is open, and how light the picture is.
export const broken=(gain,light,usual)=>!Number.isFinite(gain)||!Number.isFinite(light)||gain<=0||usual>.02&&light<usual*.08
export function pictureWatch(g,renderer,tell){
 const {device,faults}=renderer.gpu,story=[],canvas=renderer.domElement
 let buffer,busy=false,next=0,usual=0,last=0,size='',dark=0,told=0,heard=0,ready=false
 const at=()=>(performance.now()/1000).toFixed(1)
 const note=text=>{story.push(at()+' '+text);if(story.length>9)story.shift()}
 const say=(event,why)=>{if(told++>14)return;tell({event,chip:graphics().name,quality:g.options.quality+' '+(g.options.resolution||'auto')+(g.options.autoQuality?' measured':''),settled:g.mode,screen:canvas.width+'x'+canvas.height+' in '+innerWidth+'x'+innerHeight+'@'+devicePixelRatio,secs:Math.round(performance.now()/1000),why:why+' | '+story.join('; ')})}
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
 return {story,note,frame(ms){
  const gap=last?ms-last:0;last=ms
  const k=canvas.width+'x'+canvas.height
  if(k!==size){if(size)note('canvas '+k);size=k}
  if(faults.length>heard){const text=faults[heard];heard=faults.length;note('card: '+text.slice(0,60));say('fault',text.slice(0,140))}
  if(g.mode==='loading'||!g.settled)return
  if(!ready){ready=true;say('ready','')}
  if(gap>600&&!document.hidden){note('stood still '+Math.round(gap)+' ms');if(gap>1500)say('still',Math.round(gap)+' ms')}
  if(ms>next&&!busy){next=ms+400;look()}
 }}
}
