import {Loop,If,float,vec2,dot,max,min,mix,smoothstep} from 'three/tsl'
import {bands} from './lakeSpectrum.js'
import {inputs} from './water.js'

// The launch point of spindrift and the vertices use the same train.
// Sample age seconds back for a droplet that has already left the water.
export function swell(u){
 const {lee,leeWindow}=inputs(u,'lee leeWindow')
 const {seaMap,seaWindow,wind,swash,sets,rates}=inputs(u,'seaMap seaWindow wind swash sets rates')
 return (train,p,r,shore,age)=>{
  const gain=seaMap.sample(p.mul(seaWindow.zw).add(seaWindow.xy)).level(0).x.toVar()
  const near=smoothstep(24,38,r).oneMinus(),shoal=smoothstep(.02,2.85,shore).oneMinus().mul(near)
  const at=p.add(wind.mul(shoal.pow2(),2.4)).toVar()
  const slope=vec2(0).toVar(),h=float(0).toVar(),tip=float(0).toVar()
  Loop(u.train.value.length,({i})=>{
   const q=train.element(i).toVar(),k=q.xy.length(),phase=dot(q.xy,at).add(q.z,rates.element(i).mul(age))
   const s=phase.sin().toVar(),a=q.w.mul(gain,smoothstep(64,235,r.mul(k)).oneMinus())
   const harmonic=shoal.mul(.16).add(.09)
   h.addAssign(a.mul(s.add(harmonic.mul(s.pow2().mul(2).sub(1)))))
   slope.subAssign(q.xy.mul(a,phase.cos(),s.mul(harmonic,4).add(1)))
   tip.addAssign(a.mul(k,s))
  })
  // Same bound wave and variance correction as the hull samples.
  const bend=smoothstep(.52,1.52,gain).mul(.39)
  const crest=h.div(max(.0001,gain)).toVar(),scale=bend.pow2().div(16).oneMinus()
  slope.mulAssign(crest.mul(bend,2).add(1).mul(scale))
  h.assign(h.add(bend.mul(h.mul(crest).sub(gain.div(16)))).mul(scale))
  // Refraction turns the final crests along the depth contours. Their
  // spacing shortens in the last metre. The front leans up the beach,
  // then drains more slowly through the foam left by the previous wave.
  const run=near.mul(smoothstep(.48,1.94,shore).oneMinus()).toVar()
  const tilt=float(0).toVar(),spill=float(0).toVar(),spent=float(0).toVar()
  If(run.greaterThan(0),()=>{
   const along=swash.z.add(dot(p,vec2(.13,.21))),cross=swash.w.add(dot(p,vec2(.72,-.46)))
   const shallow=max(0,shore).mul(-2).exp()
   const phase=swash.x.sub(swash.y.mul(age)).add(shore.mul(5.4),shallow.oneMinus().mul(1.1),along,along.mul(2.4).sin().mul(.47),cross.sin().mul(.31))
   const s=phase.sin().toVar(),c=phase.cos().toVar(),push=s.mul(.5).add(.5)
   const peak=s.add(s.pow2().mul(2).sub(1).mul(.22),s.mul(c,.3))
   // Four or five waves to a set. Its envelope travels more slowly
   // than the individual crests, just as in the hull samples.
   const group=sets.sub(swash.y.mul(age,.217)).add(shore.mul(.88),along.mul(.4))
   const size=group.sin().mul(.27).add(.93,group.mul(2).add(.83).sin().mul(.115))
   const depth=smoothstep(.02,.46,shore),strength=min(.46,gain.mul(.54)).mul(size)
   // The curling lip outruns its trailing foam. When the thin wash
   // returns, the weaker line below it moves back out down the beach.
   const recede=phase.sub(shore.mul(9.2)).add(.49)
   const trace=smoothstep(.55,.99,recede.sin()).mul(smoothstep(.62,1.58,shore).oneMinus())
   spent.assign(trace.mul(size,run,smoothstep(.14,.59,gain)))
   const surge=push.pow2().mul(1.1).sub(.1)
   h.assign(mix(h,mix(surge,peak,depth).mul(strength),run))
   const lean=c.add(s.mul(c,.88),c.pow2().sub(s.pow2()).mul(.3))
   tilt.assign(mix(push.mul(c,1.1),lean,depth).mul(strength,run,shallow.mul(2.2).add(5.4)))
   spill.assign(smoothstep(.17,1.06,peak.mul(size)).mul(run,smoothstep(.12,.45,gain)))
   slope.mulAssign(run.mul(.83).oneMinus())
  })
  // Sample the same byte as waveTrain.wave, feathering before
  // the edge of the fine wind survey.
  const open=mix(lee.sample(p.mul(leeWindow.z).add(leeWindow.xy)).level(0).r,1,smoothstep(67,92,r)).toVar()
  h.mulAssign(open);slope.mulAssign(open);tip.mulAssign(open)
  gain.mulAssign(open);tilt.mulAssign(open);spill.mulAssign(open)
  return {h,slope,tip,gain,run,tilt,spill,open,spent}
 }
}

export function windWaves(u){
 const {spectrum,axes,wind,seaPower,driftUV}=inputs(u,'spectrum axes wind seaPower driftUV')
 const count=u.axes.value.length,n=u.spectrum.value.image.width
 const layers=bands.slice(0,count).map(({span},i)=>{
  const a=axes.element(i),axis=a.xy,cross=vec2(a.y.negate(),a.x)
  const local=p=>vec2(dot(axis,p),dot(cross,p)).div(span).add(a.zw)
  const world=p=>axis.mul(p.x).add(cross.mul(p.y))
  return {local,world,span}
 })
 function displace(p,r,w,river){
  const shift=vec2(0).toVar()
  const gain=min(1.14,w.gain.mul(3)).mul(w.run.oneMinus(),river.oneMinus())
  for(let i=0;i<Math.min(2,count);i++){
   const {local,world}=layers[i],fade=smoothstep(20,92,r.mul(i?4:1)).oneMinus()
   const q=spectrum.sample(local(p)).depth(i*2).level(0).mul(gain,fade)
   shift.addAssign(world(q.xz));w.h.addAssign(q.y);w.tip.addAssign(q.w.mul(i?.21:.75))
  }
  return shift
 }
 function textureAt(p,r,gain,gust,ice,river){
  const slope=vec2(0).toVar(),foam=float(0).toVar(),variance=float(0).toVar()
  const footprint=max(.0001,p.fwidth().length()).toVar()
  const chop=mix(smoothstep(.19,.78,gust),gust.mul(.48).add(.79),smoothstep(.05,.43,seaPower))
  for(const [i,{local,world,span}] of layers.entries()){
   const lod=footprint.mul(n*.73/span).log2().max(0)
   const q=spectrum.sample(local(p)).depth(i*2+1).level(lod).toVar()
   const far=smoothstep(85,820,r.mul([1,4,16][i])).oneMinus()
   slope.subAssign(world(q.xy).mul(far))
   // A breaking edge spills over two to three decimetres. Filter
   // only its footprint here, leaving the facets under it sharp.
   const cover=i?q.z:spectrum.sample(local(p)).depth(1).level(lod.max(1.28)).z
   foam.addAssign(cover.mul(far,[1,.48,.12][i]))
   variance.addAssign(q.w.sub(dot(q.xy,q.xy).mul(far,far)).max(0))
  }
  const rows=vec2(dot(p,wind),dot(p,vec2(wind.y.negate(),wind.x))).add(driftUV.yx).toVar()
  const beyond=smoothstep(25,135,r).mul(smoothstep(.035,.26,seaPower))
  If(r.greaterThan(25),()=>{
   const a=layers[0],b=layers[1%count]
   // The gust field bends the long rows and hides the repeat of the
   // small FFT tile. Wind coordinates wrap every 256 metres.
   rows.x.addAssign(gust.sub(.5).mul(17,beyond))
   const coarse=spectrum.sample(rows.mul(1/256)).depth(1).level(footprint.mul(.82).max(1).log2())
   const broad=spectrum.sample(rows.yx.mul(vec2(1/256,-2/256))).depth(1).level(footprint.mul(.91).max(1).log2())
   slope.subAssign(a.world(coarse.xy).mul(beyond,.82).add(b.world(broad.xy).mul(beyond,.51)))
   // Breakers run across the wind. A gust opens several rows at
   // once, leaving wide patches of clear water between them from the air.
   // At a distance one pixel spans many short breaking crests. The
   // third channel holds their mean coverage in every mip.
   const footprintAlong=max(footprint.mul(n*3/256),r.mul(n/32768))
   const streak=spectrum.sample(rows.yx.mul(vec2(1/256,-6/256))).depth(1).level(footprintAlong.max(1).log2()).z
   foam.assign(mix(foam,streak.mul(1.94).add(coarse.z.mul(.14)),beyond))
  })
  const power=min(1.14,gain.mul(3)).mul(ice.oneMinus(),river.oneMinus())
  slope.mulAssign(chop.mul(power))
  const rough=variance.mul(17).add(footprint.mul(.15).min(.45).mul(seaPower)).sqrt().mul(power).saturate()
  return {slope,rough,rows,chop:chop.mul(power),foam:foam.mul(power)}
 }
 return {displace,textureAt}
}
