// Photograph the closest level before the stage adds wind and distance fade.
// The normal sheet stores directions, so it bypasses the colour transform.
import {MeshBasicNodeMaterial,DoubleSide} from 'three/webgpu'
import {attribute,mix,normalView,normalGeometry,positionGeometry,smoothstep,texture,vec3} from 'three/tsl'

export function portrait(map,leaves,pass,depth=1,scale=1){
 const m=new MeshBasicNodeMaterial({side:DoubleSide})
 const sample=texture(map),p=positionGeometry,h=p.y,r=p.xz.length()
 if(leaves){m.opacityNode=sample.a;m.alphaTest=.42}
 if(pass==='normal'){
  const n=normalView.normalize()
  const face=leaves?n:n.z.lessThan(0).select(n.negate(),n)
  m.colorNode=face.add(vec3(0,0,.25)).normalize().mul(.5).add(.5)
 }else{
  const shade=pass==='crown'
   ?mix(.8,1.08,smoothstep(.3,3.3,r.add(h.sub(9).max(0).mul(.42)))).mul(mix(.74,1.05,smoothstep(1.5,13,h))).mul(.92)
   :normalGeometry.normalize().y.mul(.34).add(.7).mul(mix(.86,1.1,smoothstep(.2,3.4,r.mul(scale)))).mul(depth)
  m.colorNode=sample.rgb.mul(attribute('color','vec3')).mul(shade)
 }
 return m
}
