// In a dev voyage run page.evaluate(async()=> (await import('/tests/tunnelViews.mjs')).survey()).
// A sealed dig replaces all outside scenery with white. Every pixel must hit
// a bank, including those at the corners of the near plane. No fog or sky.
import * as T from 'three/webgpu'
import {boot} from '../src/webgpu/boot.js'
import {realmLand,square} from '../shared/lakeside.js'
import {bankTile,bankOrigin} from '../src/bank.js'
import {mineEye} from '../src/earthworks.js'

export async function survey(chamber=[]){
 const X=-20992,Z=384,land=realmLand({height:(x,z)=>9+(z-Z)*.08,water:()=>false})
 // Four tiles meet at the eye. A low levelled roof, then round spade cuts.
 for(let i=-12;i<=12;i++){
  const x=X+.48*Math.sin(i*.7),z=Z+i
  land.apply(i<0?{x,y:.3,z,r:1.32,lo:-.6,hi:1.23}:{x,y:.45,z,r:1.36})
 }
 for(const e of chamber)land.apply(e)
 const width=64,height=36,columns=10,rows=10,w=columns*width,h=rows*height
 const {renderer:r,device,faults}=await boot({width:w,height:h})
 const target=new T.RenderTarget(w,h),scene=new T.Scene(),camera=new T.PerspectiveCamera(72,width/height,.18,64)
 const mat=new T.MeshBasicMaterial({color:0,side:T.DoubleSide})
 let seed=8354,miss=0,views=0
 const random=()=>(seed=seed*16807%2147483647)/2147483647
 try{
  const origin=bankOrigin(X,Z)
  for(const x of [X-16,X])for(const z of [Z-16,Z])scene.add(bankTile(land,mat,x,z,land.map.get(square(x,z)),origin))
  r.setClearColor(0xffffff,1)
  r.setRenderTarget(target)
  const until=performance.now()+30000
  while(views<2000){
   if(performance.now()>until)throw Error('Tunnel survey timeout')
   target.viewport.set(0,0,w,h)
   r.clear()
   for(let j=0;j<rows;j++)for(let i=0;i<columns;i++){
    const dz=random()*22-11,z=Z+dz,x=X+.48*Math.sin(dz*.7)+(random()-.5)*2.4
    const y=land.floor(x,.3,z)
    if(y>2||land.density(x,y+.27,z)<=0){i--;continue}
    const q={x,y,z,posture:views%3}
    camera.position.set(x,y+[1.67,1.09,.41][q.posture]+random()*.18,z)
    camera.rotation.set((random()-.5)*Math.PI,random()*Math.PI*2,0,'YXZ')
    camera.fov=55+random()*43
    camera.near=.18
    mineEye(land,camera,q)
    camera.updateProjectionMatrix()
    target.viewport.set(i*width,j*height,width,height)
    r.render(scene,camera)
    views++
   }
   const pixels=await r.readRenderTargetPixelsAsync(target,0,0,w,h)
   for(let k=0;k<pixels.length;k+=4)if(pixels[k])miss++
  }
  await device.queue.onSubmittedWorkDone()
  if(faults.length)throw Error(faults.join('\n'))
  if(miss)throw Error(miss+' pixels of outside in '+views+' sealed views')
  return {views,pixels:views*width*height,miss}
 }finally{
  for(const mesh of scene.children)mesh.geometry.dispose()
  r.setRenderTarget(null);target.dispose();mat.dispose();r.dispose()
 }
}
