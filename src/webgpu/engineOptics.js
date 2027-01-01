import * as T from 'three/webgpu'
import {Fn,Loop,If,instanceIndex,positionGeometry,varying,varyingProperty,float,vec2,vec3,vec4,mat3,uniform,screenUV as st,screenSize,globalId,texture,storageTexture,
 output,velocity as motion,positionPrevious,positionLocal,modelViewMatrix,mrt,mix,min,max,clamp,abs,dot,cross,length,normalize,fract,floor,sign,sin,cos,acos,
 pow,smoothstep,exp,log,sqrt,ivec2,textureSize,screenCoordinate} from 'three/tsl'
import {heat,threshold,otherHour} from './spellMarks.js'
import {centreView} from './eyeSpace.js'
import {eyeContext,centred,instanced,nearPoint} from './eyeView.js'
import {airUniforms,shafts,calm,atmosphere} from './imageAir.js'
import {trackMotion,retrace} from './imageMotion.js'
import {dither as grain,worldBias} from './lightField.js'
import {sharedLight} from './light.js'
import {frameGraph} from './graph.js'

const HAND=.02
const sample=(t,q=st)=>t.sample(q).level(0)
const pixel=t=>vec2(1).div(vec2(textureSize(t)))
const luma=c=>dot(c,vec3(.2126,.7152,.0722))
// At ten metres silt has swallowed the contact shadow.
const contactRange=u=>u.under.greaterThan(.5).select(10,110)
const peak=c=>max(c.x,max(c.y,c.z))
const dither=(q,frame)=>fract(fract(dot(q.add(frame.mul(5.588238)),vec2(.06711056,.00583715))).mul(52.9829189))
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r}

// WebGPU measures y down the image. Search the horizon in eye space, where
// y is up. Depth is positive for the world and negative for the hands.
function contact(t,u,high,st,point,sky){
 const slices=high?3:2,steps=high?5:4,px=pixel(t),z=sample(t,st).r
 const hand=z.lessThan(0),inverse=hand.select(u.handInverse,u.inverse)
 const eye=(q,d)=>vec3(q.mul(2).sub(1).mul(inverse).mul(vec2(1,-1)),-1).mul(abs(d))
 const at=q=>{
  const d=sample(t,q).r
  return eye(q,d.mul(z).lessThan(0).select(1e4,d))
 }
 const p=eye(st,z),e=vec2(px.x,0),f=vec2(0,px.y)
 const r=at(st.add(e)).sub(p),l=p.sub(at(st.sub(e))),top=at(st.sub(f)).sub(p),b=p.sub(at(st.add(f)))
 const n=normalize(cross(abs(r.z).lessThan(abs(l.z)).select(r,l),abs(top.z).lessThan(abs(b.z)).select(top,b)))
 // Tighten the search at our feet without outlining passing figures.
 const close=u.day.mul(u.outside,u.under.oneMinus(),smoothstep(5,17,z).oneMinus())
 const ground=hand.select(0,close.mul(smoothstep(.32,.84,u.viewTo.mul(n).y)))
 const v=normalize(p.negate()),origin=p.add(n.mul(mix(.004,.0026,close).sub(ground.mul(.0013)),abs(z)))
 const radius=mix(hand.select(.11,mix(.55,2.4,smoothstep(2,40,z))),.38,ground)
 const reach=vec2(radius).div(inverse.mul(abs(z).mul(2)))
 const extent=reach.mul(min(1,max(reach.x,reach.y).reciprocal().mul(.24)))
 const turn=dither(point,u.frame),push=fract(turn.mul(7.77).add(.37))
 const open=float(0).toVar()
 const end=contactRange(u)
 If(z.lessThanEqual(end),()=>{
  Loop(slices,({i})=>{
   const a=float(i).add(turn).mul(Math.PI/slices),d=vec2(cos(a),sin(a)),dir=vec3(d,0)
   const ortho=dir.sub(v.mul(dot(dir,v))),axis=normalize(cross(ortho,v)),proj=n.sub(axis.mul(dot(n,axis)))
   const len=length(proj),cosN=clamp(dot(proj,v).div(max(len,.0001)),-1,1),tilt=sign(dot(ortho,proj)).mul(acos(cosN))
   const left=cos(tilt.sub(1.5708)),right=cos(tilt.add(1.5708)),h0=left.toVar(),h1=right.toVar()
   Loop({start:0,end:steps,name:'j'},({j})=>{
    const q=float(j).add(push).div(steps)
    const o=d.mul(vec2(1,-1)).mul(extent.mul(q.mul(q)).add(px.mul(1.2)))
    const horizon=(uv,base)=>{
     const delta=at(uv).sub(origin),distance=length(delta)
     return mix(base,dot(delta,v).div(max(distance,.0001)),smoothstep(.35,1,distance.div(radius)).oneMinus())
    }
    h0.assign(max(h0,horizon(st.sub(o),left)))
    h1.assign(max(h1,horizon(st.add(o),right)))
   })
   const arc=g=>cosN.add(g.mul(2).mul(sin(tilt))).sub(cos(g.mul(2).sub(tilt)))
   const g0=max(acos(clamp(h0,-1,1)).negate(),tilt.sub(1.5708)),g1=min(acos(clamp(h1,-1,1)),tilt.add(1.5708))
   open.addAssign(len.mul(.25).mul(arc(g0).add(arc(g1))))
  })
 })
 const cover=pow(clamp(open.div(slices),0,1),1.35).toVar()
 // What stands on this spot, seen from the open sky. The search above only
 // finds the crease; this is the soft patch round it.
 If(hand.not().and(z.lessThanEqual(end)),()=>{
  cover.mulAssign(sky.shade(u.viewTo.mul(p),u.viewTo.mul(n),turn.mul(6.2831853)))
 })
 return vec4(mix(cover.sub(ground.mul(.92,cover,cover,cover.oneMinus())),1,smoothstep(end.mul(60/110),end,z)))
}

// Performance has no horizon search and no frames to average. Read the surface
// from depth alone at half size, ask only the open sky, and turn the taps four
// ways across each block of four pixels for the grade to even out.
function skyOnly(depth,viewZ,u,sky){
 const size=vec2(textureSize(depth)),q=ivec2(screenCoordinate.xy),c=q.mul(2)
 const z=viewZ(depth.load(c).r),shade=float(1).toVar()
 // The hands are drawn in front of the world and stand on nothing.
 If(z.greaterThan(0).and(z.lessThan(40)),()=>{
  const at=(x,y)=>{const k=c.add(ivec2(x,y));return eye(vec2(k).add(.5).div(size),viewZ(depth.load(k).r),u)}
  const p=at(0,0),r=at(1,0).sub(p),l=p.sub(at(-1,0)),top=at(0,-1).sub(p),b=p.sub(at(0,1))
  const n=normalize(cross(abs(r.z).lessThan(abs(l.z)).select(r,l),abs(top.z).lessThan(abs(b.z)).select(top,b)))
  const f=fract(screenCoordinate.xy.mul(.5)),k=f.x.greaterThan(.5).select(1,0).add(f.y.greaterThan(.5).select(2,0))
  shade.assign(sky.shade(u.viewTo.mul(p),u.viewTo.mul(n),float(k).add(.37).mul(Math.PI/2),6))
 })
 return vec4(shade)
}

function soften(lin,source,st){
 const z=sample(lin,st).r,px=pixel(lin),sum=sample(source,st).r.toVar(),n=float(1).toVar()
 for(let j=0;j<8;j++){
  const a=j*.785398+.39,q=st.add(vec2(Math.cos(a),-Math.sin(a)).mul(px).mul(j%2?2.6:1.4))
  const w=max(0,abs(sample(lin,q).r.sub(z)).div(abs(z).mul(.045).add(.02)).oneMinus())
  sum.addAssign(sample(source,q).r.mul(w));n.addAssign(w)
 }
 return vec4(sum.div(n))
}

function eye(q,z,u){
 const inv=z.lessThan(0).select(u.handInverse,u.inverse)
 return vec3(q.mul(2).sub(1).mul(inv,vec2(1,-1)),-1).mul(abs(z))
}
function combine(image,lin,shade,z,raw,u,air,quality,motion,meter,st,point,size){
 const seen=sample(image,st),c=seen.rgb.toVar(),px=pixel(lin)
 If(heat.z.greaterThan(0).and(z.greaterThan(0)),()=>{
  const v=st.sub(heat.xy).div(heat.z).mul(vec2(1.7,1))
  const a=v.length()
  If(a.lessThan(1),()=>{
   const bend=sin(v.y.mul(23).add(heat.w)).add(sin(v.y.mul(57).add(heat.w.mul(1.4))))
   const q=st.add(px.mul(vec2(bend,sin(v.x.mul(28).sub(heat.w))),1.9,a.oneMinus()))
   c.assign(sample(image,q).rgb)
  })
 })
 // Intersect the eye ray with the missing window. A trunk on the near
 // side stays sharp. Only the evening on the far side can move.
 If(threshold.w.greaterThan(0).and(z.greaterThan(0)),()=>{
  const ray=u.viewTo.mul(eye(st,z,u)).toVar()
  const k=threshold.z.div(ray.z).toVar()
  If(k.greaterThan(0).and(k.lessThan(1)),()=>{
   const p=ray.xy.mul(k).sub(threshold.xy).toVar()
   const d=max(length(vec2(p.x,max(0,p.y.sub(1.59)))).sub(1.04),p.y.negate()).toVar()
   If(d.lessThan(.09),()=>{
    const t=threshold.w,wave=sin(p.y.mul(18).add(t.mul(2),sin(p.x.mul(5).sub(t)))).toVar()
    // Look through the arch at a closer stand of the same trees. Only
    // the boundary refracts. There is no coloured pane over the view.
    const edge=d.add(wave.mul(.013)),rim=smoothstep(.13,0,abs(edge))
    const shift=vec2(wave,cos(p.x.mul(15).sub(t.mul(1.6))))
    const delta=vec3(p.x,p.y.sub(1.31),0)
    const offset=vec2(dot(delta,u.viewTo.element(0)),dot(delta,u.viewTo.element(1)).negate()).div(u.inverse.mul(max(1,z.mul(k))))
    const q=st.sub(offset.mul(.094)).add(px.mul(shift,rim,4.5))
    const trees=sample(image,q).rgb.toVar()
    const sun=trees.mul(vec3(3.9,2.05,.79))
    // A pair of warm divided lights, visible only on the night side.
    const x=abs(abs(p.x.add(.43)).sub(.24)),y=p.y.sub(1.16).add(p.x.mul(.16))
    const arch=length(vec2(x,max(0,y.sub(.09))))
    const window=smoothstep(.135,.117,arch).mul(smoothstep(-.16,-.14,y))
    const panes=smoothstep(.006,.019,x).mul(smoothstep(.006,.019,abs(y)))
    const light=window.mul(panes,.83).add(smoothstep(.34,.03,length(vec2(x,y))).pow3().mul(.24))
    const night=trees.mul(vec3(.16,.22,.32)).add(vec3(2.11,1.04,.28).mul(light))
    const reed=p.x.mul(115).add(p.y.mul(17),sin(t.mul(1.7).add(p.x.mul(13)))).sin()
    const soil=sin(p.x.mul(7).add(.4)).mul(.102).add(.237,cos(p.x.mul(19)).mul(.071))
    const grass=soil.add(reed.mul(.091),sin(p.x.mul(71)).mul(.048))
    const low=smoothstep(grass.sub(.11),grass.add(.22),p.y)
    c.assign(mix(c,mix(night,sun,otherHour),smoothstep(.017,-.017,edge).mul(low)))
   })
  })
 })
 if(shade)If(z.lessThan(contactRange(u)).and(raw.lessThan(1)),()=>{
  const grid=st.div(px).sub(.5),f=fract(grid),base=floor(grid).add(.5).mul(px)
  const sum=float(0).toVar(),n=float(0).toVar()
  for(let j=0;j<4;j++){
   const o=vec2(j&1,j>>1),q=base.add(o.mul(px)),b=mix(f.oneMinus(),f,o)
   const w=b.x.mul(b.y).add(.02).div(abs(sample(lin,q).r.sub(z)).div(abs(z).mul(.06).add(.05)).add(.01))
   sum.addAssign(sample(shade,q).r.mul(w));n.addAssign(w)
  }
  const ao=sum.div(n),l=luma(c),tint=c.div(max(l,.0001))
  // Let less of the wood colour bleed into the narrow joint at a post.
  const spill=mix(.34,.19,u.day.mul(u.outside,u.under.oneMinus(),smoothstep(4,10,z).oneMinus()))
  const many=max(vec3(ao),tint.mul(ao.oneMinus(),spill).add(1).mul(ao))
  c.mulAssign(mix(many,vec3(1),smoothstep(.5,2.6,l).mul(.55)))
 })
 if(air)atmosphere(c,eye(st,z,u),z,raw,lin,air,u,quality,st,point,size)
 // Convert once per world pixel. At Quality, doing this in the resolve
 // would repeat the square root and colour transform about twenty times.
 const mask=seen.a.lessThanEqual(.3).select(-1,sample(motion,st).z)
 return vec4(pack(max(sound(c),0).mul(exposure(meter))),mask)
}

// One broken or endlessly bright sample must stay one sample. Left in the
// history it spreads through the filters until the whole picture is black.
const sound=c=>dot(c,vec3(1)).lessThan(6e4).select(c,vec3(0))
// Measure neighbourhoods in a bounded, perceptual YCoCg. Use the
// same exposure for both frames, even across a change of the meter.
const exposure=meter=>max(.75,sample(meter,vec2(.5)).r)
function pack(colour){
 const c=sqrt(max(colour,0).div(peak(colour).add(1)))
 return vec3(dot(c,vec3(.25,.5,.25)),c.r.sub(c.b).mul(.5),dot(c,vec3(-.25,.5,-.25)))
}
function unpack(y){
 const c=clamp(vec3(y.x.add(y.y).sub(y.z),y.x.add(y.z),y.x.sub(y.y).sub(y.z)),0,.999).pow2()
 return c.div(peak(c).oneMinus())
}

// Transparency and cutouts can change independently of the surface
// that supplied their depth. Carry coverage beside the motion vector.
const reaction=Fn(({material:m})=>{
 if(m.defines?.KW_LEAF||m.alphaTest>0)return float(.32)
 if(m.transparent)return m.blending===T.AdditiveBlending?float(1):output.a.clamp(.12,.82)
 return float(0)
})

// Five-tap Catmull-Rom keeps detail in motion without a full 4 by 4 filter.
function before(t,q,screenSize){
 const p=q.mul(screenSize),c=floor(p.sub(.5)).add(.5),f=p.sub(c)
 const w0=f.mul(f.mul(f.mul(-.5).add(1)).sub(.5)),w1=f.mul(f).mul(f.mul(1.5).sub(2.5)).add(1)
 const w2=f.mul(f.mul(f.mul(-1.5).add(2)).add(.5)),w3=f.mul(f).mul(f.mul(.5).sub(.5))
 const w=w1.add(w2),mid=c.add(w2.div(w)).div(screenSize),a=c.sub(1).div(screenSize),b=c.add(2).div(screenSize)
 const centre=sample(t,mid).toVar(),tap=(uv,k)=>vec4(sample(t,uv).rgb,1).mul(k)
 const s=tap(vec2(mid.x,a.y),w.x.mul(w0.y)).add(tap(vec2(a.x,mid.y),w0.x.mul(w.y))).add(vec4(centre.rgb,1).mul(w.x,w.y))
  .add(tap(vec2(b.x,mid.y),w3.x.mul(w.y))).add(tap(vec2(mid.x,b.y),w.x.mul(w3.y)))
 return {colour:max(s.rgb.div(s.a),0),detail:max(0,centre.a.negate())}
}

function resolve(image,depth,motion,history,u,walked,lastDepth,viewZ,meter,st,screenSize){
 const gain=exposure(meter).toVar()
 const size=vec2(textureSize(image)).toVar(),texel=size.reciprocal()
 const at=st.mul(size).add(u.jitter).toVar(),base=floor(at).toVar()
 const mean=vec3(0).toVar(),square=vec3(0).toVar(),lo=vec3(9).toVar(),hi=vec3(-9).toVar()
 const sum=vec3(0).toVar(),votes=float(0).toVar(),wide=float(0).toVar(),wash=vec3(0).toVar()
 const best=float(0).toVar(),near=float(1).toVar(),pick=st.toVar(),lake=float(0).toVar(),cover=float(0).toVar()
 const rows=vec3(0).toVar()
 const melted=float(0).toVar(),crisp=float(1).toVar(),loose=float(0).toVar()
 Loop(9,({i})=>{
  const q=base.add(vec2(i.mod(3),i.div(3))).sub(.5),index=ivec2(clamp(q,0,size.sub(1)))
  const raw=image.load(index),c=raw.rgb,z=depth.load(index).r
  // A dark rope can fall between two jitter phases. Summing along
  // each row lets a vertical strand cross it without losing the rung.
  rows.element(i.div(3)).addAssign(c.x)
  lake.addAssign(min(raw.a,0).negate())
  If(z.lessThan(near),()=>{near.assign(z);pick.assign(q.mul(texel))})
  // A narrow reconstruction with one negative lobe, and a positive
  // footprint for moving highlights and out-of-focus samples.
  const d=q.sub(at),r=dot(d,d),k=r.mul(-1/3).add(1).max(0)
  const w=k.pow3().mul(r.oneMinus()),s=k.pow2()
  sum.addAssign(c.mul(w));votes.addAssign(w);best.assign(max(best,w))
  wash.addAssign(c.mul(s));wide.addAssign(s);cover.assign(max(cover,raw.a.mul(k)))
  If(u.lens.w.greaterThan(0),()=>{
   const blur=z.lessThan(HAND).select(0,smoothstep(u.lens.x,u.lens.y,viewZ(z)))
   melted.addAssign(blur.mul(s));crisp.assign(min(crisp,blur));loose.assign(max(loose,blur))
  })
  mean.addAssign(c);square.addAssign(c.mul(c));lo.assign(min(lo,c));hi.assign(max(hi,c))
 })
 mean.divAssign(9);wash.divAssign(wide)
 const now=clamp(sum.div(max(votes,.01)),lo,hi),dev=sqrt(max(vec3(0),square.div(9).sub(mean.mul(mean))))
 const {uv,strider,trodden,uncovered}=retrace(u,near,pick,lake,motion,walked,lastDepth,viewZ,HAND,texel,st)
 const speed=length(uv.sub(st).mul(screenSize)),travel=smoothstep(.25,7,speed)
 const lost=u.fresh.greaterThan(.5).or(max(abs(uv.x.sub(.5)),abs(uv.y.sub(.5))).greaterThan(.5))
 const {colour,detail}=before(history,uv,screenSize),past=pack(sound(colour).mul(gain)).toVar()
 const water=near.lessThan(HAND).select(0,smoothstep(2,7,lake))
 // The swell carries its own velocity. Give it time to settle and
 // use the change in brightness below to release a breaking crest.
 const mask=max(water.mul(.52),cover)
 const changed=smoothstep(.035,.16,abs(past.x.sub(mean.x)).sub(dev.x.mul(1.9)))
 const reactive=max(changed,mask.mul(mix(.36,1,travel)))
 // A fine spar may miss the pixel on half the jitter phases. Keep its
 // full local range while it stays still. Release it on a depth change.
 const thin=smoothstep(.045,.23,hi.x.sub(lo.x)).mul(reactive.oneMinus())
 const bound=mix(1.6,1,max(travel,reactive)).add(thin.mul(1.25))
 const lower=max(lo,mean.sub(dev.mul(bound))),upper=min(hi,mean.add(dev.mul(bound)))
 const mid=lower.add(upper).mul(.5),off=past.sub(mid)
 const over=peak(abs(off.div(upper.sub(lower).mul(.5).add(.0001)))),old=mid.add(off.div(max(1,over)))
 // A jittered sample close to the output centre carries more detail
 // than one falling halfway between pixels, especially at reduced scale.
 const weight=mix(.16,.32,travel).mul(mix(.09,1,best.pow3()))
 const blend=max(weight,trodden.select(strider.select(.16,.27),0))
 const k=max(blend,max(reactive.mul(.8),smoothstep(1.2,4,over).mul(.36)))
 const fresh=mix(now,wash,water.mul(.4))
 const reset=lost.or(uncovered.and(speed.greaterThan(.5).or(trodden)))
 // The spare negative alpha carries contrast over at most two misses.
 // Hold a moving strand only along its length, and only when upscaling.
 const drift=abs(uv.y.sub(st.y)).mul(screenSize.y)
 const along=smoothstep(18,42,speed).oneMinus().mul(smoothstep(.4,2,drift).oneMinus())
 const fine=smoothstep(.09,.33,min(rows.x,rows.z).sub(rows.y))
 const safe=lost.or(trodden).or(near.lessThan(HAND)).or(u.lens.w.greaterThan(0)).select(0,max(water,cover).oneMinus())
 const steady=reset.select(0,smoothstep(.04,.6,speed).oneMinus()).mul(safe)
 const sliding=size.x.lessThan(screenSize.x).select(along.mul(safe),0)
 const thread=fine.mul(sliding)
 const keep=detail.mul(max(steady,sliding)).toVar()
 const hold=keep.mul(.84,smoothstep(.015,.085,hi.x.sub(lo.x)).oneMinus())
 const result=mix(reset.select(mix(fresh,wash,thread.oneMinus().mul(.42)),mix(old,fresh,k)),past,hold)
 const mark=max(thin.mul(steady),thread)
 const soft=melted.div(wide),alpha=max(mark,keep.sub(.5)).negate().toVar()
 If(u.lens.w.greaterThan(0),()=>{alpha.assign(reset.select(soft,mix(clamp(sample(history,uv).a,crisp,loose),soft,k)))})
 return vec4(sound(unpack(result).div(gain)),alpha)
}

// A sharp thing in front of a face never bleeds into the soft discs behind it.
function melt(t,lin,lens,st,point,size){
 const own=sample(t,st),sum=min(own.rgb,9).toVar(),n=float(1).toVar()
 const turn=grain(vec2(point.x,size.y.sub(point.y))).mul(6.2832)
 If(own.a.greaterThan(0),()=>{
  Loop(30,({i})=>{
   const f=float(i).add(.5).div(30).sqrt(),a=turn.add(float(i).mul(2.39996))
   const at=st.add(vec2(cos(a),sin(a).negate()).mul(f,lens.z,pixel(t)))
   const blur=smoothstep(lens.x,lens.y,sample(lin,at).r),q=min(sample(t,at).rgb,9)
   const weight=smoothstep(f.sub(.25),f.add(.05),blur).mul(min(luma(q),5).mul(.7).add(1))
   sum.addAssign(q.mul(weight));n.addAssign(weight)
  })
 })
 return vec4(sum.div(n),own.a)
}

function shrink(t,hdr,st){
 const px=pixel(t)
 const tap=(x,y)=>{
  const c=min(sample(t,st.add(vec2(x,y).mul(px))).rgb,60)
  return hdr?c.div(luma(c).mul(.25).add(1)):c
 }
 const c=tap(0,0).mul(.125).toVar()
 for(const i of [-1,1]){
  c.addAssign(tap(i*2,0).add(tap(0,i*2)).mul(.0625))
  for(const j of [-1,1])c.addAssign(tap(i,j).mul(.125).add(tap(i*2,j*2).mul(.03125)))
 }
 return vec4(c,1)
}
function grow(t,bloom,st){
 const px=pixel(t),tap=(x,y)=>sample(t,st.add(vec2(x,y).mul(px))).rgb
 const c=tap(0,0).mul(4).toVar()
 for(const i of [-1,1]){
  c.addAssign(tap(i,0).add(tap(0,i)).mul(2))
  for(const j of [-1,1])c.addAssign(tap(i,j))
 }
 return vec4(sample(bloom,st).rgb.add(c.div(16)),1)
}
function expose(t,meter,u){
 const sum=float(0).toVar(),n=float(0).toVar()
 Loop(48,({i})=>{
  const q=vec2(i.mod(8),i.div(8)).add(.5).div(vec2(8,6)),w=float(1.4).sub(length(q.sub(vec2(.5,.55))))
  sum.addAssign(log(luma(sound(sample(t,q).rgb)).add(.004)).mul(w));n.addAssign(w)
 })
 const light=exp(sum.div(n)),auto=clamp(pow(float(.215).div(light),.52),.74,2.3)
 const stop=auto.sub(u.clearDay.mul(.32,max(0,auto.sub(1.08))))
 // The eye opens slowly in shade. A passing lamp closes it faster.
 const night=mix(clamp(auto.mul(1.07),1.05,2.04),stop,u.day)
 const want=mix(night,mix(1.2,.86,u.day),u.dusk).mul(u.owl.mul(1.9).mul(u.day.oneMinus()).add(1))
 const was=sample(meter,vec2(.5)).r
 // How light the picture is goes along with it, for whoever watches over it.
 return vec4(u.cut.greaterThan(.5).or(was.greaterThan(0).not()).select(want,mix(was,want,exp(u.dt.negate().mul(want.lessThan(was).select(2.6,mix(.34,1.1,u.day)))).oneMinus())),light,0,1)
}
// Columns, because mat3 reads plain numbers row by row.
function curve(c){
 const into=mat3(vec3(.59719,.076,.0284),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777))
 const back=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602))
 const v=into.mul(c)
 return clamp(back.mul(v.mul(v.add(.0245786)).sub(.000090537).div(v.mul(v.mul(.983729).add(.432951)).add(.238081))),0,1)
}
// Instance zero covers the canvas. A shower adds small copies of the
// same triangle, so only the pixels under drops need another sample.
function shower(u){
 return Fn(()=>{
  const pos=positionGeometry.xy.toVar()
  u.bead.assign(vec3(0))
  If(instanceIndex.greaterThan(0),()=>{
   const i=instanceIndex.toFloat().add(u.spray.z)
   const seed=fract(sin(i.mul(71.91)).mul(3657.2))
   const centre=fract(vec2(i.mul(.7548777),i.mul(.5698403))).mul(2).sub(1)
   const fall=u.spray.y.pow2().mul(seed,.076).min(.04)
   const q=positionGeometry.xy.mul(1.23).sub(.16)
   const extent=vec2(screenSize.y.div(screenSize.x),2.3).mul(seed.mul(.005).add(.002))
   pos.assign(centre.add(q.mul(extent)).sub(vec2(0,fall)))
   u.bead.assign(vec3(q.x,q.y.negate(),seed.mul(.27).add(.16)))
  })
  return vec4(pos,0,1)
 })()
}

function grade(t,bloom,meter,levels,u,low,portrait,depth,viewZ,patch){
 const px=pixel(t),tap=(x,y)=>sample(t,st.add(vec2(x,y).mul(px))).rgb
 const c=tap(0,0).toVar(),n=tap(0,-1),s=tap(0,1),r=tap(1,0),l=tap(-1,0)
 if(low){
  const dir=vec2(luma(n.sub(s)),luma(r.sub(l))),gradient=length(dir),d=dir.mul(.66).div(max(gradient,.01)).mul(px)
  If(gradient.greaterThan(luma(c).mul(.28).add(.035)),()=>{c.assign(mix(c,sample(t,st.add(d)).rgb.add(sample(t,st.sub(d)).rgb).mul(.5),.61))})
 }else{
  const [centre,a,b,d,e]=[c,n,s,r,l].map(x=>x.div(x.add(1)))
  const lo=min(centre,min(min(a,b),min(d,e))),hi=max(centre,max(max(a,b),max(d,e)))
  const w=sqrt(clamp(min(lo,hi.oneMinus()).div(max(hi,.0001)),0,1)).mul(worldBias.mul(.043).sub(.155))
  const sharp=clamp(centre.add(a.add(b).add(d).add(e).mul(w)).div(w.mul(4).add(1)),0,.997)
  c.assign(sharp.div(sharp.oneMinus()))
  If(u.lens.w.greaterThan(0),()=>{c.assign(mix(c,sample(portrait).rgb,smoothstep(0,.85,sample(t).a).mul(u.lens.w)))})
 }
 If(u.bead.z.greaterThan(0),()=>{
  const q=u.bead.xy
  const bead=smoothstep(.54,1.05,q.dot(q)).oneMinus().mul(u.spray.x,u.bead.z)
  const bent=sample(t,st.sub(q.mul(.004))).rgb.add(q.y.max(0).pow2().mul(.055))
  c.assign(mix(c,bent,bead))
 })
 if(low){
  // Four taps half a texel out take in one block of turns.
  const h=pixel(patch).mul(.5),soft=sample(patch,st.add(h)).r.add(sample(patch,st.sub(h)).r)
   .add(sample(patch,st.add(h.mul(vec2(1,-1)))).r,sample(patch,st.add(h.mul(vec2(-1,1)))).r).mul(.25)
  c.mulAssign(mix(soft,1,smoothstep(.5,2.6,luma(c)).mul(.55)))
  // Put the fog and water on the filtered colour. There is no need to
  // store an intermediate picture or a pyramid of its highlights.
  if(depth){
   const raw=sample(depth).r,z=viewZ(raw)
   atmosphere(c,eye(st,z,u),z,raw,null,null,u,'low')
  }
  c.assign(max(c,0).mul(1.03))
 }else{
  const halo=sample(bloom).rgb.div(levels).toVar()
  // The bloom pyramid already describes the light on the surrounding
  // surfaces. Let sunlit relief stand out without deepening the blacks.
  if(u.relief){
   const here=luma(c),near=luma(halo)
   const local=here.sub(near).div(here.add(near,.06))
   const strength=u.day.mul(u.outside,u.under.oneMinus(),smoothstep(.018,.095,here))
   c.mulAssign(local.mul(.26,strength).add(1))
  }
  c.assign(mix(c,halo,u.under.greaterThan(.5).select(.11,.065)).add(halo.mul(.03)))
 }
 // Keep a flame and the bright wood around it warm. Only the dim end
 // of the curve gets the blue shift and the extra stop of adaptation.
 const warm=smoothstep(.05,.23,c.r.sub(c.b))
 const shade=u.day.oneMinus().mul(u.outside,smoothstep(.035,.34,luma(c)).oneMinus(),warm.mul(.74).oneMinus()).toVar()
 const gain=sample(meter,vec2(.5)).r
 c.mulAssign(mix(min(gain,1.2),gain,u.day.add(shade)).mul(1.06))
 const lum=luma(c).toVar(),tint=mix(vec3(.93,.99,1.10),vec3(1.03,1,.965),smoothstep(.012,.42,lum))
 c.mulAssign(mix(vec3(.93,.99,1.09),tint,u.day))
 c.assign(max(vec3(0),mix(vec3(lum),c,mix(1.09,.57,shade))))
 c.mulAssign(vec3(.08,.21,.39).mul(shade).add(1))
 let lift=vec3(u.day.mul(.55,u.outside))
 if(!low)lift=lift.sub(vec3(.52,.44,.31).mul(u.clearDay,smoothstep(.005,.047,lum)))
 c.mulAssign(lift.mul(exp(lum.mul(-9))).add(1))
 const v=st.sub(.5)
 c.mulAssign(dot(v,v).mul(-.42).add(1.05))
 const top=peak(c),white=curve(vec3(top)).r,kept=c.div(max(top,.0001)).mul(white)
 c.assign(mix(curve(c),mix(kept,vec3(white),smoothstep(1,14,top)),.38))
 const srgb=mix(c.mul(12.92),pow(max(c,0),vec3(1/2.4)).mul(1.055).sub(.055),c.greaterThan(.0031308))
 return vec4(srgb,1)
}

// The ordering between dispatches is enough for all the intermediate
// images. Only shafts need a fragment comparison sampler, and the final
// grade needs the canvas. Keep the two history pairs across frames.
function postProcess(graph,renderer,u,high,air,viewZ,levels,open,look){
 const jobs=[],pairs=[]
 let read
 function image(name,scale,make,{history=false,format=T.RGBAFormat,type=T.HalfFloatType}={}){
  const alloc=()=>{
   const t=new T.StorageTexture()
   t.name=name;t.type=type;t.format=format;t.generateMipmaps=false
   if(type===T.FloatType)t.minFilter=t.magFilter=T.NearestFilter
   return t
  }
  const t=alloc(),output=storageTexture(t),result=texture(t),size=uniform(new T.Vector2())
  if(history){
   result.before=texture(alloc())
   pairs.push({result,output})
  }
  const group=scale===0?1:8
  const job=Fn(()=>{
   const point=vec2(globalId.xy).add(.5)
   output.store(globalId.xy,make(point.div(size),point,size))
  })().compute([1,1,1],[group,group,1])
  job.name=name
  jobs.push({job,group,size,scale,result})
  return result
 }
 const z=q=>sample(read('depth'),q).r
 // A half-size pixel falls between four depth texels. Rounding can
 // alternate one and three rows, leaving stripes on snowy ground.
 const lin=image('linear depth',-.5,()=>vec4(viewZ(read('depth').load(globalId.xy.mul(2)).r)),{format:T.RedFormat,type:T.FloatType})
 const grey={type:T.UnsignedByteType}
 const shade=image('contact',-.5,(q,p)=>contact(lin,u,high,q,p,open),grey)
 const soft=image('soften',-.5,q=>soften(lin,shade,q),grey)
 const sky=air&&image('calm',-.25,(q,p,size)=>calm(lin,read('beams'),q,size))
 const mixed=image('combine',-1,(q,p,size)=>{
  const raw=z(q)
  return combine(read('output'),lin,soft,viewZ(raw),raw,u,sky,high?'high':'balanced',read('velocity'),meter.before,q,p,size)
 })
 const picture=image('resolve',1,(q,p,size)=>resolve(mixed,read('depth'),read('velocity'),picture.before,u,
  read('walked'),read('depth',{before:true}),viewZ,meter.before,q,size),{history:true})
 const glow=[]
 let from=picture
 for(let i=0;i<levels;i++){
  const source=from
  glow.push(from=image('glow'+i,2**(-1-i),q=>shrink(source,!i,q)))
 }
 for(let i=levels-2;i>=0;i--){
  const source=from
  from=image('bloom'+i,2**(-1-i),q=>grow(source,glow[i],q))
 }
 const meter=image('exposure',0,()=>expose(glow[4],meter.before,u),{history:true,format:T.RGFormat,type:T.FloatType})
 const standard=jobs.map(j=>j.job)
 const portrait=image('melt',.5,(q,p,size)=>melt(picture,lin,u.lens,q,p,size))
 const focused=jobs.map(j=>j.job)
 graph.compute('post',{reads:['output','velocity','depth',{name:'depth',before:true},'walked',...air?['beams']:[]],writes:['finished'],budget:3.5,run(context){
  read=context.read
  for(const {result,output} of pairs){
   const old=result.before.value
   result.before.value=result.value
   result.value=output.value=old
  }
  look()
  renderer.compute(u.lens.value.w>0?focused:standard)
 }})
 const dispose=graph.dispose
 graph.dispose=()=>{
  for(const {job,result} of jobs){job.dispose();result.value.dispose();result.before?.value.dispose()}
  dispose()
 }
 return {picture,meter,grade:()=>grade(picture,from,meter,levels,u,false,portrait),resize(w,h,screen){
  for(const {job,group,size,scale,result} of jobs){
   const x=scale<0?Math.ceil(-scale*w):Math.max(1,Math.round(scale*screen.x))
   const y=scale<0?Math.ceil(-scale*h):Math.max(1,Math.round(scale*screen.y))
   size.value.set(x,y)
   result.value.setSize(x,y);result.before?.value.setSize(x,y)
   job.dispatchSize[0]=Math.ceil(x/group);job.dispatchSize[1]=Math.ceil(y/group)
  }
 }}
}

// A turn can swing the chase camera several metres in one frame.
// The old view still maps the shore even when motion prediction fails.
// A cut needs both a large move and a large departure from the track.
export function reflectionWeight(travel,jump){
 return 1-T.MathUtils.smoothstep(Math.min(travel,jump),10,22)
}

// Three keeps the previous model and view separately. Join them before
// upload as well, or the resolve pulls a steady edge back and forth.
class EyeMotion extends motion.constructor{
 constructor(){
  super()
  this.previousView=uniform(new T.Matrix4())
 }
 update(frame){
  super.update(frame)
  // Stage vertices for both times are relative to this frame's origin.
  const world=frame.object.isStageBatch?frame.object.matrixWorld:this.previousModelWorldMatrix.value
  this.previousView.value.multiplyMatrices(this.previousCameraViewMatrix.value,world)
  if(instanced(frame.object))centreView(this.previousView.value)
 }
 setup(builder){
  const batch=instanced(builder.object)
  const now=this.currentProjectionMatrix.mul(batch?nearPoint(centred,positionLocal):modelViewMatrix.mul(vec4(positionLocal,1)))
  const was=this.previousProjectionMatrix.mul(batch?nearPoint(this.previousView,positionPrevious):this.previousView.mul(vec4(positionPrevious,1)))
  // Both are straight lines across the triangle. Work them out at its corners,
  // so the picture half reads the same whatever moved the vertex.
  const a=varying(now.xyw),b=varying(was.xyw)
  return a.xy.div(a.z).sub(b.xy.div(b.z))
 }
}
const velocity=new EyeMotion()

export function engineOptics(gpu,camera,weather={},quality='balanced'){
 const {renderer}=gpu,graph=frameGraph(gpu),low=quality==='low',levels=low?0:6
 // The grade writes sRGB itself.
 renderer.outputColorSpace=T.LinearSRGBColorSpace
 const u={relief:quality==='high',outside:uniform(1),spray:uniform(new T.Vector3()),bead:varyingProperty('vec3'),lens:uniform(new T.Vector4(0,0,0,0)),viewTo:uniform(new T.Matrix3()),lightDir:uniform(new T.Vector3()),air:uniform(new T.Color()),
  clearDay:uniform(0),visibility:uniform(0),frame:uniform(0),day:uniform(1),dusk:uniform(0),under:uniform(0),owl:uniform(0),dt:uniform(.016),fresh:uniform(1),cut:uniform(1)}
 for(const k of ['clip','inverse','handClip','handInverse','jitter','oldJitter'])u[k]=uniform(new T.Vector2())
 const air=weather.turbulence?.value?airUniforms(u,weather):null
 const sun=sharedLight(renderer).shadows,shadows=air&&!low?sun:null,{sky}=sun
 const buffers=mrt({output,velocity:vec4(velocity,reaction(),1)}).setClearColor('velocity',0,0)
 const projection=new T.Matrix4(),size=new T.Vector2(),previous=new T.Vector3(1e9,0,0)
 const view=new T.Matrix4(),clipNow=new T.Matrix4(),clipWas=new T.Matrix4(),scratch=new T.Matrix4()
 const gone=new T.Vector3(),went=new T.Vector3()
 // At forty kilometres a float takes four-millimetre steps. Combine
 // view and model in full precision before any vertex is projected.
 const common=renderer.contextNode,near=eyeContext(common)
 const track=trackMotion(graph,renderer,u,clipNow,clipWas,previous,low)
 let w,h,turn=0,wentIn=.016
 function draw(scene,eye,held){
  if(eye.coordinateSystem!==T.WebGPUCoordinateSystem){eye.coordinateSystem=T.WebGPUCoordinateSystem;eye.updateProjectionMatrix()}
  const clip=held?u.handClip:u.clip,inverse=held?u.handInverse:u.inverse
  clip.value.set(eye.near,eye.far)
  const m=eye.projectionMatrix.elements
  inverse.value.set(1/m[0],1/m[5])
  projection.copy(eye.projectionMatrix)
  velocity.setProjectionMatrix(projection)
  m[8]-=2*u.jitter.value.x/w;m[9]+=2*u.jitter.value.y/h
  // The viewport covers the whole target, so three omits setViewport.
  // Scale clip z instead to put the hands in the first 2% of device depth.
  if(held){m[10]*=HAND;m[14]*=HAND}
  try{
   if(!held)weather.drawClouds?.(renderer,eye,w,h)
   if(!globalThis.kwCoarse)renderer.contextNode=near
   renderer.render(scene,eye)
  }finally{renderer.contextNode=common;eye.projectionMatrix.copy(projection);velocity.setProjectionMatrix(null)}
 }
 graph.pass('world',{reads:[{name:'depth',before:true}],writes:low?['output','depth']:['output','velocity','depth'],budget:7,draw({read,write,frame}){
  if(frame.history)read('depth',{before:true}).value=frame.history.depthTexture
  if(weather.echo){
   // A stay or a twig can vanish between two raw jitter samples.
   // The last resolve is still intact until post swaps the pair.
   if(post)weather.echo.value=post.picture.value
   weather.echoDepth.value=read('depth',{before:true}).value
  }
  renderer.setRenderTarget(write('output'))
  renderer.setMRT(low?null:buffers)
  try{
   // The first draw clears the tile. If stage leads, it disables
   // the clear for the rest of the world until scene.onAfterRender.
   renderer.autoClear=true
   try{draw(frame.scene,camera,false)}finally{renderer.autoClear=false}
   if(frame.hold)draw(frame.hold.scene,frame.hold.camera,true)
  }finally{renderer.setMRT(null);renderer.setRenderTarget(null)}
 }})
 const viewZ=d=>{
  const hand=d.lessThan(HAND),range=hand.select(u.handClip,u.clip),z=hand.select(d.div(HAND),d)
  return range.x.mul(range.y).div(range.y.sub(z.mul(range.y.sub(range.x)))).mul(hand.select(-1,1))
 }
 function pass(name,reads,target,budget,make,before){
  let quad
  graph.pass(name,{reads,writes:target?[target]:[],budget,draw({read,write}){
   before?.()
   if(!quad){
    const material=new T.NodeMaterial()
    material.name=name;material.depthTest=material.depthWrite=material.toneMapped=false
    material.fragmentNode=Fn(()=>make(read))()
    quad=new T.QuadMesh(material)
    if(name==='grade'){
     quad.geometry=new T.InstancedBufferGeometry().copy(quad.geometry)
     material.vertexNode=shower(u)
    }
   }
   renderer.setRenderTarget(target?write(target):null)
   if(name==='grade'){
    quad.geometry.instanceCount=u.spray.value.x>.025?81:1
    renderer.render(quad,quad.camera)
   }else quad.render(renderer)
  }})
 }
 const look=()=>sky.sync(camera,u.day.value,1-u.under.value)
 let post
 if(low){
  graph.target('meter',{width:1,height:1,format:'rg32float',history:true})
  pass('exposure',['output',{name:'meter',before:true}],'meter',.05,r=>expose(r('output'),r('meter',{before:true}),u))
  pass('sky shade',['depth'],'shade',.2,r=>skyOnly(r('depth'),viewZ,u,sky),look)
  pass('grade',['output','meter','depth','shade'],null,.45,r=>grade(r('output'),null,r('meter'),0,u,true,null,air&&r('depth'),viewZ,r('shade')))
 }else{
  if(air)pass('shafts',['depth'],'beams',.4,r=>shafts(r('depth'),u,shadows,quality==='high',viewZ))
  post=postProcess(graph,renderer,u,quality==='high',air,viewZ,levels,sky,look)
  pass('grade',['finished'],null,.45,post.grade)
 }
 function develop(scene,scale=1,dt=.016,hold=null){
  const oldWidth=size.x,oldHeight=size.y
  renderer.getDrawingBufferSize(size)
  const x=Math.max(1,Math.round(size.x*scale)),y=Math.max(1,Math.round(size.y*scale))
  worldBias.value=low?0:Math.max(-1,Math.log2(scale))
  const screen=oldWidth!==size.x||oldHeight!==size.y
  const resize=x!==w||y!==h||screen
  // Resolve and exposure live at display size. A change of internal
  // scale leaves them intact. Carry the matching depth across too.
  const history=resize&&!screen&&!low?graph.takeHistory('output'):null
  u.oldJitter.value.set(u.jitter.value.x/(w||x),u.jitter.value.y/(h||y))
  graph.resize(size.x,size.y)
  if(resize){
   w=x;h=y
   graph.target('output',{width:w,height:h})
   graph.target('depth',{width:w,height:h,depth:true,history:true})
   if(low)graph.target('shade',{width:Math.ceil(w/2),height:Math.ceil(h/2),format:'r8unorm'})
   else{
    post.resize(w,h,size)
    if(air)graph.target('beams',{width:Math.ceil(w/4),height:Math.ceil(h/4)})
    graph.target('walked',{width:Math.ceil(w/4),height:Math.ceil(h/4),nearest:true})
    graph.target('velocity',{width:w,height:h,format:'rgba16float',nearest:true})
   }
  }
  const under=weather.submerged?.value??0
  gone.copy(camera.position).sub(previous)
  const jump=gone.distanceTo(went.multiplyScalar(dt/Math.max(.001,wentIn)))
  // A passing crest invalidates reprojection. Let the eye keep
  // adapting instead of opening and closing on each crossing.
  u.cut.value=resize&&!history||jump>5+.6*went.length()?1:0
  u.fresh.value=under!==u.under.value?1:u.cut.value
  if(u.fresh.value)went.set(0,0,0);else went.copy(gone)
  wentIn=dt
  const far=camera.far
  if(under)camera.far=32
  if(under||camera.coordinateSystem!==T.WebGPUCoordinateSystem){
   camera.coordinateSystem=T.WebGPUCoordinateSystem;camera.updateProjectionMatrix()
  }
  camera.updateMatrixWorld(true)
  u.viewTo.value.setFromMatrix4(camera.matrixWorld)
  u.clearDay.value=weather.clearDay?.value??0;u.visibility.value=weather.visibility?.value??0
  if(weather.lightDir)u.lightDir.value.copy(weather.lightDir.value)
  if(weather.air)u.air.value.copy(weather.air.value)
  view.extractRotation(camera.matrixWorldInverse)
  clipNow.multiplyMatrices(camera.projectionMatrix,view)
  if(weather.echo){
   weather.echoFrom.value.multiplyMatrices(clipWas,scratch.makeTranslation(gone.x,gone.y,gone.z))
   // Trace against jittered depth. Undo the offset for resolved colour.
   const m=weather.echoFrom.value.elements,j=u.oldJitter.value
   weather.echoShift?.value.copy(j)
   for(let i=0;i<16;i+=4){
    m[i]+=2*j.x*m[i+3]
    m[i+1]-=2*j.y*m[i+3]
   }
   weather.echoReady.value=resize&&!history||under!==u.under.value?0:reflectionWeight(gone.length(),jump)
  }
  u.outside.value=weather.sheltered?.value?0:1
  if(weather.sprayEye)u.spray.value.copy(weather.sprayEye.value)
  const focus=develop.lens
  if(!low&&focus?.k>0)u.lens.value.set(focus.from,focus.to,size.y*.0135*focus.k,focus.k)
  else u.lens.value.w=0
  u.under.value=under
  track(camera.position,gone,hold)
  previous.copy(camera.position)
  u.day.value=weather.day?.value??1;u.dusk.value=weather.dusk?.value??0
  u.owl.value=weather.owl?.value??0;u.dt.value=Math.min(.1,dt);u.frame.value=turn
  turn=(turn+1)%Math.min(48,Math.ceil(8/(scale*scale)))
  u.jitter.value.set(low?0:.5-halton(turn+1,2),low?0:halton(turn+1,3)-.5)
  air?.(camera)
  sky.aim(camera,u.outside.value<.5,u.dt.value)
  try{graph.run({scene,hold,history})}finally{
   history?.dispose()
   clipWas.copy(clipNow)
   if(weather.echo)weather.echoClip.value.set(camera.near,camera.far)
   if(under){camera.far=far;camera.updateProjectionMatrix()}
  }
 }
 develop.graph=graph
 gpu.picture=()=>post?.picture.value
 gpu.meter=()=>low?graph.picture('meter'):post?.meter.value
 return develop
}
