// The packets that put in. One at a time, a passenger boat leaves the end of her
// lane, comes round to the head of the town's pier and lies there while people
// get off and other people get on. If somebody is there already she waits off
// the harbour like everybody else. All of it follows from the clock.
import {district} from './streets.js'
import {claimed} from './steamers.js'
const {sin,cos,hypot,atan2,max}=Math
// Seconds: how long she is at a town in all, when she is alongside, and when she goes.
export const visit={all:110,in:24,out:70}
const soft=k=>k<=0?0:k>=1?1:k*k*(3-2*k)
const known=new WeakMap()
// Where she lies: across the head of the pier with her starboard side to it.
export function headOf(chart,id){
 let m=known.get(chart);if(!m)known.set(chart,m=new Map());if(m.has(id))return m.get(id)
 let head=null
 const port=chart.ports.find(p=>p.id===id)
 if(port){
  const D=district(chart.source||chart,port),pier=D.piers.filter(p=>!p.x).sort((a,b)=>b.front-a.front)[0],z=pier.front+2.3,p=D.world(0,z),q=D.world(-1,z),inn=D.lots.find(l=>l.room)
  let deep=true;for(const x of [-7,0,7]){const w=D.world(x,z);if(chart.height(w.x,w.z)>-1.1)deep=false}
  if(deep)head={x:p.x,z:p.z,yaw:atan2(q.x-p.x,-(q.z-p.z)),D,front:pier.front,top:pier.end,pier,inn,id}
 }
 m.set(id,head);return head
}
// Everybody who stops at a town: which boat, how long after setting out, how often.
const calls=new WeakMap()
function callers(list,id){
 let m=calls.get(list);if(!m)calls.set(list,m=new Map());let l=m.get(id)
 if(!l){l=[];// At some piers there is no way in from where her lane ends.
  for(const o of list)if(o.k==='packet'){if(o.b===id&&!(o.calls?.[1]<0))l.push({o,at:o.run});if(o.a===id&&!(o.calls?.[0]<0))l.push({o,at:o.P/2+o.run})}m.set(id,l)}
 return l
}
const mod=(a,n)=>((a%n)+n)%n
// Whether the pier is hers. Whoever comes first in the book has it, and a
// steamer comes before everybody.
function free(l,k,began,id){
 if(claimed(id,began,began+visit.all))return false
 for(let i=0;i<k;i++){const {o,at}=l[i],late=mod(began+o.start-at,o.P);if(late<visit.all||late>o.P-visit.all)return false}
 return true
}
const asked=new WeakMap()
export function alongside(chart,list,o,id,began){
 let m=asked.get(o);if(!m)asked.set(o,m={});const key=Math.round(began/5);let a=m[id];if(a?.key===key)return a.head
 const l=callers(list,id),k=l.findIndex(q=>q.o===o&&(o.a!==o.b))
 const head=headOf(chart,id);a={key,head:head&&k>=0&&free(l,k,began,id)?head:null};m[id]=a;return a.head
}
// The next boat in, or the one that is here: {o, began}.
export function nextIn(chart,list,id,time){
 const l=callers(list,id);let best=null
 l.forEach(({o,at},k)=>{const since=mod(time+o.start-at,o.P),began=since<visit.all?time-since:time-since+o.P;if((!best||began<best.began)&&free(l,k,began,id))best={o,began}})
 return best
}
// The way a boat goes: round part of a circle, straight on, and round part of
// another. Off the pier she can only turn to port, and she comes in from there.
const R=8.5,run=6,turn=2*Math.PI,upto=a=>(a=mod(a,turn))>turn-1e-6?0:a
function course(p,q,leaving){
 const h=o=>Math.PI/2-o.yaw,tp=h(p),tq=h(q),mid=(o,t,f)=>[o.x-f*R*sin(t),-o.z+f*R*cos(t)];let best=null
 for(const same of [true,false]){
  const f=leaving||same?1:-1,e=leaving&&!same?-1:1,a=mid(p,tp,f),b=mid(q,tq,e),dx=b[0]-a[0],dy=b[1]-a[1],D=hypot(dx,dy)
  if(!same&&D<2*R)continue
  const S=same?D:Math.sqrt(D*D-4*R*R),t=atan2(dy,dx)+(same?0:f*atan2(2*R,S)),one=upto(f*(t-tp)),two=upto(e*(tq-t)),L=(one+two)*R+S
  if(!best||L<best.L)best={L,S,t,tp,tq,f,e,a,b,one,two}
 }
 return best
}
function along(c,s,out){
 let x,y,t
 if(s<c.one*R){t=c.tp+c.f*s/R;x=c.a[0]+c.f*R*sin(t);y=c.a[1]-c.f*R*cos(t)}
 else if(s<c.one*R+c.S){t=c.t;const k=s-c.one*R;x=c.a[0]+c.f*R*sin(t)+k*cos(t);y=c.a[1]-c.f*R*cos(t)+k*sin(t)}
 else{t=c.tq-c.e*max(0,c.L-s)/R;x=c.b[0]+c.e*R*sin(t);y=c.b[1]-c.e*R*cos(t)}
 out.x=x;out.z=-y;out.yaw=Math.PI/2-t
}
const on=(o,d)=>({x:o.x+d*sin(o.yaw),z:o.z-d*cos(o.yaw),yaw:o.yaw})
// From where her lane ends to the pier and away again. a: as she arrives, b: as she goes.
export function call(head,t,a,b,out){
 let v=0
 if(t>=visit.in&&t<visit.out){out.x=head.x;out.z=head.z;out.yaw=head.yaw}
 else{
  const going=t>=visit.out,T=going?visit.all-visit.out:visit.in,k=(going?t-visit.out:t)/T,c=going?course(on(head,run),b,true):course(a,on(head,-run),false)
  const L=c.L+run,s=soft(k)*L;v=6*k*(1-k)*L/T
  if(going?s<run:s>c.L)Object.assign(out,on(head,going?s:s-L))
  else along(c,going?s-run:s,out)
 }
 out.speed=v;out.way=Math.min(1,v/3.4);out.berth=true;out.stop=v<.05;out.pier=t>=visit.in&&t<visit.out?head:null;out.at=t;out.head=head
 return out
}
export const fare=3
// What is called from the boat, and what the crossing was like.
export const cries={in:name=>`${name}! Mind the plank!`,last:name=>`Last call for ${name}!`}
export const crossings=[
 'You share a bench with a goose. The goose has paid.',
 'It rains on the front half of the boat. You are in the back half.',
 'Somebody passes round a pie. Nobody asks whose pie it is.',
 'A child explains the whole of the lake to you, wrongly, at length.',
 'The skipper steers with one knee and eats an apple with the rest.',
 'You fall asleep. When you wake up, someone has put a coat over you.',
 'Two sisters are not speaking. By the time you land, they are singing.',
 'A loon keeps up for a while. It seems to know where you are going.',
 'An old man offers you half a sandwich, and tells you which half.'
]
// Whoever is standing at the plank, and whether it is still out.
export const boarding=(s,q)=>!!s.pier&&s.at>visit.in+1.5&&s.at<visit.out-3&&!q.swim&&hypot(q.x-s.pier.x,q.z-s.pier.z)<9&&Math.abs(q.y-s.pier.top)<1.6
