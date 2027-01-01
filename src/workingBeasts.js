import {beast,statue} from './beasts.js'
import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import {makeBird} from './wildfowl.js'

const {sin,cos,PI}=Math
const leather=0x593227,iron=0x53616b,brass=0xcf9539
const straps=new Map()
function fittings(kind){
 if(straps.has(kind))return straps.get(kind)
 const b=new Mason(),stag=kind==='buck'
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
  for(const s of [-1,1]){
   for(let j=0;j<3;j++){
    const plate=(u,v)=>[s*(.434-.038*v-.071*u*u),.21-.162*j-.191*v-.067*u*u,.27+.36*u-.044*j]
    for(let i=-5;i<5;i++){
     const u=i*.2,w=u+.2,corners=[plate(u,0),plate(w,0),plate(w,1),plate(u,1)]
     b.face('oak',j%2?iron:0x364754,...(s===1?corners:corners.reverse()))
    }
    b.tube('gilt',brass,Array.from({length:11},(_,i)=>plate(i*.2-1,1)),.012,5)
   }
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
 g.traverse(o=>{if(o.geometry)o.geometry.userData.shared=true})
 straps.set(kind,g)
 return g
}
export function prepareTeams(){
 for(const k of ['buck','moose','warbear','barrowhound','marshdrake','vesksnapper','hooded','eaglefly','eagleperch'])beast(k)
 fittings('buck');fittings('moose')
}
export function fitTeam(animal,root){
 const stag=animal.kind==='buck',gear=fittings(animal.kind).clone()
 animal.bones.chest.add(gear)
 let rack
 if(!stag){
  const bed=new Mason()
  for(let i=0;i<8;i++){
   const x=-.52+i*.144
   bed.tube('oak',0x68482a,[[x,.85,.69],[x,.85,1.78]],.092,6)
  }
  for(const s of [-1,1])for(const y of [.98,1.13]){
   bed.tube('oak',leather,[[s*.53,y,.62],[s*.54,y,1.78],[-s*.54,y,1.78]],.056,6)
  }
  root.add(rack=bed.finish(yard()))
 }
 const show=d=>{gear.visible=d<77;return false}
 if(rack)show.dispose=()=>rack.traverse(o=>o.geometry?.dispose())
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
  const bird=a.runner=makeBird('eagle',{scale:.52})
  bird.air.material.color.setHex(0x3b4158)
  const quill=new Mason()
  quill.tube('oak',0xe4d6a6,[[0,-.133,0],[0,-.133,.22]],.046,6)
  quill.tube('oak',0x9a281f,[[0,-.133,.12],[0,-.133,.17]],.054,7)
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
 bird.pose.air=true;bird.pose.power=.63+.37*cos(f*2)
 bird.draw(dt,10)
}
