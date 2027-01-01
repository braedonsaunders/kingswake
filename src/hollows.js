import {Mason} from './portsMason.js'
import {boulder} from './backwoods.js'
import {makeBeast} from './beasts.js'
import {cords,dens,threaded,procession,wildGround} from '../shared/greatBeasts.js'

const {sin,cos,min,max,PI,hypot}=Math
const wool=0xb7c0b3,tau=2*PI
const clamp=k=>max(0,min(1,k))


// The low strand follows the needles. Each of the upper stays carries a
// little fan of webbing. Keep each span separate so it can be severed.
function span(chart,palette,i){
 const m=new Mason(),[a,b]=cords[i],dx=b.x-a.x,dz=b.z-a.z,base=chart.height(a.x,a.z),rise=chart.height(b.x,b.z)-base
 const low=[],top=[]
 for(let j=0;j<=16;j++){
  const u=j/16,x=u*dx,z=u*dz
  low.push([x,chart.height(a.x+x,a.z+z)-base+.34+.035*cos(32*u),z])
  top.push([x,7.2+1.9*sin(i*7)+u*rise-1.74*sin(PI*u),z])
 }
 m.tube('oak',0x795032,low,.068,6)
 m.tube('oak',0x685242,top,.09,7)
 const knots=[]
 for(let j=0;j<=16;j++){
  const [x,y,z]=top[j],s=sin(PI*j/16)
  knots.push([x,y-1.2-2.1*s+.38*sin(7*j+i),z])
 }
 for(let j=0;j<5;j++){
  const path=top.map(([x,y,z],k)=>[x+.12*sin(k+j),y-(y-knots[k][1])*j/4,z+.13*sin(k-j)])
  m.tube('plain',wool,path,.022-j*.002,4)
 }
 for(let j=1;j<16;j++){
  m.tube('plain',wool,[top[j],knots[j],top[j+1]],.014,4)
  if(j%2===0)m.tube('plain',0xe1e4d7,[low[j-1],low[j].map((v,k)=>k===1?v+.21:v),low[j+1]],.023,4)
 }
 const [x,y,z]=knots[7],h=max(1.93,y-1.56)
 m.tube('plain',wool,[top[7],[x,h,z]],.017,5)
 const prop=m.at(x,h,z,i)
 if(i===3||i===8)prop.lamp(0,0,0,1.66)
 else if(i%3===1){
  prop.tube('plain',0xa43624,[[0,0,0],[0,-.19,0],[.018,-.36,.024],[.045,-.42,.03]],u=>u===1?.043:.115,8)
  prop.tube('plain',0xa43624,[[.03,-.18,0],[.15,-.28,.01],[.16,-.32,0]],.048,6)
  prop.round('plain',0xe5c59e,0,-.11,0,.123,.065)
 }else{
  for(let k=-1;k<2;k++){
   const u=k*.114
   prop.tube('plain',0xd5c9a7,[[u,.01,0],[u-.05,-.11,0],[u+.05,-.42,.038],[u+.07,-.46,.052]],t=>t===0||t===1?.061:.03,6)
  }
 }
 const o=m.finish(palette)
 o.position.set(a.x,base,a.z)
 return o
}
function rootBurst(palette,silk){
 const m=new Mason()
 for(let j=0;j<18;j++){
  const a=j*2.4,r=.9+.37*cos(j*8),x=sin(a),z=cos(a)
  m.tube(silk?'plain':'oak',silk?wool:0x815a38,[[x*r,-.19,z*r],[x*r,.36,z*r],[x*.63,.59+.24*sin(j*5),z*.59],[x*.36,1.21+.45*cos(j),z*.36]],t=>.135*(1-t)+.005,6)
 }
 return m.finish(palette)
}
function cocoon(palette){
 const m=new Mason()
 for(let j=0;j<5;j++){
  const path=[]
  for(let k=0;k<=127;k++){
   const a=k*.485+j*2.4,r=.27+sin(PI*k/127)*.27
   path.push([r*sin(a),.12+k/72+.136*cos(a+2*j),r*cos(a)])
  }
  m.tube('plain',j%2?wool:0xe2decb,path,.038,4)
  m.tube('plain',wool,[path.at(-1),[0,2.36,0],[.052*j,7.6,.044*j]],.019,4)
 }
 return m.finish(palette)
}
function roots(palette){
 const m=new Mason()
 for(let j=0;j<28;j++){
  const s=m.at(0,0,0,j*tau/28)
  s.tube('oak',0x876040,[[0,-.14,5],[.41,.46,4.89],[.67,.82+.45*sin(j*9),4.72],[.79,.92,4.29]],u=>.14*(1-u)+.005,6)
  s.tube('plain',0xada467,[[0,.19,5],[.55,.39,4.87],[1.11,.19,4.88]],.033,4)
 }
 return m.finish(palette)
}
function frost(palette){
 const m=new Mason()
 for(const side of [-1,1]){
  const q=m.at(.065*side,0,0,.15*side)
  q.tube('stained',0x9bd2db,[[0,.038,-.168],[0,.063,.013],[0,.029,.119]],t=>t===0?.013:.062,5)
 }
 for(let j=0;j<10;j++){
  const s=m.at(0,0,0,j*2.4),h=.105+.145*(1+cos(j*7))
  s.tube('stained',j%2?0x9acbd4:0xdaf8ec,[[0,0,.03],[0,h*.57,.106],[.02,h,.21]],t=>t===1?.002:.024,4)
 }
 return m.finish(palette)
}
function processionWay(chart,palette){
 const m=new Mason(),origin=procession[0],floor=chart.height(origin.x,origin.z)
 for(let i=0;i<3;i++){
  const s=procession[i],x=s.x-origin.x,z=s.z-origin.z,y=chart.height(s.x,s.z)-floor
  boulder(m,x,y+.96,z,.73,3.4-.32*i,.52,{seed:3+i,fine:3,planes:11,moss:.57,tint:0xabaaa3})
  // Three small cuts in the stone like the tines of a young buck.
  for(const k of [-1,0,1])m.tube('plain',0xceb993,[[x-.49,y+.61,z-.31],[x-.57,y+1.23,z-.39+k*.27]],.035,5)
 }
 const o=m.finish(palette)
 o.position.set(origin.x,floor,origin.z)
 const plant=frost(palette)
 for(let i=-2;i<40;i++){
  const f=plant.clone(),u=i/40
  const x=origin.x+52*u+sin(u*14)*1.14+(i%2)*.32,z=origin.z+30*u-1.72+cos(u*14)*.79
  f.position.set(x-origin.x,chart.height(x,z)-floor+.09,z-origin.z)
  f.rotation.y=-1.99
  o.add(f)
 }
 return o
}

// Share the ordinary skin, smoke pool and harbour materials. Prepare one
// span per frame while still several hundred metres outside the wood.
export function hollowSigns(root,chart,g,palette){
 const webs=[],echoes=[],prints=[],snares=[],silks=[]
 let way,fresh,needles,shoot,silk,envelope,ring,breath=0,last,step=0
 const add=o=>{o.visible=false;root.add(o);return o}
 const place=(o,p,y,k=1)=>{
  o.visible=true;o.position.set(p.x,y,p.z);o.scale.setScalar(k)
 }
 function warning(){
  const m=new Mason()
  for(let j=0;j<42;j++){
   const a=j*2.399,r=1.24+.16*sin(j*6)
   m.tube('plain',j%2?0xf3c46b:0xa46b35,[[r*sin(a),.04,r*cos(a)],[(r-.18)*sin(a),.19+.23*sin(j*7),r*cos(a+.12)]],.027,4)
  }
  return m.finish(palette)
 }
 return (q,v,t,dt)=>{
  const near=h=>hypot(q.x-h.x,q.z-h.z)
  const weaver=v.tracks?.['den:pineweaver/0'],king=v.tracks?.['den:hollowking/0']
  const pine=near(dens.pineweaver),east=near(dens.hollowking)
  if(pine<470&&wildGround(v,dens.pineweaver)){
   if(!needles)needles=add(warning())
   else if(!shoot)shoot=add(rootBurst(palette,false))
   else if(!silk)silk=add(rootBurst(palette,true))
   else if(!envelope)envelope=add(cocoon(palette))
   else if(webs.length<cords.length)webs.push(add(span(chart,palette,webs.length)))
  }
  if(needles){
   needles.visible=false
   if(shoot)shoot.visible=false
   if(silk)silk.visible=false
   const show=pine<171&&wildGround(v,dens.pineweaver)&&!(v.taken?.['den:pineweaver/0']>t)&&!g.p?.gifts?.rootsnare
   for(const [i,o] of webs.entries())o.visible=(show||!!weaver?.hp)&&threaded(v,weaver,i)
   if(weaver?.wind&&weaver.aim){
    const a=weaver.aim,due=weaver.wind-t
    place(needles,a,a.y+.08,.98+.11*sin(t*29));needles.rotation.y=t*3
    needles.scale.y=.75+clamp(1-due)*1.82
   }
   const b=weaver?.burst
   if(b&&shoot&&silk&&t-b.at<1.48){
    const f=clamp((t-b.at)*7)*clamp((b.at+1.48-t)*2)
    const o=b.silk?silk:shoot
    place(o,b,b.y);o.scale.y=f
   }
  }
  if(east<470&&wildGround(v,dens.hollowking)){
   if(!way)way=add(processionWay(chart,palette))
   else if(!fresh)fresh=frost(palette)
   else if(echoes.length<2){
    const body=makeBeast('hollowking',{close:false})
    if(body){add(body.group);echoes.push(body)}
   }
  }
  if(way){
   way.visible=east<216&&wildGround(v,dens.hollowking)
   for(const o of way.children)if(o.isGroup)o.visible=!!king?.hp
   for(const [i,body] of echoes.entries()){
    const s=king?.mirrors?.[i],o=body.group
    o.visible=!!s&&!!king.hp&&king.wind>t
    if(!o.visible)continue
    const run=max(0,t-king.launch)*10,x=s.x+run*sin(s.yaw),z=s.z-run*cos(s.yaw)
    o.position.set(x,chart.height(x,z),z);o.rotation.y=-s.yaw
    body.update(t,dt,run?10:0,{move:'charge',wind:clamp(1-(king.launch-t)/1.82),run:clamp(run)},max(30,near(o.position)))
   }
   if(king?.hp&&fresh){
    if(!last||hypot(last.x-king.x,last.z-king.z)>1.06){
     last={x:king.x,z:king.z}
     const o=prints[step%16]??=add(fresh.clone()),s=step++%2?1:-1
     const x=king.x+.36*s*cos(king.yaw),z=king.z+.36*s*sin(king.yaw)
     place(o,{x,z},chart.height(x,z)+.1)
     o.rotation.y=-king.yaw;o.at=t
    }
    if(g.clock>breath&&near(king)<49){
     breath=g.clock+.16
     const x=sin(king.yaw),z=-cos(king.yaw)
     if(sin(2.3*g.clock)>-.24)g.coldMist?.(king.x+2.56*x,king.y+3.39,king.z+2.56*z,.43,x*.93,z*.93)
    }
   }
   for(const o of prints){o.visible=!!king&&t-o.at<12;o.scale.setScalar(clamp((o.at+12-t)*.73))}
  }
  if(!ring&&g.players?.some(p=>p.gifts?.rootsnare))ring=roots(palette)
  let n=0,s=0
  for(const p of g.players||[]){
   const a=p.roots,b=p.travel
   if(a&&a.until>t&&near(a)<110){
    ring??=roots(palette)
    const o=snares[n]??=add(ring.clone());n++
    place(o,a,a.y);o.scale.y=clamp((a.until-t)*3)*clamp((3+t-a.until)*4)
   }
   if(b?.hung&&b.bound>t&&near(b)<90&&envelope){
    const o=silks[s]??=add(envelope.clone());s++
    place(o,b,b.y+1.58*clamp((t-b.hung)*2.15))
    o.rotation.y=t*.53
   }
  }
  for(;n<snares.length;n++)snares[n].visible=false
  for(;s<silks.length;s++)silks[s].visible=false
 }
}
