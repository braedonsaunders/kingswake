import {coalScuttle} from './iceEngines.js'
import {shop} from './coachShop.js'
import {tradeGoods} from '../shared/tradeGoods.js'
import {sample} from './tradeModels.js'
import {pennies} from './pennies.js'
import {valuables} from '../shared/goods.js'
import {valuableModel} from './valuables.js'
import {stock} from '../shared/materials.js'
import * as T from 'three'
import {firearm} from './firearms.js'

// The pack turntable and the workshop share the same objects and lighting.
export function smallGoods(k){
 if(k==='forgeCoal')return coalScuttle(shop)
 if(Object.hasOwn(tradeGoods,k))return sample(k)
 if(Object.hasOwn(valuables,k)){
  const m=valuableModel(k)
  m.rotation.set(k.endsWith('Bar')?-.54:.21,-.26,k.endsWith('Pouch')?.51:.13)
  return m
 }
 // The bayonet is the very one that goes on the musket.
 if(k==='bayonet'){const m=firearm('musket'),o=new T.Group(),b=m.parts.blade;b.visible=true;b.position.set(0,0,0);b.rotation.y=-Math.PI/2;o.add(b);return o}
 if(stock[k]){
  const a=stock[k],g=new T.Group(),wood=k.startsWith('wood'),metal=k.startsWith('metal')
  const r=wood?.21:.36
  const material=new T.MeshStandardMaterial({color:a.colour,roughness:a.roughness,metalness:metal?.54:0})
  for(let i=0;i<(wood?3:metal?2:1);i++){
   const geo=new T.CylinderGeometry(r*.91,r,metal?.94:1.65,metal?6:wood?9:40)
   const m=new T.Mesh(geo,material)
   m.rotation.z=Math.PI/2;m.position.set(i*.13,i*.31,i===2?.19:0);g.add(m)
   for(const x of [-1,1]){
    const band=new T.Mesh(new T.TorusGeometry(r*.98,.023,6,30),new T.MeshStandardMaterial({color:metal?0xb49055:0x675134}))
    band.rotation.y=Math.PI/2;band.position.copy(m.position);band.position.x+=x*(metal?.25:.47);g.add(band)
   }
  }
  g.rotation.set(.55,-.48,.1)
  return g
 }
 if(['gold','mixedCoin','silverPenny','copperPenny'].includes(k))return pennies(k)
 if(!['glass','fed','rest','both','edge'].includes(k))return
 const group=new T.Group(),brass=0xe39d3a,steel=0x9fb2bc,oak=0x603424
 const put=(geo,color,x,y,z,metalness=.1)=>{
  const o=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness,roughness:.39}))
  o.position.set(x,y,z);group.add(o);return o
 }
 const cyl=(c,x,y,z,r,h,t=r)=>put(new T.CylinderGeometry(t,r,h,36),c,x,y,z,.38)
 const ring=(x,y,z,r,w)=>put(new T.TorusGeometry(r,w,10,44),brass,x,y,z,.53)
 if(k==='glass'){
  ring(0,0,0,.55,.065);ring(0,0,.055,.51,.023)
  const o=put(new T.SphereGeometry(.515,40,24),0x76babf,0,0,0,.42)
  o.scale.z=.29;group.rotation.y=-.46
  for(let i=1;i<7;i++)ring(0,0,.15-i*i*.0016,i*.068,.007)
 }else if(k==='fed'){
  cyl(0x6b2635,0,0,0,.32,.64,.35);cyl(0x8e3743,0,.39,0,.35,.15,.13)
  cyl(brass,0,.53,0,.125,.22);cyl(oak,0,.7,0,.106,.14)
  for(const y of [-.28,.28,.61])cyl(brass,0,y,0,y>.3?.156:.357,.046)
  cyl(0xe9d4a4,0,0,0,.351,.35)
  for(const r of [0,1.57])put(new T.BoxGeometry(.064,.25,.022),0x833638,0,0,.35).rotation.z=r
 }else if(k==='rest'){
  const cloth=(x,y,z,a,b,d,c)=>{const o=put(new T.SphereGeometry(1,32,16),c,x,y,z);o.scale.set(a,b,d)}
  cloth(0,0,0,.86,.27,.57,0xdfc79b)
  for(let i=0;i<3;i++)cloth(.28,i*.16+.19,0,.45,.145,.54,0x325463)
  for(const x of [.06,.13])cloth(x,.36,0,.022,.295,.553,0xe4b575)
  group.rotation.y=.48
 }else{
  function blade(x,angle){
   const start=group.children.length
   put(new T.CylinderGeometry(.064,.115,1.14,4),steel,x,.49,0,.36)
   put(new T.ConeGeometry(.064,.29,4),steel,x,1.205,0,.32)
   cyl(brass,x,-.08,0,.083,.49).rotation.z=1.57
   cyl(oak,x,-.3,0,.064,.38)
   for(let i=0;i<6;i++)cyl(i===5?brass:0x311f1b,x,-.15-i*.068,0,.071,.018)
   cyl(brass,x,-.54,0,.08,.09)
   for(const o of group.children.slice(start)){o.rotation.z+=angle;o.position.applyAxisAngle(new T.Vector3(0,0,1),angle)}
  }
  blade(0,k==='both'?-.46:0)
  if(k==='both')blade(-.06,.5)
  if(k==='edge')put(new T.BoxGeometry(.27,.64,.21),0x727267,.29,.18,.22).rotation.z=.26
 }
 return group
}
