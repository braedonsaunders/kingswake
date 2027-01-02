import * as T from 'three'
import {village} from './iceMarket.js'
import {frozenMantle} from './frozenMantle.js'
import {barrow,hollow} from './barrow.js'
import {makePerson} from './people.js'
import {blaze,burning} from './flames.js'
import {beast} from './beasts.js'
import {outfit} from './wardrobe.js'
import {wear} from './figures.js'
import {iceHut} from './iceHut.js'
import {galeAt,onSheet,inBank,fair,fairOpen,roadStops,deepWinter,winterWild} from '../shared/winter.js'
import {Mason} from './portsMason.js'
import {windAt} from '../shared/navy.js'
import {form} from '../shared/hullDeck.js'
import {iceMargin,iceHeight} from '../shared/ice.js'

const {sin,cos,max,min,hypot,PI}=Math
// The low report travels a long way. The high partials arrive first,
// dropping in pitch and passing from one ear to the other.
function sing(sound,close){
 const c=sound?.ctx
 if(!sound?.world||c?.state!=='running')return
 const sweep=c.createStereoPanner(),t=c.currentTime,side=sin(t)>.1?1:-1
 sweep.pan.setValueAtTime(.8*side,t);sweep.pan.linearRampToValueAtTime(-side*.75,t+.81)
 sweep.connect(sound.world)
 for(const [i,f] of [1370,446,176,98].entries()){
  const a=t+i*.047,o=c.createOscillator(),v=c.createGain(),end=a+.52+i*.42
  o.frequency.setValueAtTime(f*(close?1.15:.76),a)
  o.frequency.exponentialRampToValueAtTime(f*.23,a+.31+i*.15)
  v.gain.setValueAtTime(0,a)
  v.gain.linearRampToValueAtTime((close?.023:.01)*(1+i),a+.008)
  v.gain.exponentialRampToValueAtTime(.0001,end)
  o.connect(v);v.connect(sweep);o.start(a);o.stop(end)
 }
}
// One small, soft-edged bank of vapour. Transform the puffs independently
// as the wind turns, keeping the view through the centre clear.
function vapour(){
 const canvas=document.createElement('canvas')
 canvas.width=256;canvas.height=128
 const ctx=canvas.getContext('2d')
 for(let i=0;i<95;i++){
  const x=128+72*sin(i*58),y=64+26*cos(i*27.4)+8*sin(i*14),r=15+13*sin(i*7)
  const cloud=ctx.createRadialGradient(x,y,0,x,y,r)
  cloud.addColorStop(0,'#f9ffff58');cloud.addColorStop(1,'#dae7ff00')
  ctx.fillStyle=cloud;ctx.fillRect(x-r,y-r,2*r,2*r)
 }
 const el=document.createElement('div')
 el.style.cssText='position:fixed;inset:0;overflow:hidden;pointer-events:none'
 const wisps=[canvas,canvas.cloneNode()]
 wisps[1].getContext('2d').drawImage(canvas,0,0)
 for(const w of wisps){
  w.style.cssText='position:absolute;left:50%;top:72%;width:26vw;margin-left:-13vw;opacity:0'
  el.append(w)
 }
 document.body.append(el)
 return {el,wisps}
}
function exhale(sound,cold){
 const c=sound?.ctx
 if(!sound?.world||c?.state!=='running')return
 const t=c.currentTime,noise=c.createBuffer(1,12000,16000),data=noise.getChannelData(0)
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
 const a=c.createBufferSource(),f=c.createBiquadFilter(),v=c.createGain()
 a.buffer=noise;f.type='bandpass';f.Q.value=1.6
 f.frequency.setValueAtTime(1530,t);f.frequency.exponentialRampToValueAtTime(620,t+.7)
 v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(.048*cold,t+.13);v.gain.linearRampToValueAtTime(0,t+.74)
 a.connect(f);f.connect(v);v.connect(sound.world);a.start()
}
function breath(g){
 let next=0,start=-9,last=-1,fall=0,again=0,mist
 return (q,snow,dt)=>{
  const p=g.p,t=g.clock
  if(snow<.15||!q||q.cave||p.district||q.swim||g.mode!=='play'||p.down||g.clean||g.scope?.on||inBank(g.w.province,q)){
   if(mist)mist.el.hidden=true
   return
  }
  mist??=vapour()
  mist.el.hidden=false
  const cold=(p.chill||0)*.01
  if(t>=next){
   start=t;next=t+4.36-cold*1.48-(g.pace||0)*.82
   if(cold>.18)exhale(g.sound,cold)
  }
  const side=sin(windAt(g.w.time).yaw-q.yaw)
  for(const [i,w] of mist.wisps.entries()){
   const u=min(1,max(0,(t-start-i*.16)/1.73))
   if(u===1){w.style.opacity=0;continue}
   w.style.opacity=sin(PI*u**.71)*(.24+cold*.39)*snow
   w.style.transform='translate('+((side*.95+.17*sin(start))*u*100+i*7)+'%,'+(-u*130-i*8)+'%) scale('+(u*1.3+.32)+') rotate('+(side*u*24-i*12)+'deg)'
  }
  if(t-last<.14)return
  last=t
  if(!onSheet(g.shore,q))return
  const thin=iceMargin(g.shore,q.x,q.z)<.07
  const ahead=iceMargin(g.shore,q.x+sin(q.yaw)*6,q.z-cos(q.yaw)*6)
  const edge=thin||ahead<.06&&ahead>-2
  if(edge&&t>fall||t>again){
   sing(g.sound,edge);again=t+14+6*sin(t)
   if(edge){fall=t+3.7;g.sound.emit('collapse',{rate:1.5,v:.28})}
  }
 }
}
export function winterView(root,chart,palette,g){
 const markers=roads(root,g,chart,palette),breathe=breath(g),banks=[]
 const camps=[],pool=new Map(),breaches=[]
 function fighter(kind){
  if(!['frostking','icewight','underice'].includes(kind))return
  const list=pool.get(kind)||[]
  pool.set(kind,list)
  return list.pop()||iceFighter(kind,palette,chart,list,g)
 }
 let bank,lowBank,tomb,far,veil,wolves,building
 const update=(eye,snow,dt)=>{
  if(g.mode==='loading'||g.p.preview)return
  const site=g.w.province.barrow,wind=galeAt(g.w,g.walker)
  let count=0
  for(const p of g.players||[]){
   const ship=p.ship,c=ship?.winterCamp?.crack
   if(!c||p.id!==ship.id||hypot(c.x-eye.x,c.z-eye.z)>140)continue
   const rise=breaches[count++]??=iceBreach(root,palette)
   rise.show(c,ship,g.w.time,dt)
  }
  for(;count<breaches.length;count++)breaches[count].root.visible=false
  let fires=0
  for(const {camp} of g.w.province.floes||[]){
   if(!camp||hypot(camp.x-eye.x,camp.z-eye.z)>310)continue
   if(!camps[fires]){
    const b=new Mason()
    b.put('embers',0,.1,0,0,[1.05,.84,1.05])
    for(let j=0;j<8;j++)b.at(0,0,0,j*.39).tube('oak',0x542f1b,[[-.65,.035,.18],[.62,.095,.21]],.078,7)
    const o=camps[fires]=b.finish(palette)
    o.add(burning(blaze(0,.13,0,1,1.35,{smoke:.39,halo:6})))
    const shelter=iceHut()
    shelter.position.set(1.2,0,-3.3);shelter.rotation.y=PI-.47;o.add(shelter)
    root.add(o)
   }
   const o=camps[fires++]
   o.position.set(camp.x,camp.y,camp.z);o.rotation.y=-camp.yaw;o.visible=true
  }
  for(;fires<camps.length;fires++)camps[fires].visible=false
  const range=site?hypot(site.x-eye.x,site.z-eye.z+11):Infinity
  if(!wolves&&snow>.08&&g.walker?.aboard){beast('wolf');wolves=true}
  if(snow>.18)for(const kind of ['underice','icewight','frostking'])if(!pool.has(kind)){
   if(kind==='frostking'?range>470:!g.walker||!onSheet(chart,g.walker))continue
   fighter(kind).dispose()
   break
  }
  if(range<1650&&!far||range<520&&!tomb){
   building??=barrow(palette,!!far)
   const part=building.next()
   if(part.done){
    if(far)tomb=part.value
    else far=part.value
    root.add(part.value);building=null
   }
  }
  if(far){
   far.visible=range<1350&&(!tomb||range>=160)
   if(site)far.position.set(site.x,iceHeight,site.z-11)
   if(tomb){tomb.visible=range<160;tomb.position.copy(far.position)}
  }
  if(wind&&!veil){
   veil=document.createElement('div')
   veil.style.cssText='position:fixed;pointer-events:none;inset:0;background:radial-gradient(ellipse,#e1effe88 9%,#f4faff 83%)'
   document.body.append(veil)
  }
  if(veil)veil.style.opacity=wind*(.84+.13*sin(g.clock*9))

  markers(eye,snow)
  breathe(g.walker,snow,dt)
  let n=0
  if(snow>.4){
   if(g.p.tool==='shovel')bank??=hollow(palette,true)
   for(const b of g.w.province.banks||[]){
    if(hypot(eye.x-b.x,eye.z-b.z)>180)continue
    const close=hypot(eye.x-b.x,eye.z-b.z)<52
    const pattern=close?(bank??=hollow(palette,true)):(lowBank??=hollow(palette,false))
    if(banks[n]?.close!==close){
     banks[n]?.removeFromParent()
     banks[n]=pattern.clone();banks[n].close=close
    }
    const m=banks[n]
    if(!m.parent)root.add(m)
    m.visible=true;m.position.set(b.x,b.y,b.z);m.rotation.y=-b.yaw;n++
   }
  }
  for(;n<banks.length;n++)banks[n].visible=false
 }
 update.fighter=fighter
 return update
}

// Spruce tops set in auger holes. Each whorl droops under the snow.
// A red strip high up can be seen when the bottom disappears in spindrift.
function spruce(palette){
 const m=new Mason()
 m.tube('plain',0x624331,[[0,0,0],[0,1.5,0],[.046,2.58,.06]],t=>.054-.05*t,6)
 for(let i=0;i<48;i++){
  const a=m.at(0,1.05+i*.031,0,i*2.4),r=(1-i/54)*(.38+.12*sin(i*3))
  for(let j=-1;j<=1;j++){
   const b=a.at(0,0,0,j*.31)
   b.face('plain',j?0x253e35:0x395047,[0,0,0],[-r*.24,-.13,r*.8],[0,-.095,r],[r*.21,-.11,r*.75])
   b.face('plain',i%5?0x466254:0xe3eafa,[r*.21,-.11,r*.75],[0,-.095,r],[-r*.24,-.13,r*.8],[0,0,0])
  }
 }
 m.tube('plain',0xb62e1c,[[0,.74,0],[0,.91,0]],.044,7)
 m.tube('plain',0xe8eff6,[[0,-.04,0],[0,.13,0],[0,.17,0]],t=>.42*(1-t)+.05,9)
 return m.finish(palette)
}
function roads(root,g,chart,palette){
 const tops=[],huts=[]
 let pattern,market,next=0
 return (q,snow)=>{
  market?.update(q)
  if(g.clock<next)return
  next=g.clock+.35
  let n=0
  let used=0;const w=g.w,v=w.province,open=snow>.5&&deepWinter(w)&&!g.p.preview
  if(open&&hypot(q.x-fair.x,q.z-fair.z)<810&&!market){
   market=village(palette);root.add(market.root)
  }
  if(market)market.root.visible=open&&hypot(q.x-fair.x,q.z-fair.z)<480&&fairOpen(chart,w)
  if(open)for(const {x,z,a,dx,dz,hut,landing} of roadStops(q,360)){
   if(!winterWild(chart,v,x,z,12,landing)||iceMargin(chart,x,z)<.1)continue
   pattern??=spruce(palette)
   for(const k of [-1,1]){
    const o=tops[n]??=pattern.clone()
    if(!o.parent)root.add(o)
    o.visible=true;o.position.set(x+k*dx*3,iceHeight,z+k*dz*3);o.rotation.y=a+k;n++
   }
   if(hut&&iceMargin(chart,x+dx*8,z+dz*8)>.12){
    const o=huts[used]??=iceHut()
    if(!o.parent)root.add(o)
    o.visible=true;o.position.set(x+dx*8,iceHeight,z+dz*8);o.rotation.y=Math.atan2(dx,dz);used++
   }
  }
  for(;n<tops.length;n++)tops[n].visible=false
  for(;used<huts.length;used++)huts[used].visible=false
 }
}

// The ordinary fitted bodies, heads, clothes and weapon grips. The crown
// and the broken mantle ride the bones, even on a parry or a stagger.
function iceFighter(kind,palette,chart,list,game){
 const king=kind==='frostking',gral=kind==='underice'
 const a=makePerson(king?'captain':'raider',king?'brute':'raider',false,king?'maul':gral?'sword':'boardingaxe')
 const look=outfit(king?'brute':'raider',()=>king?.36:.69,gral?'gral':'human')
 if(king){
  wear(a,kind,{...look,wear:['mail','breeches','riding'],skin:0,hair:0xbccecd,beard:'full',glove:0x374657,
   body:{weight:.84,muscle:1,shoulders:1},top:0x413d39,second:0x51402e,bottom:0x273341})
  a.group.scale.set(2.05,1.64,1.79)
  frozenMantle(a,palette)
 }else{
  wear(a,kind,gral?look:{...look,skin:0,hair:0xd4e4e7,top:0x678897,second:0xbfd7de,bottom:0x243641})
  a.group.scale.setScalar(1.1)
 }
 if(!gral&&!king){
  const m=new Mason(),cape=new Mason()
  for(let i=0;i<14;i++){
   const b=m.at(0,0,0,i*PI/7)
   if(i%2===0){
    const h=.29+.08*sin(i*8)
    b.tube('plain',0xc4e0ea,[[0,.15,-.135],[0,.246,-.152],[0,h,-.22]],t=>.043*(1-t)+.003,5)
   }
   const ang=i*.27-1.74,x=.288*sin(ang),z=.205*cos(ang)
   cape.tube('plain',i%3?0x9dbdcf:0xe2eaf4,[[x*.54,.39,z*.6],[x,.38,z],[x*1.27,.17+.15*cos(i*7),z*1.26]],t=>.104*(1-t)+.006,5)
  }
  // A broken mail veil under the circlet.
  for(let i=-5;i<=5;i++){
   const b=m.at(0,0,0,i*.25)
   b.tube('plain',0x283d46,[[0,.178,-.147],[0,.112,-.153],[0,-.02-.036*cos(i*4),-.138]],t=>.027*(1-t)+.006,6)
   if(i===-1||i===1)b.round('fire',0x91e9ff,0,.126,-.176,.014,.009,.01,7)
  }
  a.bones.head.add(m.finish(palette));a.bones.chest.add(cape.finish(palette))
 }
 let rise,step=0
 const body={group:a.group,bones:a.bones,dispose(){rise=undefined;list.push(body)},update(t,dt,speed,pose,d,e){
  const g=a.group
  if(e.submerged){g.visible=false;return}
  if(king){
   if(d<58||e.target||e.warn)rise??=t
   const up=e.target||e.wind||e.fell?1:rise===undefined?0:min(1,(t-rise)/1.86)
   g.position.y-=3.21*(1-up*up*(3-2*up))
   if(d<24&&speed>.6&&t>=step){
    game.sound?.near('hoof-snow',g.position,game.walker,1.4)
    step=t+max(.29,.65-speed*.084)
   }
  }
  if(gral)g.position.y-=.35+1.56*max(0,1-(t-e.rise)*1.6)
  a.update(t,min(1,speed*.3),pose.swing,false,{...e,id:king?7:gral?5:3,move:pose.move},t,chart)
 }}
 return body
}

function iceBreach(scene,palette){
 const root=new T.Group(),b=new Mason()
 for(let i=0;i<11;i++){
  const a=b.at(0,0,0,i*.571),r=1.64+.7*sin(i*8)
  a.tube('plain',0x243d50,[[0,0,0],[.03,.006,.44],[-.17,.01,.83],[.17,0,1.3],[.21,0,1.3+r]],u=>.038*(1-u)+.004,5)
  a.tube('plain',0xdcebf2,[[-.22,.02,.56],[.06,.09,.62],[.22,.02,.59]],.082,5)
 }
 const cracks=b.finish(palette),rim=new Mason()
 const edge=i=>{
  const a=i*2*PI/17,r=.59+.085*sin(i%17*13)
  return [r*sin(a),.011,r*cos(a)]
 }
 for(let i=0;i<17;i++){
  const a=edge(i),j=edge(i+1),lip=[a[0]*1.16,.08+.065*cos(i*2),a[2]*1.16]
  rim.face('plain',0x102738,[0,.011,0],a,j)
  rim.face('plain',0x638199,a,lip,j)
  rim.face('plain',0xe1f3fe,j,lip,[lip[0]*1.26,0,lip[2]*1.26])
 }
 const tackle=new Mason()
 // Twin lines run from iron hooks over the rail to the ice. Stretch
 // the ropes alone so the hooks keep their size on a tall ship.
 for(const z of [-.24,.24]){
  tackle.tube('plain',0x38281c,[[0,0,z],[0,1,z]],.031,6)
 }
 const lines=tackle.finish(palette),steel=new Mason()
 for(const z of [-.24,.24]){
  steel.tube('plain',0x34383a,[[0,-.23,z],[0,.08,z],[-.06,.18,z],[-.28,.18,z],[-.36,.1,z],[-.36,-.11,z]],.043,7)
 }
 const hooks=steel.finish(palette)
 const hole=rim.finish(palette),palm=new T.Vector3(),axis=new T.Vector3(0,1,0)
 const actor=makePerson('raider','raider',false,'hands')
 wear(actor,'underice',outfit('raider',()=>.69,'gral'))
 root.add(cracks,hole,lines,hooks,actor.group);scene.add(root)
 return {root,show(c,s,t,dt){
  const age=t-c.at,up=min(1,max(0,(age-4)/4))
  root.visible=true
  root.position.set(c.x,iceHeight+.015,c.z)
  root.rotation.y=-s.yaw
  lines.visible=hooks.visible=age>4.9
  cracks.scale.setScalar(min(1,max(.01,.06+age*.33)))
  hole.scale.setScalar(min(1,max(.001,age-3)))
  const g=actor.group
  g.visible=age>4
  if(!g.visible)return
  // Hands break the surface first. Cross the rail only after clearing
  // its height, which varies from a canoe's gunwale to the upper deck.
  const hull=form(s.hull),rail=hull.sheer(0)+hull.wall(0)-(s.winterCamp.sink||0)
  const reach=T.MathUtils.smoothstep(up,.22,.41),height=reach*rail
  lines.scale.y=height
  hooks.scale.x=c.side
  lines.position.x=hooks.position.x=-c.side*(1.03+.74*reach)
  hooks.position.y=height
  const rise=T.MathUtils.smoothstep(up,.03,.49),step=T.MathUtils.smoothstep(up,.37,.63)
  const lift=T.MathUtils.smoothstep(up,.58,.98),over=T.MathUtils.smoothstep(up,.92,1)
  g.rotation.y=c.side*PI/2
  g.position.set(-c.side*(1.39*step+over),-1.88*(1-rise)+rail*lift,0)
  actor.update(t,.18+step*.45,0,false,{tool:'hands',id:5},t)
  if(actor.weapon)actor.weapon.visible=false
  for(const side of [-1,1]){
   const y=1.88+side*.15*sin(t*8)-.28*step-.58*lift
   actor.hold(side,palm.set(.24*side,y,-.38),axis,.98)
  }
 }}
}
