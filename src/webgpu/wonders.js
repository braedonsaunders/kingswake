import {vec3} from 'three/tsl'
import {day} from './lightField.js'
import {solid} from './stageGoods.js'
import {Mason} from '../portsMason.js'
import {markAt} from '../../shared/sites.js'

// Use the same dressed Standard material on every visit. The stage keeps
// its batches by source material, even after the last visitor goes away.
export function warmWonders(stage,palette){
 for(const [key,rgb] of Object.entries({wax:[5,2.4,.4],glass:[4.2,1.8,.44],cabin:[2,1.02,.31],pool:[.38,1.4,1.25],ice:[.025,.235,.6]})){
  const m=palette['wonder'+key]=palette.plain.clone()
  m.name='Wonder · '+key
  const glow=vec3(...rgb).mul(day.oneMinus())
  m.kw={key:'wonder '+key,output:({colour})=>colour.add(glow)}
 }
 if(!stage)return
 const b=new Mason()
 b.box('plain',0xffffff,0,0,0,1,1,1)
 const geometry=b.finish(palette).children[0].geometry
 for(const key of ['plain','brass','bark','rock','oak','lit'])stage.warm(geometry,palette[key])
 for(const key of ['plain','brass','oak','lit','green',...Object.keys(palette).filter(k=>k.startsWith('wonder'))])
  stage.warm(geometry,palette[key],{kind:'moves'})
 // Some worked surfaces get all their colour from the material.
 // Prepare that variant of the same stage program as the paving.
 const unpainted=palette.pave.clone()
 unpainted.kw=palette.pave.kw
 unpainted.vertexColors=false
 geometry.deleteAttribute('color')
 stage.warm(geometry,unpainted)
 geometry.dispose()
}

// Leave the hinges in the scene so the same local animation drives nested
// parts. Only their opaque meshes go into the stage.
export function movingParts(stage,groups){
 const rows=[]
 for(const parent of groups)for(const mesh of parent.children.filter(solid)){
  const handle=stage.add(mesh,{kind:'moves',shadow:mesh.castShadow})
  const last=mesh.matrixWorld.clone()
  rows.push({parent,mesh,handle,last,on:true})
  mesh.removeFromParent()
 }
 return {
  show(visible){
   for(const row of rows){
    const {parent,mesh,handle,last}=row
    let on=visible
    for(let p=parent;on&&p;p=p.parent)on=p.visible
    if(row.on!==on){handle.show(on);row.on=on}
    if(!on)continue
    parent.updateWorldMatrix(true,false)
    mesh.matrixWorld.multiplyMatrices(parent.matrixWorld,mesh.matrix)
    if(last.equals(mesh.matrixWorld))continue
    handle.move(mesh.matrixWorld)
    last.copy(mesh.matrixWorld)
   }
  },
  pick(visit){for(const row of rows)if(row.on)visit(row.mesh)},
  remove(){for(const {handle,parent,mesh} of rows){handle.remove();parent.add(mesh)}}
 }
}

export function gatherWonders(g,list,ex,ez,reach){
 if(!g.sites)return
 for(const [s,entry] of g.sites.live){
  if(!entry.root.visible||!entry.near?.visible)continue
  for(const l of entry.lights){
   if(!l.wonder||l.on&&!l.on(g))continue
   const p=markAt(s,l)
   if(Math.abs(ex-p.x)<=reach&&Math.abs(ez-p.z)<=reach)list.push({...p,I:l.power||9})
  }
 }
}
