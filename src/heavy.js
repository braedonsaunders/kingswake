import {livery,wrap} from './bandColours.js'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {dressed,dyed} from './figures.js'
import {heavy} from '../shared/heavy.js'

const dress={
 hammer:[0x453731,0x302f2d,0x302b26,'kettle'],
 axe:[0x344741,0x392e25,0x625343,'kettle'],
 marksman:[0x4e533d,0x42382a,0x44342c,'fur'],
 blade:[0x5d3430,0x312c29,0x382922,'kettle']
}
// The leather skirt and shoulder straps stay on when the rivets give way.
const iron=new T.MeshStandardMaterial({color:0x35373a,metalness:.45,roughness:.58})
const hide=new T.MeshStandardMaterial({color:0x482c1d,roughness:.98})
const brass=new T.MeshStandardMaterial({color:0xb58e50,metalness:.5,roughness:.48})
const band=(r,y,h)=>new T.CylinderGeometry(r,r*.96,h,20).scale(1,1,.72).translate(0,y,0)
const cuirass=new T.LatheGeometry([[.178,.005],[.187,.13],[.224,.27],[.213,.35],[.146,.403]].map(([x,y])=>new T.Vector2(x,y)),24).scale(1,1,.76)
const belt=band(.197,.056,.069),rim=band(.197,.167,.015)
const studs=mergeGeometries([-1,1].flatMap(s=>[.106,.12,.134,.134].map((z,j)=>
 new T.SphereGeometry(.011,6,4).translate(.128*s,.12+j*.065,-z))))
const shoulder=new T.SphereGeometry(.129,16,8,0,Math.PI*2,0,1.91).scale(1,.72,1)
const collar=band(.139,.414,.065)
function fix(bone,shape,cloth){
 const o=new T.Mesh(shape,cloth)
 o.castShadow=o.receiveShadow=true
 bone.add(o)
 return o
}
export function outfitCaptain(a,e,as=heavy[e.danger].as){
 const {scale,width}=heavy[e.danger],group=a.group,body=group.children[0]
 const [top,bottom,second,name]=dress[e.danger],look={top,bottom,second,style:e.danger==='marksman'?1:0,hair:0x39281e,skin:2,hat:{name,lean:0},...livery(e,as)}
 const helmet=e.helm,hat=dressed(group,as,look)
 wrap(a,e,hat)
 group.scale.set(scale*width,scale,scale*Math.sqrt(width))
 const trunk=group.getObjectByName('chest'),plate=fix(trunk,cuirass,iron)
 const girth=as==='brute'?1.19:1.05
 plate.scale.set(girth,1,girth*1.16)
 plate.position.z=-.024
 const strap=fix(trunk,belt,hide)
 strap.scale.set(girth,1,girth*1.16)
 strap.position.z=-.025
 fix(trunk,collar,hide)
 fix(plate,rim,hide)
 fix(plate,studs,brass)
 for(const s of [-1,1]){
  const cap=fix(group.getObjectByName('arm'+s),shoulder,e.danger==='marksman'?hide:iron)
  cap.position.set(s*.015,-.046,0)
 }
 let gone
 a.armour=(actor,time)=>{
  plate.visible=actor.plate>0
  if(actor.helm||!hat||gone===false||!hat.visible)return
  if(gone===undefined){
   body.material=dyed(as,{...look,hat:null})
   if(!helmet){hat.visible=false;gone=false;return}
   group.attach(hat)
   gone={time,pos:hat.position.clone()}
  }
  const u=time-gone.time
  hat.position.copy(gone.pos)
  hat.position.x+=.84*u
  hat.position.y+=2.8*u-4.9*u*u
  hat.position.z+=1.3*u
  hat.rotation.x=u*7
  if(hat.position.y<0){hat.visible=false;gone=false}
 }
}
