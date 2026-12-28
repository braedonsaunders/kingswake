import * as T from 'three'
import {single,whenReady} from './props.js'

// The scan looks diagonally across the two feet. Rotate the step into
// that axis, and share a single draw and a single texture among the flock.
export function penBirds(root,kind){
 const hen=kind==='hen',a=hen?1.36:.75,x=Math.sin(a),z=-Math.cos(a),limit=10
 const poses=new T.InstancedBufferAttribute(new Float32Array(limit*4),4)
 let mesh,dead=false
 whenReady(()=>{
  if(dead)return
  const bird=single(kind,{close:true}).children[0],base=bird.geometry,geo=new T.BufferGeometry()
  for(const k in base.attributes)geo.setAttribute(k,base.attributes[k])
  geo.setIndex(base.index);geo.setAttribute('pose',poses)
  const mat=bird.material.clone()
  mat.customProgramCacheKey=()=>'fowl '+kind
  mat.onBeforeCompile=shader=>{
   bird.material.onBeforeCompile(shader)
   shader.vertexShader='attribute vec4 pose;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec2 axis=vec2(${x},${z});
    vec2 right=vec2(-axis.y,axis.x);
    vec2 base=position.xz-vec2(${hen?'.016,.049':'.059,.075'});
    float h=position.y/${hen?'.4':'.68'};
    float side=sign(dot(base,right));
    float foot=(1.-smoothstep(.11,.36,h))*pose.y;
    transformed.xz+=axis*pose.x*side*foot*.065;
    transformed.y+=max(0.,pose.z*side)*.046*foot;
    float up=smoothstep(.55,.96,h),dip=pose.w*up;
    transformed.y-=dip*${hen?'.134':'.24'};
    transformed.xz+=axis*(dip*${hen?'.052':'.141'});
   `)
  }
  mesh=new T.InstancedMesh(geo,mat,limit);mesh.count=0;mesh.frustumCulled=false;mesh.receiveShadow=true
  root.add(mesh)
 })
 const local=new T.Object3D()
 return {
  add(seed,size){
   const group=new T.Object3D();group.scale.setScalar(size)
   let step=seed*12
   return {kind,group,dispose(){},update(t,dt,v,want,d,index){
    if(!mesh)return
    step+=v*dt*19
    local.position.set(0,Math.abs(Math.sin(step))*.032*v-.08*want.sit,0)
    local.rotation.set(-want.graze*.17-want.sit*.09,a-want.look*.41,Math.cos(step)*v*.095,'YXZ')
    local.updateMatrix();group.updateMatrix();local.matrix.premultiply(group.matrix)
    mesh.setMatrixAt(index,local.matrix)
    poses.setXYZW(index,Math.sin(step),Math.min(1,v*2),Math.cos(step),want.graze*(.65+.35*Math.sin(t*6)))
   }}
  },
  show(n){if(mesh){mesh.count=n;poses.needsUpdate=mesh.instanceMatrix.needsUpdate=true}},
  dispose(){dead=true;if(mesh){mesh.geometry.dispose();mesh.material.dispose();mesh.dispose()}}
 }
}
