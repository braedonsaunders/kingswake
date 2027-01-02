import {sign,boulder} from '../backwoods.js'
import {juniperMat} from '../herbs.js'
import {rankOf} from '../../shared/orders.js'
import {birch} from '../birch.js'
const {PI,sin,cos,ceil}=Math
const gold=0xd69c42,blue=0x174557,red=0x9d3423,tar=0x402b23,beam=0x805131,ash=0xbc905d
const sides=[-1,1]

// A bell pierced by a single long slot of daylight is the mark the crews
// look for from the water. Build both faces so it reads on the way out too.
function gate(m,high,far){
 const top=high?8:5.15
 for(const s of sides){
  m.box('rock',0x847568,3.2*s,-1,0,1.3,3.65,2.6)
  for(const f of sides){
   m.box('oak',tar,3.12*s,2.1,f,.48,top-2,.47)
   m.beam('oak',beam,[s*3.1,2.1,f],[s*1.45,4.05,f],.29,.29)
   if(!far){
    for(const y of [2.5,3.9,top-.5])m.box('plain',0x413c36,3.12*s,y,f,.51,.17,.51)
    m.lamp(2.74*s,3.07,f*1.37,1.35)
    m.box('oak',ash,s*3,3.04,f*1.25,.64,.1,.52)
   }
  }
  m.box('oak',beam,0,3.98,s,7.46,.46,.5)
  m.box('oak',tar,0,top-.38,s,8.05,.39,.54)
  m.beam('oak',beam,[3.1*s,top-2.3,0],[s*.93,top-.25,0],.27,.3)
  for(const f of sides)m.beam('oak',ash,[4*s,top,f*1.6],[0,top+2.23,f*1.6],.22,.25)
  for(const f of sides)m.face('oak',blue,[0,top+2.32,-1.7*f],[4.21*s,top,-1.7*f],[4.21*s,top,1.7*f],[0,top+2.32,1.7*f],.7)
  m.box('oak',blue,0,4.34,s*1.1,6.7,.56,.15)
  m.box('brass',gold,0,4.38,s*1.21,6.7,.05,.05)
  if(!far)for(let i=-7;i<=7;i++)m.box('brass',gold,i*.42,4.64,s*1.21,.07,.07,.06)
 }
 m.box('oak',beam,0,top-.48,0,4.6,.33,.38)
 m.box('brass',gold,0,top+2.22,0,.16,.19,3.75)
 if(high){
  // A throwing line hung by its bight, with corks seized to the free end.
  for(const side of sides){
   m.box('oak',red,2.23*side,-1,-1.1,.89,2.08,.078)
   if(far)continue
   const hook=m.at(2.23*side,3.19,-1.21)
   hook.tube('plain',0x322623,[[0,.26,.07],[0,-.04,0],[0,-.11,-.27],[0,.07,-.37]],.043)
   for(let j=0;j<6;j++){
    const cord=Array.from({length:29},(_,i)=>{
     const a=i*PI/14,r=.19+.036*j
     return [r*sin(a)*(1-.34*cos(a)),.062-(.46+.043*j)*(1-cos(a)),-.09-.033*j-.036*sin(2*a)]
    })
    hook.tube('hemp',j%2?0xb08757:0xd2b478,cord,.042,6)
   }
   const x=.35*side
   hook.tube('hemp',ash,[[0,0,-.21],[x,-.4,-.28],[x,-1.5,-.34]],.024)
   for(let j=0;j<3;j++){
    const y=-.71-.34*j
    hook.facets('oak',0xc1874a,x,y,-.32,.096,.21,.089,8)
    for(const h of [0,.18])hook.facets('hemp',tar,x,y+h,-.32,.102,.03,.102,8)
   }
  }
  // Rolled lip, waist, shoulder and a separate striker below the mouth.
  m.facets('plain',tar,0,5.14,0,.074,2.55,.074,8)
  m.facets('brass',gold,0,5.05,0,.16,.3,.10,8)
  m.facets('plain',0x38271c,0,5.45,0,.91,.04,.91,22)
  m.round('brass',0xb0692f,0,5.12,0,.24,.25,.21,12)
  for(const h of [5.65,5.79,6.84])m.round('brass',0xf5c66f,0,h,0,h>6.8?.61:1.01,.058,h>6.8?.6:1,24)
  m.facets('brass',gold,0,5.48,0,1.02,.17,.96,18)
  m.facets('brass',0x9e6331,0,5.65,0,.97,.41,.66,18)
  m.facets('brass',gold,0,6.06,0,.66,.92,.54,18)
  m.facets('brass',0xdeaf65,0,6.98,0,.54,.32,.12,18)
  for(const f of sides){
   m.box('oak',red,f*2.23,1.01,1.1,.89,2.94,.075)
   m.box('oak',red,f*2.23,1.01,-1.1,.89,2.94,.075)
   for(const side of sides){
    m.box('brass',gold,f*2.23,1.27,side*1.15,.89,.117,.07)
    m.box('brass',gold,f*2.23,1.51,side*1.15,.89,.071,.07)
   }
  }
  if(!far){
   m.beam('oak',ash,[.88,top-.4,0],[2.87,1.24,0],.053,.053)
   m.put('coil',2.6,.05,-.8,.1,1.25)
  }
 }
}
function colour(m,y,long){
 m.facets('oak',beam,0,y,0,.105,4.45,.064,7)
 m.facets('brass',gold,0,y+4.4,0,.16,.37,.018,7)
 for(const f of sides){
  const a=m.at(0,y+4.27,f*.025,f<0?PI:0)
  a.face('flag',long?red:blue,[0,0,0],[2.6,-.1,0],[2,-.63,0],[0,-.66,0],1,[0,0,1,0,1,1,0,1])
  a.face('flag',gold,[0,-.66,0],[2,-.63,0],[2.65,-1.07,0],[0,-1.12,0],1,[0,0,1,0,1,1,0,1])
 }
}
// The mess serves both watches out here. The last place stays set.
function yard(b,ground){
 drying(b,ground)
 boards(b,ground,0,-53,12)
 boards(b,ground,-1.62,-2.8,16)
 boards(b,ground,-8.72,-9.25,9,true)
 boards(b,ground,5.84,10,9,true)
 boards(b,ground,0,63,13)

 const soup=b.at(-5.8,ground(-5.8,-4.5),-4.5,0)
 for(const f of sides){
  soup.box('oak',tar,f*1.52,-.38,0,.16,3.57,.16)
  soup.beam('oak',ash,[f*1.52,2,0],[f*.7,3,0],.12,.12)
  soup.put('bowl',.72*f,.79,.14,0,1.3)
  soup.put('bowl',.63*f,.79,-.19,0,1.1)
  soup.put('barrel',f*1.94,-.07,0,.2,1.06)
  for(let i=0;i<7;i++){
   const x=(i-3)*.51,c=i%2?red:0xe6b771
   for(const v of sides)soup.face('oak',c,[x-.26*v,3.25,0],[x+.26*v,3.25,0],[x+.26*v,2.64,f*1.64],[x-.26*v,2.64,f*1.64],.55)
   soup.box('oak',c,x,2.45,f*1.63,.51,.2,.044)
  }
  soup.box('oak',beam,0,2.59,f*1.6,3.62,.12,.12)
  soup.beam('oak',beam,[-1.53*f,2.56,-1.64],[-1.53*f,2.56,1.64],.11,.1)
  soup.lamp(f*1.52,2.22,.22,1.22)
 }
 soup.box('oak',tar,0,3.13,0,3.85,.15,.15)
 // Spare oars by the two slips. Paint the ends so the hand picking
 // them up in a hurry can tell the long stroke from the short.
 for(const f of sides){
  const m=b.at(-5*f,ground(-5*f,16*f),16*f,PI/2*f)
  for(const t of sides){
   m.box('oak',beam,t*1.35,-.28,0,.18,2.48,.18)
   m.box('oak',tar,0,t>0?1.93:.45,0,3.08,.16,.18)
  }
  for(let i=-3;i<=3;i++){
   sweep(m,.36*i,i)
  }
  m.put('coil',0,.045,.57,.2,1.36)
  m.put('keg',1,.03,.56,0,.93)
 }
}
// A sweep has a loom you can close your hand round, a shoulder, a long
// hollow-faced blade and a bare ash edge where it scrapes on the gravel.
function sweep(m,x,i){
 const h=i%2?3.09:3.55,c=i%2?blue:red
 m.facets('oak',ash,x,.04,.14,.031,h-1.09,.042,8)
 const sections=[[0,.038],[.16,.071],[.29,.083],[.67,.091],[.72,.092],[.79,.092],[.96,.092],[.981,.085],[.996,.057],[1,.024]]
 for(const side of sides){
  const p=(j,f)=>{const [t,w]=sections[j];return [x+w*f,h-1.16+t*1.16,.14+side*(f?.013:.037-.016*t)+.014*sin(t*4+i)]}
  for(let j=1;j<sections.length;j++)for(const edge of sides){
   const f=edge*side,k=j-1,paint=j===5?0xd9b065:j<3||j>7||j===7&&i===edge?ash:c
   m.face('oak',paint,p(k,0),p(k,f),p(j,f),p(j,0),.82)
   if(side===1){
    const back=v=>[v[0],v[1],v[2]-.026]
    m.face('oak',ash,p(k,f),back(p(k,f)),back(p(j,f)),p(j,f))
   }
  }
 }
}
function drying(b,ground){
 const m=b.at(2.34,ground(2.34,.6),.6,-PI/2)
 for(const f of sides){
  m.box('oak',tar,f*2,-.26,0,.16,2.63,.16)
  m.box('oak',beam,f*2,.04,0,.24,.15,1.32)
  m.beam('oak',beam,[2*f,1.4,0],[1.36*f,2.16,0],.12,.12)
  m.lamp(2*f,2.28,.31,1.15)
 }
 m.box('oak',beam,0,2.11,0,4.35,.16,.22)
 for(let i=-2;i<=2;i++){
  const a=m.at(i*.74,0,0,0)
  a.box('oak',ash,0,1.98,0,.08,.08,.88)
  for(const sign of sides){
   const q=a.at(0,0,.29*sign,sign===1?0:PI)
   const c=[0x3f5860,0x893b2a,0xa07b42,0x46544d,0x75503a][(i+3+sign)%5]
   q.beam('hemp',tar,[0,2,.03],[0,1.8,0],.04,.03)
   q.facets('oak',c,0,1.72,0,.23,.18,.085,8)
   for(const f of sides){
    q.beam('oak',c,[f*.21,1.72,0],[f*.302,1.03,.06],.132,.139)
    q.box('oak',ash,f*.30,1.01,.06,.14,.065,.15)
    q.beam('oak',c,[f*.084,1.71,0],[f*.114,.45+.065*sin(i+f),0],.194,.262)
    q.beam('oak',c,[f*.094,1.71,.116],[f*.148,.45+.065*sin(i+f),.115],.15,.073)
   }
   q.box('oak',tar,0,1.23,.157,.42,.055,.04)
   for(let j=0;j<3;j++)q.box('brass',gold,.041,1.31+j*.14,.153,.036,.037,.024)
  }
 }
}
// Narrow runs of split logs over the hollows, each bearing on the bank.
function boards(b,ground,x,z,n,across=false){
 for(let i=0;i<n;i++){
  const u=i*.31,w=.76+.056*sin(9*i+z),cx=x+(across?u:0),cz=z+(across?0:u)
  const m=b.at(cx,ground(cx,cz),cz,across?PI/2:0)
  m.box('oak',[0x97704b,0xa4845e,0x8f714f,0x856245][i%4],.034*cos(i),-.096,0,2*w,.15,.29)
  for(const f of sides)m.box('plain',tar,f*.55,.053,0,.035,.005,.033)
 }
}
function brassRing(m){
 m.beam('plain',0x4e4234,[0,1.965,.11],[0,1.99,.32],.024,.024)
 m.box('plain',0x36281d,0,1.971,.31,.042,.041,.019)
 for(const f of sides)m.beam('oak',0x743820,[0,1.995,.278],[f*.034,1.758,.296],.029,.017)
 const arc=Array.from({length:38},(_,i)=>{
  const a=.47+i*.156,r=.102+.0018*sin(i*4.8)
  return [r*sin(a),1.668-r*cos(a),.306+.006*sin(a*3)]
 })
 m.tube('brass',0xc19049,arc,t=>.013+.0012*cos(31*t),10,(_,d)=>.9+.085*sin(138*d))
 for(const [x,y,z] of [arc[0],arc.at(-1)])m.facets('brass',0xe7be73,x,y-.012,z,.014,.024,.014,8)
}
export function secondBell(b,site,far=false,ground){
 const home=site.id==='second-bell'
 if(home&&!far)yard(b,ground)
 for(const {x,z,a,w} of site.settle.walls){
  const m=b.at(x,0,z,a)
  m.box('rock',0x837567,0,-2,0,w,3.37,.79)
  m.box('oak',tar,0,1.32,0,w,2.48,.44)
  if(!far){
   const n=ceil(w/.48),d=w/n
   for(let i=0;i<n;i++){
    const u=(i+.5)*d-w/2,y=3.93+.11*sin(i*9.1),c=[0x835735,0x795237,0x67462f,0x775136][i%4]
    m.facets('oak',c,u,1.25,0,d*.59,y-1.25,d*.53,7)
    m.facets('oak',ash,u,y,0,d*.53,.42,.024,7)
   }
   for(const f of sides){
    for(const h of [1.37,3.48])m.box('oak',beam,0,h,f*.25,w,.2,.19)
    const count=ceil(w/4)
    for(let i=0;i<count;i++){
     const u=(i+.5)*w/count-w/2
     m.beam('oak',tar,[u-1.7,1.52,f*.33],[u+1.7,3.45,f*.33],.13,.15)
     m.put('shield',u,2.45,f*.46,f<0?PI:0,1.16,i%2?red:blue)
    }
   }
  }
 }
 for(const f of home?sides:[1])gate(b.at(0,0,24*f),f<0,far)
 for(const t of site.settle.buildings)if(t.type==='lookout'){
  const m=b.at(t.x,t._y||0,t.z,t.a)
  colour(m,t.h+4.6,t.h>7)
  for(let i=0;i<4;i++){
   const a=m.at(0,t.h,0,i*PI/2)
   a.box('oak',blue,0,-.55,2.23,4.63,.48,.19)
   a.box('oak',gold,0,-.55,2.33,4.64,.06,.08)
   if(i){
    a.box('oak',beam,0,.88,2.11,4.35,.12,.14)
    for(const f of sides)a.beam('oak',tar,[2*f,-4.2,2.1],[-2*f,-.48,2.1],.24,.18)
    if(!far)for(let j=-3;j<=3;j++)a.box('oak',beam,j*.53,0,2.12,.1,.88,.1)
   }
  }
 }
}
// Burritt Island. The surveyed juniper is mostly west of the litter
// track in local coordinates. The bare ledge comes down to the other beach.
function eastBank(kit){
 const {b,ground,site}=kit
 const shelves=[
  [-16,-53,8,2.2],[-10,-56,5,1.56],[-8,-51,5,1.54],[-15,-44,8,1.88],
  [-7.5,-42,4,1.34],[-9,-33,6,1.1],[-16,-28,8,1.7],[-5.8,-27,4,1.22],
  [7,-54,7,1.64],[13,-52,9,2.24],[20,-54,8,2.14],[6,-47,6,1.88],
  [11,-44,7,1.88],[17,-43,8,2.61],[8,-37,7,1.95],[14,-35,8,2.25],
  [17,-29,5,1.7],[5.5,-31,4,1.34]
 ]
 for(const [i,[x,z,w,h]] of shelves.entries()){
  for(let j=0;j<3;j++){
   const u=x+j*.26,v=z-j*1.33
   boulder(b,u,ground(u,v)-.09*j,v,w*(1-.18*j),h*(1-.14*j),w*.63,
    {seed:i*3+j,a:.27,moss:i%4===0?1:0,fine:2,tint:[0xb4a8a1,0x98939a,0xada7a2][j]})
  }
 }
 // Spots sampled from the two-metre wood survey. The slip stays clear.
 for(const [i,[x,z]] of [[-6,-52],[-12,-49],[-14,-46],[-14,-43],[-12,-40],
  [-10,-40],[-8,-37],[-6,-37],[-12,-34],[-14,-34],[-8,-31],[-14,-31],
  [-16,-31],[-6,-28],[-10,-28],[16,-34],[16,-31],[18,-31]].entries()){
  for(const side of sides)juniperMat(kit,x+.61*side,z+.31*side,.9+.25*(i%4),i+side)
 }
 // Follow the two bends of the actual footpath. Keep the edges broken
 // where shingle has worked up through the tread.
 for(const [x,z,u,v,r] of site.settle.paths.slice(0,2)){
  const n=ceil((v-z)*2)
  const at=(i,f)=>{
   const X=x+(u-x)*i/n+f*(r+.1*sin(i+f)),Z=z+(v-z)*i/n
   return [X,ground(X,Z)+.043,Z]
  }
  for(let i=0;i<n;i++){
   if(z+(v-z)*i/n< -49.4)continue
   const quad=[at(i,-1),at(i+1,-1),at(i+1,1),at(i,1)]
   b.face('rock',0xc5a689,...quad,.97,quad.flatMap(([x,,z])=>[x/3,z/3]))
   const [X,Y,Z]=at(i,i%2?1:-1)
   boulder(b,X,Y-.04,Z,.13+.11*cos(i),.13,.24,{seed:i,fine:1,moss:0})
  }
 }
}
export function watchKit(kit){
 const {site,ground,moving}=kit
 if(!moving)return
 eastBank(kit)
 sign(kit,'SECOND BELL',{x:0,y:4.62,z:-25.27,a:PI,w:3.86,h:.56,px:384,lit:true,border:true,wood:['#18374c','#12354b']})
 // Mark the sides of the landing without narrowing the run for a litter.
 const foot=kit.b.at(0,-site.y,-79)
 for(const side of sides){
  const m=foot.at(side*1.92,0,0)
  m.round('oak',tar,0,-5,0,.17,10.4,.136,9)
  for(let i=0;i<5;i++)m.round('oak',i%2?0xffdfaa:red,0,1.06+i*.59,0,.174,.57,.167,9)
  m.box('oak',beam,0,4.05,0,.73,.18,.73)
  m.lamp(0,5.24,0,2)
  m.round('brass',gold,0,5.4,0,.14,.3,.02)
  kit.lights.push({x:side*1.92,y:4.57-site.y,z:-79,power:12,colour:0xffb359})
  for(const z of [-66,-54]){
   const a=kit.b.at(side*1.82,-site.y,z)
   a.round('oak',beam,0,-4.5,0,.16,7,.13)
   a.lamp(0,3.16,0,1.31)
   a.round('oak',red,0,1.77,0,.17,.56)
  }
 }
 const hull=moving(m=>birch(m),-5,-site.y+.23,-74,.35)
 hull.rotation.z=PI
 const rack=moving(m=>{
  for(const side of sides)m.box('oak',beam,side*.7,0,0,.12,1.94,.11)
  m.box('oak',tar,0,1.9,0,1.83,.11,.15)
  m.put('shield',0,.35,.14,PI,1.24,blue)
  brassRing(m)
 },5,ground(5,-13.65),-13.65,-PI/2)
 const wall=moving(m=>{
  m.box('oak',beam,0,1.77,0,2.33,.14,.18)
  for(const f of sides){
   m.beam('oak',tar,[f*.38,1.79,.13],[0,1.4,.23],.064,.045)
   m.tube('hemp',ash,[[f*.18,1.54,.25],[f*.15,1.39,.3],[f*.09,1.47,.31],[0,1.38,.29]],.036,6)
  }
  m.put('shield',0,.14,.23,0,1.2,blue)
 },-6,ground(-6,-23.26),-23.26,0)
 const net=moving(m=>{
  for(const f of sides)m.box('oak',beam,2*f,-.3,0,.14,3.34,.15)
  for(let i=-8;i<=8;i++){
   const x=.237*i
   m.tube('hemp',ash,[[x,2.8+.05*x*x,0],[x,1.45,.24],[x,.4+.13*x*x,0]],.016,5)
   m.put('coil',x,.22+.13*x*x,0,0,.27)
  }
  for(let j=0;j<10;j++){
   const r=j/9,y=.4+2.4*r
   m.tube('hemp',ash,[-2,-1,0,1,2].map(x=>[x,y+(.13-.08*r)*x*x,.24*sin(PI*r)]),.014,5)
  }
 },8,ground(8,23),23,PI)
 const flags=moving(m=>{
  m.box('oak',tar,0,2.59,0,1.9,.12,.18)
  for(const f of sides){
   m.box('oak',blue,f*.38,1.05,0,.72,1.58,.1)
   m.box('brass',gold,f*.38,1.2,0,.74,.1,.12)
   m.beam('oak',red,[f*.27,2.49,0],[f*.72,1.54,.08],.28,.18)
  }
 },8.9,ground(8.9,7.65),7.65,-PI/2)
 // The names sit below the watch shields, on the inside of the wall.
 const names=sign(kit,'BRASS   ·   THIMBLE',{x:-9,y:1.92,z:-23.54,w:2.5,h:.42,px:96,double:false,border:true})
 const bowl=moving(m=>{
  m.put('bowl',0,0,0,0,1.48)
  m.beam('oak',ash,[.05,.08,0],[.2,.18,0],.02,.02)
 },-5.8,ground(-5.8,-4.5)+.792,-4.5)
 const oar=moving(m=>sweep(m,0,1),-7.2,ground(-7.2,-4),-4,-.48)
 const answer=moving(m=>{
  m.box('oak',tar,0,3.88,0,1.54,.19,.36)
  m.facets('brass',gold,0,3.42,0,.31,.43,.11,16)
  m.facets('brass',gold,0,3.18,0,.47,.24,.31,16)
  m.facets('brass',gold,0,3.1,0,.51,.085,.48,16)
  m.facets('plain',tar,0,2.95,0,.063,.33,.072,8)
  m.tube('hemp',ash,[[.04,3.06,0],[.78,3.61,.04],[1.83,3.46,.06],[1.96,1.1,.04],[1.91,.98,0],[1.83,1.1,0],[1.96,1.4,0]],.026,6)
 },0,0,24)
 const dog=moving(m=>{
  for(const f of sides)m.box('oak',ash,.18*f,-.04,0,.35,.13,1.14)
  m.put('dog',0,.09,0,-1.4,1)
  m.put('coil',0,.1,.43,.1,.58)
 },4,-site.y,88)
 let near=false,lastStroke=0,reply=0
 const ring=(g,z,rate)=>{
  const at={...kit.toWorld(0,z),y:site.y+3.2}
  g.sound?.emit('bell',{at,v:.68,rate})
 }
 kit.turn=({g,t,d})=>{
  const p=g.p,rank=rankOf(p,'cutwardens')
  flags.visible=rank>0
  rack.visible=rank>=2
  wall.visible=rank>=3
  net.visible=!!p?.jobs?.done?.['bell.line']
  const done=p?.jobs?.done,drill=p?.jobs?.open?.['bell.answer'],stage=drill?.s||0
  names.visible=bowl.visible=!!done?.['bell.bowl']
  oar.visible=done?.['bell.bowl']?.e==='oars'
  answer.visible=!!done?.['bell.answer']||stage>=2
  dog.visible=stage===3
  if(dog.visible)dog.position.y=-site.y+.046*sin(t*2.2)
  if(stage!==lastStroke){
   if(stage===5)ring(g,24,1.16)
   if(stage===6)ring(g,-24,.85)
   lastStroke=stage
  }
  // Two different answers on later returns. The families call from
  // shore first, the last crew from the deep landing.
  if(d>150)near=false
  if(!near&&d<90&&done?.['bell.answer']){
   near=true
   const shore=done['bell.answer'].e==='shore'
   ring(g,shore?24:-24,shore?1.16:.85)
   reply=t+1.45
  }
  if(reply&&t>=reply){
   reply=0
   const shore=done?.['bell.answer']?.e==='shore'
   ring(g,shore?-24:24,shore?.85:1.16)
  }
  const end=p?.jobs?.done?.['bell.coats']?.e
  hull.visible=!end||end==='tow'
  hull.position.y=-site.y+(end?0:.23)+.056*sin(t*1.7)
  hull.rotation.z=(end?0:PI)+.048*sin(t*1.35)
 }
}
