import {vec3,dot,mix} from 'three/tsl'

// The cloth and the echoes use the same lattice, with different hashes.
export function fleck(p,cloth=false){
 const corner=(x,y,z)=>{
  const a=p.floor().add(vec3(x,y,z)).mul(cloth?vec3(.1031,.103,.0973):.1031).fract()
  const b=a.add(dot(a,(cloth?a.yxz:a.yzx).add(33.33)))
  return b.x.add(b.y).mul(b.z).fract()
 }
 const f=p.fract(),k=f.mul(f,f.mul(-2).add(3))
 const line=(y,z)=>mix(corner(0,y,z),corner(1,y,z),k.x)
 const plane=z=>mix(line(0,z),line(1,z),k.y)
 return mix(plane(0),plane(1),k.z)
}
