// What people do when they have got to where they were going.
import {Matrix4,Quaternion,Vector3} from 'three'
const {sin,cos,PI,max,min,floor}=Math
const ease=(x,a,b)=>{x=min(1,max(0,(x-a)/(b-a)));return x*x*(3-2*x)}
const bend=(b,y)=>{b.hips.position.y-=y;const k=Math.acos(max(.2,1-y/.86));for(const [thigh,calf]of b.legs){thigh.rotation.x+=k;calf.rotation.x-=2*k}}
// -x on an arm hangs back and +x swings up in front. b.R is the hand that is
// free. The other may have a basket in it, and then it keeps out of things.
// Both arms at once: how far up in front, how far bent, how far to the middle.
const arms=(b,x,e,n=0,X=x,E=e,N=n)=>{b.L.a.rotation.set(x,n,.1);b.L.e.rotation.set(e,n*.5,0);b.L.h.rotation.set(-.1,0,0);b.R.a.rotation.set(X,-N,-.1);b.R.e.rotation.set(E,-N*.5,0);b.R.h.rotation.set(-.1,0,0)}
// A wave: the elbow stays by the ribs, and the forearm goes to and fro with the
// palm to whoever it is for.
export const beckon=(b,t,x,y,flex,k=1)=>{const s=.34*k*sin(t*9.6);b.L.a.rotation.set(x+.04*s,y,.05,'YZX');b.L.e.rotation.set(flex-.7*s,0,.64*s);b.L.h.rotation.set(-.1*k,-.55*k,.2*k*sin(t*9.6-.8))}
// Down on a thwart, with the feet out in front.
// An arm sent to a place: the shoulder and the elbow are worked out from where
// the palm has to be. on: 'chest', or null for the ground they stand on. way:
// where the fingers point; palm: what the palm looks at, or thumb: where that is.
const vec=(x=0,y=0,z=0)=>new Vector3(x,y,z),C=new Matrix4(),qC=new Quaternion(),S=vec(),W=vec(),F=vec(),U=vec(),X=vec(),axis=vec(),pole=vec(),up=vec(),low=vec(),M=new Matrix4(),q1=new Quaternion(),q2=new Quaternion(),aim=new Quaternion(),half=new Quaternion(),flat=vec(),down=.085
const frame=(bone,m)=>{m.identity();for(let b=bone;b?.isBone;b=b.parent){b.updateMatrix();m.premultiply(b.matrix)}return m}
export function put(limb,s,at,{on='chest',way,palm,thumb,elbow}={}){
 frame(limb.a.parent,C);C.decompose(flat,qC,X);const chest=on==='chest'
 W.set(...at);F.set(...way).normalize();if(chest){W.applyMatrix4(C);F.applyQuaternion(qC)}
 if(thumb){U.set(...thumb);if(chest)U.applyQuaternion(qC)}else{U.set(...palm);if(chest)U.applyQuaternion(qC);U.crossVectors(F,U).multiplyScalar(s)}
 U.addScaledVector(F,-U.dot(F)).normalize()
 // Fingers are -y of the hand, the thumb is -z of it.
 up.copy(F).negate();low.copy(U).negate();X.crossVectors(up,low);aim.setFromRotationMatrix(M.makeBasis(X,up,low))
 W.addScaledVector(F,-down);S.copy(limb.a.position).applyMatrix4(C)
 const a=limb.e.position.length(),f=limb.h.position.length(),d=Math.max(.12,Math.min(W.distanceTo(S),(a+f)*.997));axis.subVectors(W,S).normalize()
 const along=(d*d+a*a-f*f)/(2*d),out=Math.sqrt(Math.max(1e-6,a*a-along*along))
 pole.set(...(elbow||[s*.55,-.85,.3])).applyQuaternion(qC);pole.addScaledVector(axis,-pole.dot(axis)).normalize()
 // The upper arm, with the hinge of the elbow square to the bend.
 up.copy(axis).multiplyScalar(along).addScaledVector(pole,out).normalize();low.copy(axis).multiplyScalar(d).addScaledVector(up,-a).normalize()
 const bent=Math.acos(max(-1,min(1,up.dot(low))));flat.copy(low).addScaledVector(up,-low.dot(up));if(flat.lengthSq()<1e-6)flat.copy(pole).negate().addScaledVector(up,pole.dot(up));flat.normalize()
 const y=up.clone().negate(),z=flat.clone().negate();X.crossVectors(y,z);q1.setFromRotationMatrix(M.makeBasis(X,y,z))
 limb.a.quaternion.copy(q2.copy(qC).invert().multiply(q1))
 limb.e.quaternion.setFromAxisAngle(vec(1,0,0),bent);q1.multiply(limb.e.quaternion)
 // Half of the turn of the wrist is done by the forearm.
 q2.copy(q1).invert().multiply(aim);const twist=2*Math.atan2(q2.y,q2.w),t=Math.atan2(sin(twist),cos(twist))*.55
 half.setFromAxisAngle(vec(0,1,0),t);limb.e.quaternion.multiply(half);q1.multiply(half);limb.h.quaternion.copy(q1.invert().multiply(aim))
}
// A galley's wheel: how large, how high its middle, and how far in front of whoever holds it.
export const helm={k:1.2,y:1.02,off:.5}
const both=(b,f)=>{for(const s of [1,-1])f(s>0?b.L:b.R,s)}
// Round something wide, and under something that is not.
// Palm against the end plank, fingertips curled under the bottom rail.
const wide=b=>both(b,(l,s)=>put(l,s,[s*.341,-.064,-.348],{way:[-s*.36,-.79,-.52],palm:[-s,.36,0]}))
const cradle=b=>both(b,(l,s)=>put(l,s,[s*.163,-.112,-.363],{way:[-s*.72,.06,-.69],palm:[0,1,0]}))
// Both arms wrapped over the top of the head.
const cower=(b,q)=>both(b,(l,f)=>put(l,f,[f*(.07+q),.6-.02*f,-.1-.03*f],{way:[-f*.6,.3,.72],palm:[-f*.2,-.86,-.4],elbow:[f*.9,.3,-.6]}))
// A hand on the outside of what lies along the shoulder.
const steady=b=>put(b.L,1,[.335,.41,-.27],{way:[-.1,.92,-.3],palm:[-1,0,0],elbow:[.5,-.8,-.35]})
// The other hand on the same handle: tilt is how the tool lies in the first one,
// and by how much further along it the second takes hold.
const H=new Matrix4(),qH=new Quaternion(),grip=vec(),shaft=vec()
const second=(b,tilt,by,way=[.55,-.35,-.75],aside=0)=>{
 frame(b.L.h,H);H.decompose(grip,qH,X);shaft.set(0,cos(tilt),sin(tilt)).applyQuaternion(qH);grip.set(0,-down,0).applyMatrix4(H).addScaledVector(shaft,by)
 if(aside)grip.addScaledVector(up.set(0,-sin(tilt),cos(tilt)).applyQuaternion(qH),aside)
 put(b.R,-1,grip.toArray(),{on:null,way,thumb:shaft.toArray(),elbow:[-.6,-.8,.15]})
}
// A hand on a handle that points from it towards along, in the frame of the
// ground. tilt is how the crowd carries that tool.
const wield=(l,s,at,along,palm,tilt,elbow)=>{
 const D=vec(...along).normalize(),x=vec(...palm);x.addScaledVector(D,-x.dot(D)).normalize().multiplyScalar(-s);const e=vec().crossVectors(x,D),y=D.clone().multiplyScalar(cos(tilt)).addScaledVector(e,-sin(tilt)),z=D.multiplyScalar(sin(tilt)).addScaledVector(e,cos(tilt))
 put(l,s,at,{on:null,way:y.negate().toArray(),thumb:z.negate().toArray(),elbow})
}
const mid3=(a,b,c,u)=>a.map((v,i)=>v*(1-u)*(1-u)+(4*b[i]-v-c[i])*u*(1-u)+c[i]*u*u)
// Where a fiddle goes, in the frame of the chest, and what crosses it.
export const violin=(()=>{const y=vec(-.44,-.04,-.9).normalize(),z=vec(.3,.95,-.1);z.addScaledVector(y,-z.dot(y)).normalize();const x=vec().crossVectors(y,z),o=vec(-.075,.42,-.115).addScaledVector(y,.17);return {x,y,z,o,at:(u,v,w=0)=>o.clone().addScaledVector(x,u).addScaledVector(y,v).addScaledVector(z,w)}})()
const aboard=(b,calf)=>{b.hips.position.y-=.42;for(const [thigh,low,foot]of b.legs){thigh.rotation.x=1.42;low.rotation.x=calf;foot.rotation.x=.1}}
const dip=(b,t,f)=>{
 const c=t/1.68%1,pull=ease(c,.04,.5)*(1-ease(c,.6,.98)),out=1-pull,lift=ease(c,.5,.64)*(1-ease(c,.86,1)),low=f>0?b.L:b.R,top=f>0?b.R:b.L
 aboard(b,-2.05);b.chest.rotation.x-=.12+.24*out;b.chest.rotation.y+=f*(.3*out-.12);b.chest.rotation.z-=f*.07*pull;b.head.rotation.x+=.1*out;b.head.rotation.y=-f*.2*out
 low.a.rotation.set(1.12-.95*pull+.12*lift,-f*.05,f*(.16+.12*lift));low.e.rotation.set(.18+.3*pull+.2*lift,0,0);low.h.rotation.set(-.1,0,0)
 top.a.rotation.set(1.72-.42*pull+.1*lift,f*.62,-f*.1);top.e.rotation.set(.62+.12*pull,f*.35,0);top.h.rotation.set(-.2,0,0)
}
const ledger=(b,y=0)=>put(b.L,1,[.11,.07+y,-.295],{way:[0,.45,-.9],thumb:[0,1,.5]})
export const bellowsWidth=t=>.95+.18*sin(t*2.2)
export const acts={
 sing(b,t){
  const s=.5+.5*sin(t*.7)
  b.R.a.rotation.set(.6+.5*s,0,-.5-.3*s);b.R.e.rotation.x=.5
  b.L.a.rotation.set(.35,0,.35+.2*s);b.L.e.rotation.x=.8
  b.head.rotation.x=.16+.08*sin(t*3);b.chest.rotation.y=.2*sin(t*.6)
 },
 // Turning things over on a stall. Picks one up, holds it to the light.
 browse(b,t){
  const c=t*.42%1,out=ease(c,.08,.2)*(1-ease(c,.3,.42)),up=ease(c,.36,.48)*(1-ease(c,.78,.9)),s=sin(t*.7)
  b.chest.rotation.x-=.1+.16*out;b.chest.rotation.y+=.1*s-.12*out;b.head.rotation.x-=.3-.24*up;b.head.rotation.y=.24*s*(1-up)
  b.R.a.rotation.set(.3+.75*out+.5*up,.05,-.05);b.R.e.rotation.set(.45-.2*out+1.35*up,.1*up,0);b.R.h.rotation.set(-.2,.4*out+1.1*up,0)
 },
 // Winding a bucket up, and a look down to see that it is coming.
 draw(b,t,o){
  const a=t*3.1,look=ease(sin(t*.36),.72,.95)
  b.chest.rotation.x-=.24+.07*sin(a)+.2*look;b.head.rotation.x-=.16+.3*look;bend(b,.03)
  b.R.a.rotation.set(1.0+.3*sin(a),0,-.12);b.R.e.rotation.set(.62+.36*cos(a),0,0)
  if(!o.loaded){b.L.a.rotation.set(1.0+.3*sin(a+.3),0,.12);b.L.e.rotation.set(.62+.36*cos(a+.3),0,0)}
 },
 warm(b,t,o){
  const rub=ease(sin(t*.55),.2,.5),r=sin(t*8.5)*rub
  b.chest.rotation.x-=.1;b.head.rotation.x-=.13;b.head.rotation.y=.22*sin(t*.37)
  b.R.a.rotation.set(.74+.06*r,.18*rub,-.16+.12*rub);b.R.e.rotation.set(.86+.12*r,-.5*rub,0);b.R.h.rotation.set(.62-.5*rub,1.2*rub,0)
  if(!o.loaded){b.L.a.rotation.set(.74-.06*r,-.18*rub,.16-.12*rub);b.L.e.rotation.set(.86-.12*r,.5*rub,0);b.L.h.rotation.set(.62-.5*rub,-1.2*rub,0)}
 },
 // Held up to the light, and now and then a page.
 // The ledger stays in the left hand while the right follows the line.
 read(b,t){
  const n=sin(t*.5),turn=ease(sin(t*.7),.93,1),s=.012*sin(t*.9);b.head.rotation.x=-.24-.08*ease(sin(t*.21),.1,.6);b.head.rotation.y=.095*n-.12*turn;b.head.rotation.z=.062*turn;b.chest.rotation.x+=.02;b.hips.rotation.z=.03*n
  ledger(b,s)
  put(b.R,-1,[-.075+.12*turn,.111+s+.07*turn,-.318-.06*turn],{way:[.7,.5,-.5],palm:[.1,.5,-.8]})
 },
 ledger(b,t){ledger(b,.012*sin(t*3))},
 count(b,t){acts.tally(b,t,{book:true});ledger(b)},
 // A tally: point, count, start again.
 tally(b,t,{book}={}){
  const n=floor(t*1.35),f=t*1.35-n,at=((n*7)%5-2)*.13,jab=sin(PI*min(1,f*1.6))
  b.head.rotation.x=-.12+.03*jab;b.head.rotation.y=at*.8;b.chest.rotation.y+=at*.35
  if(book){
   // Count across a line with a fingertip, looking up at the stock
   // at the end of the line. Keep the same beat as the spoken tally.
   const look=ease(sin(t*1.69),.46,.93)
   b.head.rotation.x-=.18*(1-look)
   put(b.R,-1,[-.028+at*.19-.12*look,.15-.04*jab-.05*look,-.32-.23*look],
    {way:[.7-.46*look,.4-.65*look,-.65],palm:[0,-.75,-.5]})
   return
  }
  b.R.a.rotation.set(1.12+.1*jab,at,-.06);b.R.e.rotation.set(.36-.16*jab,0,0);b.R.h.rotation.set(-.12+.2*jab,.4,0)
 },
 // Knees, not the back. Up with it, a moment to feel the weight, and down.
 lift(b,t){
  const c=t*.19%1,low=1-ease(c,.12,.3)*(1-ease(c,.62,.8)),hold=1-low
  bend(b,.26*low);b.chest.rotation.x-=.62*low+.02-.1*hold;b.head.rotation.x=.18*low-.02;wide(b)
 },
 // Both hands up at the line, along it a little, and down for the next one.
 peg(b,t){
  const c=t/5.2%1,low=ease(c,.52,.64)*(1-ease(c,.8,.93)),up=1-low,along=.16*sin(c*2*PI),nip=.05*sin(t*7)*up
  bend(b,.16*low);b.chest.rotation.x-=.5*low-.07*up;b.chest.rotation.y+=along*up;b.head.rotation.x+=.2*up-.16*low;b.head.rotation.y=along*.7
  b.R.a.rotation.set(.8+1.72*up+nip,.1,-.08-.1*up);b.R.e.rotation.set(.25+.34*up-nip,-.1,0);b.R.h.rotation.set(-.1+.25*up,.5,0)
  b.L.a.rotation.set(.84+1.6*up-nip,-.1,.08+.14*up);b.L.e.rotation.set(.25+.42*up,.1,0);b.L.h.rotation.set(-.1+.25*up,-.5,0)
 },
 // One hand holds the cork line steady while the other threads
 // the shuttle through a mesh and pulls the knot tight.
 net(b,t){
  const c=t/2.9%1,tug=ease(c,.44,.68)*(1-ease(c,.72,1)),loop=sin(c*2*PI)
  b.chest.rotation.x-=.16-.1*tug;b.head.rotation.x-=.32-.08*tug;b.head.rotation.y=.15*tug
  put(b.L,1,[.122,.104,-.34],{way:[-.53,-.7,-.25],thumb:[0,.2,-1]})
  put(b.R,-1,[-.045-.21*tug,.042+.104*tug+.035*loop,-.338+.16*tug+.04*loop],{way:[.81,-.21,-.32],thumb:[0,1,.2]})
 },
 pour(b,t){
  const c=t/5.6%1,tip=ease(c,.24,.46)*(1-ease(c,.66,.83))
  b.chest.rotation.x-=.13+.1*tip;b.head.rotation.x-=.25
  put(b.L,1,[.21,.1+.092*tip,-.36],{way:[-.78,-.15,-.62],thumb:[-tip,1-tip,.15]})
  put(b.R,-1,[-.064,.012,-.38],{way:[.76,-.3,-.46],thumb:[0,.92,.3]})
 },
 smoke(b,t){
  const c=t/8.7%1,draw=ease(c,.24,.37)*(1-ease(c,.62,.73))
  b.head.rotation.x+=.09*draw;b.head.rotation.y=-.11*(1-draw)
  put(b.L,1,[.19-.11*draw,.094+.37*draw,-.3+.073*draw],{way:[-.67,.45,.63],thumb:[0,1,0]})
 },
 mend(b,t,o){
  const s=sin(t*2.6),p=ease(sin(t*.47),.5,.9);b.chest.rotation.x-=.34;b.head.rotation.x-=.26;b.head.rotation.y=.12*sin(t*.6)
  if(o.loaded){
   b.R.a.rotation.set(.92+.1*s+.3*p,.12,-.1);b.R.e.rotation.set(.9-.34*max(0,s)+.3*p,-.35,0);b.R.h.rotation.set(-.1+.3*s,.5,0)
  }else{
   // Pin the work to the barrel or bench and pull each stitch tight.
   // The wrists follow the work, even on long-armed figures.
   const pull=max(0,s)**2,y=.954/(o.size||1)
   if(y<.935)bend(b,.935-y)
   put(b.L,1,[.094,y,-.60],{on:null,way:[-.3,-.23,-1],palm:[0,-1,0]})
   put(b.R,-1,[-.046-.14*pull,y+.004+.16*pull+.073*p,-.592+.115*pull+.04*s],
    {on:null,way:[.34,-.22,-1],palm:[0,-1,0]})
  }
 },
 tend(b,t){
  const s=.5-.5*cos(t*1.5);bend(b,.06+.055*s)
  b.hips.rotation.y=.16*sin(t*.75)
  b.L.a.rotation.set(.32+.44*s,-.22,.19);b.L.e.rotation.set(.41+.33*(1-s),-.28,0);b.chest.rotation.x-=.44+.1*s;b.head.rotation.x-=.14;b.head.rotation.y=.2*sin(t*.6)
  b.R.a.rotation.set(.98+.24*s,.1*sin(t*.8),-.05);b.R.e.rotation.set(.42-.2*s,0,0);b.R.h.rotation.set(-.3+.4*s,.3,0)
 },
 // A walk has no arrival time. While a knock or a chat blends back into
 // walking, use the animation clock so the chest and arms keep a pose.
 // Three knocks, step back, straighten up. Nobody in. Three more.
 knock(b,t,o){
  const s=(o.since??t)%8.5,k=s<1.5?max(0,sin(s*13)):0,up=1-ease(s,1.5,2.1),wait=1-up
  b.R.a.rotation.set(.2+1.0*up,.05,-.1);b.R.e.rotation.set(.3+1.0*up+.28*k,0,0);b.R.h.rotation.set(-.1-.2*k,.9*up,0)
  b.head.rotation.x=.06*wait;b.head.rotation.y=wait*.5*sin(max(0,s-3)*1.1)*ease(s,3,4);b.chest.rotation.y+=.1*wait*sin(s)
 },
 // A hand up against the light off the water.
 gaze(b,t){
  const up=ease(sin(t*.31+1),-.1,.25),s=sin(t*.4)
  b.head.rotation.y=.46*s;b.chest.rotation.y+=.16*s;b.head.rotation.x=.03
  b.R.a.rotation.set(.12+1.3*up,.2*up,-.1-.5*up);b.R.e.rotation.set(.24+1.7*up,-.4*up,0);b.R.h.rotation.set(.1,.9*up,0);b.hips.rotation.z=.035*s
 },
 // Taking it in turns, more or less.
 chat(b,t,o){
  const s=o.since??t,n=floor(s/3.4),mine=(n%2===0)===!!o.first,f=s/3.4-n,on=ease(f,0,.12)*(1-ease(f,.88,1)),w=(.5+.5*cos(t*2.7))**3,v=(.5+.5*cos(t*1.9+1))**4
  b.chest.rotation.y+=.07*sin(t*.8)
  if(mine){
   b.head.rotation.x=.03+.05*sin(t*5.1)*on;b.head.rotation.z=.05*sin(t*1.7)*on;b.chest.rotation.x-=.04*on
   b.R.a.rotation.set(.18+(.42+.3*w)*on,-.05,-.08-.2*v*on);b.R.e.rotation.set(.3+(.75+.35*w)*on,.1,0);b.R.h.rotation.set(-.05,(.6+.7*v)*on,0)
   if(!o.loaded){b.L.a.rotation.x=.12+.36*v*on;b.L.e.rotation.x=.3+.75*v*on}
  }else{
   const nod=ease(sin(t*.9+2),.6,.9);b.head.rotation.x=.02-.09*nod*(.5+.5*sin(t*7));b.head.rotation.z=.07
   // Listening. Rest one hand over the other near the belt, turning
   // from the shoulders instead of swinging the forearms out sideways.
   put(b.R,-1,[.028,.074,-.243],{way:[.98,-.16,-.08],palm:[0,-.45,1]})
   if(!o.loaded)put(b.L,1,[-.047,.022,-.207],{way:[-.98,.14,-.12],palm:[0,.72,.65]})
  }
 },
 watch(b,t){b.head.rotation.y=.6*sin(t*.33);b.chest.rotation.y+=.15*sin(t*.33-.3)},
 // --- Work. The tool is in the right hand, which is limb 1. ---
 // The axe goes back over the shoulder, comes round, bites, and is pulled out.
 chop(b,t){
  const c=t/1.55%1,back=ease(c,.05,.42)*(1-ease(c,.46,.58)),hit=ease(c,.46,.58)*(1-ease(c,.76,1)),jar=hit*max(0,1-(c-.58)*14)*(c>.58),low=1-back
  bend(b,.02+.05*hit);b.chest.rotation.y+=-.3*back+.12*hit;b.chest.rotation.x-=.12*low+.2*hit-.08*back;b.head.rotation.y=.24*back-.1*hit;b.head.rotation.x-=.06
  const at=mid3([.09,.93-.09*hit+.03*jar,-.5-.1*hit],[.17,1.62,-.42],[.29,1.6,-.04],back),D=mid3([-.06,.12-.45*hit,-.99],[.02,.93,-.36],[.1,.28,.95],back),l=Math.hypot(...D),by=.36+.0*back
  wield(b.L,1,at,D,[-1,0,.1],-2.3,[.8,-.5,.3]);const two=at.map((v,i)=>v-D[i]/l*by)
  wield(b.R,-1,two,D,[1,.1,0],-2.3,[-.7,-.6,.2]);b.hips.rotation.y=-.12*back+.08*hit
 },
 hammer(b,t,o={}){
  const c=t/.92%1,up=ease(c,.05,.5)*(1-ease(c,.54,.68)),rest=ease(sin(t*.41),.86,.95),k=up*(1-rest)
  b.chest.rotation.x-=.2-.06*k;b.chest.rotation.y+=-.14*k;b.head.rotation.x-=.2;bend(b,.006)
  // The face is the flat end of the head, opposite the narrow peen.
  const link=o.work==='chain',height=link?1.206/o.size:.975
  wield(b.L,1,[.14,height+.29*k,-.57+.15*k],[0,.08+.95*k,-1+.81*k],[-1,0,0],-1.75)
  put(b.R,-1,[-.15,link?1.04/o.size:.92,-.65],{on:null,way:[.25,-.2,-1],palm:[0,-1,0]})
 },
 // In, lean on it, up and over the shoulder.
 dig(b,t){
  const c=t/2.3%1,down=ease(c,0,.16)*(1-ease(c,.36,.52)),toss=ease(c,.5,.64)*(1-ease(c,.72,.95))
  bend(b,.012+.04*down);b.chest.rotation.x-=.34+.28*down-.24*toss;b.chest.rotation.y+=.1*down-.62*toss;b.head.rotation.x-=.12-.1*toss;b.head.rotation.y=.4*toss
  const out=.25+.22*down+.32*toss
  wield(b.L,1,[.18-.31*toss,.854-.222*down+.17*toss,-.375-.155*down],[-.22+.44*toss,1-.38*toss,out],[-1,0,0],-.95)
  second(b,-.95,.43,[.7,-.5,-.4])
 },
 // Out, down, and draw it home.
 hoe(b,t){
  const c=t/1.6%1,out=ease(c,.05,.3)*(1-ease(c,.42,.82)),drop=ease(c,.3,.42)*(1-ease(c,.85,1)),r=ease(sin(t*.31),.9,.97),k=1-r
  b.chest.rotation.x-=(.26+.14*out+.08*drop)*k;b.head.rotation.x-=.14*k;b.chest.rotation.y+=.1
  wield(b.L,1,[.135,1.13-.089*drop,-.38-.135*out],[-.2,1,.21+.24*out],[-1,0,0],-1.12)
  second(b,-1.12,.3)
 },
 saw(b,t){
  const s=sin(t*5.2),r=ease(sin(t*.33),.88,.96),k=1-r
  bend(b,.02);b.chest.rotation.x-=.5+.05*s*k-.36*r;b.chest.rotation.y+=.1*s*k;b.head.rotation.x-=.05
  // Run the saw across the trestle. The free hand steadies the
  // board on the other side of the cut.
  put(b.L,1,[.14,.873+.026*r,-.49-.155*s*k],{on:null,way:[0,-.12,-1],thumb:[0,1,-.12],elbow:[.54,-.5,.65]})
  put(b.R,-1,[-.16,.843,-.68],{on:null,way:[.24,-.13,-1],palm:[0,-1,0]})
 },
 // Seed out of the crook of one arm, a cast with every other step.
 sow(b,t){
  const c=t/1.4%1,out=ease(c,.1,.42)*(1-ease(c,.6,.95));b.chest.rotation.y+=-.36*out+.1;b.head.rotation.x-=.16
  arms(b,.5+.35*out,1.15-.95*out,.5-1.1*out,.32,1.35,.35)
 },
 reap(b,t){
  const c=t/2.1%1,k=ease(c,.08,.5)-ease(c,.56,.96),s=k*2-1
  bend(b,.02);b.chest.rotation.x-=.36;b.chest.rotation.y+=.48*s;b.head.rotation.y=-.3*s;b.head.rotation.x-=.1;b.hips.rotation.y=.18*s
  // Roll the haft over a level arc in front of the boots. The second
  // hand is above the little cross-grip, on the curved part of the snath.
  const a=.82*s-.41,x=sin(a),z=cos(a)
  wield(b.L,1,[.06-.36*x,.795+.04*(1-k),-.19-.33*z],[.57*x,.82,.57*z],[-z,0,x],-1.1)
  second(b,-1.1,.36,[.8,-.3,-.4],.04)
 },
 stir(b,t){
  const a=t*2.5,taste=ease(sin(t*.29),.93,.97);b.chest.rotation.x-=.26-.2*taste;b.head.rotation.x-=.2-.24*taste;b.chest.rotation.y+=.05*sin(a)
  // The pan has its handle at -Z. Keep the rim level while the other
  // hand stirs, and taste from the spoon, without lifting the pan.
  put(b.L,1,[.194,1.04,-.28],{on:null,way:[-.52,0,-.86],thumb:[0,1,0]})
  put(b.R,-1,[.036+.047*cos(a),1.146+.36*taste,-.516+.045*sin(a)+.29*taste],{on:null,way:[.7,-.64+.64*taste,-.3],thumb:[.56,.72,-.2]})
 },
 // The sling is measured at its lowest point. Curl up from the hips
 // with the heels and shoulders supported by the rising ends.
 hammock(b,t){
  const breath=sin(t*PI/2)
  b.hips.position.set(0,.155,.038)
  b.hips.rotation.set(PI/2,0,0)
  for(const [thigh,calf,foot] of b.legs){
   thigh.rotation.x=.53;calf.rotation.x=-.21;foot.rotation.x=.22
  }
  b.chest.rotation.set(-.45-.014*breath,0,0)
  b.head.rotation.set(-.15,.24,0)
  arms(b,.21,1.51,.66,.26,1.63,.75)
 },
 // Hold the left forearm still and draw the dressing tight.
 bandage(b,t){
  const wind=t*PI,pull=.5+.5*cos(wind)
  bend(b,.075)
  b.chest.rotation.x=-.24;b.head.rotation.set(-.39,-.15,.04)
  put(b.L,1,[-.12,-.2,-.28],{way:[-.94,.06,-.34],thumb:[0,1,0]})
  put(b.R,-1,[.02+.065*pull,-.22+.085*sin(wind),-.27-.093*cos(wind)],{way:[.89,-.34,-.3],thumb:[0,1,0]})
 },
 // Down on something knee high, elbows on the knees now and then.
 sit(b,t){
  const s=sin(t*.43),e=ease(sin(t*.17),.2,.6);b.hips.position.y-=.42
  for(const [thigh,calf,foot]of b.legs){thigh.rotation.x=1.45;calf.rotation.x=-1.5;foot.rotation.x=.05}
  b.chest.rotation.x-=.1+.24*e;b.head.rotation.x=.04+.16*e;b.head.rotation.y=.34*s
  arms(b,.5+.2*e,.9+.1*e,.12,.5+.2*e,.9,.12)
 },
 sweep(b,t){
  const s=sin(t*2.9),r=ease(sin(t*.27),.9,.97),k=1-r;b.chest.rotation.x-=.2*k;b.chest.rotation.y+=.3*s*k;b.head.rotation.x-=.18*k
  const a=s*k*.48
  wield(b.L,1,[.105,1.09,-.34],[.52*sin(a),.854,.52*cos(a)],[-cos(a),0,sin(a)],-1.12)
  second(b,-1.12,-.31)
 },
 caulk(b,t){
  const p=t%4,c=p%.8,k=p<3.2?ease(c,0,.35)*(1-ease(c,.35,.78)):0
  b.chest.rotation.x=-.13;b.head.rotation.x=-.14
  put(b.L,1,[.055,1.17,-.49],{on:null,way:[-.45,-1,0],thumb:[0,0,-1]})
  // The mallet's end cap meets the butt of the iron at the bottom
  // of each stroke. Its handle stays clear of the hand on the iron.
  wield(b.R,-1,[-.194+.082*k,1.46-.226*k,-.16-.132*k],[.93,-.36,-.25*(1-k)],[0,0,-1],-1.2)
 },
 kindle(b,t){
  const k=ease(t,.12,1.05)*(1-ease(t,3.5,4.4)),j=.012*sin(t*5.1)*k;b.chest.rotation.x+=.1*k;b.head.rotation.x+=.42*k;b.head.rotation.y=.1*k
  put(b.R,-1,[-.27+.1*k+j,-.11+.72*k,-.33-.02*k],{way:[.25,.1+.5*k,-1],thumb:[0,1,.12],elbow:[-.7,-.8,.25]})
  if(k>.02)put(b.L,1,[-.15*k+.2*(1-k)+j,-.3+.42*k,-.2-.14*k],{way:[-.6*k,-.6*(1-k)+.1,-1],thumb:[0,1,.12],elbow:[.8,-.7,.2]})
 },
 // On the back of a rope with everybody else on it.
 heave(b,t,o={}){
  const c=t/2.2%1,pull=ease(c,.1,.45)*(1-ease(c,.72,.98));bend(b,.03+.05*pull);b.hips.position.z+=.16*pull
  b.chest.rotation.x+=.04+.3*pull;b.head.rotation.x-=.12+.14*pull
  if(o.work==='winch'){
   b.hips.position.z-=.14*pull
   b.chest.rotation.x-=.21+.32*pull
   // Brace on the near bar. Its centre line is 79 cm above the
   // platform and it lies across the fall of the stair.
   for(const side of [-1,1]){
    const r=1.176+.095*side
    put(side>0?b.L:b.R,side,[(r*sin(.34)-.39)/o.breadth,1.159/o.size,(r*cos(.34)-1.66)/o.breadth],
     {on:null,way:[-side,-.2,-.25],palm:[0,-1,0]})
   }
  }else arms(b,1.25-.15*pull,.2+1.05*pull,.22,1.18-.15*pull,.5+.95*pull,.22)
 },
 // --- When somebody has a sword out. ---
 // Hands where they can be seen, and not quite still.
 surrender(b,t){
  const s=sin(t*3.49),q=.012*sin(t*22.7);bend(b,.012);b.chest.rotation.x+=.05+.02*s;b.head.rotation.x-=.1;b.head.rotation.y=.12*sin(t*1.745);b.hips.rotation.z=.02*s
  both(b,(l,f)=>put(l,f,[f*(.33+.01*s),.4+.02*s+q*f,-.17],{way:[f*.12,.98,.05],palm:[0,.05,-1],elbow:[f*.95,-.75,.05]}))
 },
 // Down on the heels with both arms over the head.
 crouch(b,t){
  const s=sin(t*1.963),q=.01*sin(t*25.5),k=1.27;b.hips.position.y-=.585-.012*s;b.hips.position.z+=.1
  b.legs.forEach(([thigh,calf,foot],i)=>{thigh.rotation.x+=k+(i?.1:.42);calf.rotation.x-=2*k-(i?.1:.05);foot.rotation.x+=i?.95:.45})
  b.chest.rotation.x-=.62+.03*s;b.head.rotation.x-=.5;b.head.rotation.y=.16*sin(t*.98);cower(b,q)
 },
 // The same without leaving the bench.
 huddle(b,t){
  const s=sin(t*1.963),q=.01*sin(t*25.5);b.hips.position.y-=.42
  for(const [thigh,calf,foot]of b.legs){thigh.rotation.x=1.5;calf.rotation.x=-1.62;foot.rotation.x=.1}
  b.chest.rotation.x-=.78+.03*s;b.head.rotation.x-=.4;b.head.rotation.y=.12*sin(t*.98);cower(b,q)
 },
 // One in ten has an opinion about it.
 brandish(b,t){
  const lift=.5+.5*sin(2*PI*t/2.6)
  b.head.rotation.x=.14*lift;b.chest.rotation.x-=.065
  wield(b.L,1,[.31,1.01+.18*lift,-.36],[.07,1,-.19-.24*lift],[-1,0,0],-.54)
  b.R.a.rotation.set(.6+.24*lift,0,-.35);b.R.e.rotation.x=.86
 },
 shout(b,t){
  const s=sin(t*2*PI/.65),u=ease(sin(t*2*PI/2.6),-.5,.4);bend(b,.03);b.hips.position.z-=.05*u;b.chest.rotation.x-=.12*u;b.chest.rotation.y+=.1*sin(t*2*PI/1.3);b.head.rotation.x+=.06+.05*s*u
  b.L.a.rotation.set(1.5+.5*u+.16*s*u,-.15,.12);b.L.e.rotation.set(1.15-.45*u-.35*s*u,0,0);b.L.h.rotation.set(-.15,0,0);b.R.a.rotation.set(.15,0,-.3);b.R.e.rotation.set(.9,0,0)
 },
 clap(b,t){const s=.5+.5*sin(t*9.2);b.chest.rotation.z+=.03*sin(t*2.3);b.head.rotation.x+=.03;arms(b,.72,1.35,.34+.2*s)},
 cheer(b,t){const s=.5+.5*sin(t*6.1),u=ease(sin(t*.7),-.2,.3);b.hips.position.y+=.03*s*u;b.head.rotation.x+=.14*u;arms(b,.7+1.25*u+.3*s*u,.9+.85*u-.75*s*u,.1,.5+.5*(1-u),1.2-.3*s,.2)},
 dance(b,t){
  const {armR=b.R?.a,armL=b.L?.a,elbR=b.R?.e,elbL=b.L?.e}=b
  // Three pairs of steps in the crowd's loop. The planted sole stays put
  // while the hips follow the weight and the free toe brushes forward.
  const beat=t*(6*PI/4.654),s=sin(beat),c=cos(beat),rock=.095*s,rise=.5-.5*cos(2*beat)
  const height=.899+.027*rise
  b.hips.position.set(rock,height,0);b.hips.rotation.set(0,0,0)
  for(const [i,[leg,knee,foot]] of b.legs.entries()){
   const side=i?1:-1,lift=max(0,-side*s)**2,x=.047*side*lift-rock,y=height-.08-.115*lift,z=.156*lift
   const reach=Math.hypot(y,z),bend=Math.acos(min(1,Math.hypot(x,reach)/.86)),roll=Math.atan2(x,reach),swing=Math.atan2(z,y)
   leg.rotation.set(swing+bend,0,roll)
   knee.rotation.set(-2*bend,0,0)
   foot.rotation.set(bend-swing-.24*lift,-side*.11,-roll)
  }
  b.chest.rotation.set(-.08+.05*rise,.27*c,.09*s)
  b.head.rotation.set(.07*cos(2*beat),-.14*c,-.12*s)
  armR.rotation.set(.36+.34*s,-.26,-.42-.19*c);elbR.rotation.set(.93+.32*c,-.36,0)
  armL.rotation.set(.36-.34*s,.26,.42-.19*c);elbL.rotation.set(.93-.32*c,.36,0)
 },
 accordion(b,t){
  const x=.2*bellowsWidth(t)
  b.chest.rotation.z+=.04*sin(2.2*t)
  b.head.rotation.x-=.15
  both(b,(l,s)=>put(l,s,[s*x,.085+.026*cos(6*t+s),-.401],{way:[-s,.15,-.29],palm:[-s*.4,0,1]}))
 },
 lute(b,t){
  const s=sin(t*2*PI/.567),n=sin(t*2*PI/3.4),m=sin(t*2*PI/1.7);b.chest.rotation.z+=.05*n;b.head.rotation.x-=.12;b.head.rotation.z=.08*n;b.hips.rotation.y=.12*sin(t*2*PI/3.4+1)
  put(b.R,-1,[-.205+.033*m,.177-.019*m,-.257],{way:[.12,.62,-.72],palm:[.35,.75,.5],elbow:[-.5,-.9,0]})
  put(b.L,1,[.119,.014+.047*s,-.322],{way:[-.86,-.3-.12*s,-.22],palm:[0,.12,1],elbow:[.9,-.35,.25]})
 },
 // The other sort: under the chin, and a stroke of the bow to every beat.
 fiddle(b,t){
  const v=violin,w=t*2*PI/.8,u=.5-.5*cos(w),n=sin(t*2*PI/3.2);b.hips.rotation.y=.1*n;b.chest.rotation.z+=.05*n;b.chest.rotation.y-=.08;b.hips.position.y-=.012*Math.abs(sin(w*.5))
  b.head.rotation.set(-.16,.42,.2)
  const neck=v.at(-.028,.3+.03*sin(t*2*PI/1.6),-.012),hand=v.at(.17+.29*u,-.012,.062)
  put(b.R,-1,neck.toArray(),{way:v.z.clone().multiplyScalar(.9).addScaledVector(v.x,.2).addScaledVector(v.y,-.25).toArray(),palm:v.x.toArray(),elbow:[.15,-.95,-.1]})
  put(b.L,1,hand.toArray(),{way:[-.25,-.62,-.74],thumb:v.x.clone().negate().toArray(),elbow:[.7,-.6,.35]})
 },
 // At a galley's wheel, a hand on the handle either side of the top one.
 wheel(b,t){
  const s=sin(t*1.5);b.chest.rotation.x-=.03;b.chest.rotation.y+=.06*s;b.head.rotation.y=.24*sin(t*.4);b.hips.rotation.z=.025*s
  const r=.52*helm.k*Math.SQRT1_2/.97;both(b,(l,f)=>put(l,f,[f*r,helm.y/.97+r,-helm.off/.97],{on:null,way:[-f*.3,.3,-.9],thumb:[f*.7,.7,0],elbow:[f*.7,-.7,.1]}))
 },
 // Down at a table, with the arms on it.
 dine(b,t){
  const s=sin(t*.43),c=t/6%1,up=ease(c,.55,.66)*(1-ease(c,.8,.92));b.hips.position.y-=.42
  for(const [thigh,calf,foot]of b.legs){thigh.rotation.x=1.45;calf.rotation.x=-1.5;foot.rotation.x=.05}
  b.chest.rotation.x-=.16-.08*up;b.head.rotation.x=.02-.1*up;b.head.rotation.y=.34*s*(1-up)
  put(b.R,-1,[-.17,.815,-.4],{on:null,way:[.55,-.05,-.83],palm:[0,-1,0],elbow:[-.8,-.6,.2]})
  put(b.L,1,[.17-.13*up,.83+.37*up,-.41+.19*up],{on:null,way:[-.5,.05+.35*up,-.8+.5*up],palm:[-.6*up,-1+.9*up,.4*up],elbow:[.8,-.6,.2]})
 },
 // A push on the outside edge, then a long rolling glide.
 skate(b,t){
  const wave=sin(t*PI*1.25)
  bend(b,.067+.025*wave*wave)
  b.chest.rotation.x-=.23;b.chest.rotation.z=.13*wave;b.head.rotation.x+=.17
  for(const [i,[thigh,calf,foot]] of b.legs.entries()){
   const s=i?1:-1,push=Math.max(0,s*wave)
   thigh.rotation.z=s*(.075+.37*push);thigh.rotation.x=.29-.41*push
   calf.rotation.x=-.42+.21*push;foot.rotation.x=.13+.2*push;foot.rotation.y=-s*.23
   const arm=i?b.L:b.R
   arm.a.rotation.set(-.29*s*wave,0,s*(.82+.18*push));arm.e.rotation.x=.27
  }
 },
 // Wrists turn the rope while the knees absorb the landing.
 skip(b,t){
  const phase=t*2*PI/.64,k=.5-.5*cos(phase)
  bend(b,.095*k)
  for(const s of [-1,1])put(s<0?b.R:b.L,s,[s*.35,.94-.05*cos(phase),-.09+.054*sin(phase)],{on:null,way:[s*.74,-.25,-.7],thumb:[0,1,0]})
 },
 toss(b,t){
  const wind=ease(t,.1,.54)*(1-ease(t,.54,.83)),throwing=ease(t,.54,.84)*(1-ease(t,.86,1.32))
  b.chest.rotation.y+=.44*(wind-throwing)
  b.head.rotation.y-=.31*(wind-throwing)
  b.R.a.rotation.set(.12+1.54*throwing,.1,-.1-1.47*wind)
  b.R.e.rotation.set(.24+1.84*wind,.1,0)
  bend(b,.19*ease(t,1.6,2.25)*(1-ease(t,2.25,2.92)))
 },
 // The speaker keeps one elbow tucked in. A listener has time for a sip.
 taproom(b,t,{reach,scale,turn,first,since}){
  const s=since/3.4,n=floor(s),mine=(n%2===0)===!!first,f=s-n
  const beat=ease(f,0,.18)*(1-ease(f,.72,1)),say=mine?beat:0
  const laugh=!mine&&sin(t*.49)>.8?beat*ease(sin(t*.49),.8,1):0
  const sip=mine?0:beat*ease(sin(t*.42),.52,.97),tip=ease(sip,.68,1)
  b.hips.rotation.z=.022*sin(t*.73)
  b.chest.rotation.x+=laugh*.09-(reach?.17:.04)-say*.045
  b.head.rotation.x+=tip*.14+say*.045*sin(t*5.1)-(!mine?beat*.08*(.5+.5*cos(t*5)):0)+laugh*(.14+.05*sin(t*15))
  b.head.rotation.y+=(reach?max(-.67,min(.67,turn)):.05*sin(t))*(1-sip)
  b.head.rotation.z+=.045*sin(t*.9)
  put(b.L,1,[.19-.103*sip,.10+.4*sip,-.29+.05*sip],{way:[-.72-.1*sip,-.12+.1*sip,-.68],thumb:[0,1-.45*tip,.12+.75*tip],elbow:[.75,-.65,.1]})
  if(reach){
   const a=max(-.23,min(.23,turn)),x=-.22
   const z=(.36-reach+x*scale*sin(a))/(scale*cos(a))
   put(b.R,-1,[x,1.154/scale,z],{on:null,way:[.25,-.04,-1],palm:[0,-1,0]})
  }else{
   const up=say*(.35+.18*cos(t*4)+.45*ease(sin(t*.24),.94,1))
   b.R.a.rotation.set(.08+.19*up,.02,-.08-.1*up)
   b.R.e.rotation.set(.34+.88*up,.12,0)
   b.R.h.rotation.set(-.06,.54*up,0)
  }
 },
 // On their feet with a mug: upright, and now and then up and over.
 sup(b,t){
  const c=t/7.2%1,up=ease(c,.5,.62)*(1-ease(c,.76,.88)),tip=ease(c,.58,.66)*(1-ease(c,.72,.78));b.hips.rotation.z=.03*sin(t*.87);b.chest.rotation.x+=.03+.05*up;b.head.rotation.x+=.13*tip;b.head.rotation.y=.36*sin(t*.43)*(1-up)
  put(b.L,1,[.2-.11*up,.1+.4*up,-.31+.07*up],{way:[-.72-.1*up,-.12+.1*up,-.68],thumb:[0,1-.45*tip,.12+.75*tip],elbow:[.75,-.65,.1]})
 },
 swim(b,t){
  const a=t*PI*1.25,pull=.5-.5*cos(a)
  b.hips.rotation.x-=.43;b.head.rotation.x+=.4
  arms(b,1.98-1.15*pull,.22+pull,-.55*sin(a))
  for(const [thigh,calf]of b.legs){thigh.rotation.x=.48*pull;calf.rotation.x=-.8*pull}
 },
 wave(b,t){beckon(b,t,.57,-.86,2.12);b.head.rotation.x+=.04;b.head.rotation.z-=.07;b.chest.rotation.z-=.035},
 // Elbows on a rail, looking at the water.
 lean(b,t){const s=sin(t*.36);bend(b,.008);b.chest.rotation.x-=.48;b.head.rotation.x=.3;b.head.rotation.y=.4*s;b.hips.position.z+=.12;arms(b,1.0,1.12,.3)},
 angle(b,t){const j=ease(sin(t*.61),.9,.97);b.chest.rotation.x-=.06-.1*j;b.head.rotation.x-=.08;b.head.rotation.y=.12*sin(t*.4);arms(b,.66+.3*j,.98,.1,.58+.3*j,1.12,.42)},
 // --- In a boat. Everything here is done sitting or kneeling, but for the steering.
 // Reach, dip, lean back on it, and away with the hands.
 row(b,t){
  const c=t/2.7%1,pull=ease(c,.02,.44)*(1-ease(c,.52,.96)),out=1-pull,up=ease(c,.44,.52)*(1-ease(c,.94,1));aboard(b,-1.12)
  b.chest.rotation.x-=.42*out-.24*pull;b.head.rotation.x+=.24*out-.1*pull;b.head.rotation.y=.18*sin(t*.31)
  arms(b,1.42-.62*pull-.1*up,.14+1.42*pull,.1*pull)
 },
 // One hand over the top of the paddle and one down by the bark.
 paddle(b,t,o){dip(b,t,1)},
 paddler(b,t,o){dip(b,t,-1)},
 steer(b,t){
  const s=sin(t*1.5),k=.5+.5*s;bend(b,.03);b.chest.rotation.x-=.16;b.chest.rotation.y+=-.22-.1*s;b.head.rotation.y=.3*sin(t*.4)
  b.L.a.rotation.set(.42+.32*k,-.1,.28);b.L.e.rotation.set(.35,0,0);b.R.a.rotation.set(1.3+.2*k,-.75,0);b.R.e.rotation.set(.95-.2*k,-.3,0)
 },
 dangle(b,t){aboard(b,-1.35);const j=ease(sin(t*.61),.9,.97);b.chest.rotation.x-=.12-.12*j;b.head.rotation.x-=.05;b.head.rotation.y=.14*sin(t*.4);arms(b,.66+.3*j,.98,.1,.58+.3*j,1.12,.42)},
 ahoy(b,t){aboard(b,-1.5);b.head.rotation.x+=.08;b.R.a.rotation.set(.5,-.1,-.12);b.R.e.rotation.set(.9,0,0);beckon(b,t,.66,-.88,2.08)},
 // --- On the way, with something. These go on top of a walk. ---
 crate(b,t){b.chest.rotation.x+=.1;b.head.rotation.x-=.05;wide(b)},
 cradle(b,t){b.chest.rotation.x+=.07;b.head.rotation.x-=.05;cradle(b)},
 // The same, stood still with it.
 bear(b,t){b.chest.rotation.x+=.1;b.head.rotation.y=.4*sin(t*.42);b.hips.rotation.z=.03*sin(t*.6);wide(b)},
 bring(b,t){b.chest.rotation.x+=.06;b.head.rotation.y=.4*sin(t*.42);b.hips.rotation.z=.03*sin(t*.6);cradle(b)},
 lug(b,t){b.chest.rotation.z-=.05;b.head.rotation.y=.12+.3*sin(t*.42);b.hips.rotation.z=.04*sin(t*.6);steady(b)},
 // An elbow at the ribs and a hand on what lies across the shoulder.
 sling(b,t){b.chest.rotation.z-=.06;b.chest.rotation.x-=.05;b.L.a.rotation.set(-.04,.6,1.06);b.L.e.rotation.set(1.66,-.4,0);b.L.h.rotation.set(.55,0,0)},
 // A pole carried upright in the crook of the arm.
 staff(b,t){put(b.R,-1,[-.27,-.11,-.33],{way:[.25,.1,-1],thumb:[0,1,.12],elbow:[-.7,-.8,.25]})},
 shoulder(b,t){b.chest.rotation.z-=.05;steady(b)},
 pail(b,t){b.chest.rotation.z-=.07;b.L.a.rotation.set(.02,0,.16);b.L.e.rotation.set(.1,0,0);b.L.h.rotation.set(0,0,0)},
 barrow(b,t){b.chest.rotation.x-=.2;b.head.rotation.x+=.12;both(b,(l,s)=>put(l,s,[s*.337,.895,-.29],{on:null,way:[0,-.95,.31],thumb:[0,-.31,-.95],elbow:[s*.5,-.3,.8]}))},
 haul(b,t){
  b.chest.rotation.x-=.46;b.head.rotation.x+=.12
  both(b,(l,s)=>put(l,s,[s*.19,.856,-.509],{on:null,way:[-.12*s,-.21,-1],palm:[0,-1,0]}))
 }
}
export function errand(group){
 const bone=n=>group.getObjectByName(n),limb=f=>({a:bone('arm'+f),e:bone('elbow'+f),h:bone('hand'+f)})
 const b={hips:bone('hips'),chest:bone('chest'),head:bone('head'),R:limb(-1),L:limb(1),legs:[-1,1].map(f=>['thigh','calf','foot'].map(n=>bone(n+f)))}
 const all=[b.hips,b.chest,b.head,...Object.values(b.R),...Object.values(b.L),...b.legs.flat()],was=all.map(()=>new Quaternion())
 const api={last:null,do(act,w,t,o){
  const pose=acts[act];if(!pose)return
  const {x,y,z}=b.hips.position
  if(w<=.995)for(const [i,q] of all.entries())was[i].copy(q.quaternion)
  pose(b,t,o)
  if(act==='chat'){const n=floor((o.since??t)/3.4);api.last={turn:o.turn?.turn,n,mine:(n%2===0)===!!o.first,mate:o.turn?.mate}}
  if(w>.995)return
  b.hips.position.lerp(flat.set(x,y,z),1-w)
  for(const [i,q] of all.entries())q.quaternion.copy(was[i].slerp(q.quaternion,w))
 }}
 return api
}
