import * as T from 'three/webgpu'

// A chapel roof, a tent and a deck all stop rain. Leaves drip, and
// there is no need to draw a second map of the hills under the lake.
const half=20,above=46,below=30,size=256
const open=/^(Canadian Shield|Wildlife|Nipissing|Herbs)/
export function overhead(renderer,scene,u){
 const eye=new T.OrthographicCamera(-half,half,half,-half,.5,above+below)
 eye.rotation.x=-Math.PI/2
 const depth=new T.DepthTexture(size,size,T.UnsignedIntType)
 depth.minFilter=depth.magFilter=T.NearestFilter
 const target=new T.RenderTarget(size,size,{depthTexture:depth,format:T.RedFormat})
 const at=new T.Vector4(),centre=new T.Vector3(1e6,0,0)
 u.overhead={value:depth};u.overheadAt={value:at}
 const roof=new T.MeshBasicNodeMaterial({side:T.DoubleSide,fog:false,colorWrite:false})
 let since=0
 function draw(camera){
  const saved=T.RendererUtils.resetRendererAndSceneState(renderer,scene),enabled=renderer.shadowMap.enabled
  try{
   renderer.shadowMap.enabled=false
   eye.position.copy(centre).y+=above
   eye.layers.mask=camera.layers.mask
   renderer.setRenderTarget(target)
   renderer.setRenderObjectFunction((object,scene,cam,geometry,source,group,lights,clip)=>{
    if(!object.castShadow)return
    let top=object
    while(top.parent&&top.parent!==scene)top=top.parent
    if(open.test(top.name))return
    renderer.renderObject(object,scene,cam,geometry,roof,group,lights,clip)
   })
   renderer.render(scene,eye)
  }finally{
   renderer.shadowMap.enabled=enabled
   T.RendererUtils.restoreRendererAndSceneState(renderer,scene,saved)
  }
 }
 return (dt,camera,raining)=>{
  since+=dt
  if(!raining){at.z=0;centre.x=1e6;return}
  const p=camera.position
  if(centre.distanceToSquared(p)>.6||since>.5){
   centre.copy(p)
   since=0
   draw(camera)
  }
  at.set(centre.x-p.x,centre.z-p.z,half,centre.y+above)
 }
}
