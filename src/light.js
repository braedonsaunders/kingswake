// Existing world updates and node materials write and read one light field.
import {Matrix4,Vector2} from 'three/webgpu'
import {lightData,grainMap,lampMap} from './webgpu/light.js'
export * from './webgpu/light.js'

export const lightUniforms=()=>({kw:{value:lightData},kwGrain:{value:grainMap},kwLamps:{value:lampMap}})
export const echoUniforms=()=>({
 echo:{value:null},echoDepth:{value:null},echoFrom:{value:new Matrix4()},echoClip:{value:new Vector2()},echoReady:{value:0}
})
// Still imported by the water stand-ins during the move.
export const echoGLSL=''
