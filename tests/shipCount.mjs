// Count the loaded ship, including hidden rooms and repeated fittings.
// A Goods mesh indexes the whole library. Charge each placement only
// for its own high detail cut, even if the camera has since moved away.
import library from '../src/library.js'

export async function resident(page,part){
 const result=await page.evaluate(part=>{
  const root=part?window.lineModel[part]:window.subject
  let triangles=0
  const props={}
  root.traverse(o=>{
   if(o.isGoods){
    for(const name of o.names)props[name]=(props[name]||0)+1
    return
   }
   if(!o.isMesh)return
   const g=o.geometry
   const n=g.index?.count??g.attributes.position?.count??0
   const copies=o.isInstancedMesh?o.count:g.isInstancedBufferGeometry&&isFinite(g.instanceCount)?g.instanceCount:1
   triangles+=Math.floor(n/3)*copies
  })
  return {triangles,props}
 },part)
 for(const [name,n] of Object.entries(result.props))result.triangles+=n*library.props[name].lods[0][1]/3
 return result
}
