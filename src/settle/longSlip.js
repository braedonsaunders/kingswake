import {Color} from 'three'
import {yard,plankGrain} from '../shipwright.js'
import {castStove} from './rooms.js'
import {makeSkiff} from '../boats.js'
import {log,sign} from '../backwoods.js'
import {rankOf} from '../../shared/orders.js'
import {passage,outer,deckY,sundayAt,slip,walks,blocks,cranes,hullStage,slipJobs,sundayJobs,proofJobs,onStocks} from '../../shared/longSlip.js'
import {frozenFields} from '../../shared/season.js'
import {lines} from '../shipLines.js'
const sides=[-1,1],stone=0x665e55,oak=0x807e79,tar=0x21212a,light=0xd4bd8d
const iron=0x36353b,brass=0xc08839,blue=0x255260,red=0xa9341c,chalk=0xead9ae
const timber=[0x787c81,0x85827f,0x8b8982,0x76747a,0x92908a]
const {axis,mid,sole,keel}=slip
const hull=lines({hull:'crown',fit:{}})

// Lofting moulds are thin transverse hoops. The real paired frames stand
// beside them as the work advances. Take both off the shipwright's table.
const station=i=>i*.128+.037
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
const stages=[1,4,5,7,8,9,10,11,12,13,14]
function sunday(b,stage,far=false,closing=false){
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
  for(let i=-7;i<=7;i++)frame(m,station(i),true)
 }else if(stage===8)planking(m,0,8,1,far)
 else if(stage===9)planking(m,8,16,1,far,closing)
 else gearUp(b,m,stage,far)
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
  b.face('oak',oak,[e*26.4,13,-27.5],[e*26.4,16,-34.5],[e*26.4,13,-41.5])
  const edge=-34.5+e*7.9
  b.face('oak',tar,[-27*e,16,-34.5],[27*e,16,-34.5],[27*e,12.8,edge],[-27*e,12.8,edge])
  b.face('oak',tar,[-27*e,12.8,edge],[27*e,12.8,edge],[27*e,16,-34.5],[-27*e,16,-34.5])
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
 if(far)b.box('oak',tar,-10,-6.5,97.2,20,7.6,2.4)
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
  for(let x=-23;x<=3;x+=2)if(e<0||Math.abs(x-axis)>1.25)b.box('oak',tar,x,7.4,z,.23,2.6,.23)
  b.face('oak',tar,[-24,11.5,33],[4,11.5,33],[4,9.9,z],[-24,9.9,z])
 }
 for(let z=27;z<=96;z+=5)for(const x of [22.4,25.6])b.box('oak',tar,x,-6,z,.5,6.84,.5)
 for(let x=-23;x<26;x+=4)for(const z of [16.5,20,25])b.box('oak',tar,x,-5,z,.5,5.84,.5)
 for(const e of sides)for(const z of [-17,-13,-9]){
  for(const u of [9,14,18])b.box('oak',tar,u*e,-3,z,.44,6.95,.44)
  b.box('oak',oak,13.5*e,3.56,z,10.5,.38,.4)
  b.beam('oak',oak,[18*e,.1,z],[14*e,3.7,z],.34)
 }
 for(const x of [3,7])for(const z of [-7,-3])b.box('oak',tar,x,-2,z,.32,4.34,.32)
 loft(b)
 if(far){
  const n=hullStage(w),pose=sundayAt(w?.time??0,w)
  const ship=b.at(pose.x-slip.x,pose.y,pose.z-slip.z,-pose.yaw)
  const local=ship.at(-axis,0,-mid)
  sunday(local,0)
  for(const stage of stages)if(stage<=n)sunday(local,stage,true)
  if(n>=9&&(pose.out||pose.moored))sunday(local,9,true,true)
  if(n>=15)weatherDeck(ship.at(0,deckY,0),true)
 }else{
  halfModel(b)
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
 sawlog(b,[-.16,2.59,6.4],[-.16,2.59,18.7],.41,.34,0x55483a)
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
   sawlog(m,[u,y,-3.7+.23*Math.cos(i*3+j)],[u,y,4.4-j*.12],.27,.24,i%2?0x69412c:0x583923)
   if(i===3&&x>0)gull(m.at(0,y+.25,2.91,-1.9))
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
  for(let i=0;i<15;i++)b.box('oak',timber[i%5],axis+e*(.36+i*.66),sole,28.25,.64,2.18,.34)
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
   if(e>0&&x===axis)continue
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
 kit.chimneys.push({x:-5.6,y:4.62,z:-9.46,r:.24,stoked:true},{x:9.27,y:3.06,z:17.38,r:.37,stoked:true},{x:-22.5,y:15.6,z:-39.4,r:.44,stoked:true})
 if(!moving)return
 const groups=[]
 const piece=(draw,when,x=0,y=0,z=0)=>{
  const part=moving(draw,x,y,z)
  groups.push({part,when})
  return part
 }
 const ship=[]
 function fitting(draw,when){
  const part=piece(m=>draw(m.at(0,deckY,0)),when)
  ship.push(part)
  return part
 }
 // Use the shipyard's rubbed oak and waterline on the planks themselves.
 kit.palette.slipHull=yard().hull
 for(const n of [0,...stages])ship.push(piece(m=>sunday(m.at(-axis,0,-mid),n),stage=>stage>=n))
 // The last shutter planks close over the ribs as the hull floats off.
 ship.push(piece(m=>sunday(m.at(-axis,0,-mid),9,false,true),
  (stage,_c,_p,pose)=>stage>=9&&(pose.out||pose.moored)))
 // Both the first installation and a later maker's work survive. The
 // public pieces stand in the loft. The small patterns are personal.
 const chose=(n,key)=>(stage,c)=>stage>=n&&c[sundayJobs[n-1]]?.end===key
 piece(m=>{penny(m);penny(m.at(.21,0,0))},chose(1,'bed'),-9.55,keel,84)
 piece(m=>{penny(m);m.box('oak',oak,0,-.14,0,.4,.14,.4)},chose(1,'door'),2.84,8.64,-27.11)
 piece(m=>{m.box('oak',light,0,0,0,2.2,.48,.49);m.box('plain',iron,.21,.36,0,.08,.35,.08)},chose(2,'loft'),4,8.54,-40.14)
 piece(m=>m.beam('oak',light,[-19,-1.1,102],[-17,-.46,101],.22),chose(2,'grip'))
 piece(m=>m.box('canvas',blue,0,12.72,-27.16,4.66,.46,.07),chose(3,'loft'))
 piece(m=>{m.beam('oak',light,[5.6,.6,86],[5.6,1.43,86.4],.14);m.box('oak',light,5.6,1.38,87,.14,.12,1.4)},chose(5,'rail'))
 for(const screen of [false,true])piece(m=>blueDoor(m,screen),chose(6,screen?'screen':'cabin'))
 for(const cloth of [false,true])piece(m=>redLine(m.at(4.52,0,0),cloth),chose(7,cloth?'cloth':'cut'))
 const showSecond=secondAct(kit,piece,chose),trial=trials(piece)
 const launch=thirdAct(kit,piece,fitting,chose)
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
  const pose=sundayAt(g.w.time,g.w)
  for(const {part,when} of groups)part.visible=when(stage,changes,g.p,pose)
  for(const [i,part] of patterns.entries())if(part.visible)part.rotation.y=g.p.jobs.done[slipJobs[i]].b?.[0]?Math.PI:0
  showSecond(g.p);trial(t)
  for(const part of ship)if(part.visible){
   part.position.set(pose.x-slip.x,pose.y,pose.z-slip.z)
   part.rotation.y=-pose.yaw
  }
  launch(pose,stage,t)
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
 const benchTop=b.at(7.44,1.1,11,Math.PI/2)
 for(const e of sides)for(const f of sides)benchTop.box('oak',tar,e*1.5,0,f*.37,.19,.8,.17)
 benchTop.box('oak',oak,0,.79,0,3.74,.14,.96)
 benchTop.box('oak',light,0,.93,-.25,3.91,.24,.33)
 knives(benchTop.at(.9,.93,.2))
 for(const x of [-1,-.62,0])benchTop.box('plain',iron,x,1.15,-.29,.045,.18,.046)
 for(const [x,z] of [[7,10.6],[1.54,7.42],[-1.45,16.91],[9.29,18.25],[-13.6,24.86]])chips(b,x,1.1,z,100)
 // Keep both fires off the timber. Pitch in the west, supper in the east.
 const pitch=b.at(-5.6,3.5,-9.46)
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

// Mason shades the first two vertices of a face relative to the other
// two. Tint the upper edge first, then recover the planed lower lip.
const timberTint=new Color()
const plankColour=(tint,tone)=>timberTint.setHex(tint).multiplyScalar(.73*tone).getHex()

// Cut the model and the ship from the same offsets. The lands overlap,
// exposing the lip of every plank below the rubbing strake.
function rib(j){
 if(j<2)return -1+j*(1+station(-7))/2
 if(j>16)return 1-(18-j)*(1-station(7))/2
 return station(j-9)
}
function planking(m,bottom,top,scale=1,far=false,closing=false){
 const model=scale!==1,span=far?1:2,steps=18*span
 for(const e of model?[-1]:sides){
  const point=(t,u,d)=>hull.skinAt(e,t,u,d).map(q=>q*scale)
  for(let i=bottom;i<top;i+=far?2:1){
   const low=i/16,high=Math.min(top,i+(far?2:1))/16
   const tint=i<5?[0x62332a,0x81412d,0x763827][i%3]:i===5||i===14?chalk:i===6||i===15?tar:i<10?[0x17565e,0x285e64][i%2]:[0xca965b,0xe2b676,light][i%3]
   for(let j=0;j<steps;j++){
    const t=rib(j/span),u=rib((j+1)/span)
    // Bow out. Port looks across the east berth to the lake.
    const first=(4+i%2)*span
    const open=!model&&e<0&&i>=9&&i<=12&&j>=first&&j<first+4*span
    if(open!==closing)continue
    const a=point(t,low,.32),b=point(t,high,.26),c=point(u,high,.26),d=point(u,low,.32)
    // The saw runs along the plank. Pick a row of the same thirteen-board
    // scan as the fleet, and stagger butt ends over consecutive frames.
    const course=Math.floor((j/span+i)/4)
    const {row,slide,tone}=plankGrain(i,course,e)
    const l=t*hull.half/1.8+slide,r=u*hull.half/1.8+slide
    const y=(row+.05)/13,z=(row+.95)/13
    const dye=model?tint:plankColour(tint,tone)
    if(e<0)m.face(model||far?'oak':'slipHull',dye,a,d,c,b,1.1/.73,[l,y,r,y,r,z,l,z])
    else m.face(far?'oak':'slipHull',dye,d,a,b,c,1.1/.73,[r,y,l,y,l,z,r,z])
    if(!model){
     const p=point(t,low+.009,.328),q=point(u,low+.009,.328)
     m.face('oak',tar,a,e>0?p:d,q,e>0?d:p)
    }
    if(far)continue
    const f=point(t,low,.24),g=point(u,low,.24)
    m.face('oak',tar,a,e>0?d:f,g,e>0?f:d)
    if(!model){
     m.face('oak',light,f,e<0?b:g,c,e<0?g:b,.75)
     if((i===6||i===15)&&j%2===0){
      const [x,y,z]=point(t,(low+high)/2,.34)
      m.box('brass',brass,x,y-.055,z,.095,.11,.11)
     }
    }
    if(!model&&(j/span+i)%4===0&&j>0){
     m.beam('oak',tar,a,b,.068)
     for(const f of [-1,1]){
      const [x,y,z]=point(t+f*.005,(low+high)/2,.336)
      m.box('brass',brass,x,y-.041,z,.084,.082,.086)
     }
    }
   }
  }
  if(closing)continue
  for(const t of [-1,1])for(let i=bottom;i<top;i++){
   const a=point(t,i/16,.32),b=point(t,(i+1)/16,.32),c=[0,b[1],b[2]],d=[0,a[1],a[2]]
   m.face('oak',i<6?tar:i===14?chalk:blue,a,e*t>0?b:d,c,e*t>0?d:b)
  }
 }
}
function halfModel(b){
 const m=b.at(26.12,10.26,-34.5)
 m.box('oak',tar,0,-1.41,0,.29,2.99,10.48)
 for(let i=-12;i<=12;i++)m.box('oak',i%2?0x255260:0x234851,-.15,-1.3,i*.4,.05,2.74,.398)
 for(const e of sides){
  m.box('brass',brass,-.21,-1.34,5.04*e,.08,2.81,.077)
  m.box('brass',brass,-.21,.04+e*1.39,0,.08,.073,10.19)
  for(let j=-3;j<=3;j++)m.box('plain',light,-.2,j*.31,4.82*e,.03,.028,j?.21:.41)
  m.lamp(-.86,2.04,4.58*e,1.48)
  m.beam('plain',iron,[-.86,2.04,4.58*e],[0,2.36,e*4.58],.074)
 }
 planking(m.at(-.19,0,0),0,16,.18)
 for(let j=-10;j<=10;j++){
  const z=j*.44
  m.box('brass',brass,-.27,-1.22,z,.16,.068,.054)
  m.box('plain',chalk,-.195,-1.1,z,.018,j%2?.12:.22,.014)
  const a=hull.skinAt(-1,z/4.5,1,.33)
  m.beam('oak',light,[-.18,.18*a[1],z],[.18*a[0]-.19,.18*a[1],z],.046)
 }
}
function sawlog(b,p,q,r,top,tint){
 log(b,p,q,r,{top,tint,end:null,sides:18})
 for(const [o,R,e] of [[p,r,-1],[q,top,1]]){
  const [x,y,z]=o,seed=5*x+y+z
  const point=(i,k)=>[x+R*(k*Math.cos(i)+(1-k)*.11*Math.sin(seed)),y+R*(k*Math.sin(i)+.08*(1-k)),z]
  let last
  for(const [k,c] of [[0,0x976638],[.29,0xdeae71],[.33,0x966142],[.57,0xe7b977],[.62,0xa57348],[.86,0xffdb93],[.91,0xc09962],[1,tint]]){
   const edge=[]
   for(let i=0;i<18;i++){
    const a=e*i*Math.PI/9
    edge.push(b.vertex('plain',c,point(a,k+.017*(k&&k<1?Math.sin(a*3+seed):0)),[0,0,e],0,0,1))
   }
   if(last)for(let i=0;i<18;i++){
    const j=(i+1)%18
    b.link('plain',last[i],edge[i],edge[j],last[i],edge[j],last[j])
   }
   last=edge
  }
  const crack=(a,k)=>{const p=point(a,k);p[2]+=.004*e;return p}
  b.face('plain',tar,crack(seed-.054*e,1),crack(seed+.04*e,1),crack(seed+.11,.54),crack(seed,.28))
 }
}
function gull(b){
 const white=0xede8db
 for(const e of sides){
  b.beam('plain',brass,[e*.067,0,0],[e*.06,.21,.036],.023)
  b.beam('plain',brass,[e*.067,.013,0],[e*.072,.013,.09],.028)
  b.beam('plain',0xa5afb7,[e*.116,.26,.14],[e*.076,.32,-.29],.14,.086)
  b.beam('plain',tar,[e*.075,.31,-.2],[e*.06,.35,-.39],.061,.066)
 }
 b.beam('plain',white,[0,.21,.16],[0,.28,-.24],.21,.18)
 b.facets('plain',white,0,.19,.16,.11,.22,.089,9)
 b.facets('plain',white,0,.41,.16,.092,.064,.044,9)
 b.beam('plain',0xef9e1d,[0,.383,.24],[0,.36,.369],.034,.044)
 b.box('plain',tar,0,.405,.198,.167,.025,.028)
}

// Two back-to-back jaws with a live swivel between them.
function horse(b){
 for(const e of sides){
  b.box('plain',iron,e*.31,0,0,.19,1.18,.58)
  b.box('brass',brass,e*.31,0,0,.38,.17,.81)
  b.beam('brass',brass,[.22*e,1,0],[.42*e,1,0],.25)
  b.beam('plain',iron,[.31*e,.65,0],[0,.47,.61*e],.14)
 }
 b.beam('plain',iron,[-.55,.83,0],[.55,.83,0],.17)
 b.facets('brass',brass,0,.37,0,.2,.97,.18,12)
}
function gearUp(b,m,n,far){
 for(const e of sides){
  if(n===10){
   for(const z of [54,70]){
    const x=axis+e*5
    b.box('oak',tar,x,10,z,1.84,.4,2.4)
    horse(b.at(x,10.4,z))
   }
  }
  if(n===11){
   const x=axis+e*4.46
   b.facets('plain',iron,x,10,62,.72,1.78,.61,12)
   b.facets('brass',brass,x,11.78,62,.65,.49,.29,12)
   b.tube('brass',0xba6132,[[x,12.2,62],[x,12.7,62],[x+e,13,62],[x+e*2,12.82,62],[x+e*2.4,11.89,62]],.21)
   b.box('oak',red,x+e*2.4,11.69,62,.69,.21,.84)
   for(let i=0;i<4;i++)b.facets('brass',brass,x,10.2+i*.39,62,.73-i*.023,.07,.73-i*.023,12)
  }
  if(n===12){
   for(let i=-2;i<=2;i++){
    let last
    for(let j=0;j<=8;j++){
     const p=hull.outer(e,(i*8+j-4)/25,1.34)
     if(last)m.beam('oak',tar,last,p,.19)
     if(j!==8)m.beam('oak',light,hull.skinAt(e,(i*8+j-4)/25,1),p,.12)
     last=p
    }
   }
   for(const z of [54,70])b.cord([[axis+5*e,11.4,z],[axis+e*6.24,10.8,z],[axis+e*6.6,7,z],[axis+e*5.88,4.21,z],[axis+e*2,2,z],[axis,1.41,z]],.118,light)
  }
  if(n===13){
   for(const z of [54,70]){
    const x=axis+e*5
    for(const d of sides){
     b.beam('oak',light,[x,11.3,z+d*.21],[axis+e*2,17,z+d*.21],.43,.37)
     b.beam('oak',tar,[axis+e*3,15,z+d*.21],[axis+e*3,17,z+d*.21],.29)
     b.beam('hemp',tar,[axis+e*2,17.3,z+d*.21],[x,10.44,z+d*4.7],.066)
     b.cord([[axis+e*4.31,16.48,z+d*.23],[axis+e*5.7,15.7,z+d*.17],[axis+e*7.77,15.52,z+d*.23]],.076,light)
    }
    b.beam('oak',tar,[axis+e*1.6,17.1,z],[axis+e*8.38,16.92,z],.49)
    b.beam('oak',light,[axis+e*3,15,z],[axis+e*6.7,16.92,z],.34)
    b.beam('brass',brass,[axis+e*1.89,17.48,z],[axis+e*8.18,17.32,z],.09)
    for(const d of sides)b.beam('hemp',light,[axis+e*8.04,17.32,z+d*.2],[axis+e*8,9.2,z+d*.23],.058)
    b.box('oak',red,axis+e*8,8.86,z,.49,.97,.68)
    b.box('brass',brass,axis+e*8,9.21,z,.56,.17,.73)
    b.cord([[axis+e*8,8.9,z],[axis+e*8,8.45,z],[axis+e*8.33,8.33,z],[axis+e*8.43,8.68,z]],.081,iron)
    if(!far)b.lamp(axis+e*8,18.07,z,1.44)
   }
   b.beam('oak',light,[axis+2*e,17,54],[axis+2*e,17,70],.35)
   for(let i=0;i<8;i++){
    const x=axis+e*2
    b.face('canvas',i%2?chalk:red,[x,17,54+i*2],[x+.21,16.03,55+i*2],[x,17,55.95+i*2])
   }
  }
 }
 if(n===14){
  for(let j=-12;j<=12;j++){
   const t=j/12.5
   m.beam('oak',light,hull.skinAt(-1,t,1),hull.skinAt(1,t,1),.22,.31)
  }
  for(const e of sides)for(let j=0;j<5;j++)m.box('oak',timber[j],e*(2.44+.38*j),4.27,0,.371,.11,34)
  for(let j=-4;j<=4;j++)m.box('oak',timber[(j+5)%5],j*.78,4.42,21,.76,.14,7.6)
 }
}

function cog(b,teeth,r){
 b.facets('plain',iron,0,0,0,r,.12,r,teeth)
 for(let i=0;i<teeth;i++)b.at(0,0,0,i*Math.PI*2/teeth).box('brass',brass,0,.013,r,.12,.12,.16)
 b.facets('brass',brass,0,.12,0,.15,.13,.15,9)
}
function drum(b){
 b.facets('oak',tar,0,0,0,.54,1.15,.55,16)
 for(let j=0;j<7;j++)b.facets('hemp',light,0,.21+j*.094,0,.58,.088,.58,18)
 cog(b,18,.66)
 cog(b.at(0,.95,0),24,.71)
 for(let i=0;i<4;i++)b.at(0,0,0,i*Math.PI/2).box('oak',red,0,1.09,.78,.089,.09,.77)
}
function cage(b){
 b.facets('fire',0xffd25e,0,0,0,.18,.57,.18,9)
 for(let i=0;i<8;i++)b.at(0,0,0,i*Math.PI*2/9).box('plain',tar,0,0,.25,.102,.64,.067)
 for(const y of [-.05,.58])b.facets('brass',brass,0,y,0,.32,.072,.32,12)
 b.facets('plain',iron,0,.65,0,.31,.18,.076,12)
}
function proofTank(b){
 for(const e of sides){
  b.box('plain',iron,e*1.19,0,0,.11,1.32,5.38)
  b.box('brass',brass,e*1.19,1.27,0,.15,.11,5.4)
  b.box('oak',tar,e*1.23,4.26,0,.28,.29,5.63)
  for(let i=-2;i<=2;i++){
   b.box('oak',red,e*1.25,.01,i*1.2,.21,1.42,.14)
   for(const h of [.29,.78,1.25])b.box('brass',brass,e*1.36,h,i*1.2,.058,.07,.072)
  }
  for(const z of [-2.58,2.58]){
   b.box('oak',tar,e*1.26,0,z,.29,4.96,.34)
   b.beam('oak',light,[e*1.26,3.24,z],[e*1.26,4.27,z-Math.sign(z)],.19)
   b.box('plain',iron,e*1.26,3.97,z,.32,.18,.37)
  }
  b.box('oak',tar,0,.01,2.62*e,2.45,1.27,.16)
 }
 b.box('plain',0x33626b,0,1.18,0,2.33,.05,5.12)
 forged(b.at(-1.62,1.34,1.52))
}
function loadTest(b,shifted){
 for(let j=0;j<6;j++){
  const z=(j-2.5)*.81
  b.box('oak',light,0,3.92,z,2.81,.31,.28)
  const x=j===2&&shifted?-.79:.79,u=j===2&&shifted?1.21:z
  b.box('oak',oak,x-.08,2.22,u,.71,.11,.64)
  for(const e of sides)b.cord([[x+e*.32,4.15,z],[x+e*.37,2.68,u],[x+e*.27,2.22,u]],.028,light)
  for(const e of sides)b.facets('oak',0x89603c,x,2.66+(e<0?-.33:0),u,e<0?.24:.31,.33,e<0?.31:.24,13)
  for(const y of [2.37,2.64,2.91])b.facets('plain',iron,x,y,u,y===2.64?.32:.28,.05,y===2.64?.32:.28,13)
 }
}
function tellCuts(b,crank,failed){
 for(let j=0;j<6;j++){
  const hot=failed&&j===4,z=(j-2.5)*.81
  for(const e of sides){
   const pt=(x,y)=>[x*e,y,z-.146]
   const c=hot?0xfffffa:failed?red:crank?0xffb422:tar
   for(const d of sides)b.beam(crank?'fire':'plain',c,pt(.91,3.96),pt(.91+d*.17,4.17),hot?.101:.045)
   if(e===-1)for(const d of sides)b.beam(crank?'fire':'plain',c,[-1.416,3.96,z],[-1.416,4.18,z+d*.115],hot?.1:.053)
  }
 }
}

function carriage(b,sacks){
 for(const z of [-4,4]){
  b.box('oak',tar,0,-3.42,z,11,.45,.65)
  for(const e of sides){
   b.beam('oak',light,[e*1.2,-3.2,z],[e*3.49,-1.07,z],.44)
   b.box('plain',iron,e*4.2,-3,z,.27,3.69,.38)
   b.beam('oak',oak,[e*3.5,-1,z],[e*4.25,.47,z],.38,.86)
   for(let i=0;i<3;i++)b.box(sacks?'canvas':'oak',sacks?chalk:light,e*(3.34+.25*i),-.81+.52*i,z,.4,.54,1.11)
   b.box('brass',brass,e*4.2,.68,z,.33,.15,.45)
  }
 }
}
function memories(b,n){
 b.box('oak',oak,0,0,0,.34,.04,.39)
 b.box('brass',brass,0,.044,.16,.32,.012,.032)
 if(n===0)for(let j=-2;j<=2;j++)b.box('oak',light,j*.062,.05,0,.061,.05+.021*j*j,.26)
 if(n===1){
  b.facets('plain',chalk,0,.05,0,.1,.21,.094,9)
  for(let i=1;i<7;i++)b.at(0,0,0,i*.9).box('plain',tar,0,.05,.096,.046,.21,.024)
  b.facets('brass',brass,0,.26,0,.14,.09,.026,9)
 }
 if(n===2){
  for(const e of sides)b.box('plain',iron,e*.081,.05,0,.055,.23,.11)
  b.box('brass',brass,0,.17,0,.29,.04,.04)
 }
 if(n===3){
  b.facets('oak',red,0,.04,0,.069,.124,.138,9)
  b.beam('brass',brass,[0,.12,0],[.11,.37,0],.032)
 }
 if(n===4)for(const e of sides)b.beam('oak',red,[e*.08,.11,-.14],[0,.08,.15],.056)
 if(n===5)for(let i=0;i<6;i++)b.facets(i%5?'plain':'brass',i%5?iron:brass,0,.048+.042*i,0,i%5?.09:.143,.042,i%5?.09:.143,12)
 if(n===6)for(const e of sides)b.beam('oak',light,[e*.128,.05,0],[0,.28,0],.059)
}
function secondAct(kit,piece,chose){
 const {b}=kit
 drum(b.at(25.21,1.1,62))
 sign(kit,'HAUL  ·  EAST',{x:25.89,y:2.97,z:62,a:-Math.PI/2,w:1.82,h:.39,border:true})
 b.box('oak',tar,25.95,1.1,62,.11,2.56,.12)
 b.lamp(25.9,3.73,62)
 sign(kit,'SUNDAY    /    1 : 5½',{x:25.79,y:8.6,z:-34.5,a:-Math.PI/2,w:2.11,h:.32,border:true})
 proofTank(b.at(-14.5,sole,74.5))
 const proof=p=>p?.jobs?.open?.['sunday.proof']?.s??(kit.g.w.province.sites?.state?.['long-slip.proof']>kit.g.w.time?3:0)
 for(const failed of [false,true])piece(m=>loadTest(m,failed),(_s,_c,p)=>proof(p)>=1&&proof(p)<=5&&failed===(proof(p)>=4),-14.5,sole,74.5)
 for(const n of [2,3,4])piece(m=>tellCuts(m,n>=3,n===4),(_s,_c,p)=>proof(p)<=5&&Math.min(4,proof(p))===n,-14.5,sole,74.5)
 const boat=piece(m=>{
  for(const e of sides)m.cord([[e*1.25,2.94,-1.5],[e*.69,.23,-1.4],[0,-.27,-1.4]],.044,light)
 },(_s,_c,p)=>proof(p)>=3&&proof(p)<=5,-14.5,.24,74.5)
 const skiff=makeSkiff(false,true)
 skiff.oars(0,0,0)
 boat.add(skiff)
 const cradles=[true,false].map(sacks=>piece(m=>carriage(m,sacks),(stage,c,p)=>stage>=8&&(p?.jobs?.done?.[proofJobs[0]]?.e||c[proofJobs[0]]?.end)===(sacks?'sacks':'ash'),14,0,63))
 for(const high of [true,false])piece(m=>{
  m.box('plain',iron,0,.77,0,.053,high?1.39:2,.056)
  cage(m)
 },chose(9,high?'high':'low'),high?-18:-15.8,high?6.99:.49,70)
 piece(m=>{m.box('oak',tar,0,0,0,.6,.47,.61);m.box('oak',light,0,.47,0,.75,.064,.75)},chose(10,'seat'),-5.51,1.1,19.6)
 piece(m=>m.facets('brass',0xb96735,0,0,0,.99,.51,.22,12),chose(11,'hood'),-5.6,5.12,-9.46)
 piece(m=>m.tube('brass',brass,[[0,0,0],[0,1.23,0],[.66,1.42,0],[.67,1.24,0]],.076),chose(11,'well'),-6.08,1.1,20.18)
 for(const names of [false,true])piece(m=>{
  m.box('oak',tar,0,0,0,5.5,1.25,.19)
  for(let i=0;i<12;i++){
   const x=(i-5.5)*.44
   m.box('plain',chalk,x,.11,.12,.35,.31,.02)
   for(let j=0;j<3;j++)m.box('plain',iron,x,.19+.066*j,.14,.14+.075*Math.cos(i+j),.024,.012)
   for(const e of sides)m.beam(names?'oak':'plain',names?(i===11?red:light):chalk,[x+e*.142,1.07,.15],[x,.56,.16],names?.088:.026)
  }
 },chose(12,names?'names':'traces'),16.22,8.96,-40.74)
 piece(m=>cog(m,26,.43),chose(13,'pin'),-18.05,.13,62)
 piece(m=>cog(m,8,.43),chose(13,'file'),-18.05,.13,62)
 piece(m=>{
  for(const e of sides)m.beam('oak',light,[e*.86,0,0],[e*.08,-.18,0],.24)
 },chose(14,'cut'),9,11,-40.84)
 piece(m=>m.box('canvas',blue,0,0,0,.64,.95,.073),chose(14,'drain'),9,10.31,-40.84)
 piece(m=>m.box('oak',light,0,0,0,2.93,.058,.51),s=>s>=8,9,9.18,-40.31)
 const models=proofJobs.map((id,i)=>piece(m=>memories(m,i),(_s,_c,p)=>!!p?.jobs?.done?.[id],7.79+.4*i,9.24,-40.28))
 return p=>{
  for(const o of cradles)if(o.visible){
   const type=onStocks(p?.ship)?p.ship.hull:null
   if(o.userData.keel===type)continue
   o.userData.keel=type
   const h=type?lines(p.ship):null
   o.scale.set(h?h.B/8:1,h?h.H/3.8:1,h?h.L/19:1)
   o.position.y=h?0:-1.08
  }
  for(const [i,o] of models.entries())if(o.visible)o.rotation.y=p.jobs.done[proofJobs[i]].b?.[0]?Math.PI:0
 }
}

// Loam's wet bench. All three trials use the same hanging hull and the
// same tank. Leave the broken eye on its rope after the pump trial.
function trials(piece){
 const seen=(i,s)=> (stage,c,p)=>stage>i+7||(p?.jobs?.open?.[proofJobs[i]]?.s??-1)>=s
 const frame=piece(m=>{
  for(const e of sides){
   m.box('oak',tar,e*1.54,0,0,.21,2.66,.27)
   m.beam('oak',light,[e*1.54,1.71,0],[e*.81,2.38,0],.13)
   m.box('oak',oak,0,.12,e*.49,3.28,.72,.12)
   m.box('plain',iron,e*1.46,.17,0,.13,.63,1.12)
  }
  m.box('oak',light,0,2.38,0,3.7,.2,.26)
  m.box('plain',blue,0,.68,0,2.98,.085,.93)
  for(let i=-6;i<=6;i++)m.box('brass',brass,i*.208,.72,-.563,.033,i%3?.052:.12,.018)
 },seen(1,3),-7.76,1.1,19.35)
 const lamp=piece(m=>{
  cage(m)
  m.beam('hemp',light,[0,.79,0],[0,1.13,0],.044)
 },seen(1,3),-8.95,2.36,19.35)
 const twin=piece(horse,seen(2,4),-6.76,3.69,19.35)
 twin.scale.setScalar(.48)
 const pump=piece(m=>{
  m.facets('oak',red,0,0,0,.16,.28,.34,12)
  m.tube('brass',brass,[[0,0,0],[-.44,-.16,0],[-.46,-.68,0]],.066)
  m.beam('oak',light,[0,.17,0],[-.79,.64,0],.084)
 },seen(3,2),-9.28,2.27,19.37)
 const boat=piece(m=>{
  for(const e of sides){
   for(const d of sides)m.beam('oak',red,[0,.28,.76*d],[.28*e,0,0],.12,.19)
   m.beam('hemp',light,[0,.22,.63*e],[0,.97,.63*e],.038)
   m.box('oak',light,0,.08,.31*e,.42,.054,.11)
  }
  m.beam('oak',tar,[0,.16,-.75],[0,.16,.75],.09)
 },seen(1,3),-7.69,2.51,19.35)
 boat.rotation.y=Math.PI/2
 return t=>{
  if(!frame.visible)return
  lamp.rotation.y=t*1.62
  if(twin.visible)twin.position.x=-6.76+.13*Math.sin(t*2)
  boat.rotation.x=pump.visible?-.21:0
  boat.rotation.y=Math.PI/2+.14*Math.sin(t*1.8)
 }
}

// Forge-welded eye, thick heel and a drawn-out point. Rust gathers
// under the pin and inside the bend. The bearing face is worn bright.
function forged(b){
 const rust=0x8d462c
 for(const e of sides){
  b.box('plain',iron,e*.13,-.17,0,.065,.37,.36)
  b.box('oak',tar,e*.13,.17,0,.084,.1,.4)
 }
 b.tube('plain',0x6b6660,[[-.24,0,0],[.33,0,0]],.079,12)
 for(const x of [-.23,.22])b.tube('plain',rust,[[x,0,0],[x+.039,0,0]],.098,10)
 const arc=[[0,.06,0],[0,-.19,0],[0,-.42,.01],[0,-.69,.014]]
 for(let i=0;i<=14;i++){
  const a=i*.222
  arc.push([-.034*i/14,-.72-.195*Math.sin(a),-.19+.19*Math.cos(a)])
 }
 arc.push([-.06,-.61,-.35],[-.09,-.51,-.284])
 b.tube('plain',0x443e3c,arc,u=>u<.72?.094+.023*Math.sin(u*5):.083*(1-u)/.28+.004,12,([,y,z])=>.95+.17*Math.sin(y*52+z*11))
 for(const y of [-.17,-.29])b.facets('plain',rust,0,y,0,.13,.046,.126,10)
 for(let j=4;j<16;j++){
  const [,y,z]=arc[j]
  b.facets('plain',j%4?rust:0xb67d55,-.11,y+.026*Math.cos(j*7),z,.014,.018+.032*Math.sin(j)**2,.025,6)
 }
 b.tube('plain',0xb5a692,arc.slice(8,16).map(([x,y,z])=>[x-.063,y+.072,z]),.016)
}
function weatherDeck(m,far){
 if(far){
  m.box('oak',oak,0,-.32,-5,8.48,.32,40)
  m.box('oak',blue,0,0,-14.5,6.3,2.7,7.2)
  m.box('oak',tar,0,2.7,-14.5,6.8,.29,7.7)
  return
 }
 for(let i=-13;i<=13;i++){
  const x=i*.315
  for(let j=0;j<5;j++){
   const z=-20.84+7.96*j
   m.box('oak',i%5===0?0xb29a7b:timber[(i+15+j)%5],x,-.27,z,.308,.27,7.945)
   for(const d of sides)m.facets('plain',iron,x,-.002,z+d*3.85,.016,.006,.016,5)
  }
 }
 for(const e of sides){
  for(let i=-12;i<8;i++){
   if(e>0&&Math.abs(i)<3)continue
   m.box('oak',tar,4.23*e,0,2*i,.134,1,.15)
   m.box('brass',brass,4.23*e,.91,2*i,.161,.078,.18)
   for(const y of [.45,.95])m.box('oak',y>.5?light:blue,4.23*e,y,2*i+.95,.111,.091,2.12)
  }
  m.box('oak',tar,e*2.69,0,-24.66,3.02,.93,.18)
  m.box('oak',light,e*2.69,.93,-24.66,3.08,.09,.23)
  for(const z of [-23,12]){
   m.box('oak',tar,e*3.54,0,z,.38,1.42,.4)
   m.lamp(e*3.54,1.45,z,1.32)
   m.put('coil',e*3.32,0,z+.65,0,.81)
  }
  for(let i=e<0?0:1;i<8;i++)m.box('oak',i%2?oak:light,6.61+i*.326*e,-.25,0,.318,.25,7.7)
  m.box('oak',red,6.57,0,e*3.84,4.9,.19,.19)
  m.box('oak',blue,8.88,0,e*2.76,.23,1.66,.24)
  m.lamp(8.88,1.71,e*2.76)
 }
 m.box('oak',tar,0,0,8,.41,1.09,.65)
 for(let i=0;i<12;i++){
  const point=(j,r)=>[Math.sin(j*Math.PI/6)*r,1.06+Math.cos(j*Math.PI/6)*r,7.64]
  m.beam('oak',0x71472b,point(i,.07),point(i,.95),.061)
  m.beam('oak',light,point(i,.73),point(i+1,.73),.112)
  m.beam('brass',brass,point(i,.81),point(i,.86),.088)
 }
 m.tube('brass',brass,[[0,1.06,7.42],[0,1.06,8.27]],.155,12)
 for(const e of sides){
  m.beam('oak',tar,[e*3.85,0,13],[0,8,13],.21)
  m.cord([[0,8,13],[e*1.92,3.62,9],[e*3.8,0,6]],.049,tar)
 }
 m.box('oak',light,0,0,13,.28,9,.29)
 m.box('oak',tar,0,7.5,13,6.5,.17,.17)
 for(let i=0;i<12;i++){
  const a=(i/12-.5)*6
  m.box('canvas',i%2?0xffecd0:chalk,a+.25,7.01-.25*Math.cos(a*.53),13,.51,.49+.25*Math.cos(a*.53),.53)
  m.box('hemp',tar,a,6.97-.25*Math.cos(a*.53),13,.056,.76+.25*Math.cos(a*.53),.58)
 }
 m.face('canvas',red,[0,8,13],[0,9,13],[3.25,8.53,13.43])
}

function familyRoom(m){
 for(const e of sides){
  const z=e<0?-18:-11
  for(const d of sides){
   const x=d*2.02
   for(let i=0;i<10;i++)m.box('oak',i%2?blue:0x386976,x,.266*i,z,2.15,.258,.19)
   m.box('oak',light,d*.96,0,z,.15,2.6,.32)
   m.box('brass',brass,d*.96,.75,z,.18,.14,.34)
  }
  m.box('oak',light,0,2.31,z,6.6,.31,.29)
  m.lamp(e*1.42,1.87,z+e*.31,1.1)
  const x=e*3.07
  for(let i=0;i<9;i++){
   const v=-17.86+i*.84
   m.box('oak',blue,x,0,v,.18,.97,.835)
   m.box('oak',light,x,2.1,v,.18,.55,.835)
   m.box('oak',tar,x,.94,v,.14,1.18,.065)
   m.box('pane',0xa4d9d4,x,1,v+.41,.037,1.08,.76)
   for(const y of [1,1.55,2.08])m.box('oak',light,x,y,v+.4,.097,.045,.81)
  }
  for(const z of [-18,-14.5,-11]){
   m.box('oak',tar,x,0,z,.29,2.79,.28)
   m.beam('oak',light,[x,1.98,z],[e*2.32,2.76,z],.18)
  }
  for(let j=0;j<11;j++){
   const v=-18.32+.74*j
   m.beam('oak',j%3?tar:0x454342,[e*3.46,2.64,v],[0,3.23,v],.729,.14)
   if(j%2===0)m.beam('oak',light,[e*3.21,2.48,v],[0,3.06,v],.18)
  }
  m.box('oak',red,e*3.42,2.49,-14.62,.13,.25,8.14)
 }
 m.box('brass',brass,0,3.2,-14.62,.27,.09,8.14)
 for(let j=-4;j<=4;j++)m.box('canvas',Math.abs(j)%3?0x984438:chalk,0,.004,-14.5+j*.28,2.35,.02,.27)
 for(let i=-8;i<=8;i++)for(const e of sides)m.box('hemp',light,i*.13,.01,-14.5+e*1.3,.038,.03,.18)
}
function bunk(m){
 for(const y of [.43,1.57]){
  for(let j=0;j<10;j++)m.box('oak',light,2.24,y,-17.34+.26*j,1.37,.083,.254)
  m.box('canvas',chalk,2.24,y+.08,-16.15,1.34,.14,2.46)
  m.box('canvas',0xf8e5bb,2.24,y+.22,-17.04,1.15,.19,.45)
  for(let i=0;i<5;i++)for(let j=0;j<7;j++){
   const c=(i+j)%2?(i===2?red:blue):light
   m.box('canvas',c,1.68+i*.27,y+.23,-16.71+.253*j,.267,.074,.25)
   if(!i)m.box('canvas',c,1.553,y-.12,-16.71+.253*j,.049,.39,.25)
  }
 }
 for(const z of [-17.5,-14.82]){
  m.box('oak',tar,1.5,0,z,.13,2.49,.13)
  for(const y of [.69,1.88])m.box('brass',brass,1.5,y,z,.154,.13,.15)
 }
 for(let i=0;i<5;i++)m.box('oak',light,2.15,.36+i*.295,-14.75,.94,.093,.14)
}
function supperTable(m){
 for(let i=-2;i<=2;i++)m.box('oak',light,-2.29,.78,-16.25+.38*i,1.32,.089,.371)
 for(const e of sides){
  m.beam('oak',tar,[-2.81,.12,-16.25+e*.66],[-1.68,.78,-16.25+e*.66],.115)
  for(let i=0;i<3;i++)m.facets('plain',i===1?red:chalk,-2.1,.87+.021*i,-16.25+e*.49,.19+i*.021,.022,.19+i*.021,18)
  m.tube('brass',brass,[[-2.21,.99,-16.25+e*.08],[-2.2,1.12,-16.25+e*.17],[-2.21,1.15,-16.25+e*.07]],.017)
 }
 m.facets('plain',blue,-2.21,.87,-16.25,.097,.29,.097,10)
 m.lamp(-2.51,.88,-17,1.11)
}
function nets(m){
 m.box('oak',tar,2.28,0,-12.76,1.35,.86,1.87)
 for(let i=-4;i<=4;i++){
  m.box('oak',i%2?oak:blue,1.58,.09,-12.76+i*.2,.083,.75,.18)
  m.cord([[2.79,.96,-12.76+i*.2],[1.58,1.03,-12.76+i*.15],[1.46,.29,-12.76+i*.13]],.025,light)
 }
 for(let j=0;j<7;j++)m.cord([[1.49,.34+j*.1,-13.38],[1.45,.3+j*.093,-12.74],[1.49,.34+j*.1,-12.14]],.022,light)
 m.put('coil',2.18,.86,-12.48,0,.82)
}
function mittens(m,bench){
 if(bench){
  m.box('oak',light,-2.16,.46,-13.72,1.5,.11,.72)
  for(const x of [-2.75,-1.57])m.box('oak',oak,x,0,-13.72,.14,.52,.65)
 }else{
  m.box('oak',light,-1.42,.32,-12.65,.43,.09,1.05)
  for(const z of [-13.15,-12.15])m.beam('plain',iron,[-1.42,.32,z],[-1.42,2.76,z],.028)
 }
 m.cord([[-2.9,2.22,-14.55],[-1.84,2.03,-13.61],[-.93,2.34,-11.17]],.019,light)
 for(const e of sides){
  const b=m.at(-1.84+e*.13,2.03,-13.61+e*.23,-.63)
  b.box('canvas',red,0,-.31,0,.146,.31,.083)
  b.box('canvas',chalk,0,-.11,0,.162,.062,.09)
  b.facets('canvas',red,0,-.35,0,.073,.09,.042,9)
  b.beam('canvas',red,[0,-.15,0],[e*.124,-.25,0],.066)
  b.box('oak',light,0,-.042,0,.04,.155,.06)
 }
}
function cradle(m,weave){
 for(const e of sides){
  m.box('oak',light,e*1.15,0,0,.13,.12,5)
  for(let i=-6;i<=6;i++){
   const z=i*.36
   m.cord([[e*1.14,.12,z-.11],[e*1.21,-.02,z],[e*1.12,-.07,z+.12]],.025,red)
  }
  for(const d of sides){
   m.beam('hemp',light,[e*1.12,.06,d*2.28],[0,2.08,d*2.74],.048)
   m.facets('brass',brass,0,2.05,d*2.74,.14,.25,.14,10)
  }
 }
 for(let i=-6;i<=6;i++)for(const e of sides){
  const z=i*.36
  m.beam(weave?'canvas':'oak',weave?i%3?blue:chalk:i%2?0x825138:oak,[e*1.14,.03,z],[e*.55,-.29,z],weave?.351:.24,.09)
  m.beam(weave?'canvas':'oak',weave?light:oak,[e*.55,-.29,z],[0,-.33,z],weave?.351:.24,.09)
  if(weave)for(let j=0;j<4;j++)m.box('hemp',j%2?red:light,e*(j+.5)*.132,-.382,z,.052,.04,.359)
 }
}
function dockGate(b,e){
 for(let i=0;i<15;i++){
  const x=axis+e*(.34+i*.666)
  b.box('oak',timber[i%5],x,-5.3,97.2,.658,6.4,2.4)
  for(const h of [.14,.81])b.box('brass',brass,x,h,95.78,.076,.074,.17)
 }
 for(let i=0;i<4;i++)b.box('plain',iron,axis+e*5,sole+.46*i+.16,95.91,9.88,.17,.18)
 b.box('oak',red,axis+e*5,1.1,97.34,1.12,1.7,1.07)
 b.box('brass',brass,axis+e*5,2.74,97.34,1.23,.23,1.15)
 b.lamp(axis+e*5,3.97,97.34,1.96)
}
function plankWay(m,out){
 const x=out?outer:axis,h=out?deckY-4.35:deckY
 if(out){
  m.box('oak',tar,-29,7.1,33,16.8,.3,2.9)
  for(let i=0;i<48;i++)m.box('oak',timber[i%5],-37.24+.319*i,7.37,33,.312,.03,2.9)
  for(const x of [-36,-31,-26]){
   m.box('oak',tar,x,-5,31.73,.29,13.36,.29)
   m.lamp(x,8.41,31.73)
  }
 }
 for(const d of sides){
  const a=x+d*1.25
  m.beam('oak',tar,[a,7.16,34.5],[a,h-.24,37.24],.17,.34)
  m.beam('oak',light,[a,8.28,34.5],[a,h+.88,37.24],.122)
  for(const u of [0,.5,1])m.box('oak',tar,a,7.2+(h-7.4)*u,34.5+2.74*u,.14,1.13,.14)
 }
 for(let i=0;i<19;i++)m.box('oak',i%3?oak:light,x,7.21+(h-7.4)*(i+1)/19,34.5+2.74*(i+.5)/19,2.68,.19,.154)
}

function thirdAct(kit,piece,fitting,chose){
 const {g,b}=kit
 const started=(i,n)=>(stage,c,p)=>stage>=i||(p?.jobs?.open?.[sundayJobs[i-1]]?.s??-1)>=n
 const present=n=>s=>s>=n
 const gates=sides.map(e=>piece(m=>dockGate(m,e),()=>true))
 for(const out of [false,true])piece(m=>plankWay(m,out),(stage,c,p,pose)=>stage>=15&&out===pose.moored)
 fitting(m=>{weatherDeck(m);familyRoom(m)},present(15))
 for(const screen of [false,true])fitting(m=>{
  // The childhood marks on the salvaged panel face the room.
  blueDoor(m.at(screen?2.27:1.07,0,-17.7,screen?-.09:1.46).at(6,-7.65,40.75),screen)
 },(s,c,p)=>started(18,1)(s,c,p)&&chose(6,screen?'screen':'cabin')(s,c))
 fitting(m=>{
  const stove=m.at(-2.31,0,-12.57,1.57)
  stove.style={id:'human',stone}
  castStove(stove,0,0,0,3.89)
  stove.box('plain',tar,0,4,0,.41,.09,.4)
 },started(18,2))
 fitting(bunk,started(18,3))
 fitting(supperTable,started(18,4))
 fitting(nets,started(18,5))
 for(const bench of [false,true])fitting(m=>mittens(m,bench),chose(18,bench?'bench':'step'))
 fitting(m=>{
  for(const e of sides)for(let j=0;j<44;j++){
   const z=-17.85+j*.15
   m.box('plain',0xc5dbe0,e*2.99,.994,z,.032,.05+.19*Math.sin(j*43)**4,.16)
  }
 },(s,c,p)=>started(18,2)(s,c,p)&&frozenFields(g.w))
 for(const seat of [false,true])fitting(m=>{
  const z=seat?.5:3.24
  forged(m.at(4.55,1.37,2))
  m.cord([[4.5,1.23,2],[6.3,1.16,z],[8.87,1.57,z],[8.87,.66,z]],.039,red)
  m.tube('hemp',red,[[8.87,.66,z],[8.85,.33,z-.18],[8.79,.2,z],[8.8,.46,z+.19],[8.87,.66,z]],.041)
 },chose(16,seat?'seat':'ladder'))
 fitting(m=>{
  for(const e of sides){
   m.beam('oak',light,[-3.25,.26,4],[-4.3,1.27,4+e*1.54],.23)
   m.box('plain',iron,-3.27,.09,4+e*.25,.51,.45,.22)
  }
  m.facets('brass',brass,-3.24,.54,4,.18,.16,.18,12)
  m.put('coil',-2.77,0,3)
 },present(17))
 piece(m=>{drum(m);m.beam('oak',tar,[0,0,0],[-1.77,3,0],.24);forged(m.at(-1.77,3,0))},chose(17,'public'),-22.93,1.1,72)
 piece(m=>{m.box('canvas',chalk,0,0,0,.54,.71,.05);for(let j=0;j<5;j++)m.box('plain',iron,0,.21+j*.08,.034,.38,.013,.009)},chose(17,'quarry'),7.21,9.02,-40.68)
 // A warp from each lifting arm runs over a snatch block on the
 // traveller. The two falls follow the actual height of the little boat.
 const rack=fitting(m=>{
  for(const e of sides){
   m.beam('oak',tar,[8,6.21,e*8],[8,6.21,0],.21,.27)
   m.box('oak',tar,9.06,6.24,e*2.74,3.55,.21,.38)
   m.box('brass',brass,9.06,6.15,e*2.74,3.53,.1,.24)
   m.beam('oak',light,[8,6.24,e*5.2],[10.72,6.24,e*2.74],.16)
   m.beam('hemp',tar,[8,6.43,e*7.65],[10.73,6.38,e*2.74],.06)
  }
 },present(15))
 const lift=(draw,when)=>{
  const part=piece(draw,when)
  rack.add(part)
  return part
 }
 const traveller=lift(m=>{
  for(const e of sides){
   m.box('oak',red,0,5.96,e*2.74,.59,.45,.52)
   m.box('brass',brass,0,6.06,e*2.74,.61,.092,.53)
  }
 },present(15))
 const beds=[false,true].map(weave=>lift(m=>cradle(m,weave),chose(15,weave?'weave':'slats')))
 const falls=lift(m=>{
  for(const e of sides)for(const d of sides)m.box('hemp',light,d*.09,-1,e*2.74,.061,1,.062)
 },present(15))
 const skiff=makeSkiff(false,true)
 skiff.oars(0,0,0)
 rack.add(skiff)
 const mark=lift(m=>{
  for(const e of sides)for(let i=-6;i<=5;i++)m.beam('fire',0xffecd1,[e*.065*i,-.36+Math.abs(i)*.015,0],[e*.065*(i+1),-.36+Math.abs(i+1)*.015,0],.044)
 },present(20))
 const patch=lift(m=>{
  m.box('oak',light,.24,-.37,0,.16,.053,1.45)
  for(const z of [-.59,-.18,.18,.59])m.box('brass',brass,.24,-.406,z,.035,.04,.034)
 },present(20))
 const runners=lift(m=>{
  for(const e of sides)m.box('oak',tar,e*.52,-.53,0,.15,.22,4.3)
 },present(20))
 for(const e of sides){
  b.box('oak',tar,2.98,1.1,91+e*2.61,.14,1.24,.15)
  cog(b.at(2.98,2.39,91+e*2.61),9,.32)
 }
 cage(b.at(-22.81,2.3,93))
 b.box('oak',tar,-22.81,1.1,93,.21,1.29,.21)
 drum(b.at(-22.86,1.1,81))
 b.tube('brass',brass,[[-22.6,1.6,81],[-23.55,2.13,81],[-24.36,1.96,81.2],[-24.41,1.31,82]],.14)
 const blaze=piece(m=>{
  for(let i=0;i<22;i++){
   const z=i*.46-5,x=.23*Math.sin(z*1.47)
   m.box('oak',i%2?oak:light,x,.09,z,2.11,.27,.45)
   for(let j=0;j<3;j++){
    const h=.16+.81*Math.sin(i*4.7+j)**4,u=x+.52+j*.13
    m.tube('fire',j%2?0xffcb54:0xf46613,[[u,.27,z],[u+.07,.32+h*.42,z+.07],[u-.03,.33+h*.76,z+.13],[u+.11,.37+h,z+.16]],k=>.16*(1-k)+.004,6)
    m.facets('fire',0xff9832,u,.62+1.07*h,z+.25,.013,.051,.013,5)
   }
  }
  for(const e of sides)m.box('oak',tar,e*.82,-.21,0,.29,.33,11.3)
  for(let j=0;j<6;j++)m.beam('oak',light,[-.5,.42+j*.145,-3],[-.5,.5+j*.145,2.8],.17)
  m.cord([[.71,.55,0],[2.1,.47,.47],[4.57,1.23,.71]],.085,tar)
 },(_s,_c,p)=>(p?.jobs?.open?.['sunday.boom']?.s??4)<4,-26.62,0,87.2)
 piece(m=>{m.put('coil',0,0,0);m.put('coil',0,.25,0)},chose(19,'gang'),-21.23,1.1,94.2)
 piece(m=>{for(let i=0;i<5;i++)m.box('oak',light,0,i*.1,0,.69,.096,3.96)},chose(19,'mill'),-23.46,1.1,78)
 const flood=piece(m=>{
  m.box('plain',0x34656d,axis,-.05,mid,19.97,.05,67.98)
  for(let i=0;i<138;i++)m.box('plain',i%3?0x528083:0x88a39c,axis+8.6*Math.sin(i*3.24),.002,mid+33*Math.cos(i*5.17),.26+Math.sin(i)**2,.008,.044)
 },()=>false)
 for(let j=0;j<blocks.length;j++)piece(m=>{
  for(const e of sides)m.beam('fire',j===7?0xffffff:0xf7bb48,[.74*e,.73,0],[1.21*e,1.31,0],.077)
 },(s,c,p)=>{const n=p?.jobs?.open?.['sunday.weight']?.s;return n>=(j<3?2:3)&&n<=5},axis,0,blocks[j])
 piece(m=>{
  m.beam('oak',0x80522d,[1.64,sole,0],[.45,1.43,0],.32,.31)
  m.box('oak',light,1.46,sole,.05,1.84,.2,.47)
  penny(m.at(1.17,sole+.21,.06))
 },(s,c,p)=>s<20&&(p?.jobs?.open?.['sunday.weight']?.s??0)<6,axis,0,84)
 piece(m=>{
  m.box('oak',tar,0,0,0,3.8,.33,.12)
  for(let i=-8;i<=8;i++)penny(m.at(.21*i,.33,0))
 },(_s,_c,p)=>g.w.province.sites?.state?.['long-slip.pennies']||p?.jobs?.done?.['sunday.launch']?.e==='pennies',-8.2,7.74,31.57)
 piece(m=>{
  for(let i=0;i<7;i++){
   m.box('oak',light,i*.29,.1,0,.05,.44,.063)
   m.box('plain',iron,i*.29,.54,0,.23,.09,.068)
  }
 },(_s,_c,p)=>p?.jobs?.done?.['sunday.launch']?.e==='hands',7.78,9.72,-40.77)
 piece(m=>{
  for(let i=-6;i<=6;i++){
   const r=.123*Math.sqrt(1-(i/7)**2)
   m.facets('plain',i%2?0x94aba5:0x758e85,i*.054,.02,0,.05,r,r,10)
  }
  for(const e of sides)m.beam('plain',red,[-.33,.053,0],[-.52,.04,e*.12],.09)
  m.facets('plain',tar,.28,.103,.04,.021,.021,.021,9)
 },(_s,_c,p)=>!!p?.jobs?.done?.['sunday.launch'],9.93,8.63,-40.02)
 const lightAt={x:0,y:0,z:0,power:0,on:()=>lightAt.power>0}
 kit.lights.push(lightAt)
 return (pose,stage,t)=>{
  const time=g.w.time,run=g.w.province.sites?.state?.[passage]||{}
  const u=(key,d)=>Math.min(1,Math.max(0,(time-(run[key]??Infinity))/d))
  // Run the traveller beyond the edge before paying out. Kee lifts
  // vertically until the keel clears the apron, then draws it over.
  const ramp=(n,a,d)=>Math.min(1,Math.max(0,(n-a)/d))
  const drop=n=>ramp(n,.24,.52)
  const rise=u('raise',6),down=u('bed',4),away=u('home',4),haul=u('home',10)
  const h=deckY+pose.y
  const y=pose.out?2.4-(h+2.4)*(drop(down)-ramp(rise,0,.76)+drop(away)-ramp(haul,.4,.44)):2.4
  const xBed=8+(pose.out?2.48*(ramp(down,0,.24)-ramp(rise,.76,.24)+ramp(away,0,.24)-ramp(haul,.84,.16)):0)
  for(const gate of gates)gate.position.y=-6*pose.open
  const load=g.p?.jobs?.open?.['sunday.weight']?.s
  flood.visible=pose.open>0||load>=2&&load<=6
  flood.position.y=pose.open?sole+pose.open*1.18:load===2?-1:-.71
  blaze.rotation.y=.06*Math.sin(t)
  traveller.position.set(xBed,deckY,0)
  for(const bed of beds)bed.position.set(xBed,deckY+y,0)
  falls.position.set(xBed,deckY+6,0);falls.scale.y=Math.max(.01,6-y-2.2)
  skiff.position.set(run.raise==null?10.48:xBed,deckY+(run.raise==null?-h+.06:Math.max(-h+.06,y)),0)
  skiff.visible=pose.out&&away<1&&u('helm',5)>=.99
  skiff.rotation.x=.13*(1-rise)
  mark.visible=skiff.visible&&rise<.97
  patch.visible=skiff.visible&&run.patch!=null
  runners.visible=skiff.visible&&frozenFields(g.w)&&(rise<.1||away>.69)
  for(const part of [mark,patch,runners])part.position.copy(skiff.position)
  const x=-2,z=-13
  lightAt.x=pose.x-slip.x+x*Math.cos(pose.yaw)-z*Math.sin(pose.yaw)
  lightAt.z=pose.z-slip.z+x*Math.sin(pose.yaw)+z*Math.cos(pose.yaw)
  lightAt.y=h+1.45
  lightAt.power=stage>=18?16:0
 }
}
