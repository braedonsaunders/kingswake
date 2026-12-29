import * as T from 'three'

// What is overhead: the ground about the eye seen from straight above, in
// depth alone, so that rain stops at whatever is really there. A chapel roof,
// a tent, the awning of a steamer and the floor somebody built last night all
// keep it out without anybody having to say so.
//
// It is drawn in the middle of three's own shadow pass and only while it rains,
// when the eye has moved a pace or half a second has gone by.
const half=20,above=46,below=30,size=256
// Leaves drip. Hills have nothing under them.
const open=/^(Canadian Shield|Wildlife|Nipissing|Herbs)/
export function overhead(renderer,scene,u){
 const shadows=renderer.shadowMap,light=new T.DirectionalLight(),s=light.shadow,centre=new T.Vector3(1e6,0,0)
 const depth=new T.DepthTexture(size,size,T.UnsignedIntType);depth.minFilter=depth.magFilter=T.NearestFilter
 s.mapSize.set(size,size)
 s.map=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,depthTexture:depth})
 Object.assign(s.camera,{left:-half,right:half,top:half,bottom:-half,near:.5,far:above+below});s.camera.updateProjectionMatrix()
 const at=new T.Vector4(0,0,0,0)
 u.overhead={value:depth};u.overheadAt={value:at}
 const roofs={visible:true,layers:new T.Layers(),children:[]}
 let due=false,since=0
 const was=shadows.render
 shadows.render=(lights,drawn,camera)=>{
  was.call(shadows,lights,drawn,camera)
  if(!due||drawn!==scene)return
  due=false;since=0
  centre.copy(camera.position)
  light.position.set(centre.x,centre.y+above,centre.z);light.target.position.set(centre.x,centre.y,centre.z)
  light.updateMatrixWorld();light.target.updateMatrixWorld()
  roofs.children=scene.children.filter(o=>o.visible&&!open.test(o.name))
  const {enabled,needsUpdate}=shadows
  shadows.enabled=shadows.needsUpdate=true
  try{(shadows.kwBase||was).call(shadows,[light],roofs,camera)}finally{shadows.enabled=enabled;shadows.needsUpdate=needsUpdate;roofs.children=[]}
 }
 return (dt,camera,raining)=>{
  since+=dt
  if(!raining){at.z=0;centre.x=1e6;return}
  const p=camera.position,moved=centre.distanceToSquared(p)
  if(moved>.6||since>.5)due=true
  // Where the picture was taken, seen from where the eye is now.
  at.set(centre.x-p.x,centre.z-p.z,moved<200?half:0,centre.y+above)
 }
}
export const overheadGLSL=`
 uniform highp sampler2D overhead;
 uniform vec4 overheadAt;
 // How high the lowest thing to keep the rain off reaches here.
 float overheadOf(vec2 p){
  if(overheadAt.z<=0.)return -1e4;
  vec2 uv=(p-overheadAt.xy)/overheadAt.z;if(max(abs(uv.x),abs(uv.y))>.99)return -1e4;
  float d=texture2D(overhead,vec2(uv.x,-uv.y)*.5+.5).r;
  return d>=1.?-1e4:overheadAt.w-.5-d*${(above+below-.5).toFixed(2)};
 }
`
