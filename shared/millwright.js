import {calendar,sinceDawn,daylightSpan,seasonAt} from './season.js'

export const mill={name:'The Millwright',kind:'beaver',gift:'raftwood',work:true,elder:true,x:-7820,z:1753,r:34,
 phases:['Running water','Under strain','A way out'],hint:'Open the far plug. Wedge it with a branch. Cut where the wood is splitting.'}
export const boatman={id:'boatman',name:'Venn',people:'vesk',as:'sailor',seed:9153,role:'boatman',voice:'vesk-m4',
 saved:true,friend:true,armed:false,walk:false,yield:false,size:1.04}
export const millWords={
 first:'Hear that? Three little ones. She’s trying to mend my boom. Every stick shuts them in a bit tighter.',
 water:'Pull the plug by the reeds. She’ll go to the sound. Keep it running, or wedge a branch in the gap.',
 cut:'Cut the brace that creaks. Mind the swing. Leave the middle one for a ramp.',
 home:'My boom’s gone. I’ll tell them I traded it for three beavers.'
}
const place=(x,z)=>({x:mill.x+x,z:mill.z+z})
export const witness=place(-3,-7),plug=place(17,-18),braces=[place(3,-5),place(11,-5),place(7,-5)]
export function millSeason(w,working){
 const t=sinceDawn(w.time,daylightSpan(seasonAt(w).cold))
 return calendar(w).month===6&&(working||t>2330||t<137)
}
export function millTask(s,p,t){
 if(!s?.here||s.home||!s.hands.includes(p.id))return
 const near=Math.hypot(p.x-plug.x,p.z-plug.z)<2.45,age=t-s.open
 const task=(op,label,at=plug,ready=true)=>({at,op,label,ready})
 if(s.swing)return task('clear','Step away from the spar',braces[s.turn],false)
 if(s.turn===3)return task('lower','Lower the ramp',braces[2])
 if(!s.open||age>(s.wedged?16:6.2))return task('pry','Pry out the plug')
 if(near&&age>4.5)return task('pry','Pull more brush loose')
 if(near&&!s.wedged)return task('wedge','Wedge a branch',plug,age>1.6)
 return task('cut',s.sawn?'Finish the cut':'Cut the creaking brace',braces[s.turn],t-s.away>3.4&&t>=(s.next||0))
}
// Both foot prediction and the authority use the same floating floor.
export const boards=18,raftTop=.23
export function raftFloor(rafts,x,z){
 if(rafts)for(const id in rafts){
  const b=rafts[id],dx=x-b.x,dz=z-b.z
  if(Math.abs(dx)>boards+1||Math.abs(dz)>boards+1)continue
  const at=dx*b.fx+dz*b.fz
  if(at>=0&&at<=boards&&Math.abs(dx*b.fz-dz*b.fx)<1.24)return raftTop
 }
 return -Infinity
}

const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// From the lodge to the leak. Keep feet outside the same moving bulk
// on the predicting and authoritative walks. A player can always back out.
export function millPose(s,t){
 const pull=s.open?smooth((t-s.away)/4):s.fell?1-smooth((t-s.fell)/4):0
 const back=s.home?smooth((t-s.home-9)/6):0
 const yaw=-.21-.9*Math.sin(Math.PI*pull)
 return {x:5+10*pull,z:-11-3.39*pull-16*back,yaw,moving:pull>.01&&pull<.99||back>.01&&back<.99}
}
export function millBlocked(w,p,q){
 const s=w.encounters?.millwright
 if(!s?.here||Math.abs(q.x-mill.x)>21||Math.abs(q.z-mill.z)>33)return false
 const b=millPose(s,w.time),c=Math.cos(b.yaw),a=Math.sin(b.yaw)
 const gap=o=>{
  const x=o.x-mill.x,z=o.z-mill.z,dx=x-b.x,dz=z-b.z
  return Math.min(((x-7)**2+z*z)/21,(dx*c-dz*a)**2/4+(dx*a+dz*c+.38)**2/12)
 }
 const next=gap(q)
 return next<1&&next<gap(p)
}
