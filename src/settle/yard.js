import * as T from 'three'
import {noise} from '../webgpu/lightField.js'
import {field} from '../../shared/field.js'

const {abs,min,max}=Math
const fade=x=>x<=0?0:x>=1?1:x*x*(3-2*x)

// Let the track beneath the painted lime, cinders or crushed stone show
// through. The irregular fringe is in metres, whatever the canvas size.
export function yardApron(ground,w,d,dx=0,dz=0,dy=0){
 const nx=Math.ceil(w),nz=Math.ceil(d),row=nx+1
 const g=new T.PlaneGeometry(w,d,nx,nz)
 g.rotateX(-Math.PI/2)
 const p=g.attributes.position,colours=new Float32Array(p.count*4)
 for(let i=0;i<p.count;i++){
  const x=p.getX(i)+dx,z=p.getZ(i)+dz
  p.setXYZ(i,x,ground(x,z)+dy+.042,z)
 }
 // Two-metre faces span the entire roadside ditch. Follow its shoulders
 // on a finer grid and thin the gravel over banks too steep to hold it.
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),z=p.getZ(i)
  const edge=min(w*.5-abs(x-dx),d*.5-abs(z-dz))
  const bed=field(x*.28,z*.28),grit=field(x*.83+16,z*.87)
  const slope=edge>.1?max(abs(p.getY(i+1)-p.getY(i-1)),abs(p.getY(i+row)-p.getY(i-row))):0
  const fringe=fade((edge-.95-bed*2.1+grit)/(3.8+bed*2.5))
  const cover=fringe*(1-fade((slope-.34)/.62))
  const light=.78+.17*bed+.13*grit
  colours.set([light,light,light,cover*(.38+.32*grit+.2*bed)],i*4)
 }
 g.setAttribute('color',new T.BufferAttribute(colours,4))
 g.computeVertexNormals()
 return g
}

export function yardMaterial(options){
 const mat=new T.MeshStandardMaterial({...options,transparent:true,depthWrite:false,vertexColors:true})
 mat.userData.paving=true
 mat.kw={key:'yard gravel',cut:({alpha,uv})=>{
  const grain=noise.sample(uv.mul(8.7))
  return alpha.mul(grain.r.mul(.9).add(grain.g.mul(.77),grain.a.mul(.46))).min(1)
 }}
 return mat
}

// A faint compressed track, with darker runs wherever the wheels
// broke through the crust. Leave each painter's path and gauge intact.
export function wheelRut(ctx,side){
 ctx.save()
 ctx.globalAlpha=.34
 ctx.stroke()
 ctx.globalAlpha=.56
 ctx.lineWidth*=.64
 ctx.setLineDash([12,16,49,27,3,8,23,42,57,9,7,17,26,31,61,20,9,5])
 ctx.lineDashOffset=side*115+ctx.lineWidth*11
 ctx.stroke()
 ctx.restore()
}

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
