import {rapids} from './rapids.js'

// u is downstream to the south-west. v runs across the chute. Zero is the
// gazetteer mark. The riverbed and the level of the two pools stay unchanged.
export const kettles=rapids.find(r=>r.section)
const {SQRT1_2:k,sin,cos,abs,min,max,floor}=Math
export const inReach=(x,z)=>abs(x-kettles.x)<70&&abs(z-kettles.z)<70
export const riverPoint=(u,v)=>({x:kettles.x+(v-u)*k,z:kettles.z+(v+u)*k})
export function sectionAt(u){
 const rows=kettles.section,t=max(0,min(rows.length-1,(u+60)/4)),i=min(rows.length-2,floor(t))
 const lerp=j=>rows[i][j]+(rows[i+1][j]-rows[i][j])*(t-i)
 return {lo:lerp(0),mid:lerp(1),hi:lerp(2)}
}
// Staggered shelves leave the deep tongue clear. The current follows that
// bend even where it is not quite on the line of the valley.
export const ledges=[[-43,-1,.76],[-31,1,.9],[-18,-1,.64],[-6,1,1.39],[2,-1,1.12],[14,1,.92],[28,-1,.71],[39,1,.54]]
export function current(x,z){
 if(!inReach(x,z))return null
 const dx=x-kettles.x,dz=z-kettles.z,u=(dz-dx)*k,v=(dz+dx)*k
 if(abs(u)>=60)return null
 const {lo,mid,hi}=sectionAt(u),bank=min(v-lo,hi-v)
 if(bank<=0)return null
 const bend=(sectionAt(u+3).mid-sectionAt(u-3).mid)/6
 const speed=min(1,(60-abs(u))*.1,bank*.47)*(.74+min(.62,7/(hi-lo)))
 const across=bend-min(.48,max(-.48,(v-mid)*.12))
 return {x:k*(across-1)*speed,z:k*(across+1)*speed}
}
// Exposed bedrock, in the shallows only. Feet and the skiff's seven hull
// probes sample these same ellipses. No new barrier across deep water.
export const shelves=[]
for(const [u,side,rise] of ledges){
 for(let j=0;j<7;j++){
  const s=u-5+j*1.54,q=sectionAt(s)
  const r=.74+.78*sin(u+j*5)**2,h=rise*(.58+.57*sin(j*.82)**2)
  const v=(side>0?q.hi:q.lo)+side*(.16+.45*sin(u*.3+j*1.78))
  if(u===2&&(j===3||j===5))continue // the kettle slabs below occupy these two sites
  shelves.push({u:s,v,r,h})
 }
 // The dark nose of each shelf stands proud of the crest. Breakers
 // separate around it and reunite in its lee.
 const q=sectionAt(u),span=side>0?q.hi-q.mid:q.mid-q.lo
 const r=.9+.21*cos(u)
 shelves.push({u,v:q.mid+side*max(3.9,span-1.65),r,h:rise*1.28})
}
// Two potholes at the old carry. Their rims are walkable.
export const bowls=[{u:2,v:-3.6,r:1.46,h:1.29},{u:4.56,v:-3.2,r:1.11,h:.92}]
export function shelfHeight(x,z){
 const dx=x-kettles.x,dz=z-kettles.z,u=(dz-dx)*k,v=(dz+dx)*k
 let y=-Infinity
 for(const b of shelves){
  if(abs(b.u-u)>2.2||abs(b.v-v)>1.6)continue
  const d=(((b.u-u)/1.35)**2+(b.v-v)**2)/(b.r*b.r)
  if(d<1)y=max(y,(b.h+.25)*(1-d*d)-.25)
 }
 for(const b of bowls){
  const r=Math.hypot(u-b.u,v-b.v)/b.r
  if(r<1)y=max(y,b.h-.19*max(0,1-r*2)-max(0,r-.68)*b.h*3.4)
 }
 return y
}
