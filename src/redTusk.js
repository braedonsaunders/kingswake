// Kiln boils pitch outboard. Three iron pots ride on oak knees below
// the rail, with a common truss to take the pull of the flues in a roll.
import {Mason,tau} from './portsMason.js'
import {hash,lathe,mix,add,ringed} from './timbers.js'
import {burning} from './flames.js'
import {skin} from './surfaces.js'
import {windAt,apparentWind} from '../shared/navy.js'
const {sin,cos,PI,min}=Math
const soot=0x221b20,iron=0x49414a,scale=0x795146,oak=0x6b3923,tar=0x331f1b
const red=0xbb321a,lip=0xe4aa62,bronze=0xbb7137,rope=0xc99660,ember=0xff6718
const sides=[-1,1]
let plate
function wrought(palette){
 if(!plate){
  plate=skin(palette.brass.clone(),'iron',{unit:1.1,bump:1.35,own:.38,tone:[.82,.8,.78],rough:.84})
  plate.name='Ship · wrought iron'
 }
 palette.iron=plate
}

// A tapered hook socketed in the wale below each cheek. The port
// one split at the root and is fished on both sides of the old break.
function tusks(b,d,k){
 // The pulleys that stay the two hooks are seized to the old carved
 // stem. Two cheeks take the pull down to the knee at the waterline.
 const rise=k.sheer(-1)+k.wall(-1),stem=d.at(0,rise,-k.half)
 for(const h of [.71,1.46,2.24,3.35]){
  const z=-.869+.2*h/4.31
  lathe(stem,'iron',h===1.46?red:scale,0,h,z,[[.37,0],[.418,.039],[.415,.194],[.36,.22]],14)
  for(const e of sides){
   const a=d.at(e*.412,rise+h,-k.half+z)
   a.beam('brass',bronze,[0,.113,0],[e*.09,.113,0],.094)
  }
 }
 for(const side of sides){
  stem.tube('oak',tar,[[side*.23,-1.48,.02],[side*.39,.43,-.67],[side*.38,2.68,-.71],[side*.301,3.72,-.64]],t=>.116-.06*t,8)
  stem.tube('iron',red,[[side*.385,.43,-.74],[side*.366,2.68,-.783],[side*.301,3.72,-.694]],.046,6)
  for(const t of [.36,.67]){
   const h=2*t,z=-.83
   const joint=stem.at(side*.371,h,z)
   joint.tube('brass',bronze,Array.from({length:13},(_,i)=>[0,.137*sin(i*PI/6),.137*cos(i*PI/6)]),.032,6)
   joint.beam('iron',scale,[side*.02,0,0],[-side*.14,0,0],.061)
  }
 }

 for(const side of sides){
  const heel=[side*(k.width(-.882)+.04),.85,-k.half*.882]
  const hook=t=>add(heel,[side*(.66*sin(t*PI)-.48*t),5.4*t*t+.24*t,-5.85*sin(t*1.98)])
  const r=t=>.045+.539*(1-t**1.65)
  const run=(from,to,n)=>Array.from({length:n+1},(_,i)=>hook(from+(to-from)*i/n))
  b.tube('oak',0xe5c793,run(0,1,18),r,11,([,y])=>min(1,.48+.14*y))
  // Thin red outer laminations, scraped through at the tip.
  for(const e of [-1,1]){
   const points=run(.12,.91,18).map(([x,y,z],i)=>{
    const t=.12+.79*i/18
    return [x+side*r(t)*.88,y+e*.19*(1-t),z+e*.12*t]
   })
   d.tube('oak',e===1?red:0x86221a,points,t=>.154-.14*t,7)
  }
  d.tube('iron',iron,run(-.05,.25,6),t=>.69-.09*t,14)
  for(const t of [.02,.225]){
   const q=r(t)+.14
   d.tube('brass',bronze,run(t-.012,t+.012,2),u=>q+.034*sin(u*PI),16)
   for(let j=-2;j<=2;j++){
    const [x,y,z]=hook(t)
    d.round('brass',lip,x+side*q*cos(j*.51),y+q*sin(j*.51),z,.055,.055,.055,6)
   }
  }
  const shoe=hook(.09),knee=[side*k.width(-.75),1.19,-k.half*.75]
  for(const h of [-.22,.22])b.beam('oak',h>0?oak:tar,add(knee,[0,h,0]),add(shoe,[0,h,0]),.52,.41)
  b.beam('iron',iron,shoe,[0,.44,-k.half-.72],.29,.25)
  for(const t of [.36,.67]){
   const p=hook(t),q=[side*.39,rise+t*2,-k.half-.964]
   b.cord([p,q],.063,rope,6)
   d.cord(ringed(p,add(hook(t+.02),p,-1),r(t)+.027,.031,3),.031,rope,5)
  }
  if(side<0){
   d.tube('iron',scale,run(.31,.43,5),t=>r(.31+.12*t)+.039,16)
   for(const t of [.31,.43])d.tube('brass',bronze,run(t,t+.014,1),r(t)+.073,14)
  }
 }
}

function firebox(b,d,g,index){
 // Staggered plate seams and cast door frames both inboard and out.
 lathe(b,'iron',iron,0,0,0,[[.18,-.44],[.76,-.32],[1,.13],[1,1.65],[.94,1.91],[.68,2.35]],14,.64)
 for(const y of [.07,1.64,2.29]){
  const r=y>2?.73:1.035
  lathe(d,'iron',y>2?scale:0x974622,0,y,0,[[r-.06,-.08],[r+.037,0],[r,.16],[r-.09,.2]],18)
  for(let i=0;i<14;i++){
   const m=d.at(0,y,0,tau*(i+.5)/14)
   m.tube('brass',i%4?bronze:lip,[[0,.069,r],[0,.069,r+.061]],t=>.053*(1-t*.84),6)
  }
 }
 for(let i=0;i<8;i++){
  const m=d.at(0,0,0,tau*(i+.5)/8)
  m.box('iron',i%3?scale:soot,0,.21,1,.084,1.43,.063)
  for(const y of [.32,.96,1.51])m.box('brass',bronze,0,y,1.04,.063,.06,.042)
 }
 for(const side of sides){
  const m=d.at(0,0,0,PI/2*side),q=d.at(0,0,0,PI/2*side)
  m.box('iron',soot,0,.32,.968,.99,1.19,.17)
  m.box('iron',soot,0,.57,1.049,.75,.75,.094)
  g.at(0,0,0,PI/2*side).panel('fire',ember,0,.57,1.104,.75,.75)
  for(let j=-2;j<=2;j++)m.box('iron',iron,j*.149,.53,1.162,.062,.81,.069)
  for(const y of [.51,1.31])q.box('brass',bronze,0,y,1.122,.94,.068,.068)
  for(const y of [.39,1.19]){
   q.box('iron',scale,-.454,y,1.07,.22,.21,.16)
   q.box('iron',iron,.485,y,1,.265,.133,.156)
   q.box('brass',lip,-.423,y+.061,1.157,.07,.08,.034)
  }
  q.beam('brass',bronze,[.414,1.24,1.173],[.572,.63,1.206],.064)
  q.box('iron',scale,0,.34,1.105,1.15,.076,.43)
  // A clinker bed under the grate.
  for(let j=0;j<9;j++){
   const h=hash(j,index)
   q.box('iron',j%4?soot:ember,(j-4)*.107,.42,1.23,.12,.062+h*.054,.132)
  }
 }
}

// The jackets are short courses of riveted flue plate, with the lap
// turned away from the heat. The bottom of the last one is still red.
function chimney(b,d,h,index){
 const neck=y=>.573-.146*(y-2)/h
 const n=6
 for(let j=0;j<n;j++){
  const y=2.29+(h-3.6)*j/n,l=(h-3.6)/n,r=neck(y),q=neck(y+l)
  lathe(b,'iron',[0x4f4039,0x524944,0x453b37][(index+j)%3],0,y,0,[[r,0],[q,l]],14,.79+.09*hash(j,index))
  d.round('iron',scale,0,y,0,r+.043,.094,r+.023,14,false)
  const seam=d.at(0,y,0,.92*j)
  seam.beam('iron',scale,[0,.12,r],[0,l,q],.109,.063)
  for(let a=0;a<5;a++)seam.box('brass',bronze,0,.21+a*l*.18,r+.026,.04,.047,.026)
  for(let a=0;a<12;a++){
   const p=d.at(0,y+.05,0,tau*a/12)
   p.tube('iron',lip,[[0,0,r+.04],[0,0,r+.079]],t=>.04-.026*t,6)
  }
  if(j%2===0){
   lathe(d,'iron',j===2?red:scale,0,y+.131,0,[[r,0],[r+.054,.042],[r+.052,.26],[r,.28]],16)
   for(const e of sides)d.box('brass',bronze,e*(r+.049),y+.15,0,.068,.18,.18)
  }
 }
 // Cage over the lip keeps the hot clinkers out of the sail.
 const c=d.at(0,h,0),cap=b.at(0,h,0)
 lathe(cap,'iron',soot,0,0,0,[[.435,-1.41],[.68,-.93],[1,-.53],[.86,-.48],[.4,-1.36]],14)
 for(const y of [-.61,.29])cap.round('iron',red,0,y,0,1.011,.161,.993,14,false)
 for(let j=0;j<12;j++){
  const m=(j%3?c:cap).at(0,0,0,tau*j/12)
  m.tube('iron',j%2?scale:iron,[[0,-.88,.679],[0,-.43,.937],[0,.39,.945],[0,.64,.86],[0,1.08,.45]],.056,6)
 }
 cap.round('iron',soot,0,1,0,.63,.28,.16,16)
 c.round('brass',bronze,0,1.24,0,.16,.18,.08,10)
 // Low seam of climbing spikes and a chain tackle to the spark cage.
 for(let j=0;j<(h-4)/.42;j++){
  const y=2.19+j*.42,r=neck(y)
  d.tube('iron',scale,[[.19,y,r-.04],[.19,y,r+.26],[-.19,y,r+.26],[-.19,y,r-.04]],.026,5)
 }
 b.beam('oak',tar,[0,h-1.86,0],[1.46,h-1.83,0],.132,.14)
 b.beam('iron',scale,[.41,h-2.49,0],[1.33,h-1.86,0],.091)
 b.cord([[1.29,h-1.82,0],[1.39,(h+2)*.5,.05],[1.18,1.12,0]],.034,rope,5)
 for(const y of [h-1.84,h-2.5])b.round('iron',bronze,0,y-.071,0,.513,.142,.515,14)
}

function brace(b,d,k,i,x,y,z){
 for(const e of sides){
  const t=(z+e*.72)/k.half,rail=[k.width(t)-.12,k.sheer(t)+.74,t*k.half]
  const heel=[k.width(t),.45,t*k.half],end=[x+1.06,y-.29,t*k.half]
  b.beam('oak',oak,heel,end,.32,.31)
  b.beam('oak',tar,[rail[0],y-.29,rail[2]],end,.3,.22)
  b.beam('iron',scale,end,[x+.42,y+1.64,z+.91*e],.145,.14)
  b.beam('iron',iron,heel,rail,.15,.28)
  b.beam('brass',bronze,[x+.24,y+1.8,z+e*.95],rail,.091)
  for(const p of [heel,rail,end]){
   d.box('iron',scale,p[0],p[1]-.18,p[2],.19,.36,.38)
   for(const a of sides)d.beam('brass',lip,add(p,[0,.11*a,0]),add(p,[.141,.11*a,0]),.095)
  }
  // The return pipe and red handwheel of each stopcock.
  const m=d.at(x,y,z)
  m.tube('iron',i?scale:bronze,[[0,.88,e*.84],[0,.88,e*1.14],[0,1.03,e*1.31],[0,3.11,e*1.31],[0,3.38,e*1.08],[0,3.41,e*.42]],.111,10)
  const a=d.at(x,y+1.95,z+e*1.31)
  a.tube('iron',iron,[[0,0,0],[.434,0,0]],.09,8)
  a.tube('iron',red,Array.from({length:17},(_,j)=>[.414,.31*cos(j*PI/8),.31*sin(j*PI/8)]),.043,6)
  for(let j=0;j<3;j++)a.beam('iron',red,[.414,0,0],[.414,.31*cos(j*tau/3),.31*sin(j*tau/3)],.042)
 }
}

export function redTusk(b,d,k,root,palette){
 wrought(palette)
 const smoke=[],heat=[],chains=new Mason(),grates=new Mason(),pivot=k.sheer(0)+16-1.84
 const points=[]
 tusks(b,d,k)
 for(let i=-1;i<=1;i++){
  const z=k.half*i*.71,y=k.sheer(i*.71),x=k.width(i*.71)+1.2,h=16-i*2.5
  const p=b.at(x,y,z),q=d.at(x,y,z)
  brace(b,d,k,i,x,y,z)
  firebox(p,q,grates.at(x,y,z),i+1)
  chimney(p,q,h,i+1)
  const a=[x,y+h-2.47,z],prev=points.at(-1)
  points.push(a)
  if(prev){
   const below=[0,-1.12,0]
   b.beam('oak',oak,a,prev,.184,.214)
   b.beam('oak',tar,add(a,below),add(prev,below),.162)
   for(let j=0;j<6;j++){
    const u=mix(a,prev,j/6),v=mix(a,prev,(j+1)/6)
    b.beam('iron',scale,j%2?u:add(u,below),j%2?add(v,below):v,.116)
    d.beam('brass',bronze,u,add(u,[.156,0,0]),.078)
   }
  }
  smoke.push(['smoke',x,y+h,z,.99,1.6])
  heat.push(['flame',x,y+h-.7,z,1.29,2.14],['spark',x,y+h-.09,z,.69,3.6],['halo',x,y+h,z,3.2],
   ['halo',x+1.26,y+.92,z,1.83],['flame',x+1.144,y+.55,z,.66,.55])
  // Each damper is worked from a chain hanging below the outboard arm.
  const m=chains.at(x+1.447,y+h-1.84-pivot,z)
  for(let j=0;j<14;j++){
   const a=m.at(0,-j*.151,0,j%2?.26:1.53)
   a.tube('iron',j%3?scale:bronze,Array.from({length:9},(_,j)=>[.063*cos(j*PI/4),.113*sin(j*PI/4),0]),.019,4)
  }
  m.round('iron',iron,0,-2.31,0,.173,.224,.124,10)
 }
 const hot=burning(heat),plumes=burning(smoke),gear=chains.finish(palette)
 const [coals]=grates.finish(palette).children
 const perPot=hot.geometry.instanceCount/points.length
 const vents=coals.geometry.index.count/points.length
 let last=-1
 gear.position.y=pivot
 root.add(hot,plumes,gear,coals)
 return (s,t,far)=>{
  const passed=min(2,s.ruse?.stage??0)
  if(last!==passed){
   last=passed
   hot.geometry.instanceCount=(points.length-passed)*perPot
   coals.geometry.setDrawRange(0,(points.length-passed)*vents)
  }
  coals.visible=!s.lost&&far<110
  hot.visible=!s.lost
  plumes.visible=!s.lost
  gear.visible=far<100
  if(gear.visible){
   const wind=apparentWind(s,windAt(t))
   gear.rotation.z=.017*sin(2.1*t)+.002*min(6,wind.speed)*sin(wind.rel)-.24*root.rotation.z
   gear.position.y=pivot-gear.rotation.z*(k.beam+2.38)
  }
 }
}
