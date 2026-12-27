// Directional felling is cooperative. A crew can share cuts, and the
// direction of the finishing stroke determines where the crown lands.
export const treeStrikes=n=>Math.max(4,Math.round(n.s*5))
export const rockStrikes=n=>Math.max(3,Math.round(n.s*4))
export const settleTime=2.1
export function fell(n,p,w,t){
 const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
 let len=2.35
 let x=n.x+dx*len,z=n.z+dz*len
 while(len>.35&&(Math.abs(x)>67||Math.abs(z)>67||t.height(x,z)>n.y+1.3)){
  len-=.25;x=n.x+dx*len;z=n.z+dz*len
 }
 const y=t.water(x,z)?0:t.height(x,z)
 return {id:n.id,at:w.time,dx,dz,x,y,z,hits:0,wood:6+(w.found?.oak?3:0)}
}
// The near end of the log can be split from the stump. A player on the
// other side can work the crown end. Aim at one of four points on the bole.
export function aimLog(w,p,t){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
 let best,score=Infinity
 for(const log of Object.values(w.logs||{})){
  if(Math.abs(log.y-p.y)>3)continue
  for(const d of [-1.82,-.6,.6,1.82]){
   const x=log.x+d*log.dx-p.x,z=log.z+d*log.dz-p.z
   const forward=x*s-z*c,side=Math.abs(x*c+z*s)
   if(forward<-.25||forward>4.85||side>.85+forward*.13)continue
   const value=forward*.4+side
   if(value>=score)continue
   const y=log.y+.3-(p.y+1.36)
   if(t.ray({x:p.x,y:p.y+1.36,z:p.z},{x,y,z},Math.hypot(x,y,z)-.7))continue
   score=value;best=log
  }
 }
 return best
}
