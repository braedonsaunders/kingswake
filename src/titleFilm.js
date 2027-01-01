// Behind the title page Still Water goes on with its evening. The still picture
// is the first frame of the film, so nobody sees the one turn into the other.
// Filmed in the game by tools/film.mjs, cut by tools/film.sh.
// The film is painted frame by frame like everything else in the game. A browser
// that puts a video straight on the screen of a MacBook puts up a white sheet.
const file='/art/kingswake.mp4'
export function titleFilm(box){
 let film,sheet,rest,next,frames=0
 const line=navigator.connection,spare=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||line?.saveData||/2g|3g/.test(line?.effectiveType||'')
 const again=()=>{next=film.requestVideoFrameCallback?film.requestVideoFrameCallback(paint):requestAnimationFrame(paint)}
 function paint(){
  if(!film)return
  if(film.readyState>1&&film.videoWidth){
   const pen=sheet.getContext('2d',{alpha:false});if(sheet.width!==film.videoWidth){sheet.width=film.videoWidth;sheet.height=film.videoHeight}
   pen.drawImage(film,0,0)
   // Nothing on this lake is white from one end to the other. Then the still picture will do.
   if(frames%90===0&&frames<900&&blank(sheet))return end()
   if(!frames++)sheet.classList.add('on')
  }
  if(!film.paused)again()
 }
 function begin(){
  film=document.createElement('video');sheet=document.createElement('canvas');sheet.setAttribute('aria-hidden','true');frames=0
  film.muted=film.defaultMuted=film.loop=film.playsInline=true;film.setAttribute('muted','');film.setAttribute('playsinline','');film.setAttribute('aria-hidden','true');film.tabIndex=-1;film.disablePictureInPicture=true
  film.src=file;film.addEventListener('play',again)
  box.append(film,sheet);film.play().catch(()=>{})
 }
 // Once somebody is out on the lake nobody pays for a film they cannot see.
 function end(){if(!film)return;const f=film;film=null;if(f.cancelVideoFrameCallback)f.cancelVideoFrameCallback(next);else cancelAnimationFrame(next);f.pause();f.removeAttribute('src');f.load();f.remove();sheet.remove();sheet=null}
 let showing=false
 // On a quick sign-in the film can be competing with the survey before
 // its first frame is ready. Give the title to the form while typing.
 document.addEventListener('input',e=>{
  if(!showing||film||document.hidden||!e.target.closest?.('#who')||spare())return
  clearTimeout(rest)
  rest=setTimeout(begin,1800)
 })
 document.addEventListener('visibilitychange',()=>{if(showing)show(true)})
 function show(on){
  showing=on
  on=on&&!document.hidden
  clearTimeout(rest)
  // Pausing still lets the browser fill its video buffer. Give the line
  // to the survey on Play. Only a brief tab switch keeps the film.
  if(!showing)return end()
  if(!on){film?.pause();rest=setTimeout(end,4000);return}
  if(film)film.play().catch(()=>{})
  else if(!spare())rest=setTimeout(begin,document.readyState==='complete'?60:900)
 }
 return {show}
}
const small=typeof document==='undefined'?null:document.createElement('canvas')
function blank(from){
 small.width=16;small.height=9;const pen=small.getContext('2d',{willReadFrequently:true});pen.drawImage(from,0,0,16,9)
 return pen.getImageData(0,0,16,9).data.every(v=>v>236)
}
