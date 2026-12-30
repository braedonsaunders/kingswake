import {garmentNo} from './tailorShop.js'
import {wardrobe} from '../shared/looks.js'

// Clothes from the tailor are shared. Only the nearby flyer gets a private
// copy, and only if there is something loose to catch the wind.
const {min,sin}=Math
const coats=new Set(Object.keys(wardrobe).filter(k=>wardrobe[k].kind==='coat'||k==='robe').map(garmentNo))
function loose(cut){
 const base=cut.levels[0],{part,position}=base.attributes,locks=[],tails=[]
 const {neck,eyes}=cut.marks,hip=cut.rest.hips
 for(let i=0;i<part.count;i++){
  const n=part.getX(i),y=position.getY(i),z=position.getZ(i)
  if(n===255&&part.getY(i)===4&&eyes&&z>neck[2]){
   // The crown stays inside the hat. Only locks below the ears lift.
   const length=eyes[0][1]-.045-y
   if(length>0)locks.push(i,length*min(1,(z-neck[2])*14))
  }else if(coats.has(n)){
   const below=.99-(y*hip[5]+hip[13]),back=z*hip[10]+hip[14]
   if(below>0&&back>0)tails.push(i,below*min(1,back*8))
  }
 }
 return {locks,tails,position,cloth:locks.length||tails.length?base.clone():null}
}
export function stream(o,t,wind){
 const mesh=o.group.children[0],cut=mesh.userData.cut
 if(!wind||!cut||mesh.geometry===cut.levels[2])return
 const {locks,tails,position,cloth}=o.loose??=loose(cut)
 if(!cloth)return
 mesh.geometry=cloth
 const out=cloth.attributes.position
 for(const list of [locks,tails]){
  const hair=list===locks,flutter=sin(t*(hair?10:7))
  const drag=wind*((hair?.78:.33)+.08*flutter)
  for(let j=0;j<list.length;j+=2){
   const i=list[j],length=list[j+1]
   out.setY(i,position.getY(i)+length*drag*drag*.5)
   out.setZ(i,position.getZ(i)+length*drag)
  }
 }
 out.needsUpdate=true
}
