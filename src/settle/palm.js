// Cast from the same scan and in the same wrist frame as the player's hands.
// Split each triangle once so the palmar folds can be cut into the bronze.
import {BufferGeometry,BufferAttribute,Color,Mesh} from 'three'
import {barePattern} from '../tailorShop.js'

const {min,max,exp}=Math
const clamp=x=>min(1,max(0,x))
const hollow=d=>exp(-d*d)
function casting({position,levels:[faces]}){
 const vertices=Array.from(position),index=[],edges=new Map()
 function middle(a,b){
  const key=min(a,b)*position.length+max(a,b)
  if(edges.has(key))return edges.get(key)
  const i=vertices.length/3
  edges.set(key,i)
  for(let j=0;j<3;j++)vertices.push((vertices[a*3+j]+vertices[b*3+j])*.5)
  return i
 }
 for(let j=0;j<faces.length;j+=3){
  const a=faces[j],b=faces[j+1],c=faces[j+2],u=middle(a,b),v=middle(b,c),w=middle(c,a)
  index.push(a,u,w,b,v,u,c,w,v,u,v,w)
 }
 const dye=[],bronze=new Color(0x635344),polish=new Color(0xe2bc79),verdigris=new Color(0x398572),colour=new Color()
 for(let j=0;j<vertices.length;j+=3){
  const depth=-vertices[j],x=vertices[j+1],h=-vertices[j+2]
  const f=x>13?0:x> -17?1:x> -42-(h-115)*.3?2:3
  const root=[96,96,92,82][f],u=(h-root)/[58,69,58,46][f]
  const thumb=x>42&&depth>29
  // The little finger was set crooked. Turn its last two bones away from the ring finger.
  const bend=f===3?max(0,h-102):0
  const angle=.49*clamp(bend/7),knuckle=x+46
  const spread=thumb?0:(1.55-f)*max(0,h-96)*.092
  const face=clamp((depth-8-max(h-90,0)*.29)*.16)
  const crease=thumb?hollow((x-53)*.52):max(
   hollow((h-72+.23*x+.003*x*x)/2.1)*clamp((25-x)/11),
   hollow((h-53-.38*x)/2)*clamp((19-x)/14),
   hollow((x+2-(h-41)**2*.023)/2.4)*clamp((69-h)/12)*clamp((h-19)/11),
   hollow((u-.4)*21),hollow((u-.72)*24),hollow(u*24))
  const wear=thumb?clamp((x-51)*.09):max(clamp((u-.68)*3),hollow((h-46)/24)*hollow(x/27)*face)
  const cut=crease*face
  colour.copy(bronze).lerp(polish,.81*wear).lerp(verdigris,clamp(cut*1.65+.22*hollow((h-86)/9)))
  const shade=1-.26*cut
  dye.push(colour.r*shade,colour.g*shade,colour.b*shade)
  vertices[j]=(x+spread+knuckle*(Math.cos(angle)-1)-bend*Math.sin(angle))*.0068
  vertices[j+1]=.52+(h+knuckle*Math.sin(angle)+bend*(Math.cos(angle)-1))*.0068
  vertices[j+2]=(depth-9-h*.09-1.13*cut)*.0068
 }
 const g=new BufferGeometry()
 g.setAttribute('position',new BufferAttribute(new Float32Array(vertices),3))
 g.setAttribute('color',new BufferAttribute(new Float32Array(dye),3))
 g.setIndex(index)
 g.computeVertexNormals()
 return g
}
export function castHands(kit,sockets){
 // Survey and paving passes build the masonry in Node without a browser.
 if(typeof window==='undefined')return
 let gone=false
 kit.close=()=>{gone=true}
 barePattern('w').then(pattern=>{
  if(gone)return
  const geo=casting(pattern)
  for(const q of sockets){
   const hand=new Mesh(geo,kit.palette.brass)
   hand.position.set(q.x,q.y,q.z)
   hand.rotation.y=q.a
   hand.castShadow=hand.receiveShadow=true
   kit.root.add(hand)
  }
 })
}
