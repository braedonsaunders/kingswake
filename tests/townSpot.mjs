// A spot in a town, in the town's own metres: x along the quay, z out to the
// lake, and a heading against the pier. It holds wherever the town stands.
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
export function townSpot(id,x,z,turn=0){
 const atlas=loadAtlas(),d=district(atlas,atlas.ports.find(p=>p.id===id)),at=d.world(x,z)
 return {x:at.x,z:at.z,y:d.ground(at.x,at.z),yaw:d.yaw+turn,town:d}
}
