import {Vector3,Quaternion,Matrix4,MathUtils} from 'three'
import {edgeOf,swingTime} from '../shared/reach.js'
import {landing,stretch} from './strikePoint.js'

// Cache the working end in the grip's frame. Different blades share a hilt.
// Nothing is rescaled during a blow. Both gloves turn with the implement.
export function tip(model,variant){
 const group=model.group,cache=model.edges??={}
 if(cache[variant])return cache[variant]
 group.updateWorldMatrix(true,true)
 const inv=new Matrix4().copy(group.matrixWorld).invert(),v=new Vector3(),m=new Matrix4()
 const point=new Vector3()
 group.traverseVisible(o=>{
  const p=o.geometry?.attributes.position
  if(!p)return
  m.multiplyMatrices(inv,o.matrixWorld)
  // Props share one large vertex buffer. Only the index belongs to this mesh.
  const index=o.geometry.index
  for(let i=0,n=index?.count??p.count;i<n;i++){
   v.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(m).multiply(group.scale)
   if(v.lengthSq()>point.lengthSq())point.copy(v)
  }
 })
 return cache[variant]=point
}
const v=new Vector3(),to=new Vector3(),turn=new Quaternion(),identity=new Quaternion(),axis=new Vector3(),start=new Vector3(),hands=new Vector3(3.1,-5.3,-6.2)
export function followThrough(model,key,grip,left,game,s){
 const p=game.p,stab=key==='musket'&&p?.gear?.bayonet
 if(!p||game.toss||!edgeOf(key,p)||key==='hands'||key==='musket'&&!stab)return
 const heavy=!stab&&game.power,t=stab?game.w.time-p.thrustAt:s*swingTime(key,heavy)
 const f=key==='sword'&&game.cut?(s?MathUtils.smoothstep(game.edgePhase,.22,.5)*(1-MathUtils.smoothstep(game.edgePhase,.5,.82)):0):landing(key,heavy,t/swingTime(key,heavy))
 if(!f)return
 v.copy(tip(model,key==='sword'&&p.gear?.steel?'steel':key)).applyQuaternion(model.group.quaternion).applyQuaternion(grip.quaternion)
 const length=v.length()
 if(!length)return
 start.copy(grip.position)
 // Lead slightly to the right so the edge is visible across the reticle.
 const far=10*edgeOf(key,p),mark=game.strike
 if(mark){
  // At work: from where the hands naturally are, onto the thing itself.
  to.copy(mark).setLength(Math.min(mark.length(),far*stretch))
  axis.copy(to).sub(hands).normalize()
 }else axis.set(-.115,.085,-1).normalize()
 turn.setFromUnitVectors(v.normalize(),axis)
 turn.slerp(identity,1-f)
 if(!mark)to.set(.15,-.62,-far)
 to.addScaledVector(axis,-length)
 grip.position.lerp(to,f);grip.quaternion.premultiply(turn)
 if(left.visible){
  left.position.sub(start).applyQuaternion(turn).add(grip.position)
  left.quaternion.premultiply(turn)
 }
}
