import {Group,Matrix4,Quaternion,Vector3} from 'three'
// What is carried by a handle hangs straight down from the fist, whatever the
// arm above it is doing. A basket of eggs does not take part in a conversation.
const at=new Matrix4(),point=new Vector3(),where=new Vector3(),size=new Vector3(),turn=new Quaternion()
export function plumb(item,grip,body){
 const root=new Group();root.name='Hung';root.position.fromArray(grip);root.add(item)
 root.updateMatrixWorld=function(){
  this.updateMatrix()
  point.setFromMatrixPosition(at.multiplyMatrices(this.parent.matrixWorld,this.matrix))
  body.matrixWorld.decompose(where,turn,size)
  this.matrixWorld.compose(point,turn,size);this.matrixWorldNeedsUpdate=false
  for(const c of this.children)c.updateMatrixWorld(true)
 }
 return root
}
