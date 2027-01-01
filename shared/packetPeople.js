import {ports} from './harbors.js'
import {headOf,nextIn,alongside,visit,wayDown} from './ferries.js'
import {laneBoats,whereAt} from './traffic.js'
import {seats} from './seats.js'
import {toWorld} from './galleyDeck.js'
import {seeded} from './rules.js'
import {women} from './citizens.js'

const {hypot,atan2,floor,min,max,abs,PI}=Math
const guests=['goodwife','docker','elder','maid','clerk','crone','sailor','priest','smith'],swap=3,gapZ=.82,on=1.12,shore=1.28

const cache=new WeakMap()
export function packetPlan(chart){
 if(cache.has(chart))return cache.get(chart)
 const list=()=>laneBoats(chart),routes=new Map()
 // Which half turn of her round a moment belongs to, and when it began at the pier.
 const half=(o,time)=>floor((time+o.start-o.run)/(o.P/2)),beganAt=(o,h)=>h*o.P/2+o.run-o.start,placeAt=(o,h)=>((h%2)+2)%2?o.a:o.b
 const called=(o,h)=>!!alongside(chart,list(),o,placeAt(o,h),beganAt(o,h))
 // The last visit she has finished: that decides who sits where.
 function past(o,time){const h=half(o,time);return time>=beganAt(o,h)+visit.out?h:h-1}
 const moved=(h,m,k)=>{for(let i=0;i<swap;i++)if((((h*3+i)%m)+m)%m===k)return i;return -1}
 function sitter(o,k,m,h){
  let v=h;for(let n=0;n<4;n++,v--)if(moved(v,m,k)>=0&&called(o,v))break
  const seed=abs(o.seed*31+k*7+v*1013)%99991+1,r=seeded(seed);r();const as=guests[floor(r()*guests.length)]
  // Same five draws for the outfit on board and on the pier.
  for(let i=0;i<5;i++)r()
  return {as,seed,key:'packet.'+o.id+'.passenger'+k+'.'+v,size:women.has(as)?.95+r()*.04:.98+r()*.05,load:as==='docker'||as==='smith'?(r()<.5?'sack':'crate'):as==='sailor'?'sack':r()<.62?'handbasket':null}
 }
 const route=head=>{let q=routes.get(head.id);if(!q)routes.set(head.id,q=wayDown(head));return q}
 const along=(p,s)=>{let i=0;while(i<p.length-2&&s>p[i].l){s-=p[i].l;i++}const a=p[i],b=p[i+1],k=min(1,s/(a.l||1));return {x:a.x+(b.x-a.x)*k,y:a.y+(b.y-a.y)*k,z:a.z+(b.z-a.z)*k,a:atan2(a.x-b.x,a.z-b.z),end:i===p.length-2&&k>=1}}
 const measure=p=>{let L=0;for(let i=0;i<p.length-1;i++)L+=p[i].l=hypot(p[i+1].x-p[i].x,p[i+1].z-p[i].z);p.L=L;return p}
 // Down below in the boat: over the thwarts, not through them.
 const step=z=>{let y=0;for(const b of [-3.53,-2.14,.126,1.51,2.9])y=max(y,1-abs(z-b)/.42);return .23+.36*min(1,max(0,y)*1.6)}
 function busy(o,time,k,m){
  const h=half(o,time),t=time-beganAt(o,h),i=moved(h,m,k)
  return i>=0&&t>=visit.in+4+i*4.2&&t<visit.out&&called(o,h)
 }
 function arrivals(port,time){
  const head=headOf(chart,port.id),v=head&&nextIn(chart,list(),head.id,time)
  if(!v||v.began-time>75)return []
  const {o,began}=v,t=time-began,stations=seats.packet[o.seed%seats.packet.length].slice(2)
  const h=Math.round((began+o.start-o.run)/(o.P/2)),m=stations.length,q=route(head),D=head.D,out=[]
  const boat=whereAt(o,began+visit.in+1)
  const aboard=(x,z,y)=>({...toWorld(boat,x,z),y})
  const spot=(x,z,y=head.top)=>({...D.world(x,z),y})
  const top=spot(gapZ,head.front-shore+.35,head.top+.05),foot=aboard(.12,gapZ,.3)
  for(let i=0;i<swap;i++){
   const k=((h*3+i)%m+m)%m,[,x,y,z,a]=stations[k]
   const put=(person,point,clip,run)=>{
    if(point.end)return
    const {load}=person
    out.push({...person,id:person.key.slice(person.key.indexOf('.')+1),role:'passenger',packet:true,
     at:{x:point.x-port.x,y:point.y,z:point.z-port.z,a:point.a+PI,run,clip:clip||(load==='crate'?'crate':load==='sack'?'sling':'walk'),
      prop:clip==='sit'||clip&&load==='crate'?null:load}})
   }
   const first=aboard(x,z,step(z)),second=aboard(x*.35,z,step(z))
   const u=t-visit.in-4-i*4.2
   if(u>=0){
    const old=sitter(o,k,m,h-1)
    const path=measure([first,second,aboard(.12,gapZ,step(gapZ)),{...top},...q.slice().reverse().slice(1).map(p=>({...p}))])
    const run=max(0,u-1.1)*on
    put(old,along(path,run),u<1.1?'idle':null,run)
   }
   const wait=spot(-2.4+i*1.5,head.front-1.5-(i%2)*.5),way=measure([...q.slice(0,-1).map(p=>({...p})),wait])
   const left=-8-way.L/on+i*3,B=visit.in+4+swap*4.2+3+i*3.4
   if(t<left||t>=visit.out)continue
   const fresh=sitter(o,k,m,h)
   if(t<B){
    const run=(t-left)*on,p=along(way,run)
    if(!p.end)put(fresh,p,null,run)
    else put(fresh,{...wait,a:atan2(wait.x-head.x,wait.z-head.z)+(i-1)*.25},t<6&&i===1&&t>-14?'wave':t<0?'gaze':'idle',t+i*2)
   }else{
    const path=measure([wait,{...top},{...foot},second,first]),run=(t-B)*on,p=along(path,run)
    if(p.end)put(fresh,{...first,y,a:a-boat.yaw},'sit',t+i)
    else put(fresh,p,null,run)
   }
  }
  return out
 }
 const plan={past,busy,sitter,arrivals,placeAt}
 cache.set(chart,plan)
 return plan
}
export function packetCasts(cast){
 for(const port of ports)cast({id:'packet',x:port.x,z:port.z,r:145,people:[],
  roster(w,atlas){return packetPlan(atlas).arrivals(port,w.time)},
  pose(p,t,o){Object.assign(o,p.at);return true}})
}
