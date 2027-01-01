import {BufferAttribute,BufferGeometry,Vector3} from 'three'
import {seeded} from '../shared/rules.js'

// Toe pads from the close skin, in bind pose. Allow for the part
// of the pad that moves with the shin when it takes the weight.
export const pads={
 ff1:[-.035,.002,-.196],'ff-1':[.047,.009,-.178],
 bf1:[-.036,.039,.125],'bf-1':[.083,.047,.135]
}

// At ten times life size even the short guard hairs stand out against
// the water. Scatter by triangle area, or all the hair ends up around
// the ears. Each wet lock lies back and down along the undercoat.
export async function millCoat(skin,next=requestAnimationFrame){
 const {position:p,normal:n,uv}=skin.attributes,idx=skin.index.array
 const random=seeded(663),cap=Math.min(12000,Math.floor((65535-p.count)/3))
 const a=new Vector3(),b=new Vector3(),c=new Vector3(),centre=new Vector3()
 const out=new Vector3(),along=new Vector3(),across=new Vector3()
 const geo=new BufferGeometry(),pos=new Float32Array(cap*9),roots=new Uint16Array(cap)
 const tips=new Int8Array(cap*4),tex=new Uint16Array(cap*2)
 let count=0,start=performance.now()
 for(let i=0;i<idx.length;i+=3){
  if(i%384===0&&performance.now()-start>1.3){
   await new Promise(next)
   start=performance.now()
  }
  const u=idx[i],v=idx[i+1],w=idx[i+2]
  a.fromBufferAttribute(p,u);b.fromBufferAttribute(p,v).sub(a);c.fromBufferAttribute(p,w).sub(a)
  const area=out.crossVectors(b,c).length()*.5
  for(let j=Math.floor(area*16200+random());j>0&&count<cap;j--){
   const f=Math.sqrt(random()),g=f*random(),h=f-g
   centre.copy(a).addScaledVector(b,h).addScaledVector(c,g)
   const {x,y,z}=centre
   // Leave the paddle, feet, lips and the dark skin at the eyes bare.
   if(y<.087||z>.235&&y<.178||z<-.295||z<-.216&&z>-.269&&Math.abs(y-.281)<.018&&Math.abs(x)>.052)continue
   const interp=(attr,k)=>attr.getComponent(u,k)*(1-f)+attr.getComponent(v,k)*h+attr.getComponent(w,k)*g
   out.set(interp(n,0),interp(n,1),interp(n,2)).normalize()
   if(out.y<-.64)continue
   along.set(x*.95+.19*(random()-.5),-.46+.24*(random()-.5),1)
   along.addScaledVector(out,-out.dot(along)).normalize()
   across.crossVectors(along,out).normalize()
   const neck=Math.exp(-120*(z+.115)**2)
   const len=(.012+.013*neck)*(.55+.55*random())*(z<-.18?.54:1)
   const width=.00135+random()*.0019
   centre.addScaledVector(out,-.00064).addScaledVector(across,-width*.5)
   centre.toArray(pos,count*9)
   centre.addScaledVector(across,width).toArray(pos,count*9+3)
   centre.addScaledVector(across,-width*.5).addScaledVector(along,len).addScaledVector(out,len*(.27+random()*.32)).toArray(pos,count*9+6)
   roots[count]=1-f>Math.max(g,h)?u:h>g?v:w
   tex[count*2]=65535*interp(uv,0);tex[count*2+1]=65535*interp(uv,1)
   out.addScaledVector(along,.16).addScaledVector(across,(random()-.5)*.46).normalize().multiplyScalar(127).toArray(tips,count*4)
   count++
  }
 }
 const corners=new Uint16Array(idx.length+count*3)
 corners.set(idx)
 for(let i=0;i<count*3;i++)corners[idx.length+i]=p.count+i
 geo.setIndex(new BufferAttribute(corners,1))
 // All three vertices follow the same bones, so a turn of the head
 // cannot stretch a lock through the neck or tear open an atlas seam.
 for(const [key,attr] of Object.entries(skin.attributes)){
  await new Promise(next)
  const w=attr.itemSize,src=attr.array,arr=new src.constructor(src.length+count*3*w)
  arr.set(src)
  if(key==='position')arr.set(pos.subarray(0,count*9),src.length)
  else for(let i=0,j=src.length;i<count;i++)for(let r=0;r<3;r++)for(let k=0;k<w;k++)
   arr[j++]=key==='normal'?tips[i*4+k]:key==='uv'?tex[i*2+k]:src[roots[i]*w+k]
  geo.setAttribute(key,new BufferAttribute(arr,w,attr.normalized))
 }
 geo.boundingSphere=skin.boundingSphere
 return geo
}
