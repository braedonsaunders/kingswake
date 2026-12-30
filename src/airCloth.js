import {garmentNo} from './tailorShop.js'
import {wardrobe} from '../shared/looks.js'

// WebGPU keeps a prepared copy of each cut. Give a fast flyer a swept
// cut once, then let the usual hem and hair motion animate it.
const coats=new Set(Object.keys(wardrobe).filter(k=>wardrobe[k].kind==='coat'||k==='robe').map(garmentNo))
function loose(cut){
 const base=cut.levels[0],{part,position}=base.attributes
 const {neck,eyes}=cut.marks,hip=cut.rest.hips
 let cloth=null
 for(let i=0;i<part.count;i++){
  const n=part.getX(i),y=position.getY(i),z=position.getZ(i)
  let length,drag
  if(n===255&&part.getY(i)===4&&eyes&&z>neck[2]){
   // The crown stays inside the hat. Only locks below the ears lift.
   length=eyes[0][1]-.045-y;drag=.78*Math.min(1,(z-neck[2])*14)
  }else if(coats.has(n)){
   length=.99-(y*hip[5]+hip[13]);drag=.33*Math.min(1,(z*hip[10]+hip[14])*8)
  }else continue
  if(length>0&&drag>0){
   cloth??=base.clone()
   cloth.attributes.position.setXYZ(i,position.getX(i),y+length*drag*drag*.5,z+length*drag)
  }
 }
 return {cloth}
}
export function stream(o,t,wind){
 const mesh=o.group.children[0],cut=mesh.userData.cut
 if(!wind||!cut||mesh.geometry===cut.levels[2])return
 mesh.userData.hem=wind*Math.sin(t*7)
 if(wind<.5)return
 const {cloth}=o.loose??=loose(cut)
 if(cloth)mesh.geometry=cloth
}
