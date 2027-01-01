// A projection along the two banks of the Cut. The survey stays intact.
// The narrow root is dark, the broken lips catch the sun, and the
// hottest part of the coal lies behind the remaining flakes of lichen.
import {Vector4} from 'three/webgpu'
import {If,uniform,vec2,vec3,abs,atan,cos,sin,dot,smoothstep,min,max,mix} from 'three/tsl'
export const seals=uniform(new Vector4(-1,0,0,0))

export function engrave(p,rock,normal,rough,grain,light){
 light.assign(vec3(0))
 If(seals.w.greaterThan(0).and(abs(p.y.sub(2.13)).lessThan(1.4)),()=>{
  const d=p.xz.sub(vec2(-35503,4879)),along=dot(d,vec2(.9112,.4119)).sub(11)
  const across=dot(d,vec2(-.4119,.9112)).sub(2),i=along.div(9).round().toVar()
  const side=i.mod(3).equal(1).select(1,-1)
  const x=along.sub(i.mul(9)),y=p.y.sub(2.13)
  If(i.greaterThanEqual(0).and(i.lessThan(7)).and(x.abs().lessThan(1.4)).and(across.mul(side).greaterThan(0)).and(across.abs().lessThan(15)),()=>{
   const q=vec2(x,y).toVar(),r=q.length(),a=atan(x,y.negate())
   const ray=a.div(.72).round().clamp(-3,3).mul(.72)
   const axis=vec2(sin(ray),cos(ray).negate())
   const cut=q.sub(axis.mul(dot(q,axis).clamp(.56,1.19))).length()
   const stem=vec2(x,y.sub(y.clamp(-.2,1.43))).length()
   const ring=max(abs(r.sub(.89)),abs(a).sub(2.84))
   const line=min(min(stem,cut),ring)
   const chip=grain.r.sub(grain.g).mul(.045).add(sin(x.mul(67).add(y.mul(49))).mul(.004))
   const dist=line.add(chip).toVar()
   const bare=smoothstep(.62,.78,grain.b.mul(.68).add(grain.g.mul(.32))).oneMinus()
   const bed=smoothstep(.009,.065,dist).oneMinus().mul(bare).toVar()
   // Gradient in the projection plane, resolved in the tangent of this face.
   const v=q.sub(axis.mul(dot(q,axis).clamp(.56,1.19)))
   const radial=q.div(r.max(.001)).mul(r.sub(.89).sign())
   const grad=stem.lessThanEqual(min(cut,ring)).select(vec2(x.sign(),0),cut.lessThan(ring).select(v.div(cut.max(.001)),radial))
   const bevel=vec3(grad.x.mul(.9112),grad.y,grad.x.mul(.4119))
   const slope=bevel.sub(normal.mul(normal.dot(bevel)))
   normal.assign(normal.sub(slope.mul(bed,bed.oneMinus(),4.8)).normalize())
   rough.assign(mix(rough,.91,bed))
   rock.mulAssign(bed.mul(.82).oneMinus())
   const rise=smoothstep(0,1.55,seals.x.sub(1,i.negate().add(6).mul(.85)))
   const power=seals.x.lessThan(0).select(seals.z,rise.mul(seals.y))
   const seam=smoothstep(.002,.024,dist).oneMinus().mul(1.62)
   const glow=dist.abs().mul(-11).exp().mul(.37)
   const hue=i.equal(6).select(vec3(.49,2.55,4),vec3(4,1.21,.17))
   light.assign(hue.mul(seam.add(glow),power,bare,grain.g.mul(.84).add(.46)))
  })
 })
}
