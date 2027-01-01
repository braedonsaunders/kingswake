import {iceMargin} from '../shared/ice.js'
import {byRoad} from '../shared/marches.js'
import {prisonerPoint} from '../shared/campLife.js'
import {spread} from './woodlandColour.js'
import {Mason} from './portsMason.js'
import {Vector3} from 'three'
import {gifts,dens,stakes,awake,cut,wall,wildGround} from '../shared/greatBeasts.js'
import {bump,PRI,isCurtain} from './streamQueue.js'
import {beast} from './beasts.js'

const {sin,cos,min,max,hypot,atan2,PI}=Math
export function approachDens(q){
 for(const [kind,a] of Object.entries(dens))if(hypot(q.x-a.x,q.z-a.z)<620&&(!a.deep||!isCurtain())){
  for(const k of a.pack?[kind,'wolf']:[a.kind||kind]){
   const p=beast(k==='barkback'?'quarrywarden':k)
   if(!p.ready)bump('beast:'+(k==='barkback'?'quarrywarden':k),PRI.FIRST)
  }
 }
}
export function callWood(g,a,e,q){
 if(a.body.bones?.arm1&&e.kind!=='entling'&&Math.hypot(e.x-q.x,e.z-q.z)<42){
  if(e.speed&&g.clock>(a.tread||0)){
   const tree=dens[e.den]?.mark
   a.tread=g.clock+(tree?2.57:1.19)*e.scale/e.speed
   if(tree){
    g.sound.emit('fall',{at:e,rate:.48,v:.63,delay:.12})
    g.shake?.(.17*max(0,1-Math.hypot(e.x-q.x,e.z-q.z)/30))
   }
   g.sound.emit('stomp',{at:e,rate:.65,v:1.4})
   if(e.kind==='quarrywarden')g.sound.emit('block',{at:e,rate:.6,v:.46,delay:.18})
  }
  if(e.split&&e.split!==a.split){a.split=e.split;if(g.w.time-e.split<.6)g.sound.emit('fall',{at:e,rate:1.28,v:1.1})}
 }
 if(e.call&&a.callAt!==e.call&&g.w.time-e.call<1&&hypot(e.x-q.x,e.z-q.z)<70){
  a.callAt=e.call
  const sound=g.sound,k=dens[e.den].voice
  sound.emit(k,{at:e,rate:.68,v:1.8})
  if(k==='wolf')for(const [delay,pan,rate] of [[.74,-.8,1.05],[1.22,.72,.89],[2.1,-.3,1.24]]){
   sound.emit(k,{delay,pan,rate,v:.74})
  }
 }
}

// A breath caught in the throat. Two sliding resonances beat against one
// another as the sound of the shore drops away.
function wake(sound){
 const c=sound.ctx
 if(!sound.world||c?.state!=='running')return
 const now=c.currentTime,world=sound.world.gain
 world.setTargetAtTime(.11,now,.062)
 world.setTargetAtTime(1,now+1.16,.54)
 for(const f of [66,71,296]){
  const o=c.createOscillator(),v=c.createGain()
  o.frequency.setValueAtTime(f*1.9,now)
  o.frequency.exponentialRampToValueAtTime(f,now+.32)
  o.frequency.exponentialRampToValueAtTime(43,now+2.5)
  v.gain.setValueAtTime(0,now)
  v.gain.linearRampToValueAtTime(f>200?.032:.13,now+.16)
  v.gain.exponentialRampToValueAtTime(.0001,now+2.45)
  o.connect(v);v.connect(sound.ui);o.start();o.stop(now+2.5)
 }
}

export function oldBlood(g,send,chart){
 let start,again,held=false,last=0,sample=0,chosen
 const point=new Vector3(),trails=new Map(),thin=[]
 let iceAt=0
 function up(){
  if(start==null)return
  if(held)send('blood',{hold:false})
  else if(g.p.blood==='packscent'&&g.mode==='play')send('blood',{howl:true})
  start=null;held=false
 }
 function cycle(){
  const p=g.p,all=Object.keys(gifts).filter(k=>p.gifts?.[k])
  if(!all.length)return
  const key=all[(all.indexOf(p.blood)+1)%all.length]
  if(key!==p.blood)send('blood',{choose:key})
  return gifts[key].name+' · '+gifts[key].line
 }
 function update(keys){
  const p=g.p,t=g.w.time
  if(!p.blood)return
  if(!['play','nav'].includes(g.mode)||!keys.has('Comma'))up()
  else if(start==null){start=g.clock;again=start+.18}
  else if(g.clock>=again){send('blood',{hold:true});again=g.clock+.42;held=true}
  const at=p.gifts?.[p.blood]?.at
  if(at&&at!==last&&t-at<2){wake(g.sound);last=at}
  // Remember the last few seconds even before the hunter raises their head.
  if(chosen!==p.blood){trails.clear();chosen=p.blood;sample=0}
  const scent=chosen==='packscent',q=g.walker
  if(!q||!scent&&!awake(p,'beastward',t)){trails.clear();return}
  if(t<sample&&sample-t<.3)return
  sample=t+(p.untilBlood>t?.08:.25)
  function follow(id,at,color,prints){
   if(!at||hypot(at.x-q.x,at.z-q.z)>65)return
   let line=trails.get(id)
   if(!line){
    trails.set(id,line={color,steps:[]})
    if(scent&&prints?.length){
     const steps=prints.slice(-12)
     for(const [i,b] of steps.entries())line.steps.push({x:b.x,y:chart().height(b.x,b.z),z:b.z,t:t-(steps.length-i)*.55})
    }
   }
   const l=line.steps,prev=l.at(-1)
   if(!prev||hypot(at.x-prev.x,at.z-prev.z)>.64){
    if(!scent||prev&&hypot(at.x-prev.x,at.z-prev.z)>7)l.length=0
    l.push({x:at.x,y:at.y??chart().height(at.x,at.z),z:at.z,t})
    if(l.length>36)l.shift()
   }else prev.t=t
  }
  for(const [id,a] of g.wild?.live||[])if(!a.fowl)follow(id,a.at,'#f5d493',a.prints)
  if(scent){
   for(const e of g.w.province.enemies)if(e.hp>0&&!e.contact&&!e.beast&&!e.surrendered)follow(e.id,e,'#fd8161')
   for(const o of g.players)if(o.id!==p.id&&o.down)follow('fallen'+o.id,o.travel,'#a6ecdf')
   for(const e of Object.values(g.w.province.jobs?.escorts||{}))follow(e.id,e,'#a6ecdf')
   for(const [id,state] of Object.entries(g.w.province.encounters||{})){
    if(state.spawned&&!state.retired&&!state.freed)follow('camp'+id,prisonerPoint(byRoad.get(id)),'#a6ecdf')
   }
   const goal=g.jobs?.guide()?.spot.target
   if(goal?.personKey)follow(goal.personKey,goal,'#a6ecdf')
  }
  for(const [id,l] of trails)if(t-l.steps.at(-1).t>10)trails.delete(id)
 }
 function draw(ctx,camera,text,leader){
  const {p,w}=g,t=w.time,x=innerWidth*.5,y=innerHeight
  const foot=y*.96-min(64,max(38,x*.085))-45
  if(leader&&dens[leader.den]?.gift){
   const a=leader,h=a.hp/a.maxHp
   const line=a.kind==='quarrywarden'?(a.dry>t?'Dry moss':'Wet moss')+'  ·  '+(4-(a.plates||0))+' plates':a.caught>t?a.den==='ironjaw'?'Stranded':'Antlers caught':a.call+1.9>t?'Calling the pack':a.open>t?'Exposed':h>.95?'Unhurt':h>.66?'Blood drawn':h>.31?'Wounded':'Failing'
   text(a.name+'   ·   '+line,x,foot,'#edd9b6',18)
  }
  if(!p.blood)return
  const age=t-p.gifts[p.blood].at
  if(age>=0&&age<3.2){
   const k=sin(PI*Math.sqrt(age/3.2))
   ctx.save()
   const iris=ctx.createRadialGradient(x,y*.5,0,x,y*.5,x*1.18)
   iris.addColorStop(0,'#161a1f25');iris.addColorStop(.57,'#47190566');iris.addColorStop(1,'#050a0e')
   ctx.globalAlpha=k;ctx.fillStyle=iris;ctx.fillRect(0,0,2*x,y)
   ctx.font='italic 28px Georgia';ctx.textAlign='center';ctx.fillStyle='#ffe7ae'
   ctx.fillText(gifts[p.blood].name,x,y*.34)
   ctx.restore()
  }
  if(p.untilBlood>t||p.breath<99||held){
   text(gifts[p.blood].name+'  ·  Breath '+Math.ceil(p.breath)+(p.blood==='packscent'&&p.howl>t?'  ·  Howl in '+Math.ceil(p.howl-t)+'s':''),x,leader?foot-21:foot,'#eec78d',15)
  }
  if(awake(p,'deepcurrent',t)&&g.walker){
   const q=g.walker
   ctx.save();ctx.fillStyle='#8be3f5';ctx.globalAlpha=.8
   if(t>=iceAt||iceAt-t>.25){
    iceAt=t+.24;thin.length=0
    for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
     const u=3*(Math.round(q.x/3)+i),v=3*(Math.round(q.z/3)+j)
     const margin=iceMargin(chart(),u,v)
     if(margin>=-.07&&margin<=.085)thin.push([u,v])
    }
   }
   for(const [u,v] of thin){
    point.set(u,.13,v).project(camera)
    if(point.z>=0&&point.z<=1)ctx.fillRect((point.x+1)*x-4,(1-point.y)*y*.5,8,2)
   }
   ctx.restore()
  }
  if(!g.walker||!awake(p,'packscent',t)&&!awake(p,'beastward',t))return
  ctx.save()
  for(const {steps,color} of trails.values()){
   ctx.fillStyle=ctx.shadowColor=ctx.strokeStyle=color;ctx.shadowBlur=6
   let prev
   for(const b of steps){
    const age=t-b.t
    if(age>10)continue
    point.set(b.x,b.y+.095,b.z).project(camera)
    if(point.z>1||point.z<0){prev=null;continue}
    const u=(point.x+1)*x,v=(1-point.y)*y*.5
    ctx.globalAlpha=.78*(1-age/10)
    if(prev){ctx.beginPath();ctx.moveTo(...prev);ctx.lineTo(u,v);ctx.lineWidth=1.3;ctx.stroke()}
    prev=[u,v]
    ctx.beginPath();ctx.arc(u,v,1.8,0,2*PI);ctx.fill()
   }
   const b=steps.at(-1),a=atan2(b.x-g.walker.x,g.walker.z-b.z)-g.walker.yaw
   ctx.globalAlpha=.65;ctx.beginPath();ctx.arc(x+sin(a)*82,y*.5-cos(a)*82,2,0,2*PI);ctx.fill()
  }
  ctx.restore()
 }
 return {update,up,draw,cycle}
}

// The former watch on the burnt shore. Each panel falls about its own
// foot, leaving the ragged stumps in the ash until the timber grows back.
export function burntWatch(root,chart,palette){
 let panels
 const {x,z}=dens.irontusk
 function raise(){
  const ground=new Mason()
  const base=chart.height(x,z),height=(i,j)=>chart.height(x+i,z+j)-base
  for(let i=0;i<52;i++){
   const u=7.3*sin(i*82),v=6.6*cos(i*65),a=i*17.51,r=.023+.036*(1+sin(i*13)),l=r*(4+sin(i*63)*2)
   const marks=[]
   for(const f of [-1,0,1]){
    const x=u+f*l*cos(a),z=v+f*l*sin(a)
    marks.push([x,height(x,z)+r*.46+.058,z])
   }
   ground.tube('oak',i%4?0x221f1e:0x706655,marks,t=>t===1?r*.49:r,5)
  }
  for(let i=-9;i<9;i++)for(let j=-8;j<8;j++){
   const d=hypot(i,j)+1.6*sin(i*4+j*9)
   if(d>8)continue
   const at=(u,v)=>{
    const s=u+.22*sin(v*8+u*11),t=v+.21*sin(u*17-v*14)
    return [s,height(s,t)+.033,t]
   }
   ground.face('rock',d>6?0x53483c:0x322c29,at(i,j),at(i,j+1),at(i+1,j+1),at(i+1,j),.83+.14*sin(i*j))
  }
  panels=stakes.map(({x:u,z:v,id},j)=>{
   const m=new Mason(),y=chart.height(u,v)
   for(let i=0;i<14;i++){
    const a=(i-6.5)*.28,b=.054*sin(i*115+j),h=1.54+.21*cos(i*455+j)+.42*sin(i*.31+j*9)
    const foot=chart.height(u+a,v)-y
    m.tube('oak',i%3?0x473931:0x342b26,[[a,foot-.065,b],[a,h,b],[a+.084*sin(i*22),h+.26,b-.03]],t=>t===1?.006:.145,7,p=>min(1,.46+p[1]*.32))
    ground.tube('oak',0x28201c,[[u+a-x,foot+y-base-.18,v-z+b],[u+a-x,foot+y-base+.18+.075*sin(i),v-z+b]],.142,6)
   }
   for(const h of [.46,1.1]){
    m.box('oak',0x604b37,0,h,.178,4,.15,.125)
    for(const i of [-1.64,-.48,.67,1.63])for(let j=-1;j<=1;j++){
     const a=i+.038*j
     m.tube('oak',0x9e835d,[[a-.04,h-.15,.086],[a,h-.07,.254],[a+.035,h+.09,.254],[a+.04,h+.165,.076]],.021,4)
    }
   }
   const group=m.finish(palette)
   group.position.set(u,y,v)
   root.add(group)
   return {group,id}
  })
  const ash=ground.finish(palette)
  ash.position.set(x,base,z);root.add(ash)
 }
 return (q,v,now)=>{
  const near=hypot(q.x-x,q.z-z)<180
  if(!panels&&near)raise()
  for(const {group,id} of panels||[]){
   const at=v.felled[id]
   const fall=at?min(1,max(0,(now-at+600)*1.7)):0
   group.visible=near
   group.rotation.x=fall*fall*1.49
  }
 }
}

// The courses are cut from the pink cliff. The top and bottom edges
// follow different fractures. Hinges are on the lip nearest the floor.
export function quarryFace(root,chart,palette){
 let slabs,stones
 function block(n,w,h,d){
  const m=new Mason(),c=[0xedc7b9,0xe5bbaf,0xf1cbbe,0xeab9ad][n%4]
  let last
  for(const [j,y] of (h>3?[-.12,.15,.49,.5,.52,.85,1]:[-.12,.19,.81,1]).entries()){
   const ring=Array.from({length:9},(_,i)=>{
    const a=(i+n*.16)*2*PI/9,r=(j===0||y===1?.81:y===.5?.64:1)*(.98+.073*sin(i*37+j*13+n))
    return [r*w*sin(a),h*y+.21*cos(i*22+n*17)+.51*sin(n*33+i)*y,r*d*cos(a)]
   })
   for(let i=0;i<9;i++){
    const k=(i+1)%9
    if(j)m.face('rock',c,last[i],last[k],ring[k],ring[i],.78+.18*sin(31*i+n))
    if(y===1)m.face('rock',c,ring[i],ring[k],[0,h,0])
    if(!j)m.face('rock',c,ring[k],ring[i],[0,0,0])
   }
   last=ring
  }
  if(h>3){
   // Broken half-round holes from the wedges along the upper edge.
   for(const z of [-.54,-.12,.29]){
    const x=w*(.77+.04*sin(n*19+z))
    m.tube('rock',0x453932,[[x-.19,h*.96,z],[x-.026,h*.89,z],[x+.18,h*.72,z+.038]],()=>.071,6)
   }
  }
  const g=m.finish(palette)
  root.add(g);return g
 }
 return (q,v,now)=>{
  const d=hypot(q.x-wall.x,q.z-wall.z)
  if(!slabs&&d<440){
   slabs=Array.from({length:5},(_,i)=>block(i,2.1,4.95+1.08*cos(14*i),1.33))
   stones=Array.from({length:11},(_,i)=>block(i,1.22,2,1.23))
  }
  if(!slabs)return
  const visible=d<215&&wildGround(v,cut),state=v.quarry,e=v.tracks?.['den:quarrywarden/0']
  const falling=e?.wind&&e.move==='rockfall',remain=e?.wind-now
  for(const [i,g] of slabs.entries()){
   const drop=state?.fell?1:falling?smoothFall(1-remain/1.6):0
   g.visible=visible&&drop<1
   if(!g.visible)continue
   g.position.set(wall.x-1.14-.44*(i-2)+.28*sin(i*71),6.72,wall.z+(i-2)*2.2)
   g.rotation.z=-1.55*drop-.032*sin(35*i)-(falling?.035*sin(now*21):0)
  }
  for(const [i,g] of stones.entries()){
   const b=state?.blocks[i],flying=i===10&&e?.wind&&e.move==='heave'
   const loose=!state?.fell&&!falling&&(i===0||i===1)&&!b&&!(e?.wind&&e.move==='heave'&&i===state.blocks.length)
   g.visible=visible&&!!(b||flying||loose)
   if(!g.visible)continue
   if(loose){g.position.set(wall.x+1.11,8.48,wall.z+(i?1.23:-1.23));g.rotation.set(.11,.2,-.12);continue}
   if(b){g.position.set(b.x,b.y,b.z);g.rotation.set(0,i*63,0);continue}
   const u=max(0,min(1,(2.65-remain)*.82)),f=max(0,min(1,1-remain/1.24))
   const x=wall.x+1.11+(e.x-wall.x-1.11)*u,z=wall.z+(state.blocks.length?1.23:-1.23)*(1-u)+(e.z-wall.z-1.16)*u
   g.position.set(x+((e.aim?.x??x)-x)*f, e.y+2.2+1.3*u+4*sin(f*PI)+((e.aim?.y??e.y)-e.y-3.5)*f,z+((e.aim?.z??z)-z)*f)
   g.rotation.z=2*PI*f
  }
 }
}
const smoothFall=t=>max(0,min(1,t))**2

export function lichen(n,palette){
 const m=new Mason()
 for(const y of [1.36,1.62]){
  const path=Array.from({length:25},(_,j)=>{
   const a=j*PI/12,r=n.radius*spread(n)*(1.04-.068*y/n.s)+.009*sin(3*a)
   return [r*cos(a),y+.039*sin(3*a)+.018*cos(7*a),r*sin(a)]
  })
  m.tube('moss',0xffca56,path,t=>.042+.013*sin(87*t),6)
 }
 const group=m.finish(palette)
 group.position.set(n.x,n.y,n.z)
 return group
}
