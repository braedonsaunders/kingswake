import {Vector3} from 'three'
import {longest,tidy,signs,meets,sight} from '../shared/company.js'
import {apart} from '../shared/crewmates.js'
import './company.css'
// Talking to the others on the lake, waving to them, and pointing at things.
const {hypot,min,max,atan2}=Math,names=Object.keys(signs)
export function makeCompany(g,{send,note,page,chart}){
 const box=document.createElement('div'),marks=document.createElement('div'),pins=new Map(),v=new Vector3(),look=new Vector3()
 box.id='company';marks.id='pointers'
 box.innerHTML=`<div class="lines" role="log" aria-live="polite"></div><form hidden><input maxlength="${longest}" autocomplete="off" spellcheck="false" aria-label="Message to everybody on the lake" placeholder="Message to everybody on the lake"><small>Enter to send · Esc to close</small></form><div class="signs" hidden>${names.map((k,i)=>`<span><kbd>${i+1}</kbd>${signs[k].label}</span>`).join('')}</div>`
 document.body.append(box);document.querySelector('#hud').before(marks)
 const [lines,form,strip]=box.children,[input]=form.children
 let shut=0,until=0,camera=null
 const typing=()=>!form.hidden
 // Only while nothing else on the screen is waiting for a key.
 const free=()=>!!g.p&&!g.opening?.active&&!g.night?.on&&!document.body.classList.contains('veiled')&&(['play','fly'].includes(g.mode)||g.mode==='nav'&&page()==='helm')
 function line(name,text,cls=''){
  const el=document.createElement('p'),b=document.createElement('b');b.textContent=name;el.append(b,' '+text);el.className=cls;lines.append(el)
  while(lines.children.length>30)lines.firstChild.remove()
  setTimeout(()=>el.classList.add('old'),15000);lines.scrollTop=lines.scrollHeight
 }
 function open(){strip.hidden=true;form.hidden=false;box.classList.add('open');input.value='';input.focus();lines.scrollTop=lines.scrollHeight}
 function close(){form.hidden=true;box.classList.remove('open');input.blur();shut=performance.now()}
 function submit(){const text=tidy(input.value);close();if(text)send('say',{text})}
 const sign=k=>{strip.hidden=true;if(g.walker&&!g.swim&&!g.sitting?.busy)send('sign',{k})}
 // What is being looked at, or for a ship the water along the view.
 function point(){
  const land=chart();if(!camera||!land)return
  // Keep the ground in pointing range even at the flight ceiling.
  const range=g.mode==='fly'?hypot(sight,camera.position.y):sight
  camera.getWorldDirection(look);const at=meets(land.height,camera.position,look,range)
  if(!at)return note('Nothing there to mark')
  // The same spot again takes the mark away.
  const own=g.p.ping;if(own&&hypot(own.x-at.x,own.z-at.z)<max(3,hypot(at.x-camera.position.x,at.z-camera.position.z)*.04))return send('point',{op:'off'})
  send('point',{x:at.x,z:at.z})
 }
 const mark=q=>send('point',{x:q.x,z:q.z})
 addEventListener('keydown',e=>{
  if(typing()){
   if(e.target!==input)input.focus()
   e.stopImmediatePropagation()
   if(e.isComposing)return
   if(e.code==='Enter'||e.code==='NumpadEnter'){e.preventDefault();submit()}
   else if(e.code==='Escape'||e.code==='Tab'){e.preventDefault();close()}
   return
  }
  if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||e.target.matches?.('input,select,textarea,button')||!free())return
  const eat=()=>{e.preventDefault();e.stopImmediatePropagation()}
  if(e.code==='Enter'&&!g.earthTools?.active&&!g.quick?.active&&(g.mode!=='fly'||e.shiftKey)&&!g.p.ship?.board&&!(g.mode==='nav'&&g.p.ship?.hp<=0)){eat();return open()}
  if(e.code==='Period'){eat();return point()}
  if(!['play','fly'].includes(g.mode)||g.p.down)return
  if(!strip.hidden){
   const n=/^(Digit|Numpad)([1-9])$/.exec(e.code)?.[2]
   if(n&&names[n-1]){eat();return sign(names[n-1])}
   if(e.code==='KeyZ'){eat();return sign('wave')}
   if(e.code==='Escape'){eat();strip.hidden=true;return}
  }else if(e.code==='KeyZ'&&(g.mode==='fly'||g.p.tool!=='shovel')&&g.walker&&!g.swim){eat();strip.hidden=false;until=performance.now()+4000}
 },true)
 addEventListener('mousedown',e=>{
  if(typing()){if(!box.contains(e.target))close();return}
  if(e.button===1&&free()&&!e.target.closest?.('button,input,aside,.panel')){e.preventDefault();e.stopImmediatePropagation();point()}
 },true)
 function hear(m){
  const mine=m.id===g.p.id
  if(m.type==='say'){line(m.name,m.text,mine?'mine':'');if(!mine)g.sound?.play('page',.6);return}
  const who=g.players.find(p=>p.id===m.id);if(!who)return
  if(m.type==='point'){g.sound?.play('page',.45);if(!mine)line(who.name,'marks a spot','deed');return}
  // Hands and boots are heard from where they are.
  const at=mine?g.walker:who.air||who.travel
  if(m.type==='sign'){
   const spot=at&&{x:at.x,y:(at.y||0)+1.1,z:at.z}
   if(m.k==='clap')g.sound?.emit?.('clap',{at:spot,v:.8});if(m.k==='cheer')g.sound?.emit?.('cheer',{at:spot,v:.35});if(m.k==='dance')for(let i=0;i<4;i++)g.sound?.emit?.('stomp',{at:spot,v:.6,delay:.5+i*2.1})
  }
  if(m.type==='sign'&&(mine||g.walker&&at&&hypot(at.x-g.walker.x,at.z-g.walker.z,at.y-g.walker.y)<70))line(mine?'You':who.name,mine?signs[m.k].label.toLowerCase():signs[m.k].said,'deed')
 }
 // What was said before we came is there when the line is opened.
 function recall(list=[]){lines.replaceChildren();for(const m of list){line(m.name,m.text,m.id===g.p?.id?'mine':'');lines.lastChild.classList.add('old')}}
 function draw(eye){
  camera=eye;const now=performance.now()
  if(!strip.hidden&&(now>until||!['play','fly'].includes(g.mode)))strip.hidden=true
  const live=['play','nav','fly'].includes(g.mode)&&!g.clean;box.hidden=!g.p||!live&&!typing()||!!g.opening?.active
  if(!live&&typing())close()
  marks.hidden=!live||g.scope?.k>.05
  const keep=new Set();if(!marks.hidden)for(const o of g.players||[]){
   const q=o.ping;if(!q)continue
   keep.add(o.id);let t=pins.get(o.id)
   if(!t){const el=document.createElement('div');el.innerHTML='<b></b><small></small><i></i>';marks.append(el);pins.set(o.id,t={el,name:el.children[0],far:el.children[1],n:0})}
   if(t.n!==q.n){t.n=q.n;t.el.classList.remove('new');void t.el.offsetWidth;t.el.classList.add('new')}
   const d=hypot(q.x-eye.position.x,q.z-eye.position.z,g.mode==='fly'?q.y-eye.position.y:0);v.set(q.x,q.y+.25,q.z).project(eye)
   const seen=v.z<1&&Math.abs(v.x)<.97&&Math.abs(v.y)<.95
   if(!seen){eye.getWorldDirection(look);v.x=look.x*(q.z-eye.position.z)-look.z*(q.x-eye.position.x)>0?.985:-.985;v.y=0}
   t.el.classList.toggle('off',!seen);t.el.style.transform=`translate(${((v.x+1)*50).toFixed(3)}vw,${((1-max(-.9,min(.9,v.y)))*50).toFixed(3)}vh) translate(${seen?-50:v.x>0?-100:0}%,-100%)`
   const say=o.id===g.p.id?'You':o.name,far=apart(d);if(t.name.textContent!==say)t.name.textContent=say;if(t.far.textContent!==far)t.far.textContent=far
  }
  for(const [id,t] of pins)if(!keep.has(id)&&!marks.hidden){t.el.remove();pins.delete(id)}
 }
 return {hear,recall,draw,mark,open,close,get typing(){return typing()},
  // Escape lets go of the mouse as well. That is not a wish for the menu.
  get just(){return typing()||performance.now()-shut<500}}
}
// The same spots on the compass at the top.
export const pointBearings=(g,q,span=.79)=>(g.players||[]).filter(o=>o.ping).map(({ping:p})=>{const a=atan2(p.x-q.x,q.z-p.z)-q.yaw,d=atan2(Math.sin(a),Math.cos(a))*180/Math.PI;return `<b class="ping" style="left:${max(9,min(91,50+d*span))}%">▼</b>`}).join('')
