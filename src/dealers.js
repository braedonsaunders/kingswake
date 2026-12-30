import {markings} from './webgpu/livingBatches.js'
import {uniform,vec3,mix,smoothstep} from 'three/tsl'
// Talking to whoever sells horses, motors and the flying boat: what stands in
// the yard, what one's own would fetch, and having it brought here.
import {Color,BufferGeometry} from 'three'
import {ride} from './rides.js'
import {dealerById,vacant,offer,coats,paints,bayById,dealerSays as say} from '../shared/dealers.js'
import {repairCost,rebuildCost} from '../shared/floatplane.js'
import {lessonReward,lessonSteps} from '../shared/planeLesson.js'
import {siteById,toLocal} from '../shared/sites.js'
import {machines,worth} from '../shared/transport.js'
import {ours} from '../shared/clans.js'
import {voices,greeting} from '../shared/yardTalk.js'
const {hypot,atan2,sin,cos,abs,PI,min,max}=Math
const takes={livery:['horse','buggy','carriage'],motor:['car'],hangar:['plane']}
const the=name=>name.replace(/^The /,'the ')
export const called=v=>v.name||machines[v.kind].name
export function makeDealers(g,{send,note}){
 const land=()=>g.w.province,bays=d=>d.bays.filter(b=>!vacant(land(),b)).map(b=>offer(land(),b))
 const mine=(clan=false)=>Object.values(land().vehicles||{}).filter(v=>!v.lesson&&(clan?ours(v.owner,g.p):v.owner===g.p.id)&&v.id!==g.walker?.ride&&!g.players.some(p=>p.travel?.ride===v.id))
 const page=(site,mark,text,choices,pick,end='Not today',line,lead)=>g.converse(site,{id:mark.id,face:mark.face,talk:{name:mark.talk.name,voice:dealerById.get(site.id).who,nodes:{page:{text,line,lead,choices,leave:end}}},pick(c){pick(c);return true}},'page')
 const back=(site,mark)=>g.converse(site,mark)
 const far=v=>{const d=hypot(v.x-g.walker.x,v.z-g.walker.z);return d<1000?Math.round(d/10)*10+' m away':(d/1000).toFixed(1)+' km away'}
 function stock(site,mark){
  const d=dealerById.get(site.id),list=bays(d)
  const text=!list.length?'“You have cleaned me out. Come back in half an hour. Something always turns up.”':
   d.kind==='livery'?(list.length===1?'“This is the last one.”':'“These are the ones that will let you.”'):
   d.kind==='motor'?'“They all go. They all stop. It is a question of <i>where</i>.”':
   list.length===1?'“It is the only one there is, so you will not need long to choose.”':'“Take a look off the jetty. Each one has her own temper.”'
  page(site,mark,text,[...list.map(o=>({say:'<b>'+o.name+'</b>'+(o.title?'  ·  '+o.title:o.kind==='horse'?'':'  ·  '+machines[o.kind].name.toLowerCase()),extra:o.cost+' crowns · '+o.say,buy:o})),{say:'Something else.',other:true}],c=>{
   if(c.other)return back(site,mark)
   send('dealer',{op:'buy',at:d.id,id:c.buy.id,name:c.buy.name})
  },undefined,say[!list.length?'empty':d.kind==='livery'?list.length===1?'last':'row':d.kind==='motor'?'motors':list.length===1?'plane':'planes'])
 }
 function lesson(site,mark){
  const d=dealerById.get(site.id),done=!!g.p.planeLessonDone
  const text=done?'“You already have your wings, but the trainer is moored off the slip if you want another turn around the bay.”':
   '“Five things to know: open the throttle, lift off, bank a turn, set her back on the water, and tie up. Take the trainer out on the bay. First clean run pays '+lessonReward+' crowns, and you can skip out at any moment.”'
  page(site,mark,text,[
   {say:'<b>Start flight lesson</b>',extra:done?'Practice run · skippable':'5 short steps · +'+lessonReward+' crowns on completion · skippable',go:true},
   {say:'Something else.',other:true}
  ],c=>c.other?back(site,mark):send('dealer',{op:'lesson',at:d.id}),'Another time')
 }
 function repair(site,mark){
  const d=dealerById.get(site.id),list=mine(true).filter(v=>v.kind==='plane'&&hypot(v.x-d.x,v.z-d.z)<d.r+44)
  if(!list.length)return page(site,mark,'“Bring her up to the jetty and I will look over the boiler and the floats.”',[{say:'I will bring her in.',other:true}],()=>back(site,mark),'Take your leave')
  const work=list.map(v=>({v,cost:repairCost(v)})).filter(o=>o.cost>0)
  if(!work.length)return page(site,mark,'“Tight floats, full boiler, clean linen. Nothing for me to charge you for.”',[{say:'Good to hear.',other:true}],()=>back(site,mark),'Take your leave')
  page(site,mark,'“Full boiler, fresh linen, tight seams. I can have her ready while you stretch your legs.”',[...work.map(({v,cost})=>({say:'<b>'+called(v)+'</b>  ·  '+cost+' crowns',extra:(v.hp<100?'Hull '+Math.round(v.hp)+'% · ':'')+'Fuel '+Math.round(v.fuel??95)+'/240',v:v.id})),{say:'Leave her as she is.',other:true}],c=>c.other?back(site,mark):send('dealer',{op:'repair',at:d.id,id:c.v}))
 }
 function rebuild(site,mark){
  const d=dealerById.get(site.id),list=(land().lostPlanes||[]).filter(o=>o.owner===g.p.id)
  if(!list.length)return page(site,mark,'“You have not left one on the rocks, not that I have heard.”',[{say:'Not yet.',other:true}],()=>back(site,mark),'Take your leave')
  page(site,mark,'“We can lay down a new hull to her old lines and keep her name and colours. Less than buying fresh.”',[...list.map(o=>{const cost=rebuildCost(o);return {say:'<b>'+o.name+'</b>  ·  '+cost+' crowns',extra:(o.look?.paint?o.look.paint+' floatplane · ':'')+'rebuilt to her old lines',id:o.id}}),{say:'Another time.',other:true}],c=>c.other?back(site,mark):send('dealer',{op:'rebuild',at:d.id,id:c.id}))
 }
 function fetch(site,mark){
  const d=dealerById.get(site.id),list=mine(true).filter(v=>(v.kind==='plane')===(d.kind==='hangar')&&hypot(v.x-d.x,v.z-d.z)>d.r+8).sort((a,b)=>hypot(b.x-d.x,b.z-d.z)-hypot(a.x-d.x,a.z-d.z))
  if(!list.length)return page(site,mark,'“It is <i>here</i>. You are looking at it.”',[{say:'So it is.',other:true}],()=>back(site,mark),'Take your leave',say.here)
  page(site,mark,'“Somebody can have it at the '+(d.kind==='hangar'?'jetty':'gate')+' before you have finished your sentence. Three crowns, and I do not ask how it got there.”',[...list.map(v=>({say:'<b>'+called(v)+'</b>',extra:far(v)+' · 3 crowns',v:v.id})),{say:'Leave it where it is.',other:true}],c=>c.other?back(site,mark):send('dealer',{op:'fetch',at:d.id,id:c.v}),undefined,say[d.kind==='hangar'?'jetty':'gate'])
 }
 function sell(site,mark){
  const d=dealerById.get(site.id),kinds=takes[d.kind],list=mine().filter(v=>kinds.includes(v.kind)&&hypot(v.x-d.x,v.z-d.z)<d.r+(d.kind==='hangar'?44:14))
  if(!list.length)return page(site,mark,'“I would have to see it. Bring it into the yard, and I will tell you what is wrong with it.'+(d.kind==='motor'?' A roadster, mind. Nobody here will take a horse.':'')+'”',[{say:'I will bring it.',other:true}],()=>back(site,mark),'Take your leave',say.bring)
  page(site,mark,'“Here is what I will give you for it.”',[...list.map(v=>({say:'<b>'+called(v)+'</b>  ·  for '+worth[v.kind]+' crowns',extra:'You will not get it back for that.',v:v.id})),{say:'I will keep it.',other:true}],c=>c.other?back(site,mark):send('dealer',{op:'sell',at:d.id,id:c.v}))
 }
 for(const [k,f] of Object.entries({stock,lesson,repair,rebuild,fetch,sell}))(g.acts??={})[k]=(site,mark)=>{f(site,mark);return true}
 return {
  greet(site,mark,page){
   const person=voices.get(site.id)
   if(!person||mark.id!=='keeper')return page
   const line=greeting(person,g.p,g.w.time)
   return line?{...page,voice:person.name,text:'“'+line+'”',line}:page
  },
  // Whatever is for sale and being looked at.
  at(){
   const q=g.walker;if(!q)return null
   let best,score=1
   for(const d of dealerById.values()){
    if(abs(d.x-q.x)>42||abs(d.z-q.z)>42||siteById.get(d.id)?.gone)continue
    for(const o of bays(d)){
     const r=hypot(o.x-q.x,o.z-q.z),turn=abs(atan2(sin(atan2(o.x-q.x,q.z-o.z)-q.yaw),cos(atan2(o.x-q.x,q.z-o.z)-q.yaw))),reach=o.kind==='plane'?7.5:o.kind==='horse'?3.6:4.2
     if(r>reach||turn>.8)continue
     const v=r/reach*.5+turn*.5;if(v<score){score=v;best={o,d}}
    }
   }
   return best&&{at:best.o,text:'<b>'+best.o.name+'</b>  ·  '+(best.o.title?best.o.title+'  ·  ':'')+best.o.cost+' crowns · Talk to '+best.d.who,go:()=>note('Talk to '+best.d.who+' at '+best.d.name+'.')}
  },
  event(m){
   const site=siteById.get(m.at),mark=site?.marks[0];if(!mark)return
   if(m.op==='lesson'){
    const step=lessonSteps[m.step]||lessonSteps[0]
    if(m.step===0){g.resume();g.sound?.play('valve',.75)}else g.sound?.play('success',.8)
    note('Flight lesson '+(m.step+1)+'/'+lessonSteps.length+'  ·  '+step.title)
    return
   }
   if(m.op==='lesson-end'){
    if(m.done){
     g.sound?.play(m.reward?'coin':'success',.85)
     note('Flight lesson complete'+(m.reward?'  ·  +'+m.reward+' crowns':''))
     return page(site,mark,m.reward?'“Clean work on the water. You have your wings, and '+m.reward+' crowns for keeping both floats dry.”':'“Clean work on the water. You handle her like you built her.”',[],()=>{},'Thank you')
    }
    g.sound?.play('page',.6)
    note('Flight lesson ended')
    return
   }
   const person=voices.get(site.id),line=person.lines[m.op==='sold'?'sell':m.op==='bought'?'buy':m.op]
   if(m.op==='money'||m.op==='room')return page(site,mark,'“'+line+'” '+m.text,[{say:'Something else.',other:true}],()=>back(site,mark),undefined,line)
   if(m.op==='repaired'){
    g.sound?.play('valve',.8)
    note(m.name+' repaired and fuelled  ·  −'+m.cost+' crowns')
    return page(site,mark,'“Boiler full and floats tight. She is ready when you are.”',[],()=>{},'Thank you')
   }
   if(m.op==='rebuilt'){
    g.sound?.play('coin',.8)
    note(m.name+' rebuilt and moored at the jetty  ·  −'+m.cost+' crowns')
    return page(site,mark,'“Same lines, same name, fresh varnish. She is moored off the jetty.”',[],()=>{},'Thank you')
   }
   if(m.op==='sold'){
    g.sound?.play('coin',.8)
    return page(site,mark,'“'+line+'” Sold '+the(m.name)+' · +'+m.cost+' crowns',[],()=>{},'Thank you',line)
   }
   g.sound?.play(m.op==='bought'?'coin':'page',.8)
   if(m.op==='bought'){
    const plane=m.kind==='plane',horse=m.kind==='horse'
    page(site,mark,'“'+line+'” '+(plane?'“She is tied with <b>one</b> rope. Take it off <i>before</i>.”':horse?'“That is that, then. <b>'+m.name+' will be at the gate.</b> Talk to them. It is only manners.”':'“<b>It will be at the gate.</b> Do look at the road now and then.”'),[],()=>{},'Thank you',say[plane?'rope':horse?'horse':'car'],line)
    note(m.name+(plane?' is at the end of the jetty':' is waiting by the yard gate')+'  ·  −'+m.cost+' crowns')
   }else{g.resume();note(called(m)+(m.kind==='plane'?' is at the end of the jetty':' is waiting by the yard gate')+'  ·  −'+m.cost+' crowns')}
  }
 }
}
// The way out of a stall or a garage to the gate, as it is led.
export function wayOut(id,v){
 const bay=bayById(id),d=bay&&dealerById.get(bay.dealer),s=d&&siteById.get(d.id);if(!s||v.kind==='plane')return null
 const a=toLocal(s,bay.x,bay.z),b=toLocal(s,v.x,v.z),at=(x,z)=>({x:s.x+s.c*x+s.n*z,z:s.z-s.n*x+s.c*z})
 const mid=v.kind==='horse'?[[-3.4,a.z],[-3.4,2.6]]:[[a.x,3.4]]
 return [{x:bay.x,z:bay.z},...mid.map(p=>at(...p)),{x:at(b.x,b.z).x,z:at(b.x,b.z).z}]
}
// Everybody's own colour. A coat keeps the light and dark of the hide, and any
// white on the face; paint goes on wherever the maker had put his green.
export function coated(from,coat){
 const c=from.clone(),[hide,mane]=coats[coat].map(rgb=>uniform(new Color(...rgb)))
 c.defines={...from.defines}
 c.kw={...from.kw,key:'horse coat',markings:markings(hide,mane),colour:({colour})=>{
  const l=colour.dot(vec3(.3,.59,.11)),k=mix(mane.mul(l.mul(22).add(.55)),hide.mul(l.mul(.65/.13).add(.35)),smoothstep(.018,.075,l))
  return mix(k.min(.92),colour,smoothstep(.34,.6,l))
 }}
 return c
}
const washed=new Map(),painted=new Map()
export function dressUp(m,v){
 const look=v.look;if(!look)return
 if(look.coat&&look.coat!=='bay'&&coats[look.coat])m.root.traverse(o=>{
  if(!o.isSkinnedMesh||!/horse/i.test(o.material.name))return
  const key=o.material.uuid+look.coat;let c=washed.get(key)
  if(!c)washed.set(key,c=coated(o.material,look.coat))
  o.material=c
 })
}
// Body paint is part of the roadster texture. Keep the brass and leather.
export function paintCar(root,paint){
 if(!paint||paint==='green'||paints[paint]===undefined)return
 root.traverse(o=>{
  if(!o.isMesh||o.material.name!=='body')return
  const key=o.material.uuid+paint
  if(!painted.has(key)){
   const m=o.material.clone(),colour=uniform(new Color(paints[paint]))
   m.defines={...o.material.defines}
   m.kw={...o.material.kw,key:'car paint',colour:({colour:c})=>{
    const mask=smoothstep(.003,.019,c.g.min(c.b).sub(c.r))
    return mix(c,colour.mul(c.g.div(.06).clamp(.2,1.8)),mask)
   }}
   painted.set(key,m)
  }
  o.material=painted.get(key)
 })
}
// Doped linen and painted hull surfaces of a floatplane, keeping struts, brass and iron.
export function paintPlane(root,paint){
 if(!paint||paint==='cream'||paints[paint]===undefined)return
 root.traverse(o=>{
  if(!o.isMesh||o.material.name!=='body')return
  const key='plane:'+o.material.uuid
  o.planeColour=new Color(paints[paint])
  if(!painted.has(key)){
   const m=o.material.clone(),colour=uniform(o.planeColour).onObjectUpdate(({object})=>object.planeColour)
   m.defines={...o.material.defines}
   m.kw={...o.material.kw,key:'plane paint',colour:({colour:c})=>{
    const l=c.dot(vec3(.3,.59,.11))
    return mix(c,colour.mul(l.div(.48).clamp(.32,1.5)),smoothstep(.16,.28,l).mul(.92))
   }}
   painted.set(key,m)
  }
  o.material=painted.get(key)
 })
}

// The mail can appear anywhere. Use the distant model's own materials and
// attribute layouts, including both passes of its double-sided glass.
export function warmPlane(root){
 const model=ride('plane',copy=>{
  paintPlane(copy,'green')
  const seen=new Set()
  copy.traverse(o=>{
   if(!o.isMesh)return
   if(seen.has(o.material)){o.visible=false;return}
   seen.add(o.material)
   const g=new BufferGeometry()
   for(const [name,a] of Object.entries(o.geometry.attributes))g.setAttribute(name,a)
   g.setIndex(o.geometry.index);g.setDrawRange(0,0)
   o.geometry=g;o.frustumCulled=false
   o.onAfterRender=(r,s,c)=>{if(!c.sunEye&&!r._compilationPromises)o.visible=false}
  })
 })
 return ()=>{
  if(!model.near(100))return false
  root.add(model.root)
  return true
 }
}
