import {remains} from './remains.js'
import * as T from 'three'
import {toWorld} from '../shared/galleyDeck.js'
import {lootNear} from '../shared/goods.js'
import {walled} from '../shared/sightline.js'
import {townAt} from '../shared/lakeside.js'

let sample
function pouch(){
 if(sample)return sample.clone()
 const o=sample=new T.Group()
 const add=(shape,tint,x,y,z)=>{
  const m=new T.Mesh(shape,new T.MeshStandardMaterial({color:tint,roughness:.84}))
  m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;o.add(m)
  return m
 }
 // A gathered hide bag, two turns of cord, a stamped brass clasp and tails.
 const form=[[0,0],[.19,.008],[.239,.064],[.25,.149],[.21,.25],[.125,.318],[.085,.36],[.139,.436],[.12,.45],[.075,.407],[0,.39]]
 const skin=new T.LatheGeometry(form.map(a=>new T.Vector2(...a)),40)
 const a=skin.attributes.position
 for(let i=0;i<a.count;i++){
  const x=a.getX(i),y=a.getY(i),z=a.getZ(i),angle=Math.atan2(x,z)
  const f=1+(.025+.18*(y/.45)**3)*Math.cos(8*angle+y*2)+.06*Math.sin(3*angle)
  a.setXYZ(i,x*f+.05*y,y*(1+.04*Math.sin(4*angle)),z*f*.86)
 }
 skin.computeVertexNormals()
 add(skin,0x97542e,0,0,0)
 for(const y of [.34,.359])add(new T.TorusGeometry(.102,.014,6,22),0xf3c477,.014,y,0).rotation.x=Math.PI/2
 for(const d of [-1,1]){
  add(new T.CylinderGeometry(.01,.014,.18,6),0xc39a64,.02+.043*d,.284,.142).rotation.set(-.49,0,.39*d)
  add(new T.TorusGeometry(.054,.009,5,14),0xeaba79,.016+.055*d,.359,.104).scale.y=.55
 }
 add(new T.CylinderGeometry(.043,.043,.024,12),0xffcc66,.012,.338,.122).rotation.x=1.16
 add(new T.OctahedronGeometry(.023),0x264d4b,.012,.343,.141)
 return o
}
export function lootOffer(g,chart,q){
 // Nobody goes through pockets with a blade coming at them.
 if(g.w.province?.enemies?.some(e=>e.hp>0&&e.target===g.p.id&&Math.hypot(e.x-q.x,e.z-q.z)<9&&Math.abs(e.y-q.y)<4))return
 const c=lootNear(g.w,q).find(o=>{
  const dx=o.bag.x-q.x,dz=o.bag.z-q.z
  return (o.d<1.1||dx*Math.sin(q.yaw)-dz*Math.cos(q.yaw)>0)&&
   (q.deck||!walled(townAt(chart,q.x,q.z),q,o.bag))
 })
 if(!c)return
 const action=c.bag.beast?'Dress':'Search'
 return {focus:true,text:'Take all · Hold <kbd>E</kbd> to '+action.toLowerCase()+' '+c.bag.by,go:()=>g.inventory.loot(c,performance.now())}
}
export function lootModels(g,scene){
 const models=new Map(),bodies=remains(scene,g)
 const draw=()=>{
  bodies()
  const bags=g.w.province.loot
  if(!bags?.length&&!models.size)return
  for(const [id,m] of models)if(!bags?.some(b=>id===b.id)){m.removeFromParent();models.delete(id)}
  const q=g.walker||g.p.ship
  for(const b of bags||[]){
   if(b.beast)continue
   let m=models.get(b.id)
   if(Math.hypot(q.x-b.x,q.z-b.z)>66){if(m)m.visible=false;continue}
   if(!m){m=pouch();models.set(b.id,m);scene.add(m);m.rotation.y=b.id*2.4}
   const d=b.deck,s=d&&!d.hull&&g.galleys?.list.find(l=>l.s.id===d.id)?.at
   m.visible=true
   if(s){const at=toWorld(s,d.x,d.z);m.position.set(at.x,d.y,at.z)}
   else m.position.set(b.x,b.y+(b.wet?.03+.055*Math.sin(g.clock*2+b.id):0),b.z)
  }
 }
 draw.notice=bodies.notice
 return draw
}
