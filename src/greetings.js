// What somebody does when you say good day to them. No two people answer the same
// way: one touches a hat, one waves, one only nods and gets on with it. All of it
// is laid over whatever they were at, so hands that are full stay full.
import * as T from 'three'
import {put,beckon} from './errands.js'
const {sin,cos,atan2,hypot,PI,min,max,floor}=Math
const ease=(x,a,b)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)},wrap=a=>atan2(sin(a),cos(a))
// Up, there for a while, and down again.
const span=(t,secs,up=.32,down=.42)=>ease(t,0,up)*(1-ease(t,secs-down,secs))
const limb=(b,s)=>s>0?b.L:b.R
// name: seconds, what it needs (0 no hands, 1 one hand, 2 both), and the pose of it.
export const gestures={
 wave:[1.9,1,(b,t,s)=>{if(s>0){beckon(b,t,.57,-.86,2.12)}else put(b.R,-1,[-.33+.05*sin(t*9.6),.47,-.2],{way:[.32*sin(t*9.6),1,-.12],palm:[0,.05,-1],elbow:[-.6,-.9,.1]});b.head.rotation.z+=s*-.06}],
 // Only the hand, down by the ribs, for somebody who does not like a fuss.
 little:[1.5,1,(b,t,s)=>{put(limb(b,s),s,[s*.27,.17,-.33],{way:[s*.3*sin(t*12),1,-.25],palm:[0,.1,-1],elbow:[s*.35,-1,.15]});b.head.rotation.x-=.05}],
 // Two fingers to the brim, or to where one would be.
 brim:[1.5,1,(b,t,s)=>{const up=ease(t,.12,.45)*(1-ease(t,.95,1.3)),dip=ease(t,.35,.6)*(1-ease(t,.8,1.15));put(limb(b,s),s,[s*(.3-.205*up),.18+.4*up,-.3+.075*up],{way:[-s*.62*up,.75,-.2],palm:[-s*.35,-.25,.9],elbow:[s*1,-.35,.05]});b.head.rotation.x-=.17*dip}],
 nod:[1.1,0,(b,t)=>{b.head.rotation.x-=.24*ease(t,.05,.3)*(1-ease(t,.35,.75));b.chest.rotation.x-=.05*ease(t,.05,.35)*(1-ease(t,.45,1))}],
 // Twice, and small: yes, yes, good day.
 nods:[1.5,0,(b,t)=>{b.head.rotation.x-=.15*max(0,sin(t*8.4))*(1-ease(t,1.05,1.4))}],
 // Chin up. It counts, at the docks.
 chin:[1,0,(b,t)=>{b.head.rotation.x+=.2*ease(t,.05,.25)*(1-ease(t,.32,.8))}],
 bow:[2,1,(b,t,s)=>{const k=ease(t,.15,.7)*(1-ease(t,1.1,1.75));b.chest.rotation.x-=.42*k;b.head.rotation.x-=.16*k;put(limb(b,s),s,[-s*.03,.2,-.235],{way:[-s*.96,.22,-.1],palm:[0,0,1],elbow:[s*.85,-.6,-.1]})}],
 // Skirts out, one foot back.
 curtsy:[1.8,2,(b,t)=>{const k=ease(t,.1,.6)*(1-ease(t,.95,1.6));b.hips.position.y-=.085*k;const a=.46*k;for(const [i,[th,calf]] of b.legs.entries()){th.rotation.x+=a*(i?1:.55);calf.rotation.x-=a*(i?2:1.75)}b.chest.rotation.x-=.12*k;b.head.rotation.x-=.2*k;for(const s of [1,-1])put(limb(b,s),s,[s*(.27+.09*k),-.27+.05*k,-.1],{way:[s*.35,-.85,-.25],palm:[-s*.6,0,.7],elbow:[s*.7,-.4,.6]})}],
 // Well, what can you do.
 shrug:[1.9,2,(b,t)=>{const k=ease(t,.1,.45)*(1-ease(t,1.1,1.6));b.head.rotation.z+=.13*k;b.head.rotation.x+=.04*k;for(const s of [1,-1]){put(limb(b,s),s,[s*(.27+.09*k),-.06+.13*k,-.27],{way:[s*(.35+.4*k),.05,-.85],palm:[0,1,-.15],elbow:[s*.5,-1,.35]})}}],
 // At something they thought of before you came.
 laugh:[2.2,1,(b,t,s)=>{const k=ease(t,.1,.4)*(1-ease(t,1.5,2.1)),h=sin(t*19)*k;b.head.rotation.x+=.13*k+.025*h;b.chest.rotation.x+=.05*k+.018*h;put(limb(b,s),s,[s*.05,.0+.006*h,-.235],{way:[-s*.95,.1,-.12],palm:[0,.1,1],elbow:[s*.8,-.7,0]})}],
 // Come here, or go on with you: it is the same hand.
 away:[1.7,1,(b,t,s)=>{const u=sin(max(0,t-.3)*7.5)*(1-ease(t,1.1,1.4));put(limb(b,s),s,[s*(.24+.05*u),.13,-.35-.04*u],{way:[s*.15,.35+.45*u,-.9],palm:[s*.1,-1,-.35],elbow:[s*.7,-1,.2]})}],
 heart:[1.8,1,(b,t,s)=>{const k=ease(t,.1,.45);put(limb(b,s),s,[s*.03,.21,-.225],{way:[-s*.93,.33,-.1],palm:[0,0,1],elbow:[s*.85,-.7,0]});b.head.rotation.x-=.11*k*(1-ease(t,1,1.5))}],
 // With the tune, from one foot to the other.
 sway:[6.2,0,(b,t)=>{b.chest.rotation.z+=.045*sin(t*2.6);b.head.rotation.z+=.07*sin(t*2.6-.5);b.head.rotation.x-=.06*max(0,sin(t*5.2))}],
 // On the beat, and nobody can say that they started it.
 beat:[5.6,2,(b,t)=>{const o=(.5-.5*cos(t*5.2))**1.6;b.head.rotation.x-=.07*(1-o);for(const s of [1,-1])put(limb(b,s),s,[s*(.034+.1*o),.02+.03*o,-.31],{way:[-s*.3,.5,-.8],palm:[-s,.05,0],elbow:[s*.75,-1,.05]})}],
 // Well played.
 clap:[3.1,2,(b,t)=>{const o=(.5-.5*cos(t*19))**1.3;b.head.rotation.x-=.04*sin(t*6);for(const s of [1,-1])put(limb(b,s),s,[s*(.034+.08*o),.12+.02*o,-.32],{way:[-s*.25,.8,-.5],palm:[-s,.05,0],elbow:[s*.8,-1,.05]})}],
 // Not in front of the fish.
 hush:[2,1,(b,t,s)=>{put(limb(b,s),s,[s*.035,.415,-.235],{way:[-s*.18,.98,.02],thumb:[-s*.25,.15,.95],elbow:[s*.55,-1,-.1]});b.head.rotation.x-=.05}]
}
// Who is likely to do what. Somebody with both hands full can still nod.
const manners={
 child:'wave wave little laugh nods chin',lass:'wave little laugh nods curtsy',lady:'curtsy little nod wave heart nods laugh',sir:'brim bow nod heart brim',rough:'chin nod brim little shrug wave chin',plain:'wave little nod brim nods shrug laugh away',
 old:'brim nods away nod heart shrug',guard:'nod chin nods',angler:'hush nod little hush'
},ladies=new Set(['goodwife','maid','crone','deckhand','abbess','lass'])
export function mannerOf({as='',child,job}={}){return job==='angler'?'angler':job==='guard'?'guard':child?as==='lass'?'lass':'child':as==='elder'||as==='crone'?'old':['lord','clerk','merchant','abbess'].includes(as)?ladies.has(as)?'lady':'sir':['docker','sailor','rover','smith','deckhand'].includes(as)?'rough':ladies.has(as)?'lady':'plain'}
// Nobody bows with their hat in your face, and nobody talks with their nose on yours: they take a step back first.
const leans=new Set(['bow','curtsy','laugh','heart','nod'])
export const ROOM=1.15
export const backOff=(d,dt)=>min(ROOM,d+dt*.9)
// Which one it is this time, never the one they did last. hands: how many are free; off: how far away you are.
export function chooseGesture(manner,hands,last,luck=Math.random(),off=9){
 const all=(manners[manner]||manners.plain).split(' '),fit=all.filter(n=>gestures[n][1]<=hands&&n!==last&&(off>1.45||!leans.has(n))),list=fit.length?fit:['nod','nods','chin'].filter(n=>n!==last)
 return list[floor(luck*list.length)%list.length]
}
// The parts of a person that take part in it.
export function partsOf(group){const bone=n=>group.getObjectByName(n),arm=f=>({a:bone('arm'+f),e:bone('elbow'+f),h:bone('hand'+f)});return {hips:bone('hips'),chest:bone('chest'),head:bone('head'),lids:bone('lids'),R:arm(-1),L:arm(1),legs:[-1,1].map(f=>['thigh','calf','foot'].map(n=>bone(n+f)))}}
const was=Array.from({length:15},()=>new T.Quaternion()),turn=new T.Quaternion(),Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0)
// Laid over a pose that is already set. m is what they have in mind: at, secs and
// gesture come from outside, the rest is kept here. dx, dy, dz: from their eyes
// to yours, with the way they are facing.
export function attend(b,m,dt,dx,dy,dz,facing){
 m.t=(m.t??0)+dt
 const on=m.t<m.secs?1:0,ask=on?6.5:3.2;m.k=(m.k??0)+((on?1:0)-(m.k??0))*(1-Math.exp(-dt*ask))
 if(!on&&m.k<.004)return false
 const g=gestures[m.gesture],t=m.t-.18
 if(g&&t>0&&t<g[0]){
  const bones=[b.hips,b.chest,b.head,b.R.a,b.R.e,b.R.h,b.L.a,b.L.e,b.L.h,...b.legs.flat()],w=span(t,g[0]),y=b.hips.position.y
  bones.forEach((q,i)=>was[i].copy(q.quaternion));g[2](b,t,m.side||-1)
  b.hips.position.y=y+(b.hips.position.y-y)*w
  bones.forEach((q,i)=>q.quaternion.copy(was[i].slerp(q.quaternion,w)))
 }
 // They look at whoever it was, as far round as a neck goes.
 const yaw=max(-1.5,min(1.5,wrap(atan2(-dx,-dz)-facing))),up=max(-.5,min(.5,atan2(dy,hypot(dx,dz)))),near=Math.abs(wrap(atan2(-dx,-dz)-facing))>2.4?.35:1
 b.chest.quaternion.premultiply(turn.setFromAxisAngle(Y,yaw*.24*m.k*near));b.head.quaternion.premultiply(turn.setFromAxisAngle(X,up*.8*m.k)).premultiply(turn.setFromAxisAngle(Y,yaw*.62*m.k*near))
 if(b.lids)b.lids.scale.z=1+min(1,(m.smile??.6)*m.k)
 return true
}

// The reply starts on the key press. The server may still be a pace
// behind, or may never send a stop. Don't walk through the listener
// while waiting for it. Rejoin the same walk on its own clock.
export function answering(h,time,eye,p){
 const a=h.answer
 if(!a)return p
 if(time>=a.end)return p
 if(!a.walk)return a.pose
 const dx=a.x-eye.x,dz=a.z-eye.z
 const yaw=atan2(dx,dz)
 return {...a.pose,x:a.x,z:a.z,a:yaw,walking:false,clip:a.pose.thing?'idle':'chat',run:time-a.start}
}
