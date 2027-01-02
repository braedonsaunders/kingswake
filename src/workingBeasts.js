import {BufferGeometry} from 'three'
import {skin} from './surfaces.js'
import {bump,PRI} from './streamQueue.js'
import {dressHorse} from './rides.js'
import {beast,statue} from './beasts.js'
import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {highBird,makeBird} from './wildfowl.js'

const {sin,cos,PI}=Math
const leather=0x593227,iron=0x53616b,brass=0xcf9539
const straps=new Map()
let harness
function metals(){
 if(!harness){
  const palette=yard()
  const gilt=skin(palette.gilt.clone(),'iron',{unit:1.7,tone:[.96,.95,.92],own:.24,bump:.74,rough:.54})
  gilt.name='Worn steel'
  harness={...palette,gilt}
 }
 return harness
}
// The edge of each plate rolls over a dark lining. Share the normals
// along a bend, but keep the crease where the smith turned the lip.
function strip(b,m,n,rows,shape,side=1){
 let last
 for(const [v,lift,colour,tone=1] of rows){
  const start=b.batches[m]?.count||0
  for(let i=0;i<=n;i++){
   const u=i*2/n-1,{p,N}=shape(u,v,lift)
   const shade=tone*(.92+.08*sin(i*75.3+v*5)+.04*cos(i*31))
   const k=b.vertex(m,colour,p,N,u*.45+p[1]*.27,v*.21+p[2]*.15,shade)
   if(i&&last!=null){
    const a=last+i
    if(side>0)b.link(m,a-1,a,k-1,a,k,k-1)
    else b.link(m,a-1,k-1,a,a,k-1,k)
   }
  }
  last=start
 }
}
function stud(b,m,[x,y,z],s,r,n=8){
 const centre=b.vertex(m,0xffdf97,[x+s*r*.71,y,z],[s,0,0],0,0)
 for(let k=0;k<n;k++){
  const c=cos(k*PI*2/n),h=sin(k*PI*2/n)
  b.vertex(m,0xb58145,[x,y+r*c,z+s*r*h],[s*.62,c*.78,s*h*.78],0,0)
 }
 for(let i=0;i<n;i++)b.link(m,centre,centre+i+1,centre+(i+1)%n+1)
}
const rubbed=0xd8b57a,edge=0x986833,lining=0x301e19
const lip=(c,trim=rubbed)=>[[0,-.015,lining],[.12,.003,c,.68],[.73,.012,c],[.8,.013,trim],[.91,.009,edge],[1,-.012,lining]]
function barding(b,lames,red){
 // The half hoops close behind the withers. Taper inwards at the
 // bottom so the points of the shoulders can move over them.
 for(let j=0;j<5;j++){
  const shape=(u,v,h)=>{
   const a=u*2.34,t=v+j,r=.435+.019*sin(.84*t)-.012*j+h
   return {p:[r*sin(a),.265-j*.139-v*.161+.065*(1-cos(a))-.045*cos(a*2)*t/5,
    -(.47-.008*j+h)*cos(a)+j*.011],N:[sin(a),v>.91?-.81:v<.12?.56:.07,-cos(a)]}
  }
  strip(b,'gilt',16,lip(red&&j<3?0x9e3e2c:j%2?0x546574:0x647884,j%2?0xb5b6a8:rubbed),shape)
 }
 for(const s of [-1,1]){
  // A stitched pad behind the iron, with a deeper fold under each strap.
  const pad=(u,v,h)=>{
   const a=u*.88,r=.493-.058*v+h+.008*sin(17*u+v*2)
   return {p:[s*r*cos(a),.122-.588*v+.049*u*u+.019*sin(14*u)*v,.49*sin(a)],
    N:[s*cos(a),.12*sin(17*u),sin(a)]}
  }
  strip(b,'oak',14,[[0,-.02,lining],[.16,.001,leather],[.79,0,red?0x912626:0x284157],[.956,-.005,red?0x812618:0x36485c],[1,-.022,edge]],pad,s)
  for(let j=0;j<4;j++){
   const piece=new Mason(),c=red&&j%2?0x993827:j%2?0x566471:0x394c5d
   const plate=(u,v,h)=>{
    const a=(.85-.025*j)*u*(1-.11*(2*v-1)**4),r=.546-.016*j+h-.014*v
    return {p:[s*r*cos(a),.063*u*u-.175*v+.024*(v-.5)*u**8-.024*cos(u*3)*v,
     .503*sin(a)],N:[s*cos(a),v>.91?-.85:v<.12?.47:-.06,sin(a)]}
   }
   strip(piece,'gilt',10,lip(c),plate,s)
   for(const sign of [-1,1]){
    const band=(u,v,h)=>plate(.605*sign+u*.069,v,h+.018)
    strip(piece,'gilt',2,[[0,-.012,lining],[.52,.009,0x79442d],[.64,0,lining]],band,s)
    stud(piece,'gilt',band(0,.42,.008).p,s,.018)
   }
   // A chased sun-point for the cavalry, a lozenge for the forge.
   const boss=plate(0,.4,.038).p
   const points=[[0,.16],[.114,.43],[0,.733],[-.114,.43]].map(([u,v])=>plate(u,v,.014).p)
   if(s<0)points.reverse()
   for(let k=0;k<4;k++)piece.face('gilt',k%2?0xb37b39:0xe2bd7b,points[k],points[(k+1)%4],boss)
   for(let i=0;i<6;i++){
    const u=.42*sin(i*27+j*4),v=.65-.22*cos(i*3-j)
    const scratch=[[u,v],[u+.009,v],[u+.051,v-.14]].map(([a,h])=>plate(a,h,.014).p)
    piece.face('gilt',i%2?0x91816b:0x302729,...(s===1?scratch.reverse():scratch))
   }
   const l=piece.finish(metals())
   l.name='lame';l.userData={s,j}
   l.position.set(0,.126-.125*j,.067-.023*j)
   lames.push(l)
  }
  const belt=(u,v,h)=>({p:[s*(.42-.18*v*v+h),.09+.042*u-.19*sin(v*PI),.26+.48*v],N:[s,0,v]})
  strip(b,'oak',2,[[0,0,lining],[.33,.002,leather],[.7,.001,leather],[1,0,lining]],belt,s)
 }
}
function saddleCloth(b){
 // Green folds below the seat. A pair of hanging straps carries
 // three leaf-shaped lames on either flank, clear of the rider's knees.
 for(const s of [-1,1]){
  const cloth=(u,v,h)=>{
   const a=v*1.91,r=.262+.01*sin(11*u+v*2)+h
   return {p:[s*r*sin(a),.247*cos(a)-.036-.042*v*(1-u*u),.35+.297*u],
    N:[s*sin(a),cos(a),-.28*cos(11*u+2*v)]}
  }
  strip(b,'oak',8,[[0,0,leather],[.27,0,0x754330],[.52,0,0x306454],[.95,.003,0x265045],[1,0,edge]],cloth,s)
  for(let j=0;j<3;j++){
   const plate=(u,v,h)=>{
    const a=.64+.316*j+.44*v+.14*v*(1-u*u),r=.308-j*.008+h-.023*u*u
    return {p:[s*r*sin(a),r*cos(a)-.036,.35+u*(.269-.024*j-.037*v*v)],
     N:[s*sin(a),cos(a)-.34*v,.28*u]}
   }
   strip(b,'gilt',5,[[0,-.01,lining],[.21,.004,0x50796c],[.82,.007,0x31504b],[.91,.008,rubbed],[1,-.008,lining]],plate,s)
   for(const k of [-1,1]){
    const strap=(u,v,h)=>plate(k*.66+u*.075,v,h+.009)
    strip(b,'gilt',1,[[.08,0,leather],[.68,.001,0x623820]],strap,s)
    stud(b,'gilt',strap(0,.51,.002).p,s,.012,6)
   }
  }
 }
}
function fittings(kind){
 if(straps.has(kind))return straps.get(kind)
 const b=new Mason(),stag=kind==='buck',lames=[],red=kind==='horse'||kind==='elk'
 if(kind==='wolverine'||kind==='wolf'){
  // Rolled blue hide and a line of copper studs above the forelegs.
  for(let i=0;i<20;i++){
   const at=(i,v)=>[.17*sin(i*PI/10),.142*cos(i*PI/10)-.009,-.079+v*.09-.034*cos(i*PI/10)]
   b.face('oak',0x274157,at(i,1),at(i+1,1),at(i+1,0),at(i,0))
   for(const v of [0,1])b.tube('gilt',brass,[at(i,v),at(i+1,v)],.007,5)
   if(i%2===0){
    const [x,y,z]=at(i,.5)
    b.tube('gilt',brass,[[x*.98,y*.98,z],[x*1.06,y*1.07,z]],.012,7)
   }
  }
 }else if(!stag){
  // Turned lip and a brass sun on the captain's red leather. The boss
  // belongs to the centre lame so it follows the shoulder, not the head.
  if(red){
   for(let i=0;i<18;i++){
    const a=i*PI/9
    b.tube('gilt',brass,[[.072*sin(a),.035+.072*cos(a),-.518],[.143*sin(a),.035+.143*cos(a),-.49]],i%2?.009:.015,5)
   }
   b.tube('gilt',brass,[[0,.035,-.463],[0,.035,-.532]],.083,20)
   b.tube('oak',0x8c2021,[[0,.035,-.528],[0,.035,-.543]],.053,16)
   b.tube('gilt',brass,[[0,.035,-.542],[0,.035,-.563]],.024,10)
  }
  barding(b,lames,red)
 }else saddleCloth(b)
 const g=b.finish(stag||lames.length?metals():yard())
 for(const l of lames)g.add(l)
 g.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 straps.set(kind,g)
 return g
}
export function prepareTeams(){
 for(const k of ['elk','wolverine','buck','moose','warbear','barrowhound','marshdrake','sedgemaw','vesksnapper','hooded','ravenfly','eaglefly','eagleperch'])beast(k)
 for(const k of ['buck','moose','horse','elk','wolverine','wolf'])fittings(k)
 jesses();jesses(true);goldenEagle()
 prepareSeat()
}
export function fitTeam(animal,root){
 const stag=animal.kind==='buck',gear=fittings(animal.kind).clone()
 if(animal.kind==='wolf'){gear.position.set(.002,.052,-.11);gear.scale.set(1.05,1.26,.98)}
 if(animal.kind==='horse'){gear.scale.set(.88,.85,1.04);gear.position.y=.077;gear.rotation.x=-.12}
 if(animal.kind==='moose'&&!root){gear.scale.set(1.17,1,1.26);gear.position.z=-.032}
 if(animal.kind==='elk')gear.scale.set(.91,.81,1.1)
 animal.bones.chest.add(gear)
 const lames=gear.children.filter(l=>l.name==='lame')
 const show=d=>{
  const before=gear.visible
  gear.visible=d<77
  if(gear.visible)for(const l of lames){
   const {s,j}=l.userData,swing=animal.bones['fu'+(-s)].rotation.x
   l.rotation.x=swing*(.19+.129*j)
   l.rotation.z=s*Math.abs(swing)*.068*j
   l.position.y=.126-.125*j+.044*j*Math.max(0,swing)
  }
  return gear.visible!==before
 }
 if(stag&&root){
  const hawk=statue('hooded',.54,{near:13,far:36})
  root.add(hawk)
  show.perch=(person,t)=>{
   const hand=person.bones.hand1
   root.worldToLocal(hand.getWorldPosition(hawk.position))
   hawk.position.y+=.028
   hawk.rotation.set(.025*sin(2*t),-.72+.11*cos(.9*t),.06*cos(4*t))
   hawk.visible=gear.visible&&person.group.visible
  }
 }
 return show
}

export function dressPatrol(animal,team){
 const saddle=team==='charger'&&dressHorse(animal,true)
 if(!['charger','bull','hart','claw','scout','pack'].includes(team))return
 const plates=fitTeam(animal)
 return d=>{
  const changed=plates(d)
  return saddle&&saddle(d)||changed
 }
}

// Two short leather jesses, each looped through its own brass swivel.
const ties=new Map()
function jesses(light=false){
 if(ties.has(light))return ties.get(light)
 const b=new Mason()
 for(const s of [-1,1]){
  const x=.046*s
  b.tube('oak',leather,[[x,0,.048],[x,-.069,.077],[x,-.095,.094]],.013,light?4:6)
  const n=light?6:10
  b.tube(light?'oak':'brass',brass,Array.from({length:n+1},(_,i)=>[x,-.105+.017*cos(i*2*PI/n),.101+.017*sin(i*2*PI/n)]),.0042,light?3:5)
  b.tube('oak',0x983c22,[[x,-.116,.108],[x*1.1,-.14,.17],[x*1.4,-.148,.208],[x*1.7,-.13,.265+s*.025]],.008,light?3:5)
 }
 const g=b.finish(yard())
 ties.set(light,g)
 return g
}
// The war bird keeps the surveyed wing and tail mesh. Only its nearest
// level needs a new neckline. Share the packed attributes with wild eagles.
let pinion
function goldenEagle(){
 if(pinion)return pinion
 const skin=beast('eaglefly'),b=new Mason()
 const V=(p,n,c,tone=1,u=p[2]*3,v=p[1]+p[0])=>b.vertex('oak',c,p,n,u,v,tone)
 const link=(...a)=>b.link('oak',...a)
 function rings(n,rows){
  let prev
  for(const [z,y,w,h,pitch,c] of rows){
   const ring=[]
   for(let i=0;i<n;i++){
    const a=i*PI*2/n,x=sin(a),up=cos(a)
    ring.push(V([x*w,y+h*up,z],[x,up,pitch],c,.88+.21*up+.1*sin(31*i)))
   }
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%n
    link(prev[i],ring[i],ring[j],prev[i],ring[j],prev[j])
   }
   prev=ring
  }
 }
 rings(12,[[-.566,.057,.019,.024,-1,0x563520],[-.537,.064,.049,.044,-.64,0x614328],
  [-.506,.064,.065,.062,-.35,0x593e28],[-.464,.05,.082,.085,-.2,0x8b6138],
  [-.416,.036,.092,.103,-.12,0xa27a4b],[-.357,.002,.121,.136,-.21,0x705339],
  [-.296,-.022,.105,.122,.3,0x39271e]])
 // Slate bill, horn-coloured cere and a separate mandible beneath the gape.
 rings(8,[[-.65,-.018,.001,.002,-1,0x211b19],[-.645,.01,.011,.029,-.6,0x352d28],
  [-.628,.038,.019,.023,-.61,0x514943],[-.599,.055,.026,.019,-.3,0x716656],
  [-.575,.057,.034,.024,-.13,0xe9af43],[-.55,.058,.041,.026,0,0xeabd57],[-.51,.049,.049,.024,.4,0x955321]])
 rings(6,[[-.629,.021,.005,.003,-1,0x2f2422],[-.594,.026,.024,.011,-.38,0x483529],
  [-.551,.026,.036,.013,-.13,0x8f5c35],[-.496,.028,.051,.022,0,0x4b3121]])
 for(const s of [-1,1]){
  // Inset eye with a raised orbital rim. Rings slope forward at the
  // inner corner and the top lid lies just over the iris.
  const disc=(x,y,z,r,h,n,rows)=>{
   let prev
   for(const [scale,d,c] of rows){
    const ring=[]
    for(let i=0;i<n;i++){
     const a=i*2*PI/n,u=cos(a),v=sin(a)*s
     ring.push(V([s*(x+d+v*h*scale*.43),y+r*u*scale,z+h*v*scale],[s,u*scale*.7,v*scale*.7-.43],c,1))
    }
    if(prev)for(let i=0;i<n;i++){
     const j=(i+1)%n
     link(prev[i],prev[j],ring[i])
     if(scale)link(prev[j],ring[j],ring[i])
    }
    prev=ring
   }
  }
  disc(.059,.074,-.512,.017,.018,11,[[1.22,-.002,0x352018],[.92,.004,0x130e0b],[.77,.005,0x663611],[.54,.007,0xcc832a],[.51,.0076,0x130b08],[0,.009,0x030509]])
  disc(.066,.077,-.516,.0017,.0022,5,[[1,.002,0xfffff1],[0,.003,0xffffff]])
  disc(.033,.062,-.575,.004,.009,6,[[1,.001,0xd3a54b],[.83,.002,0x3d2316],[0,.003,0x100b08]])
  b.tube('oak',0x634026,[[s*.028,.078,-.55],[s*.055,.084,-.53],[s*.063,.089,-.504],[s*.061,.099,-.453]],u=>.001+.007*sin(u*PI),4)
 }
 // Narrow, overlapping hackles. Each vane has a light ridge and a
 // darker trailing edge, with the two rows breaking at different lengths.
 for(let j=0;j<3;j++)for(let i=0;i<16;i++){
  const a=(i+j*.49)*PI/8,z=-.508+j*.062
  const point=(u,t,extra,c,tone)=>{
   const angle=a+u*.234+.045*sin(i*47+j)*t
   const up=cos(angle),r=.067+.017*j+.037*t+extra+.016*Math.max(0,up)*t
   const p=[r*sin(angle),.056-j*.018-.05*t+(r+.009*j)*up,z+(.113+.024*sin(i*39+j*3))*t]
   return V(p,[sin(angle),up,-.18+u*.33],c,tone,t*.73,u*.032)
  }
  const c=[0x946b42,0x845b35,0xb48653,0x875f39,0x714928][(i*3+j)%5]
  const a0=point(0,0,-.004,c,.65),l=point(-1,.54,.001,c,.67),r=point(1,.54,.001,c,.47)
  const mid=point(0,.63,.01,c,1.19),tip=point(.34,1,.006,c,.84)
  link(a0,l,mid,a0,mid,r,l,tip,mid,mid,tip,r)
 }
 const head=b.finish(yard()).children[0]
 head.geometry.userData.shared=true
 pinion={head}
 function trim(){
  const base=skin.levels[0],p=base.attributes.position,ix=base.index.array,out=[]
  const inside=i=>p.getZ(i)<-.31&&Math.abs(p.getX(i))<.131
  for(let i=0;i<ix.length;i+=3)if(!(inside(ix[i])&&inside(ix[i+1])&&inside(ix[i+2])))out.push(ix[i],ix[i+1],ix[i+2])
  const g=pinion.wings=new BufferGeometry()
  for(const [k,a] of Object.entries(base.attributes))g.setAttribute(k,a)
  g.setIndex(out);g.boundingSphere=base.boundingSphere;g.userData.shared=true
 }
 if(skin.ready)trim()
 else skin.waiting.push(trim)
 return pinion
}
// Bank on the long wing, fold the hand at the wrist and show the
// breast as the feet come forward. Share both feather maps and poses.
export function watchBird(team,scale){
 const hawk=team==='hawk',falcon=team==='falcon'
 const bird=falcon?highBird('peregrine',scale,1):makeBird(hawk?'eagle':team,{scale})
 bump('beast:'+bird.form.fly,PRI.FIRST)
 if(hawk){
  bird.air.scale.set(.81,.58,.52)
  bird.air.material.color.setHex(0xf6f9ff)
 }
 const eagle=team==='eagle'&&goldenEagle(),face=eagle&&eagle.head.clone()
 if(eagle){
  bird.air.material.color.setHex(0xad8662)
  bird.air.add(face)
 }
 const straps=jesses(!!eagle).clone()
 straps.scale.setScalar(hawk||team==='eagle'?1.41:.84)
 bird.air.add(straps)
 bird.pose.air=true
 return {group:bird.group,bones:bird.bones,dispose:bird.dispose,
  update(t,dt,speed,{wind=0,swing=0}={},d){
   const fold=Math.max(0,sin((wind-.37)*5))*Math.min(1,wind*3)
   straps.visible=d<32
   straps.rotation.x=.08*sin(11*t)+.4*fold-.32*swing
   bird.pose.power=(1-fold)*(.49+.42*sin(t*2.8))
   bird.pose.tuck=fold*.91
   bird.air.rotation.x=-fold*.72+swing*.42
   bird.air.rotation.z=.32*(1-wind)
   if(falcon)bird.update(t,dt,speed,{beat:bird.pose.power,tuck:bird.pose.tuck},d)
   else bird.draw(dt,d)
   if(eagle){
    face.visible=!!eagle.wings&&d<20
    if(face.visible)bird.air.geometry=eagle.wings
   }
  }}
}

// A runner leaves the cliff with a sealed quill, banks back to the
// sentry, then heads out again. Keep both on the same lake clock.
export function sendRaven(a,e,time,dt){
 if(!a.runner){
  const bird=a.runner=makeBird('raven')
  const quill=new Mason()
  quill.tube('oak',0xe4d6a6,[[0,-.085,-.03],[0,-.085,.093]],.024,6)
  quill.tube('oak',0x9a281f,[[0,-.085,.052],[0,-.085,.073]],.029,7)
  const letter=quill.finish(yard())
  bird.group.add(letter);a.group.add(bird.group)
  const release=a.dispose
  a.dispose=()=>{bird.dispose();letter.traverse(o=>o.geometry?.dispose());release?.()}
 }
 const bird=a.runner,b=bird.group
 b.visible=!!e.flight&&e.calm
 if(!b.visible)return
 const f=(time+e.id)%19*2*PI/19
 b.position.set(1.7+5*sin(f),2+3*(1-cos(f)),17*(cos(f)-1))
 b.rotation.set(0,Math.atan2(-5*cos(f),17*sin(f)),.34*cos(f),'YXZ')
 bird.pose.air=true;bird.pose.power=.16+.83*Math.min(1,Math.max(0,.68+.9*cos(f*5)))
 bird.draw(dt,10)
}

// The padded tree sits on the pelvis. Plates clearing the elbows are
// part of the moving bear skin, the rear skirts hang from the tree.
function warSeat(){
 const b=new Mason(),hide=0x60271c,rope=0xc89e62,bone=0xe3cc96
 const seam=(f,n,c,r,m='oak')=>b.tube(m,c,Array.from({length:n+1},(_,i)=>f(i/n)),r,6)
 function sheet(n,f,c,m='oak'){
  for(let i=0;i<n;i++){
   const a=i/n,d=(i+1)/n,points=[f(a,0),f(d,0),f(d,1),f(a,1)]
   b.face(m,c,...points)
   b.face(m,c,...points.reverse())
  }
 }
 const pad=(u,v)=>[.427*sin((u-.5)*3.6),1.07+.431*cos((u-.5)*3.6),-.148+.864*v+.035*cos(u*18)]
 sheet(25,pad,hide)
 for(const edge of [0,1])seam(u=>pad(u,edge),25,rope,.023,'hemp')
 for(const s of [-1,1]){
  const bow=(a,v)=>{
   const u=a*2-1
   return [u*(.324-.04*v),1.397-.18*u*u+v*(s>0?.428:.242),.275+s*(.316-.119*u*u+.132*v)]
  }
  for(let j=0;j<3;j++){
   sheet(16,(u,v)=>bow(u,(v+j)/3),[0x6c321c,0x884624,0x653319][j])
   seam(u=>bow(u,j/3),16,leather,.022)
  }
  seam(u=>bow(u,1),16,iron,.033,'gilt')
  for(const end of [0,1])seam(u=>bow(end,u),5,leather,.026)
  for(let i=-3;i<=3;i++){
   const [x,y,z]=bow(.5+i*.145,.81)
   b.tube('gilt',brass,[[x,y,z-.046],[x,y,z+.046]],.022,6)
  }
  // Raw edges of three lapped iron plates, with pale cuts under the lip.
  for(let j=0;j<3;j++){
   const lam=(u,v)=>[s*(.463-.012*j-.048*(2*u-1)**2+.008*sin(u*PI)),1.295-.182*j-.243*v-.055*sin(PI*u),-.093+.642*u+.027*j]
   sheet(10,lam,j===1?0x676d6f:0x555958,'gilt')
   seam(u=>lam(u,1),9,0x938770,.012,'gilt')
   for(let k=0;k<=j;k++)seam(u=>lam(.31+.065*k+.193*u,.27+.107*k+.25*u+.048*sin(u*5)),4,0xaba697,.005,'gilt')
   for(const u of [.11,.87]){
    const [x,y,z]=lam(u,.43)
    b.tube('gilt',brass,[[x,y,z],[x+s*.024,y,z]],.016,6)
   }
  }
  for(const z of [.104,.422]){
   const x=s*.47
   for(let i=0;i<2;i++)b.tube('hemp',rope,[[x*.61,1.35,z],[x,1.246,z],[x+s*.018,1.082,z+.018*i],[x*.94,.739,z+.13]],.015,6)
   b.tube('hemp',rope,[[x,1.14,z],[x*1.113,1.1,z],[x*1.107,1.063,z],[x,1.04,z]],.013,6)
   b.tube('oak',bone,[[x*1.063,1.078,z-.082],[x*1.07,1.092,z+.02],[x*1.058,1.139,z+.125]],u=>.033-.021*u,7)
  }
 }
 sheet(16,(u,v)=>[(u-.5)*.51,1.478-.12*(2*u-1)**2,.02+.54*v],leather)
 const g=b.finish(yard())
 g.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 return g
}
function prepareSeat(){
 if(!straps.has('warbear'))straps.set('warbear',warSeat())
 return straps.get('warbear')
}
export function fitWarSeat(bones){
 const g=prepareSeat().clone()
 g.position.copy(bones.hips.position).negate()
 bones.hips.add(g)
 return g
}
