import * as T from 'three'
import {mergeVertices} from 'three/addons/utils/BufferGeometryUtils.js'
import {wearRock} from './rockShape.js'

// All six granite shapes share the same directions and triangles. Only
// the points, normals and colours need to go through the geology worker.
let form,level,prepared
function sphere(detail){
 const base=new T.IcosahedronGeometry(1,detail)
 base.deleteAttribute('normal');base.deleteAttribute('uv')
 const g=mergeVertices(base,1e-4)
 base.dispose()
 return g
}
export function directions(detail){
 prepared=null
 level=detail
 form=sphere(detail)
 return form.attributes.position.array
}
export function stones(rows){
 prepared=rows
}
export function weathered(seed,large=false,detail=6){
 const i=seed-112
 const row=detail===level&&large===(i%3===2)&&prepared?.[i]
 const g=row?new T.BufferGeometry().setIndex(form.index.clone()):detail===level?form.clone():sphere(detail)
 if(row)prepared[i]=null
 const [p,n,c]=row||wearRock(g.attributes.position.array,seed,large)
 g.setAttribute('position',new T.BufferAttribute(p,3))
 g.setAttribute('normal',new T.BufferAttribute(n,3))
 g.setAttribute('color',new T.BufferAttribute(c,3))
 g.computeBoundingSphere()
 return g
}
