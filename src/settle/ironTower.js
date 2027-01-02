import {towerX,steps} from '../../shared/stillPool.js'
import {lathe} from '../timbers.js'
import {stained} from '../portsGreatWork.js'

const {sin,cos,PI}=Math,tau=PI*2
const rock=0x625e57,ash=0x898478,ivory=0xd4c3a3,slate=0x243f50,green=0x377576
const copper=0xa76d41,gold=0xffc260,ink=0x162337
// The old paving rests on a stone cellar. The tops of the stair treads
// meet the same inclined plane the walker and the order use.
export function bankSteps(b){
 b.box('granite',rock,0,-5,0,23.96,4.74,17.96)
 for(let i=0;i<5;i++)for(const side of [-1,1]){
  const m=b.at(i*5.8-11.6,0,side*9)
  m.box('dressed',ash,0,-4.7,0,.86,4.42,.82)
  m.box('granite',ivory,0,-.82,0,1.02,.26,.98)
 }
 const n=24,{x,z,d,w,y}=steps
 b.box('dressed',ash,-12.5,-4,z,1,4,w)
 for(let i=0;i<n;i++){
  const h=y*(1-(i+.5)/n),u=x-d/2+(i+.5)*d/n
  b.box('granite',rock,u,-4.66,z,d/n+.01,h+4.51,w-.16)
  b.box('dressed',i%3?0xb1a691:0x978c79,u,h-.16,z,d/n+.012,.16,w)
  if(i%4===3){
   // Copper nosings and tide marks run up to the last dry tread.
   b.box('brass',copper,u-d/(2*n)+.035,h+.001,z,.064,.009,w-.12)
   for(const f of [-1,1]){
    b.box('marble',green,u,h-.135,z+f*.77,d/n,.149,.35)
    for(let j=-1;j<=1;j++)b.box('brass',gold,u+j*.084,h+.014,z+f*.77,.025,.009,j?.095:.22)
   }
  }
  if(i%4===3)for(const side of [-1,1]){
   const a=b.at(u,h,z+side*(w/2-.16))
   a.box('granite',ash,0,-.36,0,.32,1.05,.32)
   a.round('brass',copper,0,.69,0,.23,.16,.11,8)
   a.round('marble',green,0,.09,0,.178,.41,.178,8)
   for(const v of [.07,.48])a.round('brass',gold,0,v,0,.192,.045,.192,8)
   if(i===23||i===11){
    a.round('brass',copper,0,.83,0,.107,.22,.107,8)
    a.round('lit',0xffc877,0,1.05,0,.144,.337,.144,8)
    a.round('brass',green,0,1.39,0,.22,.18,.022,8)
    a.round('brass',gold,0,1.57,0,.052,.109,.01,8)
    for(let k=0;k<4;k++)a.at(0,0,0,k*PI/2).box('brass',copper,0,1,.15,.03,.42,.03)
   }
  }
 }
 for(const side of [-1,1]){
  const r=z+side*(w/2-.16)
  b.beam('brass',copper,[-23.98,y+.76,r],[-13,.76,r],.115)
 }
}

// A tide clock seen edge-on from the mine. Two open brass hoops carry
// a smaller moon around the glass sun. Keep the sky between the hoops.
function orrery(m,y,r,far){
 const n=far?24:48
 for(const [a,t] of [[.24,.05],[1.98,.61],[-.58,1.24]]){
  const pivot=m.at(0,y,0,a)
  pivot.tube('brass',gold,Array.from({length:n+1},(_,i)=>{
   const p=tau*i/n
   return [r*cos(p),r*sin(p)*cos(t),r*sin(p)*sin(t)]
  }),r*.046,far?4:7)
 }
 m.round('brass',gold,0,y-r,0,.13,r*2,.13,6)
 lathe(m,'lit',0xffd783,0,y,0,[[.01,-1.75],[1.26,-1.22],[1.74,0],[1.26,1.22],[.01,1.75]],12)
 m.round('brass',gold,r*.94,y+.63,0,.48,.93,.48,8)
}
function spire(b,r,y,h,far){
 const roof=[[1.07,0],[1.09,.024],[.8,.105],[.44,.39],[.095,.95],[.012,1]]
 lathe(b,'slate',slate,0,y,0,roof.map(([s,k])=>[s*r,k*h]),12)
 for(const [s,k] of [[1.1,0],[.469,.39],[.125,.92]]){
  b.round('brass',k?gold:green,0,y+k*h,0,s*r,.18,s*r,12)
 }
 if(!far)for(let i=0;i<12;i++){
  const a=tau*i/12
  b.tube('brass',copper,roof.map(([s,k])=>[r*s*sin(a),y+h*k,r*s*cos(a)]),.066,5)
 }
 b.round('brass',gold,0,y+h-.45,0,.21,1.85,.01,8)
}
// Both levels of detail keep the stepped silhouette, the open lantern,
// the four outriders and the orrery. Fine ribs and leadwork fall away.
export function ironTower(b,far=false){
 const m=b.at(towerX,0,0),sides=12
 lathe(m,'dressed',0xb6ad94,0,0,0,[[8.35,-5],[8.35,2],[7.21,4],[7,10],[6.3,11],[6.3,22],[5.64,24],[5.64,35],[5,37],[5,41],[7.8,44],[7.8,46],[6.9,47]],sides)
 for(const [y,r,h] of [[1.7,8.55,.7],[9.6,7.36,.6],[21.7,6.67,.8],[34.8,5.98,.6],[40.7,5.4,.62],[44.7,8.18,1.32],[57.3,7.4,1.5]]){
  lathe(m,'granite',ash,0,y,0,[[r-.65,0],[r,h*.44],[r,h],[0,h]],sides)
  m.round('brass',gold,0,y+h-.12,0,r+.06,.17,r+.06,sides)
 }
 for(let i=0;i<sides;i++){
  const a=tau*i/sides,q=m.at(0,0,0,a),bay=m.at(0,0,0,a+PI/sides)
  q.box('granite',ash,0,1,6.3,.82,20.8,1.5)
  q.box('dressed',ivory,0,21,5.41,.65,14.4,1.12)
  q.beam('granite',ash,[0,35,5.3],[0,45,7.7],.71)
  q.round('marble',ivory,0,45.8,6.58,.45,12,.33,8)
  if(!far){
   bay.arch(0,55,6.34,1.39,.31,.7,ivory)
   for(const [y,z,h] of [[5,7.04,2.9],[14,6.12,5.2],[26,5.51,6.1],[37,4.87,2.2]]){
    const w=bay.at(0,y,z)
    w.box('granite',rock,0,-.34,0,2.06,.34,.76)
    stained(w,0,0,1.45,h,{cols:[0x218799,0x6adbbc,0x7bb4d1],field:0x274577,edge:gold,heart:0xffdf99,cell:.55,seed:i,point:2,heads:2,tone:ivory})
    w.box('brass',copper,0,0,.13,.073,h+.76,.12)
   }
   for(let j=0;j<4;j++)bay.box('brass',copper,j*.85-1.275,46,7.44,.085,1.26,.085)
   bay.box('brass',gold,0,47.26,7.44,4.06,.13,.16)
  }else{
   for(const [y,z] of [[14,6.14],[26,5.52]])bay.box('plain',ink,0,y,z,1.4,6,.14)
  }
  if(i%3===0){
   const turret=q.at(0,0,7.5)
   q.beam('granite',rock,[0,18,6.3],[0,26,8.3],1.24)
   lathe(turret,'granite',ivory,0,0,0,[[.34,22],[1.76,26],[1.45,28],[1.45,41],[2.05,42],[2.05,46]],8)
   for(const k of [-1,1])turret.box('slate',ink,k*.52,31,1.37,.4,7,.21)
   spire(turret,2.25,46,10,far)
  }
 }
 orrery(m,51.85,4.9,far)
 spire(m,7.28,58.8,22,far)
 m.round('brass',gold,0,81,0,.2,3,.04,6)
 m.tube('brass',gold,Array.from({length:25},(_,i)=>[0,83+1.2*sin(i*tau/24),1.2*cos(i*tau/24)]),.14,5)
}
