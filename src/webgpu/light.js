import * as T from 'three/webgpu'
import {Fn,vec4,positionWorld} from 'three/tsl'
import {daylight,lightData,kw,grainMap,lampMap,haze} from './lightField.js'
import {lakeModel} from './lightModel.js'
import {surface,weather,place,bump} from './lightSurface.js'
import {sunShadow} from './lightShadows.js'

export * from './lightField.js'
export {echoTrace} from './lightEcho.js'
export {sunShadow}

const worlds=new WeakMap()
export const sunlight=Fn(([at,normal],{renderer})=>sharedLight(renderer).shadows.sample(at,normal))

const types=['Standard','Physical','Lambert','Phong','Basic']
const flags=['KW_PACKED','KW_LEAF','SPRAYS','KW_CLOTH','KW_COAT','KW_FIGURE','KW_DRAINED','KW_BANK','KW_NO_VIEW']

function dress(Base){
 return class LakeMaterial extends Base{
  setupPosition(builder){
   place(this.kw)
   return super.setupPosition(builder)
  }
  setupDiffuseColor(builder){
   this.surface=surface(this)
   super.setupDiffuseColor(builder)
  }
  setupNormal(builder){
   return bump(super.setupNormal(builder),this.kw)
  }
  setupVariants(builder){
   if(!this.isMeshBasicMaterial)weather(this,this.surface,builder)
   super.setupVariants(builder)
  }
  setupLightingModel(builder){
   const model=super.setupLightingModel(builder)
   return this.isMeshBasicMaterial?model:lakeModel(model,this.surface,sunlight)
  }
  setupFog(builder,colour){
   if(this.isMeshBasicMaterial||this.defines?.KW_NO_VIEW||builder.scene.fogNode||!builder.scene.fog)return super.setupFog(builder,colour)
   return vec4(haze(colour.rgb,positionWorld),colour.a)
  }
 }
}

// RenderObject looks at the original material before NodeLibrary converts
// it. Its key treats every plain object (including defines) as "{}". Give
// it the flags explicitly. A hook can close over its own uniform nodes, so
// give it its own bindings. Three still shares pipelines by generated WGSL.
const prepared=new WeakMap()
function prepare(m){
 if(!m||m.isNodeMaterial||prepared.get(m)===m.version)return
 prepared.set(m,m.version)
 if(!m.defines&&!m.kw){delete m.kwProgram;return}
 const bits=flags.filter(f=>m.defines?.[f]).join(',')
 m.kwProgram=m.kw?bits+'|'+m.kw.key+'|'+m.id:bits
}

const dressed=new WeakSet()
export function dressMaterials(renderer){
 if(dressed.has(renderer))return
 dressed.add(renderer)
 const {library}=renderer
 for(const type of types){
  const name='Mesh'+type+'Material'
  library.materialNodes.delete(name)
  library.addMaterial(dress(T['Mesh'+type+'NodeMaterial']),name)
 }
 const draw=renderer.getRenderObjectFunction()||renderer.renderObject
 renderer.setRenderObjectFunction(function(object,scene,camera,geometry,material,group,lights,clip,id){
  prepare(material)
  draw.call(renderer,object,scene,camera,geometry,material,group,lights,clip,id)
 })
}

// Call shadows.draw(scene,camera,nearDue) before colour. When using
// compileAsync, prepare the scene first since compilation skips draw hooks.
export function sharedLight(renderer,{key,...options}={}){
 if(worlds.has(renderer))return worlds.get(renderer)
 dressMaterials(renderer)
 if(!key){
  key=new T.DirectionalLight()
  key.castShadow=true
  key.shadow.normalBias=.026
  key.shadow.bias=-.00016
 }
 renderer.shadowMap.enabled=false
 const shadows=sunShadow(renderer,key,options)
 const light={key,daylight,kw,data:lightData,grainMap,lampMap,shadows,
  prepare(scene){
   scene.traverse(({material:m})=>Array.isArray(m)?m.forEach(prepare):prepare(m))
  },
  dispose(){shadows.dispose();worlds.delete(renderer)}}
 worlds.set(renderer,light)
 return light
}
