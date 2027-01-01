// Two thresholds between the fire trades on the quay and the water mills.
// All marks follow the same pitch as the walk, including the oak ramp.
import {Mason,iron,lime,oak,soot,sides,tau} from './portsMason.js'
import {bell} from './portsTrades.js'
import {lathe} from './timbers.js'
import {streetRandom} from '../shared/streets.js'

const {sin,cos,PI,ceil}=Math
const red=0xb51f11,green=0x285656,copper=0xb37440,pewter=0x617572

// The whole lamp lifts by the bail. The little brass tap at the bottom
// empties the water jacket before a frost. No basket fire on the mill side.
export function waterGlass(b,x,y,z){
 const m=b.at(x,y,z)
 m.tube('brass',iron,[[-.13,-.27,0],[-.13,-.12,0],[0,.015,0],[.13,-.12,0],[.13,-.27,0]],.017,6)
 lathe(m,'brass',green,0,-.34,0,[[.25,0],[.26,.035],[.16,.09],[.08,.15],[.04,.15],[.04,.19],[0,.19]],12)
 m.round('fire',0xadf7e5,0,-.775,0,.083,.43,.094,9)
 lathe(m,'glass',0x73cbd6,0,-.84,0,[[.12,0],[.19,.08],[.205,.29],[.18,.43],[.135,.51]],12)
 m.round('spring',0x96e8db,0,-.44,0,.189,.016,.19,12)
 for(let j=0;j<4;j++){
  const r=m.at(0,0,0,j*PI/2+.38)
  r.tube('brass',copper,[[0,-.84,.14],[0,-.7,.204],[0,-.48,.21],[0,-.31,.171]],.011,5)
 }
 lathe(m,'brass',green,0,-.88,0,[[0,0],[.13,.01],[.183,.06],[.183,.084],[.15,.1]],12)
 m.round('brass',copper,0,-.95,0,.028,.08,.036,7)
 m.box('brass',copper,0,-.951,0,.12,.023,.024)
 m.effect('halo',0,-.56,0,2.6)
}

// A belt on the boards, whitewash on each side of the red lead. The
// paint wears through under both wheels. The crossed flame can be read
// from either direction and by somebody who cannot read a notice.
function stripe(b,pt,rng,sign=false){
 const draw=(colour,points,h)=>b.face(sign?'plain':'dressed',colour,...points.map(([x,z])=>pt(x,z,h)))
 if(!sign)for(let j=0;j<32;j++){
  const x=j*.125-2,r=x+.125
  for(const f of sides){
   const t=.22+rng()*.022
   draw(lime,[[x,t*f+.033],[r,t*f+.033],[r,t*f-.033],[x,t*f-.033]],.015)
  }
  const worn=Math.abs(Math.abs(x)-.87)<.18
  const t=.167-rng()*(worn?.17:.024),u=-.173+rng()*.036
  draw(j%4?red:0xc93019,[[x,t],[r,t-.015],[r,u],[x,u-.01]],.016)
  if(worn)for(let k=1;k<4;k++){
   const a=t+k*.043
   if(a<.17)draw(red,[[x,a],[r,a],[r,a-.012],[x,a-.012]],.017)
  }
 }
 const at=(a,r)=>[sin(a)*r,cos(a)*r]
 for(let j=0;j<32;j++){
  const a=j*tau/32,c=a+tau/32
  draw(lime,[[0,0],at(a,.72),at(c,.72)],.021)
  draw(red,[at(a,.71),at(c,.71),at(c,.604),at(a,.604)],.023)
 }
 const fire=[[0,.45],[.21,.39],[.31,.21],[.17,.04],[.13,-.31],[0,-.5],[-.02,-.27],[-.2,-.11],[-.31,.06],[-.28,.26],[-.18,.39]]
 draw(soot,[[.31,.21],[.28,-.04],[.17,.04]],.025)
 draw(soot,[[-.2,-.11],[-.23,-.25],[-.31,.06]],.025)
 for(let j=0;j<fire.length;j++)draw(soot,[[0,.13],fire[j],fire[(j+1)%fire.length]],.025)
 draw(red,[[-.54,.41],[-.41,.54],[.54,-.41],[.41,-.54]],.029)
}

// Oak joined with wooden pegs. Stagger the butts on the mill platform.
// Narrow side planks bridge the expansion gap, staying clear of the tread.
export function millWalk(b,p){
 const W=p.w/2,D=p.d/2,rise=(p.end-p.y)/p.d
 const pt=(x,z,h=0)=>[x,(D-z)*rise+h,z]
 const rng=streetRandom(573+p.d),n=ceil(p.d/.316),dz=p.d/n
 const stock=[0x947357,0x956c51,0xa38161,0x735640,0xa68865,0x806243]
 for(let i=0;i<n;i++){
  const a=D-i*dz,v=a-dz+.012
  let x=-W
  do{
   const end=W-x<7?W:x+(x===-W?2+i%4:4.8)
   const u=rng(),t=rng(),q=u+(end-x)/2.56
   b.face('boardwood',stock[Math.floor(rng()*6)],pt(x,a),pt(end-.009,a),pt(end-.009,v),pt(x,v),.85,
    [u,t,q,t,q,t+.18,u,t+.18])
   x=end
  }while(x<W)
  if(W>3)continue
  for(const f of sides){
   const x=f*(W-.31),z=a-dz/2
   b.face('boardwood',soot,pt(x-.026,z,.004),pt(x,z+.026,.004),pt(x+.026,z,.004),pt(x,z-.026,.004))
  }
 }
 for(const f of sides){
  const x=f*(W-.12)
  b.beam('oak',green,pt(x,D,.008),pt(x,-D,.008),.073,.175)
 }
 if(W>3||p.d<10)return
 stripe(b,(x,z,h)=>pt(-x,37-p.z-z,h),rng)
 for(const f of sides){
  const x=f*(W+.014),n=ceil((p.d-4)/3.5),step=(p.d-4)/n
  for(let i=0;i<=n;i++){
   const z=D-2-step*i,[,y]=pt(x,z)
   b.round('oak',soot,x,y-.46,z,.101,1.57,.082,9)
   b.round('oak',i===4?red:green,x,y+1.04,z,.093,.11,.095,9)
   for(const h of [.48,.96]){
    b.round('hemp',0xc09566,x,y+h-.04,z,.106,.079,.106,8,false)
    if(i===n)continue
    b.cord(Array.from({length:8},(_,j)=>pt(x,z-step*j/7,h-.19*sin(PI*j/7))),.024,0xb99667,6)
   }
  }
 }
 // The same crossed flame above the snow. It is fixed to the outside
 // face of the rail, with nothing on the floor to catch a wheel.
 for(const f of sides){
  const z=37-p.z,[,y]=pt(0,z),m=b.at(f*(W+.009),y,z,f*PI/6)
  m.box('oak',soot,0,-.49,0,.16,2.47,.17)
  m.box('oak',red,0,1.14,0,.77,.87,.113)
  for(const a of [0,PI]){
   const face=m.at(0,1.575,0,a)
   face.panel('oak',lime,0,-.38,.061,.69,.76)
   stripe(face,(x,z,h)=>[x*.365,-z*.365,.064+h],streetRandom(57),true)
  }
 }
}

// Recover the footprints of three houses beneath the replacement paving.
// The blackened sleepers and the little brass nails are all set flush.
export function burnLane(b,p){
 const rng=streetRandom(1127),m=b.at(26-p.x,0,-24-p.z)
 for(let i=0;i<3;i++){
  const n=m.at(.13*sin(i*3),0,-5.4-i*10.5,(i-1)*.026)
  const row=(x,z,w,d,c,h)=>n.box('boardwood',c,x,h-.063,z,w,.063,d)
  for(const f of sides){
   for(let j=0;j<6;j++){
    const edge=f*1.61,z=3.5-j*1.4
    row(edge,z,.282,1.385,j%3===0?0x473831:0x342922,.021)
    for(let k=0;k<6;k++){
     const x=edge+.21*(rng()-.5)
     row(x,z-.25+rng()*.5,.009+rng()*.018,.21+rng()*.56,k%2?0x967452:0x151217,.023+rng()*.004)
    }
    if(j%2===0)n.round('brass',copper,edge,.022,z,.046,.009,.046,7)
   }
   for(const s of sides)row(s*.98,f*4.03,.97,.32,soot,.019)
  }
  // A hearth, relaid in pale brick around a fractured slab.
  const z=i%2?2.94:-2.94
  for(let j=-2;j<=2;j++)for(let k=-1;k<=1;k++){
   const x=.44*j+.065*(k%2)
   n.box('dressed',rng()<.38?0xb78464:0xcfa079,x,-.043,z+k*.257,.427,.067,.24)
  }
  for(const f of sides)n.box('dressed',pewter,f*.532,-.092,z+Math.sign(z)*.595,1.05,.12,.356)
  for(let j=0;j<7;j++)n.round('brass',copper,(j-3)*.18,.028,z+Math.sign(z)*.595,.038,.009,.038,8)
  for(let j=0;j<72;j++){
   const x=(rng()-.5)*3.4,z=(rng()-.5)*8.65,r=.015+rng()*.083
   n.face('dressed',rng()<.5?0x5e4636:0x43383a,[x-r,.012,z],[x,.012,z+r],[x+r,.012,z-r*.5])
  }
 }
}

export function fireLine(b,p){
 stripe(b,(x,z,h)=>[35-p.x-z,h,4-p.z+x],streetRandom(52))
}

// A separate timber frame sits on the high roof. The vane turns on
// its own bearing above the wheel, with the wind against the red tail.
export function belfry(b,p,stage){
 const m=b.at(0,p.h+p.rad*1.11+.06,0)
 if(!stage){
  m.box('oak',soot,0,-.34,0,3.8,.4,3.38)
  for(const f of sides){
   m.box('oak',oak,f*1.37,-1.79,0,.29,4.58,.31)
   for(const s of sides){
    m.beam('oak',soot,[f*1.37,.06,s*1.44],[f*1.37,2.45,0],.19)
    m.box('oak',oak,f*1.37,-2.55,s*1.216,.29,2.45,.28)
   }
  }
  m.box('oak',red,0,2.64,0,3.62,.34,.44)
  m.round('brass',iron,0,2.96,0,.113,1.7,.068,9)
  m.round('brass',copper,0,4.47,0,.19,.34,.067,10)
  bell(m,0,.47,0,1.04)
 }else if(stage===1){
  m.beam('brass',iron,[-1.46,2.19,0],[1.85,2.19,0],.112)
  for(const f of sides){
   for(const y of [.24,2.21,2.54])m.box('brass',green,f*1.37,y,0,.34,.131,.39)
   m.box('oak',red,0,-.09,1.66*f,3.83,.15,.12)
  }
  const rim=[]
  for(let i=0;i<=24;i++){
   const a=tau*i/24,t=[1.64,2.19+cos(a)*.78,sin(a)*.78]
   rim.push(t)
   if(i%3===0&&i<24)m.beam('oak',oak,[1.64,2.19,0],t,.057)
  }
  m.tube('oak',red,rim,.072,7)
  m.cord([[1.64,2.19,.81],[1.9,1.3,1.54],[2.44,.12,2.12],[3.82,-3.37,3.68]],.04)
 }
}

export function windVane(site,palette){
 const p=site.d.lots.find(q=>q.type==='tower'&&q.z===-15)
 if(!p)return
 const b=new Mason()
 b.beam('brass',copper,[0,0,-2.43],[0,0,2.71],.13)
 b.round('brass',copper,0,-.21,0,.172,.42,.17,9)
 for(const f of sides){
  const m=b.at(f*.03,0,0,f*PI/2)
  m.face('brass',copper,[f*1.81,-f*.38,0],[f*2.8,0,0],[f*1.81,f*.38,0])
  for(const s of sides){
   const a=[-1.01*f,0,0],v=[-2.09*f,0,0],u=[-2.68*f,.62*s,0],t=[-1.6*f,.62*s,0]
   m.face('oak',red,...(s*f<0?[a,v,u,t]:[t,u,v,a]))
  }
 }
 const vane=b.finish(palette)
 vane.position.set(p.x,p.y+p.h+p.rad*1.11+4.07,p.z)
 site.root.add(vane)
 return vane
}

// The copper channels step down with the stair, turning on the very
// same joints as the paving. Fold each lip down over the riser.
export function stairDrain(b,v,u,step,j,way){
 const a=u+step/2,c=u-step/2
 for(const f of sides){
  const x=f*2.94
  way.sections(a,c,(s,t)=>{
   const panel=(off,w,col,h)=>{
    const l=x+off-w/2,r=l+w
    b.face('dressed',col,[way.axis(s)+l,v+h,s],[way.axis(s)+r,v+h,s],[way.axis(t)+r,v+h,t],[way.axis(t)+l,v+h,t])
    if(s===a)b.panel('dressed',col,way.axis(s)+x+off,v-.154,s+.045,w,.154+h)
   }
   panel(0,.41,j%6?green:copper,.018)
   for(const side of sides)panel(side*.225,.053,0xb58a54,.022)
   if(j%3===1)for(let k=-2;k<=2;k++)panel(.075*k,.036,pewter,.021)
  })
 }
}

// On New Row the replacement brickwork stitches into the charred lower
// six courses. Broken joist ends, iron ties and soot follow the old pitch.
export function oldSills(m,W,seed){
 const rng=streetRandom(seed)
 for(const f of sides){
  const x=f*(W-.69)
  m.box('oak',soot,x,.14,.139,.31,.81,.245)
  for(let j=0;j<6;j++){
   const u=x+(rng()-.5)*.256
   m.box('oak',j%2?0x301f16:0x151716,u,.3,.265,.027,.48+rng()*.31,.018)
  }
  m.box('brass',iron,x,.59,.148,.41,.13,.278)
  for(let j=-1;j<=1;j++)m.round('brass',copper,x+j*.112,.946,.143,.024,.024,.02,6)
 }
 const n=Math.floor((W*2-2)/.47),left=-n*.235
 for(let j=0;j<n;j++){
  const x=left+(j+.5)*.47,h=2+Math.floor(1.8*rng()+1.65*(1+sin(j*.58+seed)))
  for(let i=0;i<h;i++){
   const c=i<2?(rng()>.5?0x42372e:0x6c5342):rng()<.4?0xbc7148:0x995841
   m.box('dressed',c,x+.14*(i%2),.098+i*.129,.053,.459,.12,.252+rng()*.021,.57)
  }
 }
}
