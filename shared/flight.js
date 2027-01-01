// Three balloons, three brothers, and the whole of Lake Nipissing. A flight is
// a line across the real chart and the moment that it began. The server and
// every screen work out the rest for themselves.
import {siteById,toWorld} from './sites.js'
const {hypot,min,max,sin}=Math
export const berth={x:0,z:22,y:.95},guest={x:0,z:41,y:.8},step={x:0,z:36.2,y:.62}
// How long a balloon is gone once it has left, and how long it takes to come down again.
export const gone=70,back=26
export const spotOf=(id,at=berth)=>{const s=siteById.get(id),p=toWorld(s,at.x,at.z);return {x:p.x,z:p.z,y:s.y+at.y}}
// Waypoints: east, south, height over the lake, metres a second.
const legs={
 'westair>roundair':[[-22050,850,95,46],[-24100,1980,130,74],[-26600,2850,135,80],[-28500,3150,125,72],[-30600,2650,130,76],[-32600,2420,125,66],[-33550,1500,120,58],[-34250,250,112,52],[-34120,-560,95,42]],
 'westair>eastair':[[-20700,420,90,50],[-17000,1150,120,105],[-14300,860,74,62],[-12600,560,74,60],[-8000,-500,150,150],[-1500,-900,150,150],[1500,-300,130,105],[6500,-1500,170,170],[12800,-2100,125,100],[18000,-3700,190,180],[24600,-4900,178,105],[26600,-4300,175,105],[31500,-2500,165,170],[35200,-1250,105,95],[37500,200,120,110],[39500,950,110,80],[40750,1560,95,50]]
}
const flip=k=>k.split('>').reverse().join('>'),reversed=pts=>[...pts].reverse()
// What the pilot has to say, and where they are when they say it.
export const remarks=[
 {id:'lift',from:'westair',line:'Hold on to the basket. Not that bit. That bit is decorative.'},
 {id:'lift2',from:'roundair',line:'We are going up now. My brother would have said something clever. I am just going to go up.'},
 {id:'lift3',from:'eastair',line:'Here we go. I always shut my eyes for this part. You had better keep yours open.'},
 {id:'bay',x:-24000,z:1950,line:'West Bay. Somebody dropped a plate, and every piece of it grew trees.'},
 {id:'down',x:-28300,z:3150,line:'People say you should never look straight down. People are wrong. Look straight down.'},
 {id:'trees',x:-30900,z:2620,line:'This is where it stops being a lake, and starts being an argument between the trees.'},
 {id:'warren',x:-32900,z:2250,line:'Warren Bay. Deer Bay is over there, and the Big Cut is behind it. If you are lost, you are in the right place.'},
 {id:'gull',x:-33700,z:1250,line:'Gull Island. Do not wave. They take it personally.'},
 {id:'elbow',x:-34260,z:180,line:'And there is the Elbow. The lake was getting along quite nicely, and then it thought of something, and turned.'},
 {id:'smoke',x:-34130,z:-480,line:'That smoke is the camp. If there is ever no smoke, then the bear has got the matches.'},
 {id:'giants',x:-14700,z:900,line:'Hay Narrows. I go between them because it is good manners. And because you ought to see their faces.'},
 {id:'big',x:-8200,z:-480,line:'Now it gets big. My grandmother said that it is only shallow because it is nearly all top.'},
 {id:'fish',x:1100,z:-380,line:'There is a fish on that beach. It is thirty yards long. We have all agreed not to discuss it.'},
 {id:'geese',x:12500,z:-2050,line:'The Goose Islands. There is a lamp there. Take your hat off as we go over. I always do.'},
 {id:'glass',x:18000,z:-3700,line:'It can go from glass to six feet in fifteen minutes, this lake. I have seen it do it in ten.'},
 {id:'fire',x:24300,z:-4900,line:'The Manitous. Five of them, all in a ring. It used to be a volcano. I am told that it has stopped.'},
 {id:'three',x:35000,z:-1350,line:'The Three Sisters. Listen. No? Well. Sometimes they are in the mood.'},
 {id:'callander',x:39500,z:1000,line:'And Callander Bay, which is another volcano. We do seem to keep on building on them.'},
 {id:'land',line:'Bend your knees. No. More than that.'},
 {id:'stay',line:'Out you get. I am not stopping. Do not tell him that I said hello.'}
]
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t),rise=15,settle=17,ease=9
// It gathers way slowly and loses it slowly. u is seconds since it began to drift.
const drift=(u,long)=>u<=0?0:u<ease?u*u/(2*ease):u<long?u-ease/2:u<long+ease?long-(long+ease-u)**2/(2*ease):long
const plans=new Map()
export function route(key){
 if(plans.has(key))return plans.get(key)
 const [from,to]=key.split('>'),mid=legs[key]||(legs[flip(key)]&&reversed(legs[flip(key)]))
 if(!mid)return null
 const a=spotOf(from),b=spotOf(to,guest),pts=[[a.x,a.z,34,10],...mid,[b.x,b.z,34,9]]
 const at=k=>pts[max(0,min(pts.length-1,k))]
 const spline=(k,f,n)=>{const p=at(k-1)[n],q=at(k)[n],r=at(k+1)[n],s=at(k+2)[n];return .5*(2*q+(r-p)*f+(2*p-5*q+4*r-s)*f*f+(3*q-p-3*r+s)*f**3)}
 // Seconds from the start for every fiftieth of a leg.
 const track=[];let time=0,last=null
 for(let k=0;k<pts.length-1;k++)for(let i=0;i<50;i++){
  const f=i/50,p={x:spline(k,f,0),z:spline(k,f,1),y:at(k)[2]+(at(k+1)[2]-at(k)[2])*smooth(f),v:at(k)[3]+(at(k+1)[3]-at(k)[3])*smooth(f)}
  if(last)time+=hypot(p.x-last.x,p.z-last.z)/((p.v+last.v)/2)
  track.push({...p,t:time});last=p
 }
 time+=hypot(b.x-last.x,b.z-last.z)/9;track.push({x:b.x,z:b.z,y:34,t:time})
 const plan={key,from,to,a,b,track,time:rise+time+ease+settle}
 // When each remark is made.
 plan.says=remarks.map(r=>{
  if(r.from)return r.from===from&&{...r,t:2.5}
  if(r.id==='land')return {...r,t:plan.time-15}
  if(r.id==='stay')return {...r,t:plan.time-3.5}
  let best=1e9,t=0;for(const p of track){const d=hypot(p.x-r.x,p.z-r.z);if(d<best){best=d;t=p.t}}
  return best<900&&{...r,t:rise+ease/2+t}
 }).filter(Boolean).sort((p,q)=>p.t-q.t)
 plans.set(key,plan)
 return plan
}
// Where the floor of the basket is, t seconds after the ropes were let go.
// The steam helm supplies its own horizontal course. Ballast changes
// take the same eased rise and settling legs as a passenger flight.
export function ballast(s,now,to,mast){
 const y=s.lift||0,secs=max(6,Math.abs(to-y)/34*(to>y?rise:settle))
 return {vertical:true,at:now,time:secs,a:{y},b:{y:to},mast}
}
export function aloft(plan,t){
 const {a,b,track,time}=plan
 if(t<=0)return {...a}
 if(t>=time)return {...b,done:true}
 if(plan.vertical)return {y:a.y+(b.y-a.y)*smooth(t/time)}
 const s=drift(t-rise,track.at(-1).t)
 let lo=0,hi=track.length-1
 while(hi-lo>1){const m=(lo+hi)>>1;if(track[m].t<=s)lo=m;else hi=m}
 const p=track[lo],q=track[hi],f=q.t>p.t?(s-p.t)/(q.t-p.t):0
 const up=smooth(t/rise),down=smooth((time-t)/settle),y=p.y+(q.y-p.y)*f
 const sway=up*down
 return {x:p.x+(q.x-p.x)*f+.5*sway*sin(t*.31),z:p.z+(q.z-p.z)*f+.5*sway*sin(t*.23+1),y:min(a.y+(y-a.y)*up,b.y+(y-b.y)*down)+.35*sway*sin(t*.41)}
}
