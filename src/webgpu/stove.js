import * as T from 'three/webgpu'
import {Fn,texture,positionWorld,cameraPosition} from 'three/tsl'
import {sunDir} from './lightField.js'
import {smokeLight,smokeLamps} from './smokeLight.js'

// Needle hinges live on the same joints as the dials. Keep them separate
// from the shared shell so two runners can be out of breath independently.
let needle,paint,smoke,steam
function materials(){
 if(needle)return
 needle=new T.BoxGeometry(.0026,.84,.0018).translate(0,.24,0)
 paint=new T.MeshStandardMaterial({color:0x851a16,roughness:.48})
 const pixels=new Uint8Array(64*64*4)
 for(let i=0;i<4096;i++){
  const x=(i%64-32)/32,y=(Math.floor(i/64)-32)/32
  const r=x*x+y*y+.07*Math.sin(16*x)*Math.cos(12*y)
  pixels.set([207,211,208,Math.round(110*Math.max(0,1-r)**2)],4*i)
 }
 smoke=new T.DataTexture(pixels,64,64)
 smoke.magFilter=T.LinearFilter;smoke.needsUpdate=true
 const puff=texture(smoke)
 steam=new T.SpriteNodeMaterial({transparent:true,depthWrite:false})
 steam.colorNode=Fn(()=>{
  const through=positionWorld.sub(cameraPosition).normalize().dot(sunDir).max(0).pow(4)
  return puff.rgb.mul(smokeLight(.5,through).add(smokeLamps(positionWorld)))
 })()
 steam.opacityNode=puff.a
}
export function boiler(who,points){
 materials()
 const needles=[],all=[]
 let puff
 for(const {joint,x,y,z,r} of points){
  const o=r?new T.Mesh(needle,paint):new T.Sprite(steam)
  o.position.set(x,y,z);o.userData.smith=true
  if(r){
   o.scale.y=r;needles.push(o)
  }else{
   puff=o;o.visible=false
  }
  who.bones[joint].add(o);all.push(o)
 }
 let last,pressure=.15,hp,since=-10
 return {
  tick(t,walk,actor,run){
   const dt=Math.min(.12,Math.max(0,t-(last??t)))
   const working=Math.max(run,walk*.61,1-(actor.stamina??100)/100)
   const hit=actor.hp<hp
   if(puff&&(hit||working>.55&&t-since>1.32)&&!actor.swim&&!actor.travel?.swim)since=t
   pressure=T.MathUtils.damp(pressure,hit?1:Math.min(1,.09+.9*working),hit?38:2.5,dt)
   for(const n of needles)n.rotation.z=(n.position.z>0?-1:1)*(pressure*3.93-1.94+.024*Math.sin(t*19))
   if(puff){
    const u=(t-since)/.96
    puff.visible=u>=0&&u<1
    if(puff.visible){
     const at=points.find(p=>!p.r)
     puff.position.set(at.x+.04*Math.sin(4*u),at.y+.26*u,at.z+.17*u)
     puff.scale.setScalar(.19*Math.sin(Math.PI*u)**.55)
    }
   }
   last=t;hp=actor.hp
  },
  remove(){for(const m of all)m.removeFromParent()}
 }
}
