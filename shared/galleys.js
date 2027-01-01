import {ports} from './harbors.js'
import {founders,settled} from './peoples.js'
import {driven} from './paddle.js'
import {ways} from './galleyWays.js'
import {headOf} from './ferries.js'
// The Thripp Line. Old Barnaby Thripp borrowed the money from his nineteen
// aunts, and every one of them wanted a ship named for it. They run on five
// rounds, one way only, and whoever wants to know where one of them is needs a
// clock and the chart. A ship that has been stopped runs late and makes it up.
const {sin,cos,hypot,atan2,sqrt,max,min}=Math
const mod=(a,n)=>((a%n)+n)%n,wrap=a=>atan2(sin(a),cos(a))
export const line={name:'The Thripp Line',owner:'Barnaby Thripp'}
// Her size over all, and over the paddle boxes; what she draws.
export const hull={L:46,B:9.6,W:15,deep:1.6}
export const stay=100,every=1600,fare=5
// What a broadside does to her: so much and a paddle wheel is matchwood, so much
// more and somebody sends a tablecloth up the pole. Nobody sinks an aunt.
export const wheelGone=130,givesIn=330,mended=600
const push=.13 // how hard she gathers way and takes it off, m/s²
// late: how long after the round begins at its first town, against the others.
export const rounds=[
 {id:'arm',name:'The West Arm round',stops:['west','bell','cairn','oak','veil','thorn','drift'],ships:['augusta','philomena','araminta'],late:0},
 {id:'north',name:'The North Shore round',stops:['thorn','lamp','elm','powder'],ships:['theodora','octavia','millicent','winifred'],late:562},
 {id:'long',name:'The Long Lake round',stops:['elm','kiln','ash','salt','saint','lamp'],ships:['wilhelmina','hortensia','leopoldine','euphemia','georgiana'],late:1060},
 {id:'middle',name:'The Middle Lake round',stops:['ash','rook','white','tarn','kiln'],ships:['cordelia','drusilla','ottilie','thomasina'],late:890},
 {id:'east',name:'The East Bay round',stops:['white','tarn','pine','crown'],ships:['henrietta','seraphina','clementine','perpetua'],late:1080}
]
// Only the four town builders have yards. On a round beginning at a
// hostile landing it is the first town down the line that fits her out.
const colours={human:0xc57d21,elf:0x31664f,dwarf:0x34506b,orc:0x932d20}
const asked=new Map((import.meta.env?.VITE_PEOPLES||'').split(',').map(s=>s.split(':')))
for(const r of rounds){
 r.people=r.stops.map(id=>asked.get(id)||founders(ports.find(p=>p.id===id))).find(id=>settled.includes(id))||'human'
 r.sash=colours[r.people]
}
// The yard lends a fourth ship to the North Shore round. Keep the original
// roster intact so no captain or purser changes ships on a saved crossing.
export const ships=rounds.flatMap((r,j)=>r.ships.map((id,i)=>({id,n:j*10+i,name:id[0].toUpperCase()+id.slice(1),round:r,i}))).sort((a,b)=>(a.id==='winifred')-(b.id==='winifred'))
export const shipOf=new Map(ships.map(s=>[s.id,s]))

// --- The way she takes -------------------------------------------------------
// Where she lies at a town.
export function berthOf(chart,id){
 const h=headOf(chart,id);if(!h)return null
 const p=h.D.world(7.2,h.front+hull.W/2+.1);return {x:p.x,z:p.z,yaw:h.yaw,head:h}
}
// Every run between two towns, worked out once by tools/galleyways.mjs.
const legs=new Map()
function leg(a,b){
 const key=a+'>'+b;let l=legs.get(key);if(l)return l
 const runs=ways[key].map(([way,f])=>{
  const p=[],at=[0];for(let i=0;i<f.length;i+=3)p.push({x:f[i]/10,z:f[i+1]/10,yaw:f[i+2]/1000})
  for(let k=1;k<p.length;k++)at.push(at[k-1]+hypot(p[k].x-p[k-1].x,p[k].z-p[k-1].z));return {way,p,at,L:at.at(-1)}
 })
 legs.set(key,l={a,b,runs});return l
}
// How long a run takes with so much speed in her, and how far she is by then.
const time=(L,v)=>{const g=v*v/push;return L<g?2*sqrt(L/push):L/v+v/push}
function gone(L,v,t,out){
 const T=time(L,v),g=min(v,push*T/2);if(t<=0||t>=T){out.speed=0;return t<=0?0:L}
 if(t<g/push){out.speed=push*t;return push*t*t/2}
 if(t>T-g/push){const r=T-t;out.speed=push*r;return L-push*r*r/2}
 out.speed=g;return g*g/push/2+g*(t-g/push)
}
const known=new Map()
// A round: when she ties up at each of its towns, and every run between.
export function routeOf(round){
 let r=known.get(round.id);if(r)return r
 const n=round.stops.length,legs=round.stops.map((a,i)=>leg(a,round.stops[(i+1)%n])),P=round.ships.length*every
 const all=v=>legs.reduce((s,l)=>s+stay+l.runs.reduce((t,q)=>t+time(q.L,q.way<0?2.2:v)+(q.way<0?4:0),0),0)
 // As fast as she must to be back in time.
 let lo=4,hi=24;for(let i=0;i<40;i++){const v=(lo+hi)/2;if(all(v)>P)lo=v;else hi=v}
 const v=(lo+hi)/2,calls=[],parts=[];let t=0
 for(const l of legs){
  calls.push({port:l.a,to:l.b,at:t});parts.push({t,T:stay,port:l.a,to:l.b});t+=stay
  for(const q of l.runs){const w=q.way<0?2.2:v,T=time(q.L,w);parts.push({t,T,run:q,v:w,from:l.a,to:l.b});t+=T;if(q.way<0){parts.push({t,T:4,still:q.p.at(-1),from:l.a,to:l.b});t+=4}}
 }
 known.set(round.id,r={round,P,v,parts,calls,legs,L:legs.reduce((s,l)=>s+l.runs.reduce((a,q)=>a+q.L,0),0)});return r
}
// --- Late --------------------------------------------------------------------
// w: {at,until,lag}. She was told to stop at `at`, may go on at `until`, and was
// `lag` behind already. Fourteen seconds to take the way off her, twenty to
// gather it, and then an eighth faster until she is herself again.
// Or she left a pier before her time, to let somebody out: {ahead,from,rush}. She
// goes with everything open for the first of it, and idles along a twelfth slower
// after that, until her timetable has caught up with her.
const slow=14,gather=20,haste=.125,idle=.08,hurry=16,brisk=2.2
const spurt=t=>{const u=max(0,min(1,t/hurry));return brisk*hurry*(u<.2?u*u*2.5:u<.8?u-.1:.8-(1-u)*(1-u)*2.5)}
export function lagOf(w,now){
 if(!w?.until){if(!w?.ahead)return 0;const t=now-w.from-(w.rush||0),r=w.rush!=null?spurt(t):0;return -max(0,w.ahead+r-idle*max(0,t-(w.rush!=null?hurry:0)))}
 const t=now-w.at;if(t<=0)return w.lag||0
 const s=min(t,slow);let l=(w.lag||0)+s*s/(2*slow);if(t<=slow)return l
 const held=max(w.until,w.at+slow),h=min(now,held)-w.at-slow;l+=h;if(now<=held)return l
 const g=min(now-held,gather);l+=g-g*g/(2*gather);if(now<=held+gather)return l
 const on=now-held-gather;return l>0?max(0,l-haste*on):min(0,l+idle*on)
}
// What to write down so that she is `jump` seconds further on than she was.
export function hastened(w,now,jump,left=0){
 const l=lagOf(w,now)-jump;return l<0?{ahead:-l,from:now,rush:left}:{lag:l-slow/2-gather/2,at:now-slow-gather,until:now-gather}
}
export const stopped=(w,now)=>!!w?.until&&now>=w.at+slow&&now<=w.until
const pace=(w,now)=>{if(!w?.until||now<w.at)return w?.ahead?1-(lagOf(w,now+.5)-lagOf(w,now-.5)):1;if(now<w.at+slow)return 1-(now-w.at)/slow;if(now<w.until)return 0;if(now<w.until+gather)return (now-w.until)/gather;const l=lagOf(w,now);return l>0?1+haste:l<0?1-idle:1}
// --- Where she is ------------------------------------------------------------
const phase=(s,t)=>{const r=routeOf(s.round);return mod(t-s.round.late+s.i*every,r.P)}
export function galleyAt(chart,s,now,w,out={}){
 if(w?.drive)return driven(out,s,w.drive,now)
 const r=routeOf(s.round),q=phase(s,now-lagOf(w,now));let a=0,b=r.parts.length-1;while(b>a){const m=a+b+1>>1;if(r.parts[m].t<=q)a=m;else b=m-1}
 const k=r.parts[a],t=q-k.t;out.ship=s;out.port=null;out.way=1
 if(k.port){const o=berthOf(chart,k.port);out.x=o.x;out.z=o.z;out.yaw=o.yaw;out.speed=0;out.port=k.port;out.at=t;out.left=k.T-t;out.to=k.to;out.head=o.head;out.eta=0;return out}
 out.from=k.from;out.to=k.to;out.left=0;out.at=t
 // Until she is tied up again.
 let j=a,eta=k.T-t;while(!r.parts[(j+1)%r.parts.length].port){j++;eta+=r.parts[j].T}out.eta=eta
 if(k.still){Object.assign(out,k.still);out.speed=0;return out}
 const {p,at,L}=k.run,d=gone(L,k.v,t,out);let i=0,e=at.length-1;while(e-i>1){const m=i+e>>1;if(at[m]<=d)i=m;else e=m}
 const f=(d-at[i])/(at[i+1]-at[i]||1),u=p[i],v=p[i+1];out.x=u.x+(v.x-u.x)*f;out.z=u.z+(v.z-u.z)*f;out.yaw=wrap(u.yaw+wrap(v.yaw-u.yaw)*f);out.way=k.run.way;out.speed*=pace(w,now)*out.way;out.gone=d;out.run=L
 return out
}
// Everything that is going to call at a town, soonest first: {ship,at,to}. One
// that is lying there now has an `at` that has gone by.
export function callsAt(id,now,state={},many=4){
 const list=[]
 for(const s of ships){
  if(state[s.id]?.drive)continue
  const r=routeOf(s.round),q=phase(s,now-lagOf(state[s.id],now))
  for(const c of r.calls)if(c.port===id){let d=c.at-q;if(d<-stay)d+=r.P;for(let n=0;n<many&&(n<1||d+n*r.P<many*every);n++)list.push({ship:s,at:now+d+n*r.P,to:c.to})}
 }
 return list.sort((a,b)=>a.at-b.at).slice(0,many)
}
// Whether a galley wants a pier for herself between two moments.
const wants=new Map()
export function claimed(id,from,to){
 let l=wants.get(id)
 if(!l){l=[];for(const r of rounds)if(r.stops.includes(id))for(const c of routeOf(r).calls)if(c.port===id)l.push(mod(c.at+r.late,every));wants.set(id,l)}
 return l.some(p=>{const d=mod(p-from,every);return d<to-from+20||d>every-stay-30})
}
