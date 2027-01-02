// Woven into the spell pass. Use the server clock and the same pose as
// the other player's body. No particles or timers have to cross the wire.
import {windAt,wrap,sailWind} from '../shared/navy.js'
import {GLOW,SMOKE,WATER,FLASH} from './vapour.js'
const {sin,cos,hypot,PI}=Math
const ice=[1.25,3.3,4.7],sun=[4,1.98,.53],rust=[4.6,.58,.16],leaf=[1.25,3.7,.58],foam=[2.3,3,3.3],silt=[.62,.49,.33]
const sides=[-1,1]
export function showingBlood(p,t){
 return p.untilBlood>t||p.bloodCall?.until>t||p.ship?.fairWind>t||p.ship?.turnWind>t||p.travel?.sideWind>t||p.travel?.fall?.wings>t
}

export function bloodSigns(){
 const a={},b={}
 let x,y,z,s,c,mist
 function place(o,u,h,v){
  o.x=x+u*c+v*s;o.y=y+h;o.z=z+u*s-v*c
  return o
 }
 function line(i,h,j,u,k,v,r,dye,strength){
  mist.line(place(a,i,h,j),place(b,u,k,v),r,dye,strength)
 }
 function dot(u,h,v,r,dye,strength,kind=GLOW,f=0){
  place(a,u,h,v)
  mist.add(kind,a.x,a.y,a.z,r,(u*13+130.31)%1,f,strength,dye)
 }
 function from(q,yaw){
  x=q.x;y=q.y||0;z=q.z;s=sin(yaw);c=cos(yaw)
 }
 function plume(t,scale){
  // Wind carries a handful of long primaries round the protected edge.
  for(let i=0;i<7;i++){
   const angle=t*1.51+i*2.4,r=scale*(.84+.16*cos(t+i))
   for(let j=0;j<16;j++){
    const w=j/16,u=angle+w*.91,v=u+.057,h=.37+i*.22+.18*sin(u*3+t)
    line(sin(u)*r,h,cos(u)*r,sin(v)*r,.37+i*.22+.18*sin(v*3+t),cos(v)*r,.047*scale/4,foam,.41*w*w)
    if(j===15)dot(sin(v)*r,h,cos(v)*r,.078,ice,1)
   }
  }
 }
 // Long quills stream downwind on both sides of the mast.
 function gust(t,scale){
  for(let i=0;i<9;i++){
   const f=(t*.64+i*.381)%1,k=sin(f*PI),u=((i%2?1:-1)*(.35+.13*i)+.1*sin(t*3+i))*scale
   const h=(.32+(i%3)*.24+f*.25)*scale,z=(f*3-1.5)*scale
   for(let j=0;j<8;j++){
    const d=j*.067,v=z-d*scale,H=h+d*d*scale
    line(u,H,v,u,h+(d+.067)**2*scale,v-.067*scale,scale*.012,foam,k*(1-d)*.93)
    if(j<5)line(u,H,v,u+(i%2?1:-1)*scale*.06,H+.1,v-scale*.16,scale*.009,sun,k*.5)
   }
  }
 }
 // Three tail threads stream out of the old wind, then run up the hull.
 function streaming(t,scale,yaw){
  const turn=wrap(windAt(t).yaw-yaw)
  for(const side of [-1,0,1]){
   let x,h,z
   for(let i=0;i<=32;i++){
    const f=i/32,a=turn*(1-f)**3,r=scale*(f*2-1),wave=sin(12*f-5*t+side)
    const X=r*sin(a)+scale*(.65*side+.04*wave),Z=r*cos(a),H=scale*(.44+.08*wave+.24*(1-f))
    if(i)line(x,h,z,X,H,Z,.016*scale,ice,sin(PI*f)*(.95+.56*sin(f*14-t*7)))
    x=X;h=H;z=Z
   }
  }
 }
 function silk(t,range){
  const wisp=.051+Math.min(25,range)*.0028
  // Mayfly veins, two pairs. The short hind wings beat out of phase.
  for(const side of sides)for(let k=0;k<2;k++){
   const span=side*(k?1.38:2.46),beat=.22*sin(18*t+k*.85)
   let u=side*.15,h=1.33,v=-.11
   for(let j=1;j<=21;j++){
    const f=j/21,r=sin(f*PI),w=span*f,H=1.33+f*(beat+(k?-.28:.94))+r*.21,V=-.11-f*(k?1.07:.71)
    line(u,h,v,w,H,V,wisp,ice,1.68)
    line(u,h-.42*sin((j-1)/21*PI),v,w,H-.42*r,V,wisp*.7,sun,.76)
    if(j%2)line(w,H,V,w,H-.42*r,V,wisp*.47,ice,.8)
    dot(w,H-r*.21,V,.24*r,ice,.38)
    u=w;h=H;v=V
   }
  }
 }
 function crown(t){
  for(const side of sides){
   let u=.12*side,h=1.73,v=-.01
   for(let i=0;i<16;i++){
    const f=(i+1)/16,w=side*(.12+.68*sin(1.85*f)),H=1.73+.64*f+.08*sin(6*f),V=-.33*f
    line(u,h,v,w,H,V,.033*(1-.76*f),ice,.77)
    if(i%4===2)line(w,H,V,w*.86,H+.21+.083*cos(i+t),V+.13,.021,foam,.66)
    dot(w,H,V,.107,ice,.13+.09*sin(t*4-i))
    u=w;h=H;v=V
   }
  }
 }
 function voice(call,t){
  from(call,call.yaw)
  const age=1.55-(call.until-t),fire=call.key==='emberroar'
  for(let i=0;i<100;i++){
   const f=(age-.51*(i*.378%1))/1.04
   if(f<=0||f>=1)continue
   const a=i*2.4,r=sin(f*PI)
   if(fire){
    const d=.7+f*11,u=cos(a)*f*(i%9+.7),h=1.38+f*1.32*sin(a)
    dot(u,h,d,.48+.86*f,sun,.15*r,FLASH,f*.59)
    dot(u,h,d,.11+f*.25,rust,2*r)
    if(i%4===0)dot(u,h+.5,d,.9,silt,.58*r,SMOKE,f*.56)
   }else{
    const h=1.52-f+.18*sin(a*2),d=.32+f*8
    line(d*cos(a),h,d*sin(a),d*cos(a+.057),h,d*sin(a+.057),.08,sun,r*.63)
   }
  }
 }
 function aura(key,t,held){
  if(key==='veilsight')crown(t)
  if(key==='holdnote'){
   // A struck string flexes towards the waiting hands. A caught shot
   // hangs crosswise in front of the player until they send it back.
   for(let j=0;j<9;j++)for(let i=0;i<12;i++){
    const u=i/6-1,h=.74+.098*j+.028*sin(8*t+j)
    const d=.92-u*u*.54+.042*sin(t*13+j*.7)
    line(u*.8,h,d,(u+1/6)*.8,h,.92-(u+1/6)**2*.54+.042*sin(t*13+j*.7),.015,held?rust:sun,.22*(1-u*u))
   }
   if(held){
    if(!held.spell){
     line(-.46,1.34,.89,.36,1.41,.89,.025,sun,.92)
     for(const side of sides){
      line(-.43,1.34+.04*side,.89,-.28,1.36,.89,.038,sun,.74)
      line(.24,1.4+.036*side,.89,.36,1.41,.89,.031,sun,1.3)
     }
    }
    dot(held.spell?0:.36,1.41,.89,.19,rust,1.6+.54*sin(16*t))
   }
  }
  for(let i=0;i<42;i++){
   const u=i*2.4,f=(t*.79+i*.4138)%1,k=sin(PI*f),side=i%2?1:-1
   if(key==='stoneskin'){
    const h=.12+f*1.4,r=.42-.1*f
    dot(r*sin(u),h,r*cos(u),.177,silt,.85*k,SMOKE,.11)
    line(r*sin(u),h,r*cos(u),r*sin(u+.19),h-.037,r*cos(u+.19),.023,sun,k*.47)
    dot(.67*cos(u),.18*f,.67*sin(u),.29,silt,.57*(1-f),SMOKE,f)
   }else if(key==='winterblood'){
    const a=u+f*2,h=1.04+f*1.25
    dot(.42*cos(a),h,.42*sin(a),.25,foam,k*.19,SMOKE,f*.4)
    dot(.53*cos(a),h,.53*sin(a),.035,ice,k)
    if(i%3===0)line(.31*cos(a),h-.28,.31*sin(a),.37*cos(a),h-.17,.37*sin(a),.019,sun,k*.69)
   }else if(key==='beastward'){
    const h=.36+.011*i,r=side*(.23+.54*sin(.7+i*.052))
    dot(r,h,.37,.044,leaf,.83+.46*cos(t*4-i*.31))
    if(i%5===0)dot(r,h+.14,.34,.15,sun,.33)
   }else if(key==='packscent'){
    const h=.37+.25*sin(u)+.22*f
    line(side*(.4+.23*sin(f*5))+.14*cos(u),h,f*3,side*(.4+.23*sin(f*5+.26))+.14*cos(u),h+.043,f*3+.16,.038,sun,.73*k)
   }else if(key==='veilsight'){
    dot(cos(u)*f,1.71+sin(u)*f,-.26-f,.055,ice,k*.68)
   }else if(key==='drykeel'||key==='bloodcurrent'){
    const keel=key==='drykeel',r=side*((keel?.69:.32)+.48*f),v=(.5-f)*(keel?5:3)
    dot(r,.05,v,.54*k,foam,.72,WATER,f)
    line(r,.09,v,r+.06*side,.09+.07*k,v-.34,.045,keel?sun:rust,.87*k)
   }else if(key==='deepcurrent'){
    const h=f*2.3,r=.44+.24*f
    dot(cos(u)*r,h,sin(u)*r,.106*k,ice,k)
    // A wake at the surface lets the lookout follow a deep dive.
    const d=.6+1.8*f
    line(cos(u)*d,.14-y,sin(u)*d,cos(u+.12)*d,.16-y,sin(u+.12)*d,.072,ice,k)
   }
  }
 }
 return (sheet,g,crew,eye,t)=>{
  mist=sheet
  for(const p of g.players){
   const rig=g.w.province.vehicles?.[p.travel?.ride]
   if(!showingBlood(p,t)&&!g.w.province.skiffs?.[p.travel?.row]?.portage&&!(rig?.fairWind>t||rig?.turnWind>t))continue
   const q=p.travel,boat=q?.row&&g.w.province.skiffs?.[q.row],ship=!q||q.aboard?p.ship:null
   const at=ship||boat||(p.id===g.p.id?g.walker:crew.get(p.id)?.group.position)||q
   if(!at||hypot(at.x-eye.x,at.z-eye.z)>(ship?120:68))continue
   if(p.bloodCall?.until>t)voice(p.bloodCall,t)
   from(at,(ship||boat||q).yaw||0)
   const sail=ship||rig
   if(sail&&!(ship?p.mate:q?.passenger)&&!sail.racing&&!(sail.calm&&sail.fairWind>t)&&(sail.fairWind>t||sail.turnWind>t)){
    from(sail,sail.yaw)
    if(sail.turnWind>t)streaming(t,rig?3:12,sail.yaw)
    if(sail.fairWind>t){from(sail,sailWind(sail,t).yaw);gust(t,rig?3:9)}
   }
   if(q?.sideWind>t)plume(t,6)
   if(boat?.portage?.until>t)aura('drykeel',t)
   if(q?.fall?.wings>t)silk(t,hypot(x-eye.x,z-eye.z))
   if(!(p.untilBlood>t))continue
   const key=p.blood
   if(['windcall','hatchwing','drykeel','lifeline','raftwood','borrowedstep','rootsnare'].includes(key))continue
   if(key==='bloodcurrent'&&q?.swim)y=0
   aura(key,t,p.note)
  }
 }
}
