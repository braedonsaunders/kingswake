// One stave on the rack, in the player's hands and in an archer's.
// Bend from the fades out. Every maker must arrive at the same two nocks.
import * as T from 'three'
import {tiers} from '../../shared/ladder.js'
import {finishOf,metalwork} from './blades.js'
import {smith,finish,thread} from './armourSmith.js'
import {leather,arc,sides,bronze} from './armourCuts.js'
const {sin,cos,PI,abs}=Math
const cache=new Map()
function timber(t){
 const a=tiers[t].wood
 return finish(a.colour,.03,a.roughness)
}
function stave(b,t,prod,own=false){
 const {face,rim,hollow,sweep,width}=finishOf(t),wood=timber(t)
 wood.grain='y'
 const heavy=t===10||t===13,curved=[6,7,9,12,15].includes(t)
 const depth=heavy?2.25:1.58
 for(const s of sides){
  const pt=(u,x=0,r)=>{
   const k=Math.max(0,(u-.16)/.84)
   const y=u*(prod?43:47.07)*s
   const bend=(prod?18:10.22)*k*k+sin(PI*k)*(curved?-7:heavy?3:-2.4)+sweep*sin(2*PI*k)*.43
   return prod?[y,0,-60+bend+x,r]:[bend+x,y,0,r]
  }
  const size=u=>Math.min(u<.16?1.61:3,depth*(1-.58*u)*width**.46)
  b.wire(prod?face:wood,arc(18,u=>pt(u,0,size(u))),1,heavy?6:10)
  if(!prod)for(const k of sides)b.wire(k===1?thread:leather,arc(14,v=>{
   const u=.13+.85*v,[x,y]=pt(u),d=size(u)
   return [x+k*d*.45,y,d*.84]
  }),k===1?.1:.17,4)
  for(const k of sides)b.wire(k===1?rim:leather,arc(14,v=>{
   const u=.14+.86*v
   return pt(u,k*size(u)*.95,.2)
  }),.2,5)
  for(const v of [.18,.29,.95]){
   for(let j=0;j<3;j++){
    const u=v+j*.018
    b.line(j===1?face:t<3?thread:rim,pt(u),pt(u+.017),size(u)*1.29,9)
   }
  }
  // Split horn nocks, recurved ears and the binding shoes on heavier limbs.
  for(const [u,len] of [[.24,.32],[.85,.15]]){
   const d=curved?7:heavy?5:t<=2?4:2.6
   const a=pt(u,0,size(u)),c=pt(u+len*.46,-d*.69,heavy?2.04:1.07)
   b.wire(face,[a,c,pt(u+len,-d,.09)],1,heavy?4:7)
   b.wire(rim,[pt(u,-1),pt(u+len*.46,-d*.69-1),pt(u+len,-d)],.29,5)
   if(t===2||curved||heavy)b.wire(t===2?face:hollow,[c,pt(u+len*.74,-d*.51,1.1),pt(u+len*.92,-d*.22,.06)],1,5)
   if(t===9||t===7||t===15)for(let i=1;i<4;i++){
    const v=u+len*i*.17
    b.wire(i===2?rim:face,[pt(v,0,1.4),pt(v+len*.18,-d*.88,1),pt(v+len*.26,-d*1.31,.1)],1,5)
   }
  }
  if(!prod)for(let j=0;j<5;j++){
   const u=.221+j*.0083
   b.line(j%2?leather:hollow,pt(u),pt(u+.0075),size(u)*1.35,12)
  }
  if(!prod)b.wire(rim,[pt(.93,0,1.19),pt(1,0,.98),[10.22-dip(t),s*51.45,0,.05]])
 }
 if(!prod&&!own){
  b.wire(leather,[[0,-7,0],[0,7,0]],1.88,12)
  b.wire(leather,arc(120,u=>[1.9*sin(24*PI*u),13*u-6.5,1.9*cos(24*PI*u)]),.26,4)
  b.line(face,[0,5.7,-1],[0,5.7,-3],.63)
 }
}
const dip=t=>t===10?-2:t===12?4.8:1.4
export function prod(t){
 const b=smith(null)
 b.bind('',0,0,0,.1,.1,.1)
 stave(b,t,true)
 return new T.Mesh(b.done(),metalwork)
}
function board(b,t,round){
 const {face,rim,hollow}=finishOf(t),wood=timber(t)
 const chunky=t===10||t===13,wing=t===7||t===12,early=t<3
 const studs=chunky?8:t===15?12:16,n=studs*4
 // Radial templates for a hide rim, clipped corners or a scalloped flange.
 function at(a,r,d=0){
  const x=sin(a),y=cos(a),bottom=Math.max(0,-y),top=Math.max(0,y)
  let h=round?21:25,w=round?21:23
  const q=chunky?1/Math.max(abs(x),abs(y),.76*(abs(x)+abs(y))):1
  if(!round){w*=1-.39*bottom**2;h+=bottom*6}
  if(wing)h+=9*top**2+4*bottom**3
  const petal=wing?6:early?5:t===9?12:t===6?8:studs
  const depth=t===10?2.2:t===13?.23:early?1.1:t===15||wing||t===6||t===9?1.8:.26
  const k=r*q*(1+depth*.05*cos(a*petal)*r*r)
  return [w*x*k,h*y*k,-12+r*r*(round?5:2+4*x*x)+d]
 }
 b.grid(leather,n,5,(u,j)=>at(u*2*PI,j/4,2),true,true)
 b.grid(round?wood:face,n,8,(u,j,i)=>[...at(u*2*PI,j/7),.81+.11*cos(i*4)+.08*sin(j*4+i)])
 for(const r of [1,.895]){
  b.wire(r===1?early?leather:rim:round?leather:hollow,arc(n,u=>at(u*2*PI,r,r===1?.67:-.22)),r===1?1.68:.59)
 }
 // Tacks through the turned hide. Fold each arm strap back under a
 // riveted plate. Both ends follow the rise of the board behind them.
 for(const s of sides){
  const foot=sign=>at(s*(sign>0?.61:PI-.61),.56,2)
  const a=foot(-1),d=foot(1)
  b.wire(leather,[a,[s*7,-5,0],[s*7,5,0],d],1.35)
  for(const [x,y,z] of [a,d]){
   b.ball(hollow,x,y,z,2.32,2.45,.74,8)
   for(const side of sides)b.ball(rim,x+1.52*side,y,z+.65,.42,.42,.37,5)
  }
 }
 b.wire(thread,arc(n,u=>at(u*2*PI,.88,2.09)),.24,4)
 if(round){
  // Second ring of nail heads from the old oak targe.
  for(let j=0;j<12;j++)b.ball(rim,...at((j+.5)*PI/6,.6,-.48),.8,.8,.7,6)
 }else if([3,4,5,8,11].includes(t)){
  // Twin waves of the lake heater, bent over the camber.
  for(const r of [.58,.71])b.wire(bronze,arc(14,u=>at(PI+(u-.5)*1.22,r+.035*sin(PI*2*u),-.64)),.47,5)
 }
 for(let i=0;i<studs;i++){
  const a=2*PI*i/studs
  b.ball(rim,...at(a,.945,-.7),.78,.78,.7,6)
  if(round)b.wire(leather,arc(6,u=>at(a,.17+.72*u,-.1)),.16,4)
 }
 const rays=t===13?4:t===10?5:wing?3:t===6?7:t===9?12:t===15?8:early?6:4
 for(let j=0;j<rays;j++){
  const a=2*PI*j/rays
  for(const s of sides){
   const sweep=wing||t===6?.32:0
   const pt=(v,w)=>at(a+sweep*sin(v*PI)+s*w*(1-v)*1.78/rays,.16+.67*v,-.36-(1-w)*1.7*(1-v))
   b.grid(round?face:hollow,1,5,(u,i)=>[...pt(i/4,u),s>0?.88:.56],false,s<0)
   b.wire(rim,arc(4,u=>pt(u,1)),.41,4)
  }
 }
 b.disc(early?leather:rim,0,0,-12.3,6,.9,studs)
 b.ball(face,0,0,-13,5.2,5.2,3.6,studs)
 b.line(t===11?bronze:rim,[0,0,-15,2.4],[0,0,chunky?-23:-18,.14],1,6)
}
function make(k,t,own){
 const b=smith(null),bow=k==='bow'
 b.bind('',0,0,0,.1,.1,.1)
 if(bow)stave(b,t,false,own)
 else board(b,t,k==='targe')
 const g=b.done()
 if(!bow)return g
 if(own)g.scale(10,10,10)
 else g.rotateY(-PI/2).scale(1,62/47.07,13/10.22)
 // Three embeds morph texture width in the vertex shader. Keep one
 // layout for every stave. The unindexed tail draws no triangles.
 for(const [k,a] of Object.entries(g.attributes)){
  const data=new Float32Array(2560*a.itemSize)
  data.set(a.array)
  g.setAttribute(k,new T.BufferAttribute(data,a.itemSize))
 }
 const bent=g.attributes.position.clone()
 for(let i=0;i<bent.count;i++){
  const y=bent.getY(i),u=T.MathUtils.smoothstep(abs(y),own?.95:.13,own?4.707:.62)
  bent.setY(i,y-Math.sign(y)*(own?.513:.064)*u*u)
  if(own)bent.setX(i,bent.getX(i)+.836*u*u)
  else bent.setZ(i,bent.getZ(i)+.138*u*u)
 }
 g.morphAttributes.position=[bent]
 return g
}
export function fitted(k,t=1,own=false){
 const geometry=n=>{
  const key=k+'/'+n+'/'+own
  if(!cache.has(key))cache.set(key,make(k,n,own))
  return cache.get(key)
 }
 const mesh=new T.Mesh(geometry(t),metalwork)
 mesh.name=k;mesh.castShadow=mesh.receiveShadow=true
 mesh.fitTier=n=>{mesh.geometry=geometry(n)}
 return mesh
}
