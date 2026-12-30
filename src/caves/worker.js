import {BufferGeometry} from 'three/src/core/BufferGeometry.js'
import {BufferAttribute} from 'three/src/core/BufferAttribute.js'
import {mesh} from '../../shared/caves/mesh.js'
self.onmessage=({data})=>{
 const {points,indices}=mesh(data)
 // The largest cave has a quarter of a million vertices. Finish its
 // normals here so the first step underground doesn't stall the camera.
 const geo=new BufferGeometry()
 geo.setAttribute('position',new BufferAttribute(points,3))
 geo.setIndex(new BufferAttribute(indices,1))
 geo.computeVertexNormals()
 const normals=geo.attributes.normal.array
 self.postMessage({points,indices,normals},[points.buffer,indices.buffer,normals.buffer])
 self.close()
}
