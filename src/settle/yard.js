import * as T from 'three'
const {abs}=Math
const fade=x=>x<=0?0:x>=1?1:x*x*(3-2*x)

// Only a low patch holds rainwater. A flat circle cuts a straight line
// through the bank and hangs above the yard on the downhill side.
export function yardPool(ground,x,z,w,d,angle,dy=0){
 const sides=17,rings=4
 const g=new T.RingGeometry(0,.5,sides,rings)
 g.scale(w,d,1).rotateX(-Math.PI/2).rotateY(angle)
 const p=g.attributes.position,wet=new Float32Array(p.count*4)
 const level=ground(x,z)
 for(let i=0;i<p.count;i++){
  const u=p.getX(i)+x,v=p.getZ(i)+z,y=ground(u,v)
  const a=fade(1-abs(y-level)*14)*(1-Math.floor(i/(sides+1))/rings)
  wet.set([1,1,1,a],i*4)
  p.setXYZ(i,u,y+dy+.056,v)
 }
 g.setAttribute('color',new T.BufferAttribute(wet,4))
 return g
}
