// Behind the title page West Reach goes on with its evening. The still picture
// is the first frame of the film, so nobody sees the one turn into the other.
// Filmed in the game by tools/film.mjs, cut by tools/film.sh.
const files=[['/art/kingswake.webm','video/webm; codecs="av01.0.08M.10"'],['/art/kingswake.mp4','video/mp4; codecs="avc1.640028"']]
export function titleFilm(box){
 let film,rest
 const line=navigator.connection,spare=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||line?.saveData||/2g|3g/.test(line?.effectiveType||'')
 function begin(){
  film=document.createElement('video')
  film.muted=film.defaultMuted=film.loop=film.playsInline=true;film.setAttribute('muted','');film.setAttribute('playsinline','');film.setAttribute('aria-hidden','true');film.tabIndex=-1;film.disablePictureInPicture=true
  for(const [src,type] of files){const s=document.createElement('source');s.src=src;s.type=type;film.append(s)}
  film.addEventListener('playing',()=>film?.classList.add('on'),{once:true})
  box.append(film);film.play().catch(()=>{})
 }
 // Once somebody is out on the lake nobody pays for a film they cannot see.
 function end(){film?.pause();film?.replaceChildren();film?.load();film?.remove();film=null}
 return {show(on){
  clearTimeout(rest)
  if(!on){film?.pause();rest=setTimeout(end,4000);return}
  if(film)film.play().catch(()=>{})
  else if(!spare())rest=setTimeout(begin,document.readyState==='complete'?60:900)
 }}
}
