import * as T from 'three/webgpu'
import {Fn,Loop,If,instanceIndex,positionGeometry,varyingProperty,float,vec2,vec3,vec4,mat3,uniform,screenUV as st,screenCoordinate,screenSize,
 output,velocity,mrt,mix,min,max,clamp,abs,dot,cross,length,normalize,fract,floor,sign,sin,cos,acos,
 pow,smoothstep,exp,log,sqrt,textureSize} from 'three/tsl'
import {airUniforms,shafts,calm,atmosphere} from './imageAir.js'
import {trackMotion,retrace} from './imageMotion.js'
import {dither as grain} from './lightField.js'
import {sharedLight} from './light.js'
import {frameGraph} from './graph.js'

const HAND=.02
const sample=(t,q=st)=>t.sample(q).level(0)
const pixel=t=>vec2(1).div(vec2(textureSize(t)))
const luma=c=>dot(c,vec3(.2126,.7152,.0722))
const peak=c=>max(c.x,max(c.y,c.z))
const dither=(q,frame)=>fract(fract(dot(q.add(frame.mul(5.588238)),vec2(.06711056,.00583715))).mul(52.9829189))
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r}

// WebGPU measures y down the image. Search the horizon in eye space, where
// y is up. Depth is positive for the world and negative for the hands.
function contact(t,u,high){
 const slices=high?3:2,steps=high?5:4,px=pixel(t),z=sample(t).r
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
 const ground=hand.select(0,u.clearDay.mul(smoothstep(.32,.84,u.viewTo.mul(n).y),smoothstep(5,17,z).oneMinus()))
 const v=normalize(p.negate()),origin=p.add(n.mul(mix(.004,.0026,ground),abs(z)))
 const radius=mix(hand.select(.11,mix(.55,2.4,smoothstep(2,40,z))),.38,ground)
 const reach=vec2(radius).div(inverse.mul(abs(z).mul(2)))
 const extent=reach.mul(min(1,max(reach.x,reach.y).reciprocal().mul(.24)))
 const turn=dither(screenCoordinate,u.frame),push=fract(turn.mul(7.77).add(.37))
 const open=float(0).toVar()
 If(z.lessThanEqual(110),()=>{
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
 const cover=pow(clamp(open.div(slices),0,1),1.35)
 return vec4(mix(cover.sub(ground.mul(.92,cover,cover,cover.oneMinus())),1,smoothstep(60,110,z)))
}

function soften(lin,source){
 const z=sample(lin).r,px=pixel(lin),sum=sample(source).r.toVar(),n=float(1).toVar()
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
function combine(image,lin,shade,z,raw,u,air,quality){
 const seen=sample(image),c=seen.rgb.toVar(),px=pixel(lin)
 if(shade)If(z.lessThan(110).and(raw.lessThan(1)),()=>{
  const grid=st.div(px).sub(.5),f=fract(grid),base=floor(grid).add(.5).mul(px)
  const sum=float(0).toVar(),n=float(0).toVar()
  for(let j=0;j<4;j++){
   const o=vec2(j&1,j>>1),q=base.add(o.mul(px)),b=mix(f.oneMinus(),f,o)
   const w=b.x.mul(b.y).add(.02).div(abs(sample(lin,q).r.sub(z)).div(abs(z).mul(.06).add(.05)).add(.01))
   sum.addAssign(sample(shade,q).r.mul(w));n.addAssign(w)
  }
  const ao=sum.div(n),l=luma(c),tint=c.div(max(l,.0001)),many=max(vec3(ao),tint.mul(ao.oneMinus()).mul(.34).add(1).mul(ao))
  c.mulAssign(mix(many,vec3(1),smoothstep(.5,2.6,l).mul(.55)))
 })
 if(air)atmosphere(c,eye(st,z,u),z,raw,lin,air,u,quality)
 return vec4(max(c,0),seen.a)
}

function pack(colour){
 const c=colour.div(peak(colour).add(1))
 return vec3(dot(c,vec3(.25,.5,.25)),c.r.sub(c.b).mul(.5),dot(c,vec3(-.25,.5,-.25)))
}
function unpack(y){
 const c=clamp(vec3(y.x.add(y.y).sub(y.z),y.x.add(y.z),y.x.sub(y.y).sub(y.z)),0,.998)
 return c.div(peak(c).oneMinus())
}

// Five-tap Catmull-Rom keeps detail in motion without a full 4 by 4 filter.
function before(t,q){
 const p=q.mul(screenSize),c=floor(p.sub(.5)).add(.5),f=p.sub(c)
 const w0=f.mul(f.mul(f.mul(-.5).add(1)).sub(.5)),w1=f.mul(f).mul(f.mul(1.5).sub(2.5)).add(1)
 const w2=f.mul(f.mul(f.mul(-1.5).add(2)).add(.5)),w3=f.mul(f).mul(f.mul(.5).sub(.5))
 const w=w1.add(w2),mid=c.add(w2.div(w)).div(screenSize),a=c.sub(1).div(screenSize),b=c.add(2).div(screenSize)
 const tap=(uv,k)=>vec4(sample(t,uv).rgb,1).mul(k)
 const s=tap(vec2(mid.x,a.y),w.x.mul(w0.y)).add(tap(vec2(a.x,mid.y),w0.x.mul(w.y))).add(tap(mid,w.x.mul(w.y)))
  .add(tap(vec2(b.x,mid.y),w3.x.mul(w.y))).add(tap(vec2(mid.x,b.y),w.x.mul(w3.y)))
 return max(s.rgb.div(s.a),0)
}

function resolve(image,depth,motion,history,u,walked,lastDepth,viewZ){
 const melted=float(0).toVar(),crisp=float(1).toVar(),loose=float(0).toVar()
 const texel=pixel(image),at=st.div(texel).add(u.jitter),base=floor(at)
 const mean=vec3(0).toVar(),square=vec3(0).toVar(),lo=vec3(9).toVar(),hi=vec3(-9).toVar()
 const sum=vec3(0).toVar(),wash=vec3(0).toVar(),votes=float(0).toVar(),wide=float(0).toVar()
 const best=float(0).toVar(),near=float(1).toVar(),pick=st.toVar(),lake=float(0).toVar()
 Loop(9,({i})=>{
  const q=base.add(vec2(i.mod(3),i.div(3))).sub(.5),uv=q.mul(texel)
  const raw=sample(image,uv),c=pack(raw.rgb),z=sample(depth,uv).r
  lake.addAssign(raw.a.lessThanEqual(.3).select(1,0))
  If(z.lessThan(near),()=>{near.assign(z);pick.assign(uv)})
  const d=q.sub(at),w=exp(dot(d,d).mul(-2.4)),s=exp(dot(d,d).mul(-.95))
  sum.addAssign(c.mul(w));votes.addAssign(w);best.assign(max(best,w))
  wash.addAssign(c.mul(s));wide.addAssign(s)
  If(u.lens.w.greaterThan(0),()=>{
   const blur=z.lessThan(HAND).select(0,smoothstep(u.lens.x,u.lens.y,viewZ(z)))
   melted.addAssign(blur.mul(w));crisp.assign(min(crisp,blur));loose.assign(max(loose,blur))
  })
  mean.addAssign(c);square.addAssign(c.mul(c));lo.assign(min(lo,c));hi.assign(max(hi,c))
 })
 mean.divAssign(9);wash.divAssign(wide)
 const now=sum.div(votes),dev=sqrt(max(vec3(0),square.div(9).sub(mean.mul(mean))))
 const {uv,strider,trodden,uncovered}=retrace(u,near,pick,lake,motion,walked,lastDepth,viewZ,HAND)
 const speed=length(uv.sub(st).mul(screenSize))
 const room=near.lessThan(HAND).select(.9,trodden.and(strider.not()).select(.8,mix(1.5,.95,smoothstep(.2,8,speed))))
 const lower=max(lo,mean.sub(dev.mul(room))),upper=min(hi,mean.add(dev.mul(room)))
 const mid=lower.add(upper).mul(.5),off=uncovered.select(mean,pack(before(history,uv))).sub(mid)
 const over=peak(abs(off.div(upper.sub(lower).mul(.5).add(.0001)))),old=mid.add(off.div(max(1,over)))
 const weight=mix(.055,.13,smoothstep(0,14,speed)).mul(mix(.45,1.3,best))
 const blend=clamp(max(weight,trodden.select(strider.select(.12,.16),0)).add(smoothstep(1,4,over).mul(.12)),.03,1)
 // The velocity of the mesh follows the swell. A breaking cap tears
 // across it much faster, so old bubbles trail down the face if held.
 const small=smoothstep(1.04,1.45,texel.x.mul(screenSize.x)),water=near.lessThan(HAND).select(0,smoothstep(.5,.9,lake.div(9)))
 const close=water.mul(smoothstep(11,23,viewZ(near)).oneMinus())
 const fresh=mix(now,wash,water.mul(small,.85)),k=max(mix(blend,max(blend,.55),water.mul(small)),close.mul(.84))
 const a=k.div(fresh.x.add(1)),b=k.oneMinus().div(old.x.add(1))
 const result=fresh.mul(a).add(old.mul(b)).div(a.add(b))
 const edge=near.lessThan(HAND).select(0,small.mul(.85).mul(max(smoothstep(1.15,2.6,over),trodden.select(.8,0))))
 const lost=u.fresh.greaterThan(.5).or(max(abs(uv.x.sub(.5)),abs(uv.y.sub(.5))).greaterThan(.5))
 const soft=melted.div(votes),alpha=float(0).toVar()
 If(u.lens.w.greaterThan(0),()=>{alpha.assign(lost.select(soft,mix(clamp(sample(history,uv).a,crisp,loose),soft,k)))})
 return vec4(unpack(lost.select(now,mix(result,wash,edge))),alpha)
}

// A sharp thing in front of a face never bleeds into the soft discs behind it.
function melt(t,lin,lens){
 const own=sample(t),sum=min(own.rgb,9).toVar(),n=float(1).toVar()
 const turn=grain(vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y))).mul(6.2832)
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

function shrink(t,hdr){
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
function grow(t,bloom){
 const px=pixel(t),tap=(x,y)=>sample(t,st.add(vec2(x,y).mul(px))).rgb
 const c=tap(0,0).mul(4).toVar()
 for(const i of [-1,1]){
  c.addAssign(tap(i,0).add(tap(0,i)).mul(2))
  for(const j of [-1,1])c.addAssign(tap(i,j))
 }
 return vec4(sample(bloom).rgb.add(c.div(16)),1)
}
function expose(t,meter,u){
 const sum=float(0).toVar(),n=float(0).toVar()
 Loop(48,({i})=>{
  const q=vec2(i.mod(8),i.div(8)).add(.5).div(vec2(8,6)),w=float(1.4).sub(length(q.sub(vec2(.5,.55))))
  sum.addAssign(log(luma(sample(t,q).rgb).add(.004)).mul(w));n.addAssign(w)
 })
 const light=exp(sum.div(n)),auto=clamp(pow(float(.215).div(light),.52),.74,2.3)
 const stop=auto.sub(u.clearDay.mul(.12,max(0,auto.sub(1.16))))
 // The eye opens slowly in shade. A passing lamp closes it faster.
 const night=mix(clamp(auto.mul(1.07),1.05,2.04),stop,u.day)
 const want=mix(night,mix(1.2,.86,u.day),u.dusk).mul(u.owl.mul(1.9).mul(u.day.oneMinus()).add(1))
 const was=sample(meter,vec2(.5)).r
 return vec4(u.fresh.greaterThan(.5).or(was.lessThanEqual(0)).select(want,mix(was,want,exp(u.dt.negate().mul(want.lessThan(was).select(2.6,mix(.34,1.1,u.day)))).oneMinus())))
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
   const extent=vec2(screenSize.y.div(screenSize.x),1.16).mul(seed.mul(.021).add(.006))
   pos.assign(centre.add(q.mul(extent)).sub(vec2(0,fall)))
   u.bead.assign(vec3(q.x,q.y.negate(),seed.mul(.45).add(.38)))
  })
  return vec4(pos,0,1)
 })()
}

function grade(t,bloom,meter,levels,u,low,portrait,depth,viewZ){
 const px=pixel(t),tap=(x,y)=>sample(t,st.add(vec2(x,y).mul(px))).rgb
 const c=tap(0,0).toVar(),n=tap(0,-1),s=tap(0,1),r=tap(1,0),l=tap(-1,0)
 if(low){
  const dir=vec2(luma(n.sub(s)),luma(r.sub(l))),gradient=length(dir),d=dir.mul(.66).div(max(gradient,.01)).mul(px)
  If(gradient.greaterThan(luma(c).mul(.28).add(.035)),()=>{c.assign(mix(c,sample(t,st.add(d)).rgb.add(sample(t,st.sub(d)).rgb).mul(.5),.61))})
 }else{
  const [centre,a,b,d,e]=[c,n,s,r,l].map(x=>x.div(x.add(1)))
  const lo=min(centre,min(min(a,b),min(d,e))),hi=max(centre,max(max(a,b),max(d,e)))
  const w=sqrt(clamp(min(lo,hi.oneMinus()).div(max(hi,.0001)),0,1)).mul(-.155)
  const sharp=clamp(centre.add(a.add(b).add(d).add(e).mul(w)).div(w.mul(4).add(1)),0,.997)
  c.assign(sharp.div(sharp.oneMinus()))
  If(u.lens.w.greaterThan(0),()=>{c.assign(mix(c,sample(portrait).rgb,smoothstep(0,.85,sample(t).a).mul(u.lens.w)))})
 }
 If(u.bead.z.greaterThan(0),()=>{
  const q=u.bead.xy
  const bead=smoothstep(.54,1.05,q.dot(q)).oneMinus().mul(u.spray.x,u.bead.z)
  const bent=sample(t,st.sub(q.mul(.013))).rgb.add(q.y.max(0).pow2().mul(.18))
  c.assign(mix(c,bent,bead))
 })
 if(low){
  // Put the fog and water on the filtered colour. There is no need to
  // store an intermediate picture or a pyramid of its highlights.
  if(depth){
   const raw=sample(depth).r,z=viewZ(raw)
   atmosphere(c,eye(st,z,u),z,raw,null,null,u,'low')
  }
  c.assign(max(c,0).mul(1.03))
 }else{
  const halo=sample(bloom).rgb.div(levels)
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
 let lift=vec3(u.day.mul(.55))
 if(!low)lift=lift.sub(vec3(.43,.35,.22).mul(u.clearDay,smoothstep(.012,.063,lum)))
 c.mulAssign(lift.mul(exp(lum.mul(-9))).add(1))
 const v=st.sub(.5)
 c.mulAssign(dot(v,v).mul(-.42).add(1.05))
 const top=peak(c),white=curve(vec3(top)).r,kept=c.div(max(top,.0001)).mul(white)
 c.assign(mix(curve(c),mix(kept,vec3(white),smoothstep(1,14,top)),.38))
 const srgb=mix(c.mul(12.92),pow(max(c,0),vec3(1/2.4)).mul(1.055).sub(.055),c.greaterThan(.0031308))
 return vec4(srgb,1)
}

export function engineOptics(gpu,camera,weather={},quality='balanced'){
 const {renderer}=gpu,graph=frameGraph(gpu),low=quality==='low',levels=low?0:6
 // The grade writes sRGB itself.
 renderer.outputColorSpace=T.LinearSRGBColorSpace
 const u={outside:uniform(1),spray:uniform(new T.Vector3()),bead:varyingProperty('vec3'),lens:uniform(new T.Vector4(0,0,0,0)),viewTo:uniform(new T.Matrix3()),lightDir:uniform(new T.Vector3()),air:uniform(new T.Color()),
  clearDay:uniform(0),visibility:uniform(0),frame:uniform(0),day:uniform(1),dusk:uniform(0),under:uniform(0),owl:uniform(0),dt:uniform(.016),fresh:uniform(1)}
 for(const k of ['clip','inverse','handClip','handInverse','jitter'])u[k]=uniform(new T.Vector2())
 const air=weather.turbulence?.value?airUniforms(u,weather):null
 const shadows=air&&!low?sharedLight(renderer).shadows:null
 const buffers=mrt({output,velocity}).setClearColor('velocity',0,0)
 const projection=new T.Matrix4(),size=new T.Vector2(),previous=new T.Vector3(1e9,0,0)
 const view=new T.Matrix4(),clipNow=new T.Matrix4(),clipWas=new T.Matrix4(),scratch=new T.Matrix4()
 const gone=new T.Vector3(),went=new T.Vector3()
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
  try{renderer.render(scene,eye)}
  finally{eye.projectionMatrix.copy(projection);velocity.setProjectionMatrix(null)}
 }
 graph.pass('world',{reads:[{name:'output',before:true},{name:'depth',before:true}],writes:low?['output','depth']:['output','velocity','depth'],budget:7,draw({read,write,frame}){
  if(weather.echo){
   weather.echo.value=read('output',{before:true}).value
   weather.echoDepth.value=read('depth',{before:true}).value
  }
  renderer.setRenderTarget(write('output'))
  renderer.setMRT(low?null:buffers)
  if(renderer.late){renderer.late.world=write('output');renderer.late.buffers=renderer.getMRT()}
  try{
   // Low has only one world pass. Clear as it opens so the GPU can
   // keep the colour and depth on the tile until that pass ends.
   if(low)renderer.autoClear=true
   else renderer.clear()
   try{draw(frame.scene,camera,false)}finally{if(low)renderer.autoClear=false}
   if(frame.hold)draw(frame.hold.scene,frame.hold.camera,true)
  }finally{renderer.setMRT(null);renderer.setRenderTarget(null)}
 }})
 const viewZ=d=>{
  const hand=d.lessThan(HAND),range=hand.select(u.handClip,u.clip),z=hand.select(d.div(HAND),d)
  return range.x.mul(range.y).div(range.y.sub(z.mul(range.y.sub(range.x)))).mul(hand.select(-1,1))
 }
 function pass(name,reads,target,budget,make,enabled){
  let quad
  graph.pass(name,{reads,writes:target?[target]:[],budget,draw({read,write}){
   if(enabled&&!enabled()){renderer.initRenderTarget(write(target));return}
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
 const picture=low?'output':'picture'
 if(!low){
  pass('linear depth',['depth'],'linear',.1,r=>vec4(viewZ(sample(r('depth')).r)))
  pass('contact',['linear'],'shade',.6,r=>contact(r('linear'),u,quality==='high'))
  pass('soften',['linear','shade'],'soft',.15,r=>soften(r('linear'),r('shade')))
  if(air){
   pass('shafts',['linear'],'beams',.4,r=>shafts(r('linear'),u,shadows,quality==='high'))
   pass('calm',['linear','beams'],'air',.1,r=>calm(r('linear'),r('beams')))
  }
  pass('combine',['output','linear','depth','soft',...air?['air']:[]],'mixed',.3,r=>{
   const raw=sample(r('depth')).r
   return combine(r('output'),r('linear'),r('soft'),viewZ(raw),raw,u,air&&r('air'),quality)
  })
  graph.target('picture',{history:true})
  pass('resolve',['mixed','depth','velocity','walked',{name:'picture',before:true},{name:'depth',before:true}],'picture',.8,r=>
   resolve(r('mixed'),r('depth'),r('velocity'),r('picture',{before:true}),u,r('walked'),r('depth',{before:true}),viewZ))
  graph.target('portrait',{scale:.5})
  pass('melt',['picture','linear'],'portrait',.4,r=>melt(r('picture'),r('linear'),u.lens),()=>u.lens.value.w>0)
 }
 let from=picture
 for(let i=0;i<levels;i++){
  const name='glow'+i,source=from
  graph.target(name,{scale:2**(-1-i)})
  pass(name,[source],name,.08,r=>shrink(r(source),!i))
  from=name
 }
 const meter=low?picture:'glow4'
 for(let i=levels-2;i>=0;i--){
  const name='bloom'+i,source=from,glow='glow'+i
  graph.target(name,{scale:2**(-1-i)})
  pass(name,[source,glow],name,.06,r=>grow(r(source),r(glow)))
  from=name
 }
 graph.target('meter',{width:1,height:1,format:'r32float',history:true})
 pass('exposure',[meter,{name:'meter',before:true}],'meter',.05,r=>expose(r(meter),r('meter',{before:true}),u))
 if(low)pass('grade',[picture,'meter','depth'],null,.45,r=>grade(r(picture),null,r('meter'),0,u,true,null,air&&r('depth'),viewZ))
 else pass('grade',[picture,from,'meter','portrait'],null,.45,r=>grade(r(picture),r(from),r('meter'),levels,u,false,r('portrait')))
 function develop(scene,scale=1,dt=.016,hold=null){
  renderer.getDrawingBufferSize(size)
  const x=Math.max(1,Math.round(size.x*scale)),y=Math.max(1,Math.round(size.y*scale))
  const resize=x!==w||y!==h
  graph.resize(size.x,size.y)
  if(resize){
   w=x;h=y
   graph.target('output',{width:w,height:h,history:true})
   graph.target('depth',{width:w,height:h,depth:true,history:true})
   if(!low){
    const half={width:Math.ceil(w/2),height:Math.ceil(h/2)}
    graph.target('linear',{...half,format:'r32float'})
    if(air)for(const name of ['beams','air'])graph.target(name,{width:Math.ceil(w/4),height:Math.ceil(h/4)})
    graph.target('mixed',{width:w,height:h})
    graph.target('walked',{width:Math.ceil(w/4),height:Math.ceil(h/4),nearest:true})
    graph.target('velocity',{width:w,height:h,format:'rg16float',nearest:true})
    for(const name of ['shade','soft'])graph.target(name,{...half,format:'r8unorm'})
   }
  }
  const under=weather.submerged?.value??0
  gone.copy(camera.position).sub(previous)
  const jump=gone.distanceTo(went.multiplyScalar(dt/Math.max(.001,wentIn)))
  u.fresh.value=resize||under!==u.under.value||jump>5+.6*went.length()?1:0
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
   weather.echoReady.value=u.fresh.value?0:1
  }
  u.outside.value=weather.sheltered?.value?0:1
  if(weather.sprayEye)u.spray.value.copy(weather.sprayEye.value)
  const focus=develop.lens
  if(!low&&focus?.k>0)u.lens.value.set(focus.from,focus.to,size.y*.0135*focus.k,focus.k)
  else u.lens.value.w=0
  track(camera.position,gone,hold)
  previous.copy(camera.position)
  u.under.value=under;u.day.value=weather.day?.value??1;u.dusk.value=weather.dusk?.value??0
  u.owl.value=weather.owl?.value??0;u.dt.value=Math.min(.1,dt);u.frame.value=turn
  turn=(turn+1)%(scale<.75?24:12)
  u.jitter.value.set(low?0:.5-halton(turn+1,2),low?0:halton(turn+1,3)-.5)
  air?.(camera)
  try{graph.run({scene,hold})}finally{
   clipWas.copy(clipNow)
   if(weather.echo)weather.echoClip.value.set(camera.near,camera.far)
   if(under){camera.far=far;camera.updateProjectionMatrix()}
  }
 }
 develop.graph=graph
 return develop
}
