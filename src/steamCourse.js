import {engine} from '../shared/paddle.js'
import {steamAt} from '../shared/steamers.js'
// A steamer that somebody is steering is in no timetable. Word of where she is
// comes ten times a second and a little late, so she is sailed here as well:
// whoever has the wheel feels her answer at once, everybody else sees her carry
// her way, and what the lake says about her is worked in over the next second.
const {sin,cos,abs,exp,hypot,max,min,floor}=Math,wrap=a=>Math.atan2(sin(a),cos(a))
const put=(o,s)=>{o.x=s.x;o.z=s.z;o.yaw=s.yaw;return o}
export function follow(chart,l,time,st,orders){
 const d=st?.drive,at=l.at
 if(!d){
  steamAt(chart,l.s,time,st,at)
  if(l.until===Infinity)l.until=time
  const f=l.sail;if(!f)return at
  // Back in the timetable. Whatever she was drawn away from it goes gently.
  if(!f.home)f.home={t:time,x:f.x-at.x,z:f.z-at.z,yaw:wrap(f.yaw-at.yaw)}
  const h=f.home,k=1-(time-h.t)/1.6
  if(k<=0||k>1.01||hypot(h.x,h.z)>25){l.sail=null;return at}
  const e=k*k*(3-2*k);at.x+=h.x*e;at.z+=h.z*e;at.yaw+=h.yaw*e;return at
 }
 l.began=d.began??d.time;l.until=Infinity
 let f=l.sail
 if(!f||f.home||time<f.t-.5||time>f.t+1.5){
  // From where she was last drawn, if she was, and it is anywhere near.
  const near=at.x!=null&&hypot(at.x-d.x,at.z-d.z)<25
  f=l.sail={...put({},near?at:d),v:d.v,turn:d.turn,rudder:d.rudder||0,t:time,heard:0,ex:0,ez:0,ea:0,trail:[]}
 }
 for(let left=min(1.5,time-f.t);left>1e-6;){
  const dt=min(.05,left);left-=dt
  if(orders){
   const n=engine(f,d.shallow?{fwd:0,right:0,stop:true}:orders,dt);put(f,n);f.v=n.v;f.turn=n.turn;f.rudder=n.rudder
  }else{
   const k=1-exp(-dt*7);f.v+=(d.v-f.v)*k;f.turn+=(d.turn-f.turn)*k;f.rudder+=((d.rudder||0)-f.rudder)*k
   f.yaw+=f.turn*dt;f.x+=sin(f.yaw)*f.v*dt;f.z-=cos(f.yaw)*f.v*dt
  }
  const k=1-exp(-dt*2.6),x=f.ex*k,z=f.ez*k,a=f.ea*k;f.x+=x;f.z+=z;f.yaw+=a;f.ex-=x;f.ez-=z;f.ea-=a;f.t+=dt
 }
 f.t=max(f.t,time)
 const T=f.trail;if(!T.length||time>T.at(-1).t+.012)T.push({t:time,x:f.x,z:f.z,yaw:f.yaw,v:f.v})
 while(T.length>2&&T[1].t<time-1.5)T.shift()
 if(d.time!==f.heard){
  f.heard=d.time
  // Where she was drawn at the moment the message speaks of.
  let i=T.length-1;while(i>0&&T[i].t>d.time)i--
  const a=T[i],b=T[i+1],k=b?max(0,min(1,(d.time-a.t)/(b.t-a.t||1))):0,on=b?0:min(.3,max(-.3,d.time-a.t))
  const x=a.x+(b?(b.x-a.x)*k:sin(a.yaw)*a.v*on),z=a.z+(b?(b.z-a.z)*k:-cos(a.yaw)*a.v*on),yaw=a.yaw+(b?wrap(b.yaw-a.yaw)*k:0)
  f.ex=d.x-x;f.ez=d.z-z;f.ea=wrap(d.yaw-yaw)
  if(orders)f.v+=(d.v-a.v)*.18
  if(hypot(f.ex,f.ez)>30){put(f,d);f.v=d.v;f.ex=f.ez=f.ea=0;T.length=0}
 }
 at.ship=l.s;at.speed=f.v;at.way=f.v<0?-1:1;at.at=at.left=at.eta=0;at.port=at.head=null;at.from=d.from;at.to=d.to
 return put(at,f)
}
// Where she has been, a fifth of a second at a time, for her smoke and her
// wake. What the timetable has forgotten is still lying on the water.
export const gap=.2
const slots=256
export function been(l,time){
 const H=l.hist??=Array.from({length:slots},()=>({n:-1,x:0,z:0,yaw:0,c:1,s:0,port:0,v:0,lost:false})),n=floor(time/gap),{at}=l
 if(l.logged===n)return
 const from=l.logged<n&&n-l.logged<20?l.logged:n-1,a=H[from&slots-1],kept=a.n===from
 for(let k=from+1;k<=n;k++){
  const o=H[k&slots-1],f=kept?(k-from)/(n-from):1
  o.n=k;o.x=kept?a.x+(at.x-a.x)*f:at.x;o.z=kept?a.z+(at.z-a.z)*f:at.z;o.yaw=kept?a.yaw+wrap(at.yaw-a.yaw)*f:at.yaw
  o.c=cos(o.yaw);o.s=sin(o.yaw);o.port=at.port?1:0;o.v=at.speed||0;o.lost=false
 }
 l.logged=n
}
// She was not being watched then: the clock knows, unless somebody had the wheel.
export function once(chart,l,n,st,past){
 const H=l.hist??=Array.from({length:slots},()=>({n:-1,x:0,z:0,yaw:0,c:1,s:0,port:0,v:0,lost:false})),o=H[n&slots-1];if(o.n===n)return o
 const t=n*gap
 steamAt(chart,l.s,t,st?.drive?undefined:st,past)
 o.n=n;o.x=past.x;o.z=past.z;o.yaw=past.yaw;o.c=cos(past.yaw);o.s=sin(past.yaw);o.port=past.port?1:0;o.v=past.speed||0
 o.lost=t>l.began&&t<l.until;return o
}
