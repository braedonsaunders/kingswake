import {castStove} from './rooms.js'
import {makeSkiff} from '../boats.js'
import {log,sign} from '../backwoods.js'
import {rankOf} from '../../shared/orders.js'
import {slip,walks,blocks,cranes,hullStage,slipJobs} from '../../shared/longSlip.js'
import {lines} from '../shipLines.js'
const sides=[-1,1],stone=0x665e55,oak=0x807e79,tar=0x21212a,light=0xd4bd8d
const iron=0x36353b,brass=0xc08839,blue=0x255260,red=0xa9341c,chalk=0xead9ae
const timber=[0x787c81,0x85827f,0x8b8982,0x76747a,0x92908a]
const {axis,mid,sole,keel}=slip
const hull=lines({hull:'crown',fit:{}})

// Lofting moulds are thin transverse hoops. The real paired frames stand
// beside them as the work advances. Take both off the shipwright's table.
function frame(b,t,real){
 for(const side of sides){
  let last
  for(const u of [0,.018,.07,.17,.31,.5,.7,1]){
   const p=hull.skinAt(side,t,u)
   if(last)b.beam('oak',real?light:oak,last,p,real?.38:.19,real?.42:.2)
   last=p
  }
  const top=hull.outer(side,t,hull.wall(t))
  b.beam('oak',real?light:oak,last,top,real?.38:.19,real?.42:.2)
 }
}
function sunday(b,stage){
 const m=b.at(axis,keel+.5+.98*hull.H,mid,Math.PI)
 if(!stage){
  // Ribands give the moulds the full sweep of the ship before the first
  // permanent frame goes up. The middle keel length hangs between them.
  b.box('oak',tar,axis,keel,66,1,.6,34)
  for(let i=-5;i<=5;i++)frame(m,i*.18,false)
  for(const side of sides)for(const u of [.14,.67,1]){
   let last
   for(let i=-12;i<=12;i++){
    const p=hull.skinAt(side,i/12,u)
    if(last)m.beam('oak',light,last,p,.19,.21)
    last=p
   }
  }
 }else if(stage===1)b.box('oak',light,axis,keel,84.5,1,.6,3)
 else if(stage===4)b.box('oak',light,axis,keel,43.5,1,.6,11)
 else if(stage===5)b.beam('oak',light,[axis,keel+.33,84],[axis,keel+3.8,85.9],.84,.88)
 else if(stage===7){
  b.beam('oak',light,[axis,keel+3.5,85.8],[axis,12.1,87],.78,.78)
  for(let i=-7;i<=7;i++)frame(m,i*.128+.037,true)
 }
}

function crane(b,x,z,h,side){
 const m=b.at(x,0,z,side*Math.PI/2)
 m.facets('rock',stone,0,1.1,0,1.49,1.3,1.16,8)
 m.facets('oak',tar,0,2.4,0,1.04,h-2.3,.42,10)
 for(const y of [2.4,3,h*.46,h*.63,h-1,h]){
  const r=1.14-.62*(y-2.4)/(h-2.4)
  m.facets('plain',iron,0,y,0,r,.22,r,10)
  m.facets('brass',brass,0,y+.09,0,r+.02,.047,r+.02,10)
 }
 for(const f of sides){
  m.box('oak',tar,f*3.63,1.1,0,1.4,.6,1.38)
  m.beam('oak',oak,[f*4.1,1.1,0],[f*.4,h*.63,0],.54,.6)
  m.beam('oak',oak,[f*.6,h-7,-4.5],[f*.6,h-1,15],.65,.6)
  m.beam('oak',tar,[f*.6,h-10,0],[f*.6,h-3.12,8],.44,.48)
  for(const v of [-4.5,14.5])m.beam('hemp',tar,[f*.53,h,0],[f*.53,h-7+(v+4.5)*6/19.5,v],.1)
 }
 // A slatted crib. The stones show through its gaps.
 const crib=m.at(0,h-10.64,-4)
 crib.box('oak',tar,0,0,0,3.12,.23,2.57)
 for(let i=0;i<4;i++)for(let j=-1;j<=1;j++)for(const e of sides){
  crib.facets('rock',[stone,0x948d80,0x777878][(i+j+1)%3],j*.9,.18+i*.68,e*.51,.61,.77,.44+(i%2)*.14,6)
 }
 for(const e of sides){
  for(let i=0;i<6;i++){
   crib.box('oak',oak,e*1.45,.24+i*.54,0,.14,.26,2.55)
   crib.box('oak',oak,0,.23+i*.54,e*1.2,3,.27,.16)
  }
  for(const f of sides){
   crib.box('plain',iron,e*1.47,0,f*1.16,.24,3.44,.25)
   crib.beam('plain',iron,[e*1.5,.15,f*1.18],[e*1.41,3.24,-f*1.16],.125)
   crib.beam('hemp',tar,[e*1.43,3.32,f*1.15],[e*.54,4.29,0],.09)
  }
  for(const y of [.08,2.96])crib.box('plain',iron,0,y,e*1.31,3.25,.19,.08)
 }
 for(const f of sides){
  m.beam('hemp',tar,[f*.3,h-1,14.5],[f*.23,12.2,14.5],.095)
  m.beam('oak',oak,[f*1.28,2.2,0],[f*.48,h*.77,0],.19)
 }

 m.box('oak',light,0,11.7,14.5,1.14,1.28,.84)
 m.box('plain',iron,0,12,14.5,1.18,.18,.89)
 m.beam('oak',light,[0,h,0],[0,h+2.8,0],.12)
 m.face('canvas',red,[0,h+2.8,0],[0,h+1.44,0],[2.8,h+1.8,.5],[4.5,h+1.92,.66])
}
function loft(b){
 b.box('oak',oak,0,7.65,-41.4,53,5.35,.2)
 for(const e of sides){
  b.box('oak',oak,e*26.4,7.65,-34.5,.2,5.35,14)
  b.box('oak',oak,e*14.5,7.65,-27.6,24,5.35,.2)
  b.face('oak',oak,[e*26.4,13,-41.5],[e*26.4,16,-34.5],[e*26.4,13,-27.5])
  for(let i=-5;i<=5;i++)b.box('rock',stone,i*5.16,1,-34.5+e*6.6,.72,6.4,.72)
  b.face('oak',tar,[-27*e,16,-34.5],[27*e,16,-34.5],[27*e,12.8,-34.5+e*7.9],[-27*e,12.8,-34.5+e*7.9])
 }
}
export function longSlip(b,far=false,w){
 for(const {x,z,w,d,y,to=y} of walks){
  const h=y===sole&&to===sole?.52:.26
  const cross=w>d||w>18&&d<24
  if(far)b.box('oak',oak,x,(y+to)*.5-h,z,w,h,d,.82,undefined,undefined,y-to)
  else if(y!==to){
   const n=Math.ceil(Math.max(Math.abs(y-to)/.18,d/.42))
   for(let i=0;i<n;i++)b.box('oak',timber[i%5],x,y+(to-y)*(i+.5)/n-h,z+d*((i+.5)/n-.5),w,h,d/n+.007)
   for(const e of sides)b.beam('oak',tar,[x+e*(w/2-.12),y-.3,z-d/2],[x+e*(w/2-.12),to-.3,z+d/2],.22,.38)
  }else{
   const n=Math.ceil((cross?w:d)/(y===sole?.52:.32))
   b.box('oak',tar,x,y-h,z,w,h-.045,d)
   for(let i=0;i<n;i++){
    const u=(i+.5)/n-.5
    b.box('oak',timber[(i*7+Math.floor(d))%5],x+(cross?u*w:0),y-.055,z+(cross?0:u*d),cross?w/n-.009:w,.055,cross?d:d/n-.009)
   }
  }
 }
 for(const x of [-22,2])b.box('rock',stone,x,-6.4,62,4,7.2,68)
 b.box('rock',stone,-10,-4.8,27,20,5.6,2)
 b.box('oak',tar,-10,-6.5,97.2,20,7.3,2.4)
 for(const z of blocks){
  if(far)b.box('oak',oak,axis,sole,z,1.4,keel-sole,1.36)
  else for(let i=0;i<8;i++){
   const h=(keel-sole)/8
   for(const e of sides)b.box('oak',timber[(z+i)%5],axis+(i%2?.42*e:0),sole+h*i,z+(i%2?0:.42*e),i%2?.47:1.45,h-.006,i%2?1.42:.47)
  }
 }
 for(const a of cranes)crane(b,...a)
 for(const x of [-22,2]){
  for(const z of [32,34])b.box('oak',tar,x,1.1,z,.6,6.1,.6)
  b.beam('oak',oak,[x,2.6,33],[x+(x<0?4.4:-4.4),7.1,33],.45)
 }
 for(const e of sides){
  const z=33+e*1.66
  b.beam('oak',tar,[-24,10,z],[4,10,z],.32)
  for(let x=-23;x<=3;x+=2)b.box('oak',tar,x,7.4,z,.23,2.6,.23)
  b.face('oak',tar,[-24,11.5,33],[4,11.5,33],[4,9.9,z],[-24,9.9,z])
 }
 for(let z=27;z<=96;z+=5)for(const x of [22.4,25.6])b.box('oak',tar,x,-6,z,.5,6.84,.5)
 for(let x=-23;x<26;x+=4)for(const z of [16.5,20,25])b.box('oak',tar,x,-5,z,.5,5.84,.5)
 loft(b)
 sunday(b,0)
 if(far){
  const n=hullStage(w)
  for(const stage of [1,4,5,7])if(stage<=n)sunday(b,stage)
 }else{
  loftWork(b)
  ways(b)
  workYard(b)
  fitOut(b)
 }
}

// A full-size floor drawing. Square stations, iron dogs to hold a sprung
// batten, the cross sections against the wall and Pipet’s pair of stilts.
function loftWork(b){
 const m=b.at(0,7.65,-34.5,Math.PI/2)
 for(const e of sides){
  for(let i=-24;i<=24;i+=4){
   if(e>0||i!==0)m.box('oak',tar,e*6.62,0,i,.38,5.41,.36)
   m.beam('oak',oak,[e*6.58,2.7,i],[e*4.5,5.1,i],.24)
   m.beam('oak',light,[e*7.36,5.25,i],[0,8.27,i],.23,.34)
   if(e===1){
    m.box('oak',tar,0,4.98,i,13.5,.3,.32)
    m.box('plain',chalk,0,.006,i,11.75,.006,.018)
   }
   if((e>0||Math.abs(i+2)>2)&&i<24){
    m.box('plain',blue,e*6.72,1.7,i+2,.11,2.22,3.42)
    for(let j=0;j<=6;j++)m.box('oak',light,e*6.61,1.71,i+.32+j*.56,.12,2.18,.048)
    for(const y of [1.64,2.72,3.9])m.box('oak',light,e*6.61,y,i+2,.12,.08,3.46)
   }
   if(i%8===0&&Math.abs(i)>2)m.lamp(e*5.98,3.53,i,1.45)
  }
  let last
  for(let i=-32;i<=32;i++){
   const t=i/32,p=[e*hull.width(t),.027,t*hull.half]
   if(last)m.beam('plain',chalk,last,p,.044,.042)
   if(i%3===1||i%3===-1)m.box('plain',iron,p[0]+e*.07,0,p[2],.072,.082,.09)
   last=p
  }
 }
 loftLines(m)
 loftTools(b)
 for(const x of [-.18,.18]){
  m.beam('oak',light,[x,0,-25.44],[x+.18,3.6,-26.19],.064)
  m.box('oak',oak,x,.84,-25.57,.19,.075,.3)
  m.cord([[x,.95,-25.56],[x,1.13,-25.39],[x,1.29,-25.73]],.026,tar)
 }
 for(const e of sides)for(let j=0;j<4;j++){
  const x=e*3.9,z=25.36-j*.37
  m.box('oak',timber[j],x,.75,z,3.5,.13,.36)
  for(const f of sides)m.box('oak',tar,x+1.46*f,0,z,.16,.76,.18)
 }
 for(const x of [-26.65,26.65])for(let i=0;i<4;i++){
  const w=1.9+i*.83
  for(const e of sides)b.beam('oak',light,[x,12.7,-34.5+e*w],[x,15.69-i*.46,-34.5],.16)
 }
 for(const e of sides){
  const a=b.at(2.51*e,7.65,-27.45,e*1.17)
  for(let i=0;i<9;i++)a.box('oak',timber[i%5],e*(-.13-i*.277),0,0,.27,5.32,.16)
  for(const y of [.42,2.55,4.86])a.box('plain',iron,-e*1.24,y,-.097,2.48,.2,.064)
  b.box('oak',blue,e*14.48,12.15,-27.38,24.1,.85,.29)
  b.box('oak',light,e*14.48,12.14,-27.22,24.16,.09,.08)
  for(let x=4;x<=26;x+=4){
   b.box('oak',tar,e*x,7.65,-27.35,.32,5.46,.36)
   b.box('plain',blue,e*x,7.71,-27.13,.4,.88,.22)
   if(x%8===0)b.lamp(e*x,10.55,-27,1.45)
  }
 }
 b.box('oak',tar,0,12.64,-27.4,5.2,.39,.34)
 // Daylight along the ridge and a short hood over the open doors.
 b.box('oak',tar,0,15.84,-34.5,54,.32,.39)
 for(let x=-24;x<25;x+=8){
  b.box('oak',blue,x,14.95,-34.5,4.7,1.77,2.48)
  b.box('oak',tar,x,16.72,-34.5,5.15,.18,2.88)
  for(let j=-3;j<=3;j++)b.box('oak',light,x+j*.64,15.47,-33.21,.1,1.27,.13)
 }
 for(const e of sides){
  b.face('oak',blue,[0,15,-28.4],[e*4,12.91,-28.4],[e*4,12.91,-24.72],[0,15,-24.72])
  b.beam('oak',light,[0,15,-24.65],[e*4,12.91,-24.65],.24)
 }
 // The shavings chute ends in a lip above the kitchen bin.
 for(const e of sides)b.beam('oak',tar,[14+e*.64,7.84,-24.8],[14+e*.64,3.7,-18.7],.16,.84)
 b.beam('oak',oak,[14,7.5,-24.8],[14,3.35,-18.7],1.23,.14)
}

function ways(b){
 // The skids hang over an open saw pit. Keep the through route to the
 // right, behind the sawyer's back and away from the moving blade.
 for(const e of sides){
  for(const z of [8.45,15.55]){
   b.box('oak',tar,e*1.55,-3,z,.41,5.44,.41)
   b.box('plain',iron,e*1.55,1.96,z,.47,.18,.47)
  }
  b.box('oak',oak,e*1.55,1.52,12,.32,.42,7.7)
  b.box('oak',oak,0,1.94,12+e*3.4,4.3,.25,.38)
  b.box('oak',oak,e*2.24,1.01,12,1.5,.09,8)
 }
 log(b,[-.16,2.59,6.4],[-.16,2.54,18.7],.41,{tint:0x55483a,top:.34,end:light})
 for(const e of sides){
  b.beam('oak',light,[-.16+e*.16,2.958,6.4],[-.16+e*.16,2.917,12.5],.284,.035)
  b.box('oak',light,-.16+e*.042,2.4,9.45,.035,.55,6.1)
 }
 b.box('plain',tar,-.16,2.91,9.45,.036,.036,6.1)
 b.beam('oak',light,[-.16,2.9,7.81],[-.16,3.2,7.65],.069,.24)
 for(const e of sides)b.box('oak',light,-.16+e*.96,1.5,12.5,.074,2.48,.11)
 for(const y of [1.51,3.11,3.9])b.box('oak',oak,-.16,y,12.5,2.42,.082,.11)
 b.box('plain',iron,-.16,.46,12.5,.05,3.45,.28)
 for(const [x,z,d] of [[-17.2,19,0],[14,22,.08],[19,17.48,0],[-4.8,24.3,-.04]]){
  const m=b.at(x,1.1,z,Math.PI/2+d)
  for(let i=0;i<4;i++)for(let j=0;j<4-i;j++){
   const u=(j-(3-i)/2)*.54,y=.25+i*.46
   log(m,[u,y,-3.7+.23*Math.cos(i*3+j)],[u,y,4.4-j*.12],.27,{tint:i%2?0x69412c:0x583923,top:.24,end:light})
  }
  for(const v of [-2.25,2.25])m.cord([[-1.16,.06,v],[-1.11,.36,v],[-.2,1.84,v],[0,1.93,v],[.2,1.84,v],[1.11,.36,v],[1.16,.06,v]],.056,tar)
 }
 for(const z of [7,12,15])for(const x of [3.33,7.67])b.box('oak',tar,x,-4,z,.38,4.9,.38)
 for(const [x,z] of [[7.8,8],[7.8,15.6],[-11.9,24],[21.9,24],[-22,17],[-2.86,3.86]]){
  b.box('oak',tar,x,1.09,z,.22,2.88,.24)
  b.box('oak',light,x,3.85,z,1.2,.12,.19)
  b.lamp(x+.46,3.85,z,1.3)
  b.put('coil',x+.57,1.12,z,.4,.97)
 }
 for(const x of [-22.8,23.2]){
  for(let z=29;z<=96;z+=8){
   const m=b.at(x<0?x-1:x+2.6,1.1,z)
   m.box('oak',tar,0,-.51,0,.36,1.37,.36)
   m.box('oak',light,0,.86,0,.42,.08,.42)
   if(z%16===13)m.lamp(0,1.49,0)
   if(z<89)m.cord([[0,.75,0],[0,.52,2],[0,.44,4],[0,.52,6],[0,.75,8]],.05,tar)
  }
 }
 // Raised rows of dark rock below the cap, broken by the crib ends.
 for(const e of sides)for(let i=0;i<5;i++)for(let j=0;j<24;j++){
  b.box('rock',[0x7e7365,0x786c63,0x685c53][(i+j)%3],axis+e*10.04,sole+i*.4,29.46+j*2.82,.18,.39,2.8)
 }
 for(let z=30;z<96;z+=5.5){
  for(const e of sides){
   const u=axis+e*9.89
   b.box('oak',tar,u,sole,z,.29,2.37,.44)
   b.box('plain',iron,u,sole+1.58,z,.34,.27,.5)
   b.box('brass',brass,u-e*.18,.44,z,.07,.11,.11)
  }
 }
 // Greased ways, mooring palms and a pair of yellow lead marks identify
 // the empty berth. Everything tall is outside the ship's swept width.
 for(const e of sides){
  const x=e<0?5.74:22.36
  for(const z of [29,56,89]){
   b.facets('oak',tar,x,-5.8,z,.33,7.86,.26,9)
   b.facets('brass',brass,x,1.52,z,.31,.3,.31,9)
   b.box('oak',tar,x,1.79,z,.44,.2,1.4)
  }
  b.box('oak',tar,14+e*1.86,1.1,25.8,.18,1.12,.18)
  const x1=14+e*6.6
  b.box('oak',tar,x1,1.1,25.67,.34,4.5,.38)
  b.face('canvas',blue,[x1-.78,5.32,25.7],[x1+.78,5.32,25.7],[x1+.68,3.15,25.7],[x1-.63,3.15,25.7])
  b.beam('canvas',light,[x1-e*.45,3.52,25.75],[x1+e*.37,4.87,25.75],.2,.08)
  b.lamp(x1,6.22,25.67,1.5)
  b.box('oak',oak,14+e*2.7,-3.75,57,.68,.37,54)
 }
 for(let z=32;z<=83;z+=5)b.box('oak',tar,14,-3.95,z,12,.2,.68)
 for(const z of [33,81]){
  b.put('coil',4.55,.73,z,0,1.2)
  b.box('plain',brass,5.16,.54,z+.4,1.38,.04,.17)
 }
 for(const x of [6.1,10.2]){
  for(const z of [77,85])b.facets('oak',tar,x,-6,z,.13,7.09,.12,8)
  b.cord([[x,.82,77],[x,.45,79],[x,.36,81],[x,.45,83],[x,.82,85]],.062,iron)
 }
}

// The haul is across the keel. The pawl lets one hand walk round.
function fitOut(b){
 const m=b.at(-18.05,sole,62)
 m.facets('oak',tar,0,0,0,.68,.19,.68,12)
 m.facets('oak',oak,0,.19,0,.46,1.07,.46,12)
 for(let i=0;i<7;i++)m.facets('hemp',light,0,.3+i*.078,0,.51,.072,.51,18)
 for(const y of [.19,.92])m.facets('plain',iron,0,y,0,.61,.13,.61,12)
 for(let i=0;i<3;i++)m.at(0,0,0,i*Math.PI/3).box('oak',light,0,1.14,0,2.38,.092,.105)
 m.box('brass',brass,0,.88,.73,.14,.18,.48)
 m.cord([[0,.81,-.45],[5.4,1.57,-.47],[8,3.17,-.51],[9.6,2.98,-.19]],.047,light)
 for(const e of sides){
  b.cord([[-12,4.8,62+e*.54],[-10.66,2.13,62+e*.49],[-10.54,1.36,62+e*.31],[-9.35,1.36,62+e*.31],[-8.82,1.84,62+e*.54],[-7.18,-.88,62+e*.56]],.08,0xffb72b)
  for(const z of [39,47,57,70,79,84]){
   b.beam('oak',tar,[axis+e*7,sole,z],[axis+e*(z>=79?2.4:4.74),5,z],.21,.21)
   b.box('oak',oak,axis+e*7,sole,z,.67,.28,.61)
   b.lamp(axis+e*6.94,.97,z,1.28)
  }
  for(const z of [28.25,95.75])for(let i=0;i<15;i++)b.box('oak',timber[i%5],axis+e*(.36+i*.66),sole,z,.64,2.18,.34)
  for(let i=0;i<4;i++)b.box('plain',iron,axis+e*5,sole+.46*i+.16,95.53,9.88,.17,.18)
  b.box('oak',red,axis+e*5,1.1,97.34,1.12,1.7,1.07)
  b.box('brass',brass,axis+e*5,2.74,97.34,1.23,.23,1.15)
  b.lamp(axis+e*5,3.97,97.34,1.96)
  for(const x of [-6,-19])b.box('oak',oak,x+e*.51,-3.4,100.37,.096,4.47,.1)
 }
 for(const x of [-6,-19])for(let i=-11;i<=2;i++)b.box('oak',light,x,.09+.3*i,100.37,1.04,.058,.12)
 // The broken proof rig lies on the bed. Four beams round an empty
 // square give the diver a sight of daylight on the way back up.
 for(const x of [-20,-14,-8,-3])b.box('oak',tar,x,-6.66,105,.36,4.76,.4)
 for(const z of [100.9,106.1])b.box('oak',oak,-11.5,-1.9,z,17.5,.4,.41)
 for(let i=0;i<16;i++)if(i<2||i>5)b.box('oak',timber[i%5],-20+i*1.11,-1.56,103.5,.91,.19,5.6)
 b.beam('oak',light,[-13,-4.7,105],[-9,-3.6,103],.57)
 b.beam('plain',iron,[-12,-4.5,105],[-12,-3.4,105],.34,.032)
 b.box('oak',red,-12,-3.45,105,.48,.12,.12)
 b.cord([[-12,-3.9,105],[-12.7,-2.28,106.7],[-12.25,0,107.3]],.035,light)
 b.facets('oak',red,-12.25,-.24,107.3,.32,.65,.2,10)
 b.facets('oak',chalk,-12.25,.39,107.3,.21,.21,.06,10)
 for(const e of sides){
  for(let i=0;i<13;i++){
   const x=i*2-22
   if(i>0&&i<12)b.box('oak',blue,x,7.4,33+e*1.53,2,.92,.18)
   if(i>0&&i<12&&i%3)b.box('glass',0x94bfba,x,8.32,33+e*1.53,1.88,1.63,.06)
   if(e<0||i>0&&i<12)b.box('oak',light,x,8.29,33+e*1.53,2,.1,.23)
  }
  for(const x of [-22,2]){
   for(let i=0;i<=6;i++){
    const u=i/6
    b.box('oak',tar,x+e*.96,7.1-6.3*u,34.5+17*u,.105,1.36,.105)
   }
   b.beam('oak',light,[x+e*.96,8.46,34.5],[x+e*.96,2.16,51.5],.12)
  }
  for(const z of [44,50,56,68,74,80]){
   const u=axis+e*1.61
   b.box('plain',iron,u,sole,z,.86,.12,.07)
   for(let j=0;j<=6;j++)b.box('brass',brass,u+(j-3)*.125,sole+.119,z,.025,.006,j%3?.044:.069)
  }
 }
 for(const x of [-19,-13,-7,-1])b.lamp(x,10.06,33,1.61)
 b.put('coil',-7.13,sole+.02,62,0,1.6)
 b.put('keg',-18.88,sole,60,.6,1.1)
 b.put('barrel',-17.94,sole,60,.04,.94)
}

function penny(m){
 m.facets('brass',0xe49542,0,0,0,.086,.025,.086,14)
 m.facets('brass',0x96582e,.02,.025,0,.042,.006,.042,12)
}
function blueDoor(b,screen){
 const m=b.at(-6,7.65,-40.75)
 for(let i=0;i<(screen?2:1);i++){
  const a=m.at(-i*.94,0,.4*i,i*.7)
  for(let j=-2;j<=2;j++)a.box('oak',j%2?blue:0x2f697b,j*.21,0,0,.207,2.24,.14)
  for(const y of [.29,1.85])a.box('plain',iron,0,y,.08,1.06,.11,.04)
  for(let j=0;j<9;j++)a.box('oak',chalk,.29,.57+.103*j,.077,.17+.075*Math.sin(j),.018,.026)
  a.box('brass',brass,-.37,.96,.1,.09,.084,.12)
 }
}
function redLine(b,cloth){
 if(cloth)b.box('canvas',chalk,-10,7.56,34.37,6.32,.76,.031)
 for(const e of sides)for(let i=-8;i<6;i++){
  const pt=k=>[-10+k*.39,cloth?7.98+e*.29*(1-(k/8)**2):8.4,cloth?34.34:34.51+e*.092*(1-(k/8)**2)]
  b.beam('oak',red,pt(i),pt(i+1),.039,.037)
 }
}
function bench(m){
 for(let j=0;j<5;j++)m.box('oak',timber[j],0,.85,j*.195,3,.117,.192)
 for(const e of sides){
  for(const z of [0,.68])m.box('oak',tar,e*1.31,0,z,.13,.86,.14)
  m.box('oak',oak,e*1.31,0,0,.16,2,.16)
 }
 m.box('oak',blue,0,1.15,0,2.61,.69,.13)
 for(let i=0;i<6;i++){
  m.box('oak',light,-1+i*.26,1.26,.11,.045,.41,.052)
  m.box('plain',iron,-1+i*.26,1.14,.11,.075,.14,.061)
 }
 m.put('coil',.87,.98,.48,0,.57)
 m.lamp(1.28,2.31,0,.95)
}

export function workInProgress(kit){
 const {moving,g}=kit
 kit.chimneys.push({x:-5.6,y:4.28,z:-9.46,r:.24,stoked:true},{x:9.27,y:3.06,z:17.38,r:.37,stoked:true},{x:-22.5,y:15.6,z:-39.4,r:.44,stoked:true})
 if(!moving)return
 const groups=[]
 const piece=(draw,when,x=0,y=0,z=0)=>{
  const part=moving(draw,x,y,z)
  groups.push({part,when})
  return part
 }
 for(const n of [1,4,5,7])piece(m=>sunday(m,n),(stage)=>stage>=n)
 // Both the first installation and a later maker's work survive. The
 // public pieces stand in the loft. The small patterns are personal.
 const chose=(n,key)=>(stage,c)=>stage>=n&&c[slipJobs[n-1]]?.end===key
 piece(m=>{penny(m);penny(m.at(.21,0,0))},chose(1,'bed'),-9.55,keel,84)
 piece(m=>{penny(m);m.box('oak',oak,0,-.14,0,.4,.14,.4)},chose(1,'door'),2.84,8.64,-27.11)
 piece(m=>{m.box('oak',light,0,0,0,2.2,.48,.49);m.box('plain',iron,.21,.36,0,.08,.35,.08)},chose(2,'loft'),4,8.54,-40.14)
 piece(m=>m.beam('oak',light,[-19,-1.1,102],[-17,-.46,101],.22),chose(2,'grip'))
 piece(m=>m.box('canvas',blue,0,12.72,-27.16,4.66,.46,.07),chose(3,'loft'))
 piece(m=>{m.beam('oak',light,[5.6,.6,86],[5.6,1.43,86.4],.14);m.box('oak',light,5.6,1.38,87,.14,.12,1.4)},chose(5,'rail'))
 for(const screen of [false,true])piece(m=>blueDoor(m,screen),chose(6,screen?'screen':'cabin'))
 for(const cloth of [false,true])piece(m=>redLine(m,cloth),chose(7,cloth?'cloth':'cut'))
 const name=sign(kit,(g.p?.name||'Apprentice').toUpperCase(),{x:9,y:9.8,z:-40.6,w:2.2,h:.4,px:80,border:true,double:false})
 sign(kit,'SUNDAY',{x:-10,y:9.64,z:31.21,w:5,h:.81,px:124,border:true})
 sign(kit,'MEMBERS’ BERTH',{x:14,y:1.94,z:25.94,w:4.1,h:.5,px:88,border:true})
 sign(kit,'THE LONG SLIP',{x:0,y:13.51,z:-24.56,w:5,h:.72,px:110,border:true})
 piece(bench,(_s,_c,p)=>rankOf(p,'wakewrights')>0,9,7.65,-40.68)
 piece(m=>{
  m.box('canvas',chalk,0,.18,0,.63,1,.065)
  m.box('canvas',light,0,.53,.04,.44,.23,.04)
  for(const e of sides)m.beam('hemp',light,[e*.29,1.18,0],[0,1.62,0],.036)
  for(const x of [-.17,.12])m.box('plain',iron,x,.68,.05,.04,x<0?.18:.37,.05)
 },(_s,_c,p)=>rankOf(p,'wakewrights')>=2,10.76,7.65,-41.04)
 // Each bench keeps the maker's own patterns. The inlay on the
 // near or far end records which of the two pieces they made.
 const patterns=slipJobs.map((id,i)=>piece(m=>{
  m.box('oak',timber[i%5],0,0,0,.2,.05,.4)
  m.box('brass',brass,0,.05,.16,.2,.008,.036)
  const b=m.at(0,.05,0)
  if(!i)penny(b)
  if(i===1){
   b.box('plain',iron,0,0,0,.028,.12,.21)
   b.box('oak',light,0,.12,0,.08,.052,.26)
   for(let j=-3;j<=3;j++)b.box('plain',chalk,0,.03,j*.028,.032,.08,.012)
  }
  if(i===2)for(let j=0;j<5;j++)b.box('canvas',j===3?chalk:blue,0,j*.02,0,.17,.019,.23-j*.012)
  if(i===3)for(const e of sides)b.beam('oak',tar,[0,.02,-.11],[e*.069,.11,.1],.041)
  if(i===4){
   b.beam('oak',light,[0,.02,-.12],[0,.04,.09],.05)
   b.beam('oak',light,[0,.04,.09],[0,.19,.12],.05)
  }
  if(i===5){
   b.box('oak',blue,0,0,0,.15,.29,.03)
   for(const y of [.05,.22])b.box('plain',iron,0,y,0,.16,.025,.04)
  }
  if(i===6)for(const e of sides)b.beam('oak',red,[0,.02,e*.14],[0,.1,0],.039)
 },(_s,_c,p)=>!!p?.jobs?.done?.[id],7.92+i*.25,8.62,-40.22))
 // The same boat rides on two iron-shod runners in the winter haul.
 const sled=piece(m=>{
  for(const e of sides){
   m.box('oak',light,e*.46,0,0,.12,.26,4.18)
   m.box('plain',iron,e*.46,0,0,.13,.04,4.23)
   m.beam('oak',light,[e*.46,0,2.07],[e*.46,.31,2.41],.13)
   for(const z of [-1.21,1.02])m.box('oak',tar,e*.46,.25,z,.2,.25,.21)
  }
  m.cord([[0,1.24,2.22],[.24,.66,2.66],[.74,.44,3.11],[1.31,.52,3.22]],.028,light)
 },(_s,_c,p)=>p?.jobs?.open?.[slipJobs[0]]?.routes?.[2]==='ice',6.99,.04,33)
 const redHull=makeSkiff(false,true)
 redHull.position.y=.71;redHull.rotation.y=Math.PI;redHull.oars(0,0,0)
 sled.add(redHull)
 const chain=moving(m=>m.cord([[-4,-2.8,0],[0,-3.59,0],[4,-2.8,0]],.094,iron),-12,0,105)
 for(const [x,y,z] of [[-17,1,62],[-7,1,62],[-10,9.8,33],[0,10,-27],[9,9.9,-40],[14,3.4,26],[-19,2.6,97],[-5,2.6,97]])kit.lights.push({x,y,z,power:21})
 kit.turn=({g,t})=>{
  const changes=g.w.province.jobs?.changes||{},stage=hullStage(g.w)
  for(const {part,when} of groups)part.visible=when(stage,changes,g.p)
  for(const [i,part] of patterns.entries())if(part.visible)part.rotation.y=g.p.jobs.done[slipJobs[i]].b?.[0]?Math.PI:0
  if(sled.visible){
   const work=g.p.jobs.open[slipJobs[0]]
   sled.position.z=work.s>2?81:Math.max(33,Math.min(81,(g.walker?.z||0)-slip.z-3))
  }
  name.visible=!!rankOf(g.p,'wakewrights')
  chain.position.z=105+1.43*Math.sin(t*.9)
 }
}

// The loftsman sights down the half-breadths, then strikes through
// the old line where he has sprung the batten fair.
function loftLines(m){
 const white=0xfff6db,old=0xa59e94
 const mark=(x,z,u,v,w,c=white,y=.026)=>{
  const r=w*.5/(Math.hypot(x-u,z-v)||1),a=(z-v)*r,d=(u-x)*r
  m.face('plain',c,[x-a,y,z-d],[x+a,y,z+d],[u+a,y,v+d],[u-a,y,v-d])
 }
 mark(0,-25.5,0,25.5,.11)
 for(let i=-12;i<=12;i++){
  const z=i*2
  mark(-6.05,z,6.05,z,i%2?.034:.065,i%2?chalk:white)
  for(const e of sides){
   const x=e*hull.width(z/hull.half)
   mark(x-.17,z-.24,x+.17,z+.24,.07)
   mark(x-.17,z+.24,x+.17,z-.24,.07)
  }
 }
 for(const e of sides){
  for(const [k,col,w] of [[1,white,.156],[.8,chalk,.068],[.52,white,.072],[.32,0xc98165,.082],[1.045,old,.082]]){
   const point=t=>[e*hull.width(t)*k+(col===old?.26*Math.sin(t*8):0),t*hull.half]
   for(let i=-36;i<36;i++){
    if(col===old&&i%4===1)continue
    mark(...point(i/36),...point((i+1)/36),w,col,.03+k*.005)
   }
  }
  // A family of nested body sections laid over the plan amidships.
  for(let i=1;i<=6;i++)for(let j=0;j<15;j++){
   const p=n=>[e*Math.sin(n*.103)*i*.84,-2.7+Math.cos(n*.103)*i*.81]
   mark(...p(j),...p(j+1),.076,white,.043)
  }
  for(let i=0;i<16;i++){
   const x=e*.39+.8*Math.sin(i*.38),z=-22+i*1.15+e*.26
   m.facets('plain',old,x,.041,z,.12,.005,.092,9)
   m.facets('plain',0x534e46,x,.047,z,.067,.004,.071,8)
   for(let j=0;j<3;j++)mark(x+.06*j,z+.1,x+.08*j,z+.14+.034*j,.02,white,.053)
  }
  for(let i=0;i<26;i++){
   const z=-21+i*.47,x=e*(hull.width(z/hull.half)-.24)
   mark(x-.25,z,x+.19,z+.29,.03+(i%4)*.025,i%3?old:white,.045)
  }
 }
 for(let j=0;j<2;j++)for(let i=-21;i<-5;i++){
  const x=z=>hull.width(z/hull.half)*.8+j*.12
  m.beam('oak',light,[x(i),.116,i],[x(i+1),.116,i+1],.073,.113)
  if(i%2){
   const b=m.at(x(i)+.21,0,i)
   b.box('plain',iron,0,0,0,.27,.18,.62)
   b.box('plain',0x88877f,0,.18,0,.2,.045,.53)
   b.beam('brass',brass,[0,.22,0],[-.26,.19,0],.036)
  }
 }
}
function chips(m,x,y,z,n){
 for(let i=1;i<=n;i++){
  const k=i*.763,r=.19+.067*(i%17)
  const a=m.at(x+r*Math.sin(k*5),y+.011,z+r*.63*Math.cos(k*5),k)
  const c=[light,0xead296,0xbf9157,0x937553][i%4]
  a.face('plain',c,[0,.006,0],[0,.001,.087+i%6*.022],[.025,.009,.11],[.056,.014,.013])
  if(i%4===0)a.face('plain',c,[.056,.014,.013],[.025,.009,.11],[.081,.048,.132],[.078,.053,.031])
 }
}
function knives(b){
 for(const e of sides){
  const k=b.at(e*.39,0,.14*e,e*.63)
  k.box('plain',0xaca99a,0,.01,0,.067,.02,.39)
  k.box('oak',red,0,0,-.24,.086,.065,.18)
  k.box('brass',brass,0,0,-.15,.092,.07,.027)
 }
 b.put('hammer',.05,.065,0,.42,1,null,0,Math.PI/2)
}
function loftTools(b){
 const stove=b.at(-22.5,7.65,-39.4)
 stove.style={id:'human',stone}
 castStove(stove,0,0,0,6.68)
 stove.facets('plain',tar,0,6.68,0,.15,1.23,.13,10)
 stove.facets('plain',iron,0,7.91,0,.28,.21,.03,10)
 stove.put('bucket',-1.06,0,.3,0,.97)
 for(const [x,z,a] of [[-12,-40.34,0],[17,-40.34,0],[-15,-28.77,Math.PI],[12,-28.77,Math.PI]]){
  const rack=b.at(x,7.65,z,a)
  for(const e of sides){
   rack.box('oak',tar,e*3,0,0,.2,3.33,.25)
   for(const y of [.4,1.38,2.36])rack.box('oak',oak,e*3,y,.3,.18,.126,.96)
  }
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   const q=rack.at(0,.53+.98*i+j*.126,.38)
   const p=k=>[k*.63,.29*(k/5)**2*(i+1)*.41,.02*k]
   for(let k=-5;k<5;k++)q.beam('oak',j%2?light:oak,p(k),p(k+1),.51,.115)
   q.box('plain',chalk,1.45,.015,.32,.36,.069,.018)
  }
  chips(rack,1,0,.89,68)
 }
 for(const x of [-23.4,23.4]){
  const work=b.at(x,7.65,-31.2)
  bench(work)
  knives(work.at(0,.985,.46))
  chips(work,0,0,1.11,128)
 }
}
function workYard(b){
 // A steam chest, with dogs on the lid and a long oak rib half out.
 const chest=b.at(13,1.1,17.38)
 for(const x of [-3,0,3])for(const e of sides)chest.box('oak',tar,x,0,e*.46,.16,.73,.18)
 for(let j=-2;j<=2;j++){
  chest.box('oak',oak,0,.58,j*.22,7.6,.17,.217)
  chest.box('oak',timber[j+2],0,1.42,j*.22,7.6,.14,.217)
  for(const e of sides)chest.box('oak',light,0,1.04+j*.148,e*.56,7.6,.142,.11)
 }
 for(let i=-3;i<=3;i++){
  const x=i*1.11
  for(const e of sides)chest.box('plain',iron,x,.55,e*.634,.094,1.04,.068)
  chest.box('plain',iron,x,1.56,0,.11,.074,1.34)
  chest.box('brass',brass,x,1.07,.69,.093,.09,.05)
 }
 chest.box('oak',light,-3.57,.76,.18,4.21,.2,.27)
 chest.put('bucket',-3.71,0,1.22,0,.97)
 chest.fire(0,.24,0,.51,.24)
 chest.facets('plain',iron,-3.73,1.56,0,.16,.4,.145,8)
 // The frames lie nested on skids. The chalk tally runs with the head.
 for(const e of sides)b.box('oak',tar,-17.3+e*2.3,1.1,23,1.28,.26,4.45)
 for(let i=0;i<4;i++){
  const y=1.36+i*.235
  const p=j=>[-17.3+j*.733,y,21.6+3.24*(1-(j/6)**2)]
  for(let j=-6;j<6;j++)b.beam('oak',i%2?light:0xc4ac7d,p(j),p(j+1),.54,.225)
  const [x,,z]=p(6)
  b.box('oak',tar,x,y-.1,z,.36,.2,.39)
  for(let j=0;j<=i;j++)b.beam('plain',chalk,[x+.186,y-.07,z-.14+j*.071],[x+.186,y+.05,z-.11+j*.071],.022)
 }
 const benchTop=b.at(-5,1.1,19)
 for(const e of sides)for(const f of sides)benchTop.box('oak',tar,e*1.5,0,f*.37,.19,.8,.17)
 benchTop.box('oak',oak,0,.79,0,3.74,.14,.96)
 benchTop.box('oak',light,0,.93,-.25,3.91,.24,.33)
 knives(benchTop.at(.9,.93,.2))
 for(const x of [-1,-.62,0])benchTop.box('plain',iron,x,1.15,-.29,.045,.18,.046)
 for(const [x,z] of [[-4.6,19.8],[1.54,7.42],[-1.45,16.91],[9.29,18.25],[-13.6,24.86]])chips(b,x,1.1,z,100)
 // Keep both fires off the timber. Pitch in the west, supper in the east.
 const pitch=b.at(-5.6,3.16,-9.46)
 pitch.facets('rock',stone,0,-.65,0,.79,.74,.77,10)
 pitch.fire(0,.21,0,.24,.18)
 for(const e of sides)pitch.beam('oak',tar,[e*.66,0,0],[e*.12,1.54,0],.11)
 pitch.box('plain',iron,0,1.41,0,.78,.09,.09)
 pitch.facets('plain',iron,0,.32,0,.29,.52,.49,13)
 pitch.facets('plain',0x171215,0,.84,0,.48,.04,.48,13)
 pitch.cord([[-.46,.82,0],[-.27,1.22,0],[0,1.44,0],[.27,1.22,0],[.46,.82,0]],.029,iron)
 pitch.put('woodpile',-1.16,.02,.14,.73,.86)
 const table=b.at(7,2.56,-5.5)
 for(const e of sides){
  for(const f of sides)table.box('oak',oak,e*1.5,-.88,f*.36,.16,1.6,.16)
  table.box('oak',tar,e*1.5,.22,0,.12,.11,1)
 }
 for(let j=-2;j<=2;j++)table.box('oak',light,0,.72,j*.22,3.83,.096,.215)
 table.put('stockpot',0,.82,-.12,0,.88)
 table.put('cheese',.67,.82,.11,.4,.97)
 table.put('bottle',-1.41,.82,.29,.7,1)
 for(const e of sides){
  table.put('bowl',e*1.1,.82,-.12,.33,1.24)
  table.put('tankard',e*1.56,.82,-.19,.5,.92)
 }
 for(const z of [-5.96,-4.95])for(const x of [5.36,8.4])b.box('oak',tar,x,1.2,z,.23,1.36,.19)

}
