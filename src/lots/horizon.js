// A handful of reusable cuts for the whole lake. The wall and the roof
// have independent scales so that pitch and eaves survive the hand-off.
import * as T from 'three'
import {Mason} from '../portsMason.js'

function cut(key,palette){
 const m=new Mason(),white=0xffffff
 if(key==='wall'||key==='windows'){
  for(let i=0;i<4;i++){
   const a=m.at(0,0,0,i*Math.PI/2)
   if(key==='wall')a.panel('plain',white,0,0,4,8,10)
   else for(const x of [-2.28,2.28])a.panel('lit',0xc2cacc,x,7.5,4.08,1.48,1.4)
  }
 }else{
  const hip=key==='hip',shed=key==='shed',X=hip?1.15:4
  for(const f of [-1,1]){
   const a=m.at(0,0,0,f===1?0:Math.PI)
   if(shed){
    if(f===1)a.face('slate',white,[-4,0,4],[4,0,4],[4,3,-4],[-4,3,-4])
    else a.panel('slate',white,0,0,4,8,3)
    a.face('slate',white,[4,0,4],[4,0,-4],[4,3,-4*f])
   }else{
    a.face('slate',white,[-4,0,4],[4,0,4],[X,3,0],[-X,3,0])
    a.face('slate',white,[4,0,4],[4,0,-4],[X,3,0])
   }
  }
 }
 return m.finish(palette).children[0]
}

export function skyline(stage,palette,profile){
 const models=new Map(),matrix=new T.Matrix4(),scale=new T.Vector3(),colour=new T.Color()
 function build(rows){
  const parts=new Map(),handles=[]
  function put(key,x,y,z,a,w,h,d,paint){
   let batch=parts.get(key)
   if(!batch){
    if(!models.has(key))models.set(key,cut(key,palette))
    parts.set(key,batch={model:models.get(key),poses:[],tints:[]})
   }
   matrix.makeRotationY(a).scale(scale.set(w/8,h,d/8)).setPosition(x,y,z)
   matrix.toArray(batch.poses,batch.poses.length)
   if(paint!=null)colour.setHex(paint).toArray(batch.tints,batch.tints.length)
  }
  for(const {lot,y} of rows){
   const {x,z,w,d,yaw}=lot,p=profile(lot),top=y+p.eave
   put('wall',x,y-3,z,yaw,w,(p.eave+3)/10,d,p.wallColor)
   put('windows',x,top-10,z,yaw,w,1,d)
   const W=w+.58,D=d+.72
   put(p.roof,x,top,z,yaw+(p.front?Math.PI/2:0),p.front?D:W,(p.ridge-p.eave)/3,p.front?W:D,p.roofColor)
  }
  const group=stage?null:new T.Group()
  let triangles=0
  for(const {model,poses,tints} of parts.values()){
   const {geometry,material,castShadow}=model,n=poses.length/16
   triangles+=geometry.index.count*n/3
   if(stage){
    const colours=tints.length?new Float32Array(tints):null
    handles.push(stage.crowd(geometry,material,new Float32Array(poses),{colours,shadow:castShadow}))
   }else{
    const mesh=new T.InstancedMesh(geometry,material,n)
    mesh.instanceMatrix.array.set(poses)
    if(tints.length)mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(tints),3)
    mesh.castShadow=castShadow;mesh.receiveShadow=true
    group.add(mesh)
   }
  }
  return {triangles,group,get ready(){return handles.every(h=>h.ready)},
   show(on){for(const h of handles)h.show(on)},
   remove(){
    for(const h of handles)h.remove()
    group?.removeFromParent()
    group?.children.forEach(m=>m.dispose())
   }}
 }
 return {build,dispose(){for(const m of models.values())m.geometry.dispose();models.clear()}}
}
