import {legendary} from '../shared/legendParts.js'
// Fit to the outside of the rail. The hinges are clear of cargo, gun
// crews and the swept path of the oars even on the smallest craft.
import {fightingRail,galleryRise} from './shipCarving.js'
import {burning} from './flames.js'
import {Mason} from './portsMason.js'
import {lathe,slab} from './timbers.js'
import {liveries} from '../shared/navy.js'
import {rigged,shipParts} from '../shared/seaPrizes.js'
const tar=0x251d23,brass=0xe3ab4f,red=0x943629,bone=0xffde8a,iron=0x49464f
const {PI,sin,cos}=Math
function loop(b,x,y,z,r,t,metal=brass,n=24){
 b.tube('brass',metal,Array.from({length:n+1},(_,i)=>[x,y+r*cos(i*2*PI/n),z+r*sin(i*2*PI/n)]),t,n===24?8:5)
}
export function cage(b,x=0,y=0,z=0){
 const m=b.at(x,y,z)
 lathe(m,'brass',tar,0,0,0,[[.18,0],[.31,.08],[.32,.14],[.24,.2],[.24,.79],[.36,.85],[.36,.89],[.14,1.09],[.07,1.17]],12)
 lathe(m,'glass',bone,0,0,0,[[.252,.2],[.272,.38],[.25,.79]],12)
 for(let i=0;i<8;i++){
  const u=.28*sin(i*PI/4),v=.28*cos(i*PI/4)
  m.beam('brass',brass,[u,.16,v],[u,.82,v],.033)
 }
 for(const h of [.16,.5,.81])lathe(m,'brass',brass,0,h,0,[[.29,0],[.29,.035]],12)
 loop(m,0,1.22,0,.12,.024)
 for(const sign of [-1,1]){
  const w=m.at(0,.2,sign*.29,sign*.52)
  w.box('oak',red,.2,.3,0,.39,.62,.04)
  for(const j of [.08,.51])w.box('brass',brass,.2,j,0,.42,.052,.057)
 }
}
export function bellFloat(m){
 lathe(m,'oak',red,0,0,0,[[.27,-.17],[.43,.04],[.44,.18],[.36,.32],[.001,.33]],16)
 for(const h of [.04,.2])lathe(m,'brass',brass,0,h,0,[[.445,0],[.444,.035]],16)
 for(const e of [-1,1])m.beam('oak',tar,[e*.32,.2,0],[e*.32,1.14,0],.078)
 m.beam('brass',brass,[-.42,1.15,0],[.42,1.15,0],.068)
 lathe(m,'brass',brass,0,.53,0,[[.28,0],[.28,.05],[.17,.19],[.14,.37],[.05,.45],[.04,.62]],16)
 lathe(m,'brass',tar,0,.42,0,[[.01,0],[.065,.06],[.015,.2]],10)
}
function shears(m){
 m.beam('oak',tar,[0,-.5,0],[0,1.32,0],.115)
 for(const s of [-1,1]){
  const z=s*.046
  loop(m,z,.36,s*.28,.188,.05)
  m.beam('brass',brass,[z,.48,s*.2],[z,1.23,-s*.13],.092)
  slab(m,'brass',bone,[[z,1.13,0],[z,2.08,-s*.69],[z,1.62,-s*.563],[z,1.12,-s*.18]],.072)
  m.beam('brass',iron,[z,1.12,-s*.17],[z,1.62,-s*.55],.063)
 }
 m.beam('brass',brass,[-.17,.95,0],[.17,.95,0],.17)
}
export function mount(s,k,sign){
 const t=sign*.87,castle=fightingRail(s,k,sign),gallery=galleryRise(s.hull,t)
 // The lit gallery flares out over the gun deck and stands higher aft.
 const rim=Math.max(castle,gallery-.28),over=gallery?.68:castle?.32:0
 const q=Math.min(1.24,.38+k.half*.066)
 return {x:sign*(k.width(t)+over+.31*q),y:k.sheer(t)+k.wall(t)+rim+.32*q,z:t*k.half,q}
}
// Stitched, forked signal flags and a suspended brass weighing beam.
// Both the trophy and its parent use the same profile at different scales.
export function colours(b,h,cloth){
 b.beam('oak',tar,[0,0,0],[0,h,0],h*.034)
 for(const f of [.54,.94,1])b.box('brass',brass,0,h*f,0,h*.054,h*.023,h*.054)
 for(let i=0;i<12;i++){
  const point=(u,v)=>[sin(u*9)*.058*h,(.94-v*.35+u*.07)*h,(u*.74-Math.abs(.5-Math.abs(v-.5))*Math.max(0,u-.45)*.68)*h]
  for(let j=0;j<4;j++){
   const face=[point(i/12,j/4),point(i/12,(j+1)/4),point((i+1)/12,(j+1)/4),point((i+1)/12,j/4)]
   const dye=i===2||i===3?bone:i===1||i===4?brass:cloth
   b.face('plain',dye,...face);b.face('plain',dye,...face.reverse())
  }
 }
}
function balance(b,r){
 const p=(x,y,z)=>[x*r,y*r,z*r]
 b.beam('brass',brass,p(0,0,0),p(0,1.69,0),r*.08)
 loop(b,0,1.7*r,0,.14*r,.04*r)
 for(const side of [-1,1]){
  const y=1.39+side*.15
  b.beam('brass',brass,p(0,1.39,0),p(0,y,side),r*.095)
  for(let i=0;i<3;i++){
   const a=2*PI*i/3
   b.beam('brass',iron,p(0,y,side),p(.336*sin(a),y-.68,side+.336*cos(a)),r*.025)
  }
  lathe(b,'brass',brass,0,(y-.84)*r,side*r,[[.01,0],[.21,.04],[.34,.16],[.36,.2],[.31,.21],[.01,.035]].map(([x,h])=>[x*r,h*r]),16)
 }
}
function spindle(m,r=1){
 lathe(m,'brass',brass,0,-.21*r,0,[[.13,0],[.16,.21],[.41,.25],[.4,.36],[.21,.41],[.21,1.08],[.4,1.14],[.4,1.28],[.08,1.29],[.075,1.76]].map(([a,y])=>[a*r,y*r]),16)
 for(let i=0;i<8;i++)lathe(m,'oak',i%3?bone:red,0,(.2+i*.083)*r,0,[[.27*r,0],[.31*r,.052*r],[.28*r,.084*r]],12)
 m.beam('brass',tar,[0,1.55*r,0],[0,1.55*r,-.63*r],.102*r)
}
function windlass(m,r){
 const v=(x,y,z)=>[x*r,y*r,z*r]
 for(const side of [-1,1]){
  loop(m,.28*r*side,.65*r,0,.53*r,.075*r,tar)
  m.beam('oak',tar,v(.35*side,-.25,0),v(.35*side,.7,0),.108*r)
  for(let i=0;i<6;i++){
   const a=i*PI/3
   m.beam('brass',brass,v(.28*side,.65,0),v(.28*side,.65+.6*sin(a),.6*cos(a)),.06*r)
  }
 }
 for(let j=-2;j<=2;j++)loop(m,j*.1*r,.65*r,0,.29*r,.083*r,j%2?iron:brass,12)
}
function perch(m,h){
 const v=(x,y,z)=>[x*h,y*h,z*h]
 m.beam('oak',tar,v(0,0,0),v(0,1,0),h*.056)
 m.beam('oak',brass,v(0,.85,-.21),v(0,.85,.21),h*.061)
 for(const e of [-1,1]){
  m.beam('oak',red,v(0,.61,0),v(0,.86,e*.16),h*.039)
  m.tube('brass',brass,[v(0,.84,e*.18),v(0,.92,e*.24),v(0,1.06,e*.26)],t=>h*(.04-t*.035),7)
 }
 lathe(m,'oak',0x865330,0,.8*h,0,[[.04,0],[.19,.09],[.21,.16],[.18,.16],[.05,.052]].map(([x,y])=>[x*h,y*h]),16)
}
function scoop(m){
 m.beam('oak',tar,[0,-.39,0],[0,.27,0],.12)
 lathe(m,'oak',red,0,.22,0,[[.03,0],[.27,.07],[.37,.65],[.34,.74],[.3,.68],[.21,.11],[.04,.08]],16)
 for(const y of [.39,.84])lathe(m,'brass',brass,0,y,0,[[.3+(y-.39)*.16,0],[.31+(y-.39)*.16,.06]],16)
 loop(m,0,1.04,0,.31,.048)
}
function horns(m,r){
 for(const e of [-1,1]){
  const path=[[0,.04,0],[e*.23,.36,-.19],[e*.41,.62,-.48],[e*.46,1.1,-.68],[e*.39,1.55,-.58]]
  m.tube('brass',brass,path.map(p=>p.map(x=>x*r)),t=>r*(.134+.083*Math.pow(t,5)),14)
  const x=.39*e*r
  lathe(m,'plain',tar,x,1.54*r,-.58*r,[[.18*r,0],[.17*r,.036*r],[0,.031*r]],14)
  lathe(m,'brass',bone,x,1.51*r,-.58*r,[[.23*r,0],[.235*r,.037*r],[.2*r,.066*r]],14)
 }
}
function yoke(m,r){
 const v=(y,z)=>[0,y*r,z*r]
 m.tube('oak',red,[v(.41,-1),v(.75,-.92),v(.92,-.6),v(.72,0),v(.92,.6),v(.75,.92),v(.41,1)],.126*r,12)
 for(const e of [-1,1]){
  m.beam('oak',tar,v(-.28,.57*e),v(1,.57*e),.137*r)
  loop(m,0,.4*r,e*.81*r,.17*r,.047*r)
 }
 loop(m,0,.98*r,0,.23*r,.05*r)
}
// The other five captains are met on patrol. Their gear seats in the
// same socket as the challenge prizes and uses the same ship materials.
function chest(m){
 m.beam('oak',tar,[0,0,0],[0,.93,0],.19)
 for(const e of [-1,1])m.beam('brass',brass,[0,.12,0],[0,.78,e*.55],.086)
 for(let i=0;i<4;i++)m.box('oak',i%2?0x814426:0x924827,0,.84+i*.126,0,.71,.123,1.24)
 for(let j=0;j<9;j++){
  const a=j*PI/9,b=(j+1)*PI/9
  m.beam('oak',0x914632,[cos(a)*.35,1.28+sin(a)*.35,0],[cos(b)*.35,1.28+sin(b)*.35,0],.074,1.24)
 }
 for(const side of [-1,1]){
  const z=side*.45
  m.tube('brass',brass,[[.37,.79,z],...Array.from({length:11},(_,j)=>[.376*cos(j*PI/10),1.28+.376*sin(j*PI/10),z]),[-.37,.79,z]],.047,6)
  m.box('brass',brass,side*.371,1.17,0,.045,.29,.22)
  m.box('brass',tar,side*.4,1.18,0,.025,.127,.05)
  m.box('oak',0x814426,0,1.38,side*.603,.56,.18,.05)
 }
 loop(m,0,1.99,0,.39,.069)
 for(let i=0;i<6;i++)m.beam('brass',bone,[0,1.99,0],[0,1.99+.34*cos(i*PI/3),.34*sin(i*PI/3)],.062)
}
function seal(m){
 m.beam('brass',brass,[0,0,0],[0,1.51,0],.14)
 for(const side of [-1,1]){
  m.beam('oak',red,[0,1.05,side*.22],[0,.14,side*.49],.092,.21)
  for(let i=0;i<9;i++){
   const a=side*i*PI*2/9,b=side*(i+1)*PI*2/9
   m.face('plain',red,[side*.09,1.49,0],[side*.09,1.49+.63*cos(a),.63*sin(a)],[side*.09,1.49+.63*cos(b),.63*sin(b)])
  }
  loop(m,.094*side,1.49,0,.63,.072)
  for(const z of [-.26,.26])m.beam('brass',bone,[.11*side,1.17,z],[.11*side,1.82,z],.1)
  m.beam('brass',bone,[.11*side,1.62,-.4],[.11*side,1.62,.4],.111)
 }
}
function brazier(m){
 lathe(m,'brass',iron,0,0,0,[[.16,0],[.15,.25],[.079,.32],[.12,.91],[.32,1.01],[.29,1.15],[0,1.16]],16)
 for(let i=0;i<10;i++){
  const a=i*PI/5
  m.beam('brass',tar,[.26*cos(a),1,.26*sin(a)],[.55*cos(a),1.92,.55*sin(a)],.058)
 }
 for(const [r,h] of [[.35,1.26],[.5,1.74]])lathe(m,'brass',brass,0,h,0,[[r,0],[r+.011,.07]],16)
 lathe(m,'plain',0xd2521d,0,1.15,0,[[.28,0],[.41,.41],[.33,.58],[0,.72]],9)
}
function drum(m){
 m.beam('oak',tar,[0,0,0],[0,.75,0],.147)
 lathe(m,'oak',red,0,.57,0,[[0,0],[.53,0],[.52,.92],[0,.92]],18)
 for(const h of [.58,1.41])lathe(m,'brass',brass,0,h,0,[[.55,0],[.56,.092],[.49,.095]],18)
 lathe(m,'oak',bone,0,1.48,0,[[.51,0],[.51,.03],[0,.03]],18)
 for(let i=0;i<18;i++){
  const a=i*PI/9,b=(i+1)*PI/9
  m.beam('oak',bone,[.54*cos(a),i%2?.65:1.42,.54*sin(a)],[.54*cos(b),i%2?1.42:.65,.54*sin(b)],.031)
 }
 for(const e of [-1,1]){
  m.beam('oak',tar,[0,1.48,e*.37],[0,2.1,-e*.46],.058)
  m.box('oak',brass,0,2.1,-e*.46,.15,.16,.17)
 }
}
function shuttle(m){
 for(const sign of [-1,1]){
  const p=[[0,0,0],[0,.48,.37*sign],[0,1.59,.37*sign],[0,2.28,0]]
  m.tube('oak',0x9d5123,p,.092,9)
 }
 lathe(m,'brass',brass,0,.42,0,[[.08,0],[.07,1.36]],9)
 for(let i=0;i<8;i++)lathe(m,'oak',i<3?red:bone,0,.65+.112*i,0,[[.14,0],[.24,.04],[.23,.09],[.14,.116]],11)
 loop(m,0,1.88,0,.105,.036)
}
// Split pennants, stitched along the luff and cut back at the fly.
function swallow(b,start,length,height,cloth,hem){
 const [x,y,z]=start
 const point=(u,v)=>[x+sin(u*9)*length*.046,y+height*(.19*sin(4*u)-v),z+length*(u-.68*Math.min(v,1-v)*Math.max(0,2*u-1))]
 for(let i=0;i<16;i++)for(let j=0;j<8;j++){
  const face=[point(i/16,j/8),point(i/16,(j+1)/8),point((i+1)/16,(j+1)/8),point((i+1)/16,j/8)]
  const colour=i===1||j===7||!j?hem:cloth
  b.face('plain',colour,...face);b.face('plain',colour,...face.reverse())
 }
}
function beacon(b,x,y,z,r){
 const m=b.at(x,y,z),c=0x6e958b
 lathe(m,'brass',c,0,0,0,[[.03,-1.42],[1,-.84],[.86,-.64],[.86,.64],[1,.84],[.27,1.44],[0,1.73]].map(([a,h])=>[a*r,h*r]),10)
 lathe(m,'frost',0xd8ffff,0,0,0,[[.88,-.64],[.94,0],[.88,.64]].map(([a,h])=>[a*r,h*r]),10)
 for(let i=0;i<10;i++){
  const a=i*PI/5,u=r*.95*sin(a),v=r*.95*cos(a)
  m.beam('brass',tar,[u,-r*.84,v],[u,r*.84,v],.094*r)
  m.tube('plain',0xb3d6d6,[[u,-.77*r,v],[u,-r*(1.31+.45*sin(i*3)),v]],t=>r*.11*(1-.98*t),6)
 }
}
export function prizeRig(b,k,s,lights,root,palette){
 const {half,width,sheer}=k
 if(s.pale||legendary(s,'lantern')){
  const frost=palette.frost=palette.glass.clone()
  frost.emissive.setHex(0x67f7ff);frost.emissiveIntensity=2
  if(!s.pale){
   const h=sheer(.84)
   b.beam('oak',tar,[0,h,.84*half],[0,h+2,.84*half],.09)
   beacon(b,0,h+2,.84*half,.31)
  }
 }
 if(legendary(s,'swivel')&&half>4)for(const side of [-1,1]){
  const m=b.at(side*width(-.54),sheer(-.54),-.54*half,-side*.32)
  lathe(m,'brass',iron,0,0,0,[[.13,0],[.11,.14],[.07,.64],[.12,.69]],8)
  m.tube('brass',brass,[[0,.67,.32],[0,.71,.11],[0,.76,-.63],[0,.77,-.71]],t=>.14-.05*t+.026*cos(6*PI*t),12)
  m.tube('plain',tar,[[0,.77,-.708],[0,.77,-.72]],.072,10)
  m.beam('oak',tar,[0,.67,.2],[0,.45,.93],.065)
 }
 for(const sign of [-1,1]){
  const bow=sign<0
  const key=s.relics?.[bow?'bow':'stern']
  if(!shipParts[key]||!rigged(s,key))continue
  const {x,y,z,q}=mount(s,k,sign)
  const m=new Mason()
  for(const h of [-.49,-.32])m.beam('brass',brass,[0,h,0],[-sign*.48,h,0],.096)
  // Seat each trophy on the two clamps. The yoke and drum need a
  // transverse bed so both uprights bear on the same timber.
  if(key!=='night'&&key!=='tongs'){
   const fork=key==='warden'||key==='queen',h=fork?-.24:0
   lathe(m,'brass',iron,0,-.54,0,[[.096,0],[.1,.54+h],[.135,.56+h],[.126,.61+h],[0,.61+h]],12)
   if(fork){
    const x=key==='queen'?.43:0,z=x?0:.57
    m.beam('oak',tar,[-x,h,-z],[x,h,z],.14)
   }
  }
  if(key==='gold')chest(m.at(0,0,0,-.63))
  else if(key==='toll')seal(m.at(0,0,0,-.63))
  else if(key==='press')drum(m.at(0,0,0,-.63))
  else if(key==='snip')shuttle(m.at(0,0,0,-.63))
  else if(key==='gate'){
   brazier(m)
   lights.push(['flame',x,y+1.53*q,z,.82*q,1.06*q],['halo',x,y+1.69*q,z,2.4*q])
  }
  else if(key==='ox')horns(m,.97)
  else if(key==='warden')yoke(m,.83)
  else if(key==='match')scoop(m)
  else if(key==='bellows')perch(m,1.86)
  else if(key==='needle')spindle(m)
  else if(key==='queen')windlass(m,1)
  else if(key==='raid')colours(m,1.94,red)
  else if(key==='assize')balance(m,.94)
  else if(bow){
   m.beam('oak',tar,[0,-.5,0],[0,1.87,0],.11)
   m.beam('brass',brass,[0,1.85,.19],[0,1.85,-.94],.093)
   m.beam('brass',brass,[0,1.42,0],[0,1.84,-.42],.073)
   cage(m,0,.52,-.72)
   lights.push(['halo',x,y+q,z-.72*q,2.8])
  }else shears(m)
  const piece=m.finish(palette)
  piece.name=shipParts[key].name
  piece.position.set(x,y,z);piece.scale.setScalar(q);root.add(piece)
 }
 if(s.hunt==='ox'){
  horns(b.at(0,sheer(-.94),-half*.94),7.8)
  for(let i=0;i<4;i++){
   const t=.32+i*.16,y=sheer(t)
   for(const side of [-1,1]){
    const x=side*(width(t)+.25),h=8-i*1.39,z=half*t
    lathe(b,'brass',iron,x,y,z,[[.79,0],[.81,.57],[.48,.88],[.52,h],[.82,h+.34],[.73,h+.48],[.49,h+.38]],12)
    lights.push(['smoke',x,y+h,z,.85,5])
   }
  }
 }
 if(s.hunt==='warden'&&!s.post){
  for(const side of [-1,1]){
   const x=side*(width(.78)+.21),z=half*.78
   b.beam('oak',tar,[x,sheer(.78),z],[x,12,z],.64)
   b.beam('oak',tar,[x,sheer(.78),half*.42],[x,11,z],.34)
   yoke(b.at(x,10.7,z),5.5)
   windlass(b.at(x,7,z),3.1)
  }
 }
 if(s.hunt==='match'){
  for(let i=-1;i<=1;i++){
   const z=half*i*.71,y=sheer(i*.71),x=width(i*.71)+.54,h=16-i*2.5
   const p=b.at(x,y,z)
   p.beam('oak',tar,[-1.1,0,0],[0,2,0],.57)
   lathe(p,'plain',iron,0,0,0,[[1,0],[1.17,1.3],[.74,2.1],[.61,h-1.2],[1,h],[.71,h],[.53,h-1.8]],14)
   for(const v of [1,2.38,h-1.22,h-.34])lathe(p,'brass',v<2?brass:red,0,v,0,[[v<2?1.16:v>h-1?.96:.77,0],[v<2?1.19:v>h-1?1:.78,.24]],14)
   lights.push(['smoke',x,y+h,z,1.1,7],['halo',x,y+h,z,3.6],['flame',x,y+h-.56,z,1.45,1.83])
  }
 }
 if(s.hunt==='bellows'){
  for(const v of [-.76,.76]){
   const x=width(v),z=half*v
   b.beam('oak',tar,[-x,sheer(v),z],[x,11,z],.28)
   perch(b.at(x,sheer(v),z),v<0?15:19)
  }
  const m=b.at(-width(0)-1,sheer(0),0)
  lathe(m,'brass',iron,0,0,0,[[1.25,0],[2.3,.9],[1.37,2.7],[1.46,7],[1.92,7.24],[1.91,8],[1.29,8],[1.14,4]],20)
  for(let i=0;i<3;i++)lathe(m,'brass',brass,0,3+i*1.95,0,[[1.51,0],[1.54,.25]],20)
 }
 if(s.hunt==='needle'){
  const z=-half*.78,y=sheer(-.78)
  for(const e of [-1,1])b.beam('oak',tar,[e*width(-.78),y,z],[0,12,z-14],.29)
  b.beam('brass',brass,[0,y+2,z+1],[0,13,z-16],.24)
  for(let i=0;i<7;i++){
   const m=b.at(0,5.4+1.12*i,z-3.6-1.86*i)
   m.tube('brass',iron,[[0,.2,0],[0,-2,0],[0,-2.6,-.51],[0,-2.61,-1.28],[0,-1.73,-1.27]],t=>.19-.16*t*t,8)
   m.box('oak',red,0,-.15,0,.52,.46,.54)
  }
 }
 if(s.hunt==='queen'){
  const z=half*.72,y=sheer(.72)
  b.beam('oak',tar,[0,y,z],[0,29,z+4],.32)
  swallow(b,[0,29,z+4],19,6,0x101321,0x973027)
  for(const side of [-1,1])b.beam('plain',tar,[side*width(.45),y,half*.45],[0,27,z+3.7],.08)
  for(const e of [-1,1]){
   const p=b.at(e*(width(.72)+.32),y,0)
   p.tube('oak',tar,Array.from({length:19},(_,i)=>[0,20*sin(i*PI/18),z*cos(i*PI/18)]),.53,12)
   for(let i=2;i<=16;i++)loop(p,0,18.8*sin(i*PI/18),.92*z*cos(i*PI/18),.92,.16,i%3?iron:brass,12)
   windlass(p.at(e*.63,2,z),2.56)
   for(let i=0;i<10;i++){
    const a=i*PI/5
    p.beam('brass',iron,[e*.65,3.664,z],[e*.65,3.664+2.46*cos(a),z+2.46*sin(a)],.16)
   }
   for(const r of [2,2.46])loop(p,e*.65,3.664,z,r,.2,red)
   lights.push(['halo',e*(width(.72)+1),y+2,z,5],['flame',e*(width(.72)+1),y+2,z,.76,1.26])
  }
 }
 if(s.hunt==='raid'){
  for(const sign of [-1,1]){
   const x=sign*width(sign*.85),z=sign*half*.85,h=sign<0?13:17
   b.beam('oak',tar,[x,sheer(sign*.85),z],[0,h*.64,z+sign*3],.34)
   const colour=parseInt(liveries[s.ruse?.paint||'human'][1].slice(1),16)
   colours(b.at(x,sheer(sign*.85),z,sign<0?PI:0),h,sign<0?red:colour)
  }
 }
 if(s.hunt==='assize'){
  if(s.post)colours(b.at(0,5,half),10,s.post===1?red:bone)
  else{
   for(const side of [-1,1]){
    const x=side*width(.82)
    b.beam('oak',tar,[x,sheer(.82),half*.82],[0,14,half],.59)
    b.beam('brass',brass,[x,7,half*.82],[0,17,half],.21)
   }
   balance(b.at(0,11,half),8.4)
  }
 }
 if(s.hunt==='night'){
  // The sweep of the stolen lamplighter's yard runs fore and aft.
  // Three copper cages at different heights hang beyond the stern.
  const z=half*.78,shutters=[]
  if(s.pale){
   b.beam('oak',tar,[0,9,z+1],[0,19,z+13],.25)
   b.beam('plain',iron,[0,19,z+13],[0,16,z+13],.1)
   beacon(b,0,14.1,z+13,1.27)
   for(let i=0;i<9;i++){
    const u=i/9
    const p=(v,t)=>[.72*sin(t*5+u),9+10*v-t*(2.9+1.6*cos(i*5))*(1-.73*(v-u)*9),z+1+12*v+t*t*1.8]
    for(let j=0;j<6;j++){
     const a=[p(u,j/6),p(u+.101,j/6),p(u+.101,(j+1)/6),p(u,(j+1)/6)]
     b.face('plain',0xb0d6cf,...a);b.face('plain',0xb0d6cf,...a.reverse())
    }
   }
  }
  for(const e of [-1,1]){
   const x=e*width(.78)
   b.beam('oak',tar,[x,sheer(.78),z],[e*.32,10,z+2.4],.26)
   b.beam('plain',iron,[x,sheer(.61),half*.61],[e*.32,10,z+2.4],.08)
   b.beam('brass',brass,[x,sheer(.78),z],[e*.33,7,z+1.56],.08)
  }
  b.beam('oak',red,[0,8,z-.8],[0,13,z+10],.38)
  b.beam('oak',tar,[0,6,z+1.4],[0,11.8,z+7.5],.24)
  for(let i=0;i<3;i++){
   const u=z+4.96+2.29*i,y=4.98-i*.58
   b.beam('plain',tar,[0,y+1.93,u],[0,10.68+i*1.06,u],.077)
   const frame=new Mason()
   cage(frame)
   const lamp=frame.finish(palette)
   lamp.position.set(0,y,u);lamp.scale.setScalar(1.55);root.add(lamp)
   lights.push(['halo',0,y+.8,u,4.5],['wick',0,y+.44,u,.22,.5])
   shutters.push(['halo',0,y+.8,u,7],['wick',0,y+.44,u,.48,.86])
  }
  const glow=burning(shutters)
  root.add(glow)
  return (ship,t)=>{glow.visible=!!ship.ruse&&ship.unlit&&ship.aimAt>t}
 }
 if(s.hunt!=='tongs')return
 // The paired hooked davits of the turnkey's three prison ships.
 const tall=s.post?6.6:10.5,z=-half*.76
 for(const e of [-1,1]){
  const x=e*width(-.76),m=b.at(x,sheer(-.76),z)
  const curve=[[0,0,0],[0,tall*.52,-1],[0,tall*.89,-3],[0,tall,-4.7],[0,tall,-6],[0,tall-.87,-7],[0,tall-2,-7],[0,tall-2.68,-6],[0,tall-2.66,-5.3]]
  m.tube('plain',tar,curve,t=>.61-.54*t*t,10)
  m.tube('brass',brass,curve.map(([a,y,d])=>[a+e*.52,y,d]),t=>.092*(1-t)+.016,8)
  for(let j=1;j<=4;j++){
   const h=tall*j*.12
   m.box('brass',j===2?red:brass,0,h,-j*.23,1.22,.25,1.26)
  }
  m.beam('oak',tar,[0,.18,2.37],[0,tall*.77,-2.4],.38)
 }
 const y=sheer(-.76)+tall
 b.beam('brass',iron,[-width(-.76),y,-half*.76-5],[width(-.76),y,-half*.76-5],.28)
 if(s.post!==2){
  const u=z-5,m=new Mason()
  loop(m,0,y-1.02,u,.61,.136)
  m.beam('brass',brass,[0,y,u],[0,y-.44,u],.106)
  m.beam('brass',brass,[0,y-1.61,u],[0,y-3.92,u],.29)
  for(const d of [0,.4])m.beam('brass',brass,[0,y-3.31-d,u],[0,y-3.31-d,u-.76],.22)
  const cord=new Mason()
  cord.beam('plain',tar,[0,0,0],[0,-1,0],.084)
  const rope=cord.finish(palette)
  rope.position.set(0,y,u);root.add(rope)
  const key=m.finish(palette)
  root.add(key)
  return (ship,t)=>{
   const chase=ship.ruse
   key.visible=(ship.post===1||!!chase?.spare)&&!chase?.stage
   rope.visible=false
   if(!chase){key.position.y=0;return}
   const left=(chase.openUntil||0)-t
   key.position.y=-2.25*Math.max(0,Math.min(1,8-left,left))
   if(key.visible&&key.position.y<-.01){rope.scale.y=-key.position.y;rope.visible=true}
  }
 }
}
