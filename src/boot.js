// The whole page is made larger on a large screen, the way a console game is.
// Everything in it was laid out on a laptop, 1440 by 810. On a television the
// game runs in a frame of about that size, and the frame is enlarged to fill
// the window. In there one pixel of the page is several of the screen, so
// nothing is blurred and no measure anywhere has to know about it.
import {frame as name,inside,zoom,frameFit,textSize} from './zoom.js'
function shell(){
 const frame=document.createElement('iframe'),{hash,search}=location
 frame.name=name;frame.title='Kingswake';frame.allow='fullscreen; gamepad; autoplay; clipboard-write; screen-wake-lock';frame.allowFullscreen=true
 let person=localStorage.kwName||'',last
 const fit=()=>{
  const {width,height,k}=frameFit(innerWidth,innerHeight,textSize(person))
  // Switching between 16:9 displays can leave the frame at exactly
  // 1440 by 810. Notify its canvases even when only pixel density changed.
  const density=k*devicePixelRatio
  const redraw=last?.width===width&&last.height===height&&last.density!==density
  last={width,height,density}
  window.kwZoom=k
  Object.assign(frame.style,{width:width+'px',height:height+'px',transform:k===1?'':`scale(${k})`})
  if(redraw)frame.contentWindow?.dispatchEvent(new Event('resize'))
 }
 const enter=()=>{frame.focus();frame.contentWindow?.focus()}
 document.documentElement.classList.add('framed');document.body.replaceChildren(frame)
 fit();window.kwFit=name=>{person=name;fit()}
 addEventListener('resize',fit);addEventListener('focus',()=>setTimeout(enter));frame.addEventListener('load',enter)
 frame.src='/'+search+hash
 // An invitation is read once, in there.
 if(hash)history.replaceState(null,'',location.pathname+search)
}
function game(){
 if(inside){
  // A font sized in viewport units would shrink as the layout gets
  // narrower, cancelling the text preference. Use the Normal viewport
  // for those units. All positions and hit tests stay in frame pixels.
  const units=()=>{
   const {width,height}=frameFit(parent.innerWidth,parent.innerHeight)
   const style=document.documentElement.style
   style.setProperty('--font-vw',width/100+'px')
   style.setProperty('--font-vh',height/100+'px')
  }
  units();addEventListener('resize',units)
  // As sharp as the screen is.
  const own=Object.getOwnPropertyDescriptor(window,'devicePixelRatio')
  if(own?.get)Object.defineProperty(window,'devicePixelRatio',{configurable:true,get:()=>own.get.call(window)*zoom()})
 }
 import('./front.js')
}
// A browser that is being driven by a test gets the page itself, unless it asks.
if(inside||navigator.webdriver&&!/[?&]framed\b/.test(location.search))game()
else shell()
