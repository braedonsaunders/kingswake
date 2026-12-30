// A few jobs need a rig fixed to a ladder, a workbench or a rolling deck.
// Override the job after its hand grips have been posed.
export function reactFigure(person,f){
 const b=person.bones||person.b
 if(!b?.hips||!b?.chest||!f)return
 if(f.clip==='crouch'){
  b.hips.position.y-=.29
  b.chest.rotation.x=-.65
  b.head.rotation.x=.38
 }else if(f.clip==='surrender'||f.clip==='shout'){
  for(const side of ['R','L']){
   if(side==='L'&&f.clip==='shout')continue
   const arm=b['arm'+side]||b['arm'+(side==='L'?-1:1)]
   const elbow=b['elb'+side]||b['elbow'+(side==='L'?-1:1)]
   arm?.rotation.set(-1.6,0,side==='L'?-1:1)
   if(elbow)elbow.rotation.x=-1.2
  }
 }
}
