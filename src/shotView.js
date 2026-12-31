// Read the matrices left by the last draw, before recoil, movement or a packet
// can change the pose. Only send joints near the line of fire, in centimetres.
import {Vector3,Matrix4} from 'three'
import {guns} from '../shared/arms.js'
const limbs=(a,b,c)=>[-1,1].flatMap(s=>[a+s,b+s,c+s])
const human=['head','hips','chest',...limbs('arm','elbow','hand'),...limbs('thigh','calf','foot')]
const animal=['head','hips','chest',...limbs('fu','fl','ff'),...limbs('bu','bl','bf')]
export function joints(root,bones,beast=false,id=null){
 const base=new Vector3().setFromMatrixPosition(root),v=new Vector3()
 const data=[id,beast?1:0,base.x,base.y,base.z]
 for(const k of beast?animal:human){
  const m=bones[k]?.matrixWorld
  if(!m)return
  v.set(0,k==='head'&&!beast?.115:0,0).applyMatrix4(m).sub(base).multiplyScalar(100).round()
  data.push(v.x,v.y,v.z)
 }
 return data
}
export function sight(scene,camera,time,k,actorTime){
 const eye=new Vector3().setFromMatrixPosition(camera.matrixWorld),dir=new Vector3(0,0,-1).transformDirection(camera.matrixWorld)
 const yaw=Math.atan2(dir.x,-dir.z),pitch=Math.asin(dir.y),near=[],v=new Vector3(),mat=new Matrix4(),gun=guns[k]
 // A child, or a ghost, is not there to be hit. Theirs is the id that is false.
 function take(root,read,as){
  v.setFromMatrixPosition(root).sub(eye)
  const d=v.dot(dir)
  if(d<0||d>gun.range+2)return
  const gap=v.addScaledVector(dir,-d).length()
  if(gap>2.7+d*(gun.pellets>1?gun.wide:0))return
  const data=read()
  if(!data)return
  // For this side only. It is not sent.
  if(as)data.as=as
  let score=gap
  for(let i=5;i<data.length;i+=3){
   v.set(data[2]+data[i]/100,data[3]+data[i+1]/100,data[4]+data[i+2]/100).sub(eye)
   score=Math.min(score,v.addScaledVector(dir,-v.dot(dir)).length())
  }
  near.push({data,score:score+d*.0003})
 }
 scene.traverseVisible(o=>{
  if(o.shotBones&&o.shotId!==false)take(o.matrixWorld,()=>joints(o.matrixWorld,o.shotBones,!!o.shotBones.fu1,o.shotId),o.shotAs)
  if(o.shotCrowd)for(let i=0;i<o.count;i++){
   if(o.shotIds[i]===false)continue
   o.getMatrixAt(i,mat);mat.premultiply(o.matrixWorld)
   take(mat,()=>joints(mat,o.shotCrowd(i,mat),false,o.shotIds[i]))
  }
 })
 const poses=[]
 let bytes=0
 for(const {data} of near.sort((a,b)=>a.score-b.score)){
  bytes+=JSON.stringify(data).length+1
  if(bytes>1550)break
  poses.push(data)
 }
 return {eye,yaw,pitch,time,actorTime,poses,smooth:1}
}
