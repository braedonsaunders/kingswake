// Shared rail spline, mine cart pose, and winch lift helpers for server & client.
const {hypot,atan2,asin,min,max,sin,cos}=Math
const curves=new WeakMap()

export function railCurve(rail){
 if(curves.has(rail))return curves.get(rail)
 const pts=rail.path,cum=[0],segs=[]
 let len=0
 for(let i=1;i<pts.length;i++){
  const [ax,ay,az]=pts[i-1],[bx,by,bz]=pts[i]
  const dx=bx-ax,dy=by-ay,dz=bz-az,d=hypot(dx,dy,dz)||1e-4
  segs.push({ax,ay,az,dx,dy,dz,d,s0:len,s1:len+d,tx:dx/d,ty:dy/d,tz:dz/d})
  len+=d;cum.push(len)
 }
 function at(s){
  const cs=max(0,min(len,s))
  let seg=segs[segs.length-1]
  for(let i=0;i<segs.length;i++)if(cs<=segs[i].s1||i===segs.length-1){seg=segs[i];break}
  const u=max(0,min(1,(cs-seg.s0)/seg.d))
  // Smooth tangent across corners so the cart pitches and yaws cleanly.
  const x=seg.ax+seg.dx*u,y=seg.ay+seg.dy*u,z=seg.az+seg.dz*u
  const ahead=sampleRaw(min(len,cs+1.1)),behind=sampleRaw(max(0,cs-1.1))
  const vx=ahead.x-behind.x,vy=ahead.y-behind.y,vz=ahead.z-behind.z
  const vl=hypot(vx,vy,vz)||1
  const tx=vx/vl,ty=vy/vl,tz=vz/vl
  const horiz=hypot(tx,tz)||1e-4
  return {x,y,z,tx,ty,tz,yaw:atan2(tx,-tz),pitch:asin(max(-1,min(1,ty))),grade:ty,s:cs,len,horiz}
 }
 function sampleRaw(cs){
  for(let i=0;i<segs.length;i++){
   const g=segs[i]
   if(cs<=g.s1||i===segs.length-1){
    const u=max(0,min(1,(cs-g.s0)/g.d))
    return {x:g.ax+g.dx*u,y:g.ay+g.dy*u,z:g.az+g.dz*u}
   }
  }
  const p=pts[0];return {x:p[0],y:p[1],z:p[2]}
 }
 const out={len,segs,at}
 curves.set(rail,out)
 return out
}

export function cartPose(c,rail,st){
 const curve=railCurve(rail)
 const rec=st?.carts?.[rail.id]
 const s=rec?.s??rail.cart?.at??1.5
 const p=curve.at(s)
 // Seat 0 (driver / brake) sits forward; seat 1 (passenger) sits behind.
 const fOff=.34,bOff=-.46
 const seat=(off)=>({
  x:c.x+p.x+p.tx*off,
  y:c.y+p.y+p.ty*off+.34,
  z:c.z+p.z+p.tz*off
 })
 return {
  x:c.x+p.x,y:c.y+p.y,z:c.z+p.z,
  lx:p.x,ly:p.y,lz:p.z,
  tx:p.tx,ty:p.ty,tz:p.tz,
  yaw:p.yaw,pitch:p.pitch,grade:p.grade,
  s:p.s,len:p.len,
  v:rec?.v||0,brake:!!rec?.brake,
  riders:rec?.riders||[0,0],
  seats:[seat(fOff),seat(bOff)]
 }
}

// The flared lip is 1.24 by 2.26 m. Allow a shoulder beside it, even on a bend.
export function cartDepth(pose,x,y,z){
 if(Math.abs(y-pose.y)>1.35)return -1
 const dx=x-pose.x,dz=z-pose.z,len=hypot(pose.tx,pose.tz)||1
 return min(.86-Math.abs(dx*pose.tz-dz*pose.tx)/len,1.37-Math.abs(dx*pose.tx+dz*pose.tz)/len)
}

export function liftLevels(lift){
 const list=[lift.y0,...(lift.stops||[]),lift.y1]
 return [...new Set(list)].sort((a,b)=>a-b)
}

export function liftY(lift,st){
 const rec=st?.lifts?.[lift.id]
 if(rec&&Number.isFinite(rec.y))return rec.y
 return lift.start??lift.y1
}
