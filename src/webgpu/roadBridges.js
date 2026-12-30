import {Mason,sides} from '../portsMason.js'
import {bridgePoint} from '../../shared/bridgePlan.js'
import {reserveAt} from '../../shared/reserves.js'

const {min,max,round,ceil}=Math
const steel=0x3b5254,edge=0x607272,joint=0x28383b,bolt=0x99a59c,ochre=0xd59d4b
const deck=[0x997755,0x876b50,0x8d755d,0xa38463,0x967b58,0x8d7153]
const stone=[0xa39c8c,0x968d7c,0xb7ab90,0xa69c87]
function frame(b,o,d){
 const q=bridgePoint(o,d)
 return b.at(q.x-o.x,q.y,q.z-o.z,q.a)
}
function point(o,d,u,h){
 const q=bridgePoint(o,d,u,h)
 return [q.x-o.x,q.y,q.z-o.z]
}
function lantern(m,x,h){
 m.box('plain',joint,x,h,0,.28,.1,.28)
 m.box('fire',0xffb853,x,h+.1,0,.18,.29,.18)
 m.box('plain',joint,x,h+.39,0,.32,.08,.32)
 for(const f of sides)m.box('plain',joint,x+.092*f,h+.1,0,.024,.29,.2)
}
// Tapered ends break the ice before it can bear on the full width.
function pier(b,o,d){
 const m=frame(b,o,d),q=bridgePoint(o,d),r=o.w/2+.35,bottom=o.level-q.y-4
 const n=ceil((-o.depth-bottom)/.76),lift=(-o.depth-bottom)/n
 for(let i=0;i<n;i++){
  const y=bottom+i*lift,c=stone[i%4],w=.84+(n-i)*.018
  m.box('stone',c,0,y,0,2*r,lift,2*w)
  for(const f of sides){
   const a=[r*f,y,-w*f],k=[(r+w*1.3)*f,y,0],l=[r*f,y,w*f]
   const top=([x,Y,z])=>[x,Y+lift,z]
   for(const [p,q] of [[a,k],[k,l]])m.face('stone',c,p,top(p),top(q),q)
   m.face('stone',c,top(a),top(l),top(k))
  }
 }
 m.box('stone',0xc6bba7,0,-o.depth-.28,0,2*r+.26,.28,2.22)
}
function* floor(b,o,start,end){
 const n=round((end-start)/.25),step=(end-start)/n
 for(let i=0;i<n;i++){
  const m=frame(b,o,start+(i+.5)*step)
  m.box('boardwood',deck[(i*7+o.road)%6],0,-.12,0,o.w,.12,step-.008)
  if(i%64===63)yield
 }
 const count=ceil((end-start)/3.6)
 for(let i=0;i<count;i++){
  const a=start+(end-start)*i/count,z=start+(end-start)*(i+1)/count
  for(const u of [-.42,0,.42])b.beam('plain',joint,point(o,a,u*o.w,-.34),point(o,z,u*o.w,-.34),.24,.44)
  const m=frame(b,o,a)
  m.box('plain',steel,0,-o.depth,0,o.w+.42,.48,.24)
  for(const f of sides){
   const x=f*(o.w/2-.05)
   m.box('plain',joint,x,0,0,.135,1.12,.135)
   for(const [h,w] of [[.13,.2],[.57,.06],[1.08,.1]])b.beam('plain',h===1.08?edge:steel,point(o,a,x,h),point(o,z,x,h),w,w)
  }
 }
}
function* through(b,o,start,end){
 const count=max(6,round((end-start)/11)*2),step=(end-start)/count,r=o.w/2+.08
 const high=min(8.4,5.4+(end-start)*.024)
 const d=i=>start+step*i,H=i=>i===0||i===count?0:high-.7*((2*i/count-1)**2)
 const bar=(a,z,w,t=w,c=steel)=>b.beam('plain',c,a,z,w,t)
 for(let i=0;i<=count;i++){
  const m=frame(b,o,d(i)),h=H(i)
  for(const f of sides){
   const x=r*f,pt=(j,y)=>point(o,d(j),x,y)
   if(h){
    for(const g of sides)m.box('plain',steel,x,0,g*.115,.22,h,.073)
    m.box('plain',edge,x,0,0,.078,h,.21)
   }
   if(i<count){
    bar(pt(i,-.27),pt(i+1,-.27),.38,.5)
    bar(pt(i,h),pt(i+1,H(i+1)),.37,.33)
    if(i&&i<count-1){
     const j=i<count/2?i:i+1
     for(const g of sides)bar(point(o,d(j),x+g*.088,H(j)),point(o,d(2*i+1-j),x+g*.088,0),.056,.112,edge)
    }
   }
   // Paired gussets and the two rows of rivets facing the road.
   for(const y of h?[.34,h-.2]:[.34]){
    m.box('plain',joint,x,y-.39,0,.4,.78,.69)
    for(const g of sides)for(const j of [-1,0,1])m.box('plain',bolt,x-f*.209,y+j*.246-.03,g*.24,.046,.06,.06)
   }
   if(!h){
    m.box('plain',joint,x,-.48,0,.52,2.1,.5)
    m.box('plain',ochre,x,1.29,0,.54,.16,.52)
    if(!reserveAt(o.x,o.z))lantern(m,x,1.62)
   }
  }
  if(h){
   m.box('plain',steel,0,h-.24,0,2*r,.3,.23)
   if(i<count-1)for(const f of sides)bar(point(o,d(i),f*r,h-.13),point(o,d(i+1),-f*r,H(i+1)-.13),.09,.09,edge)
   for(const f of sides)m.beam('plain',edge,[r*f,h-1.54,0],[(r-1.47)*f,h-.15,0],.18,.18)
   if(i===1||i===count-1){
    m.box('plain',edge,0,h-.86,0,2*r,.13,.18)
    for(let j=-5;j<5;j++)m.beam('plain',steel,[r*j/5,h-(j%2?.24:.84),0],[r*(j+1)/5,h-(j%2?.84:.24),0],.09)
    m.box('plain',joint,0,h-.93,0,1.28,.84,.29)
    for(const f of sides)m.box('plain',ochre,0,h-.81,f*.15,1,.09,.02)
   }
  }
  yield
 }
}
export function* truss({b},o){
 yield* floor(b,o,0,o.long)
 for(const d of o.piers)pier(b,o,d)
 yield* through(b,o,...o.piers)
}
export function warmBridges(stage,palette){
 const b=new Mason()
 for(const key of ['plain','fire','boardwood','stone'])b.box(key,0xffffff,0,0,0,1,1,1)
 for(const m of b.finish(palette).children)stage.warm(m.geometry,m.material)
}
