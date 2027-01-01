import {beast,statue} from './beasts.js'
import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {makeBird} from './wildfowl.js'

const {sin,cos,PI}=Math
const leather=0x593227,iron=0x53616b,brass=0xcf9539
const straps=new Map()
function fittings(kind){
 if(straps.has(kind))return straps.get(kind)
 const b=new Mason(),stag=kind==='buck',lames=[]
 // Overlapping scales on a padded collar. Leave the point of the
 // shoulder free as the foreleg comes up under the outside edge.
 const section=(u,i)=>{
  const a=u*PI/10,r=.434-i*.009
  return [r*sin(a),.24-i*.147,-.48*cos(a)+i*.014]
 }
 if(!stag){
  for(let i=0;i<5;i++){
   for(let j=-7;j<7;j++){
    b.face('oak',(i+j)%2?iron:0x434b53,section(j,i),section(j+1,i),section(j+1,i+1.2),section(j,i+1.2))
   }
   b.tube('gilt',i%2?iron:brass,Array.from({length:15},(_,k)=>section(k-7,i)),.018,6)
  }
  // Each overlapping strip hangs from two brass pins, free to rise
  // on its own side as the foreleg comes forward.
  for(const s of [-1,1])for(let j=0;j<4;j++){
   const strip=new Mason(),c=j%2?iron:0x364754
   const plate=(u,v)=>[s*(.455-.028*v-.046*u*u-j*.014),-.185*v-.062*u*u,.393*u]
   for(let i=-6;i<6;i++){
    const u=i/6,w=u+1/6,corners=[plate(u,0),plate(w,0),plate(w,1),plate(u,1)]
    strip.face('oak',c,...(s===1?corners:corners.reverse()))
   }
   strip.tube('oak',brass,Array.from({length:13},(_,i)=>plate(i/6-1,1)),.011,5)
   for(const u of [-.76,.76]){
    const [x,y,z]=plate(u,.44)
    strip.tube('oak',brass,[[x,y,z],[x+s*.021,y,z]],.021,6)
   }
   const l=strip.finish(yard())
   l.name='lame';l.userData={s,j}
   l.position.set(0,.126-.125*j,.067-.023*j)
   lames.push(l)
  }
  for(const s of [-1,1])b.tube('oak',leather,[[s*.38,.2,-.1],[s*.38,-.12,.38],[s*.36,-.14,.98]],.045,7)
 }else{
  for(let j=-8;j<8;j++){
   const v=(i,z)=>[.254*sin(i*.205),.239*cos(i*.205)-.03,z]
   b.face('oak',0x315144,v(j,.07),v(j,.63),v(j+1,.63),v(j+1,.07))
   for(const z of [.07,.63])b.tube('gilt',brass,[v(j,z),v(j+1,z)],.012,5)
  }
  for(let i=0;i<5;i++)b.tube('oak',leather,[[-.13,.198,.19+i*.068],[0,.215,.19+i*.068],[.13,.198,.19+i*.068]],.048,6)
 }
 const g=b.finish(yard())
 for(const l of lames)g.add(l)
 g.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 straps.set(kind,g)
 return g
}
export function prepareTeams(){
 for(const k of ['buck','moose','warbear','barrowhound','marshdrake','sedgemaw','vesksnapper','hooded','ravenfly'])beast(k)
 fittings('buck');fittings('moose');prepareSeat()
}
export function fitTeam(animal,root){
 const stag=animal.kind==='buck',gear=fittings(animal.kind).clone()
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
 if(stag){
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
