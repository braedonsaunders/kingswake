import {Fn,If,vec2,vec3,float,smoothstep as step,mix,max,min,exp,atan} from 'three/tsl'

// Keep the noise functions out of line. One patch of fur can ask for forty samples.
const field=(name,type,fn)=>Fn(([p])=>fn(p)).setLayout({name,type:'float',inputs:[{name:'p',type}]})
const fleck=field('folkFleck','vec3',p=>{
 const v=p.mul(vec3(.1031,.103,.0973)).fract()
 const q=v.add(v.dot(v.yxz.add(33.33)))
 return q.x.add(q.y).mul(q.z).fract()
})
const grain=(p,volume)=>{
 const i=p.floor(),a=p.fract(),f=a.mul(a,a.mul(-2).add(3))
 const pair=(y,z)=>mix(fleck(i.add(vec3(0,y,z))),fleck(i.add(vec3(1,y,z))),f.x)
 const layer=z=>mix(pair(0,z),pair(1,z),f.y)
 return volume?mix(layer(0),layer(1),f.z):layer(0)
}
export const mottle=field('folkMottle','vec3',p=>grain(p,true))
export const grit=field('folkGrit','vec2',p=>grain(vec3(p,1),false))
const sq=x=>x.mul(x),dip=x=>exp(sq(x).negate())
const height=(name,type,fn)=>Fn(([k,p])=>{
 const h=float(0).toVar()
 fn(k,p,h)
 return h
}).setLayout({name,type:'float',inputs:[{name:'k',type:'float'},{name:'p',type}]})

// One thread over the other. Height here is measured in threads.
const thread=height('folkThread','vec2',(w,q,h)=>{
 If(w.equal(1).or(w.equal(4)),()=>{
  const c=q.floor(),o=c.x.add(c.y).mod(2)
  const a=vec2(fleck(vec3(c.x,c.y.mul(.2).floor(),3)),fleck(vec3(c.x.mul(.2).floor(),c.y,7)))
  const b=q.fract().sub(.5).mul(2.9).cos().mul(vec2(mix(.55,1,o),mix(1,.55,o)),a.mul(.36).add(.82))
  h.assign(max(b.x,b.y))
 }).ElseIf(w.equal(3),()=>{
  h.assign(q.x.add(q.y).mul(.5).fract().sub(.5).mul(6.283).cos().mul(.5).add(.5))
 }).ElseIf(w.equal(5),()=>{
  const a=q.x.fract().sub(.5).abs(),y=q.y.mul(1.25).add(a.mul(1.7)).fract()
  h.assign(sq(a.sub(.25).mul(4)).oneMinus().max(0).mul(y.mul(3.1416).sin().mul(.55).add(.45)))
 }).ElseIf(w.equal(7),()=>{
  // Rings, each through four others.
  for(let i=0;i<2;i++){
   const f=q.add(i*.5).fract().sub(.5)
   h.assign(max(h,step(.05,.17,f.mul(vec2(1,1.12)).length().sub(.4).abs()).oneMinus().mul(i?f.x.lessThan(0).select(.86,.56):1)))
  }
 }).ElseIf(w.equal(8),()=>{
  const f=q.x.add(q.y.mul(1.7).sin().mul(.03)).fract().sub(.5).abs().mul(2)
  h.assign(f.mul(f,f,.985).oneMinus().max(0).sqrt().mul(.9).add(grit(q.mul(vec2(9,5))).mul(.1)).sub(f.pow(6).mul(.12,q.y.mul(34).sin())))
 }).ElseIf(w.equal(9),()=>{
  const lean=grit(q.mul(vec2(.11,.07))).mul(4).add(grit(q.mul(vec2(.4,.13)).add(7)).mul(1.1))
  const lock=(x,l,y,d)=>grit(vec2(q.x.mul(x).add(lean.mul(l)),q.y.mul(y).add(d)))
  h.assign(step(.12,.88,lock(.62,1,.17,0).mul(.5).add(lock(1.7,1.7,.3,4).mul(.32),lock(4.4,2.6,.55,9).mul(.18))))
 }).Else(()=>{h.assign(grit(q).mul(.65).add(grit(q.mul(2.3).add(5)).mul(.35)))})
})

// How a plain garment falls, in metres.
const fall=height('folkFall','vec3',(k,p,h)=>{
 const n=p.xz.div(p.xz.length().add(.0001)),x=p.x.abs(),y=p.y
 If(k.equal(1),()=>{
  const arm=step(.17,.25,x),w=mottle(p.mul(7)).mul(1.7)
  const fold=q=>mottle(q).add(mottle(q.mul(2.3).add(9)).mul(.3))
  h.assign(mix(fold(vec3(n.x.mul(6).add(w),y.mul(4.6),n.y.mul(6))),fold(vec3(x.sub(y).mul(6).add(w),x.add(y).mul(17),p.z.mul(17))),arm).mul(.0036))
 }).ElseIf(k.equal(2),()=>{
  const f=atan(p.x,p.z.negate()).mul(4.4).add(.5).fract().sub(.5).abs()
  h.assign(dip(f.div(.024)).mul(-.0013).sub(dip(f.sub(.17).div(.02)).mul(.0008)))
 }).ElseIf(k.equal(3).or(k.equal(4)),()=>{
  const w=mottle(vec3(n.mul(3),y.mul(2))).mul(1.6),low=step(.12,-.45,y),a=n.mul(k.equal(3).select(13,7))
  h.assign(mottle(vec3(a.x.add(w),y.mul(1.3),a.y)).mul(k.equal(3).select(.012,.006),low.mul(.65).add(.35)).add(mottle(vec3(a.x.mul(2.4),y.mul(2.1),a.y.mul(2.4))).mul(.0025)))
  If(k.equal(4),()=>{h.subAssign(dip(p.x.div(.004)).add(dip(y.add(.2).div(.004)),dip(y.add(.46).div(.004))).mul(.0011))})
 }).Else(()=>{
  const w=mottle(p.mul(8)).mul(1.6),bend=dip(y.add(.42).div(.11)).add(dip(y.sub(.02).div(.09)))
  const q=mix(vec3(p.x.mul(24).add(w),y.mul(7),p.z.mul(24)),vec3(p.x.mul(13),y.mul(34).add(w.mul(2),p.x.mul(9)),p.z.mul(13)),bend.saturate())
  h.assign(mottle(q).mul(.0052).add(mottle(q.mul(2.2).add(4)).mul(.002)))
 })
})

export function detail({rgb,rise,tilt},p,uv,of,hem){
 const w=of.y,k=of.w,far=p.fwidth().length()
 If(k.greaterThan(0).and(far.lessThan(.03)),()=>{
  const h=fall(k,p),seen=step(.012,.03,far).oneMinus()
  rise.assign(h.mul(seen))
  If(k.equal(1).and(far.lessThan(.009)),()=>{
   const x=p.x.abs(),a=p.y.add(x.mul(.39)),ripple=grit(p.xy.mul(22)).mul(.008)
   const elbow=dip(a.sub(.51).div(.071)).mul(step(.18,.25,x))
   const waist=dip(p.y.sub(.035).div(.063)).mul(step(.24,.15,x))
   const fold=a.add(ripple).mul(177).sin().mul(elbow).add(p.y.add(ripple,x.mul(.12)).mul(139).sin().mul(waist))
   const close=step(.009,.003,far)
   rise.addAssign(fold.mul(.0019,close))
   rgb.mulAssign(fold.mul(.086,close).add(1))
  })
  const deep=k.equal(1).select(h.mul(.55/.0047).add(.45),k.equal(3).select(h.div(.0145),k.equal(4).select(h.div(.0085),k.equal(5).select(h.div(.0072),h.div(.0021).add(1)))))
  rgb.mulAssign(mix(1,deep.saturate().mul(.52).add(.7),seen))
 })
 // Crossed cords between two rows of eyelets.
 If(k.equal(2).and(p.z.lessThan(0)).and(far.lessThan(.02)),()=>{
  const q=p.xy.div(vec2(.017,.034)),u=q.x.abs(),px=far.div(.017),gap=step(float(.62).sub(px),px.add(.62),u).oneMinus()
  const y=q.y.fract().sub(.5),zig=y.abs().mul(4).sub(1).mul(.95),cord=min(q.x.sub(zig).abs(),q.x.add(zig).abs())
  const on=step(px.mul(-.4).add(.13),px.mul(.4).add(.2),cord).oneMinus().mul(u.lessThanEqual(1.02).select(1,0))
  const hole=step(.13,px.add(.2),vec2(u.sub(.95),y.mul(2).sub(y.sign())).length()).oneMinus().mul(on.oneMinus())
  rgb.assign(mix(rgb,vec3(.5,.44,.33).mul(.55),gap.mul(.9)).mul(hole.mul(.65).oneMinus()))
  rgb.assign(mix(rgb,vec3(.46,.37,.23).mul(step(.05,.17,cord).mul(.4).oneMinus()),on))
  rise.addAssign(on.mul(.0022).sub(gap.mul(.0016)))
 })
 const d=hem.mul(.04),wide=d.fwidth().max(1e-6),seen=step(.0016,.005,wide).oneMinus()
 If(seen.greaterThan(.01).and(w.lessThan(7)).and(d.lessThan(.03)),()=>{
  const at=w.equal(6).select(.0035,w.equal(5).select(.02,.0085)),seam=dip(d.sub(at).div(wide.mul(.8).max(.0011)))
  const stitch=uv.x.add(uv.y).mul(of.z,1380).sin().mul(.5).add(.5)
  rise.addAssign(seam.mul(stitch,.00045,seen))
  rgb.assign(mix(rgb,vec3(.48,.38,.26),seen.mul(stitch,seam,.24)))
  rise.addAssign(step(0,.0022,d).mul(.0011,step(at.sub(.001),at.add(.0012),d).oneMinus()).sub(seam.mul(.0006)).mul(seen))
  rgb.mulAssign(seen.mul(seam.mul(.34).add(step(0,wide.max(.0016),d).oneMinus().mul(.2))).oneMinus())
 })
 const pick=(pairs,other)=>pairs.reduce((v,[i,a])=>w.equal(i).select(a,v),float(other))
 const thick=pick([[1,.0011],[2,.0016],[3,.0019],[4,.0024],[5,.0058],[7,.0105],[8,.05],[9,.0075]],.0035)
 const out=p.dFdx().cross(p.dFdy()).abs(),q=w.greaterThan(6).and(of.x.greaterThanEqual(0)).select(vec2(out.x.greaterThan(out.z).select(p.z,p.x),p.y),uv.mul(of.z)).div(thick)
 const near=step(.22,.62,max(q.dFdx().length(),q.dFdy().length())).oneMinus()
 If(near.greaterThan(.01).and(w.greaterThan(0)),()=>{
  const h=thread(w,q),g=vec2(thread(w,q.add(vec2(.18,0))),thread(w,q.add(vec2(0,.18)))).sub(h)
  const deep=pick([[5,.55],[4,.42],[6,.2],[7,.5],[8,.8],[9,.6]],.3)
  tilt.subAssign(g.mul(.5/.18,deep,near))
  const shade=w.equal(7).select(h.mul(.95).add(.34),w.equal(9).select(h.mul(1.15).add(.42),h.mul(.42).add(w.equal(8).select(.62,.72))))
  rgb.mulAssign(mix(1,shade,near.mul(w.equal(6).select(.35,w.greaterThan(6).select(1,.8)))))
 })
}
