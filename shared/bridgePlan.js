// Distances along a deck are measured from the first surveyed bank. The
// drawings and the collision shapes take their bearings from the same pegs.
const {hypot,atan2,cos,sin,min,max,ceil,abs}=Math
export function bridgePlan(o){
 const S=[0]
 for(let i=1;i<o.p.length;i++)S.push(S[i-1]+hypot(o.p[i][0]-o.p[i-1][0],o.p[i][2]-o.p[i-1][2]))
 const air=min(...o.p.map(p=>p[1]))-o.level
 if(o.road===64&&o.long>100){
  const mid=o.long/2
  return {S,kind:'bascule',piers:[9,mid-17,mid+17,o.long-9],depth:.68}
 }
 const kind=o.road===44&&o.long>19&&o.long<21?'covered'
  :o.road===39&&o.long>23&&o.long<25?'pony'
  :o.long>=40&&(air>=4||o.long>=48)?'through'
  :o.long>=15&&air>=3?'arch'
  :o.long>=10?'king':o.long<7.9?'culvert':'timber'
 const bays=ceil(o.long/(kind==='arch'?36:15))
 if(kind==='arch'||kind==='culvert'||kind==='king'||kind==='covered'||kind==='pony'){
  const piers=Array.from({length:bays-1},(_,i)=>(i+1)*o.long/bays)
  return {S,kind,piers,depth:kind==='arch'||kind==='culvert'?.62:.54,rise:min(air-.75,4.8)}
 }
 const inset=min(air>=7?14:9,o.long*.24)
 return {S,kind,piers:kind==='through'?[inset,...(o.long>85?[o.long/2]:[]),o.long-inset]:[],depth:kind==='through'?.68:.55}
}
export function bridgePoint(o,d,u=0,h=0){
 const {S}=o
 let i=1
 while(i<S.length-1&&S[i]<d)i++
 const p=o.p[i-1],q=o.p[i],t=(d-S[i-1])/(S[i]-S[i-1]),a=atan2(q[0]-p[0],q[2]-p[2])
 return {x:p[0]+(q[0]-p[0])*t+cos(a)*u,y:p[1]+(q[1]-p[1])*t+h,z:p[2]+(q[2]-p[2])*t-sin(a)*u,a}
}

// The West Arm keeper closes the gates in time for the slowest walker
// to cross. All clients and the server read the same three-hour cycle.
export function opening(time){
 const t=(time%300+300)%300
 const move=(at,d)=>{const k=max(0,min(1,(t-at)/d));return k*k*(3-2*k)}
 return {gate:move(100,5)-move(245,5),exit:move(160,5)-move(245,5),lift:move(170,12)-move(232,12),blocked:t>=100&&t<250}
}
// Tie the transient clock to this particular province, including its
// waterfront. No bridge state goes into a save or the network protocol.
const clocks=new WeakMap()
export function bridgeClock(w){
 if(!w?.province)return
 clocks.set(w.province,w)
 if(w.province.builds)clocks.set(w.province.builds,w)
}
export const bridgeTime=land=>clocks.get(land)?.time??0

export function liftRoom(o,d,dir,time){
 if(o?.kind!=='bascule'||!opening(time).blocked)return Infinity
 const distance=dir*(o.piers[dir>0?1:2]-d)-5
 // Anyone already between the gates has time to get off the deck.
 return distance>=0?distance:Infinity
}
// Vertical distance from the road surface to the curved underside.
export const archSoffit=(o,t)=>-o.depth-o.rise*(1-Math.sqrt(max(0,4*t*(1-t))))

// Each piece is an oriented box in the same convention as a town pier.
// Carry the underside as well. A low boat can pass where a mast cannot.
export function obstacles(o){
 const boxes=[]
 function piece(d,w,half,clearance){
  const {x,y,z,a}=bridgePoint(o,d)
  boxes.push({x,z,w,d:half,a:-a,material:'bridge',top:y-o.depth,clearance})
 }
 for(const d of o.piers){
  piece(d,o.w/2+.35,1.04)
  piece(d,o.w/2+1.03,.55)
 }
 if(o.kind==='bascule'){
  const q=bridgePoint(o,o.piers[1]-7,o.w/2+2.5)
  boxes.push({x:q.x,z:q.z,top:q.y+3.95,w:1.35,d:1.75,a:-q.a,material:'bridge'})
 }
 const count=ceil(o.long/2)
 for(let i=0;i<count;i++){
  const s=(i+.5)*o.long/count,at=bridgePoint(o,s)
  const t=s/o.long*(o.piers.length+1)%1
  const h=at.y-o.level+(o.kind==='arch'||o.kind==='culvert'?archSoffit(o,t):-o.depth)
  piece(s,o.w/2+.15,o.long/count/2,h)
  if(o.kind==='bascule'&&abs(s-o.long/2)<17)boxes.at(-1).leaf=17-abs(s-o.long/2)
 }
 return boxes
}
