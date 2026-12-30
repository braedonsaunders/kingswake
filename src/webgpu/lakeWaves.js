import {If,float,vec2,vec4,dot,max,min,mix,smoothstep,dFdx,dFdy,abs} from 'three/tsl'
import {bands} from './lakeModes.js'
import {inputs} from './water.js'

function address(u){
 const {spectrum,axes}=inputs(u,'spectrum axes'),n=u.spectrum.value.image.width
 return (at,i,layer,lod)=>{
  const uv=at.div(bands[i].span).add(axes.element(i),.5/n)
  return spectrum.sample(uv).depth(layer).level(lod)
 }
}

// Same band weights as the hull probes. The two small grids turn the
// normal long after a triangle can no longer support their displacement.
export function swell(u){
 const {lee,leeWindow,seaMap,seaWindow,wind,swash,sets}=inputs(u,'lee leeWindow seaMap seaWindow wind swash sets')
 const tile=address(u)
 return (_train,p,r,shore,age,_z,cell=float(.25),previous=false)=>{
  const sea=seaMap.sample(p.mul(seaWindow.zw).add(seaWindow.xy)).level(0).xy.toVar()
  const gain=min(1.85,sea.x.mul(smoothstep(.54,1.48,sea.x).mul(.28).add(1))).toVar()
  const mid=min(.56,gain.mul(smoothstep(1.7,4.6,sea.y).mul(-.76).add(.96))).toVar()
  const near=smoothstep(24,38,r).oneMinus(),shoal=smoothstep(.02,2.85,shore).oneMinus().mul(near)
  const at=p.add(wind.mul(shoal.pow2(),2.4)).toVar()
  const slope=vec2(0).toVar(),h=float(0).toVar(),tip=float(0).toVar(),shift=vec2(0).toVar()
  const power=vec4(gain.pow2().sub(mid.pow2()).max(0).sqrt().div(bands[0].height),
   mid.div(bands[1].height),min(1,gain.mul(1.12)),min(1,gain.mul(3))).toVar()
  for(let i=0;i<3;i++){
   const extent=bands[i].peak
   const fade=smoothstep(.14*extent,.38*extent,cell).oneMinus()
   const q=tile(at,i,previous&&i<2?8+i:2*i,0).mul(fade,power.element(i)).toVar()
   h.addAssign(q.y)
   shift.addAssign(q.xz)
   tip.addAssign(q.w.mul(.52))
  }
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
  const open=mix(lee.sample(p.mul(leeWindow.z).add(leeWindow.xy)).level(0).r,1,smoothstep(67,92,r)).toVar()
  h.mulAssign(open);tip.mulAssign(open);shift.mulAssign(open,run.oneMinus())
  gain.mulAssign(open);tilt.mulAssign(open);spill.mulAssign(open)
  return {h,slope,tip,gain,run,tilt,spill,spent,open,shift,power,at}
 }
}

export function windWaves(u){
 const {wind,seaPower,driftUV}=inputs(u,'wind seaPower driftUV')
 const tile=address(u),n=u.spectrum.value.image.width
 function textureAt(p,r,power,gust,ice,river){
  const slope=vec2(0).toVar(),foam=float(0).toVar(),variance=float(0).toVar()
  // Adapted from three-waterworks oceanSlope. A grazing pixel sweeps a
  // narrow strip of water. Move lost slope energy into the highlight.
  const dx=dFdx(p).toVar(),dy=dFdy(p).toVar(),area=dot(dx,dx).add(dot(dy,dy)).max(1e-8).toVar()
  const aspect=abs(dx.x.mul(dy.y).sub(dx.y.mul(dy.x))).mul(2).div(area)
  const gale=smoothstep(.15,.51,seaPower)
  const shutter=smoothstep(.42,.96,aspect).oneMinus().mul(gale.mul(.47).add(.22)).oneMinus().toVar()
  const footprint=area.sqrt().toVar(),chop=gust.sub(.5).mul(.35).add(1).toVar()
  for(const [i,{span,peak}] of bands.entries()){
   const lod=footprint.mul(n*.83/span).max(1).log2()
   const q=tile(p,i,2*i+1,lod).toVar()
   const fade=smoothstep(.16*peak,.54*peak,footprint).oneMinus()
   const a=power.element(i).mul(i<2?1:chop.mul(i===2?.56:.34))
   const resolved=i<2?fade:fade.mul(shutter)
   slope.subAssign(q.xy.mul(a,resolved))
   foam.addAssign(q.z.mul([1,.64,.2,.04][i],a))
   variance.addAssign(q.w.sub(dot(q.xy,q.xy).mul(resolved.pow2())).max(0).mul(a.pow2()))
  }
  const rows=vec2(dot(p,wind),dot(p,vec2(wind.y.negate(),wind.x))).add(driftUV.yx).toVar()
  const live=ice.oneMinus().mul(river.oneMinus())
  const rough=variance.mul(9).add(footprint.mul(.035).min(.16).mul(seaPower)).sqrt().mul(live).saturate()
  return {slope:slope.mul(live),rough,rows,foam:foam.mul(live)}
 }
 const displace=(p,r,w,river)=>w.shift.mul(river.oneMinus())
 return {textureAt,displace}
}
