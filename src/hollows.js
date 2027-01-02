import {dispose} from './boatwright.js'
import {newGround} from './newGround.js'
import {Mason} from './portsMason.js'
import {boulder} from './backwoods.js'
import {makeBeast} from './beasts.js'
import {cords,dens,stems,threaded,procession,wildGround} from '../shared/greatBeasts.js'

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
  const arch=7.4+1.56*sin(i*7)+u*(rise+2.12*cos(i*2))-(1.4+.86*sin(i))*sin(PI*u)
  top.push([x,arch,z])
 }
 m.tube('oak',0x795032,low,.068,6)
 m.tube('oak',0x685242,top,.09,7)
 const anchor=5+i*7%6,knots=[]
 for(let j=0;j<=16;j++){
  const [x,y,z]=top[j],s=sin(PI*j/16),fan=1-Math.abs(j-anchor)/11
  knots.push([x+.28*s*cos(i),y-.31-(1.9+1.75*fan+.32*sin(2*j+i))*s,z-.31*s*sin(i)])
 }
 for(let j=0;j<5;j++){
  const path=top.map(([x,y,z],k)=>{
   const f=(j/4)**1.29+.045*sin(k*2+i+j),p=knots[k]
   return [x+(p[0]-x)*f,y+(p[1]-y)*f-.17*sin(PI*k/4)**2,z+(p[2]-z)*f]
  })
  const gap=3+(i+j*3)%10
  if(j===1||j===3){
   m.tube('plain',wool,path.slice(0,gap),.014,4)
   m.tube('plain',wool,path.slice(gap+1),.012,4)
  }else m.tube('plain',wool,path,.021-j*.002,4)
 }
 for(let j=1;j<16;j++){
  if((j+i)%4!==1)m.tube('plain',wool,[top[j-1],knots[Math.round(j*.71+anchor*.29)],top[j+1]],.014,4)
  if((i+j)%3===0){
   const arc=[]
   for(let k=0;k<=6;k++){
    const u=k/6
    arc.push(low[j-1].map((v,n)=>v+(low[j+1][n]-v)*u+(n===1?.06+(.11+.07*sin(i+j))*sin(u*PI):.04*cos(u*PI))))
   }
   m.tube('plain',0xe1e4d7,arc,.019,4)
  }
 }
 const [x,y,z]=knots[anchor],h=max(1.91,y-.94-.59*cos(i*3))
 for(const j of [-2,0,1])m.tube('plain',wool,[top[anchor+j],[x+.03*j,h,z]],.019,5)
 const prop=m.at(x,h,z,i)
 if(i===3||i===6)prop.lamp(0,0,0,1.62)
 else if(i===1||i===9){
  prop.tube('plain',0xa43624,[[0,0,0],[0,-.19,0],[.018,-.36,.024],[.045,-.42,.03]],u=>u===1?.043:.115,8)
  prop.tube('plain',0xa43624,[[.03,-.18,0],[.15,-.28,.01],[.16,-.32,0]],.048,6)
  prop.round('plain',0xe5c59e,0,-.11,0,.123,.065)
 }else{
  for(let k=0;k<=i%3;k++){
   const u=(k-i%3*.5)*.135,d=.24+.19*cos(7*k+i)
   prop.tube('plain',0xd5c9a7,[[0,.01,0],[u,-.14,0],[u+.055,-.29-d,.038],[u+.07,-.34-d,.052]],t=>t===0||t===1?.05:.025,6)
   for(const side of [-1,1])prop.round('plain',0xe1d9bf,u+.07+.029*side,-.39-d,.052,.044,.081,.033,7)
  }
 }
 for(let k=0;k<4;k++){
  const r=k%2?-.16:.16
  prop.tube('plain',wool,[[-r,.4,-.04],[r,-.17-.045*k,.08],[-r,-.09*k,-.1],[0,.19,0]],.012,4)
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
  const s=m.at(0,0,0,(j+.15*sin(j*4))*tau/28)
  const h=.76+.43*sin(7*j),side=j%3?1:-1,path=[]
  for(let i=0;i<=11;i++){
   const f=i/11,a=3.86*f
   path.push([side*(.28-.26*cos(a)+.091*sin(7*f+j)),h*sin(a*.65)-.16,5-.78*f*f+.12*sin(a+j)])
  }
  s.tube('bark',j%2?0x754932:0x5d3926,path,u=>.139*(1-u)**1.38+.006,7)
  for(const dir of [-1,1]){
   const [x,y,z]=path[dir<0?3:6]
   s.tube('oak',0xaa7a47,[[x,y,z],[x+.17*dir,y+.12,z-.09],[x+.39*dir,y+.15,z-.18],[x+.53*dir,y+.07,z-.22],[x+.5*dir,y-.04,z-.23]],u=>.044*(1-u)+.003,5)
  }
  s.tube('bark',0x6a5032,[[0,.05,5],[.32,.17,4.81],[.86,.15,4.9],[1.11,.01,4.87]],.042,5)
 }
 return m.finish(palette)
}
function flower(m,seed=0){
 for(const side of [-1,1]){
  const q=m.at(.065*side,0,0,.15*side)
  q.tube('stained',0x9bd2db,[[0,.038,-.168],[0,.063,.013],[0,.029,.119]],t=>t===0?.013:.062,5)
 }
 for(let j=0;j<6;j++){
  const s=m.at(0,0,0,j*2.4),h=.22+.135*(1+cos(j*7+seed))+.12*sin(seed*4)
  s.tube('stained',j%2?0x94c8da:0xdaf8ec,[[0,-.1,.03],[0,h*.48,.09],[.02,h*.78,.176],[.02,h,.23]],t=>t===1?.002:t>.58?.028:.013,4)
  s.tube('stained',0xc6e5ef,[[0,h*.36,.08],[.025,h*.49,.171],[.06,h*.59,.26]],t=>t===1?.002:.014,4)
 }
}
function processionWay(chart,palette){
 const m=new Mason(),origin=procession[0],floor=chart.height(origin.x,origin.z)
 for(let i=0;i<3;i++){
  const s=procession[i],x=s.x-origin.x,z=s.z-origin.z,y=chart.height(s.x,s.z)-floor
  boulder(m,x,y+.96,z,.73,3.4-.32*i,.52,{seed:3+i,fine:3,planes:11,moss:.57,tint:0xabaaa3})
  // Three small cuts in the stone like the tines of a young buck.
  for(const k of [-1,0,1])m.tube('plain',0x9f967f,[[x-.465,y+.8,z-.36],[x-.48,y+1,z-.34+k*.11],[x-.45,y+1.33-.16*k*k,z-.33+k*.21]],t=>t===1?.008:.022,5)
 }
 const o=m.finish(palette)
 o.position.set(origin.x,floor,origin.z)
 const trail=new Mason()
 for(let i=-2;i<40;i++){
  const u=i/40
  const x=origin.x+52*u+sin(u*14)*1.14+(i%2)*.32,z=origin.z+30*u-1.72+cos(u*14)*.79
  flower(trail.at(x-origin.x,chart.height(x,z)-floor+.06,z-origin.z,-1.99+.51*sin(i)),i)
 }
 o.add(trail.finish(palette))
 return o
}

// Share the ordinary skin, smoke pool and harbour materials. Prepare one
// span per frame while still several hundred metres outside the wood.
export function hollowSigns(root,chart,g,palette){
 const came=newGround((chart.source||chart).country,180,700)
 const webs=[],lines=[],echoes=[],prints=[],snares=[],silks=[]
 let way,fresh,needles,shoot,silk,envelope,ring,breath=0,last,step=0,ice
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
  const under=came()
  if(under){
   const hit=h=>under(h.x-210,h.z-210,420)
   if(hit(dens.pineweaver))while(webs.length)dispose(webs.pop())
   if(way&&hit(dens.hollowking)){dispose(way);way=null}
   for(const o of prints)if(o)o.position.y=chart.height(o.position.x,o.position.z)+.1
  }
  const near=h=>hypot(q.x-h.x,q.z-h.z)
  const weaver=v.tracks?.['den:pineweaver/0'],king=v.tracks?.['den:hollowking/0']
  const pine=near(dens.pineweaver),east=near(dens.hollowking)
  if(pine<470&&wildGround(v,dens.pineweaver)){
   if(!needles)needles=add(warning())
   else if(!shoot)shoot=add(rootBurst(palette,false))
   else if(!silk)silk=add(rootBurst(palette,true))
   else if(!envelope)envelope=add(cocoon(palette))
   else if(!lines.length){
    const m=new Mason()
    for(const j of [-1,0,1])m.tube('plain',wool,[[.11*j,0,0],[.06*j,-.14,.45],[.035*j,0,1]],j?.017:.035,4)
    const line=add(m.finish(palette))
    lines.push(line,add(line.clone()))
   }
   else if(webs.length<cords.length)webs.push(add(span(chart,palette,webs.length)))
  }
  if(needles){
   needles.visible=false
   if(shoot)shoot.visible=false
   if(silk)silk.visible=false
   const show=pine<171&&wildGround(v,dens.pineweaver)&&(weaver?weaver.hp>0:!(v.taken?.['den:pineweaver/0']>t)&&!g.p?.gifts?.rootsnare)
   // The two supporting stays stretch back to the leaders during a swing.
   for(const o of lines)o.visible=false
   if(show&&weaver?.stage===1&&weaver.target&&!weaver.burn&&lines.length){
    const {x,y,z}=weaver
    let first,second,d1=Infinity,d2=Infinity
    for(const n of stems){
     if(v.felled[n.id])continue
     const d=(n.x-x)**2+(n.z-z)**2
     if(d<d1){second=first;d2=d1;first=n;d1=d}
     else if(d<d2){second=n;d2=d}
    }
    for(let i=0;i<2;i++){
     const n=i?second:first,o=lines[i]
     if(!n)continue
     const dx=n.x-x,dz=n.z-z,dy=chart.height(n.x,n.z)+12-y-2.6
     place(o,weaver,y+2.6)
     o.scale.z=hypot(dx,dy,dz)
     o.rotation.set(-Math.atan2(dy,hypot(dx,dz)),Math.atan2(dx,dz),0,'YXZ')
    }
   }
   for(const [i,o] of webs.entries())o.visible=show&&threaded(v,weaver,i)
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
   // Frost holds its moonlight even when the stained windows go dark.
   if(!ice){
    ice={...palette,stained:palette.stained.clone()}
    ice.stained.color.setScalar(.43)
   }
   if(!way)way=add(processionWay(chart,ice))
   else if(!fresh){const m=new Mason();flower(m);fresh=m.finish(ice)}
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
    const run=max(0,t-king.launch)*13,x=s.x+run*sin(s.yaw),z=s.z-run*cos(s.yaw)
    o.position.set(x,chart.height(x,z),z);o.rotation.y=-s.yaw
    body.update(t,dt,run?13:0,{move:'charge',wind:clamp(1-(king.launch-t)/1.82),run:clamp(run)},max(30,near(o.position)))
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
