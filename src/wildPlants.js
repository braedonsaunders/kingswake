import {exposure,meadow} from './seasonView.js'
import * as T from 'three'
import {Fn,uniform,smoothstep,vec2,vec3,vec4,faceDirection} from 'three/tsl'
import {grassDye} from './foliage.js'
import {gust,parted,moving,matrix,localDrift,gone,whim,live} from './webgpu/land.js'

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
 const frost=uniform(exposure().value),dye=grassDye(live(meadow)),heading=uniform(clock.heading.value),walk=uniform(clock.walk.value)
 material.kw={key:'blades',colour:({colour})=>colour.mul(dye),bump:({normal})=>normal.mul(faceDirection),
  place:({position,matrix:pose})=>Fn(()=>{
   const m=pose??matrix(),root=m.element(3).xyz,at=m.mul(vec4(position,1)).xyz
   const tip=position.y.max(0),height=m.element(1).xyz.length(),off=root.sub(eye)
   const foot=smoothstep(1.85,2.5,off.y.abs()).oneMinus()
   const crush=smoothstep(.015,.75,off.xz.dot(off.xz)).oneMinus().mul(foot,tip,height.min(1))
   const fade=gone(whim(root.xz),range.mul(.38),range.mul(.94),range.mul(.18),off.xz.length())
   const push=parted(root.xz,tip.mul(height,2),eye,walk).mul(.42,foot)
   return moving(clock.time,t=>{
    const ripple=at.xz.dot(vec2(2.4,.92)).sub(t.mul(3.57)).add(at.y.mul(1.91)).sin()
    const wave=gust(root.xz,t).mul(.88).add(.12).mul(ripple.mul(.33).add(.73))
    const bend=heading.add(vec2(heading.y,heading.x.negate()).mul(.23,ripple)).mul(wave,tip,tip,.23,height).add(push)
    const buried=smoothstep(.08,.87,frost.z).mul(whim(root.xz).greaterThan(.88).select(.52,.96))
    const down=tip.mul(height,buried)
    const swept=bend.add(heading.mul(down,tip,.57))
    const drift=vec3(swept.x,wave.pow2().mul(-.02,tip,height).sub(down),swept.y)
    const step=vec3(off.x.mul(1.82),-.67,off.z.mul(1.82)).mul(crush).sub(vec3(0,tip.mul(height,fade),0))
    return position.add(localDrift(m,drift.add(step)))
   })
  })()
 }
 return material
}
