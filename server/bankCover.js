import {roomForAnimal,perchHeight} from '../shared/wildlife.js'
import {reserveAt} from '../shared/reserves.js'

const {sin,cos,max,min,PI,abs}=Math
const paths=new WeakMap()
// Find a continuous slope down to cover. Keep the return route off
// the wire. On an inland log the animal still uses its land escape.
function bank(game,e,h){
 const {t,w}=game, frog=e.kind==='frog'
 let best
 const start=Math.atan2(e.x-e.awayX,e.awayZ-e.z)
 for(let k=0;k<16;k++){
  const yaw=start+(k%2?-1:1)*Math.ceil(k/2)*PI/8
  let y=e.y
  for(let j=1;j<=14;j++){
   const d=j*.38,x=e.x+sin(yaw)*d,z=e.z-cos(yaw)*d,bed=perchHeight(t,h,x,z)
   if(abs(y-bed)>.32||bed>e.y+.14||reserveAt(x,z)||!roomForAnimal(game.buildsAt?.(x,z)||w.builds,x,z))break
   y=bed
   if(bed>-.24)continue
   const score=d+.12*k
   if(!best||best.score>score)best={score,yaw,d,x:e.x,z:e.z,at:w.time,run:d/(frog?2.65:1.1),hold:frog?5:11}
   break
  }
 }
 return best
}
export function takeCover(game,e,h){
 const now=game.w.time
 let p=paths.get(e)
 if(!p){
  if(!(e.flee>now)||e.settle>now)return false
  p=bank(game,e,h)
  if(!p){e.settle=now+6;return false}
  paths.set(e,p)
 }
 const t=now-p.at,back=t>p.run+p.hold
 const u=min(1,max(0,back?1-(t-p.run-p.hold)/(2*p.run):t/p.run))
 const along=u*p.d
 e.yaw=p.yaw+(back?PI:0)
 e.x=p.x+sin(p.yaw)*along;e.z=p.z-cos(p.yaw)*along
 const y=perchHeight(game.t,h,e.x,e.z)
 e.y=max(-.62,y)
 e.speed=u>=1?0:p.d/p.run*(back?.5:1)
 e.submerged=y<-.12;e.dip=true;e.flee=0
 e.phase=y<-.12?'below':y<0?back?'rise':'dive':'bank'
 if(back&&!u){
  paths.delete(e);delete e.dip;delete e.phase;delete e.submerged
  e.settle=now+3
 }
 return true
}
