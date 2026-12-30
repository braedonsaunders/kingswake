import {from} from '../shared/plan.js'
import {seeded} from '../shared/rules.js'
import {Mason,iron,oak,brass,sides,lime} from './portsMason.js'
import {plant,crown} from './portsGreens.js'
import {yardBlock} from './portsCitiesYard.js'
import {bed,locomotive} from './portsCitiesStation.js'
import {atmosphere} from './portsAir.js'

const {sin,cos,PI,abs,ceil}=Math
const coal=0x433637,clay=0x9a7157,ash=0x65594e,green=0x24463b,straw=0xd2ac67

// Wheel tracks last longer than the stones at the edge of town.
// Scatter the last setts into the verge instead of cutting them off square.
function* lane(f,b,chart){
 const back=b.edge==='back',r=seeded(b.x),n=ceil(b.w)
 const point=(i,j)=>{
  const u=i/n,v=j/10-.5,x=(u-.5)*b.w
  const t=back?0:b.edge==='west'?1-u:u
  const z=v*(back?5.3:b.d*(1-t*.58))+(back?.57*sin(.24*x):b.edge==='west'?x*.095-2.26:-.6)
  const p=from(b,x,z)
  const y=chart.height(p.x,p.z)-b.y+.087
  return [x,y,z]
 }
 let row
 for(let i=0;i<=n;i++){
  const next=Array.from({length:11},(_,j)=>point(i,j))
  if(i)for(let j=0;j<10;j++){
   const t=back?.4:b.edge==='west'?1-i/n:i/n
   const side=abs(j-4.5),rut=side===1.5
   if(!back&&t<.19||t*(.72+side*.14)>.65+r()*.31)continue
   const c=rut?ash:t>.48?clay:0xa68f73
   f.face('pave',c,row[j],row[j+1],next[j+1],next[j],.84+.16*r())
   if(side===4.5&&r()<.64){
    const [x,y,z]=next[j?10:0]
    plant(f,10,x,y-.09,z,.18+r()*.41,.77,i)
   }
  }
  row=next
  if(i%6===5)yield
 }
}
function shed(f,b){
 const x=b.w*.42,z=b.d*.31,h=3.41+x*.11,g=f.at(0,0,-b.d*.15)
 g.box('oak',green,0,-2,0,2*x,h+2,2*z)
 for(const t of sides){
  const a=g.at(0,0,0,t<0?PI:0)
  a.face('oak',clay,[-x,h,z],[x,h,z],[0,h+1.95,z])
  a.face('slate',coal,[x+.39,h-.09,z+.46],[x+.39,h-.09,-z-.46],[0,h+2,-z-.46],[0,h+2,z+.46])
  a.beam('plain',straw,[x+.39,h-.09,z+.46],[0,h+2,z+.46],.13)
  g.box('oak',oak,x*.36*t,0,z,x*.7,3.11,.27)
  g.beam('plain',coal,[t*x*.67,.21,z+.17],[t*.09,2.89,z+.17],.14)
  g.panel('lit',lime,x*.35*t,2.19,z+.15,x*.54,.65)
 }
 f.put('barrel',x*.84,-.16,z*.88)
 f.put('wheelbarrow',-x*.82,-.12,z*.83,.46)
}
function* track(f,b){
 f.box('stone',ash,0,-4,0,b.w,3.95,b.d)
 const g=f.at(0,0,0,PI/2)
 for(let k=-4;k<=4;k++){
  bed(g.at(0,0,k*10),10)
  yield
 }
 for(const t of sides){
  const side=f.at(0,0,t*4.7,t<0?PI:0)
  side.box('brick',0x744b37,0,-4,0,94,4.43,.46)
  for(let x=-46.5;x<=46.5;x+=1.5)side.box('plain',iron,x,.39,0,.082,1.63,.082)
  for(const y of [.61,1.78])side.box('plain',iron,0,y,0,94,.084,.078)
  const end=f.at(46.71*t,0,0,t*PI/2)
  end.box('brick',clay,0,-3,0,10,4.8,.29)
  for(const x of [-.89,.89])end.box('plain',iron,x,0,-2.4,.28,1.19,.26)
  end.box('plain',0x973426,0,.95,-2.4,3.46,.43,.38)
  yield
 }
}

export function* edgeBlocks(m,s,row,chart){
 for(const [i,b] of s.outer.plots.entries()){
  if(b.plot.gone||b.bay)continue
  const f=m.at(b.x-s.x,b.y,b.z-s.z,b.a)
  if(row.ground){
   if(b.kind==='lane')yield* lane(f,b,chart)
   if(b.kind==='shed')shed(f,b)
   if(b.kind==='siding')yield* track(f,b)
   if(b.kind==='garden'||b.kind==='yard'){
    f.box('stone',ash,0,-3,0,b.w,2.88,b.d)
    f.box(b.kind==='garden'?'moss':'pave',b.kind==='garden'?0x94864f:0x89694f,0,-.12,0,b.w,.12,b.d)
   }
  }else if(b.kind==='garden'){
   yardBlock(f,b)
   if(i%3!==1)crown(f.at(-b.shed*1.37,0,3.88),seeded(i+15),12,4.6+i%4,.11)
  }else if(b.kind==='yard'){
   for(const [j,t] of b.teams.entries()){
    const g=f.at(t.x,0,t.z,t.a)
    g.put('wagon',0,0,0,0,1.14)
    for(const side of sides)g.put(j%2?'sack':'crate',.39*side,.85,-.04,.12*j)
    f.put(j%2?'barrel':'crate',-7,0,t.z,-.44*j)
    if(j%2)crown(f.at(-8,0,t.z+1.94),seeded(12+j),12,6,.13)
   }
   for(const t of sides){
    f.box('oak',oak,9.65*t,.91,0,.14,.14,b.d)
    for(let j=-5;j<=5;j++)f.box('oak',coal,9.65*t,0,j*3,.19,1.21,.19)
   }
  }
  yield
 }
}

export function shunter(root,s,materials){
 const b=s.outer.siding,f=new Mason()
 locomotive(f)
 f.effect('smoke',0,4.47,-4.46,.46,.13)
 const engine=f.finish(materials)
 for(const o of atmosphere(f.fx))engine.add(o)
 engine.rotation.y=b.a+PI/2
 engine.visible=false
 root.add(engine)
 return {update(time,show){
  engine.visible=show
  if(!show)return
  const p=from(b,33*cos(time*PI/31),0)
  engine.position.set(p.x-s.x,b.y,p.z-s.z)
 },dispose(){
  engine.removeFromParent()
  engine.traverse(o=>o.geometry?.dispose())
 }}
}

// They fit the wheels and test the boiler before the cab goes on.
export function* engineBay(f){
 bed(f.at(0,.02,4),21)
 locomotive(f.at(0,.02,1,PI),true)
 yield
 // Until they fit the smoke box you can count the ends of the fire tubes.
 const plate=f.at(0,2.21,6.65)
 const disc=(c,x,y,z,r,n)=>plate.tube('plain',c,[[x,y,z-.015],[x,y,z],[x,y,z+.001]],t=>t===1?.001:r,n)
 disc(0x98705a,0,0,.018,1,24)
 for(let i=0;i<28;i++){
  const a=i*PI/14
  disc(0xb8a48a,.94*cos(a),.94*sin(a),.043,.031,7)
 }
 for(let j=-4;j<=4;j++){
  for(let k=-4;k<=4;k++){
   const y=j*.172,x=k*.2+(j%2)*.1
   if(x*x+y*y>.58)continue
   disc(0xc79a65,x,y,.048,.089,10)
   disc(0x191917,x,y,.056,.067,10)
  }
  if(j%3===0)yield
 }
 for(const t of sides){
  f.tube('brass',brass,[[1.12*t,1.14,6],[1.12*t,1.81,6],[1.12*t,1.98,5.83],[1.12*t,1.98,.6],[1.12*t,1.71,.33],[1.12*t,1.14,.33]],.046)
  f.box('plain',0x8a3925,t*.82,.85,6.8,1.36,.27,.08)
 }
 yield
 for(let i=0;i<4;i++){
  const z=-4+i*5.26
  f.box('oak',oak,0,6.88,z,11.39,.39,.35)
  for(const t of sides){
   f.beam('oak',oak,[5.4*t,4.4,z],[2.82*t,7,z],.26)
   f.box('plain',iron,2.31*t,5.77,z,.045,1.23,.045)
   f.lamp(2.31*t,5.93,z,1.76,{glow:3.4})
   f.box('plain',iron,t*4.96,0,z,.28,9.58,.28)
  }
 }
 for(let i=-2;i<=2;i++){
  const g=f.at(0,0,-6.91)
  g.panel('lit',lime,i*2,2.73,0,1.81,3.7)
  for(let k=0;k<4;k++)g.box('plain',iron,i*2,3.14+k,.03,1.87,.076,.058)
 }
 const stove=f.at(4.36,0,8.32,-PI/2)
 stove.box('brick',0x8a4836,0,0,0,3.04,1.06,1.94)
 stove.box('brick',0x783521,0,1.02,-.64,3.04,2.31,.44)
 stove.box('plain',iron,0,2.94,0,3.27,.39,2.12)
 stove.box('plain',iron,0,3.31,0,1.21,7.59,1.21)
 stove.box('fire',0xff7028,0,1.061,.29,1.8,.06,.94)
 stove.fire(0,1.1,.33,1.55,1.33,{sparks:true,halo:5.1})
 stove.effect('halo',0,1.36,1.4,3.6)
 f.put('anvil',2.82,.04,9.22,PI/2)
 f.box('oak',oak,-4.31,0,3.8,1.17,1.08,9)
 f.put('ledger',-4.23,1.09,.41,.22,1.15,null,0,PI/2)
 f.put('scrolls',-4.48,1.09,1.24,-.21)
 for(let j=0;j<3;j++){
  const z=1.98+j*.47
  f.round('brass',brass,-4.57,1.08,z,.17,.07+j*.06)
  f.round('plain',iron,-4.57,1.15+j*.06,z,.085,.012)
  f.box('plain',iron,-4.09,1.08,z,.37,.08,.13)
 }
 f.put('hammer',-4.25,1.12,4.13,.67,1,null,0,-PI/2)
 f.box('oak',clay,-4.33,1.08,5.81,.91,.21,1.67)
 for(let k=-2;k<=2;k++)f.round('plain',iron,-4.35,1.29,5.81+k*.32,.081,.24+(k%3)*.061)
 f.lamp(-4.53,1.58,7.55,1.06)
 yield
}
