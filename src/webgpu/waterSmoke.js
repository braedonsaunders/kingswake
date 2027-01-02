import * as T from 'three/webgpu'
import {screenUV,instanceIndex,cameraWorldMatrix,cameraViewMatrix,cameraProjectionMatrix,positionLocal,positionPrevious,positionGeometry,mat2,vec2,mat3,attribute,select,texture,uniform,varying,varyingProperty,Fn,vec4,step,vec3,If,mix,smoothstep,dot,floor,mod,sqrt,max,sub,mul,add,clamp,abs,atan,sin,div,Discard,uv,fract,exp,pow} from 'three/tsl'
import {noise as grainMap,row} from '../light.js'
import {lightData} from './lightField.js'
import {painted} from './water.js'
import {smokeLight,smokeLamps} from './smokeLight.js'

// The two columns are the turned x and y axes.
function turn(a){
 return mat2(vec2(a.cos(),a.sin()),vec2(a.sin().negate(),a.cos()))
}

// The simulation streams the current positions. Remember those actually
// drawn so several simulation steps still produce one motion vector.
export function rememberPuffs(mesh,site){
 const old=new T.InstancedBufferAttribute(new Float32Array(site.array.length),4).setUsage(T.DynamicDrawUsage)
 mesh.geometry.setAttribute('before',old)
 mesh.onAfterRender=()=>{
  const count=mesh.geometry.instanceCount*4
  if(!count)return
  old.array.set(site.array.subarray(0,count))
  old.clearUpdateRanges();old.addUpdateRange(0,count);old.needsUpdate=true
 }
}

const card=(site,offset)=>site.xyz.add(mat3(cameraWorldMatrix).mul(offset))
function history(site,offset){
 const before=attribute('before','vec4')
 const here=card(site,offset.mul(site.w))
 const last=card(before,offset.mul(before.w))
 positionLocal.assign(here)
 positionPrevious.assign(select(before.w.greaterThan(0),last,here))
}

export function powder(map,close){
 const m=painted('Powder and spray',{transparent:true,depthWrite:false,
  blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor})
 const sheet=texture(map),near=uniform(close?1:0)
 const site=attribute('site','vec4'),look=attribute('look','vec4'),dye=attribute('dye','vec4'),tall=attribute('tall','float')
 const st=varying(positionGeometry.xy),vLook=varyingProperty('vec4'),vDye=varying(dye),world=varying(site.xyz)
 const sunward=varyingProperty('vec3'),above=varyingProperty('float'),thru=varyingProperty('float')
 m.vertexNode=Fn(()=>{
  const seed=look.y,u=look.z,kind=look.x
  const mv=cameraViewMatrix.mul(vec4(site.xyz,1)).toVar()
  const away=mv.z.negate().toVar()
  const angle=seed.mul(6.283).add(select(seed.greaterThan(.5),1,-1).mul(u,.9)).mul(step(kind,.5))
  const q=turn(angle).mul(positionGeometry.xy),vertical=mat3(cameraViewMatrix).mul(vec3(0,1,0))
  const side=vec3(1,0,0).toVar(),up=vec3(0,1,0).toVar()
  If(kind.greaterThan(.5).and(kind.lessThan(1.5)),()=>{
   up.assign(vertical)
   side.assign(up.cross(mv.xyz.negate().normalize()).normalize())
  })
  const offset=side.mul(q.x).add(up.mul(q.y,tall)).toVar()
  // A streak is a ribbon between two world points. The existing seed,
  // age and heat slots hold its length and direction instead.
  If(kind.greaterThan(3.5),()=>{
   const ray=mat3(cameraViewMatrix).mul(vec3(look.y,look.z,dye.w))
   const n=vec3(ray.y,ray.x.negate(),0).div(ray.xy.length().max(.00001))
   offset.assign(ray.mul(q.y,.5).div(site.w.max(.00001)).add(n.mul(q.x)))
  })
  const rise=offset.mul(site.w)
  history(site,offset)
  mv.xyz.addAssign(rise)
  above.assign(site.y.add(rise.dot(vertical)))
  const sun=mat3(cameraViewMatrix).mul(row(0).xyz)
  sunward.assign(vec3(turn(angle.negate()).mul(sun.xy),sun.z))
  thru.assign(mv.xyz.normalize().dot(sun).max(0).pow(5))
  // Thin about the eye, so a gunner can still find the mark.
  const far=mix(.2,1,smoothstep(3,15,away.sub(site.w.mul(.4)))).mul(smoothstep(.6,2.6,away),smoothstep(420,620,away).oneMinus())
  vLook.assign(vec4(look.xyz,look.w.mul(mix(far,smoothstep(.25,1.1,away),near))))
  return cameraProjectionMatrix.mul(mv)
 })()
 const paint=Fn(()=>{
  const kind=vLook.x.toVar(),seed=vLook.y.toVar(),u=vLook.z.toVar(),alpha=vLook.w.toVar()
  const c=vec4(0).toVar()
  const r2=dot(st,st).toVar()
  If(kind.lessThan(1.5),()=>{
   const cell=floor(seed.mul(3.999)).toVar()
   const at=st.mul(.485).add(.5).add(vec2(mod(cell,2),floor(cell.mul(.5)))).mul(.5).toVar()
   const s=sheet.sample(at).rgb.toVar()
   const grain=grainMap.sample(st.mul(.21).add(seed.mul(7)).add(vec2(0,u.mul(.13)))).g.toVar()
   const d=s.b.toVar()
   const n=vec3(s.rg.mul(2).sub(1),0).toVar()
   n.y.assign(n.y.negate())
   n.z.assign(sqrt(max(.04,sub(1,dot(n.xy,n.xy)))))
   If(kind.lessThan(.5),()=>{
    // Smoke is eaten away from its thin places as it ages.
    const gone=mix(.02,.72,u.mul(u,.4).add(u.mul(.6))).toVar()
    const a=smoothstep(gone,gone.add(.42).add(mul(.25,u)),d.mul(add(.72,mul(.56,grain)))).toVar()
    const lam=clamp(dot(n,sunward).mul(.62).add(.38),0,1).toVar()
    const rim=thru.mul(sub(1,a.mul(.75))).toVar()
    const light=smokeLight(lam.pow2(),rim).add(smokeLamps(world))
    const glow=vDye.a.mul(max(0,sub(1,u.mul(3.2)))).toVar()
    c.rgb.assign(vDye.rgb.mul(light).add(vec3(8.5,2.5,.42).mul(glow,glow).mul(add(.08,mul(1.3,d).mul(d))).mul(smoothstep(.12,.75,grain.add(mul(.3,glow))))))
    c.a.assign(a.mul(alpha))
    c.rgb.mulAssign(c.a)
   }).Else(()=>{
    // Water thrown up: a solid stem that breaks into beads from the top.
    const q=vec2(st.x,st.y.mul(.5).add(.5)).toVar()
    const shape=sub(1,smoothstep(add(.22,mul(.5,q.y).mul(add(.4,u))),add(.42,mul(.62,q.y).mul(add(.5,u))),abs(st.x))).mul(smoothstep(1,sub(.72,mul(.3,u)),q.y)).mul(smoothstep(0,.05,q.y)).toVar()
    const bead=grainMap.sample(vec2(st.x.mul(.34).add(seed.mul(3)),q.y.mul(.36).sub(u.mul(.22)).add(seed))).g.mul(.62).add(grainMap.sample(vec2(st.x.mul(.9).sub(seed),q.y.mul(.8).sub(u.mul(.5)))).r.mul(.5)).toVar()
    const gone=add(.18,mul(.62,u)).add(mul(.25,q.y).mul(u)).toVar()
    const a=shape.mul(smoothstep(gone,gone.add(.2),bead.mul(.7).add(d.mul(.35)))).toVar()
    const lam=clamp(dot(n,sunward).mul(.5).add(.5),0,1).toVar()
    c.rgb.assign(vec3(.95,.98,.98).mul(mul(.46,row(2).rgb).add(mul(.5,row(3).rgb)).add(row(1).rgb.mul(add(.1,mul(.4,lam).mul(lam)).add(mul(.45,thru))))))
    c.a.assign(a.mul(alpha))
    c.rgb.mulAssign(c.a)
   })
   c.mulAssign(smoothstep(-.12,add(.5,mul(.3,step(kind,.5))),above))
  }).ElseIf(kind.lessThan(2.5),()=>{
   // The flash at the muzzle: a white heart with ragged tongues.
   const a=atan(st.y,st.x).toVar(),r=sqrt(r2).toVar()
   const ray=add(.42,mul(.5,grainMap.sample(vec2(a.mul(.35).add(seed.mul(5)),seed)).g).mul(add(.6,mul(.4,sin(a.mul(7).add(seed.mul(40))))))).toVar()
   const f=smoothstep(ray,ray.mul(.15),r).mul(u.oneMinus()).mul(u.oneMinus()).toVar()
   c.assign(vec4(mix(vec3(3,.75,.09),vec3(9,6.2,3.1),smoothstep(.45,0,r)).mul(f,1.9),0).mul(alpha))
  }).ElseIf(kind.greaterThan(3.5),()=>{
   const thin=st.x.abs()
   const core=smoothstep(.04,.32,thin).oneMinus()
   const corona=thin.mul(-3.9).exp().mul(.42)
   c.assign(vec4(vDye.rgb.mul(core.add(corona),alpha),0))
  }).Else(()=>{
   c.assign(vec4(vDye.rgb.mul(max(0,div(.06,r2.add(.06)).sub(.057))).mul(alpha),0))
  })
  If(max(c.r,c.a).lessThan(.002),()=>{
   Discard()
  })
  return c
 })
 m.outputNode=paint()
 return m
}

export function chimney(){
 const m=painted('Dwarven forge smoke',{transparent:true,depthWrite:false})
 const helm=uniform(new T.Vector3(0,0,1)),density=uniform(0),nearFade=uniform(15)
 m.uniforms={helm,density,nearFade}
 const site=attribute('site','vec4'),habit=attribute('habit','vec3')
 // Only the direction is needed to shade the revolving cards in view space.
 const sun=uniform(new T.Vector3()).onRenderUpdate((frame,node)=>node.value.fromArray(lightData))
 const pilot=varyingProperty('float'),position=varying(site.xyz),radius=varying(site.w)
 const q=varyingProperty('vec2'),k=varying(habit),far=varyingProperty('float'),side=varyingProperty('float'),through=varyingProperty('float')
 m.vertexNode=Fn(()=>{
  const a=habit.y.mul(6.283).add(habit.x.mul(1.3))
  q.assign(turn(a).mul(uv().mul(2).sub(1)))
  const eye=cameraViewMatrix.mul(vec4(site.xyz,1)).toVar()
  const sunView=mat3(cameraViewMatrix).mul(sun)
  far.assign(eye.xyz.length())
  const id=instanceIndex.toFloat()
  pilot.assign(id.greaterThanEqual(helm.x).and(id.lessThan(helm.y)).select(helm.z,1))
  side.assign(dot(positionGeometry.xy,sunView.xy))
  through.assign(eye.xyz.normalize().dot(sunView).max(0).pow(4))
  history(site,positionGeometry.mul(2))
  eye.xy.addAssign(positionGeometry.xy.mul(site.w,2))
  return cameraProjectionMatrix.mul(eye)
 })()
 const h=Fn(([p_])=>{
  const p=fract(p_.mul(vec2(.1031,.1130))).toVar()
  p.addAssign(dot(p,p.yx.add(33.33)))
  return fract(p.x.add(p.y).mul(p.x))
 })
 const n=Fn(([p])=>{
  const i=floor(p).toVar(),f=fract(p).toVar()
  f.assign(f.mul(f).mul(sub(3,mul(2,f))))
  return mix(mix(h(i),h(i.add(vec2(1,0))),f.x),mix(h(i.add(vec2(0,1))),h(i.add(1)),f.x),f.y)
 })
 const paint=Fn(()=>{
  const r=dot(q,q).toVar()
  If(r.greaterThan(1),()=>{
   Discard()
  })
  const p=q.mul(2.1).add(k.y.mul(37)).toVar()
  const b=n(p).mul(.55).add(n(p.mul(2.3).add(k.x)).mul(.3)).add(n(p.mul(5.1)).mul(.15)).toVar()
  const alpha=smoothstep(0,1,r.add(b.sub(.5).mul(.72))).oneMinus()
  const near=smoothstep(2,nearFade,far.sub(radius.mul(.6)))
  const a=alpha.mul(smoothstep(.56,1,r).oneMinus(),k.z,near).toVar()
  const middle=screenUV.sub(.5).abs()
  const cover=mix(pilot,1,smoothstep(.14,.36,max(middle.x.mul(.85),middle.y)))
  a.mulAssign(a.oneMinus().mul(.32).add(1),cover)
  // Spread the same soot over a larger patch as we enter a puff.
  a.divAssign(radius.div(far.max(.1)).pow2().mul(3).add(1))
  a.mulAssign(exp(pow(density.mul(far,.55),2).negate()))
  If(a.lessThan(.004),()=>{
   Discard()
  })
  const shade=max(.08,mix(.18,.44,k.x).add(b.sub(.5).mul(.18)))
  const rim=through.mul(a.oneMinus().mul(.65).add(.35))
  const c=smokeLight(side.add(.5),rim).add(smokeLamps(position)).mul(shade)
  return vec4(c,a)
 })
 m.outputNode=paint()
 return m
}
