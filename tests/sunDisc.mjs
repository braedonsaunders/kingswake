import {voyage,wait} from './harness.mjs'
import assert from 'node:assert/strict'
import {townSpot} from './townSpot.mjs'
const v=await voyage('sunDisc',({p,w,ashore})=>{
 const {x,y,z}=townSpot('west',0,17)
 ashore(x,z,y);p.shipless=false;w.time=580
},{framed:true,width:1680,height:720,quality:'high',options:{resolution:'full',fov:77}})
try{
 await v.key('F2')
 const sizes=[]
 for(const offset of [0,-.82,.82]){
  await v.frame.evaluate(offset=>{
   const u=kw.scenery.getObjectByName('Open sky').material.uniforms
   kw.night.pose=c=>{
    kw.w.time=580
    c.position.set(0,12,0);c.lookAt(c.position.clone().add(u.sunDir.value))
    c.rotateY(Math.atan(offset*c.aspect*Math.tan(c.fov*Math.PI/360)))
    const pixel=c.position.clone().add(u.sunDir.value)
    c.updateMatrixWorld();window.pt=pixel.project(c).toArray()
    return false
   }
  },offset)
  await wait(offset?1200:2300)
  await v.snap(offset<0?'left':offset>0?'right':'centre')
  const shot=await v.page.screenshot()
  const r=await v.frame.evaluate(async data=>{
   const img=await createImageBitmap(await (await fetch('data:image/png;base64,'+data)).blob())
   const c=document.createElement('canvas');c.width=img.width;c.height=img.height
   const ctx=c.getContext('2d');ctx.drawImage(img,0,0)
   const x=Math.round(img.width*(1+pt[0])/2),y=Math.round(img.height*(1-pt[1])/2)
   const rgb=ctx.getImageData(x-40,y-40,80,80).data
   function span(step){
    // The disc is warm even when the cloud in front of it is as
    // bright as the core. Measure the contiguous warm centre.
    const warm=i=>{
     const k=4*(3240+i*step)
     return rgb[k]-rgb[k+2]>18
    }
    let lo=0,hi=0
    while(lo>-39&&warm(lo-1))lo--
    while(hi<39&&warm(hi+1))hi++
    return hi-lo+1
   }
   return {x,y,w:span(1),h:span(80),colour:[...rgb.slice(12960,12963)]}
  },shot.toString('base64'))
  sizes.push(r);console.log(r)
 }
 assert.deepEqual(v.errors,[])
 for(const {w,h} of sizes)assert.ok(w>=10&&w<42&&Math.abs(w-h)<=2)
}finally{await v.close()}
