import {pad} from './pad.js'
import {Vector3} from 'three'
import {saddleHorse,temper,bond,earshot,horsePace,horseMood,horseRack,warmStable} from '../shared/saddle.js'
import {driverOf} from '../shared/transport.js'

const {sin,cos,hypot,max,min,round}=Math
export function saddles(g,{send,began,modal,resume,escaped},drawn){
 const hand=new Vector3()
 function open(v){
  const known=v.id===g.p.mount,d=v.together||0
  const mood=horseMood(g.w,v),rack=mood&&horseRack(g.w,g.p,v)
  const action=(op,name,from)=>{resume();send('transport',{op,id:v.id,name,rack:from})}
  const care=known||mood
  const winter=mood?'<p><b>'+mood+' · '+round(100*horsePace(g.w,v))+'% pace</b><br>'+(v.meal>g.w.time?'Fed for the trail. ':'One grain feeds a horse for a day. ')+
   (v.warm>g.w.time?'Warm for the trail.':warmStable(g.w,g.p,v)?'Brush or feed here to warm up.':'Brush beside a fire or at a byre or sheltered sheepfold gate to warm up.')+'</p>':''

  began()
  modal(escaped(v.name||'Saddle horse'),
   '<p>'+temper(v)+'  ·  Bond '+bond(v)+'/100  ·  '+round(d)+' m together</p>'+
   '<p><label>Stable name <input id="horse-name" maxlength="20" autocomplete="off" value="'+escaped(v.name||'')+'"></label> <button id="horse-name-save" class="secondary">'+(known?'Rename':'Make my mount')+'</button></p>'+
   (known?'<p>Call within '+round(earshot(v))+' m. '+(pad.on?'Hold Y and choose Call horse.':'Press Minus or use the wheel.')+' Care and miles together bring a quicker answer.</p>':'<p>Give this horse a name to teach it your whistle. You can still ride your other horses.</p>')+
   winter+(care?'<p><button class="secondary" id="horse-brush">Brush the neck</button> <button class="secondary" id="horse-feed">Feed one grain · '+(g.p.goods.grain||0)+' held</button></p>':'')+
   (rack?.rack>=2&&!(v.meal>g.w.time)?'<button class="secondary" id="horse-rack">Feed from rack · 1 day of '+rack.rack/2+'</button>':'')+
   '<button id="horse-ride" class="action">Ride</button>','At the bridle')
  const el=id=>document.getElementById('horse-'+id),field=el('name')
  el('name-save').onclick=()=>action('nameHorse',field.value)
  field.onkeydown=e=>{if(e.code==='Enter'){e.preventDefault();el('name-save').click()}else if(e.code!=='Escape')e.stopPropagation()}
  if(care){
   if(el('rack'))el('rack').onclick=()=>action('feedHorse',undefined,rack.id)
   el('brush').onclick=()=>{g.stowTool?.();action('brushHorse')}
   el('feed').onclick=()=>action('feedHorse')
  }
  el('ride').onclick=()=>action('take')
 }
 function offer(v,q){
  if(!saddleHorse(v)||v.owner!==g.p.id||driverOf(v,g.players))return
  const x=q.x-v.x,z=q.z-v.z
  if(x*sin(v.yaw)-z*cos(v.yaw)<.48||hypot(x,z)>3.4)return
  const text=(v.id===g.p.mount?'Tend ':'Name or ride ')+escaped(v.name||'your horse')
  return {vehicle:true,text,go:()=>open(v)}
 }
 function stroke(){
  const v=g.w.province.vehicles?.[g.p.mount],q=g.walker
  if(!v||!q||q.ride||g.mode!=='play'||v.grazing||!(v.nuzzle>g.w.time)||hypot(v.x-q.x,v.z-q.z)>3.55)return
  const b=drawn.get(v.id)?.animal
  if(!b?.mesh.visible)return
  const t=3.2+g.w.time-v.nuzzle,k=min(1,t*3,(3.2-t)*3),back=.5-.5*cos(t*5.3)
  b.bones.head.localToWorld(hand.set(.055,.079,-.1+.24*back))
  return {point:hand,k:max(0,k),back,lift:0}
 }
 return {offer,stroke}
}
