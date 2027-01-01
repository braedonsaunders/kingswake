import {makePerson} from './people.js'
import {master} from './figures.js'
import {iceHut} from './iceHut.js'
import {stalls,fair,fairOpen,iceRoads,deepWinter,winterWild} from '../shared/winter.js'
import {Mason} from './portsMason.js'
import {windAt} from '../shared/navy.js'
import {iceMargin,iceHeight} from '../shared/ice.js'
import {onSheet,inBank} from '../shared/winter.js'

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
   if(cold>.18)g.sound.emit('cloth',{rate:.69,v:.18+cold*.41})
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
// Shovelfuls piled in a horseshoe, open at the feet. Cut the inner wall
// steep and run the back out into a low drift.
function hollow(palette){
 const m=new Mason()
 const at=(i,j)=>{
  const a=.67+i*(2*PI-1.34)/44,n=.066*sin(19*a)+.035*cos(27*a)
  const f=min(1,i/8,(44-i)/8),r=[1.35,1.46,1.58,1.82,2.18,2.72,3.4][j]+n
  const h=[-.2,.83,1.44,1.55,.97,.28,-.22][j]
  return [sin(a)*r,(h+n)*(.14+f*.86)-.19*(1-f),cos(a)*r]
 }
 for(let i=0;i<44;i++)for(let j=0;j<6;j++)
  m.face('plain',[0x829dbb,0xbdd4e3,0xe6f1ff,0xe4ecf6,0xd4dfed,0xb9c9dd][j],at(i,j+1),at(i+1,j+1),at(i+1,j),at(i,j),.94+.05*cos(i*8+j))
 return m.finish(palette)
}
export function winterView(root,chart,palette,g){
 const markers=roads(root,g,chart,palette),breathe=breath(g),banks=[]
 let bank
 return (eye,snow,dt)=>{
  markers(eye,snow)
  breathe(g.walker,snow,dt)
  let n=0
  if(snow>.4){
   bank??=hollow(palette)
   for(const b of g.w.province.banks||[]){
    if(hypot(eye.x-b.x,eye.z-b.z)>180)continue
    const m=banks[n]??=bank.clone()
    if(!m.parent)root.add(m)
    m.visible=true;m.position.set(b.x,b.y,b.z);m.rotation.y=-b.yaw;n++
   }
  }
  for(;n<banks.length;n++)banks[n].visible=false
 }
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
function village(palette){
 const m=new Mason(),people=[]
 for(const [i,o] of stalls.entries()){
  const x=o.x-fair.x,z=o.z-fair.z,b=m.at(x,0,z),colour=[0x9b3123,0x31554f,0x334867][i]
  for(const k of [-1,1]){
   for(const j of [-1,1])b.tube('oak',0x644530,[[k*1.65,0,j*1.2],[k*1.61,2.26,j*1.2]],.075)
   b.beam('oak',0x694431,[k*1.62,2.16,-1.4],[k*1.62,2.16,1.42],.115)
   for(let v=0;v<7;v++){
    const a=b.at(0,0,0,k===1?0:PI),pt=(u,j)=>[2*u,2.94-u*.75+.055*cos(j*4)-.18*sin(PI*u),j*.45-1.58]
    a.face('canvas',colour,pt(0,v),pt(0,v+1),pt(1,v+1),pt(1,v))
    a.face('canvas',colour,pt(1,v),pt(1,v+1),pt(0,v+1),pt(0,v),.56)
    a.face('canvas',v%2?colour:0xfbdcb1,pt(1,v),pt(1,v+1),[2,1.87,(v+.5)*.45-1.58])
   }
   b.box('oak',0x674632,k*1.34,0,0,.18,.94,.59)
   b.box('oak',0x64412a,0,.94,k*.19,3.3,.084,.37)
  }
  b.panel('canvas',colour,0,.11,-1.19,3.22,2.04)
  b.beam('oak',0x6e4931,[0,2.95,-1.8],[0,2.95,1.88],.1)
  for(let j=0;j<9;j++)b.panel('canvas',j%2?0xf2d49c:colour,(j-4)*.36,.24,.37,.358,.69,.79)
  for(let j=0;j<6;j++){
   const a=b.at(j*.46-1.1,1.02,.04,j*.4)
   if(i===2)a.put('trout',0,.067,0,.6,.56)
   else if(i===1)a.tube('plain',j%2?0x654333:0x988373,[[0,.14,-.31],[0,.14,.31]],.149)
   else{
    a.round('oak',0x996533,0,0,0,.078,.124,.181,12)
    a.round('plain',0xe6aa48,0,.122,0,.155,.01,.155,12)
   }
  }
  const p=master(makePerson('merchant',i===1?'goodwife':'merchant'),'winter'+i)
  p.group.position.set(x,.01,z-.72);people.push(p)
 }
 const root=m.finish(palette)
 for(const a of people)root.add(a.group)
 for(let i=0;i<6;i++){
  const hut=iceHut()
  hut.position.set((i-2.5)*7,0,-8-i*i*.28)
  hut.rotation.y=PI+.17*i;root.add(hut)
 }
 root.position.set(fair.x,iceHeight,fair.z)
 return {root,people}
}
function roads(root,g,chart,palette){
 const tops=[],huts=[]
 let pattern,market,next=0
 return (q,snow)=>{
  if(market?.root.visible&&hypot(fair.x-q.x,fair.z-q.z)<70)
   for(const [i,p] of market.people.entries())p.update(g.w.time+i,0,0,false,{},g.w.time,chart)
  if(g.clock<next)return
  next=g.clock+.35
  let n=0
  let used=0;const w=g.w,v=w.province,open=snow>.5&&deepWinter(w)&&!g.p.preview
  if(open&&hypot(q.x-fair.x,q.z-fair.z)<810&&!market){
   market=village(palette);root.add(market.root)
  }
  if(market)market.root.visible=open&&hypot(q.x-fair.x,q.z-fair.z)<480&&fairOpen(chart,w)
  if(open)for(const line of iceRoads)for(let j=1;j<line.length;j++){
   const [x,z]=line[j-1],u=line[j][0]-x,r=line[j][1]-z,d=hypot(u,r)
   const i=((q.x-x)*u+(q.z-z)*r)/d
   if(i< -360||i>d+360||Math.abs((q.x-x)*r-(q.z-z)*u)/d>360)continue
   pattern??=spruce(palette)
   for(let a=max(0,Math.floor((i-360)/42));a*42<min(i+360,d);a++){
    const X=x+u*a*42/d,Z=z+r*a*42/d
    if(!a&&x===fair.x||!winterWild(chart,v,X,Z,9)||iceMargin(chart,X,Z)<.1)continue
    const hut=a%31===15
    for(const k of [-1,1]){
     const h=X+k*r*3/d,l=Z-k*u*3/d
     const o=tops[n]??=pattern.clone()
     if(!o.parent)root.add(o)
     o.visible=true;o.position.set(h,iceHeight,l);o.rotation.y=a+k;n++
    }
    if(hut&&iceMargin(chart,X+r*8/d,Z-u*8/d)>.12){
     const o=huts[used]??=iceHut()
     if(!o.parent)root.add(o)
     o.visible=true;o.position.set(X+r*8/d,iceHeight,Z-u*8/d);o.rotation.y=Math.atan2(r,-u);used++
    }
   }
  }
  for(;n<tops.length;n++)tops[n].visible=false
  for(;used<huts.length;used++)huts[used].visible=false
 }
}
