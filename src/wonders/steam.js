import {brass,iron,sides,tau} from '../portsMason.js'
import {age} from './ironwork.js'

const {sin,cos,PI,min,max}=Math
const soot=0x231f1e,rust=0x8e4728,red=0xa44026,copper=0xc67237
// The shell lies along the keel, with the firebox looking up the bank.
function plate(b,c,x,y,z,r,n=20){
 for(let j=0;j<n;j++){
  const edge=k=>[x+r*cos(k*tau/n),y+r*sin(k*tau/n),z]
  b.face('plain',c,[x,y,z],edge(j),edge(j+1))
 }
}
function lid(b){
 b.box('plain',soot,.46,-.42,0,.96,.84,.09)
 b.box('plain',iron,.46,-.36,.053,.85,.72,.04)
 for(const f of sides){
  b.box('plain',rust,.12,f*.27,.074,.38,.081,.042)
  b.round('plain',soot,0,f*.27-.084,.055,.065,.168)
 }
 for(let j=0;j<6;j++)b.box('plain',soot,.2+.096*j,-.17,.079,.056,.28,.012)
 b.box('plain',soot,.93,-.038,.094,.54,.076,.046)
 b.box('plain',copper,1.09,-.055,.104,.19,.11,.058)
}
export function boiler(m,far,kit){
 const b=m.at(0,.74,0)
 b.tube('plain',rust,[[0,0,-2.16],[0,0,-1.97],[0,0,1.85]],.89,22)
 plate(b,0x703926,0,0,1.866,.88,22)
 const rear=b.at(0,0,-2.16,PI)
 plate(rear,iron,0,0,0,.89,22)
 for(const z of [-2.16,-1.13,.39,1.74]){
  b.tube('plain',iron,[[0,0,z],[0,0,z+.12]],.918,22)
  if(!far)for(let i=0;i<19;i++){
   const a=i*PI/14-.44
   b.facets('plain',0xab6848,.921*cos(a),.921*sin(a)-.042,z+.06,.052,.087,.051,6)
  }
 }
 for(const f of sides){
  b.box('plain',iron,f*.81,-.58,.3,.16,.34,3.72)
  b.tube('plain',copper,[[.9*f,.04,-1.64],[.943*f,.22,-1.44],[.943*f,.22,1.43],[.76*f,.29,1.92],[.64*f,.44,1.98]],.053)
 }
 b.round('plain',soot,0,.74,-1.36,.43,.39,.29)
 b.tube('plain',iron,[[0,1,-1.36],[0,1.92,-1.36],[.33,2.66,-1.42],[.33,3,-1.42]],.262,14)
 b.round('plain',rust,.33,2.81,-1.42,.29,.21,.34)
 b.round('plain',soot,.33,3.021,-1.42,.29,.006)
 b.round('plain',iron,0,.71,.41,.4,.4,.36)
 b.round('plain',rust,0,1.11,.41,.39,.143,.25)
 b.round('plain',brass,0,1.25,.41,.083,.27)
 b.round('plain',red,0,1.52,.41,.187,.045)
 b.box('plain',soot,0,-.5,1.88,1.13,1,.096)
 if(far)return
 b.tube('plain',copper,[[.61,.36,1.88],[.61,.76,1.88],[.4,1.05,1.88]],.056)
 const g=b.at(.35,1.055,1.9)
 g.tube('plain',brass,[[0,0,-.15],[0,0,.046]],.243,18)
 plate(g,brass,0,0,.05,.243)
 plate(g,0xffedc2,0,0,.057,.21)
 for(let i=-5;i<=5;i++){
  const a=i*.46
  g.beam('plain',i<4?iron:red,[.144*sin(a),.144*cos(a),.06],[.187*sin(a),.187*cos(a),.06],.014)
 }
 g.beam('plain',red,[0,0,.066],[-.13,-.042,.066],.023)
 plate(g,soot,0,0,.08,.032)
 const part=kit.moving||kit.part
 const door=part(lid,...b.point(-.46,0,1.96),m.a)
 const ash=part(q=>{
  for(let i=0;i<39;i++){
   const a=i*2.4,r=.09+i*.01
   q.facets('plain',i%3?0x392e27:0x72665a,r*cos(a),.45*sin(a),i*.029,.052,.087,.021,5)
  }
 })
 kit.turn=()=>{
  const t=max(0,age(kit,'clang-firebox'))
  door.rotation.y=m.a-1.7*min(1,t*3,max(0,(6-t)*.63))
  const u=(t-.14)/1.5
  ash.visible=u>0&&u<1
  if(ash.visible){
   ash.position.set(...b.point(.22*u,.3*sin(PI*u)-.49*u,2.02+u*.68))
   ash.rotation.y=m.a
   ash.scale.set(.26+u,.28+u,.09+.64*u)
   ash.scale.multiplyScalar(min(1,(1-u)*3))
  }
 }
}

// Four notes across six hollows. The two middle mallets each have
// a neighbour tuned to the same pitch.
export function cedarPipe(m,far,kit,pr){
 const i=Number(pr.id.slice(-1))-1,h=3.6-i*.396,r=.49-.035*i
 const id=['pipe-low','pipe-mid','pipe-mid','pipe-high','pipe-high','pipe-top'][i]
 function pipe(b){
  const edge=(j,y,d)=>[d*sin(j*PI/8),y,d*cos(j*PI/8)]
  for(let j=0;j<16;j++){
   const c=[0x914729,0x763a22,0x85452d,0x995837][(j+i)%4],a=j+1
   b.face('plain',c,edge(j,-.39,r),edge(a,-.39,r),edge(a,h,r*.86),edge(j,h,r*.86))
   b.face('plain',0xe9bc79,edge(j,h,r*.86),edge(a,h,r*.86),edge(a,h,r*.66),edge(j,h,r*.66))
   b.face('plain',0x40221d,edge(j,h,r*.66),edge(a,h,r*.66),edge(a,h-.38,r*.66),edge(j,h-.38,r*.66))
   if(!far)b.beam('plain',0x552719,edge(j,0,r),edge(j,h,r*.86),.015)
  }
  b.round('plain',soot,0,h-.4,0,r*.68,.022,undefined,16)
  for(const y of [.22,h*.55,h-.24]){
   const d=r*(1-.132*y/h)
   b.round('plain',iron,0,y,0,d+.024,.104,d+.02,16,false)
   if(!far)b.box('plain',brass,0,y+.013,d+.017,.083,.077,.033)
  }
  b.box('plain',iron,0,1.418,r+.08,.078,.076,.45)
  for(let k=0;k<=i;k++)b.box('plain',0xffdfa0,(k-i/2)*.054,1.19,r-.014,.023,.103,.038)
 }
 if(far)return pipe(m)
 const part=kit.moving||kit.part
 const trunk=part(pipe,m.x,m.y,m.z,m.a),mallet=part(b=>{
  b.round('plain',0x512f1f,0,-.32,0,.021,.32)
  b.round('plain',0xd7a267,0,-.79,0,.035,.51)
  b.round('plain',0x864127,0,-.6,0,.04,.24)
  b.beam('plain',0xf2be76,[-.142,-.72,0],[.142,-.72,0],.133)
 },...m.point(0,1.43,r+.238),m.a)
 trunk.rotation.order=mallet.rotation.order='YXZ'
 const pipes=kit.pipes??=[]
 pipes.push({trunk,mallet,id})
 kit.turn??=()=>{
  for(const {trunk,mallet,id} of pipes){
   const t=max(0,age(kit,id))
   mallet.rotation.x=.24*cos(t*16)*Math.exp(-t*3.2)
   trunk.rotation.z=.017*sin(t*34)*Math.exp(-t*4)
  }
 }
}
