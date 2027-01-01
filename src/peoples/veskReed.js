import {cover} from './roofCells.js'
import {tau,sides,soot} from '../portsMason.js'
import {band,mix,add,norm,cross} from '../timbers.js'
import {streetRandom} from '../../shared/streets.js'

const {sin,cos,min,max,floor}=Math
export const root=0x56412d,willow=0x936943,straw=0xc69e60,peat=0x393227
export const run=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
const rushes=[0xa48c58,0xb19966,0x867548,0xc5a771,0x9b824f]

function sedge(b,x,y,z,rng){
 const r=.42+.44*rng()
 b.facets('rock',0x777739,x,y-.47,z,r*.73,.64,r*.69,6)
 for(let i=0;i<4;i++){
  const a=i*1.78,s=sin(a),c=cos(a)
  b.spray(6,[x,y+.147,z],[x+s*r*1.41,y-.23,z+c*r*1.41],[c*r,0,-s*r],[0,1,0],{bow:.12})
 }
 for(let i=0;i<16;i++){
  const a=i*2.4,s=sin(a),c=cos(a),l=r*(.6+1.22*rng()),u=l*rng()
  const p=[x+s*u*.35,y,z+c*u*.35],q=[x+s*u,y+l,z+c*u]
  b.face('oak',i%3?0x888a37:0xb6a449,p,[p[0]+.11*c,y,p[2]-.11*s],q,null,.24)
 }
}

// Keep the corners full down at the wall plate. The courses above it pull
// in to an oval, often well off centre under the weight of the sod.
export function hump(b,w,d,H,col,seed,stage,{stone=false,skew=0,drop=.69,round=false,hood=false,vault=false,small=false,outer=false,cells=null}={}){
 if(stage===1)return
 const rng=streetRandom(seed),n=small||outer?16:24,X=w/2+.94,Z=d/2+1.02,phase=rng()*tau
 // Little hoods stop at the daub. The room behind it stays clear.
 const start=hood?-n/4:0,count=hood?n/2:n
 const ring=(i,r,y)=>{
  const a=tau*(start+i)/n,s=sin(a),c=cos(a),k=round?1:1+r*((s**8+c**8)**(-1/8)-1)
  const x=X*s*k*r,z=Z*c*k*r,lip=drop*(.21+.79*(1-max(0,c)**4))
  return [x+skew*(1-r),y*H-lip*r**9+.105*r*sin(5*a+phase)+.06*r*sin(9*a),z]
 }
 if(cells){
  cover(b,{...cells,col,skin:'oak',round:true},(f,u,t,v)=>{
   const q=ring(n*(f>0?1-u:3+u)/4,1-t,Math.sin(t*Math.PI*.5))
   q[1]+=v
   return q
  })
  return
 }
 const rows=[[1,0],[.914,.32],[.692,.65],[.39,.9],[.134,.99]]
 const pt=(i,j)=>ring(i,...rows[j])
 const m=stone?'slate':'oak'
 if(!stage){
  const N=(i,j)=>norm(cross(add(pt(i+1,j),pt(i-1,j),-1),add(pt(i,min(4,j+1)),pt(i,max(0,j-1)),-1)))
  for(let j=0;j<4;j++)band(b,m,count,(i,e)=>{
   const u=i*(X+Z)*3.9/n,v=(j+e)*H*.28
   return [pt(i,j+e),N(i,j+e),stone?u:v,stone?v:u,col,(e?1:.73)*(.91+.09*sin(i*3.4))]
  })
  for(let i=0;i<count;i++){
   const a=pt(i,0),c=pt(i+1,0),u=add(a,[0,-.36,0]),v=add(c,[0,-.36,0])
   b.face(m,col,pt(i,4),pt(i+1,4),[skew,H,0])
   b.face('oak',stone?root:col,u,v,c,a,.41)
   // Return the cut edge up to the wall. A flat disc through the
   // whole roof would be visible inside the vaulted brood chamber.
   const back=i=>ring(i,.72,vault?.48:.086)
   b.face('oak',peat,v,u,back(i),back(i+1))
   b.face('oak',peat,back(i+1),back(i),[0,(vault?.49:.09)*H,0])
  }
  return
 }
 if(!small)for(let i=0;i<n;i+=outer?6:3){
  const j=rng()<.65?2:3,[x,y,z]=pt(i,j)
  b.facets('rock',i%2?0x908470:0x6f6d5f,x,y-.12,z,.48,.3,.36,5)
 }
 // Ends of sheaves, cut with a billhook. Fine loose stems hang below
 // the dark packed cut, with a second line of ends half way up.
 for(let j=0;j<(stone||outer?1:2);j++)for(let i=0;i<count;i++){
  const a=pt(i,j),c=pt(i+1,j),u=pt(i,j+1),v=pt(i+1,j+1)
  const nips=stone?2:outer||small?4:7,out=norm([a[0]+c[0],0,a[2]+c[2]])
  for(let k=0;k<nips;k++){
   const t=k/nips,q=(k+1.13)/nips,y=stone?-.15:j?-.26*rng():-.31-.31*rng()
   const end=(t,h)=>add(add(mix(a,c,t),out,.045+.098*rng()),[0,h,0])
   const l=end(t,y),r=end(q,y-.16*rng()),tone=stone?col:rushes[floor(rng()*5)]
   const e=add(mix(u,v,t),out,.032),g=add(mix(u,v,q),out,.034)
   b.face(m,tone,l,r,g,e,.74,stone?null:[0,0,0,.88,.47,.88,.47,0])
   if(!stone&&!j){
    const L=outer&&i>2&&i<n-3?1:4
    for(let j=0;j<L;j++){
     const tip=add(mix(l,r,(j+.61)/L),[.045,-.14-.23*rng(),.025])
     b.face('oak',j===1?straw:tone,mix(l,r,j/L),tip,mix(l,r,(j+.49)/L))
     if(!outer&&j%2)b.face('oak',straw,tip,mix(l,r,j/L),add(mix(e,g,(j+.27)/L),out,.027),null,.47)
    }
   }
  }
 }
 for(let i=0;i<(small||outer?1:6);i++)sedge(b,...pt(floor(count*rng()),rng()<.65?1:2),rng)
 if(!small&&!outer)for(let i=0;i<n;i+=3){
  const path=run(4,j=>add(pt(i,j*4),[0,.095,0]))
  b.tube('oak',root,path,t=>.078-.032*t,4)
 }
}

// A split willow hoop holds each round pane in its bed of daub.
export function eye(b,r,lit,stage,large=false){
 const n=large?16:12
 const at=(i,k,z)=>[r*k*cos(i*tau/n),r*k*sin(i*tau/n),z]
 if(stage===1){
  for(let i=0;i<n;i++){
   b.face(lit?'fire':'plain',lit?0x6c3919:0x241c13,at(i,1,.042),at(i+1,1,.042),[0,0,.036],null,.21)
   b.face('oak',peat,at(i,1,.042),at(i,1.49,0),at(i+1,1.49,0),at(i+1,1,.042))
  }
 }else{
  for(let i=0;i<n;i++){
   const a=at(i,1.14,.169),c=at(i+1,1.14,.169)
   b.face('oak',root,at(i,.95,.038),a,c,at(i+1,.95,.038),.46)
   b.face('oak',willow,a,at(i,1.47,.012),at(i+1,1.47,.012),c)
  }
  if(!lit)for(let i=-2;i<=2;i++)b.panel('oak',i%2?root:peat,r*i*.36,-r*(1-.06*i*i),.054,.33*r,r*(1-.06*i*i)*2)
  if(lit)for(const f of sides)b.beam('oak',soot,[f*r*.31,-r,.074],[f*r*.31,r,.075],r*.116)
 }
}

export function shell(b,s){
 const p=(a,r,z)=>[s*r*sin(a),s*r*1.16*cos(a),s*z]
 for(let i=0;i<10;i++){
  const a=tau*i/10,c=tau*(i+1)/10
  const x=p(a,.94,.05),y=p(c,.94,.05),v=p(c,.51,.31),u=p(a,.51,.31)
  b.face('oak',straw,p(c,1,0),p(a,1,0),x,y)
  b.face('rock',i%2?0x60563b:0x716443,y,x,u,v,.44)
  const cap=[0,0,s*.49]
  b.face('rock',0x8e7f4d,v,u,cap)
  if(i%2)b.tube('oak',root,[u,cap],.022*s,4)
  b.face('oak',peat,p(c,1,0),p(a,1,0),p(a,.86,-.13),p(c,.86,-.13))
  b.tube('oak',peat,[x,u,v],s*.032,4)
 }
}
