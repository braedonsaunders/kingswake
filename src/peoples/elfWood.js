import {cover} from './roofCells.js'
// The long timbers are bent while still green. A straight cut underneath
// the verge lets the boards of the gable run up behind it.
import {sides,tau,soot} from '../portsMason.js'
import {bough} from '../foliage.js'
import {norm} from '../timbers.js'
import {streetRandom} from '../../shared/streets.js'
const {sin,cos,min,max,abs,hypot}=Math
export const heart=0x563624,sap=0xb98854,bronze=0xbf975f,bark=0xb9a28a
export const run=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))

// A white pine loses the lower limbs and carries the weight of its
// crown out sideways. The wind has cut one side shorter than the other.
export function pine(b,seed,H,R,spread,limbs,stage){
 const rng=streetRandom(seed),wind=rng()*tau,bend=H*(.024+rng()*.05)
 const trunk=t=>{
  const u=max(0,t-.38)/.62
  return [bend*u*u*sin(wind)+R*.11*sin(10*t),H*t,bend*u*u*cos(wind)+R*.13*sin(6*t)]
 }
 if(!stage)b.tube('bark',bark,run(8,trunk),t=>R*(.98-.96*t**1.6+.32*max(0,1-t*8)),limbs>20?13:7,p=>min(1,.54+p[1]/H))
 for(let i=0;i<limbs;i++){
  const u=(i+rng()*.7)/limbs,a=i*2.4+wind+rng()*.57,t=.53+.46*u
  const [x,y,z]=trunk(t),L=spread*(.51+.62*rng())*(1-.72*u**4)*(.91+.27*cos(a-wind))
  const h=L*(.18+rng()*.32),crook=rng()-.5
  const at=v=>[x+v*L*sin(a+crook*v),y+v*h-.13*L*sin(3*v),z+v*L*cos(a+crook*v)]
  if(stage)b.tube('bark',bark,run(limbs>20?3:2,at),v=>min(R*.36,L*.073)*(1-v*.94),5)
  else{
   const p=at(.81),r=min(R*.29,L*.051)
   b.face('bark',bark,[x,y-r,z],[x,y+r,z],p)
   b.face('bark',bark,[x,y+r,z],[x,y-r,z],p)
  }
  const n=limbs>20?17:10
  for(let j=0;j<n;j++){
   const v=.48+.52*rng(),from=at(v),angle=a+(j%2?1:-1)*rng()*1.72
   const s=L*(.35+.32*rng()),up=rng()*.74-.28,tilt=rng()-.5,form=j%3?4:0
   const c=.57+.33*v+.18*rng()
   if(stage?j<5:j>=5)continue
   const N=norm([sin(a)*v,.26+up,cos(a)*v])
   const q=[[0,-1],[0,1],[1,1],[1,-1]].map(([k,e])=>{
    const w=e*s*.56
    const p=[from[0]+k*s*sin(angle)+w*cos(angle),from[1]+k*s*up+w*tilt,from[2]+k*s*cos(angle)-w*sin(angle)]
    return b.vertex('bough',0xd6d4b8,p,N,...bough(form,(e+1)/2,k),c*(k?1:.62))
   })
   b.link('bough',q[0],q[1],q[2],q[0],q[2],q[3])
  }
 }
}

// A small porch is made in one piece at the quay (stage null).
export function roof(b,w,d,h,rise,col,wood,stage,peak=0,over=.91,open=false,cells=null){
 const X=w/2+min(.85,w*.12),D=d/2,Z=D+over,bow=min(1.36,rise*.21)
 const cut=[0,.29,.58,.82,1],ends=[-Z,-D,0,D,Z]
 for(const f of sides){
  const pt=(t,z,drop=0)=>{
   const v=abs(z)/Z,lift=bow*(v**3*(.42+.58*(1-t)**2)+.22*t**9)
   return [peak*(1-t)+f*X*t,h+rise*(1-t)**1.49+lift-drop,z]
  }
  if(cells){
   if(f===1)cover(b,{...cells,col,skin:'slate'},(side,u,t,v)=>{
    const [x,y,z]=pt(1-t,u*Z,-v)
    return [peak*t+side*(x-peak*t),y,z]
   })
   if(cells.ruin>=.36)continue
  }
  if(stage!==2){
   let course=0
   for(let i=1;i<cut.length;i++){
    const u=cut[i-1],v=cut[i],next=course+hypot(...pt(v,0).map((x,k)=>x-pt(u,0)[k]))
    for(let j=1;j<ends.length;j++){
     const a=f*ends[j-1],e=f*ends[j],A=pt(u,a),B=pt(v,a),C=pt(v,e),E=pt(u,e)
     if(!stage&&!cells)b.face('slate',col,B,A,E,C,i===4?.72:.94,[a/2.65,-next/2.65,a/2.65,-course/2.65,e/2.65,-course/2.65,e/2.65,-next/2.65])
     if(stage===0)continue
     if(open||i>=3||j===1||j===4)b.face('oak',heart,C,E,A,B)
     if(i===4)b.face('oak',heart,pt(1,e,.23),pt(1,a,.23),B,C)
    }
    course=next
    for(const k of sides){
     const z=D*k,A=pt(u,z),B=pt(v,z),a=[A[0],h-.04,z],e=[B[0],h-.04,z]
     const face=(m,c,...p)=>b.face(m,c,...(k===f?p:p.reverse()))
     if(!stage)face('oak',wood,a,e,B,A)
     // Line the inside on the same curved cut as the roof. The offset
     // peak leaves daylight past a centred triangular end wall.
     if(cells?.open&&!cells.far&&cells.ruin<=.23){
      const inside=([x,y])=>[x,y,k*(D-.176)]
      face('oak',wood,inside(A),inside(B),inside(e),inside(a))
     }
     if(stage===0)continue
     if(open)face('oak',heart,[e[0],e[1],z-k*.04],[a[0],a[1],z-k*.04],[A[0],A[1],z-k*.04],[B[0],B[1],z-k*.04])
     face('oak',heart,pt(u,k*Z,.27),pt(v,k*Z,.27),pt(v,k*Z),pt(u,k*Z))
    }
   }
   if(!stage){
    // Fill between the level wall plate and the turned-up corners.
    for(const k of sides){
     const x=f*w/2,z=f*k*D
     const t=(x-peak)/(f*X-peak),i=cut.findIndex(u=>u>=t),a=cut[i-1],e=cut[i]
     const top=v=>[x,pt(a,v)[1]+(pt(e,v)[1]-pt(a,v)[1])*(t-a)/(e-a),v]
     const q=[[x,h,z],[x,h,0],top(0),top(z)]
     b.face('oak',wood,...(k===1?q:q.reverse()))
    }
   }
   if(stage===0)continue
   b.tube('oak',sap,[pt(0,f*D),pt(0,f*Z),[peak,h+rise+bow+.26,f*(Z+.4)],[peak,h+rise+bow+.64,f*(Z+.57)]],t=>.17-.12*t,4)
  }
  if(stage===1)continue
  b.tube('oak',sap,[[peak,h+rise,0],pt(0,f*D)],.17,5)
  for(const k of sides){
   b.tube('oak',sap,cut.map(t=>pt(t,k*(Z+.025),.18)),.067,5)
   if(rise<2||k<0&&!open)continue
   // Two laminations under the exposed end and a fork at the foot.
   const path=cut.map(t=>pt(t,k*(Z-.12),.27))
   b.tube('oak',heart,path,.143,6)
   b.tube('oak',sap,[[f*(w/2-.09),h-.81,k*D],[f*(w/2-.09),h-.27,k*(D+over*.4)],path[3]],.107,5)
   if(k>0)b.tube('oak',heart,cut.map(t=>pt(t,k*D,.33)),.103,5)
  }
 }
}

// Lancets. Both the shadow around the glass and the lead go right to
// the point. Keep the same grain in the glass through the head.
export const lancetEdge=(r,h,s,d)=>[[s*r,0,d],[s*r,h*.64,d],[s*r*.78,h*.81,d],[0,h,d]]
export function lancet(b,x,y,z,w,h,lit,stage,rich=false){
 const r=w/2,edge=(s,d)=>lancetEdge(r,h,s,d)
 const m=b.at(x,y,z),right=edge(1,.038),left=edge(-1,.038)
 if(stage===1)for(let i=0;i<3;i++){
  const p=[left[i],right[i],right[i+1]]
  if(i<2)p.push(left[i+1])
  m.face(lit?'lit':'pane',lit?0xffbf74:0x5d7470,p[0],p[1],p[2],p[3],i?.89:.49,p.flatMap(([u,v])=>[u,v]))
 }
 if(stage===1)return
 for(const f of sides){
  const a=edge(f,.07)
  if(rich)m.tube('oak',sap,a,.063,5)
  else for(let i=1;i<a.length;i++){
   const off=([x,y])=>[x*1.24,y+.12*y/h,0]
   const pts=[a[i-1],off(a[i-1]),off(a[i]),a[i]]
   m.face('oak',soot,...(f>0?pts:pts.reverse()))
  }
 }
 if(rich){
  m.box('oak',heart,0,-.12,.06,w+.42,.14,.26)
  m.panel('brass',bronze,0,0,.058,.036,h)
  for(const f of sides)m.tube('oak',heart,[[0,h*.46,.063],[r*f*.19,h*.57,.063],[r*f,h*.72,.063]],.029,4)
 }else m.panel('oak',heart,0,-.09,.08,w+.24,.11)
}

// Husk of beaten bronze around an oiled linen light.
export function pod(b,x,y,z,s,glow){
 const m=b.at(x,y,z),q=(a,r,t)=>[r*sin(a)*s,-t*s,r*cos(a)*s]
 const rings=[[.019,0],[.105,.14],[.134,.31],[.077,.48],[.008,.59]]
 for(let i=0;i<6;i++)for(let j=1;j<rings.length;j++){
  const a=i*tau/6,c=a+tau/6,skin=j===1||j===4,A=rings[j],B=rings[j-1]
  m.face(skin?'brass':'fire',skin?bronze:0xffae50,q(a,...A),q(c,...A),q(c,...B),q(a,...B),.7)
  if(!skin)m.face('brass',heart,q(a,A[0]+.006,A[1]),q(a+.095,A[0]+.006,A[1]),q(a+.095,B[0]+.006,B[1]),q(a,B[0]+.006,B[1]))
 }
 m.effect('halo',0,-.32*s,0,glow)
}
