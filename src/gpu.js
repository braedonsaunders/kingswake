// Which graphics chip the browser has picked, and what it can be asked to do.
// Many laptops have two: a small one that saves the battery, and the one that
// was paid for. Windows hands a browser the small one unless it is told not to.
const weak=/^intel$|swiftshader|basic render|llvmpipe|\b(u?hd|iris)\b.*graphics|intel(\(r\))? graphics|radeon(\(tm\)|™)?( vega \d+| r\d)? (mobile )?graphics|radeon (6[168]0|7[468]0|8[468]0)m|vega (3|6|7|8|10|11)\b|mali|adreno|powervr/i
const middling=/(gtx|mx) ?\d+|rtx ?(2050|30[45]0|4050)|radeon.*(rx )?(5[3-6]00|6[345]00)|\barc\b/i
export function rank(name=''){return weak.test(name)&&!/\barc\b|rtx|gtx/i.test(name)?0:middling.test(name)?1:2}
export const plain=(name='')=>name.replace(/\((R|TM)\)|NVIDIA (?=GeForce)/gi,'').replace(/\s+/g,' ').trim()
let known
// WebGPU gives away no more than the maker. An old-style picture of one dot, thrown
// away at once, says which card the browser has really been given.
function ask(){
 try{
  const gl=document.createElement('canvas').getContext('webgl',{powerPreference:'high-performance'}),e=gl?.getExtension('WEBGL_debug_renderer_info')
  const said=e?String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)):''
  gl?.getExtension('WEBGL_lose_context')?.loseContext()
  return chipName(said)
 }catch{return ''}
}
export const chipName=said=>said.replace(/^ANGLE \([^,]*,\s*/,'').replace(/^ANGLE Metal Renderer:\s*/,'').replace(/,\s*Unspecified Version\)?$/,'').replace(/\s*\(0x[0-9a-f]+\)/i,'').replace(/\s*(Direct3D|D3D|OpenGL|Vulkan|Metal|vs_)\S*.*$/i,'').replace(/,\s*$/,'').trim()
export function graphics(name=''){
 if(known&&(!name||known.name&&!/\s/.test(name)))return known
 name||=(globalThis.document?ask():'')||globalThis.kwChipName||''
 return known={name:plain(name),rank:rank(name),software:/swiftshader|basic render|llvmpipe/i.test(name),windows:/Win/.test(navigator.userAgentData?.platform||navigator.platform||'')}
}
// Chrome and Edge on Windows draw everything with the chip that saves the battery,
// whatever a page asks for. One switch of theirs changes it. A page may not open it.
const flag=()=>(/Edg\//.test(navigator.userAgent)?'edge':'chrome')+'://flags/#force-high-performance-gpu'
export const switchOver=chip=>chip.software?'Turn on <b>graphics acceleration</b> in the browser’s settings, under <b>System</b>, and start it again.'
 :chip.windows&&navigator.userAgentData?`If this computer also has a gaming card, the browser is not using it. Paste this into the address bar, choose <b>Enabled</b>, then <b>Relaunch</b>.<br><input class="flag" readonly value="${flag()}"> <button class="secondary small" data-copy>Copy</button>`
 :chip.windows?'If this computer also has a gaming card, open <b>Windows Settings › System › Display › Graphics</b>, add this browser, choose <b>High performance</b>, and start the browser again.'
 :'If this computer also has a faster card, tell it to use that one for this browser.'
globalThis.document?.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-copy]'),field=b?.parentElement.querySelector('.flag')
 if(!b)return
 e.stopPropagation();field.select();b.textContent='Copied'
 if(navigator.clipboard)navigator.clipboard.writeText(field.value).catch(()=>document.execCommand('copy'));else document.execCommand('copy')
},true)
export function slowChip(front){
 const chip=graphics()
 document.getElementById('chip')?.remove()
 if(chip.rank||sessionStorage.kwChip)return
 const el=document.createElement('aside');el.id='chip'
 el.innerHTML=`<strong>${chip.software?'No graphics card is being used':'Running on the built-in graphics chip'}</strong><small>${chip.name}</small><p>${switchOver(chip)}</p><button class="secondary small" data-do="chip">Got it</button>`
 front.append(el)
}
export const suits=({rank})=>rank?'balanced':'low'

// Muting the title film before the first game must not save an untested
// graphics setting. A choice in Settings always takes precedence.
let pending=false
export function loadOptions(raw=localStorage.kwOptions,chip=graphics()){
 let saved
 try{saved=JSON.parse(raw)}catch{}
 const settings={controlHints:'brief',volume:75,music:48,voice:100,subtitles:true,mute:false,fov:72,crowd:100,sensitivity:100,invert:false,steadyDeck:globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches??false,blood:true,vibration:true,padSpeed:100,flying:false,buttons:{},...saved}
 const quality=String(settings.quality||'').toLowerCase()
 pending=!['medium','performance','high','balanced','low'].includes(quality)
 settings.quality=quality==='medium'?'balanced':quality==='performance'?'low':['high','balanced','low'].includes(quality)?quality:suits(chip)
 // A choice belongs to the chip it was made for. A built-in chip cannot carry what
 // was chosen for another, and may stop altogether. A gaming card is measured anew.
 if(!pending&&chip.name&&settings.chosenFor!==chip.name){
  if(!chip.rank&&settings.quality!=='low')settings.quality='low'
  else if(chip.rank&&(settings.chosenFor?!rank(settings.chosenFor):quality==='low')){pending=true;settings.quality=suits(chip);delete settings.resolution}
 }
 if(settings.resolution!=null)settings.resolution=['auto','full','quality','balanced','performance','75','50'].includes(String(settings.resolution))?String(settings.resolution):'auto'
 return settings
}
export function saveOptions(settings,chosen=false){
 if(chosen){pending=false;delete settings.autoQuality;settings.chosenFor=graphics().name}
 localStorage.kwOptions=JSON.stringify(pending?{...settings,quality:undefined}:settings)
}
let testing
export function firstQuality(device,settings){
 if(!pending)return
 return testing??=chooseQuality(device,settings)
}
async function chooseQuality(device,settings){
 if(!pending)return
 const chip=graphics(),quality=await measureQuality(device,chip)
 if(!pending)return
 pending=false
 settings.quality=quality
 settings.autoQuality=true
 settings.chosenFor=chip.name
 saveOptions(settings)
}

// Give resolution time to settle before trading detail for speed. Ignore
// the first second of a visit, background tabs and isolated long frames.
// Only step down automatically. A deliberate choice in Settings always wins.
export function watchPace(settings,adjust){
 let settle=1,time=0,count=0,late=0,bad=0,step=0
 return dt=>{
  if(!settings.autoQuality){
   if(step)adjust?.(step=0)
   return
  }
  if(dt<.002||dt>.15||step===3&&settings.quality==='low')return
  if(settle>0){settle-=dt;return}
  time+=dt;count++
  if(dt>.021)late++
  if(time<1)return
  bad=time/count>.019&&late>count*.15?bad+1:0
  time=count=late=0
  // Resolution reacts first. Then spend one more slow second on
  // each of shadows, distant vegetation and the sky in the lake.
  if(bad>step+1&&step<3){step++;adjust?.(step)}
  if(bad<4||settings.quality==='low')return
  settle=1;bad=0
  return settings.quality==='high'?'balanced':'low'
 }
}

export function preset(chip,ms){
 // Device limits describe the API. Only use a memory size if the
 // adapter actually advertises it alongside its model.
 if(ms>=6||!chip.rank||/\brtx ?(2050|30[45]0)|\b(4 ?gi?b|4096 ?mi?b)\b/i.test(chip.name))return 'low'
 // Chromium may disclose just the vendor or the GPU family. A family can
 // include both desktop cards and small laptop parts. Start in the middle.
 const family=/^(nvidia|amd|intel)( (ampere|ada|turing|rdna\d*|gen\d+))?$/i.test(chip.name)
 return ms<1.6&&chip.rank===2&&!family?'high':'balanced'
}

// Time full-screen batches after a warm-up so shader compilation doesn't
// set quality. No timestamp queries are needed on the player's device.
async function measureQuality(device,chip){
 let target
 try{
  const {queue}=device
  const module=device.createShaderModule({code:`
   @vertex fn vertex(@builtin(vertex_index) i:u32)->@builtin(position) vec4f{
    let p=vec2f(f32((i<<1u)&2u),f32(i&2u));
    return vec4f(p*2.-1.,0.,1.);
   }
   @fragment fn fragment(@builtin(position) p:vec4f)->@location(0) vec4f{
    var c=fract(p.xyxy*vec4f(.017,.013,.023,.037));
    for(var i=0;i<24;i++){c=fract(c.yzwx*c.wzyx*2.7+c*.93);}
    return c;
   }`})
  const format='rgba16float'
  const pipeline=await device.createRenderPipelineAsync({layout:'auto',vertex:{module,entryPoint:'vertex'},
   fragment:{module,entryPoint:'fragment',targets:[{format}]}})
  target=device.createTexture({size:[1024,512],format,usage:GPUTextureUsage.RENDER_ATTACHMENT})
  const view=target.createView()
  async function draw(n){
   const encoder=device.createCommandEncoder()
   for(let i=0;i<n;i++){
    const pass=encoder.beginRenderPass({colorAttachments:[{view,loadOp:'clear',storeOp:'store'}]})
    pass.setPipeline(pipeline)
    pass.draw(3)
    pass.end()
   }
   const cmd=encoder.finish(),start=performance.now()
   queue.submit([cmd])
   await queue.onSubmittedWorkDone()
   return performance.now()-start
  }
  await draw(1)
  const ms=Math.min(await draw(4),await draw(4))
  return preset(chip,ms)
 }catch{return suits(chip)}
 finally{target?.destroy()}
}
