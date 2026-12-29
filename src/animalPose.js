import * as T from 'three'

// Rigid bodies use the same aim packet as skinned animals. There are no
// separate limb targets on a folded wing. Its slots stay inside the body.
export function markers(group,z,y,half,high,forward=-1){
 function joint(d,h){
  const p=new T.Object3D()
  p.position.set(0,h,d*forward);group.add(p)
  return p
 }
 const hips=joint(-half,high),chest=joint(half,high),head=joint(z,y)
 const bones={head,hips,chest}
 for(const side of [-1,1])for(const key of ['u','l','f']){
  bones['f'+key+side]=chest
  bones['b'+key+side]=hips
 }
 return group.shotBones=bones
}
