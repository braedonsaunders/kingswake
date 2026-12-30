import {hulls,muzzle,clamp} from './navy.js'
import {form,hullPlan,stowage} from './hullDeck.js'
import {weatherAt} from './skies.js'

const {abs,sin,cos,hypot,atan2,floor,round,min,max,PI}=Math
const distance=(a,b)=>hypot(a.x-b.x,a.z-b.z,a.y-b.y)
const plans=new Map()
// Each watch has a stretch of deck to look after, from a gun to a second
// station. Reserve the walk as well as the two ends. Then even a sudden
// call to the guns cannot send two people through each other on a stair.
export function watches(hull){
 if(plans.has(hull))return plans.get(hull)
 const d=hullPlan(hull),h=hulls[hull],{L,B,masts,guns}=h,f=form(hull),{stairs,run,half,width,quarter}=f
 const top=half*quarter,main=masts.reduce((a,b)=>a[1]>b[1]?a:b),mz=main[0]*L
 const grid=new Map(),cell=(x,z)=>round(x/.3)*256+round(z/.3)
 const {hole,w}=stowage(hull)
 function add(x,y,z,l){
  if(l===0&&abs(x)<w+.18&&abs(z-hole*L)<.46&&!h.open&&!h.house)return
  if(l===1&&abs(x)<.58&&abs(z-(L*.38+.6))<.72)return
  grid.set(cell(x,z),{x,y,z,l})
 }
 for(const p of d.spots)if(p.l===0||p.l===1)add(p.x,p.y,p.z,p.l)
 // The ordinary standing places stop at the bottom step and resume at
 // the landing. Fill in the treads using the same floors as a player.
 for(const {x} of stairs)for(let z=top-run-.15;z<top+.4;z+=.3){
  const p=d.floors(x,z,.26).find(q=>q[1]===.5)
  if(p)add(x,p[0],z,.5)
 }
 const spots=[...grid.values()],tracks=[]
 function clear(a,b){
  if(abs(a.y-b.y)>.45)return false
  // A diagonal between clear squares can still nick the corner of a gun.
  if(a.l===b.l&&a.l!==.5&&abs(a.x-b.x)>.02&&abs(a.z-b.z)>.02){
   if(!d.free(a.x,b.z,a.y)||!d.free(b.x,a.z,b.y))return false
  }
  for(let i=1;i<4;i++){
   const q=i/4,x=a.x+(b.x-a.x)*q,z=a.z+(b.z-a.z)*q,y=a.y+(b.y-a.y)*q,p=d.free(x,z,y)
   if(!p||abs(p[0]-y)>.16)return false
  }
  return true
 }
 const near=(x,z,l)=>{
  let best,score=Infinity
  for(const q of spots)if(q.l===l&&!q.taken){
   const n=(x-q.x)**2+(z-q.z)**2
   if(n<score){score=n;best=q}
  }
  return best
 }
 const directions=[-256,256,-1,1,255,257,-255,-257]
 let search=0
 function route(from,x,z,l){
  if(!from)return
  const stamp=++search,queue=[from]
  from.mark=stamp;from.back=null
  let best,score=Infinity
  for(let i=0;i<queue.length;i++){
   const a=queue[i],k=cell(a.x,a.z)
   const n=hypot(x-a.x,z-a.z)+(a.l===l?0:5)
   if(a.l!==.5&&n<score&&distance(a,from)>.82){score=n;best=a;if(n<.21)break}
   for(const u of directions){
    const b=grid.get(k+u)
    if(!b||b.taken||b.mark===stamp||!clear(a,b))continue
    b.mark=stamp;b.back=a;queue.push(b)
   }
  }
  if(!best)return
  const path=[]
  for(let p=best;p;p=p.back)path.unshift({x:p.x,y:p.y,z:p.z,l:p.l})
  return path
 }
 const count=min(9,floor(h.hands/2)+4)
 for(let i=0;i<count;i++){
  const side=i%2?-1:1,bank=side<0?'left':'right'
  // Start at the pair nearest the mainmast. The messenger comes
  // down the flight nearest the last gun.
  const index=clamp(round((mz/L-(h.fore||0))/(h.fore?.2:.53)*guns+(guns-1)/2),0,guns-1)
  const gun=[index,guns-1,0,floor(guns/2),1][i>>1]%guns
  const [gx,,gz]=muzzle(h,bank,gun),x=side*max(.4,abs(gx)-2.18)
  let a=near(x,gz,0),path
  if(i===2)path=route(a,-width(.72)+.78,L*.36,1)
  else if(i<2)path=route(a,side*(width(mz/half)-.72),mz+.38,0)
  else path=route(a,side*(B*.45-.45),gz+(i%3?1:-1)*L*.15,0)
  if(!path){
   // The smallest launches have room for only a few working parties.
   for(const q of spots)if(!q.taken&&q.l!==.5){
    path=route(q,-q.x,q.z+2,q.l)
    if(path)break
   }
  }
  if(!path)break
  let long=0
  for(const [j,p] of path.entries()){
   if(j)long+=distance(p,path[j-1])
   p.at=long
   for(const q of spots)if(abs(q.z-p.z)<.7&&distance(p,q)<.67)q.taken=true
  }
  const start=path[0],end=path.at(-1)
  tracks.push({path,long,bank,gun,gx,gz,mz,side,main,gunner:abs(start.z-gz)<.85&&abs(start.x-x)<.9,
   rail:width(end.z/half)-abs(end.x)<1.1})
 }
 plans.set(hull,tracks)
 return tracks
}

function along(track,at,back){
 const {path}=track
 let i=1
 while(i<path.length-1&&path[i].at<at)i++
 const a=path[i-1],b=path[i],u=(at-a.at)/(b.at-a.at)
 return {x:a.x+(b.x-a.x)*u,y:a.y+(b.y-a.y)*u,z:a.z+(b.z-a.z)*u,yaw:atan2(a.x-b.x,a.z-b.z)+(back?PI:0)}
}
const tasks=[['swab','caulk'],['coil','net'],['pipe','gaze'],['tune','angle'],['hammer','watch'],['mend','sweep'],['stir','bring'],['read','warm'],['lean','browse']]
// Like a porter ashore, a sailor is located by distance along the walk,
// not by adding up the frames since this particular player came aboard.
export function shipLife(s,t,i,players=[]){
 const track=watches(s.hull)[i]
 if(!track)return null
 const {long,side,rail}=track,weather=weatherAt(t,s.x,s.z)
 const setting=s.sail>0&&abs(s.canvas-s.sail/3)>.06
 const trim=!hulls[s.hull].steam&&(setting||abs(s.turn)>.08||weather.storm>.7||s.sail&&s.trim!=null)
 const underway=!s.anchor&&s.sail>0
 const speed=1.11+i%3*.12,span=i<2?max(16,5+long/speed):10+i*.65+long/speed
 const clock=t+abs(s.id)%31*3.7+(i===1?1.6:i*6.7),turn=floor(clock/span),age=clock-turn*span
 const back=turn%2===1,walk=min(age*speed,long),at=back?long-walk:walk
 const q=along(track,at,back),moving=walk<long
 q.job=moving?i===2&&!back?'cask':'walk':tasks[i][+back]
 q.walk=moving?.64:0;q.wet=weather.rain>.32
 if(!moving){
  q.yaw=rail&&!back?-side*PI/2:side*2.3
  if(q.job==='swab'||q.job==='coil')q.yaw=side*2.6
  if(q.job==='angle')q.job='gaze'
  if(i===3&&!back&&rail){
   q.job=underway?'sound':'angle';q.yaw=-side*PI/2
  }
  if(q.job==='pipe'&&q.wet)q.job='brace'
  if(i<2&&!back&&(trim||underway)&&!hulls[s.hull].steam){
   q.job='haul';q.yaw=-side*PI/2;q.pull=t*(trim?4.8:2.85)
   q.high=track.main[1]*.66-q.y
   q.aft=side*(track.mz-q.z)
   q.beam=abs(q.x)
  }
  if(i<2&&back&&age>6&&age<13&&turn%4===1){
   q.job='chat';q.yaw=side*PI/2;q.first=i===0;q.since=age-6-i*1.6
  }
 }
 // A step sideways before shoulders meet. Check the whole step against
 // the same obstacles as the route, including the high end of the stairs.
 for(const p of players){
  const gap=distance(p,q)
  if(gap>1.5)continue
  q.look=atan2(q.x-p.x,q.z-p.z)
  const d=hullPlan(s.hull),reach=min(.88,1.5-gap)
  for(const a of [q.look,q.look+.8,q.look-.8,q.look+1.5,q.look-1.5]){
   const n={x:q.x,y:q.y,z:q.z}
   d.pacing(n,sin(a)*reach,cos(a)*reach)
   if(distance(p,n)>min(.85,gap+reach*.65)){Object.assign(q,n);break}
  }
  if(distance(q,p)<.54)q.hidden=true
 }
 return q
}
