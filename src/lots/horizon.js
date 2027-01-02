// Each house uses two poses. Independent scales for the upper storeys
// and the roof preserve the pitch, eaves and paired ridges of the kit.
import * as T from 'three'
import {Mason} from '../portsMason.js'
import {cutRoof,roofRise} from './kits/roof.js'

const white=0xffffff
function walls(key,palette,small){
 const floors=Math.abs(key),salt=key<0
 const m=new Mason(),h=3.3*floors
 for(let i=0;i<4;i++){
  const a=m.at(0,0,0,i*Math.PI/2)
  if(small){
   a.panel('plain',0xd2d1cb,0,-3,4,8,h+3,.47)
   a.panel('plain',0x625952,0,h-.45,4.09,8,.45)
   for(const f of [-1,1])a.panel('lit',salt?0x363b39:0xbec3bc,f*2.12,h-2.41,4.13,1.56,1.38)
  }else{
   // The darker backing shows between plaster panels as posts and sills.
   a.panel('plain',0x706257,0,-3,4,8,h+3,.53)
   for(let j=0;j<floors;j++){
    const y=j*3.3
    for(const f of [-1,1]){
     a.panel('plain',j?white:0xbcbec4,f*1.93,y,4.05,3.64,2.97,.66)
     a.panel('lit',salt?0x363b39:(i+j+f+1)%3?0xbec3bc:0x60564c,f*1.93,y+.89,4.12,1.41,1.39)
    }
   }
   if(!i)a.panel('plain',0x514038,0,0,4.15,1.7,2.4)
  }
 }
 return m.finish(palette).children
}

function roof(key,palette){
 const m=new Mason(),pair=key.startsWith('pair'),hip=key.startsWith('hip')
 const peak=key.endsWith('-')?-.8:key.endsWith('+')?.8:0
 const race=key.startsWith('hipD')?'dwarf':key.startsWith('pairG')?'gral':key.startsWith('pairE')?'elf':'human'
 const p={eave:0,ridge:3,roofColor:white,wallColor:0xb7aa98,front:true,pair,jet:0,seed:peak?2:0,
  peak,roof:hip?'hip':'gable',race}
 cutRoof(m,{w:8,d:8},p,'far')
 for(const f of [-1,1]){
  const a=m.at(0,0,0,f<0?Math.PI:0)
  if(!hip)for(const k of pair?[-1,1]:[0]){
   const X=pair?2:4,h=roofRise(p,k)
   for(const s of [-1,1]){
    const x=k*X+s*(X+.37),u=k*X+peak*f
    const q=[[x,-.27,4.45],[x,0,4.45],[u,h,4.45],[u,h-.27,4.45]]
    a.face('plain',0x796854,...(s>0?q:q.reverse()))
   }
  }
 }
 return m.finish(palette).children
}

export function skyline(stage,palette,profile){
 const models=new Map(),matrix=new T.Matrix4(),scale=new T.Vector3(),colour=new T.Color()
 function template(key){
  if(!models.has(key)){
   const wall=typeof key==='number'
   const parts=wall?walls(key,palette,false):roof(key,palette)
   const levels=wall?[{object:parts,until:1350},{object:walls(key,palette,true)}]:[{object:parts}]
   models.set(key,{parts,levels,shadow:!wall,triangles:parts.reduce((n,m)=>n+m.geometry.index.count/3,0)})
  }
  return models.get(key)
 }
 function build(rows){
  const batches=new Map(),handles=[]
  function put(key,x,y,z,a,w,h,d,paint){
   let batch=batches.get(key)
   if(!batch)batches.set(key,batch={model:template(key),poses:[],tints:[]})
   matrix.makeRotationY(a).scale(scale.set(w/8,h,d/8)).setPosition(x,y,z)
   matrix.toArray(batch.poses,batch.poses.length)
   colour.setHex(paint).toArray(batch.tints,batch.tints.length)
  }
  for(const {lot,y} of rows){
   const {x,z,w,d,yaw,floors}=lot,p=profile(lot),top=y+p.eave,jet=p.jet*2
   put(p.race==='gral'?-floors:floors,x,y,z,yaw,w+jet,p.eave/(3.3*floors),d+jet,p.wallColor)
   const kind=p.pair?(p.race==='gral'?'pairG':p.race==='elf'?'pairE':'pair'):p.roof==='hip'&&p.race==='dwarf'?'hipD':p.roof
   const lean=p.peak>0?'+':p.peak<0?'-':''
   put(kind+lean,x,top,z,yaw+(p.front?0:-Math.PI/2),(p.front?w:d)+jet,(p.ridge-p.eave)/3,(p.front?d:w)+jet,p.roofColor)
  }
  const group=stage?null:new T.Group()
  let triangles=0
  for(const {model,poses,tints} of batches.values()){
   // Beyond 500 m keep the shadow of the pitched roof. The wall
   // frames and glass below it never need a second shadow draw.
   const {parts,levels,shadow}=model,n=poses.length/16
   triangles+=model.triangles*n
   const colours=new Float32Array(tints)
   if(stage){
    handles.push(stage.crowd(parts[0].geometry,parts[0].material,new Float32Array(poses),{colours,levels,shadow}))
   }else for(const {geometry,material,castShadow} of parts){
    const mesh=new T.InstancedMesh(geometry,material,n)
    mesh.instanceMatrix.array.set(poses)
    mesh.instanceColor=new T.InstancedBufferAttribute(colours,3)
    mesh.castShadow=castShadow&&shadow;mesh.receiveShadow=true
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
 return {build,dispose(){
  for(const {levels} of models.values())for(const {object} of levels)for(const m of object)m.geometry.dispose()
  models.clear()
 }}
}
