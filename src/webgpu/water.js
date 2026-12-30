import {DataTexture,MeshBasicNodeMaterial} from 'three/webgpu'
import {uniform,uniformTexture,uniformArray} from 'three/tsl'

// The simulation shares the same cells between sky, waves, spray and ice.
// Bind each cell once, including textures which are swapped between frames.
const bindings=new WeakMap()
export function read(cell){
 if(cell.isNode)return cell
 if(bindings.has(cell))return bindings.get(cell)
 const v=cell.value??new DataTexture(new Uint8Array(4),1,1)
 if(cell.value==null)v.needsUpdate=true
 const node=v?.isTexture?uniformTexture(v).onRenderUpdate(()=>cell.value??v):
  Array.isArray(v)?uniformArray(v):uniform(v).onRenderUpdate(()=>cell.value)
 bindings.set(cell,node)
 return node
}
export function inputs(cells,names){
 const out={}
 for(const name of names.split(' '))out[name]=read(cells[name])
 return out
}

// outputNode keeps the engine's second attachment for motion.
export function painted(name,options={}){
 return new MeshBasicNodeMaterial({name,fog:false,toneMapped:false,...options})
}
