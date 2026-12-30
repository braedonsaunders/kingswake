// Lightweight title shell: renders the front page, account form, film and
// controls immediately, then streams main.js in idle time or on first action.
import {titleFilm} from './titleFilm.js'
import {makeAccount} from './account.js'
import {graphics,suits} from './gpu.js'
import {inside} from './zoom.js'

const $=id=>document.getElementById(id)
const btn=(name,action,cls='secondary')=>`<button class="${cls}" data-do="${action}">${typeof name==='string'?name.replace(/\s+·\s+(?:[A-Z]|F\d+)$/,'<span class="hk">$&</span>'):name}</button>`
const soundIcon=muted=>`<svg class="icon" viewBox="0 0 32 32" aria-hidden="true"><path d="${muted?'M4 13H10L17 7V25L10 19H4ZM22 13L29 20M29 13L22 20':'M4 13H10L17 7V25L10 19H4ZM22 12Q26 16 22 20M25 8Q32 16 25 24'}"/></svg>`
const settings={controlHints:'brief',quality:suits(graphics()),volume:75,music:48,voice:100,subtitles:true,mute:false,fov:72,crowd:100,sensitivity:100,invert:false,blood:true,vibration:true,padSpeed:100,flying:false,buttons:{},...JSON.parse(localStorage.kwOptions||'{}')}
const save=()=>localStorage.kwOptions=JSON.stringify(settings)
const whole=inside?parent.document:document
const fullLabel=()=>whole.fullscreenElement||whole.webkitFullscreenElement?'Exit fullscreen':'Fullscreen'
const syncFullscreen=()=>{for(const b of document.querySelectorAll('[data-do="fullscreen"]')){b.textContent=fullLabel();b.title='Alt + Enter'}}
async function fullscreen(){
 const root=whole.documentElement
 try{
  if(whole.fullscreenElement||whole.webkitFullscreenElement)await (whole.exitFullscreen||whole.webkitExitFullscreen).call(whole)
  else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root)
 }catch{}
 syncFullscreen()
}
const switchOver=chip=>chip.software?'Turn on <b>graphics acceleration</b> in the browser’s settings, under <b>System</b>, and start it again.'
 :chip.windows?'If this computer also has a gaming card, open <b>Windows Settings › System › Display › Graphics</b>, add this browser, choose <b>High performance</b>, and start the browser again.'
 :'If this computer also has a faster card, tell it to use that one for this browser.'
function slowChip(){
 const chip=graphics()
 $('chip')?.remove()
 if(chip.rank||sessionStorage.kwChip)return
 const el=document.createElement('aside');el.id='chip'
 el.innerHTML=`<strong>${chip.software?'No graphics card is being used':'Running on the built-in graphics chip'}</strong><small>${chip.name}</small><p>${switchOver(chip)}</p><button class="secondary small" data-do="chip">Got it</button>`
 $('front').append(el)
}

let hooks=null,pending=null,booting=null,earlyCtx=null,idleTimer=0,padPoll=0,padWoke=false
function wakeAudio(){
 if(hooks)return hooks.wake()
 if(!earlyCtx&&globalThis.AudioContext){
  try{earlyCtx=new AudioContext({latencyHint:'interactive'});if(earlyCtx.state!=='running')earlyCtx.resume().catch(()=>{})}catch{}
 }
 bootMain()
}
function renderMenu(){
 $('menu').innerHTML=account.face();account.ready()
 $('sound').innerHTML=soundIcon(!!settings.mute);document.body.classList.toggle('muted',!!settings.mute)
 slowChip()
}
const film=titleFilm(document.querySelector('.painting'))
const account=makeAccount({
 btn,
 wake:()=>wakeAudio(),
 go:()=>{if(hooks)hooks.go();else{pending='start';showLoading();bootMain()}},
 changed(){if(hooks)hooks.changed();else renderMenu()}
})
function showLoading(){
 $('front').hidden=true;film.show(false);$('loading').hidden=false
}
function bootMain(){
 clearTimeout(idleTimer)
 return booting??=import('./main.js')
}
// A controller connected or pressed on the title screen shouldn't wait for idle preload.
const onPadWake=()=>{if(!hooks)bootMain()}
const checkPad=()=>{
 if(hooks){clearInterval(padPoll);padPoll=0;return}
 for(const c of navigator.getGamepads?.()||[])if(c&&c.connected!==false&&c.buttons.length>=6){
  if(c.buttons.some(x=>x.pressed||x.value>.45)||c.axes.slice(0,4).some(x=>Math.abs(x)>.5))padWoke=true
  bootMain()
  if(padWoke){clearInterval(padPoll);padPoll=0;return}
 }
}

const onFrontClick=e=>{
 if(hooks)return
 const b=e.target.closest('[data-do]')
 if(!b)return
 const k=b.dataset.do
 if(k==='continue'){wakeAudio();pending='start';showLoading();bootMain()}
 else if(k==='settings'){pending='settings';bootMain()}
 else if(k==='turn')account.turn()
 else if(k==='out')account.out()
 else if(k==='chip'){sessionStorage.kwChip=1;$('chip')?.remove()}
 else if(k==='fullscreen')fullscreen()
}
const onSoundClick=()=>{
 if(hooks)return
 settings.mute=!settings.mute;save();wakeAudio()
 $('sound').innerHTML=soundIcon(!!settings.mute);document.body.classList.toggle('muted',!!settings.mute)
}
const onTyping=e=>{if(!hooks&&e.target?.matches?.('#who input'))bootMain()}
const onKey=e=>{if(!hooks&&e.altKey&&e.code==='Enter'){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)fullscreen()}}
$('front').addEventListener('click',onFrontClick)
$('front').addEventListener('focusin',onTyping)
$('sound').addEventListener('click',onSoundClick)
whole.addEventListener('fullscreenchange',syncFullscreen)
whole.addEventListener('webkitfullscreenchange',syncFullscreen)
window.addEventListener('keydown',onKey,true)
window.addEventListener('gamepadconnected',onPadWake)

globalThis.__kwFront={
 film,account,settings,
 claim(next){
  hooks=next
  clearInterval(padPoll);padPoll=0
  $('front').removeEventListener('click',onFrontClick)
  $('front').removeEventListener('focusin',onTyping)
  $('sound').removeEventListener('click',onSoundClick)
  whole.removeEventListener('fullscreenchange',syncFullscreen)
  whole.removeEventListener('webkitfullscreenchange',syncFullscreen)
  window.removeEventListener('keydown',onKey,true)
  window.removeEventListener('gamepadconnected',onPadWake)
  const out={pending,earlyCtx,padWoke}
  pending=null;earlyCtx=null;padWoke=false
  return out
 }
}

syncFullscreen()
account.look()
renderMenu()
film.show(true)

if(sessionStorage.kwBack)bootMain()
else{
 checkPad()
 if(!padWoke)padPoll=setInterval(checkPad,40)
 // Keep the first title paint uncontested, then preload the game in idle time.
 const schedule=()=>{if(!booting)idleTimer=setTimeout(()=>{if(globalThis.requestIdleCallback)requestIdleCallback(()=>bootMain(),{timeout:2500});else bootMain()},1500)}
 if(document.readyState==='complete')schedule()
 else window.addEventListener('load',schedule,{once:true})
}
