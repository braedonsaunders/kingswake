import {newGround} from './newGround.js'
import {dispose} from './boatwright.js'
import {inThread} from '../shared/wingHunts.js'
import {onShell} from '../shared/longCarry.js'
import {pad} from './pad.js'
import {summitWind} from '../shared/grove.js'
import {iceMargin} from '../shared/ice.js'
import {teams,watchPosts} from '../shared/warAnimals.js'
import {sites} from '../shared/sites.js'
import {byRoad,hideouts} from '../shared/marches.js'
import {prisonerPoint} from '../shared/campLife.js'
import {spread} from './woodlandColour.js'
import {Mason} from './portsMason.js'
import {Vector3} from 'three'
import {will} from '../shared/will.js'
import {seeded} from '../shared/rules.js'
import {greatBlows,gifts,giftHint,knowsGift,dens,stakes,stockade,wildGround,awake} from '../shared/greatBeasts.js'
import {bump,PRI,isCurtain} from './streamQueue.js'
import {beast} from './beasts.js'

const {sin,cos,min,max,hypot,atan2,PI}=Math
// An escort can already be on watch when the curtain lifts.
const watchSkins={osprey:'eaglefly',eagle:'eaglefly',raven:'ravenfly',peregrine:'ravenfly',dog:'wolf',deer:'buck'}
const posts=[...hideouts,...sites].filter(c=>watchPosts[c.id])
export function approachDens(q){
 for(const post of posts)if(hypot(q.x-post.x,q.z-post.z)<620){
  const {kind}=teams[watchPosts[post.id]],skin=watchSkins[kind]||kind
  if(!beast(skin).ready)bump('beast:'+skin,PRI.FIRST)
 }
 for(const [kind,a] of Object.entries(dens))if(!a.ice&&(!a.work||a.kind)&&hypot(q.x-a.x,q.z-a.z)<(kind==='galebreaker'?3900:620)&&(!a.deep||!isCurtain())){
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

function windSign(g,e,chart){
 const q=g.walker,t=g.w.time
 if(q&&e.untilWind>t){
  if(e.fromWind>t+.8)return 'Wings rising'
  if(!summitWind(g.w.province,chart,q,t,true))return 'In the lee'
  const a=e.windYaw-q.yaw
  if(e.fromWind>t)return 'Brace or get behind rock'
  return cos(a)>.65?'Wind behind · jump':cos(a)<-.65?'Headwind · hold your shot':sin(a)>0?'Wind to the right':'Wind to the left'
 }
 return e.pinned?'Grounded':e.phase==='fly'?'Watch the talons':'Aim for the sail'
}

export function oldBlood(g,send,chart){
 let start,again,held=false,last=0,sample=0,chosen,onPad=false
 const point=new Vector3(),trails=new Map(),thin=[]
 let iceAt=0
 const calming=()=>g.p.blood==='windcall'&&start!=null&&g.clock-start>=.45
 function up(pressed=false){
  // A short press can begin and end between draws.
  if(start==null&&(!pressed||!g.p?.blood))return
  if(!held&&gifts[g.p.blood]?.tap&&['play','nav'].includes(g.mode))send('blood',calming()?{tap:true,calm:true}:{tap:true})
  else if(held)send('blood',{hold:false})
  else if(g.p.blood==='packscent'&&g.mode==='play')send('blood',{howl:true})
  start=null;held=false
 }
 function cycle(){
  const p=g.p,all=Object.keys(gifts).filter(k=>knowsGift(p,k))
  if(!all.length)return
  const key=all[(all.indexOf(p.blood)+1)%all.length]
  if(key!==p.blood)send('blood',{choose:key})
  return gifts[key].name+' · '+(p.gifts?.[key]?.stone||giftHint(p,key))
 }
 function update(keys){
  const p=g.p,t=g.w.time
  if(!p.blood)return
  const released=onPad&&(!pad.on||!pad.down(5))
  if(released)onPad=false
  if(!['play','nav'].includes(g.mode)||!keys.has('Comma')&&!onPad)up(released)
  else if(start==null){start=g.clock;again=start+.18}
  else if(!gifts[p.blood]?.tap&&g.clock>=again){send('blood',{hold:true});again=g.clock+.42;held=true}
  const at=p.gifts?.[p.blood]?.at
  if(at&&at!==last&&t-at<2){wake(g.sound);last=at}
  // Remember the last few seconds even before the hunter raises their head.
  if(chosen!==p.blood){trails.clear();chosen=p.blood;sample=0}
  const veil=awake(p,'veilsight',t),scent=chosen==='packscent'||veil,q=g.walker
  if(!q||!scent&&!awake(p,'beastward',t)){trails.clear();return}
  if(t<sample&&sample-t<.3)return
  sample=t+(p.untilBlood>t?.08:.25)
  function follow(id,at,color,prints){
   if(!at||hypot(at.x-q.x,at.z-q.z)>(veil?60:65))return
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
   const a=leader,h=a.hp/a.maxHp,phase=dens[a.den].phases?.[a.stage]
   const open=a.open>t&&!(a.rolled>t)
   let line=phase|| (h===1?'Unhurt':h>.66?'Blood drawn':h>.31?'Wounded':'Failing')
   if(a.den==='reddrummer'||a.den==='lasthatch'){
    if(open)line=a.den==='reddrummer'?'Strike the red breast':'Strike under the wing'
    else if(a.shed)line='Watch the ash'
    else if(a.wind&&a.aim&&a.stage&&a.den==='lasthatch'&&(g.walker||p.travel)){
     line=a.aim.still>t?'Wind turning':inThread(a.aim,g.walker||p.travel)?'Step between the threads':'Clear of the threads'
    }else if(a.wind)line=greatBlows[a.move].label
   }
   else if(a.den==='longcarry'){
    if(a.wind)line=({bill:'Beak · Step sideways',gunwale:'Broadside · Back away or climb',painter:'Cut the rope or step clear'})[a.move]
    else if(open)line=a.move==='painter'&&a.swung===(a.secondBow||a.loose)?'Bow loose · Strike under the rim':'Strike the red wool'
    else if(a.stage===1&&a.crossing<8)line=g.walker&&onShell(a,g.walker)?'Wait for the rope to pull tight':'Up the tail · Cut the rope'
   }
   else if(a.den==='borrower'){
    if(open)line='White throat · Shoot'
    else if(a.stage===1)line='Climb high · Aim beneath the folds'
    else if(a.echo)line='Your '+({fire:'fire',bolt:'bolt',frost:'frost'}[a.echo.kind]||(a.echo.melee?'blade':'arrow'))+' · Step clear'
    else if(a.wind)line='Step off the shadow · Cast Light'
   }
   else if(a.gale>t)line='Ice splitting'
   else if(a.den==='galebreaker'&&(a.untilWind>t||!a.pinned))line=windSign(g,a,chart())
   else if(a.caught>t)line=a.den==='ironjaw'?'Stranded':a.den==='cinderback'?'Spear set':'Antlers caught'
   else if(a.kind==='hollowking'&&a.move==='tines'&&a.wind)line='Step inside the rack'
   else if(a.den==='redthroat'&&a.call+1.85>t)line='Calling the pack'
   else if(a.open>t&&dens[a.den].water)line=(open?'Exposed':'Turning')+' · Harpoon [’]'
   else if(open)line='Exposed · Strike'
   else if(a.kind==='pineweaver')line=a.burn?'Burning silk':a.stage===1?'In the boughs':'On the ground'
   else if(a.den==='sedgemaw')line=['The moving shore','The lanes','Open mud'][a.stage]
   else if(a.kind==='quarrywarden'||a.den==='cinderback'&&a.cooled>t){
    line=(a.cooled>t?'Steaming':a.dry>t?'Dry moss':'Wet moss')+'  ·  '+(4-(a.plates||0))+' plates'
   }
   text(a.name+'   ·   '+line,x,foot,'#edd9b6',18)
   // Keep the hit visible even when the body is below the waves.
   const width=min(246,x*1.3),left=x-width/2
   ctx.fillStyle='#1d1814'
   ctx.fillRect(left-1,foot+5,width+2,6)
   ctx.fillStyle=a.flash>t?'#ffe3ba':open?'#b0c997':'#bf5941'
   ctx.fillRect(left,foot+6,width*h,4)
   if(phase){
    ctx.fillStyle='#1d1814'
    for(const at of [.31,.66])ctx.fillRect(left+width*at,foot+6,2,4)
   }
  }
  const q=p.travel
  if(q?.bound>t)text(q.hung?'Strike to cut free':'Held by roots',x,y*.59,'#f8d8ac',19)
  else if(q?.cord>t)text('Silk · Cut low or use fire',x,y*.59,'#f8d8ac',17)
  if(!p.blood)return
  const age=t-p.gifts?.[p.blood]?.at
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
  const pool=will(p)
  const easing=calming()&&(g.mode==='nav'||q?.ride||q?.aboard)
  if(easing||p.untilBlood>t||pool.now<pool.max||held||p.howl>t||p.nextGift>t){
   const until=gifts[p.blood]?.burst?p.untilBlood:0
   const ready=gifts[p.blood]?.burst?p.nextGift:(gifts[p.blood]?.tap||p.blood==='packscent')&&p.howl
   text((p.note?(pad.on?'Aim · Hold Y, tap RB to release':'Aim · Comma to release'):(easing?'Release to calm':gifts[p.blood].name))+(until>t?'  ·  '+Math.ceil(until-t)+'s':ready>t?'  ·  Ready in '+Math.ceil(ready-t)+'s':''),x,leader?foot-21:foot,'#eec78d',15)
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
  if(!g.walker||!awake(p,'veilsight',t)&&!awake(p,'packscent',t)&&!awake(p,'beastward',t))return
  ctx.save()
  for(const {steps,color} of trails.values()){
   ctx.fillStyle=ctx.shadowColor=ctx.strokeStyle=color;ctx.shadowBlur=6
   let prev
   for(const b of steps){
    const age=t-b.t
    if(age>10||chosen==='veilsight'&&hypot(b.x-g.walker.x,b.z-g.walker.z)>60)continue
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
 return {update,up,draw,cycle,usePad(){onPad=true}}
}

// The former watch on the burnt shore. Each panel falls about its own
// foot, leaving the ragged stumps in the ash until the timber grows back.
export function burntWatch(root,chart,palette){
 const came=newGround((chart.source||chart).country,180,700)
 let under
 const watches=[camp(dens.irontusk,stakes),camp(dens.cinderback,stockade),litter,
  relic(dens.quarrywarden,face),relic(dens.pineweaver,spring),
  relic(dens.ironjaw,mould,15390,-1333)]
 function mould(b,h){
  const oak=0x453624,green=0x477471
  const rail=z=>Array.from({length:11},(_,i)=>{
   const x=(i-5)*.72
   return [x,h(x,0)+.21,z+.022*sin(i*4)]
  })
  for(const z of [-.51,.49])b.tube('brass',green,rail(z),.061,7)
  for(let i=-5;i<=5;i++){
   const x=i*.72,y=h(x,0)
   const a=b.at(x,y,0,.035*sin(8*i))
   const tip=.72+.38*sin(21*i)
   a.tube('oak',oak,[[0,tip,-1.33],[0,-.21,-.81],[0,-.21,.85],[.11,.62,1.14]],.086,7)
   a.box('granite',0x554f48,0,.106,0,.708,.33,1.02)
   a.box('brass',green,0,.276,0,.626,.12,.91)
   const die=a.at(0,.343,.11)
   // The little hammer that fits where a tooth was bitten away.
   if(i===1){
    die.box('plain',0x243b39,0,0,0,.46,.035,.62)
    die.beam('brass',0xd8b47a,[-.07,.029,-.18],[.05,.029,.103],.051)
    die.beam('brass',0xd8b47a,[-.09,.029,.173],[.18,.029,.069],.096)
   }else{
    for(const side of [-1,1])for(let j=0;j<9;j++){
     const section=k=>{
      const u=k/9
      return [side*(.268-.077*u),.315*sin(u*PI),.296-.59*u]
     }
     const q=section(j),r=section(j+1)
     const face=[q,r,[r[0],0,r[2]],[q[0],0,q[2]]]
     die.face('brass',green,...(side>0?face.reverse():face))
     if(side>0)die.face('brass',j===4?0xd8b47a:0x998263,q,r,[-r[0],r[1],r[2]],[-q[0],q[1],q[2]])
    }
   }
   for(const sign of [-1,1])a.round('brass',0xb69753,sign*.214,.337,-.36,.033,.03,.025,7)
  }
 }
 function relic(den,build,x=den.x+14,z=den.z){
  let object
  return (q,v)=>{
   const near=hypot(q.x-x,q.z-z)<80&&wildGround(v,den)
   if(object&&under?.(x-12,z-12,24)){dispose(object);object=null}
   if(!object&&near){
    const b=new Mason(),y=chart.height(x,z)
    build(b,(a,c)=>chart.height(x+a,z+c)-y)
    object=b.finish(palette);object.position.set(x,y,z);root.add(object)
   }
   if(object)object.visible=near
  }
 }
 function face(b){
  const q=b.at(0,0,0,PI/2)
  q.round('rock',0x636161,0,.16,-.38,1.16,1.21,.47,13)
  q.box('granite',0x958b76,0,.08,-.21,1.35,1.1,.23)
  for(let i=-1;i<2;i++){
   const x=i*.21
   q.round('plain',0x564537,x,.62,.018,.111,.28,.031,13)
   q.round('plain',0x514539,x,.315,.018,.101,.079,.028,10)
  }
  q.tube('brass',0x514238,[[0,.76,.01],[0,.76,.22]],.033,8)
  q.round('brass',0xc39c5d,0,.76,.22,.071,.071,.03,10)
 }
 function spring(b,h){
  b.round('glass',0x234353,0,.049,0,1.63,.063,1.19,19)
  for(let i=0;i<27;i++){
   const x=1.49*sin(i*2.43),z=1.11*cos(i*2.43)
   b.round('rock',i%3?0x494039:0x53604b,x,h(x,z)-.032,z,.24,.19,.24,8)
  }
  for(const z of [-1,1])b.beam('oak',0x4d3926,[0,-.27,z],[.07,1.06,z],.09)
  for(let j=0;j<3;j++)b.cord([[-.04,.44+j*.24,-1],[.13,.32+j*.21,0],[-.04,.44+j*.24,1]],.018,0xdfd9b6)
 }
 let sling
 function litter(q,v){
  const {x,z}=dens.galebreaker
  const near=hypot(q.x-x,q.z-z)<95&&wildGround(v,dens.galebreaker)
  if(sling&&under?.(x-3,z-3,6)){dispose(sling);sling=null}
  if(!sling&&near){
   const b=new Mason(),base=chart.height(x,z)
   for(const s of [-1,1]){
    const u=s*.36
    const pole=[-1.38,-.94,0,.94,1.38].map(d=>[u,chart.height(x+u,z+d)-base+.21,d])
    b.tube('oak',0x724521,pole,.045,9)
    for(const j of [1,3]){
     const [a,y,d]=pole[j]
     b.tube('brass',0xc59756,[[a,y-.01,d-.11],[a,y-.03,d],[a,y-.01,d+.11]],.037,10)
    }
    b.beam('canvas',0xcdba91,[-.36,pole[1][1],-.94],[.36,pole[1][1],-.94],.05)
    for(let i=1;i<=2;i++){
     const a=pole[i],c=pole[i+1]
     b.face('canvas',0xb99e76,a,[0,a[1]-.11,a[2]],[0,c[1]-.11,c[2]],c)
     b.face('canvas',0xb99e76,c,[0,c[1]-.11,c[2]],[0,a[1]-.11,a[2]],a)
    }
   }
   sling=b.finish(palette);sling.position.set(x,base,z);root.add(sling)
  }
  if(sling)sling.visible=near
 }
 return (...args)=>{under=came();for(const watch of watches)watch(...args)}
 function camp({x,z},timber){
 let panels,ash,spear
 const burn=timber===stockade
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
  if(burn){
   const random=seeded(110)
   for(let i=0;i<38;i++){
    const a=i*2.4,d=10+random()*13,u=d*sin(a),v=d*cos(a),y=height(u,v)
    const h=i%3?.45+random()*1.25:4+random()*6,r=.19+.21*random()
    ground.tube('oak',0x251f1d,[[u,y-.47,v],[u+.03,y+.32,v],[u-.09,y+h*.7,v],[u+.14,y+h,v]],t=>r*(1.18-.72*t),8)
    for(let j=0;j<6;j++){
     const dx=sin(j*1.047),dz=cos(j*1.047)
     ground.tube('oak',0x403029,[[u,y+.57,v],[u+dx*r*1.7,y+.1,v+dz*r*1.7],[u+dx,y-.2,v+dz]],t=>.14-.1*t,5)
     ground.tube('oak',j===1?0x8d6a48:0x302524,[[u+.09+dx*r*.24,y+h-.24,v+dz*r*.26],[u+.14+dx*r*.5,y+h+random()*.45,v+dz*r*.45]],t=>.086-.08*t,5)
    }
    if(h>4)for(let j=0;j<4;j++){
     const a=j*8+i,b=y+h*(.36+.16*j)
     ground.tube('oak',0x33231a,[[u,b,v],[u+sin(a),b+.58,v+cos(a)],[u+1.2*sin(a),b+.93,v+1.2*cos(a)]],t=>.099-.073*t,5)
    }
   }
   const stick=new Mason()
   stick.tube('oak',0x61402a,[[0,0,-1],[0,0,.85],[0,0,1.37]],t=>t===1?.016:.134,7)
   spear=stick.finish(palette);root.add(spear)
  }
  panels=timber.map(({x:u,z:v,id},j)=>{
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
  ash=ground.finish(palette)
  ash.position.set(x,base,z);root.add(ash)
 }
 return (q,v,now)=>{
  const near=hypot(q.x-x,q.z-z)<180&&(!burn||wildGround(v,dens.cinderback))
  if(panels&&under?.(x-56,z-56,112)){
   for(const p of panels)dispose(p.group)
   dispose(ash);if(spear)dispose(spear)
   panels=null
  }
  if(!panels&&near)raise()
  if(!panels)return
  ash.visible=near
  if(burn){
   const e=v.tracks?.['den:cinderback/0']
   spear.visible=!!(near&&e?.move==='caststake'&&e.wind)
   if(spear.visible){
    const end=e.aim||e,k=end===e?0:min(1,max(0,1-(e.wind-now)/1.38))
    const dx=end.x-e.x,dz=end.z-e.z
    spear.position.set(e.x+dx*k,e.y+2.64+(end.y-e.y-2.64)*k+sin(k*PI)*3.4,e.z+dz*k)
    spear.rotation.set((k-.48)*2,atan2(dx,dz),0,'YXZ')
   }
  }
  for(const {group,id} of panels||[]){
   const at=v.felled[id]
   const fall=at?min(1,max(0,(now-at+600)*1.7)):0
   group.visible=near
   group.rotation.x=fall*fall*1.49
  }
 }
 }
}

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
