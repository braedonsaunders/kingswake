// What people do when they have got to where they were going.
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
const aboard=(b,calf)=>{b.hips.position.y-=.42;for(const [thigh,low,foot]of b.legs){thigh.rotation.x=1.42;low.rotation.x=calf;foot.rotation.x=.1}}
const dip=(b,t,f)=>{
 const c=t/1.68%1,pull=ease(c,.04,.5)*(1-ease(c,.6,.98)),out=1-pull,lift=ease(c,.5,.64)*(1-ease(c,.86,1)),low=f>0?b.L:b.R,top=f>0?b.R:b.L
 aboard(b,-2.05);b.chest.rotation.x-=.12+.24*out;b.chest.rotation.y+=f*(.3*out-.12);b.chest.rotation.z-=f*.07*pull;b.head.rotation.x+=.1*out;b.head.rotation.y=-f*.2*out
 low.a.rotation.set(1.12-.95*pull+.12*lift,-f*.05,f*(.16+.12*lift));low.e.rotation.set(.18+.3*pull+.2*lift,0,0);low.h.rotation.set(-.1,0,0)
 top.a.rotation.set(1.72-.42*pull+.1*lift,f*.62,-f*.1);top.e.rotation.set(.62+.12*pull,f*.35,0);top.h.rotation.set(-.2,0,0)
}
export const acts={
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
 read(b,t){
  const n=sin(t*.5);b.head.rotation.x=.05-.1*ease(sin(t*.21),.1,.6);b.head.rotation.y=.16*n
  b.R.a.rotation.set(.62,.42,.1);b.R.e.rotation.set(2.02+.04*sin(t*2),.3,0);b.R.h.rotation.set(.2,.3,0);b.chest.rotation.x+=.02;b.hips.rotation.z=.03*n
 },
 // A tally: point, count, start again.
 tally(b,t){
  const n=floor(t*1.35),f=t*1.35-n,at=((n*7)%5-2)*.13,jab=sin(PI*min(1,f*1.6))
  b.head.rotation.x=-.12+.03*jab;b.head.rotation.y=at*.8;b.chest.rotation.y+=at*.35
  b.R.a.rotation.set(1.12+.1*jab,at,-.06);b.R.e.rotation.set(.36-.16*jab,0,0);b.R.h.rotation.set(-.12+.2*jab,.4,0)
 },
 // Knees, not the back. Up with it, a moment to feel the weight, and down.
 lift(b,t,o){
  const c=t*.19%1,low=1-ease(c,.12,.3)*(1-ease(c,.62,.8)),hold=1-low
  bend(b,.26*low);b.chest.rotation.x-=.62*low+.02-.1*hold;b.head.rotation.x=.18*low-.02
  const x=.86*low+.62*hold,e=.22*low+1.12*hold
  b.R.a.rotation.set(x,0,-.12);b.R.e.rotation.set(e,-.18,0);b.R.h.rotation.set(.1,.5,0)
  if(!o.loaded){b.L.a.rotation.set(x,0,.12);b.L.e.rotation.set(e,.18,0);b.L.h.rotation.set(.1,-.5,0)}
 },
 // Both hands up at the line, along it a little, and down for the next one.
 peg(b,t){
  const c=t/5.2%1,low=ease(c,.52,.64)*(1-ease(c,.8,.93)),up=1-low,along=.16*sin(c*2*PI),nip=.05*sin(t*7)*up
  bend(b,.16*low);b.chest.rotation.x-=.5*low-.07*up;b.chest.rotation.y+=along*up;b.head.rotation.x+=.2*up-.16*low;b.head.rotation.y=along*.7
  b.R.a.rotation.set(.8+1.72*up+nip,.1,-.08-.1*up);b.R.e.rotation.set(.25+.34*up-nip,-.1,0);b.R.h.rotation.set(-.1+.25*up,.5,0)
  b.L.a.rotation.set(.84+1.6*up-nip,-.1,.08+.14*up);b.L.e.rotation.set(.25+.42*up,.1,0);b.L.h.rotation.set(-.1+.25*up,-.5,0)
 },
 mend(b,t,o){
  const s=sin(t*2.6),p=ease(sin(t*.47),.5,.9);b.chest.rotation.x-=.34;b.head.rotation.x-=.26;b.head.rotation.y=.12*sin(t*.6)
  b.R.a.rotation.set(.92+.1*s+.3*p,.12,-.1);b.R.e.rotation.set(.9-.34*max(0,s)+.3*p,-.35,0);b.R.h.rotation.set(-.1+.3*s,.5,0)
  if(!o.loaded){b.L.a.rotation.set(.92,-.12,.1);b.L.e.rotation.set(.92,.35,0);b.L.h.rotation.set(-.1,-.5,0)}
 },
 tend(b,t){
  const s=.5-.5*cos(t*1.5);bend(b,.06);b.chest.rotation.x-=.44+.1*s;b.head.rotation.x-=.14;b.head.rotation.y=.2*sin(t*.6)
  b.R.a.rotation.set(.98+.24*s,.1*sin(t*.8),-.05);b.R.e.rotation.set(.42-.2*s,0,0);b.R.h.rotation.set(-.3+.4*s,.3,0)
 },
 // Three knocks, step back, straighten up. Nobody in. Three more.
 knock(b,t,o){
  const s=o.since%8.5,k=s<1.5?max(0,sin(s*13)):0,up=1-ease(s,1.5,2.1),wait=1-up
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
  const s=o.since+(o.first?0:.4),n=floor(s/3.4),mine=(n%2===0)===!!o.first,f=s/3.4-n,on=ease(f,0,.12)*(1-ease(f,.88,1)),w=(.5+.5*cos(t*2.7))**3,v=(.5+.5*cos(t*1.9+1))**4
  b.chest.rotation.y+=.07*sin(t*.8)
  if(mine){
   b.head.rotation.x=.03+.05*sin(t*5.1)*on;b.head.rotation.z=.05*sin(t*1.7)*on;b.chest.rotation.x-=.04*on
   b.R.a.rotation.set(.18+(.42+.3*w)*on,-.05,-.08-.2*v*on);b.R.e.rotation.set(.3+(.75+.35*w)*on,.1,0);b.R.h.rotation.set(-.05,(.6+.7*v)*on,0)
   if(!o.loaded){b.L.a.rotation.x=.12+.36*v*on;b.L.e.rotation.x=.3+.75*v*on}
  }else{
   const nod=ease(sin(t*.9+2),.6,.9);b.head.rotation.x=.02-.09*nod*(.5+.5*sin(t*7));b.head.rotation.z=.07
   b.R.a.rotation.set(.52,.5,.06);b.R.e.rotation.set(1.5,.75,0);if(!o.loaded){b.L.a.rotation.set(.5,-.5,-.06);b.L.e.rotation.set(1.42,-.8,0)}
  }
 },
 watch(b,t){b.head.rotation.y=.6*sin(t*.33);b.chest.rotation.y+=.15*sin(t*.33-.3)},
 // --- Work. The tool is in the right hand, which is limb 1. ---
 // The axe goes back over the shoulder, comes round, bites, and is pulled out.
 chop(b,t){
  const c=t/1.55%1,back=ease(c,.05,.42)*(1-ease(c,.46,.58)),hit=ease(c,.46,.58)*(1-ease(c,.76,1)),jar=hit*max(0,1-(c-.58)*14)*(c>.58)
  bend(b,.008+.02*hit);b.chest.rotation.y+=-.62*back+.5*hit;b.chest.rotation.x-=.1+.2*hit-.12*back;b.head.rotation.y=.5*back-.4*hit;b.head.rotation.x-=.06
  arms(b,.75+1.15*back+.35*hit-.05*jar,.75+.95*back-.5*hit,.28+.1*back,.95+.75*back+.2*hit-.05*jar,.95+.75*back-.55*hit,.62)
  b.L.h.rotation.x=-.5+.9*back-.65*hit;b.hips.rotation.y=-.2*back+.16*hit
 },
 hammer(b,t){
  const c=t/.92%1,up=ease(c,.05,.5)*(1-ease(c,.54,.68)),rest=ease(sin(t*.41),.86,.95),k=up*(1-rest)
  b.chest.rotation.x-=.2-.06*k;b.chest.rotation.y+=-.14*k;b.head.rotation.x-=.2;bend(b,.006)
  arms(b,.72+1.0*k,.95+.55*k,.12,.86,.86,.25);b.L.h.rotation.x=-.35+.75*k
 },
 // In, lean on it, up and over the shoulder.
 dig(b,t){
  const c=t/2.3%1,down=ease(c,0,.16)*(1-ease(c,.36,.52)),toss=ease(c,.5,.64)*(1-ease(c,.72,.95))
  bend(b,.012+.04*down);b.chest.rotation.x-=.34+.28*down-.24*toss;b.chest.rotation.y+=.1*down-.62*toss;b.head.rotation.x-=.12-.1*toss;b.head.rotation.y=.4*toss
  arms(b,.62-.12*down+.5*toss,.55-.1*down+.3*toss,.2,.9-.25*down+.35*toss,.42+.2*toss,.5);b.L.h.rotation.x=-.2-.3*down+.5*toss
 },
 // Out, down, and draw it home.
 hoe(b,t){
  const c=t/1.6%1,out=ease(c,.05,.3)*(1-ease(c,.42,.82)),drop=ease(c,.3,.42)*(1-ease(c,.85,1)),r=ease(sin(t*.31),.9,.97),k=1-r
  b.chest.rotation.x-=(.26+.14*out+.08*drop)*k;b.head.rotation.x-=.14*k;b.chest.rotation.y+=.1;arms(b,.72+.34*out-.1*drop,.75-.5*out,.3,.52+.34*out-.1*drop,.5-.3*out,.42)
 },
 saw(b,t){
  const s=sin(t*5.2),r=ease(sin(t*.33),.88,.96),k=1-r
  bend(b,.02);b.chest.rotation.x-=.5+.05*s*k-.36*r;b.chest.rotation.y+=.1*s*k;b.head.rotation.x-=.05
  arms(b,.7+.34*s*k,.86-.42*s*k,.05,.72,.5,.18);b.L.h.rotation.x=-.4-.1*s
 },
 // Seed out of the crook of one arm, a cast with every other step.
 sow(b,t){
  const c=t/1.4%1,out=ease(c,.1,.42)*(1-ease(c,.6,.95));b.chest.rotation.y+=-.36*out+.1;b.head.rotation.x-=.16
  arms(b,.5+.35*out,1.15-.95*out,.5-1.1*out,.32,1.35,.35)
 },
 reap(b,t){
  const c=t/2.1%1,k=ease(c,.08,.5)-ease(c,.56,.96),s=k*2-1
 bend(b,.02);b.chest.rotation.x-=.4;b.chest.rotation.y+=.55*s;b.head.rotation.y=-.3*s;b.head.rotation.x-=.1;b.hips.rotation.y=.18*s
  arms(b,.62,.42,.1,.66,.5,.32)
 },
 stir(b,t){
  const a=t*2.5,taste=ease(sin(t*.29),.93,.97);b.chest.rotation.x-=.26-.2*taste;b.head.rotation.x-=.2-.24*taste;b.chest.rotation.y+=.05*sin(a)
  arms(b,.82+.12*sin(a)+.5*taste,.72+.16*cos(a)+1.1*taste,.18+.14*cos(a),.5,.9,.3)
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
  arms(b,.9+.05*s,1.15,.36,.5+.12*s*k,.42,.42);b.hips.rotation.y=.08*s*k
 },
 // On the back of a rope with everybody else on it.
 heave(b,t){
  const c=t/2.2%1,pull=ease(c,.1,.45)*(1-ease(c,.72,.98));bend(b,.03+.05*pull);b.hips.position.z+=.16*pull
  b.chest.rotation.x+=.04+.3*pull;b.head.rotation.x-=.12+.14*pull;arms(b,1.25-.15*pull,.2+1.05*pull,.22,1.18-.15*pull,.5+.95*pull,.22)
 },
 clap(b,t){const s=.5+.5*sin(t*9.2);b.chest.rotation.z+=.03*sin(t*2.3);b.head.rotation.x+=.03;arms(b,.72,1.35,.34+.2*s)},
 cheer(b,t){const s=.5+.5*sin(t*6.1),u=ease(sin(t*.7),-.2,.3);b.hips.position.y+=.03*s*u;b.head.rotation.x+=.14*u;arms(b,.7+1.25*u+.3*s*u,.9+.85*u-.75*s*u,.1,.5+.5*(1-u),1.2-.3*s,.2)},
 // Round on the spot, a knee up on every beat.
 dance(b,t){
  const w=t*5.4,s=sin(w),l=max(0,s),r=max(0,-s);b.hips.position.y+=.035*Math.abs(cos(w))-.02;b.hips.rotation.y=.24*sin(w*.5);b.chest.rotation.z+=.07*s;b.head.rotation.z=-.06*s
  b.legs[1][0].rotation.x+=.75*l;b.legs[1][1].rotation.x-=1.05*l;b.legs[0][0].rotation.x+=.75*r;b.legs[0][1].rotation.x-=1.05*r
  arms(b,.5+.9*ease(sin(w*.25),-.3,.3),1.2,.1,.5+.9*ease(-sin(w*.25),-.3,.3),1.2,.1)
 },
 lute(b,t){
  const s=sin(t*11),n=sin(t*1.9);b.chest.rotation.z+=.05*n;b.head.rotation.x-=.12;b.head.rotation.z=.08*n;b.hips.rotation.y=.12*sin(t*.8)
  b.L.a.rotation.set(.62,.5,.2);b.L.e.rotation.set(1.35+.06*s,.55,0);b.L.h.rotation.set(.1+.16*s,.2,0)
  b.R.a.rotation.set(.8+.06*n,.35,-.36);b.R.e.rotation.set(1.45,.25,0);b.R.h.rotation.set(.1,.5+.1*n,0)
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
 crate(b,t){b.chest.rotation.x+=.1;b.head.rotation.x-=.05;arms(b,.72,.98,.1)},
 // An elbow at the ribs and a hand on what lies across the shoulder.
 sling(b,t){b.chest.rotation.z-=.06;b.chest.rotation.x-=.05;b.L.a.rotation.set(-.04,.6,1.06);b.L.e.rotation.set(1.66,-.4,0);b.L.h.rotation.set(.55,0,0)},
 shoulder(b,t){b.chest.rotation.z-=.05;b.L.a.rotation.set(1.5,-.35,.5);b.L.e.rotation.set(1.95,-.2,0);b.L.h.rotation.set(.1,0,0)},
 pail(b,t){b.chest.rotation.z-=.07;b.L.a.rotation.set(.02,0,.16);b.L.e.rotation.set(.1,0,0);b.L.h.rotation.set(0,0,0)},
 barrow(b,t){b.chest.rotation.x-=.2;b.head.rotation.x+=.12;arms(b,.3,.32,0)},
 haul(b,t){b.chest.rotation.x-=.34;b.head.rotation.x+=.16;b.L.a.rotation.set(-.55,0,.12);b.L.e.rotation.set(.3,0,0);b.R.a.rotation.set(-.55,0,-.12);b.R.e.rotation.set(.3,0,0)}
}
export function errand(group){
 const bone=n=>group.getObjectByName(n),limb=f=>({a:bone('arm'+f),e:bone('elbow'+f),h:bone('hand'+f)})
 const b={hips:bone('hips'),chest:bone('chest'),head:bone('head'),R:limb(-1),L:limb(1),legs:[-1,1].map(f=>['thigh','calf','foot'].map(n=>bone(n+f)))}
 const all=[b.hips,b.chest,b.head,...Object.values(b.R),...Object.values(b.L),...b.legs.flat()],was=new Float32Array(all.length*3)
 const api={last:null,do(act,w,t,o){
  const pose=acts[act];if(!pose)return
  const y=b.hips.position.y
  for(const [i,q] of all.entries()){was[i*3]=q.rotation.x;was[i*3+1]=q.rotation.y;was[i*3+2]=q.rotation.z}
  pose(b,t,o)
  if(act==='chat'){const n=floor((o.since+(o.first?0:.4))/3.4);api.last={turn:o.turn?.turn,n,mine:(n%2===0)===!!o.first,mate:o.turn?.mate}}
  if(w>.995)return
  b.hips.position.y=y+(b.hips.position.y-y)*w
  for(const [i,q] of all.entries())q.rotation.set(was[i*3]+(q.rotation.x-was[i*3])*w,was[i*3+1]+(q.rotation.y-was[i*3+1])*w,was[i*3+2]+(q.rotation.z-was[i*3+2])*w)
 }}
 return api
}
