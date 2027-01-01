import {makePerson} from './people.js'
import {blaze,burning} from './flames.js'
import {beast} from './beasts.js'
import {outfit} from './wardrobe.js'
import {wear,master} from './figures.js'
import {iceHut} from './iceHut.js'
import {galeAt,onSheet,inBank,stalls,fair,fairOpen,iceRoads,deepWinter,winterWild} from '../shared/winter.js'
import {Mason} from './portsMason.js'
import {windAt} from '../shared/navy.js'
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
// Shovelfuls piled in a horseshoe, open at the feet. Cut the inner wall
// steep and run the back out into a low drift.
function hollow(palette){
 const m=new Mason()
 const at=(i,j)=>{
  const a=.67+i*(2*PI-1.34)/44,n=.087*sin(5*a)+.046*cos(7*a)
  const f=min(1,i/8,(44-i)/8),r=[1.35,1.46,1.58,1.82,2.18,2.72,3.4][j]+n
  const h=[-.2,.83,1.44,1.55,.97,.28,-.22][j]
  return [sin(a)*r,(h+n)*(.14+f*.86)-.19*(1-f)+.085*sin(a*3+j*.56)+.036*cos(a*18+j*.92),cos(a)*r]
 }
 for(let i=0;i<44;i++)for(let j=0;j<6;j++)
  m.face('plain',0xdce7f4,at(i,j+1),at(i+1,j+1),at(i+1,j),at(i,j),.98+.015*cos(i*8+j))
 // Each shovel stroke joins its neighbour without a crease.
 const b=m.batches.plain,data=b.vertices,normals=new Map()
 for(let i=0;i<b.count*11;i+=11){
  const key=data[i]+','+data[i+1]+','+data[i+2],n=normals.get(key)||[0,0,0]
  for(let j=0;j<3;j++)n[j]+=data[i+3+j]
  normals.set(key,n)
 }
 for(let i=0;i<b.count*11;i+=11){
  const n=normals.get(data[i]+','+data[i+1]+','+data[i+2]),length=hypot(...n)||1
  for(let j=0;j<3;j++)data[i+3+j]=n[j]/length
 }
 return m.finish(palette)
}
export function winterView(root,chart,palette,g){
 const markers=roads(root,g,chart,palette),breathe=breath(g),banks=[]
 const camps=[],pool=new Map()
 function fighter(kind){
  if(!['frostking','icewight','underice'].includes(kind))return
  const list=pool.get(kind)||[]
  pool.set(kind,list)
  return list.pop()||iceFighter(kind,palette,chart,list)
 }
 let bank,tomb,veil,wolves
 const update=(eye,snow,dt)=>{
  const site=g.w.province.barrow,wind=galeAt(g.w,g.walker)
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
  if(!wolves&&snow>.08){beast('wolf');wolves=true}
  if(site&&!g.p.preview){
   if(!tomb){tomb=keel(palette);root.add(tomb)}
   tomb.position.set(site.x,iceHeight,site.z-11)
   tomb.visible=hypot(site.x-eye.x,site.z-eye.z)<1350
   for(const kind of ['underice','icewight','frostking'])if(!pool.has(kind)){fighter(kind).dispose();break}
  }else if(tomb)tomb.visible=false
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
  b.lamp(1.33,2.15,.8,1.2)
  b.put('bucket',-1.9,.05,1,.44,.96)
  if(!i)b.put('brazier',2.7,0,1.43,0,1.13)
  for(const k of [-1,1])b.beam('oak',0x694431,[k*1.8,2.15,1.48],[0,2.91,1.48],.095)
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
 root.add(burning(blaze(2.7,1.11,1.43,.55,.74,{smoke:.41,halo:4})))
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

// The old ferry stands on her keel with her planking torn off. A little
// ochre still clings to the high ends of the ribs above the ice.
function keel(palette){
 const m=new Mason()
 for(let i=-7;i<=7;i++){
  const x=i*1.38,k=1-(i/7.7)**2,w=3.3*k,h=3.5+1.7*(1-k)
  for(const side of [-1,1]){
   const end=h+.57*sin(i*12.7+side)
   const curve=[[x,-.18,0],[x,.7,w*.8*side],[x,1.92,w*side],[x+.09*i,end,w*.83*side]]
   m.tube('oak',0x412921,curve,t=>.24-.11*t,7)
   m.tube('oak',0x953426,[[x+.09*i,end-.46,w*.83*side],[x+.09*i,end,w*.83*side]],.148,7)
   for(let j=0;j<5;j++){
    const z=(w+.85*sin(i*281+j))*side,y=(.65+2.54*(.5+.5*cos(i*23+j*91)))*(.6+.4*k)
    const a=x+j*.29
    const b=m.at(a,-.12,z,i+j*2.41),h=y*(.44+.46*cos(i*8)+.32*sin(j*7))+.7
    const tile=[[-.9,0,-.41],[.92,0,-.4],[1.1,0,.33],[-.7,0,.33]]
    const top=tile.map(([x,,z],k)=>[x*.83+.39*sin(j),h*(.84+.19*cos(i+k*2+j)),z+.58])
    for(let k=0;k<4;k++){
     const l=(k+1)%4
     b.face('plain',k%2?0x7897a8:0xb1c8d6,tile[k],top[k],top[l],tile[l],.84+.13*sin(i*j+k))
    }
    b.face('plain',0xe3edf4,top[3],top[2],top[1],top[0])
    if(j%2)b.beam('oak',0x675044,[-1.72,.09,.1],[1.5,h*.92,.31],.16)
   }
  }
 }
 m.tube('oak',0x3d2117,[[-11,5,0],[-9,1.05,0],[0,.44,0],[9,1.05,0],[11,6,0]],.43,8)
 m.tube('oak',0x493227,[[0,0,0],[-1.5,13,0]],t=>.31-.21*t,8)
 m.beam('oak',0x372116,[-6,7.6,0],[4.4,10.2,0],.24)
 for(const k of [-1,1]){
  m.tube('plain',0x382a24,[[-1.39,12,0],[k*4,5.6,.3],[k*9,1.4,0]],.044,5)
  for(let i=0;i<9;i++){
   const x=k*(1.4+i*.42)-1.1,y=9.47+x*.25
   const top=[x,y,0],right=[x+.43,y+.11,0],tip=[x-.36,y-2-1.29*sin(i*93.9+k),.84]
   const far=[tip[0]+.39,tip[1]+.64*sin(i),.79]
   m.face('canvas',i%6===0?0xd8b15d:0x81291d,top,tip,far,right)
   m.face('canvas',0x632317,right,far,tip,top)
  }
 }
 return m.finish(palette)
}

// The ordinary fitted bodies, heads, clothes and weapon grips. The crown
// and the broken mantle ride the bones, even on a parry or a stagger.
function iceFighter(kind,palette,chart,list){
 const king=kind==='frostking',gral=kind==='underice'
 const a=makePerson(king?'captain':'raider',king?'brute':'raider',false,king?'maul':gral?'sword':'boardingaxe')
 const look=outfit(king?'brute':'raider',()=>king?.36:.69,gral?'gral':'human')
 wear(a,kind,gral?look:{...look,skin:0,hair:0xd4e4e7,top:king?0x152d3a:0x678897,second:king?0x943526:0xbfd7de,bottom:0x243641})
 a.group.scale.setScalar(king?1.54:1.1)
 if(!gral){
  const m=new Mason(),cape=new Mason()
  for(let i=0;i<14;i++){
   const b=m.at(0,0,0,i*PI/7)
   if(king)b.beam('brass',0xbe803e,[-.034,.171,-.145],[.034,.171,-.145],.051)
   if(i%2===0){
    const h=(king?.416:.29)+.08*sin(i*8)
    b.tube(king?'brass':'plain',king?0xc69350:0xc4e0ea,[[0,.15,-.135],[0,.246,-.152],[0,h,-.22]],t=>.043*(1-t)+.003,5)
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
 const body={group:a.group,bones:a.bones,dispose(){list.push(body)},update(t,dt,speed,pose,d,e){
  const g=a.group
  if(e.submerged){g.visible=false;return}
  if(gral)g.position.y-=.35+1.56*max(0,1-(t-e.rise)*1.6)
  a.update(t,min(1,speed*.3),pose.swing,false,{...e,id:king?7:gral?5:3,move:pose.move},t,chart)
 }}
 return body
}
