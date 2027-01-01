import {finishGear} from './tierSurface.js'
import {tierOf,tiers} from '../shared/ladder.js'
// View-model dimensions are decimetres, +Y from the heel to the elbow.
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {ownCuff} from './webgpu/armour.js'
import {armour,wornOf,armourTier} from '../shared/armour.js'
import {armourDye,gloveDye} from './props.js'
import {cutSleeve} from './ownSleeves.js'

const fitted=new Map()
function make(k){
 if(k.includes('/')){const [name,g]=k.split('/'),m=ownCuff(name,+g);m.name='cuff-'+k;return m}
 if(fitted.has(k))return fitted.get(k).clone()
 const parts=[]
 function add(g,c){
  const mesh=g.index?g.toNonIndexed():g,n=mesh.attributes.position.count,color=new T.Color(c),a=new Float32Array(n*3)
  for(let i=0;i<n;i++)color.toArray(a,i*3)
  mesh.setAttribute('color',new T.BufferAttribute(a,3))
  parts.push(mesh)
 }
 const tube=(y,h,r,s,c)=>add(new T.CylinderGeometry(s,r,h,24).translate(0,y,0),c)
 if(k==='mail'){
  // Interlocked, alternating links backed by dark wool.
  tube(1.95,2.6,.41,.79,0x34353a)
  for(let i=0;i<18;i++){
   const r=.44+.021*i,n=Math.round(r*37)
   for(let j=0;j<n;j++){
    const a=(j+(i%2)*.5)*Math.PI*2/n
    add(new T.TorusGeometry(.084,.019,4,8).rotateX(i%2?.43:-.43).translate(0,.71+i*.142,r).rotateY(a),i%2?0x7a828b:0x9198a2)
   }
  }
 }else{
  const linen=k==='quilt',fur=k==='fur'
  tube(1.05,1.19,.49,.68,linen?0xafa07e:fur?0x694a34:0x5f341f)
  for(const [y,r] of [[.48,.51],[1.56,.68]])tube(y,.09,r,r+.01,linen?0x857053:0x392015)
  if(fur){
   for(let i=0;i<138;i++){
    const y=.53+i%6*.195
    add(new T.ConeGeometry(.116,.35,5).rotateX(-.19).translate(0,y,.42+.16*y).rotateY(i*2.4),[0x775338,0x684c34,0x926e4c,0x573922][i%4])
   }
  }else if(linen){
   for(let i=0;i<16;i++)for(let j=0;j<9;j++){
    const y=.6+j*.106
    add(new T.BoxGeometry(.026,.084,.023).translate(0,y,.425+.16*y).rotateY(i*Math.PI/8),0xebe1bd)
   }
   for(let j=0;j<3;j++)tube(.72+j*.3,.03,.544+j*.049,.546+j*.049,0x806c50)
  }else for(const y of [.69,1.32]){
   const r=.45+.16*y
   tube(y,.16,r,r,0x3d2317)
   for(let i=0;i<9;i++)add(new T.SphereGeometry(.048,7,5).translate(0,y,r).rotateY(i*.698),0xc08a49)
  }
 }
 const m=new T.Mesh(mergeGeometries(parts),new T.MeshStandardMaterial({vertexColors:true,metalness:k==='mail'?.63:.05,roughness:k==='mail'?.43:.84}))
 m.name='cuff-'+k
 fitted.set(k,m)
 return m.clone()
}
export function dressArm(sleeve,plates,p){
 const body=armour[wornOf(p,'body')],key=wornOf(p,'hands'),glove=armour[key],hands=glove?.make
 const t=tierOf(p,key),b=tierOf(p,wornOf(p,'body'))
 gloveDye(glove?.show.shell?glove.show.glove:glove?hands==='mail'?tiers[t].metal.colour:0x38251e:null)
 armourDye(body&&!body.show.shell?tiers[b][body.make==='mail'?'metal':'cloth'].colour:body?.show.dye)
 if(sleeve.userData.quilt)cutSleeve(sleeve,sleeve.userData.quilt,p)
 plates.visible=hands==='mail'
 if(plates.visible)finishGear(plates,'metal',t)
 const cuff=plates.visible?null:glove?.show.shell||hands==='hide'?hands+'/'+armourTier(p,key):hands,rings=body?.make==='mail'
 for(const [name,key] of [['cuff',cuff],['rings',rings?'mail':null]]){
  if(sleeve[name]?.name==='cuff-'+key){
   if(!key.includes('/'))finishGear(sleeve[name],name==='rings'?'metal':'cloth',name==='rings'?b:t)
   continue
  }
  if(sleeve[name]){sleeve.remove(sleeve[name]);sleeve[name]=null}
  if(key){
   sleeve.add(sleeve[name]=make(key))
   if(!key.includes('/'))finishGear(sleeve[name],name==='rings'?'metal':'cloth',name==='rings'?b:t)
  }
 }
}
