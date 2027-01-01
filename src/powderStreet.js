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

// The watch paints the same two warnings on the planks and on waste
// oak offcuts above the snow. Work from the bottom of each brushful.
function warning(b,point,rng,boot,board=false){
 const paint=(colour,h,...corners)=>b.face(board?'plain':'dressed',colour,...corners.map(([x,y])=>point(x,y,h)))
 const chalk=0xffe2a1,black=0x2e1f18
 // Every row is height, left edge, right edge. The old leather and
 // three tongues of fire show through the gaps in the red strokes.
 function wash(c,h,rows){
  for(let i=1;i<rows.length;i++){
   const [a,l,r]=rows[i-1],[v,x,z]=rows[i]
   paint(c,h,[l,a],[r,a],[z,v],[x,v])
  }
 }
 if(boot){
  wash(black,.012,[[-.32,-.41,.51],[-.21,-.41,.5],[-.14,-.4,.43],[-.09,-.39,.2],[.07,-.37,.02],[.43,-.39,.05]])
  wash(chalk,.014,[[-.215,-.36,.455],[-.15,-.35,.37],[-.11,-.355,.14],[.03,-.33,-.035],[.35,-.35,-.007]])
  wash(chalk,.015,[[.34,-.426,.061],[.435,-.44,.081]])
  wash(black,.016,[[-.394,-.41,-.13],[-.309,-.415,-.117]])
  for(const [x,y] of [[-.343,-.389],[-.2,-.389],[.023,-.314],[.149,-.31],[.274,-.309],[.41,-.313]]){
   paint(black,.017,[x-.04,y-.041],[x+.014,y-.124],[x+.041,y-.04],[x+.042,y+.027])
   paint(chalk,.018,[x-.034,y+.002],[x+.031,y+.003],[x+.027,y+.041],[x-.036,y+.036])
  }
  for(let i=0;i<3;i++){
   const y=.08*i+.08
   paint(black,.018,[-.16,y],[-.018,y+.02],[-.023,y+.045],[-.15,y+.021])
  }
 }else{
  wash(black,.012,[[-.48,-.084,.12],[-.425,-.22,.25],[-.27,-.326,.323],[-.04,-.34,.32],[.067,-.215,.208],[.24,-.046,.144],[.43,-.1,.071],[.6,-.18,-.167]])
  wash(black,.013,[[-.11,-.32,-.13],[.096,-.387,-.205],[.31,-.338,-.33]])
  wash(black,.013,[[-.19,.1,.33],[.057,.121,.39],[.29,.295,.304]])
  wash(chalk,.015,[[-.4,-.101,.13],[-.33,-.194,.21],[-.205,-.246,.263],[.024,-.145,.153],[.213,.004,.088],[.385,-.031,-.013]])
  wash(chalk,.016,[[-.29,.1,.224],[.003,.177,.313],[.145,.291,.297]])
  wash(0xd87a27,.017,[[-.393,-.069,.076],[-.28,-.111,.126],[-.17,-.01,.074],[.031,.047,.054]])
 }
 // The loaded end spreads. At the other end the bristles come apart.
 for(const f of sides){
  const x=-.55*f+rng()*.054,y=.43+rng()*.13,u=.53*f,v=-.41-rng()*.105
  const at=(t,w)=>[x+(u-x)*t+w,y+(v-y)*t+f*w-.056*sin(PI*t)]
  let last
  for(let i=0;i<=12;i++){
   const t=i/12,w=.071-.043*t
   const next=[at(t,-w-rng()*.018),at(t,w+rng()*.012)]
   if(i)paint(i<3?0x9f1d0d:red,.022+f*.002,last[1],last[0],next[0],next[1])
   last=next
  }
  for(let j=-3;j<=3;j++){
   const u=j*.015
   paint(red,.025+f*.0005,at(.88,u+.009),at(.88,u),at(1+rng()*.086,u))
  }
  for(const t of [0,.07,.88]){
   const [a,k]=at(t,0),end=k-(board?.23:.12)*rng()-.053
   wash(red,.027,[[end,a-.011,a+.012],[end+.027,a-.006,a+.005],[k,a-.016,a+.016]])
  }
 }
}

function stripe(b,pt,rng){
 // A broken red line with two dry wheel tracks. Leave the old surface
 // under the pictures visible between the ragged ends of the brush.
 for(const f of sides){
  warning(b,(x,y,h)=>pt(f*.69+x,-y,h),rng,f>0)
  for(let j=0;j<9;j++){
   const w=.016+j*.023
   for(const [l,r] of [[1.31+rng()*.11,1.92+rng()*.08],[.025,.069+rng()*.046]]){
    const a=f<0?-r:l,c=f<0?-l:r
    const z=w-.118+.024*sin(j*.42)+rng()*.012
    b.face('dressed',j%4?red:0xbd4726,pt(a,z,.013),pt(c,z+.02,.013),pt(c,z-.001,.013),pt(a,z-.022,.013))
   }
  }
 }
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
 // Nail both halves of the split board onto the outer
 // face of the rail, with nothing on the floor to catch a wheel.
 for(const f of sides){
  const z=37-p.z,[,y]=pt(0,z),m=b.at(f*(W+.009),y,z,f*PI/6)
  // Seat both boards on the shoulder. Only a narrow tenon enters
  // the joint, behind the paint on either face.
  m.box('oak',soot,0,-.49,0,.16,1.54,.17)
  m.box('oak',soot,0,1.05,0,.89,.079,.151)
  m.box('oak',oak,0,1.12,0,.14,.18,.073)
  m.box('brass',copper,0,1.003,0,.178,.042,.182)
  m.box('oak',0x936239,-.249,1.12,0,.49,1.05,.119)
  m.box('oak',0xa97849,.251,1.09,0,.496,1.092,.119)
  for(const a of [0,PI]){
   const face=m.at(0,1.575,0,a)
   for(const x of [-.425,.425])for(const y of [-.35,.483])face.box('brass',copper,x,y,.066,.041,.042,.024)
   warning(face,(x,y,h)=>[x*.69,y*.69+.062,.06+h*.43],streetRandom(57+f),f<0,true)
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
