import {mesh} from '../../shared/caves/mesh.js'
self.onmessage=({data})=>{
 const result=mesh(data)
 self.postMessage(result,[result.points.buffer,result.indices.buffer])
 self.close()
}
