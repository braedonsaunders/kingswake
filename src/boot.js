// The whole page is made larger on a large screen, the way a console game is.
// Everything in it was laid out on a laptop, 1440 by 810. On a television the
// game runs in a frame of about that size, and the frame is enlarged to fill
// the window. In there one pixel of the page is several of the screen, so
// nothing is blurred and no measure anywhere has to know about it.
import {frame as name,inside,zoom,frameFit} from './zoom.js'
const chosen=()=>{try{return +JSON.parse(localStorage.kwOptions||'{}').uiSize||100}catch{return 100}}
function shell(){
 const frame=document.createElement('iframe'),{hash,search}=location
 frame.name=name;frame.title='Kingswake';frame.allow='fullscreen; gamepad; autoplay; clipboard-write; screen-wake-lock';frame.allowFullscreen=true
 const fit=()=>{
  const {width,height,k}=frameFit(innerWidth,innerHeight,chosen())
  window.kwZoom=k
  Object.assign(frame.style,{width:width+'px',height:height+'px',transform:k===1?'':`scale(${k})`})
 }
 const enter=()=>{frame.focus();frame.contentWindow?.focus()}
 document.documentElement.classList.add('framed');document.body.replaceChildren(frame)
 fit();window.kwFit=fit
 addEventListener('resize',fit);addEventListener('focus',()=>setTimeout(enter));frame.addEventListener('load',enter)
 frame.src='/'+search+hash
 // An invitation is read once, in there.
 if(hash)history.replaceState(null,'',location.pathname+search)
}
function game(){
 if(inside){
  // As sharp as the screen is.
  const own=Object.getOwnPropertyDescriptor(window,'devicePixelRatio')
  if(own?.get)Object.defineProperty(window,'devicePixelRatio',{configurable:true,get:()=>own.get.call(window)*zoom()})
 }
 import('./front.js')
}
// A browser that is being driven by a test gets the page itself, unless it asks.
if(inside||navigator.webdriver&&!/[?&]framed\b/.test(location.search))game()
else shell()
