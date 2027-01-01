// Written out lamp by lamp, ten lanterns are a fifth of every surface's
// program, and a lantern coming or going builds all of them again. Keep the
// lamps in one table instead. Only those that burn take a turn of the loop.
import {Lighting,LightsNode,Node,Vector3,Vector4} from 'three/webgpu'
import {If,Loop,vec3,float,int,uniform,uniformArray,renderGroup,positionView,getDistanceAttenuation} from 'three/tsl'

const most=24,stride=3
const inTable=l=>l.isPointLight&&!l.castShadow&&!l.colorNode
const at=new Vector3()

class PointLamps extends Node{
 static get type(){return 'PointLamps'}
 constructor(){
  super()
  this.rows=Array.from({length:most*stride},()=>new Vector4())
  this.table=uniformArray(this.rows,'vec4').setGroup(renderGroup).onRenderUpdate(frame=>this.gather(frame))
  this.count=uniform(0,'int').setGroup(renderGroup)
  this.hand=uniform(-1,'int').setGroup(renderGroup)
  this.held=null
 }
 isCacheable(){return false}
 getHash(){return 'point lamps'}
 // The lake asks for the table too, so it hangs on the table itself.
 gather({scene,camera,renderer}){
  let burning=renderer.lighting.getNode(scene).getLights().filter(l=>inTable(l)&&l.intensity>0)
  const eye=camera.matrixWorld.elements
  if(burning.length>most){
   const weight=l=>{const m=l.matrixWorld.elements;return l.intensity/(1+(m[12]-eye[12])**2+(m[13]-eye[13])**2+(m[14]-eye[14])**2)}
   burning=burning.map(l=>[weight(l),l]).sort((a,b)=>b[0]-a[0]).slice(0,most).map(q=>q[1])
  }
  this.count.value=burning.length
  this.hand.value=burning.indexOf(this.held)
  burning.forEach((l,i)=>{
   const m=l.matrixWorld.elements,[view,colour,near]=this.rows.slice(i*stride,i*stride+stride)
   at.setFromMatrixPosition(l.matrixWorld).applyMatrix4(camera.matrixWorldInverse)
   view.set(at.x,at.y,at.z,l.distance)
   colour.set(l.color.r*l.intensity,l.color.g*l.intensity,l.color.b*l.intensity,l.decay)
   near.set(m[12]-eye[12],m[13]-eye[13],m[14]-eye[14],0)
  })
 }
 each(body){
  Loop(this.count.min(most),({i})=>{
   const row=i.mul(stride),view=this.table.element(row),colour=this.table.element(row.add(1)),near=this.table.element(row.add(2))
   body({i,at:view.xyz,cutoff:view.w,colour:colour.rgb,decay:colour.w,near:near.xyz})
  })
 }
 setup(builder){
  const {lightingModel,reflectedLight,positionView:seen=positionView}=builder.context
  // The shadow of the hand's own lantern is taken once, outside the loop.
  const fill=vec3(0).toVar(),carried=lightingModel.carried?.(builder)?.toVar()
  lightingModel.fill=fill
  this.each(({i,at,cutoff,colour,decay})=>{
   const reach=at.sub(seen).toVar(),distance=reach.length().toVar()
   If(cutoff.lessThanEqual(0).or(distance.lessThan(cutoff)),()=>{
    let lightColor=colour.mul(getDistanceAttenuation({lightDistance:distance,cutoffDistance:cutoff,decayExponent:decay}))
    if(carried)lightColor=lightColor.mul(i.equal(this.hand).select(carried,float(1)))
    lightingModel.direct({lightDirection:reach.normalize().toVar(),lightColor:lightColor.toVar(),
     lightNode:{light:{isPointLight:true}},lamp:{distance,cutoff,decay,fill},reflectedLight},builder)
   })
  })
 }
}
export const pointLamps=new PointLamps()

class LakeLights extends LightsNode{
 static get type(){return 'LakeLights'}
 others=[]
 setLights(lights){
  this.others=lights.filter(l=>!inTable(l))
  return super.setLights(lights)
 }
 getBuiltinLights(){return this.others}
 setupLightsNode(builder){return [...super.setupLightsNode(builder),pointLamps]}
}
export class LakeLighting extends Lighting{
 createNode(lights=[]){return new LakeLights().setLights(lights)}
}
