import {Mason} from './portsMason.js'
import {yard} from './shipwright.js'
import book from './wildCast.js'
const {sin,cos}=Math
let film
// Wing veins are on the animal's skin. Stretch a thin film between
// those very same points, with the light and reflections of window glass.
function membranes(){
 if(film)return film
 const palette=yard()
 film=[]
 for(const s of [-1,1]){
  const m=new Mason()
  for(const net of book.lasthatch.fingers){
   const [x,y,z]=book.lasthatch.joints['wing'+s].slice(1)
   function point(j,k){
    const [a,b,c]=net[j][k]
    return [-s*a-x,b-y,-c-z]
   }
   for(let j=1;j<net.length;j++)for(let k=1;k<net[j].length;k++){
    const tint=k===1?0xffdf94:k===5?0xbd9771:j<8?0x3b776a:j<14?0x62bcb7:j<19?0x90c7ef:0xd1e8e4
    m.face('glass',tint,point(j-1,k-1),point(j-1,k),point(j,k),point(j,k-1),.9+.14*sin(k*1.8+j*.7))
   }
  }
  const skin=m.finish(palette).children[0]
  skin.geometry.userData.shared=true
  film.push(skin)
 }
 return film
}
export function hatchPose(bones){
 const wings=membranes().map((m,i)=>{
  const o=m.clone()
  bones['wing'+(i?1:-1)].add(o)
  return o
 })
 return (t,d)=>{
  for(const o of wings)o.visible=d<120
  for(const side of [-1,1]){
   const a=side*(.067*sin(t*1.38)+.011*sin(t*9))
   bones['wing'+side].rotation.z=a
  }
  bones.head.rotation.y=.116*sin(1.08*t)
  bones.head.rotation.x=.074*cos(1.74*t)
  for(let i=0;i<6;i++){
   const b=bones['tail'+i]
   b.rotation.x=.023*sin(t*2-i*.74)
   b.rotation.y=.038*cos(t*1.44-.71*i)
  }
 }
}
