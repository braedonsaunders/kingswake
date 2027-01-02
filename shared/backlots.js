// A strip starts at the surveyed back wall. Its sides follow the two
// jamb lines, with a gap beside the house and another way out at the end.
// Coordinates here are metres across the wall and metres *behind* it.
import {lotCleared,lotCuts,lotExcluded,groveRevision,lotsNear,lotsAround,lotAt} from './lots.js'
import {siteCleared} from './sites.js'
import {district} from './streets.js'
import {districtAt} from './lotDistricts.js'
import {wardReserved} from './anchorWards.js'
import {track} from './roads.js'
import {courtMap} from './courtMap.js'
import {courtPath,fillCourt,parcel} from './workCourts.js'
import {reserveAt} from './reserves.js'

const {min,max,abs,floor,ceil}=Math
const length=34
// Keep the approaches to the forest ports and narrow headlands wooded.
const wooded=new Set(['bell','oak','pine','white','ash','rook','tarn'])
export const rearWard=q=>q.tier>=2&&q.city&&!wooded.has(q.city)
const width=q=>q.w/2-.51
export function behind(q,u,t){
 const c=q.cosYaw,s=q.sinYaw,v=q.d/2+t
 return {x:q.x+c*u-s*v,z:q.z-s*u-c*v}
}

// Grow two strips at the same rate. On each of the four separating axes
// find when their projections first meet. The last such time is the limit
// on BOTH owners, even round an oblique corner. Never depend on sheet order.
function limit(q,w,c,s,x,z,p){
 const C=p.cosYaw,S=p.sinYaw,a=p.x-S*p.d/2-x,b=p.z-C*p.d/2-z
 const W=width(p),along=c*C+s*S,cross=s*C-c*S
 function meet(d,r,speed){
  if(d<=r)return 0
  return speed>0?(d-r)/speed:Infinity
 }
 function axes(u,v,w,W,k){
  return max(meet(abs(u),w+abs(along)*W,u>0?-k:k),
   meet(v,abs(k)*W,1-min(0,along)),meet(-v,abs(k)*W,max(0,along)))
 }
 return max(axes(a*c-b*s,-a*s-b*c,w,W,cross),
  axes(-a*C+b*S,a*S+b*C,W,w,-cross))
}

function measure(q){
 const {x,z}=behind(q,0,0),c=q.cosYaw,s=q.sinYaw,w=width(q)
 let end=lotsAround(x,z,64)>2?length:8
 for(const p of lotsNear(x,z,2*length+12)){
  if(p.id===q.id||!rearWard(p))continue
  end=min(end,limit(q,w,c,s,x,z,p)-.75)
  if(end<4.5)return 0
 }
 // Circles covering the full width include the actual long walks to
 // second-row doors, even when the door itself is in another block.
 const n=ceil(w/1.32),step=2.3
 let last=0
 for(let t=4;t+.65<=end;t+=step){
  for(let i=0;i<n;i++){
   const u=w*((2*i+1)/n-1),a=x+c*u-s*t,b=z-s*u-c*t
   if(lotCleared(a,b,1.91)||track(a,b,5.9)||wardReserved(a,b,2.3)||
    lotExcluded(a,b,2)||reserveAt(a,b)||siteCleared(a,b,2))return last
  }
  last=t+.65
 }
 return last
}
function layout(q){
 const end=measure(q)
 if(!end)return null
 const {seed}=q,w=width(q),sign=seed&1?1:-1
 const trade=['workshop','warehouse','smithy','stable','inn'].includes(q.kind)
 const paved=q.tier===3&&(trade||end<8||q.seat||seed%8===0)
 const ward=districtAt(q.x,q.z)?.name
 const local=ward==='The Dye Vats'||ward==='The Wool Green'?'linen':
  ward==='The Carters'||ward==='Tanners’ Bank'?'work':ward==='The High Steps'?'greens':null
 const kind=trade?'work':end>19&&seed%3?'orchard':paved?'court':local&&seed%2?local:
  ['greens','linen','hens','greens','orchard','work'][(seed>>>6)%6]
 const items=[]
 function put(type,u,t,W,D,h){
  items.push({type,u,t,w:W,d:D,h,...behind(q,u,t)})
 }
 // End the fence short of the back lane. On the longest strips the
 // last trees share an unfenced grazing green with the next household.
 const edge=min(end,14+seed%6)
 const stone=paved||q.people==='dwarf'||seed%7===0
 function fence(u,t,depth){
  const N=ceil(depth/3.4),d=depth/N
  for(let i=0;i<N;i++)put(stone?'wall':'rail',u,t+d*(i+.5),stone?.32:.15,d,stone?1.04:1.14)
 }
 fence(sign*w,3,edge-3)
 if(edge>8&&seed%4===0)fence(-sign*w,4,edge-5)
 const side=max(w-1.25,1.2)
 if(end>6){
  if(w>2.42&&(kind==='work'||kind==='hens'||end>10&&seed%4===1)){
   const type=kind==='hens'?'run':kind==='work'?'shed':'privy'
   put(type,sign*side,4.9,type==='privy'?1.35:2,2.2,type==='privy'?2.55:2.94)
  }else if(w>2.2&&(kind==='court'||seed%11===0))put('well',sign*side,4.7,1.53,1.53,1.03)
  else if(kind==='linen'){
   for(const k of [-1,1])put('pole',k*(w-.46),4.75,.12,.12,2.38)
  }else if(kind==='orchard')put('apple',sign*side,4.7,.34,.34,2.62)
  else put('logs',sign*(w-.75),4.73,.86,2.18,1.07)
 }
 if(end>9&&kind==='work')put('logs',sign*(w-.75),7.85,.86,2.18,1.07)
 if(kind==='greens'||kind==='hens'||kind==='linen'&&end>10){
  for(let t=kind==='linen'?6.6:4;t<min(15,end)-.55;t+=1.36)
   put('bed',-sign*(w+.64)/2,t,w-.91,.89,0)
 }
 for(let t=kind==='orchard'?9:16;t<end-1.2;t+=4.8){
  put('apple',-sign*side,t,.34,.34,2.62)
  if(w>3.1&&kind==='orchard')put('apple',sign*side,t+.65,.34,.34,2.62)
 }
 return {kind,w,end,edge,paved:!!paved,items}
}

// Cache only immutable horizontal plans. Height is read from the same
// live survey for the mason and for footsteps, including after a thaw.
const common={},states=new WeakMap()
function current(){
 const key=lotCuts()||common
 let state=states.get(key)
 if(state?.revision!==groveRevision){
  state={revision:groveRevision,plans:new WeakMap(),courts:new WeakMap(),cells:new Map(),greens:new Map()}
  states.set(key,state)
 }
 return state
}
function strip(q){
 if(!rearWard(q))return null
 const {plans}=current()
 if(!plans.has(q))plans.set(q,layout(q))
 return plans.get(q)
}

// Where a green is surrounded on at least three sides, plant a short
// double row parallel to its nearest frontage. Adjacent owners share it
// once, even when their houses are loaded in opposite orders.
const pitch=23
function green(i,j){
 const {greens}=current(),k=i+j*65536
 if(greens.has(k))return greens.get(k)
 if(greens.size>16384)greens.clear()
 greens.set(k,null)
 const x=(i+.5)*pitch,z=(j+.5)*pitch
 if(lotAt(x,z,13)||track(x,z,6)||lotsAround(x,z,66)<3)return null
 const neighbours=lotsNear(x,z,46)
 let q,dist=33**2
 for(const a of neighbours){
  const r=(a.x-x)**2+(a.z-z)**2
  if(rearWard(a)&&(r<dist||r===dist&&a.id<q?.id)){q=a;dist=r}
 }
 if(!q)return null
 const c=q.cosYaw,s=q.sinYaw,items=[]
 const shift=(q.seed%5)-2
 for(const h of [-1,0,1])for(const f of [-1,1]){
  if(h===1&&q.seed%3===0)continue
  const dx=2.73*f+shift,dz=5.7*h
  const X=x+dx*c+dz*s,Z=z-dx*s+dz*c
  if(lotCleared(X,Z,2.4)||lotExcluded(X,Z,2.5)||wardReserved(X,Z,3)||
    reserveAt(X,Z)||siteCleared(X,Z,2.5)||track(X,Z,6)||lotsAround(X,Z,64)<3)continue
  if(neighbours.some(a=>{
   const u=X-a.x,v=Z-a.z,t=-a.sinYaw*u-a.cosYaw*v-a.d/2
   return t>=0&&t<=length+3&&abs(a.cosYaw*u-a.sinYaw*v)<a.w/2+2.5&&t<=(strip(a)?.end||0)+3
  }))continue
  items.push({x:X,z:Z,u:(X-q.x)*c-(Z-q.z)*s,t:-(X-q.x)*s-(Z-q.z)*c-q.d/2,type:'apple',w:.34,d:.34,h:2.62,common:true})
 }
 if(items.length<2)return null
 const result={owner:q.id,items}
 greens.set(k,result)
 return result
}
export function houseStrip(q){
 if(!rearWard(q))return null
 const p=strip(q)
 if(p?.finished)return p
 let out=p
 for(let i=ceil((q.x-33)/pitch-.5);i<=(q.x+33)/pitch-.5;i++)
  for(let j=ceil((q.z-33)/pitch-.5);j<=(q.z+33)/pitch-.5;j++){
   const g=green(i,j)
   if(g?.owner!==q.id)continue
   out??={kind:'common',w:0,end:0,items:[]}
   out.items.push(...g.items)
  }
 if(out)out.finished=true
 current().plans.set(q,out)
 return out
}

export function backlot(q){
 const codes=courtMap[q.id]
 if(!codes)return houseStrip(q)
 const {courts}=current()
 if(courts.has(q))return courts.get(q)
 const base=houseStrip(q),items=base?base.items.slice():[],parcels=[]
 for(const code of codes){
  const c=parcel(q,code)
  if(lotExcluded(c.x,c.z,c.size+2.5))continue
  if(c.walk)c.path=courtPath(q,c)
  parcels.push(c)
  fillCourt(q,c,items)
 }
 const out=parcels.length?{kind:'common',w:0,end:0,...base,items,parcels}:base
 courts.set(q,out)
 return out
}

function harbour(land,q){
 const port=land.nearest?.(q.x,q.z)
 if(!port?.id||Math.hypot(q.x-port.landX,q.z-port.landZ)>(port.kind==='capital'?520:285))return null
 return district(land,port)
}
function dry(land,p,y,town){
 return y>(land.still?.(p.x,p.z)??0)+.35&&(!town||
  !town.blocked(p.x,p.z)&&!town.reserved(p.x,p.z)&&!town.yard(p.x,p.z))
}
// Stop the walk at the near bank, even if a patch on the far side
// would stand above water. The household has no bridge at the back.
export function yardEnd(chart,q,end){
 const land=chart.source||chart,town=harbour(land,q)
 if(!end)return 0
 let previous
 for(let t=0;t<=end+.5;t++){
  const p=behind(q,0,t)
  const y=land.height(p.x,p.z)
  if(!dry(land,p,y,town)||t&&abs(y-previous)>.65)return max(0,t-1)
  previous=y
 }
 return end
}
export function yardHeight(chart,q,o,end){
 if(!o.common&&o.t+o.d/2>(end??yardEnd(chart,q,o.t+o.d/2))+.01)return null
 const land=chart.source||chart,town=harbour(land,q),y=land.height(o.x,o.z)
 if(!dry(land,o,y,town))return null
 if(o.type==='rail'||o.type==='wall'){
  const a=behind(q,o.u,o.t-o.d/2),b=behind(q,o.u,o.t+o.d/2)
  const start=land.height(a.x,a.z),end=land.height(b.x,b.z)
  if(!dry(land,a,start,town)||!dry(land,b,end,town)||abs(start-end)>1||abs((start+end)/2-y)>.25)return null
  if(o.type==='wall')for(const i of [-1,1])for(const j of [-1,1]){
   const p=behind(q,o.u+.16*i,o.t+o.d*j/2)
   const v=land.height(p.x,p.z)
   if(!dry(land,p,v,town)||abs(v-(j>0?end:start))>.47)return null
  }
  for(const f of [-.25,.25]){
   const p=behind(q,o.u,o.t+o.d*f)
   const v=land.height(p.x,p.z)
   if(!dry(land,p,v,town)||abs(v-(start+end)/2-f*(end-start))>.32)return null
  }
  return {y,start,end}
 }
 if(o.w>.5){
  for(const i of [-1,1])for(const j of [-1,1]){
   const p=behind(q,o.u+i*o.w/2,o.t+j*o.d/2),v=land.height(p.x,p.z)
   if(!dry(land,p,v,town)||abs(v-y)>.4)return null
  }
 }
 return {y}
}

function cell(i,j){
 const {cells}=current(),key=i+j*65536
 if(cells.has(key))return cells.get(key)
 const x=i*24+12,z=j*24+12,list=[],plots=[]
 // A wide green belongs to its nearest house. A close frontage
 // rules out a distant owner even across the corner of this cell.
 const local=lotAt(x,z,10)
 for(const q of lotsNear(x,z,local?.city&&local.tier>=2?length+26:95)){
  const plot=backlot(q)
  if(!plot)continue
  plots.push({q,plot})
  for(const o of plot.items)if(o.h&&abs(o.x-x)<16&&abs(o.z-z)<16)
   list.push({q,o,c:q.cosYaw,s:q.sinYaw})
 }
 if(cells.size>2048)cells.clear()
 const result={list,plots}
 cells.set(key,result)
 return result
}
// Keep roots, loose stones and low boughs out of the walks as well
// as the boxes that stop feet. Wild slopes between towns stay intact.
export function yardClearance(x,z,pad=0){
 const ward=districtAt(x,z)
 if(!ward||!lotAt(x,z,71+pad))return false
 for(const {q,plot} of cell(floor(x/24),floor(z/24)).plots){
  const a=x-q.x,b=z-q.z,t=-q.sinYaw*a-q.cosYaw*b-q.d/2
  if(plot.end&&t>=-pad&&t<=plot.end+pad&&abs(q.cosYaw*a-q.sinYaw*b)<plot.w+pad+.85)return true
  if(plot.parcels)for(const c of plot.parcels){
   if((x-c.x)**2+(z-c.z)**2<(pad+c.size*1.45+1)**2)return true
   if(!c.path)continue
   let a=q
   for(const b of c.path){
    const u=b.x-a.x,v=b.z-a.z
    const t=max(0,min(1,((x-a.x)*u+(z-a.z)*v)/(u*u+v*v||1)))
    if((x-a.x-u*t)**2+(z-a.z-v*t)**2<(pad+1.2)**2)return true
    a=b
   }
  }
  for(const o of plot.items)if(o.common&&(x-o.x)**2+(z-o.z)**2<(pad+2.3)**2)return true
 }
 return false
}
// A straight segment stays inside the rectangle of its two ends.
// Use the very same buckets as the narrow collision check.
export function yardAlong(a,b){
 const i=floor(a.x/24),j=floor(a.z/24),u=floor(b.x/24),v=floor(b.z/24)
 for(let x=Math.min(i,u);x<=Math.max(i,u);x++)
  for(let z=Math.min(j,v);z<=Math.max(j,v);z++)if(cell(x,z).list.length)return true
 return false
}
export function yardBlocked(chart,x,y,z,pad,head){
 for(const {o,q,c,s} of cell(floor(x/24),floor(z/24)).list){
  const dx=x-o.x,dz=z-o.z,t=-s*dx-c*dz
  if(abs(c*dx-s*dz)>o.w/2+pad||abs(t)>o.d/2+pad)continue
  const ground=yardHeight(chart,q,o)
  if(!ground)continue
  const h=ground.start===undefined?ground.y:ground.start+(ground.end-ground.start)*(.5+t/o.d)
  if(y<h+o.h&&y+head>h-.25)return true
 }
 return false
}
