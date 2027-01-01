import * as T from 'three'
// How a horse uses its legs. A hoof that carries weight stands still on the
// ground and the horse goes over it; then it is picked up, folded and set down
// again further on. The joints are worked out from where the hoof is, and the
// body rocks in time with them.
const {sin,cos,min,max,abs,atan2,acos,hypot,PI}=Math,tau=2*PI
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>min(b,max(a,v)),soft=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
// at: when each hoof comes down, in strides: near hind, near fore, off hind, off
// fore. duty: how much of the stride it stays there. stride: a+b*speed metres.
// up: how high the fore and hind hooves are lifted. bob: the body up and down so
// often in a stride. rock: how far it pitches, and when.
const ways=[
 {at:[0,.25,.5,.75],duty:.62,a:.86,b:.58,up:[.13,.1],bob:.014,twice:1,rock:.008,nod:.07,sway:.03,fold:.75},
 {at:[0,.5,.5,1],duty:.42,a:1.3,b:.33,up:[.27,.2],bob:.034,twice:1,rock:0,nod:.015,sway:.012,fold:1.15},
 {at:[0,.32,.3,.6],duty:.34,a:1.7,b:.32,up:[.33,.26],bob:.05,twice:0,rock:.075,nod:.1,sway:.008,fold:1.35},
 {at:[0,.42,.13,.57],duty:.24,a:2.2,b:.27,up:[.46,.36],bob:.055,twice:0,rock:.06,nod:.12,sway:.005,fold:1.6}
]
const from=[0,2.4,5,8.2]
export function gaits({bones,joints,mesh,legs,way}){
 // Shorter legs tuck less and take more steps to cover the same ground.
 const size=way.gaits
 const rest=bones.hips.position.clone(),now={...ways[0],at:[...ways[0].at],up:[...ways[0].up],stride:2},U=new T.Vector3(),I=new T.Quaternion(),G=new T.Vector3(),up=new T.Vector3()
 let which=0,phase=0,v=0,go=0,air=0,turning=0
 const limbs=['b1','f1','b-1','f-1'].map((key,i)=>{
  const f=key[0],s=key.slice(1),J=k=>joints[f+k+s],u=J('u'),l=J('l'),e=J('f')
  const a=[l[2]-u[2],l[3]-u[3]],b=[e[2]-l[2],e[3]-l[3]],c=[-e[2],0],line=[e[2]-u[2],e[3]-u[3]]
  return {f,i,u:bones[f+'u'+s],l:bones[f+'l'+s],e:bones[f+'f'+s],foot:new T.Vector3(e[1],0,e[3]),c:e[2],A:hypot(...a),B:hypot(...b),ra:atan2(a[1],a[0]),rb:atan2(b[1],b[0]),
   bend:Math.sign(Math.sin(atan2(a[1],a[0])-atan2(line[1],line[0])))||1}
 })
 function limb(q,z,y,turn,tip){
  // Where the hoof is, then the joint above it, both as the shoulder or the hip sees them.
  const parent=q.u.parent;G.set(q.foot.x,y+q.c*cos(turn),q.foot.z+z-q.c*sin(turn))
  let pitch=0;for(let b=parent;b!==mesh;b=b.parent)pitch+=b.rotation.x
  const chain=[];for(let b=parent;b!==mesh;b=b.parent)chain.push(b)
  for(let i=chain.length-1;i>=0;i--)G.sub(chain[i].position).applyQuaternion(I.copy(chain[i].quaternion).invert())
  const dy=G.y-q.u.position.y,dz=G.z-q.u.position.z,d=clamp(hypot(dy,dz),abs(q.A-q.B)+.02,(q.A+q.B)*.998)
  const A=acos(clamp((q.A*q.A+d*d-q.B*q.B)/(2*q.A*d),-1,1)),to=atan2(dz,dy),one=to+q.bend*A
  const ky=q.A*cos(one),kz=q.A*sin(one),two=atan2(d*sin(to)-kz,d*cos(to)-ky)
  const r1=wrap(one-q.ra),r2=wrap(two-q.rb-r1)
  q.u.rotation.x=r1;q.l.rotation.x=r2;q.e.rotation.x=wrap(turn-pitch-r1-r2)+(tip||0)
 }
 const wrap=a=>atan2(sin(a),cos(a))
 return {get gait(){return which},
  step(t,dt,speed,want,mood,breath,seed){
   turning+=((want.turn||0)-turning)*(1-Math.exp(-dt*5))
   v+=(max(abs(speed),min(1.1,abs(turning)*.8))-v)*(1-Math.exp(-dt*7))
   // One gait to the next, and not back again at the first wobble.
   while(which<3&&v>from[which+1]+.25)which++
   while(which>0&&v<from[which]-.35)which--
   const g=ways[which],k=1-Math.exp(-dt*(which>1?6:7.5))
   for(const p of ['duty','bob','twice','rock','nod','sway','fold'])now[p]+=(g[p]-now[p])*k
   for(let i=0;i<4;i++)now.at[i]+=(g.at[i]-now.at[i])*k
   for(let i=0;i<2;i++)now.up[i]+=(g.up[i]-now.up[i])*k
   now.stride+=((g.a+g.b*v)*size-now.stride)*k
   go+=((v>.12?min(1,.35+v*.75):0)-go)*(1-Math.exp(-dt*6));air+=((want.air?1:0)-air)*(1-Math.exp(-dt*(want.air?11:7)))
   phase=(phase+dt*v*(speed<-.05?-1:1)/now.stride+1)%1
   const w=phase*tau,on=go*(1-air),{duty,rock,bob,nod}=now,half=min(.6,duty*now.stride/2)
   const beat=now.twice*cos(2*w-.6)+(1-now.twice)*sin(w-.5)
   bones.hips.position.set(rest.x,rest.y+on*(bob*beat-half*half*.12)-.0*air,rest.z)
   const pitch=on*rock*cos(w+.35)+air*.02
   bones.hips.rotation.set(-pitch-on*rock*.7*sin(w)+.004*breath,on*now.sway*sin(w),on*now.sway*.8*sin(w))
   bones.chest.rotation.set(on*rock*1.05*sin(w)+.007*breath,-on*now.sway*1.5*sin(w)-turning*.05,-on*now.sway*sin(w))
   bones.neck.rotation.x=-.02*breath-on*nod*(now.twice*sin(2*w+.4)+(1-now.twice)*cos(w+.2))-soft((v-6)/6)*.3*on-mood.graze*1.55-air*.12
   bones.head.rotation.x=.04*breath+on*nod*.5*sin(2*w)+soft((v-6)/6)*.16*on-mood.graze*.28+mood.graze*.05*sin(t*5+seed)+(want.up||0)*.4+air*.1
   bones.neck.rotation.y=mood.look*.45+.06*sin(t*.4+seed*5)*(1-go);bones.head.rotation.y=mood.look*.5+.05*sin(t*.63+seed*3)*(1-go)
   for(const q of limbs){
    const fore=q.f==='f',s=((phase-now.at[q.i])%1+1)%1,lift=now.up[fore?0:1]
    let z,y,a
    if(s<duty){const k=s/duty;z=mix(-half,half,k);y=0
     // Carpus and hock hold; the hoof rolls over its toe at the very end.
     a=fore?-z*.78:-z*.55-.06;y=.05*soft((k-.82)/.18)*(fore?1:.8)
    }else{
     const k=(s-duty)/(1-duty),m=min(1.1*half,2*half*(1-duty)/duty),k2=k*k,k3=k2*k
     z=(2*k3-3*k2+1)*half+(k3-2*k2+k)*m-(-2*k3+3*k2)*half+(k3-k2)*m
     const hump=sin(PI*Math.pow(k,.82));y=size*lift*hump*(1+.15*hump)+.05*(1-soft(k/.3))
     const start=fore?-half*.78:-half*.55-.06,end=fore?half*.78:half*.55-.06
     a=mix(start,end,soft((k-.25)/.72))-size*(fore?now.fold:now.fold*.55)*hump*(1-.55*k)
    }
    z*=go;y*=go;a*=go
    if(air>.001){z=mix(z,fore?-.2:.42,air);y=mix(y,fore?.52:.26,air);a=mix(a,fore?-1.45:-.95,air)}
    limb(q,z,y,a)
   }
  }}
}
