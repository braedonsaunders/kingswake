import {fields,routes} from './airWays.js'
import {turns} from './steamCourse.js'
import {bearingIce,iceHeight} from './ice.js'
// The Nipissing Air Mail and the people who go up for the pleasure of it. Where
// each of them is follows from the clock alone, as it does with the steamers, so
// everybody who looks up sees the same wings in the same place. Their ways were
// surveyed by tools/airways.mjs: off the mooring, down the run, over the towns
// and in again. Nothing is remembered but whom somebody has shot at.
const {sin,cos,hypot,atan,atan2,sqrt,max,min,floor,abs,PI}=Math
const mod=(a,n)=>((a%n)+n)%n,wrap=a=>atan2(sin(a),cos(a)),clamp=(v,a,b)=>min(b,max(a,v))
export const day=2400
export const pace={taxi:5.5,lift:19,cruise:31,touch:20}
// From the start of the run: where her floats come off, where the first turn may
// begin, how far out she is lined up again, and where she has run out her way.
export const run={off:112,turn:430,final:640,touch:25,out:215}
export const pose=a=>({x:a[0]/10,z:a[1]/10,yaw:a[2]/1000})
export const ahead=(o,d)=>({x:o.x+d*sin(o.yaw),z:o.z-d*cos(o.yaw),yaw:o.yaw})
const line=(o,L)=>({L,at:s=>ahead(o,s)})
export const link=(p,q,R,k)=>{let i=0;for(const c of turns(p,q,R))if(i++===k)return c}
// The parts of a flight, end to end.
export function course(f,A,B){
 const [i,j]=f.slot,out=pose(A.run),down=pose(B.land),parts=[link(pose(A.moor[i]),out,...A.out[i]),line(out,run.turn)]
 let from=ahead(out,run.turn)
 const last=ahead(down,run.touch-run.final),via=[...f.via.map(pose),last]
 for(const [n,to] of via.entries()){parts.push(link(from,to,f.R,f.turn[n]));from=to}
 parts.push(line(last,run.final-run.touch+run.out))
 parts.push(link(ahead(down,run.out),pose(B.moor[j]),...B.back[j]))
 return together(parts,f.h)
}
export function together(parts,h){
 const at=[0];for(const p of parts)at.push(at.at(-1)+p.L)
 const L=at.at(-1),off=at[1]+run.off,touch=at[at.length-2]-run.out+run.touch
 const find=(s,o)=>{s=clamp(s,0,L);let i=0;while(i<parts.length-1&&at[i+1]<=s)i++;const q=parts[i].at(s-at[i]);o.x=q.x;o.z=q.z;o.yaw=q.yaw;return o}
 // Up off the water and down on it along a curve, with nothing sudden in it.
 const soft=(d,k)=>d<=0?0:k*d*d/(d+70),least=(a,b)=>{const m=max(0,1-abs(a-b)/26);return min(a,b)-m*m*6.5}
 const high=s=>s<=off||s>=touch?0:max(0,least(least(soft(s-off,.105),h),soft(touch-s,.082)))
 const ends=at[1],{taxi,lift,cruise,touch:slow}=pace
 const fast=s=>{
  if(s<ends)return min(taxi,sqrt(2*.7*s))
  if(s<off)return min(lift,sqrt(taxi*taxi+2*1.55*(s-ends)))
  if(s<touch)return min(cruise,sqrt(lift*lift+1.7*(s-off)),sqrt(slow*slow+1.2*(touch-s)))
  const last=sqrt(2*.45*(L-s));return last<taxi?last:sqrt(max(taxi*taxi,slow*slow-2*1.2*(s-touch)))
 }
 // When she is where. Between two of these her way changes evenly.
 const S=[0],V=[0],T=[0]
 for(let s=0;s<L;){
  const d=s<off+40||s>touch-40?2:14,e=min(L,s+d),v=fast(e),w=V.at(-1)
  T.push(T.at(-1)+2*(e-s)/max(.05,v+w));S.push(e);V.push(v);s=e
 }
 return {L,T:T.at(-1),off,touch,find,high,fast,S,V,when:T,h}
}
const here={},fore={},aft={}
export function along(c,t,o){
 let a=0,b=c.when.length-1;t=clamp(t,0,c.T);while(b-a>1){const m=a+b>>1;if(c.when[m]<=t)a=m;else b=m}
 const D=c.when[b]-c.when[a]||1,u=t-c.when[a],k=(c.V[b]-c.V[a])/D,s=min(c.S[b],c.S[a]+c.V[a]*u+k*u*u/2),v=max(0,c.V[a]+k*u)
 c.find(s,here);c.find(s+45,fore);c.find(s-45,aft)
 const y=c.high(s),steep=(c.high(s+3)-c.high(s-3))/6,air=s>c.off&&s<c.touch,bend=wrap(fore.yaw-aft.yaw)/90
 o.x=here.x;o.z=here.z;o.y=y;o.yaw=here.yaw;o.v=v;o.air=air&&y>.02
 const up=min(1,y/14);o.bank=air?clamp(atan(bend*v*v/9.81),-.62,.62)*up:0;o.turn=bend*v
 o.vy=steep*v;o.pitch=atan(steep)+(air?.11*clamp((pace.cruise-v)/12,0,1):v>8?.045:0)
 o.steer=clamp(bend*(air?70:10),-1,1);o.throttle=v<.05?0:air?clamp(.56+steep*4+k*.35,.22,1):k>.9?1:k<-.3?.06:.2
 return o
}
const known=new Map()
function route(id){
 let r=known.get(id);if(r)return r
 const q=routes[id],parts=[];let t=0
 for(const l of q.legs){const c=course(l,fields[l.a],fields[l.b]);parts.push({t,T:q.stay,port:l.a,to:l.b,at:pose(fields[l.a].moor[l.slot[0]])});t+=q.stay;parts.push({t,T:c.T,c,from:l.a,to:l.b});t+=c.T}
 // The rounds keep step with the mail, so whoever is clear of it stays clear of it.
 if(id!=='mail'){const step=route('mail').P/mails,P=step/max(1,floor(step/t));for(const p of parts.slice(1))p.t+=P-t;parts[0].T+=P-t;t=P}
 known.set(id,r={parts,P:t,late:q.late||0});return r
}
export const routeOf=route
const wings=(id,name,paint,pilot,face,line,more)=>({id:'air-'+id,name,look:{paint},pilot,face,line,...more})
// Who is up there, and what they fly.
export const flights=[
 wings('mail1','Air Mail No. 1','navy','Beatrix Lund','w08','mail',{i:0}),
 wings('mail2','Air Mail No. 2','red','Amos Tull','m15','mail',{i:1}),
 wings('mail3','Air Mail No. 3','yellow','Odile Marchand','w04','mail',{i:2}),
 wings('mail4','Air Mail No. 4','teal','Hugh Penrose','m23','mail',{i:3}),
 wings('mail5','Air Mail No. 5','slate','Florence Gage','w04','mail',{i:4}),
 wings('mail6','Air Mail No. 6','plum','Isaac Dunmore','m16','mail',{i:5}),
 wings('drift','Vane No. 3½','cream','Josephine Vane','w11','drift'),
 wings('west','The Whisky Jack','green','Wendell Mercer','m16','west'),
 wings('tarn','La Buse','blue','Luc Lavoie','m23','tarn'),
 wings('crown','Corvenne Trainer','ochre','Edith Finlay','w08','crown')
]
export const flightOf=new Map(flights.map(f=>[f.id,f]))
const mails=flights.filter(f=>f.line==='mail').length
// They like to see what they are flying into: from about seven until about eight.
export const light=t=>{const h=mod(t,day);return h>70&&h<1400}
// Down in the water, or on the land, and what became of her after that.
export const wreck=110,mended=day
export function falling(d,now,o={}){
 const t=min(now-d.at,d.for),k=t/d.for
 // A long flat turn with her nose going down all the way round.
 const a=d.yaw+d.spin*t,R=d.v/d.spin
 o.x=d.x+R*(cos(d.yaw)-cos(a));o.z=d.z+R*(sin(d.yaw)-sin(a));o.yaw=wrap(a)
 o.y=d.y+(d.end-d.y)*(.35*k+.65*k*k);o.vy=(d.end-d.y)*(.35+1.3*k)/d.for
 o.down=true;o.throttle=0;o.steer=0;o.turn=0
 if(now-d.at<d.for){o.air=true;o.v=d.v;o.bank=clamp(d.spin*3.2,-.7,.7)*min(1,t/1.5);o.pitch=-.12-.34*k;o.turn=d.spin;return o}
 // What is left of her lies as she fell, and the lake takes it by and by.
 const s=now-d.at-d.for;o.air=false;o.v=0;o.vy=0;o.crashed=s;o.bank=.34*Math.sign(d.spin);o.pitch=-.3-.0022*s;if(d.wet)o.y=d.end-.35-.021*s
 return o
}
// Where she is now, and what she is doing there. Gives nothing for a plane that
// is not to be seen: one that is at the bottom of the lake.
export function flightAt(chart,f,now,state,o={}){
 const w=state?.[f.id]
 o.id=f.id;o.kind='plane';o.look=f.look;o.name=f.name;o.flight=f;o.hurt=w?.hp;o.down=false;o.crashed=undefined;o.port=null;o.onIce=false
 if(w?.down){if(now-w.down.at-w.down.for>wreck)return null;return falling(w.down,now,o)}
 const r=route(f.line),q=f.line==='mail'?mod(now+f.i*r.P/mails,r.P):mod(now+r.late,r.P);let k=r.parts[0]
 for(const p of r.parts)if(p.t<=q)k=p
 let t=q-k.t
 // Those with a bed to go to stay down after dark.
 if(k.c&&f.line!=='mail'){const begun=now-t;if(!light(begun)||!light(begun+k.T)){k=r.parts[0];t=1}}
 if(k.c){along(k.c,t,o);o.to=k.to;o.from=k.from;o.left=k.T-t}
 else{Object.assign(o,k.at,{y:0,v:0,vy:0,air:false,bank:0,pitch:0,turn:0,steer:0,throttle:0,port:k.port,to:k.to,left:k.T-t})}
 if(o.y<iceHeight&&bearingIce(chart,o.x,o.z)){o.y=iceHeight;o.onIce=!o.air}
 return o
}
export function flightsNear(chart,now,state,at,range,out=[]){
 out.length=0
 for(const f of flights){const o=flightAt(chart,f,now,state,f.seen??={});if(o&&hypot(o.x-at.x,o.z-at.z)<range)out.push(o)}
 return out
}
