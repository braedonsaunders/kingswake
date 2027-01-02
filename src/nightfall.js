import {lotById,wardAt} from '../shared/lots.js'
import {lotBase} from '../shared/lotPlan.js'
// Lying down for the night. The eyes close, and until dawn the town is seen as
// nobody in it ever sees it: from above the water, lamps going out one by one,
// the sky turning over, somebody up early to light the stove.
import {MathUtils as M,Vector3} from 'three'
import {pad} from './pad.js'
import {buildsOf} from '../shared/holds.js'
import {buildName} from '../shared/rooms.js'
import {plans} from '../shared/rules.js'
import {homeById,family} from '../shared/farmFolk.js'
const {min,max,sin,cos,hypot,floor,exp,PI}=Math
const shut=.95,open=1.1
// The sun is highest at one o'clock here, in July.
const clockOf=time=>{const h=((time%2400)/100+6.2)%24,m=floor(h%1*60/5)*5;return [floor(h),m]}
function saying([h,m]){return (h%12||12)+':'+String(m).padStart(2,'0')+(h<4?' at night':h<12?' in the morning':h<18?' in the afternoon':h<21?' in the evening':' at night')}

export function makeNight(g,{send,after}){
 const root=document.createElement('div');root.id='night';root.hidden=true
 root.innerHTML='<div class="night-dark"></div><div class="night-word"><small></small><strong></strong><i><b></b></i><span></span></div>'
 document.body.append(root)
 const [dark,word]=root.children,[place,time,rule,hint]=word.children,bead=rule.firstChild
 const look=new Vector3(),from=new Vector3()
 let phase='',at=0,on=null,shot=null,heard=null,shown=0,early=false,called=null,wants=0
 const secs=()=>performance.now()/1000
 const anyKey=()=>pad.on?'Press any button to get up':'Press any key to get up'
 const write=(e,t)=>{if(e.kw!==t)e.textContent=e.kw=t}
 function go(k){phase=k;at=0}
 function event(m){
  // The word comes before the news of who has lain down.
  if(m.on){called=m;if(g.p.resting)begin()}
  else{called=null;if(on){early=m.early;on={...on,off:true};if(phase==='shut'||phase==='aloft')go('dawn')}}
 }
 function begin(){const m=called;called=null;on=m;heard={a:m.from,b:m.from,at:secs(),gap:.1};shown=m.from;early=false;shot=null;go('shut')}
 // Six seconds of the lake arrive at a time. They are shown one after the other.
 function hear(p,w){
  if(!p.resting){delete g.p.resting;if(phase==='wait')rise()}
  if(p.resting&&called)begin()
  if(p.resting&&!phase)go('wait')
  if(!on||on.off)return
  const now=secs();heard={a:shown||heard.b,b:w.time,at:now,gap:min(.3,max(.05,now-heard.at))}
 }
 function rise(){wants=0;phase='';on=null;shot=null;shown=0;root.hidden=true;document.body.classList.remove('asleep')}
 // Asked while the eyes are still closing, it is remembered. A word that is lost
 // on the way is said again.
 function up(){if(phase==='shut'){wants=1;return}if(phase==='wait'||phase==='aloft'){wants=secs()+1.5;{const id=g.p.resting||on?.hold;send(...(/^(inn|farm|ship|bed):/.test(id)?['inn',{op:'up'}]:['hold',{hold:id,op:'up'}]))};if(phase==='wait'){delete g.p.resting;rise()}}}
 // Over the water, with the houses in front of it.
 function frame(){
  if(/^ship:/.test(on?.hold)){
   const s=g.p.ship
   return {x:s.x,z:s.z,y:2,a:s.yaw+.9,r:33,h:{name:s.name}}
  }
  // From an inn, the whole harbour front, and the lights out on the piers.
  if(/^inn:L-?\d+\./.test(on?.hold)){
   const l=lotById(on.hold.slice(4))
   if(!l)return null
   return {x:l.x,z:l.z,y:lotBase(g.shore,l),a:l.yaw,r:30,h:{name:wardAt(l.x,l.z)?.name||'The road'}}
  }
  if(/^inn:/.test(on?.hold)){
   const d=g.townAt?.();if(!d)return null
   const m=d.world(0,-14),o=d.world(0,40);return {x:m.x,z:m.z,y:max(0,g.shore.height(m.x,m.z)),a:Math.atan2(o.x-m.x,o.z-m.z),r:62,h:{name:d.port.name}}
  }
  // From a barn, the yard, and the lamp in the kitchen window.
  if(/^farm:/.test(on?.hold)){
   const f=homeById(g.shore.source||g.shore,on.hold.slice(5));if(!f)return null
   return {x:f.x,z:f.z,y:g.shore.height(f.x,f.z),a:f.a+.5,r:27,h:{name:family(f).name}}
  }
  if(/^bed:/.test(on?.hold)){
   const b=g.w.province.builds?.find(o=>o.id===+on.hold.slice(4));if(!b)return null
   const c=g.shore,name=buildName(g.w.province.builds,b,plans,{ground:(x,z)=>c.height(x,z),wet:(x,z)=>c.height(x,z)<-.45})
   return {x:b.x,z:b.z,y:max(0,b.y),a:(b.r||0)*PI/2+.5,r:24,h:{name}}
  }
  const h=g.w.province.holds?.find(h=>h.id===(on?.hold));if(!h)return null
  const c=g.shore,all=buildsOf(g.w.province,h,c).filter(b=>b.done&&!['wharf','harbour','fishery','beacon'].includes(b.kind)),n=max(1,all.length)
  const x=all.reduce((a,b)=>a+b.x,0)/n||h.x,z=all.reduce((a,b)=>a+b.z,0)/n||h.z,far=all.map(b=>hypot(b.x-x,b.z-z)).sort((a,b)=>a-b),wide=M.clamp((far[floor(far.length*.8)]||8)+17,25,58)
  let best=0,most=-1
  for(let i=0;i<24;i++){const a=i*PI/12;let wet=0;for(const r of [.8,1,1.25,1.6])for(const d of [-.2,0,.2])wet+=c.height(x+sin(a+d)*wide*r,z+cos(a+d)*wide*r)<0;if(wet>most){most=wet;best=a}}
  return {x,z,y:max(0,c.height(x,z)),a:best,r:wide,h}
 }
 function update(dt){
  if(!phase)return
  at+=dt
  const play_=g.mode==='play'&&g.walker||g.mode==='nav'&&/^ship:/.test(g.p.resting);if(!play_&&phase==='wait')return
  root.hidden=false;document.body.classList.add('asleep')
  if(on&&!on.off&&heard){const k=min(1,(secs()-heard.at)/heard.gap);shown=heard.a+(heard.b-heard.a)*k;g.w.time=shown}
  let black=0,line=0
  if(phase==='wait'){black=.62*min(1,at/1.2);line=min(1,at)}
  if(phase==='shut'){black=max(+dark.style.opacity||0,M.smoothstep(at,0,shut));if(at>shut){shot=frame();go(shot?'aloft':'dawn')}}
  if(phase==='aloft'&&wants&&secs()>wants&&!on?.off)up()
  if(phase==='aloft'){black=1-M.smoothstep(at,.05,open);line=M.smoothstep(at,.5,1.6)}
  if(phase==='dawn'){
   black=M.smoothstep(at,0,shut);line=1-black
   if(at>shut){shot=null;go('wake')}
  }
  if(phase==='wake'){
   black=1-M.smoothstep(at,.1,1.5)
   if(at>1.5){const e=early;rise();if(!e)after();return}
  }
  dark.style.opacity=black.toFixed(3);word.style.opacity=line.toFixed(3)
  if(phase==='wait'){
   const up=g.players.filter(p=>p.id!==g.p.id&&!p.resting).map(p=>p.name)
   write(place,'You have turned in');write(time,up.length?'Waiting for '+up.join(' and '):'Good night');write(hint,anyKey());rule.hidden=true
  }else if(on){
   rule.hidden=false;write(place,shot?.h.name||'');write(time,saying(clockOf(shown||g.w.time)));write(hint,on.off?'':'Until '+saying(clockOf(on.till))+'  ·  '+anyKey())
   const k=M.clamp(((shown||g.w.time)-on.from)/(on.till-on.from),0,1);bead.style.left=(k*100).toFixed(1)+'%'
  }
 }
 // Where the lake is seen from while they sleep.
 function pose(camera){
  if(!shot||phase!=='aloft'&&phase!=='dawn')return false
  const {x,z,y,r}=shot,t=phase==='dawn'?shot.t+at:at;if(phase==='aloft')shot.t=at
  const a=shot.a-.5+t*.052,e=1-exp(-t*.16),R=r*(1.32-.2*e),h=r*(.2+.3*e)
  from.set(x+sin(a)*R,0,z+cos(a)*R);from.y=max(g.shore.height(from.x,from.z),0)+3;from.y=max(from.y,y+h)
  look.set(x,y+5.4-3*e,z);camera.near=.4;camera.position.copy(from);camera.lookAt(look);camera.fov=46
  return true
 }
 return {event,hear,update,pose,up,get on(){return !!phase},get aloft(){return !!shot&&(phase==='aloft'||phase==='dawn')},get phase(){return phase}}
}
