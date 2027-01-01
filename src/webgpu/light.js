import * as T from 'three/webgpu'
import {centred,instanced,nearPoint} from './eyeView.js'
import {Fn,vec4,positionLocal,positionWorld,normalWorld,uv,specularColor,diffuseColor} from 'three/tsl'
import {daylight,lightData,kw,grainMap,lampMap,haze} from './lightField.js'
import {lampScene} from './lightLamps.js'
import {LakeLighting} from './lightPoints.js'
import {lakeModel} from './lightModel.js'
import {surface,weather,place,bump,detailPosition} from './lightSurface.js'
import {isShared,surfaceKey,makePlain,bothSides,plainSurface,coloured} from './lightPlain.js'
import {workedSurface} from './lightWorked.js'
import {tidyPrograms} from './tidyProgram.js'
import {sunShadow as cascades} from './lightShadows.js'

export * from './lightField.js'
export {echoTrace} from './lightEcho.js'

const worlds=new WeakMap(),scenes=new WeakMap()
export const sunMaps={near:null,far:null}
export const sunlight=Fn(([at,normal],{renderer,scene,material})=>(scenes.get(scene)||sharedLight(renderer).shadows).sample(at,normal,!!material?.defines?.KW_FIGURE))

// Static references let the bundler discard unrelated Three exports.
const types={Standard:T.MeshStandardNodeMaterial,Physical:T.MeshPhysicalNodeMaterial,
 Lambert:T.MeshLambertNodeMaterial,Phong:T.MeshPhongNodeMaterial,Basic:T.MeshBasicNodeMaterial}
const flags=['KW_PACKED','KW_LEAF','SPRAYS','KW_CLOTH','KW_COAT','KW_FIGURE','KW_DRAINED','KW_BANK','KW_NO_VIEW']

// The tests draw the same scene both ways.
const plainOff={off:false}

function dress(Base){
 return class LakeMaterial extends Base{
  setup(builder){
   if(!plainOff.off){
    if(isShared(this))makePlain(this,builder)
    // Seen from in front only, or from both sides: one program for both.
    else if(this.side===T.FrontSide&&!this.isMeshBasicMaterial)bothSides(this,builder)
   }
   super.setup(builder)
  }
  setupPosition(builder){
   place(this.kw)
   return super.setupPosition(builder)
  }
  setupPositionView(builder){
   if(instanced(builder.object))return nearPoint(centred,positionLocal).xyz
   return super.setupPositionView(builder)
  }
  setupDiffuseColor(builder){
   if(this.kw?.isPlain){
    this.surface=(this.kw.worked?workedSurface:plainSurface)(this,builder,detailPosition())
    diffuseColor.assign(this.surface.colour)
    return
   }
   this.surface=surface(this)
   if(!coloured(builder,this)){
    super.setupDiffuseColor(builder)
    if(this.kw?.dye)diffuseColor.rgb.mulAssign(this.kw.dye)
   }
   if(this.kw?.tint)diffuseColor.rgb.assign(this.kw.tint({colour:diffuseColor.rgb,at:positionWorld,uv:uv()}))
  }
  setupNormal(builder){
   if(this.kw?.isPlain)return bump(this.surface.normal(),{bump:this.surface.drift})
   return bump(super.setupNormal(builder),this.kw)
  }
  setupVariants(builder){
   if(!this.isMeshBasicMaterial)weather(this,this.surface,builder)
   super.setupVariants(builder)
   if(this.kw?.specular)specularColor.assign(this.kw.specular({specular:specularColor,at:positionWorld,uv:uv()}))
  }
  setupLightingModel(builder){
   const model=super.setupLightingModel(builder)
   return this.isMeshBasicMaterial?model:lakeModel(model,this.surface,sunlight)
  }
  setupOutput(builder,out){
   if(this.kw?.output)out=vec4(this.kw.output({colour:out.rgb,alpha:out.a,normal:normalWorld,at:positionWorld,uv:uv()}),out.a)
   return super.setupOutput(builder,out)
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
 const shared=plainOff.off?null:surfaceKey(m)
 if(shared){m.kwProgram=shared;return}
 if(!m.defines&&!m.kw){delete m.kwProgram;return}
 const bits=flags.filter(f=>m.defines?.[f]).join(',')
 // A hook using only material references can share its graph. The
 // stage's transform and storage bindings still belong to its layout.
 const sharedBindings=m.kw?.sharedPose||m.kw?.shared&&!m.kw.place
 const id=sharedBindings?'shared':m.kw?.stageLayout??m.id
 m.kwProgram=m.kw?bits+'|'+m.kw.key+'|'+id:bits
}

// Three describes a surface again for every material whose maps or numbers
// differ. Of the shared surfaces only the name of the program counts.
function describeOnce(objects){
 const make=objects?.createRenderObject
 if(!make)return
 let told
 objects.createRenderObject=function(...args){
  const o=make.apply(this,args),kind=Object.getPrototypeOf(o)
  if(told===kind)return o
  told=kind
  const long=kind.getMaterialCacheKey
  kind.getMaterialCacheKey=function(){
   const {material}=this,{kwProgram,vertexColors,alphaToCoverage}=material
   if(!kwProgram?.startsWith('surface ')){
    // Our packed normals always read red and alpha. Three normally
    // keys on the format to recognise two-channel normals. An RGBA
    // placeholder and its compressed replacement use the same graph.
    const map=material.normalMap
    if(!material.defines?.KW_PACKED||!map||map.format===T.RGBAFormat)return long.call(this)
    material.normalMap=Object.assign(Object.create(map),{format:T.RGBAFormat})
    try{return long.call(this)}finally{material.normalMap=map}
   }
   this.material={kwProgram,vertexColors:vertexColors===true,alphaToCoverage,customProgramCacheKey:()=>''}
   try{return long.call(this)}finally{this.material=material}
  }
  o.initialCacheKey=o.getCacheKey()
  return o
 }
}
const dressed=new WeakSet()
export function dressMaterials(renderer){
 if(dressed.has(renderer))return
 dressed.add(renderer)
 const {library}=renderer
 renderer.lighting=new LakeLighting()
 if(renderer.backend)tidyPrograms(renderer.backend)
 describeOnce(renderer._objects)
 for(const type in types){
  const name='Mesh'+type+'Material'
  library.materialNodes.delete(name)
  library.addMaterial(dress(types[type]),name)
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
 const shadows=cascades(renderer,key,options)
 const light={key,daylight,kw,data:lightData,grainMap,lampMap,shadows,
  prepare(scene){
   scene.traverse(({material:m})=>Array.isArray(m)?m.forEach(prepare):prepare(m))
  },
  dispose(){shadows.dispose();worlds.delete(renderer)}}
 worlds.set(renderer,light)
 return light
}

// The lake and the portrait studio have different suns. Keep the maps with
// the scene that drew them. Hands share the main scene's maps.
const connected=new WeakSet()
export function sunShadow(renderer,key,options){
 const light=sharedLight(renderer,{key,...options})
 const cast=light.key===key?light.shadows:cascades(renderer,key,options)
 key.shadow.map=cast.maps.near
 if(light.key===key)Object.assign(sunMaps,cast.maps)
 const follow=cast.follow
 cast.follow=(...args)=>{
  follow(...args)
  if(key.parent)scenes.set(key.parent,cast)
 }
 if(connected.has(renderer))return cast
 connected.add(renderer)
 // The province schedules the near pass on shadowMap. Keep three's
 // automatic shadow pass off while building and drawing the actual scene.
 const schedule=renderer.shadowMap,draw=renderer.render,compile=renderer.compileAsync
 let nested=false
 schedule.enabled=key.castShadow
 renderer.render=function(scene,camera,...rest){
  const enabled=schedule.enabled
  schedule.enabled=false
  try{
   const shadows=scenes.get(scene)
   // The passes drawn from here must not start the same passes again.
   if(shadows&&!nested&&!camera.isOrthographicCamera){
    nested=true
    try{
     const sunlit=enabled&&shadows.key.castShadow
     shadows.draw(scene,camera,sunlit&&schedule.needsUpdate,sunlit)
     if(sunlit){
      schedule.needsUpdate=false
      // A nested sun pass would move the lamp cache to the sun and back.
      lampScene(scene)?.draw(renderer,camera.position,shadows)
     }
    }finally{nested=false}
   }
   return draw.call(this,scene,camera,...rest)
  }finally{schedule.enabled=enabled}
 }
 renderer.compileAsync=function(scene,...rest){
  light.prepare(scene)
  const enabled=schedule.enabled
  schedule.enabled=false
  try{return compile.call(this,scene,...rest)}finally{schedule.enabled=enabled}
 }
 return cast
}
