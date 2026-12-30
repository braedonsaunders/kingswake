import {meadow} from './seasonView.js'
import * as T from 'three'
import {Fn,uniform,smoothstep,vec2,vec3,vec4,faceDirection} from 'three/tsl'
import {grassDye} from './foliage.js'
import {moving,matrix,localDrift,gone,whim,live} from './webgpu/land.js'

export const tau=Math.PI*2

export function paint(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return map
}

export function stroke(ctx,color,width,x,y,u,v){
  ctx.strokeStyle=color;ctx.lineWidth=width
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
}

// The real blades sink into the ground where each tuft's portrait comes up.
export function windy(material,clock){
 const eye=uniform(clock.contact.value),range=uniform(clock.grassRange.value).z
 const dye=grassDye(live(meadow))
 material.kw={key:'blades',colour:({colour})=>colour.mul(dye),bump:({normal})=>normal.mul(faceDirection),
  place:({position,matrix:pose})=>Fn(()=>{
   const m=pose??matrix(),root=m.element(3).xyz,at=m.mul(vec4(position,1)).xyz
   const tip=position.y.max(0),height=m.element(1).xyz.length(),off=root.sub(eye)
   const crush=smoothstep(.015,.75,off.dot(off)).oneMinus().mul(tip,height.min(1))
   const fade=gone(whim(root.xz),range.mul(.38),range.mul(.94),range.mul(.18),off.xz.length())
   return moving(clock.time,t=>{
    const gust=at.xz.dot(vec2(.72,-.24)).sub(t.mul(1.67)).add(at.z.mul(.62).add(t.mul(.7)).sin()).sin().mul(.5).add(.5)
    const ripple=at.xz.dot(vec2(2.4,.92)).sub(t.mul(3.57)).add(at.y.mul(1.91)).sin()
    const wave=gust.mul(.73).add(.27).mul(ripple.mul(.33).add(.73))
    const drift=vec3(.95,wave.mul(-.086),ripple.mul(.23).sub(.29)).mul(wave,tip,tip,.171,height)
    const step=vec3(off.x.mul(1.82),-.67,off.z.mul(1.82)).mul(crush).sub(vec3(0,tip.mul(height,fade),0))
    return position.add(localDrift(m,drift.add(step)))
   })
  })()
 }
 return material
}
