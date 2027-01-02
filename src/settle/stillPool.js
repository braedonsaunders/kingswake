import {ironTower,bankSteps} from './ironTower.js'
import {piers,gap,northLip,southLip,crossing,crossed} from '../../shared/stillPool.js'
import {castHands} from './palm.js'
import {column,stained,cast} from '../portsGreatWork.js'
import {lathe} from '../timbers.js'
import {drying,library} from './lessonThings.js'

const {PI,cos,sin}=Math,tau=PI*2
const ash=0x77766c,salt=0xaba58e,peat=0x493427,brass=0xa5723d,patina=0x46604d
function ring(b){
 lathe(b,'granite',ash,0,-.94,0,[[.8,0],[.8,.93],[.71,1.02],[.7,1.07],[.53,1.1],[.43,1.23],[.4,1.28]],12)
 lathe(b,'brass',patina,0,.324,0,[[.21,0],[.214,.04],[.2,.06],[.207,.083],[.17,.134]],24)
 b.tube('moss',0x484d32,Array.from({length:81},(_,i)=>[.75*sin(i*tau/80),1.048+.75*cos(i*tau/80),0]),.098,10)
 for(let i=0;i<25;i++){
  const a=(i+.014)*tau/25,c=(i+.987)*tau/25
  const arc=(r,z)=>[a,(a+c)/2,c].map(t=>[r*sin(t),1.048+r*cos(t),z])
  const R=.87+.015*sin(31*i)
  const profile=[[.638,-.12],[.638,.12],[.675,.161],[.718,.161],[.728,.14],[.74,.14],[.76,.156],[R-.044,.15],[R,.094],[R,-.105],[R-.04,-.15],[.68,-.15],[.638,-.12]]
  for(let k=1;k<profile.length;k++){
   const p=arc(...profile[k-1]),q=arc(...profile[k])
   for(const j of [0,2]){
    const centre=arc(.74,0)[j]
    b.face('moss',0x3d4933,centre,j?p[j]:q[j],j?q[j]:p[j])
   }
   for(let j=0;j<2;j++)b.face('granite',[ash,0x888573,0x696a5c,salt][i%4],p[j+1],q[j+1],q[j],p[j])
  }
  // Mortar sits behind the lips of the two adjacent stones.
  const seam=(r,t)=>[r*sin(t),1.048+r*cos(t),.125]
  b.face('moss',0x374734,seam(.65,a-.009),seam(.65,a+.001),seam(R-.05,a+.001),seam(R-.05,a-.009))
  if(i%4===1||i>20)for(let j=0;j<15;j++){
   const t=a+j*.013,r=.792+.028*sin(i+j*3.7)
   b.round('moss',j%3?0x697044:0xa49754,r*sin(t),1.034+r*cos(t),.15,.018+.007*cos(j),.019,.014,7)
  }
 }
}
function lamp(m,x,y,z){
 m.lamp(x,y,z,1.1,{glow:0})
 m.round('brass',peat,x,y-.59,z,.23,.032,.2)
}
function basin(b){
 lathe(b,'granite',0x4f5149,0,-.54,0,[[2.72,0],[2.72,.68],[2.64,.79],[2.46,.85],[2.55,1.14],[2.6,1.18],[2.6,1.29],[2.32,1.29],[2.3,1.18]],48)
 b.round('plain',0x060c11,0,.54,0,2.32,.052,2.32,46)
 b.round('spring',0x051019,0,.6,0,2.32,.013,2.32,46)
 for(let i=0;i<32;i++){
  const a=i*tau/32,m=b.at(2.46*sin(a),.748,2.46*cos(a),a)
  m.box('marble',i%3?0xa4977e:0x827c6c,0,0,0,.475,.07,.38)
  if(i===16){
   m.tube('brass',brass,Array.from({length:29},(_,j)=>[.26*cos(j*.188-1.1),.28+.26*sin(j*.188-1.1),0]),.034,10)
   m.box('brass',patina,0,.07,0,.27,.065,.18)
  }
 }
}
// The sixth light from the north is the way in. The masonry below
// the sill survives even when the rest of the house is out of sight.
function footings(b){
 for(const side of [-1,1]){
  const end=b.at(12*side,0,0,-side*PI/2)
  for(let i=-3;i<=3;i++){
   if(side<0&&i===2)continue
   end.box('granite',ash,i*2.56,-.33,-.18,2.56,1.37,.6)
  }
  b.box('granite',ash,0,-.51,side*9.08,24,1.49,.62)
 }
}
function walls(m){
 const glass=[0xefcb91,0x98755d,0xefdca8]
 for(const side of [-1,1]){
  const end=m.at(12*side,0,0,-side*PI/2)
  for(let i=-3;i<=3;i++){
   const q=end.at(i*2.56,0,0),door=side<0&&i===2
   const y=door?3.4:1.04
   q.box('lime',0xcfbc98,0,y,-.18,2.57,6.28-y,.36)
   if(door){
    q.arch(0,2.48,0,1.09,.23,.52,ash)
    // The door repeats the rings in the lake. Face the carved edge out.
    for(const f of [-1,1]){
     const a=q.at(f*1.19,0,-.37)
     lathe(a,'marble',patina,0,0,0,[[.21,0],[.21,.31],[.133,.46],[.115,2.22],[.184,2.35],[.19,2.49]],10)
     for(const h of [.32,.49,1.85,2.22])a.round('brass',brass,0,h,0,h===.32?.226:.156,.067)
     a.tube('brass',0xf5bd63,Array.from({length:25},(_,j)=>[.12*cos(j*tau/24),1.39+.126*sin(j*tau/24),-.19]),.026,6)
    }
    for(const r of [1.04,1.22])q.tube('brass',brass,Array.from({length:25},(_,j)=>[r*cos(j*PI/24),2.48+r*sin(j*PI/24),-.39]),.052,7)
   }
   else{
    if(side<0||i%2===0){
     const w={cols:glass,edge:0x84563b,field:0xe3b46d,heart:0xf6db97,frame:'oak',tone:peat,seed:i+3,cell:.43,heads:1}
     stained(q,0,1.21,1.77,1.76,w)
     stained(q.at(0,0,-.36,PI),0,1.21,1.77,1.76,w)
     q.box('oak',0x39291d,0,1.08,0,2.33,.16,.58)
     if(side>0)cast(q,0,1.21,1.77,1.76,1.3,glass,{k:.16})
    }
   }
   for(const k of [-1,1])q.box('oak',peat,k*1.22,0,-.13,.15,6.38,.68)
  }
  for(let i=-9;i<=9;i++){
   const h=2.55-.26*Math.abs(i)
   end.box('oak',peat,i*.96,6.23,-.13,.97,h,.22)
  }
  const wall=m.at(0,0,side*9,side===1?PI:0)
  wall.box('lime',0xd8cbb1,0,.93,-.1,24,5.3,.29)
  for(const y of [1,4.69,5.94])wall.box('oak',peat,0,y,0,24,.18,.44)
  for(let i=-3;i<=3;i++){
   wall.box('oak',peat,i*3,.99,.12,.23,5.29,.25)
   for(const sign of [-1,1])wall.beam('oak',peat,[i*3,3.58,.16],[i*3+1.36*sign,4.79,.16],.17)
  }
 }
}
function rafters(m){
 m.beam('oak',peat,[-3,7.87,.38],[-1.16,7.56,.38],.105,.085)
 for(const side of [-1,1]){
  m.box('oak',peat,0,6.1,9*side,26,.34,.42)
  for(let i=-4;i<=4;i++){
   const x=i*3,z=i?0:3*side
   m.beam('oak',peat,[x,6.04,10*side],[x,8.64-.26*Math.abs(z),z],.24,.26)
   m.beam('oak',peat,[x,4.93,8.86*side],[x,6.55,6*side],.18)
   if(i)m.beam('oak',peat,[x,6.16,0],[x,6.16,9*side],.23)
  }
  for(let i=0;i<20;i++){
   const z=i*.5+.25,y=8.73-.26*z
   for(const half of [-1,1]){
    const hole=z<3?3:0
    m.box('oak',i%3?0x583e30:0x6e513b,half*(13+hole)/2,y,z*side,13-hole,.16,.505,.75,null,null,side*.131,'slate')
   }
  }
  m.box('oak',peat,0,7.77,3*side,25,.39,.3)
  m.box('oak',peat,3*side,6.1,0,.34,.35,18)
  for(const k of [-1,1])m.beam('oak',peat,[side*3,6.22,k*3],[side*3,7.92,k*3],.18)
 }
}
function paving(b){
 b.box('granite',0x3d3b33,0,-.4,0,24,.32,18)
 for(let j=0;j<18;j++){
  const seam=i=>i*1.5-12+(i===0||i===16?0:.27*sin(j*1.3+i*.57))
  for(let i=0;i<16;i++){
   const edge=j===8||j===9
   b.box('dressed',[0x8f8b7d,0xa39f8f,0x777871,0x928773][(i*3+j*j+Math.floor(i*j*.77))%4],
    (seam(i)+seam(i+1))*.5,-.1,j-8.5+(edge?(j-8.5)*.21:0),seam(i+1)-seam(i)-.022,.1,edge?.778:.984)
  }
 }
 for(let i=-24;i<=24;i++)b.box('brass',patina,i*.48,-.076,0,.058,.063,.44)
}
// The turf has grown over the last pieces of the sill. Keep the loose
// fragments low enough to step over, on both sides of the lost wall.
function verge(b,ground){
 const [gx,gz]=gap
 for(let i=0;i<39;i++){
  const x=gx-1.53+.079*i,z=gz-.34+.32*sin(i*73)+.13*cos(i*5)
  const y=ground(x,z),h=.074+.042*cos(i*3.7)+.029*sin(i*.72)
  b.round('moss',i%3?0x594932:0x46462c,x,y-.035,z,.16,h+.035,.21,6)
  if(i%3===1){
   const m=b.at(x,y+.012,z-.08,i*13)
   m.round('rock',i%2?ash:0x675a4c,0,0,0,.09+.058*sin(i),.073+h*.42,.125,6)
  }
  for(let j=0;j<7;j++){
   const a=i*83+j*5.1,u=x+.079*sin(a),w=z-.09+.13*cos(a),v=y+.02
   const dx=.104*cos(a)+.047,dz=.085*sin(a),dy=.14+.119*cos(i*.74)+.115*sin(a)+h
   const base=[u,v,w],mid=[u+dx*.3,v+dy*.65,w+dz*.3],tip=[u+dx,v+dy,w+dz]
   const colour=[0x777144,0x444c29,0x9c854c,0x535d32][(i+j)%4]
   const cut=(p,r)=>[p[0]+r,p[1],p[2]+r*sin(a)]
   const l=cut(mid,-.009),r=cut(mid,.009)
   b.face('plain',colour,cut(base,-.014),l,r,cut(base,.014))
   b.face('plain',colour,l,tip,r)
   b.face('plain',colour,cut(base,.014),r,l,cut(base,-.014))
   b.face('plain',colour,r,tip,l)
  }
 }
}
export function* washhouse(kit){
 const {ground,b,part}=kit
 ironTower(b)
 yield
 bankSteps(b)
 for(const f of [-1,1])for(const [x,y] of [[-13.23,1.16],[-18.73,-.93]]){
  kit.lights.push({x,y,z:-5.13+f*1.27,power:4.8,colour:0xffb564})
 }
 paving(b)
 verge(b,ground)
 footings(b)
 for(const {x,z} of piers){
  column(b,'granite',ash,x,z,.42,4.54,{y:-.46,head:salt,foot:ash,band:patina})
  if(x<12)b.arch(x+3,3.77,z,2.56,.45,.73,ash)
 }
 basin(b)
 const sockets=[northLip,southLip].map(([x,z])=>b.at(x-2,ground(x-2,z-1.62)-.065,z-1.62,PI/2-.39))
 if(kit.root)castHands(kit,sockets)
 for(const [i,q] of sockets.entries()){
  ring(q)
  const [x,y,z]=q.point(0,.94,.41)
  kit.lights.push({x,y,z,power:3.2,on:g=>crossing(g.p)===i||i===0&&g.p.jobs?.open?.['tide.plait']?.s<4})
 }
 for(let i=1;i<7;i++){
  const x=-51+6*i,z=-13+1.27*i+1.6
  b.round('granite',ash,x,ground(x,z)-.2,z,.31,.75,.21,8)
 }
 yield
 const roof=part(m=>{
  walls(m)
  rafters(m)
  for(const x of [-6,0,6])for(const z of [-5,5]){
   lamp(m,x,3.05,z);m.cord([[x,3.05,z],[x,6.2,z]],.014,peat)
  }
  for(const x of [10.95,11.5])m.tube('brass',x>11?0x392321:brass,Array.from({length:29},(_,i)=>[x+.21*sin(i*.211),1.45+.21*cos(i*.211),8]),.025)
  m.box('oak',peat,11,1.7,8,1.9,.16,.19)
  for(let i=1;i<7;i++){
   const x=-51+6*i,z=-13+1.27*i+1.6
   lamp(m,x,ground(x,z)+1.13,z)
  }
  for(const side of [-1,1]){
   lamp(m,side*1.83,1.34,-1.66)
   for(let i=0;i<4;i++)m.box('canvas',i%2?0xddd1b6:0xa69b85,side*2.48,.82+.07*i,0,.37,.069,.62)
   for(let i=0;i<3;i++)m.round('lime',0xe6cf92,.7*side,.82,-2.36+i*.07,.09,.05,.1,8)
  }
 })
 yield
 // Unlike the unlit cathedrals, the lamps behind these windows are
 // tended all night. Leave the shared town glass on its own daylight clock.
 let panes
 if(kit.palette){
  panes=kit.palette.stained.clone()
  roof.traverse(o=>{if(o.material===kit.palette.stained)o.material=panes})
  const close=kit.close
  kit.close=()=>{close?.();panes.dispose()}
 }
 const shirts=drying(kit),books=library(kit)
 for(const x of [-6,0,6])for(const z of [-5,5])kit.lights.push({x,y:2.81,z,power:36,on:g=>crossed(g.p)})
 roof.visible=false
 let heard=false
 kit.turn=({g,d})=>{
  const stop=g.p.relief?.last&&g.p.relief.open
  if(stop&&!heard){
   const by='Nim Rill'
   g.sound?.written?.('Stop.',{by,rank:4})
   g.sound?.say?.('Stop.',{by,voice:by,at:g.p.relief.stone,rank:4,exact:true,subtitle:false,wait:.4})
  }
  heard=!!stop
  roof.visible=crossed(g.p)&&d<165
  if(panes){
   const sky=g.day??1
   panes.color.setRGB(.68+sky*.79,.54+sky*.91,.38+sky*1.03)
  }
  shirts(roof.visible,g.p)
  books(roof.visible,g.p)
 }
}
