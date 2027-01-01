import * as T from 'three/webgpu'
import {Fn,If,Loop,ivec2,vec2,vec4,float,mat4,dot,mix,smoothstep,texture,textureLoad,uniform,renderGroup,screenCoordinate,screenSize,uv,materialReference,positionLocal,positionView,cameraViewMatrix,mat3} from 'three/tsl'
import {row,lightData,dither,rim} from './lightField.js'
import {place} from './lightSurface.js'
import {shadowCache} from './lightShadowCache.js'
import {shades} from '../shade.js'

// Each cascade keeps its own projection binding. With a shared camera
// uniform a recorded near draw could replay the far camera's projection.
function projection(){
 return {casters:new WeakMap(),opaque:new Map(),clip:uniform(new T.Matrix4()).setGroup(renderGroup)}
}

function target(size){
 // Even the wider orthographic view spans less than a centimetre
 // per depth step, comfortably inside the receiver bias.
 const depthTexture=new T.DepthTexture(size,size,T.UnsignedShortType)
 depthTexture.compareFunction=T.LessEqualCompare
 depthTexture.magFilter=depthTexture.minFilter=T.LinearFilter
 return new T.RenderTarget(size,size,{depthTexture,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter})
}

// Keep the projections in the same coordinates as the lake's other passes.
// Only the final lookup counts down from the top of the image.
const flip=p=>vec2(p.x,p.y.oneMinus())
const circle=a=>vec2(a.cos(),a.sin())
function spiral(depth,p,z,radius,turn,taps){
 const sum=float(0).toVar()
 Loop(taps,({i})=>{
  const f=float(i).add(.5).div(taps),a=turn.add(float(i).mul(2.39996))
  const uv=p.add(circle(a).mul(radius,f.sqrt()))
  sum.addAssign(texture(depth,flip(uv)).compare(z))
 })
 return sum.mul(1/taps)
}

// Hills, woods and roofs out to here throw shade, so that a town seen from the
// air stands up off its ground.
const VAST=1200

function filter({near,far,matrix,settings,vast},at,normal){
 const size=near.width,taps=size===2048?8:4
 const p=matrix.mul(vec4(at.add(normal.mul(settings.y)),1)).xyz.toVar()
 const edge=rim(p.xy.sub(.5)).toVar(),lit=float(1).toVar()
 const turn=dither(vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y))).mul(6.2831853).toVar()
 If(edge.lessThan(.497).and(p.z.lessThan(1)),()=>{
  const z=p.z.add(settings.x).toVar()
  // A bilinear depth comparison already covers four texels. At the
  // smallest resolution that gives a soft edge without a blocker search.
  if(size===1024){
   lit.assign(texture(near.depthTexture,flip(p.xy)).compare(z))
   return
  }
  const sum=float(0).toVar(),n=float(0).toVar()
  Loop(4,({i})=>{
   const a=turn.add(float(i).mul(1.5708))
   // Start on the light ray. A ring alone misses a rail or a rope
   // even at the centre of its shadow, depending on the rotation.
   const uv=p.xy.add(circle(a).mul(row(12).z,float(i).pow2().div(9)))
   // The same depth attachment serves both raw and comparison reads.
   const depth=textureLoad(near.depthTexture,ivec2(flip(uv).mul(size).clamp(0,size-1)))
   If(depth.lessThan(z),()=>{sum.addAssign(depth);n.addAssign(1)})
  })
  If(n.greaterThan(0),()=>{
   const gap=z.sub(sum.div(n)).max(0).mul(row(12).x)
   const soft=gap.mul(row(12).y).clamp(.75/size,row(12).z).toVar()
   lit.assign(spiral(near.depthTexture,p.xy,z,soft,turn,taps))
  })
 })
 If(edge.greaterThan(.44),()=>{
  const q=mat4(row(8),row(9),row(10),row(11)).mul(vec4(p,1)).toVar()
  const e=rim(q.xy.sub(.5)).toVar(),wide=float(1).toVar()
  If(e.lessThan(.495).and(q.z.lessThan(1)),()=>{
   const z=q.z.sub(.0011)
   wide.assign(size===1024?texture(far.depthTexture,flip(q.xy)).compare(z):spiral(far.depthTexture,q.xy,z,1.6/size,turn,taps))
  })
  const beyond=float(1).toVar()
  if(vast)If(e.greaterThan(.42),()=>{
   // Its texels are over a metre. Stand well off the surface before asking.
   const v=vast.matrix.mul(vec4(at.add(normal.mul(2)),1)).xyz.toVar()
   If(rim(v.xy.sub(.5)).lessThan(.495).and(v.z.lessThan(1)),()=>{
    beyond.assign(texture(vast.map,flip(v.xy)).compare(v.z.sub(.0008)))
   })
  })
  lit.assign(mix(lit,mix(wide,beyond,smoothstep(.42,.495,e)),smoothstep(.44,.495,edge)))
 })
 return mix(1,lit,settings.z)
}

// Under cloud the whole sky is the lamp. What stands close over a floor
// hides part of it, and that soft patch is what puts feet, stalls and barrels
// on the ground. A map drawn from straight above answers it for every solid
// thing, on a slope or a moving deck as much as on a street.
const SKY_DEEP=24,SKY_REACH=.75,SKY_TAPS=12
function openSky({map,sunMap,at,toSun,light,settings},rel,normal,turn,taps=SKY_TAPS){
 // An upright face answers for the air just in front of it: an ankle under a
 // skirt and the foot of a wall are shaded, a shoulder is not. Undersides are
 // left alone, the lamps and the ground light those.
 const up=smoothstep(.3,.8,normal.y),face=smoothstep(-.6,-.1,normal.y)
 const size=map.width,p=rel.xz.add(at.xz).add(normal.xz.mul(up.oneMinus().mul(.25))).mul(at.w).add(.5),shade=float(1).toVar()
 const edge=rim(p.sub(.5))
 If(edge.lessThan(.49).and(face.greaterThan(0)).and(light.y.greaterThan(0)),()=>{
  const lean=normal.xz.div(normal.y.max(.45)).mul(up),hidden=float(0).toVar()
  Loop(taps,({i})=>{
   const f=float(i).add(.5).div(taps),a=turn.add(float(i).mul(2.39996))
   const d=circle(a).mul(f.mul(SKY_REACH))
   const depth=textureLoad(map,ivec2(p.add(d.mul(at.w)).mul(size).clamp(0,size-1)))
   // Ground rising up a slope or a tilted deck is not something standing on it,
   // nor is a paving stone or a drift lying a hand above the earth under it.
   const gap=at.y.sub(depth.mul(SKY_DEEP)).sub(rel.y.sub(dot(lean,d)))
   hidden.addAssign(smoothstep(.16,.36,gap).mul(smoothstep(1.9,4.4,gap).mul(.75).oneMinus()))
  })
  // The sun's own shadow does this work where it falls. Stay light there, and
  // light again in full sun, so that nothing is shaded twice.
  const q=toSun.mul(vec4(rel,1)).xyz,lit=float(1).toVar()
  If(rim(q.xy.sub(.5)).lessThan(.49).and(q.z.lessThan(1)),()=>{
   const s=sunMap.width,depth=textureLoad(sunMap,ivec2(flip(q.xy).mul(s).clamp(0,s-1)))
   lit.assign(depth.greaterThanEqual(q.z.add(settings.x)).select(1,0))
  })
  // One person fills only part of the circle. Let that part count for much.
  const covered=hidden.mul(3.2/taps).min(1)
  shade.assign(covered.mul(face,mix(.7,1,up),light.y,light.x.mul(mix(.6,.4,lit)).oneMinus(),.86,smoothstep(.4,.49,edge).oneMinus()).oneMinus())
 })
 return shade
}

const sideOf=m=>m.shadowSide??[T.BackSide,T.FrontSide,T.DoubleSide][m.side]

class Caster extends T.NodeMaterial{
 constructor(source,clip){
  super()
  this.side=sideOf(source)
  this.fog=this.colorWrite=false
  this.sunClip=clip
  this.localClip=uniform(new T.Matrix4()).onObjectUpdate(({object},self)=>self.value.multiplyMatrices(this.sunClip.value,object.matrixWorld))
  this.kw=source.kw
  // A bird bends using materialReference on its pose and proportions.
  // The depth pass binds this material instead of the coloured one.
  if(source.kw?.sharedPose)this.userData=source.userData
  this.alphaTest=source.alphaTest
  this.map=source.map
  this.alphaMap=source.alphaMap
  this.positionNode=source.positionNode??null
  this.displacementMap=source.displacementMap
  this.displacementScale=source.displacementScale
  this.displacementBias=source.displacementBias
  this.fragmentNode=Fn(()=>{
   if(this.alphaTest>0){
    let a=this.map&&!source.defines?.KW_PACKED?materialReference('map','texture').a:float(1)
    if(this.kw?.cut)a=this.kw.cut({alpha:a,uv:uv()})
    if(this.alphaMap)a=a.mul(materialReference('alphaMap','texture').g)
    a.lessThan(materialReference('alphaTest','float')).discard()
   }
   return vec4(1)
  })()
 }
 setupModelViewProjection(){
  return this.localClip.mul(vec4(positionLocal,1))
 }
 setupPosition(builder){
  place(this.kw)
  return super.setupPosition(builder)
 }
}

// Plain opaque walls and people need only their position and cull side.
// Keep custom vertex work, cutouts and the two sun projections separate.
function caster(view,source){
 const {casters,opaque,clip,side:both}=view,solid=source.kw?.silhouette
 if(!source.alphaTest&&!source.positionNode&&!source.displacementMap&&(!source.kw?.place||solid)){
  const side=both??sideOf(source),key=(solid?.layout??'plain')+'/'+side
  let m=opaque.get(key)
  if(!m){
   // Keep no reference to the first wall or its textures.
   m=new Caster({shadowSide:side,alphaTest:0,kw:solid},clip)
   opaque.set(key,m)
  }
  return m
 }
 let m=casters.get(source)
 if(!m||m.sourceVersion!==source.version){
  if(m)m.dispose()
  m=new Caster(source,clip);m.sourceVersion=source.version
  m.side=both??m.side
  casters.set(source,m)
 }
 m.map=source.map;m.alphaMap=source.alphaMap;m.alphaTest=source.alphaTest
 return m
}

function camera(light,half,depth,size){
 const c=light.shadow.camera
 c.coordinateSystem=T.WebGPUCoordinateSystem
 Object.assign(c,{left:-half,right:half,top:half,bottom:-half,near:1,far:depth})
 c.updateProjectionMatrix()
 light.shadow.mapSize.set(size,size)
}

export function sunShadow(renderer,key=new T.DirectionalLight(),{span=28,reach=128,depth=222}={}){
 const size=({low:1024,balanced:1536})[renderer.gpu?.quality]||2048
 // Performance has no sun shadows and so no far map, only the open sky.
 const low=size===1024
 const near=target(size),far=target(size),wide=new T.DirectionalLight(),extra=new Set()
 const local=projection(),remote=projection()
 const movers=new WeakSet(),close=shadowCache(near,movers),distant=shadowCache(far,movers)
 const matrix=uniform(new T.Matrix4()).setGroup(renderGroup)
 // Apply the shadow transform to metres from the eye. A world
 // position interpolated across a nearby wall loses the contact edge.
 const receiver=uniform(new T.Matrix4()).setGroup(renderGroup).onRenderUpdate(({camera},self)=>self.value.multiplyMatrices(matrix.value,camera.matrixWorld))
 const settings=uniform(new T.Vector3()).setGroup(renderGroup)
 const inverse=new T.Matrix4(),relative=new T.Matrix4(),shift=new T.Matrix4(),drawnWide=new T.Matrix4()
 const xAxis=new T.Vector3(),yAxis=new T.Vector3(),up=new T.Vector3(0,1,0),centre=new T.Vector3(),stone=new T.Vector3()
 const at=new T.Vector3(),dir=new T.Vector3(),origin=new T.Vector3(),ray=new T.Vector3()
 let due=true,first=true,deferred=false,ready=false
 // The sun takes minutes to move a shadow's length. This one is drawn anew
 // only when it or the eye has gone a fair way, and holds still until then.
 const vast=low?null:target(size),horizon=new T.DirectionalLight(),afar=projection()
 const vastAt=new T.Vector3(),vastSun=new T.Vector3(),vastMatrix=uniform(new T.Matrix4()).setGroup(renderGroup)
 const vastReceiver=uniform(new T.Matrix4()).setGroup(renderGroup).onRenderUpdate(({camera},self)=>self.value.multiplyMatrices(vastMatrix.value,camera.matrixWorld))
 let vastDue=false
 if(vast)camera(horizon,VAST,VAST*2.5,size)
 // The sky's map takes both faces: whatever is highest over a spot counts.
 const skySize=({low:512,balanced:768})[renderer.gpu?.quality]||1024,skyHalf=renderer.gpu?.quality==='low'?20:28
 const roofMap=target(skySize),roof=new T.DirectionalLight(),overhead={...projection(),side:T.DoubleSide}
 const above=shadowCache(roofMap,movers),over=new T.Vector3(),wanted=new T.Vector3(),ahead=new T.Vector3(),eyeAt=new T.Vector3()
 const skyUniforms={map:roofMap.depthTexture,sunMap:near.depthTexture,settings,
  at:uniform(new T.Vector4()),toSun:uniform(new T.Matrix4()),light:uniform(new T.Vector2())}
 const was=new T.Vector3()
 let aimed=false,drawn=false,age=0,inside=false,fast=false
 camera(roof,skyHalf,SKY_DEEP+1,skySize)
 roof.shadow.camera.openSky=true
 roof.shadow.camera.up.set(0,0,-1)
 camera(key,span,depth,size)
 camera(wide,reach,640,size)
 function snap(light,focus,sun,half,back){
  const cell=half*2/size
  stone.set(Math.round(focus.x/96)*96,0,Math.round(focus.z/96)*96)
  centre.copy(focus)
  for(const axis of [xAxis,yAxis]){
   const d=axis.dot(centre)-axis.dot(stone)
   centre.addScaledVector(axis,Math.round(d/cell)*cell-d)
  }
  light.target.position.copy(centre)
  light.position.copy(centre).addScaledVector(sun,back)
  light.updateMatrixWorld();light.target.updateMatrixWorld()
  light.shadow.updateMatrices(light)
  const c=light.shadow.camera,view=light===wide?remote:light===horizon?afar:local
  view.clip.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
 }
 // The depth row of an orthographic projection points away from the sun.
 // Check what was actually drawn, even if the last pass was deferred.
 function alignment(matrix,sun,range){
  const e=matrix.elements
  return -(e[2]*sun.x+e[6]*sun.y+e[10]*sun.z)*(range-1)
 }
 function follow(focus,sun,half=span){
  // Sleep and leaving a cave can change the light between two frames.
  // In that case neither map can wait for the ordinary cadence.
  if(!first&&(alignment(matrix.value,sun,depth)<.99996||alignment(drawnWide,sun,640)<.99984))first=true
  xAxis.crossVectors(up,sun).normalize()
  yAxis.crossVectors(sun,xAxis)
  // A step need not slide the whole map. Leave the eye in the central
  // eighth and move the sun by about a texel at half the map radius.
  if(first||origin.distanceToSquared(focus)>(half/8)**2||ray.dot(sun)<.9999995||half!==key.shadow.camera.right){
   if(half!==key.shadow.camera.right)camera(key,half,depth,size)
   origin.copy(focus);ray.copy(sun)
   snap(key,focus,sun,half,depth/2)
  }
  // Change the distant map only on a scheduled draw. Its previous
  // projection stays valid while the near pass has the frame.
  const range=renderer.gpu?.detailStep>=1?Math.min(reach,96):reach
  if(first||range!==wide.shadow.camera.right||at.distanceToSquared(focus)>900||dir.dot(sun)<.99996){
   if(range!==wide.shadow.camera.right)camera(wide,range,640,size)
   at.copy(focus);dir.copy(sun)
   snap(wide,focus,sun,range,320)
   due=true
  }
  if(vast&&(first||vastAt.distanceToSquared(focus)>150**2||vastSun.dot(sun)<.9998)){
   vastAt.copy(focus);vastSun.copy(sun)
   snap(horizon,focus,sun,VAST,VAST)
   vastDue=true
  }
  ready=true
 }
 function casts(object,camera){
  if(camera===roof.shadow.camera)return object.isStageBatch||shades(object)
  // Whoever walks would leave their shade standing behind them out there.
  if(camera===horizon.shadow.camera)return object.isStageBatch||shades(object)&&!object.isSkinnedMesh&&!object.living
  return object.castShadow||object.isStageBatch||camera===wide.shadow.camera&&extra.has(object)
 }
 function pass(scene,eye,light,target){
  const shadow=light.shadow
  shadow.camera.layers.mask=eye.layers.mask
  shadow.camera.sunEye=eye
  renderer.setRenderTarget(target)
  const cache=light===wide?distant:light===roof?above:light===horizon?null:close
  const view=light===wide?remote:light===roof?overhead:light===horizon?afar:local
  const draw=(stage,clear,accept)=>{
   shadow.camera.stageShadow=stage
   renderer.autoClear=clear
   renderer.setRenderObjectFunction((object,scene,cam,geometry,source,group,lights,clip)=>{
    if(!object.isStageBatch){
     if(!casts(object,cam))return
     if(!accept(object,geometry,source))return
    }
    renderer.renderObject(object,scene,cam,geometry,caster(view,source),group,lights,clip)
   })
   renderer.render(scene,shadow.camera)
  }
  // Rarely drawn, the widest map keeps no copy of what stands still.
  if(cache)cache.draw(renderer,scene,light,draw,light===key&&renderer.gpu?.quality==='high')
  else draw('all',true,()=>true)
 }
 // A frame graph can skip the near pass when the eye and casters stand
 // still. If both keep moving, give a deferred far pass the next frame.
 // Performance can ask for the open sky alone.
 function draw(scene,eye,nearDue=true,sunlit=true){
  const sun=ready&&sunlit
  if(sun&&distant.dirty(scene,renderer))due=true
  const redraw=sun&&(first||nearDue&&!deferred),redrawWide=sun&&(first||due&&!redraw)
  // A few frames are enough to keep a walker's patch under their feet, and
  // drawing it with the near map cost a whole map a frame in any crowd. Under
  // way, on a ship or a horse, it is drawn more often so as not to slide.
  const redrawSky=aimed&&(!drawn||!wanted.equals(over)||++age>=(low?fast?3:6:fast?2:4))
  // It is the heaviest of them. Give it a frame the other sun maps leave free.
  const redrawVast=sun&&vastDue&&!redraw&&!redrawWide
  if(!redraw&&!redrawWide&&!redrawSky&&!redrawVast)return
  const saved=T.RendererUtils.resetRendererAndSceneState(renderer,scene)
  // A sail may cast even if its parent does not. Reject the mesh before
  // projecting and sorting it, but let Three visit all its children.
  const pipeline=renderer.drawingPipeline,cull=pipeline?.isCulled
  if(cull)pipeline.isCulled=function(object,camera){
   if((camera===key.shadow.camera||camera===wide.shadow.camera||camera===roof.shadow.camera||camera===horizon.shadow.camera)&&!casts(object,camera))return true
   return cull.call(this,object,camera)
  }
  try{
   if(redraw){
    pass(scene,eye,key,near)
    matrix.value.copy(key.shadow.matrix)
    const half=key.shadow.camera.right
    lightData.set([depth,.026/(2*half),.62/(2*half),half],48)
    settings.value.set(key.shadow.bias,key.shadow.normalBias,key.shadow.intensity)
   }
   if(redrawWide){
    pass(scene,eye,wide,far)
    drawnWide.copy(wide.shadow.matrix)
    due=false
   }
   if(redrawVast){
    pass(scene,eye,horizon,vast)
    vastMatrix.value.copy(horizon.shadow.matrix)
    vastDue=false
   }
   if(redrawSky){
    over.copy(wanted)
    roof.target.position.copy(over).y-=1
    roof.position.copy(over)
    roof.updateMatrixWorld();roof.target.updateMatrixWorld()
    roof.shadow.updateMatrices(roof)
    const c=roof.shadow.camera
    overhead.clip.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
    pass(scene,eye,roof,roofMap)
    drawn=true;age=0
   }
   if(sun){
    relative.multiplyMatrices(drawnWide,inverse.copy(matrix.value).invert())
    lightData.set(relative.elements,32)
    deferred=due
    first=false
   }
  }finally{
   if(cull)pipeline.isCulled=cull
   T.RendererUtils.restoreRendererAndSceneState(renderer,scene,saved)
  }
 }
 // The frame graph says where the eye is and whether it is out of doors
 // before the world is drawn, and reads the map where it was last drawn.
 function aim(eye,roofed=false,dt=.016){
  inside=roofed
  eyeAt.setFromMatrixPosition(eye.matrixWorld)
  // Faster than a walk.
  fast=eyeAt.distanceTo(was)>3*dt
  was.copy(eyeAt)
  eye.getWorldDirection(ahead).setY(0).normalize()
  // Most of the map goes where the eye looks. Move it in whole steps so
  // that what stands still is drawn once.
  const reach=skyHalf*.6,step=4
  // The map begins a metre under its camera. In a room cut it off just over
  // the head, or the ceiling would stand over every floor; tables, stools and
  // people are all lower.
  wanted.set(Math.round((eyeAt.x+ahead.x*reach)/step)*step,Math.round((eyeAt.y+(inside?1.25:2.4))*4)/4,Math.round((eyeAt.z+ahead.z*reach)/step)*step)
  aimed=true
 }
 function sync(eye,day,dry){
  eyeAt.setFromMatrixPosition(eye.matrixWorld)
  skyUniforms.at.value.set(eyeAt.x-over.x,over.y-1-eyeAt.y,eyeAt.z-over.z,.5/skyHalf)
  skyUniforms.toSun.value.copy(matrix.value).multiply(shift.makeTranslation(eyeAt))
  // Indoors the light comes from windows and lamps, whatever the hour.
  const direct=key.castShadow&&!inside?T.MathUtils.smoothstep(key.intensity,.4,3.2):0
  skyUniforms.light.value.set(direct,drawn?dry*(inside?.6:.35+.65*day):0)
 }
 const sky={aim,sync,shade:(rel,normal,turn,taps)=>openSky(skyUniforms,rel,normal,turn,taps)}
 return {key,wide,maps:{near,far,roof:roofMap,vast},matrix,settings,extra,sky,follow,draw,
  far(mesh){extra.add(mesh);return mesh},
  refresh(){due=true},
  // A figure's cloth and skin leave no room for one more texture, and nobody
  // that far off is more than a speck.
  sample:(at,normal,figure)=>filter({near,far,matrix:receiver,settings,vast:vast&&!figure&&{map:vast.depthTexture,matrix:vastReceiver}},positionView,mat3(cameraViewMatrix).mul(normal)),
  dispose(){
   vast?.dispose()
   for(const view of [local,remote,overhead,afar])for(const m of view.opaque.values())m.dispose()
   close.dispose();distant.dispose();above.dispose();near.dispose();far.dispose();roofMap.dispose();extra.clear()
  }}
}
