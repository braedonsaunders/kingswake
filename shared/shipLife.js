import {hulls,clamp,bearing,loadTime} from './navy.js'
import {form,hullPlan,gunMount,shrouds} from './hullDeck.js'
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
 const grid=new Map(),cell=(x,z)=>round(x/.3)*256+round((z-top-.02)/.3)
 function add(x,y,z,l){
  if(l===0&&z>top-1.25&&abs(x-f.door)<.75)return
  if(l===1&&abs(x)<.58&&abs(z-(L*.38+.6))<.72)return
  grid.set(cell(x,z),{x,y,z,l})
 }
 for(const p of d.spots)if(p.l===0||p.l===1)add(p.x,p.y,p.z,p.l)
 // The ordinary standing places stop at the bottom step and resume at
 // the landing. Fill in the treads using the same floors as a player.
 for(const {x} of stairs)for(let z=top+.02;z>top-run-.02;z-=.3){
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
  const gun=[index,guns-1,0,max(0,index-2),1][i>>1]%guns
  const {rope,z:gz}=gunMount(hull,side,gun,'saker'),gx=rope[3][0],x=side*max(.39,abs(gx)-.46)
  const a=near(x,gz,0)
  let path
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
  const gunner=abs(start.z-gz)<.85&&abs(start.x-x)<.9&&!tracks.some(o=>o.gunner&&o.bank===bank&&o.gun===gun)
  const lines=shrouds(hull,main).filter(([a])=>a[0]*side>0),stay=lines[floor(lines.length/2)]
  tracks.push({path,long,bank,gun,gx,gz,mz,side,main,gunner,stay,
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
// All signals used here are already in the snapshot. Read them once per
// ship and keep the bearings relative to her bow, just as for gun crews.
export function orders(s,t,list,day){
 const {rain,storm}=weatherAt(t,s.x,s.z),wet=rain>.32
 const setting=s.sail>0&&abs(s.canvas-s.sail/3)>.06
 const underway=!s.anchor&&s.sail>0,steam=hulls[s.hull].steam
 const trim=!steam&&(setting||abs(s.turn)>.08||storm>.7||underway&&s.trim!=null)
 const reload=max(s.ready?.left||0,s.ready?.right||0,s.ready?.deck||0)
 const hit=s.hitAt?t-s.hitAt:Infinity
 const fight=s.order==='gun'||s.board||s.lock||hit<6||reload>0&&reload+2>t
 const repair=s.repair>0||hit<24&&!fight
 const night=day==null?t%2400>1510||t%2400<240:day<.16
 const hour=t%2400,supper=hour>1220&&hour<1360
 let ship,swimmer,won,near=85
 const notice=o=>{
  if(!o||o.id===s.id||abs(o.x-s.x)>near||abs(o.z-s.z)>near)return
  const d=hypot(o.x-s.x,o.z-s.z)
  if(d>=near)return
  if(o.hp<=0){if(o.id<0&&s.id>0)won=true;return}
  near=d;ship=bearing(s,o)-s.yaw
 }
 for(const p of list?.all||[]){
  if(p.travel?.swim&&hypot(p.travel.x-s.x,p.travel.z-s.z)<24)swimmer=bearing(s,p.travel)-s.yaw
  if(p.ship?.active)notice(p.ship)
 }
 for(const o of list?.fleet||[])notice(o)
 return {wet,storm,trim,steam,underway,setting,fight,hit,repair,night,supper,ship,swimmer,won,
  load:fight?loadTime(s,'left')*(s.id<0?1.5:1):0}
}

const tasks=[
 ['swab','caulk'],['coil','splice'],['pipe','lamp'],['tune','canvas'],
 ['wash','stone'],['paint','mend'],['stove','meal'],['read','cards'],['fish','nap']
]
function duty(s,t,i,q,track,o,back,turn,age){
 const {bank,side,rail,main,mz}=track
 q.yaw=side*2.45
 if(o.hit<.95)return 'duck'
 if(s.fire>0)return i%2?'pump':'douse'
 if((s.flood>0||s.order==='pump')&&i===2)return 'pump'
 if(o.fight){
  if(!track.gunner||s.stations?.[bank])return i%2?'powder':'brace'
  q.yaw=-side*PI/2
  const ready=s.ready?.[bank]||0
  q.progress=ready>0?clamp(1-(ready-t)/o.load,0,1):1
  return q.progress<.36?'sponge':q.progress<.74?'load':q.progress<.97?'run':'aim'
 }
 if(o.repair)return ['caulk','hammer','pump','canvas','stone','mend','splice','powder','paint'][i]
 if(o.swimmer!=null&&i===0){q.yaw=-o.swimmer;return 'rescue'}
 if(o.won&&i<2)return 'cheer'
 if(o.ship!=null&&i===2){q.yaw=-o.ship;return 'wave'}
 if(s.pilotage&&i<2){q.yaw=-side*PI/2;return s.pilotage.kind==='off'?'weigh':'moor'}
 if(o.night&&i===2)return 'lamp'
 if(i<2&&!o.steam&&(o.trim||o.underway&&!back)){
  q.yaw=-side*PI/2;q.pull=t*(o.trim?4.8:2.85)
  q.high=main[1]*.66-q.y;q.aft=side*(mz-q.z);q.beam=abs(q.x)
  return o.setting&&abs(s.speed)<2?'weigh':'haul'
 }
 if(o.storm>.67&&i>1)return i===2?'brace':i===3?'lash':'huddle'
 if(i===0&&o.steam)return 'stove'
 if(i===3&&rail&&!back&&o.underway){q.yaw=-side*PI/2;return 'sound'}
 if(i===3&&o.supper)return 'meal'
 if(i<2&&back&&age>6&&age<13&&turn%4===1){
  q.yaw=side*PI/2;q.first=i===0;q.since=age-6-i*1.6
  return 'chat'
 }
 if(i===2&&back&&!o.night)return turn%4===1?'story':'gaze'
 if(i===3&&!back&&rail&&turn%4===0){q.yaw=-side*PI/2;return 'fish'}
 if(i===2&&o.wet)return 'gaze'
 const job=tasks[i][+back]
 if(rail&&['paint','fish','pipe','wash'].includes(job))q.yaw=-side*PI/2
 return job
}

// Like a porter ashore, a sailor is located by distance along the walk.
// If a call interrupts the ordinary round, retrace that same walk to the gun.
export function shipLife(s,t,i,o=orders(s,t),previous){
 const track=watches(s.hull)[i]
 if(!track)return null
 const {long,side,main}=track
 const speed=1.11+i%3*.12,span=i<2?max(16,5+long/speed,main[1]*1.15):10+i*.65+long/speed
 const clock=t+abs(s.id)%31*3.7+(i===1?1.6:i*6.7),turn=floor(clock/span),age=clock-turn*span
 const back=turn%2===1,walk=min(age*speed,long)
 let at=back?long-walk:walk,moving=walk<long,returning=back
 if(o.fight&&track.gunner){
  // The powder runner occasionally goes for another cartridge.
  const trip=(clock%41)-32
  at=trip>0&&trip<4&&s.ready?.[track.bank]<t?min(long,min(trip,4-trip)*1.35):0
  moving=at>0;returning=trip>2
 }else if(o.trim&&i<2){
  at=long;moving=false
 }
 if(previous&&t-previous.time<.5){
  const step=max(0,t-previous.time)*2.35,delta=at-previous.at
  if(abs(delta)>step+.001){
   at=previous.at+clamp(delta,-step,step)
   moving=true;returning=delta<0
  }
 }
 const q=along(track,at,returning)
 q.at=at;q.time=t;q.wet=o.wet;q.track=track
 q.walk=moving?.64:0
 q.job=moving?o.fight?'powder':i===2&&!back?'cask':'walk':duty(s,t,i,q,track,o,back,turn,age)
 return q
}

// A person coming along the narrow side of the mast has priority. Try
// the side first, then wait a few boards back, clear of the next hand.
export function makeRoom(hull,watch,players){
 if(!players.length)return
 const d=hullPlan(hull)
 for(const q of watch){
  if(!q||q.hidden)continue
  const clear=a=>players.every(p=>distance(p,a)>.73)&&watch.every(p=>!p||p===q||p.hidden||distance(p,a)>.81)
  for(const p of players){
   const gap=distance(p,q)
   if(gap>1.68)continue
   q.look=atan2(q.x-p.x,q.z-p.z)
   if(gap>1.18)continue
   const reach=min(.98,1.4-gap)
   let step
   for(const a of [q.look,q.look+.8,q.look-.8,q.look+1.5,q.look-1.5]){
    const n={x:q.x,y:q.y,z:q.z}
    d.pacing(n,sin(a)*reach,cos(a)*reach)
    if(clear(n)&&distance(n,p)>gap){step=n;break}
   }
   if(!step)for(const n of q.track.path){
    if(clear(n)&&(!step||distance(q,n)<distance(q,step)))step=n
   }
   if(step){
    q.x=step.x;q.y=step.y;q.z=step.z;q.job='wait';q.walk=0
   }else if(gap<.58)q.hidden=true
   break
  }
 }
}
