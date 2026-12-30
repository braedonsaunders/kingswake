import {Fn,If,Loop,Break,float,vec2,vec3,vec4,min,smoothstep} from 'three/tsl'

// Last frame's colour, depth and transform come from the history pass.
// The ray and the transform are eye relative. WebGPU stores row zero at
// the top, while the projected ray still counts from the bottom.
export function echoTrace({echo,echoDepth,echoFrom,echoClip,echoReady,echoShift},steps){
 const project=p=>p.xy.mul(vec2(.5,-.5)).add(.5)
 function gap(p){
  const z=echoDepth.sample(project(p)).level(0).r
  const [n,f]=[echoClip.x,echoClip.y]
  const depth=z.lessThan(.02).select(1e5,n.mul(f).div(f.sub(z.mul(f.sub(n)))))
  return p.z.reciprocal().sub(depth)
 }
 return Fn(([from,way,jitter])=>{
  const result=vec4(0).toVar()
  If(echoReady.greaterThanEqual(.5),()=>{
   const a=echoFrom.mul(vec4(from,1)),b=echoFrom.mul(vec4(way,0))
   const reach=b.w.lessThan(0).select(a.w.sub(.3).div(b.w.negate()).min(160),160)
   const c=a.add(b.mul(reach)),p=vec3(a.xy,1).div(a.w),q=vec3(c.xy,1).div(c.w),d=q.sub(p)
   const side=d.xy.sign(),room=side.sub(p.xy).div(d.xy.add(side.mul(1e-6)))
   const end=min(room.x,room.y).min(1)
   If(end.greaterThan(0),()=>{
    const near=float(0).toVar(),far=float(-1).toVar()
    Loop(steps,({i})=>{
     const f=float(i).add(jitter).div(steps),s=end.mul(f,f.mul(.55).add(.45)),r=p.add(d.mul(s)),g=gap(r)
     If(g.greaterThan(0),()=>{
      If(g.lessThan(float(.22).div(r.z).add(.6)),()=>{far.assign(s);Break()})
     }).Else(()=>{near.assign(s)})
    })
    If(far.greaterThanEqual(0),()=>{
     Loop(4,()=>{
      const s=near.add(far).mul(.5).toVar()
      If(gap(p.add(d.mul(s))).greaterThan(0),()=>{far.assign(s)}).Else(()=>{near.assign(s)})
     })
     const hit=p.add(d.mul(far)),uv=project(hit),rim=min(uv,uv.oneMinus())
     const trust=smoothstep(0,.06,rim.x).mul(smoothstep(0,.05,rim.y),smoothstep(.8,1,far).oneMinus())
     const up=way.y.mul(reach,far,q.z).div(hit.z),clear=from.dot(from).mul(6e-5).add(.02)
     result.assign(vec4(echo.sample(uv.sub(echoShift)).level(0).rgb.min(24),trust.mul(smoothstep(clear.mul(.4),clear,up))))
    })
   })
  })
  return result
 })
}
