import {warmLayout} from './webgpu/warmLayout.js'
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
export function prepareHatch(root){
 const m=membranes()[0],sample=m.clone()
 sample.geometry=m.geometry.clone()
 warmLayout(root,sample)
}
export function hatchPose(bones){
 const wings=membranes().map((m,i)=>{
  const o=m.clone()
  bones['wing'+(i?1:-1)].add(o)
  return o
 })
 return (t,d,want)=>{
  const spread=want.stage===0?0:want.shed?Math.min(1,Math.max(0,(want.shed-.54)*2.18)):1
  const flap=want.air&&!want.shed?.58*sin(t*19):.067*sin(t*1.38)
  const fold=1-spread
  const climb=want.shed?Math.max(0,Math.min(1,(want.shed-.46)*6,(1-want.shed)*6)):0
  bones.hips.rotation.x=1.28*climb
  for(const o of wings)o.visible=spread>.1&&d<120
  for(const side of [-1,1]){
   const b=bones['wing'+side]
   b.rotation.z=side*(flap+.011*sin(t*9)-.74*(want.fall||0))
   b.scale.setScalar(.024+.976*spread)
   for(let j=0;j<3;j++){
    const step=sin(t*12+side*1.57+j*3.14)
    bones['leg'+j+side].rotation.x=want.air&&!want.shed?.59+.047*step:fold*(want.wind||want.shed||0)*.34*step
   }
  }
  bones.head.rotation.y=.116*sin(1.08*t)
  bones.head.rotation.x=.074*cos(1.74*t)
  for(let i=0;i<6;i++){
   const b=bones['tail'+i]
   b.scale.setScalar(1-.094*fold)
   b.rotation.x=.023*sin(t*2-i*.74)
   b.rotation.y=.038*cos(t*1.44-.71*i)
  }
 }
}
