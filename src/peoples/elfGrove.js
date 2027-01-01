import {tau,sides} from '../portsMason.js'
import {noticeBoard,portal} from '../portsLandmarks.js'
import {boardAt} from '../../shared/notices.js'
import {greatHall} from '../../shared/greatHalls.js'
import {streetRandom} from '../../shared/streets.js'
import {heart,sap,bronze,bark,run,pine,roof,lancet,pod} from './elfWood.js'
const {sin,cos,PI,min,abs,floor}=Math

// Split trunks spread into ribs beneath the watch walks.
function roots(b,r,h,foot,n){
 for(let i=0;i<n;i++){
  const m=b.at(0,0,0,tau*i/n),a=.19*sin(i*11)
  m.tube('bark',bark,[[0,foot,r*.94],[0,.33,r*.93],[a*r,1.6,r*.75],[a*r,h*.63,r*.61],[0,h*.86,r*.77],[0,h,r*1.13]],t=>r*(.23-.14*t+.05*sin(t*7)),7)
  m.tube('bark',bark,[[a*r,h*.61,r*.61],[r*.12,h*.78,r*.79],[r*.35,h,r*.93]],t=>r*(.11-.052*t),5)
 }
}

// Ropes follow the sag of the footboards. A steeper span has
// separate treads so it can still be used in the rain.
function walk(b,width,from,to,dip,stage){
 const n=Math.ceil(width/.38),y=t=>from+(to-from)*t-dip*4*t*(1-t)
 if(stage===1)for(let i=0;i<n;i++)b.box('oak',i%3?heart:sap,width*((i+.5)/n-.5),y((i+.5)/n),0,width/n-.012,.12,1.32)
 for(const f of sides){
  const path=h=>run(10,t=>[width*(t-.5),y(t)+h,f*.56])
  if(stage===1){
   b.cord(path(1.12),.047,0xd0ad78,5)
   continue
  }
  b.cord(path(-.035),.077,0xa98057,5)
  for(let i=0;i<=n;i+=2){
   const x=width*(i/n-.5),h=y(i/n)
   b.beam('oak',heart,[x,h,f*.56],[x,h+1.24,f*.56],.062)
  }
 }
}

function streamer(b,l,w,h){
 b.box('oak',sap,0,0,0,w*1.27,.082,.089)
 for(let i=0;i<6;i++){
  const at=(j,t)=>[(j/6-.5)*w,-t*(h-.17*abs(j-3)*w),w*(.068*sin(j*1.7+t)+.1*t)]
  for(const [t,u] of [[0,.11],[.11,.61],[.61,.95],[.95,1]]){
   const p=[at(i,u),at(i+1,u),at(i+1,t),at(i,t)]
   const c=u===1||!i||i===5?l.trim:l.dye
   b.face('canvas',c,...p,.87)
   b.face('canvas',c,...p.reverse())
  }
 }
}

export function gate(b,p,l,stage){
 const {w,h,opening}=p,r=(w-opening)/4,x=w/2-r,y=h-(p.style==='timber'?.74:p.style==='castle'?2.19:.77)
 if(stage<2){
  for(const f of sides){
   const m=b.at(f*x,0,0)
   pine(m,p.seed+f*146,h+(f>0?19:14),r*.89,5+1.3*f,19,stage)
   if(stage)continue
   for(const k of sides){
    const z=k*1.21
    m.tube('bark',bark,[[0,-.32,z],[0,3,z*.89],[-f*r*.35,y,z*.86],[-f*x*.67,y+1.6,z],[-f*x*1.14,y+2.4,z*.81]],t=>r*(.63-.53*t),8)
   }
  }
 }
 if(!stage){
  b.box('oak',heart,0,y-1.21,1.88,4.49,.72,.26)
  b.box('oak',heart,0,y-.62,1.66,4.97,1.25,.7)
  b.box('oak',heart,0,y+.52,0,w+.58,.19,3.89)
  return
 }
 if(stage===1){
  const at=boardAt(p)
  noticeBoard(b.at(at.x-p.x,0,at.z-p.z))
  b.put('barrel',-x,.01,2.04)
  for(let i=-1;i<=1;i++){
   const t=1-abs(i)*1.21/x
   b.cord([[i*1.21,y+1.19+4.19*sin(t*1.46),1.18],[i*1.21,y+3.65-.37*abs(i),1.18]],.021)
   pod(b,i*1.21,y+3.65-.37*abs(i),1.18,i?1.12:1.76,i?1.9:2.8)
  }
  for(const i of sides)b.box('brass',bronze,0,y+i*.52,2.017,4.86,.069,.075)
 }
 for(const f of sides){
  const m=b.at(f*x,0,0),a=y+1.1
  if(stage===1){
   for(let i=-2;i<=2;i++){
    const z=i*.64
    m.tube('bark',bark,[[f*r*.73,-.3,z],[f*r*.72,2,z],[f*r*.62,a-.57,z],[f*r*.95,a+1.3+.53*sin(i*12),z]],t=>.45-.34*t,6)
   }
   for(const k of sides){
    const z=k*1.66,u=x-r*.65
    b.tube('oak',heart,[[f*u,.11,z],[f*u,2.62,z],[f*u*.86,y-1.6,z],[f*u*.58,y-.86,z],[0,y-.43,z]],.226,7)
    b.tube('oak',sap,[[f*u,2.31,z*1.08],[f*u*.86,y-1.74,z*1.08],[f*u*.58,y-1,z*1.08],[0,y-.59,z*1.08]],.078,6)
    b.tube('brass',bronze,[[f*u,3,z],[f*u,3.84,z*1.23],[f*u,3.96,z*1.51],[f*u,3.77,z*1.58]],.056,6)
    pod(b,f*u,3.77,z*1.58,1.64,3.2)
   }
   for(const k of sides){
    const side=m.at(0,0,k*1.98,k===1?0:PI)
    streamer(side.at(0,y+.39,0),l,min(1.24,1.18*r),2.91)
    side.box('oak',heart,0,y+.32,-.19,.21,.19,.47)
   }
   // Two crooked limbs meet above the rail.
   const branch=run(8,t=>[f*(x*(1-t)-.32*t),y+1.36+4.19*sin(t*1.46),.45+f*.19+.73*t])
   b.tube('bark',bark,branch,t=>.31-.22*t,8)
   b.tube('oak',sap,branch.map(([x,y,z])=>[x,y-.28,z+.11]),.082,6)
   b.tube('bark',bark,[[f*x,y-.04,-1.1],[f*x*.77,y+.21,-1.46],[0,y+.48,-1.66]],.21,7)
   b.beam('oak',heart,[f*(x-.31),y-.72,-1.63],[f*(x-.31),y-.72,1.63],.26)
   for(let i=0;i<4;i++){
    const u=(i+.5)/4,z=1.19-.13*i
    b.tube('bark',bark,[[f*x,2.35,z],[f*(x-r*.15),1.06,z+.17],[f*(x+r*(u-.5)),.32,z+.51],[f*(x+r*(u-.5)*1.7),-.08,z+.87]],t=>.21-.13*t,6)
   }
  }else for(const k of sides){
   m.tube('bark',bark,[[.03,2.37,k*.94],[.1,1.2,k*1.38],[r*f*.47,.28,k*1.52],[r*f*.9,-.06,k*1.78]],t=>.35-.26*t,7)
  }
  walk(b.at(0,0,1.69*f),2*x,y+1.32,y+1.03,.34,stage)
 }
}

export function wall(b,p,l,stage){
 if(stage===2)return
 const n=Math.ceil(p.w/1.39),bay=p.w/n,rng=streetRandom(p.seed)
 for(let i=0;i<n;i++){
  const x=(i+.5-n/2)*bay,h=p.h*(.91+.28*rng()),z=(rng()-.5)*.42
  if(i%6===2)pine(b.at(x,0,z),p.seed+i,h+13,.89,5,13,stage)
  if(!stage){
   b.facets('bark',bark,x,-.28,z,bay*.73,h+.28,bay*.49,6,false)
   b.facets('oak',sap,x,h,z,bay*.49,1.8,0,6,false)
  }else for(const f of sides){
   const m=b.at(x,0,p.d*f*.41)
   m.tube('bark',bark,[[-.48,0,0],[.26,h*.43,-z],[-.21,h*.74,.03],[.65,h+.53,-z]],t=>.27-.19*t,5)
   m.beam('oak',heart,[-bay*.56,p.h*.68,0],[bay*.56,p.h*.68,0],.28)
  }
 }
}

// A ring of rooms in the fork of the tree, each with a separate
// pointed hood. The shingles turn up where two valleys meet.
function ring(b,r,y,stage,l,upper=false){
 const n=10,h=r*.79,outer=r*1.29,inner=r*.79
 if(!stage){
  b.facets('oak',heart,0,y-.42,0,r,.42,outer,n)
  b.facets('oak',l.wash,0,y,0,inner,h,inner,n,false)
  const point=(i,t)=>{
   const a=tau*(i-1)/(2*n),u=i%2,R=r*(.08+1.42*(1-t)**1.62+.15*u*(1-t))
   return [R*sin(a),y+h+r*(t*1.56+.27*u*(1-t)+.07),R*cos(a)]
  }
  for(let i=0;i<2*n;i++)for(const [a,c] of [[0,.24],[.24,.57],[.57,1]]){
   const q=[point(i,a),point(i+1,a),point(i+1,c),point(i,c)]
   b.face('slate',i%2?l.tile:l.roof,...q,.81)
   b.face('oak',heart,...q.reverse())
  }
  return
 }
 for(let i=0;i<n;i++){
  const m=b.at(0,y,0,tau*i/n),z=outer*cos(PI/n),x=outer*sin(PI/n)
  lancet(m,0,.19,inner*cos(PI/n)+.01,min(1.21,r*.34),h-.38,i%3!==1,stage)
  if(stage===2){
   if(upper)m.tube('oak',heart,[[x*.42,-2.08,r*.32],[x*.58,-1.37,r*.58],[x*.84,-.73,r*.82],[x,-.14,z]],t=>.19-.08*t,5)
   for(const f of sides)m.beam('oak',sap,[x,h-.88,z],[x+f*x*.5,h+r*.35,z],.106)
   for(const f of sides)m.beam('oak',heart,[f*x,.14,z],[0,1.06,z],.09)
   continue
  }
  m.box('oak',heart,x,0,z,.154,h+r*.19,.154)
  m.beam('oak',sap,[-x,1.06,z],[x,1.06,z],.113)
  if(i%3===0){
   m.beam('brass',bronze,[x,h-.21,z],[x,h-.21,z+.35],.062)
   pod(m,x,h-.21,z+.35,1.61,2.41)
  }
 }
}

export function tower(b,r,h,style,l,stage,foot=min(-.5,-b.y-1.6)){
 const y=h-r*.56
 if(stage<2){
  const m=b.at(0,foot,0)
  pine(m,floor(137*b.x+71*b.z),h+17+r*1.74-foot,r*.67,2.09*r,22,stage)
 }
 if(stage===1)roots(b,r,y,foot,9)
 ring(b,r,y,stage,l)
}

export function monument(b,p,l,stage){
 const q=greatHall(l.port.id,l.port.kind,p.landmark),{w,d,h,X,Z,t,door,id}=q
 const m=b.at(q.x,0,0),D=d/2,side=w/2-X,rise=q.rise*1.47
 roof(m,w,d,h,rise,l.roof,l.wash,stage,0,1.65,true)
 if(!stage){
  m.box('oak',l.wash,0,0,-D+t/2,w,h,t,.49)
  for(const f of sides){
   m.box('oak',l.wash,f*(X+side/2),0,0,side,h,2*Z,.52)
   m.box('oak',l.wash,f*(door+w)/4,0,D-t/2,(w-door)/2,h,t,.52)
  }
  m.box('oak',l.wash,0,3.95,D-t/2,door,h-3.95,t,.52)
  m.box('oak',heart,0,-.09,0,w,.098,d)
  if(!q.open)m.box('oak',heart,0,q.H+.3,0,w,.22,d)
 }else{
  portal(m,l,d,stage)
  for(let i=0;i<4;i++){
   const a=m.at(0,0,0,i*PI/2).at(0,0,i%2?w/2:D)
   const len=i%2?d:w,n=2*floor(len/4.8)
   for(let j=0;j<n;j++){
    const x=len*((j+.5)/n-.5)
    if(i||abs(x)>2.41)lancet(a,x,1.58,.025,1.52,h-2.63,j%3!==1,stage,true)
    if(stage===1&&(i||j!==n/2))a.box('oak',heart,len*(j/n-.5),0,0,.38,h,.46)
   }
   if(stage===1)a.box('oak',heart,0,h-.27,0,len+.53,.38,.49)
  }
  const face=m.at(0,0,D)
  lancet(face,0,h+.48,.19,1.76,rise*.53,true,stage,true)
  if(stage===1){
   for(const f of sides){
    face.tube('oak',heart,[[2.32*f,.09,.31],[2.32*f,3.48,.31],[1.91*f,4.85,.31],[0,6.95,.31]],.237,8)
    streamer(face.at(3*f,h-.41,.51),l,1.38,4.91)
    face.tube('brass',bronze,[[2.32*f,4.36,.11],[2.49*f,4.87,.58],[2.5*f,4.67,.91]],.054,6)
    pod(face,2.5*f,4.67,.91,2.31,4)
    if(q.towers.length>1)face.tube('oak',heart,[[2.91*f,.12,.18],[2.96*f,h-2.3,.24],[3.46*f,h-1.22,.57],[4.6*f,h-.68,1.95]],.201,7)
    if(q.towers.length>1)face.tube('oak',sap,[[2.84*f,1.25,.31],[2.87*f,h-2.34,.41],[2.04*f,h-1.1,1.43],[1.37*f,h-.82,2]],.119,6)
    for(const z of [D,-D]){
     const a=m.at(0,0,z,z>0?0:PI)
     a.tube('oak',heart,[[f*(w/2-.21),h,.23],[f*w*.28,h+rise*.21,.23],[f*w*.14,h+rise*.52,.23],[0,h+rise,.23]],.195,7)
     a.box('oak',l.dye,f*w*.142,h,.076,.21,rise*.53,.21)
    }
   }
  }
 }
 for(const [i,[x,z,r]] of q.towers.entries()){
  const a=b.at(x,0,z),old=!i,tall=id==='pine',y=old?11:8
  if(stage<2){
   pine(a,p.seed+i*71,old?(tall?54:42):29,r*.78,old?(tall?15:12):7,old?38:21,stage)
   if(id==='oak')for(const k of sides)pine(m.at(k*3.7,7.45,k===1?2.9:-2.3),p.seed+271*k,16,.39,4.1,12,stage)
   if(!stage&&id==='oak')a.box('oak',heart,0,12.62,4,.86,.77,4.1)
  }
  if(stage===1)roots(a,r,y,-.32,10)
  ring(a,r,y,stage,l)
  if(old&&tall)ring(a.at(0,0,0,.32),r*.81,y+9,stage,l,true)
 }
 if(stage&&q.towers.length>1){
  const a=q.towers[0],c=q.towers.at(-1)
  // A raised walk across the front of the hall and a return to
  // each watch tree. Even the lowest tread clears the great doors.
  const z=D+2.36
  walk(b.at((a[0]+c[0])/2,0,z),abs(c[0]-a[0]),h-.41,h-.41,.35,stage)
  for(const v of [a,c]){
   const [x,u,r]=v,L=z-u-r*.97
   walk(b.at(x,0,z-L/2,PI/2),L,h-.41,v===a?11:8,.22,stage)
   if(stage===1){
    b.box('oak',heart,x,h-.71,z,1.77,.34,1.78)
    b.tube('oak',heart,[[x,2,u+r*.8],[x,4,u+r],[x,h-1.64,z-1.75],[x,h-.54,z]],.24,7)
   }
  }
 }
}
