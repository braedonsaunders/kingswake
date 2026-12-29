import * as T from 'three'

let stack
export function rounds(){
 if(stack)return stack.clone()
 stack=new T.Group()
 const bark=new T.MeshLambertMaterial({color:0x553b25}),sap=new T.MeshLambertMaterial({color:0xe1b877}),heart=new T.MeshLambertMaterial({color:0xb88450})
 const log=new T.CylinderGeometry(.119,.125,.87,11),ring=new T.CylinderGeometry(.083,.09,.874,11)
 for(let i=0;i<6;i++){
  const row=i<3?0:i<5?1:2,j=i-[0,3,5][row]
  const m=new T.Mesh(log,[bark,sap,sap])
  m.position.set((j-1+row*.5)*.245,.12+row*.21,Math.sin(i*11)*.063)
  m.rotation.set(Math.PI/2,.04*Math.cos(i*7),i)
  m.add(new T.Mesh(ring,heart))
  m.castShadow=m.receiveShadow=true
  stack.add(m)
 }
 return stack.clone()
}
