// The clan's colours can change hands. The stonework and gear stay put.
import {sides,tau,brass,iron,honey,oak} from './portsMason.js'
const {sin,cos}=Math
const pitch=0x35241e,cut=0xc39357,verdigris=0x44736b
function hoop(b,x,y,z,r,trim=brass,wire=.06){
 b.tube('brass',trim,Array.from({length:21},(_,i)=>[x+r*cos(i*tau/20),y+r*sin(i*tau/20),z]),wire,7)
}

// Raised devices on the narrow lintels. In particular the three receipt
// strokes on the Company Vault are quite distinct from Old Kiln's saltire.
export function gateMark(b,f){
 const {mark,trim,colour}=f
 b.box('oak',colour,0,3.86,1.09,4.05,.69,.13)
 for(const side of sides){
  b.box('brass',trim,1.33*side,4.16,1.17,1.14,.064,.05)
  if(mark==='bars')continue
  if(mark==='wing'){
   b.beam('oak',trim,[0,4,1.22],[.4*side,4.28,1.22],.11,.06)
   b.beam('oak',trim,[.38*side,4.28,1.22],[.7*side,4.33,1.22],.09,.06)
  }else if(mark==='ring')b.box('brass',trim,0,4.16+.214*side,1.22,.08,.113,.05)
  else if(mark==='pine'){
   for(let i=0;i<3;i++)b.beam('brass',trim,[0,4.45-i*.16,1.21],[side*(.17+.071*i),4.28-i*.16,1.21],.056,.054)
  }else b.beam('brass',trim,[-.46*side,3.94,1.21],[.46*side,4.46,1.21],.083,.055)
 }
 if(mark==='bars')for(const h of [4,4.19,4.38])b.box('brass',trim,0,h,1.21,.83,.078,.05)
 if(mark==='ring')hoop(b,0,4.21,1.23,.205,trim,.05)
 if(mark==='pine')b.box('brass',trim,0,3.92,1.21,.05,.49,.055)
}

// High Skidway. Timber skids carry the logs clear of the muzzle.
function skidway(b){
 for(const s of sides){
  b.round('bark',pitch,s*2.54,-.5,.89,.26,7.18,.21,9)
  b.facets('oak',cut,s*2.54,6.68,.89,.208,.27,.11,9)
  for(const y of [.55,2.7,4.43,5.9])b.round('brass',iron,s*2.54,y,.89,.27,.17,.26,9)
  b.beam('oak',honey,[s*2.54,4.75,.89],[s*1.46,5.95,.89],.21)
  for(let j=0;j<4;j++){
   const y=5.06+.27*j,x=s*2.55
   b.box('oak',j%2?oak:honey,x,y,.88,2.13,.26,.83)
   for(let k=-2;k<=2;k++){
    const z=1.33+.053*cos(j*19+k)
    b.tube('bark',0x694731,[[x+.37*k,y+.14,.77],[x+.37*k,y+.14,z]],.18,7)
    b.tube('oak',k%2?cut:0xe2b975,[[x+.37*k,y+.14,z],[x+.37*k,y+.14,z+.025]],.155,8)
   }
  }
  b.beam('oak',pitch,[s*.49,4.86,.85],[s*.49,6.41,.85],.14)
  b.lamp(s*2.54,6.94,.89,1.33)
 }
 b.box('bark',pitch,0,4.87,.83,7.5,.24,1.21)
 b.box('bark',pitch,0,6.18,.83,7.64,.21,1.29)
 for(let k=-4;k<=4;k++)b.box('brass',iron,k*.33,5.19,1.23,.08,.82,.09)
}

// Grubb's tellers weigh the pay chests under a copper roof. Two pans
// hang over the outer jambs, a stack of stamped ingots in the lower one.
function vault(b){
 for(const s of sides){
  for(let j=0;j<9;j++){
   b.box('dressed',j%2?0x90877f:0xada191,2.53*s,-.71+j*.48,.49,1.02,.466,1.86)
  }
  for(const y of [.28,3.42])b.box('dressed',0xd6bb91,2.53*s,y,.49,1.24,.21,2.09)
  for(let j=0;j<8;j++){
   const x=(j+.5)*.51*s,h=7.15-.41*(j+.5)*.51
   b.box('oak',j%2?0x692521:0x7a2d25,x,4.47,.1,.503,h-4.47,1.53)
   b.box('brass',brass,x,4.91,.88,.07,.07,.042)
  }
  b.beam('brass',verdigris,[0,7.21,.09],[4.28*s,5.45,.09],.25,3.37)
  b.beam('brass',brass,[0,7.17,1.81],[4.28*s,5.41,1.81],.095,.1)
  b.beam('oak',pitch,[0,6.84,1.52],[4*s,5.19,1.52],.23,.21)
  const x=1.79*s,y=5.19-.18*s
  b.beam('brass',brass,[0,6.03,1.91],[x,y+.84,1.91],.1)
  for(const f of sides)b.beam('brass',brass,[x,y+.87,1.91],[x+.5*f,y,1.91],.038)
  b.facets('brass',brass,x,y-.13,1.91,.24,.17,.56,12)
  if(s>0)for(let j=0;j<3;j++)b.box('brass',0xf3bd52,x+.056*sin(j*2),y+.04+.09*j,1.91,.58,.08,.24)
 }
 b.box('oak',pitch,0,4.59,1.46,8.32,.19,.3)
 b.round('brass',brass,0,4.78,1.87,.065,1.97,.064,8)
 hoop(b,0,6.04,1.95,.205)
}

// Second Shaft. A headframe spans the two rock shoulders over the rails.
// The hoist has a split drum, iron tyres and a tackle down each side.
function shaft(b){
 for(const s of sides){
  const x=1.87*s
  b.beam('oak',pitch,[x,2.89,4],[1.42*s,7.9,3.52],.35)
  b.beam('oak',oak,[x,3,-1.6],[1.42*s,7.7,3.52],.34)
  b.beam('oak',honey,[x,5.8,3.7],[x,3.53,.34],.19)
  for(const y of [.52,2.6,3.04]){
   b.box('brass',iron,s*1.78,y,4.01,.58,.22,.56)
   b.box('brass',brass,s*1.78,y+.07,4.305,.09,.09,.073)
  }
  b.beam('oak',oak,[x,2.02,4.15],[s*.87,2.99,4.15],.19)
  const x1=s*1.16
  b.tube('brass',iron,[[x1-.14,6.16,3.73],[x1+.14,6.16,3.73]],.82,14)
  b.cord([[x,1.67,4.48],[x1,6.28,4.55],[x1,6.9,4.15],[x1,6.97,3.5],[x1,6.57,2.83],[x,3.96,-.25]],.076,0xd0b076)
  b.beam('oak',pitch,[0,8.83,3.6],[s*2.53,7.55,3.6],.25,3.19)
  b.beam('oak',cut,[0,8.83,5.23],[s*2.53,7.55,5.23],.14)
  b.box('oak',honey,x,3.34,4.1,.24,1.81,.18)
  b.lamp(x,5.13,4.1,1.43)
 }
 b.beam('brass',brass,[-1.93,6.16,3.73],[1.93,6.16,3.73],.24)
 b.box('oak',oak,0,7.52,3.56,4.76,.27,.79)
 b.box('oak',oak,0,4.78,3.88,4.62,.3,.86)
 for(let i=0;i<4;i++)b.box('oak',i%2?pitch:oak,0,3.44+.34*i,3.95,3.38,.337,.38)
 for(const s of sides)b.beam('oak',honey,[s*1.48,3.52,4.24],[s*.39,4.71,4.24],.17,.12)
}

function link(b,x,y,z,turned){
 b.tube('brass',0x695b4e,Array.from({length:13},(_,i)=>{
  const a=i*tau/12
  return [x+.102*cos(a),y+(turned?.018:.076)*sin(a),z+(turned?.076:.018)*sin(a)]
 }),.029,6)
}

// The chain hoist is wound onto a brake drum over the gate. Loose
// bights run down each side, well clear of the toll crew.
function river(b){
 link(b,0,3.53,1.38,true)
 for(const s of sides){
  b.box('oak',pitch,s*2.39,3.84,.71,.41,2.34,.51)
  b.beam('oak',honey,[s*2.38,5.87,.71],[s*.71,4.44,.71],.19)
  b.lamp(s*2.39,6.11,.71,1.4)
  for(let i=0;i<15;i++)link(b,s*(i+1)*.151,3.53+.003*i*i,1.38,i%2)
  b.box('brass',iron,s*2.36,4.03,1.13,.17,.19,.62)
  for(const h of [.5,2.15,2.73])b.box('brass',iron,s*2.32,h,.74,.43,.13,.43)
  for(let j=0;j<4;j++)hoop(b,s*2.31,1.78-j*.32,1.04,.18,iron,.041)
  b.tube('brass',iron,[[s*.75,5.08,.79],[s*1.72,5.08,.79]],.31,10)
  for(let j=0;j<5;j++)b.tube('brass',j%2?brass:iron,[[s*(.77+j*.19),5.08,.79],[s*(.92+j*.19),5.08,.79]],.36,10)
 }
 b.box('oak',pitch,0,6.14,.78,6.18,.22,1.77)
 hoop(b,0,5.09,1.25,.84,iron,.085)
 for(let j=0;j<4;j++){
  const x=.98*cos(j*tau/8),y=.98*sin(j*tau/8)
  b.beam('oak',cut,[-x,5.09-y,1.33],[x,5.09+y,1.33],.08)
 }
 hoop(b,0,5.09,1.37,.17,brass,.091)
}

// The Gulls have riveted the stranded ship's ribs to the gate and
// pulled its chains taut over two curved halves of a broken prow.
function wreck(b){
 for(const s of sides){
  let last
  for(let i=0;i<=8;i++){
   const p=[s*(.12+i*.51),4.61+.035*i*i,1.1]
   if(last)b.beam('brass',i%2?0x764235:0x50332f,last,p,.47,.41)
   if(i%2===0)b.beam('brass',iron,[p[0],p[1]-.39,1.04],[p[0],p[1]+.45,1.04],.18,.66)
   b.box('brass',brass,p[0],p[1]-.064,1.39,.13,.13,.09)
   last=p
  }
  b.cord([last,[s*2.5,5.43,1.16],[0,4.89,1.16]],.045)
  b.lamp(last[0],last[1]+.45,last[2],1.54)
  for(let i=0;i<5;i++){
   const h=-.69+i*.87
   b.box('brass',i%2?0x43444a:0x555252,s*2.39,h,.82,.61,.85,.43)
   for(const e of sides)b.box('brass',0xb67747,s*2.39+.19*e,h+.68,1.06,.071,.072,.043)
  }
 }
}

const lintels={depot:skidway,keep:vault,mouth:river,wreck}
export const seatKinds=new Set(['mine',...Object.keys(lintels)])
export function seatGate(b,kind,f){
 if(kind==='mine')shaft(b)
 else{
  gateMark(b,f)
  lintels[kind](b)
 }
}
