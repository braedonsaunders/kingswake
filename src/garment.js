import {finishGear} from './tierSurface.js'
import * as T from 'three'
import {dressed} from './dress.js'
import {fitting} from './people.js'
import {garmentNo} from './tailorShop.js'
import {piece,stock} from './props.js'
import {armour} from '../shared/armour.js'
import {clad} from './armourFit.js'
// One piece of armour with nobody in it, for the pictures and for the page that
// turns things round. A figure is cut as one mesh in which every corner knows
// what it belongs to, so the rest of the person can simply be left out.
const bolted={greaves:['greave','sabaton'],plates:['vambrace','knuckles'],quiltMitts:['quilt cuff'],hideGloves:['hide cuff'],furMitts:['fur cuff']}
const only=(mesh,keep)=>{
 const from=mesh.geometry,part=from.getAttribute('part'),index=from.index,list=[]
 for(let i=0;i<index.count;i+=3){const a=index.getX(i),b=index.getX(i+1),c=index.getX(i+2);if(keep(part,a)&&keep(part,b)&&keep(part,c))list.push(a,b,c)}
 const g=new T.BufferGeometry();for(const [k,v]of Object.entries(from.attributes))g.setAttribute(k,v)
 g.setIndex(list);g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2);return g
}
// Gives back a group, and says when it is finished: a coat takes a moment to cut.
export function garment(k,sex='m',outfit,tier=1){
 const a=outfit?{at:'body',show:{wear:outfit.wear}}:armour[k],group=new T.Group()
 group.name=k
 if(a.at==='shield'){const o=finishGear(fitting(k),k,tier);group.add(o);group.ready=Promise.resolve(group);return group}
 // A hat is a thing by itself already. [half its width, the middle of it]
 if(a.at==='head'&&k!=='helm'&&!a.show.shell){group.add(stock([piece('hat_'+a.show.hat,0,0,0,0,1,clad({wear:[]},{gear:{[k]:tier},worn:{head:k}}).hat.tint)]));group.box=new T.Box3(new T.Vector3(-.19,-.13,-.19),new T.Vector3(.19,.19,.19));group.ready=Promise.resolve(group);return group}
 const p={id:1,name:'nobody',hp:100,tool:'hands',gear:{[k]:tier},worn:{[a.at]:k},look:{sex,face:sex==='w'?'w01':'m01',wear:sex==='w'?['shirt','skirt']:['shirt','trousers']},belt:[],goods:{}}
 if(outfit){
  p.look.wear=[outfit.wear,'trousers']
  p.look.top=outfit.tint
  p.look.second=outfit.tint
  p.worn={}
 }
 const who=dressed(p,true),body=who.group.children[0],cut=body.material.userData.cut
 who.studio=true
 const finish=()=>{
  who.update(0,0,0,false,p,0);who.update(.1,0,0,false,p,0)
  // A pair of gloves lies side by side, and not as far apart as two hands hang.
  if(a.at==='hands')for(const s of [1,-1]){const arm=who.group.getObjectByName('arm'+s);arm.position.x*=.3;arm.position.z+=s*.02}
  who.group.updateMatrixWorld(true)
  body.layers.disableAll()
  who.group.traverse(o=>{if(o!==body&&o.isMesh&&!o.userData.smith)o.visible=false})
  if(who.shell)who.shell.visible=true
  for(const n of bolted[k]||[])who.group.traverse(o=>{if(o.name===n||o.parent?.name===n){o.visible=true;o.traverse(q=>{q.visible=true})}})
  if(a.at!=='head'){
   const shown=new T.SkinnedMesh(only({geometry:cut.levels[0]},(q,i)=>group.keep(q,i)),body.material)
   shown.frustumCulled=false;shown.position.copy(body.position);shown.quaternion.copy(body.quaternion);shown.scale.copy(body.scale);who.group.add(shown);shown.bind(body.skeleton,body.bindMatrix);group.userData.shown=shown
  }
  group.add(who.group)
 }
 const no=a.show?.wear?garmentNo(k==='jerkin'?'shirt':k==='hideLegs'?'breeches':a.show.wear):-1
 group.keep=a.at==='hands'?(q,i)=>q.getX(i)===0&&q.getW(i)>0:(q,i)=>q.getX(i)===no
 group.ready=new Promise(done=>{const go=()=>{finish();done(group)};if(cut.ready)go();else cut.waiting.push(go)})
 return group
}
// A full armour set posed on an empty tailor's frame — every worn garment,
// forged shell and helmet without skin or hair underneath.
export function armourSet(worn,shield,sex='m',tier=1){
 const group=new T.Group(),keys=Object.values(worn).filter(Boolean)
 group.name='Armour mannequin · '+(worn.body||keys[0]||'set')
 const gear=Object.fromEntries(keys.map(k=>[k,tier]))
 const p={id:1,name:'nobody',hp:100,tool:'hands',gear,worn:{...worn},look:{sex,face:sex==='w'?'w01':'m01',hairStyle:'bald',wear:sex==='w'?['shirt','skirt']:['shirt','trousers']},belt:[],goods:{}}
 const keepParts=new Set(clad(p.look,p).wear.map(garmentNo))
 const who=dressed(p,true),body=who.group.children[0],cut=body.material.userData.cut
 who.studio=true
 const finish=()=>{
  who.update(0,0,0,false,p,0);who.update(.1,0,0,false,p,0)
  who.group.updateMatrixWorld(true)
  body.layers.disableAll()
  who.group.traverse(o=>{if(o!==body&&o.isMesh&&!o.userData.smith)o.visible=false})
  if(who.shell){
   who.shell.visible=true;who.shell.castShadow=false
   who.shell.geometry.userData.shared=true
  }
  for(const k of keys)for(const n of bolted[k]||[])who.group.traverse(o=>{
   if(o.name===n||o.parent?.name===n){o.visible=true;o.traverse(q=>{q.visible=true;q.castShadow=false})}
  })
  const shown=new T.SkinnedMesh(only({geometry:cut.levels[0]},(q,i)=>keepParts.has(q.getX(i))||(q.getX(i)===0&&q.getW(i)>0)),body.material)
  shown.frustumCulled=false;shown.castShadow=false
  shown.position.copy(body.position);shown.quaternion.copy(body.quaternion);shown.scale.copy(body.scale)
  who.group.add(shown);shown.bind(body.skeleton,body.bindMatrix)
  if(shield){
   const s=finishGear(fitting(shield),shield,tier)
   s.traverse(o=>o.castShadow=false)
   s.position.set(-.34,1.02,.12);s.rotation.set(0,.42,0)
   who.group.add(s)
  }
  group.userData.shown=shown
  group.release=()=>{who.boiler?.remove?.();who.armourFit?.hat?.release?.()}
  group.add(who.group)
 }
 group.ready=new Promise(done=>{const go=()=>{finish();done(group)};if(cut.ready)go();else cut.waiting.push(go)})
 return group
}
// The box around what can be seen of it, as it stands.
export function around(group){
 if(group.box)return group.box
 const box=new T.Box3(),v=new T.Vector3();group.updateMatrixWorld(true)
 group.traverseVisible(o=>{
  if(!o.isMesh||!o.layers.test(eyes)||!o.geometry.index)return
  const {index,drawRange}=o.geometry,end=Math.min(index.count,drawRange.start+drawRange.count),seen=new Set()
  for(let i=drawRange.start;i<end;i++){const n=index.getX(i);if(seen.has(n))continue;seen.add(n);if(o.isSkinnedMesh)o.getVertexPosition(n,v);else v.fromBufferAttribute(o.geometry.getAttribute('position'),n);box.expandByPoint(v.applyMatrix4(o.matrixWorld))}
 })
 return box
}
const eyes=new T.Layers()
