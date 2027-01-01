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

// The fingers emerging from the two cuffs are cast from the same scan.
// Keep both wrists in the metal until the player releases the cord.
export function restingHands(kit){
 const hands=[]
 if(typeof window==='undefined'||!kit.root)return hands
 let closed=false
 const close=kit.close
 kit.close=()=>{closed=true;close?.()}
 barePattern('w').then(({position,levels:[faces]})=>{
  if(closed)return
  for(const side of [-1,1]){
   const vertices=[],dye=[],tone=new Color(side<0?0xa86c4c:0xd3a081)
   for(let j=0;j<position.length;j+=3){
    const h=-position[j+2],x=position[j+1],curl=Math.max(0,h-84)
    vertices.push(-side*h*.00114,-(position[j]+curl*.012*curl)*.001,x*.00114)
    dye.push(tone.r,tone.g,tone.b)
   }
   const geo=new BufferGeometry()
   geo.setAttribute('position',new BufferAttribute(new Float32Array(vertices),3))
   geo.setAttribute('color',new BufferAttribute(new Float32Array(dye),3))
   const ix=Array.from(faces)
   if(side>0)for(let j=0;j<ix.length;j+=3)[ix[j+1],ix[j+2]]=[ix[j+2],ix[j+1]]
   geo.setIndex(ix)
   geo.computeVertexNormals()
   const hand=new Mesh(geo,kit.palette.plain)
   hand.position.set(8+side*.64,1.226-kit.site.y,29)
   hand.castShadow=hand.receiveShadow=true
   kit.root.add(hand)
   hands.push(hand)
  }
 })
 return hands
}

// Benji's end of the spell. At first just the fingers break the water.
// The same wrist comes up at the second spot, then sinks as he sleeps.
export function farHand(kit){
 if(typeof window==='undefined'||!kit.root)return
 const {site}=kit
 let closed=false,hand,material
 const close=kit.close,turn=kit.turn
 kit.close=()=>{closed=true;material?.dispose();close?.()}
 barePattern('w').then(pattern=>{
  if(closed)return
  material=kit.palette.glass.clone()
  material.vertexColors=false
  material.color.setHex(0xc2e8d7)
  material.emissive.setHex(0x385758)
  hand=new Mesh(casting(pattern),material)
  hand.visible=false
  hand.scale.setScalar(1.25)
  kit.root.add(hand)
 })
 kit.turn=env=>{
  turn?.(env)
  if(!hand)return
  const {p,w}=env.g,step=p.jobs?.open?.['tide.other']?.s
  const near=step===3&&p.outline?.until>w.time
  const at=near?p.outline:step===4&&w.province.fields?.find(f=>f.by===p.id&&f.spell==='shore'&&f.until>w.time)
  hand.visible=!!at&&Math.hypot(at.x-site.x,at.z-site.z)<30
  if(!hand.visible)return
  const x=at.x-site.x,z=at.z-site.z
  const u=clamp((w.time-(at.land??at.until-45))*1.55),end=clamp((at.until-w.time)*.25)
  const rise=(near?.49:1)*end*u
  hand.position.set(site.c*x-site.n*z,-site.y-1.64+1.23*rise+.043*Math.sin(env.t*1.8),site.n*x+site.c*z)
  hand.rotation.set(-.57+.34*rise,Math.PI,.19-.31*rise,'YXZ')
  material.opacity=.52*end
 }
}
