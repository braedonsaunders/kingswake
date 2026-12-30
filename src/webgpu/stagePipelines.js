import {culling,reduceDepth} from './stageCull.js'

// All scenes on a device use the same culling and depth layouts. Only the
// bind groups depend on the survey and the size of the world.
const ready=new WeakMap()
function descriptions(device){
 const describe=(module,entryPoint='main')=>({layout:'auto',compute:{module,entryPoint}})
 const module=device.createShaderModule({code:culling})
 return [describe(module,'reset'),describe(module),describe(module,'nearFirst'),
  ...[true,false].map(first=>describe(device.createShaderModule({code:reduceDepth(first)})))]
}
export async function warmStage(device){
 if(ready.has(device))return
 const pipes=await Promise.all(descriptions(device).map(d=>device.createComputePipelineAsync(d)))
 if(!ready.has(device))ready.set(device,pipes)
}
export function stagePipelines(device){
 // Offline views can make a stage without ever opening the title.
 if(!ready.has(device))ready.set(device,descriptions(device).map(d=>device.createComputePipeline(d)))
 return ready.get(device)
}
