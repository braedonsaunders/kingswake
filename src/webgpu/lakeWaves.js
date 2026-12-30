import {If,float,vec2,vec4,dot,max,min,mix,smoothstep,dFdx,dFdy} from 'three/tsl'
import {reach} from './waterSea.js'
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
  const sea=seaMap.sample(p.mul(seaWindow.zw).add(seaWindow.xy)).level(0).toVar()
  const gain=min(1.85,sea.x.mul(smoothstep(.54,1.48,sea.x).mul(.28).add(1))).toVar()
  const mid=min(.56,gain.mul(smoothstep(1.7,4.6,sea.y).mul(-.76).add(.96,smoothstep(1,1.65,gain).mul(.11)))).toVar()
  const near=smoothstep(24,38,r).oneMinus(),shoal=smoothstep(.02,2.85,shore).oneMinus().mul(near)
  const at=p.add(wind.mul(shoal.pow2(),2.4)).toVar()
  const slope=vec2(0).toVar(),h=float(0).toVar(),tip=float(0).toVar(),shift=vec2(0).toVar()
  const power=vec4(gain.pow2().sub(mid.pow2()).max(0).sqrt().div(bands[0].height),
   mid.div(bands[1].height),min(1,gain.mul(1.12)),min(1,gain.mul(6.5))).toVar()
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
  const tilt=float(0).toVar(),spill=float(0).toVar(),spent=float(0).toVar(),exposure=float(1).toVar()
  If(run.greaterThan(0),()=>{
   // Match the offshore sample used by the hull and the wet rock.
   const upwind=p.sub(sea.zw.mul(reach).div(sea.zw.length().max(.001)))
   const swell=seaMap.sample(upwind.mul(seaWindow.zw).add(seaWindow.xy)).level(0).xy.toVar()
   exposure.assign(smoothstep(.32,1.08,swell.x).mul(smoothstep(1.1,3.4,swell.y)))
   const along=swash.z.add(dot(p,vec2(.13,.21))),cross=swash.w.add(dot(p,vec2(.72,-.46)))
   const shallow=max(0,shore).mul(-2).exp()
   const phase=swash.x.sub(swash.y.mul(age)).add(shore.mul(5.4),shallow.oneMinus().mul(1.1),along,along.mul(2.4).sin().mul(.47),cross.sin().mul(.31))
   const s=phase.sin().toVar(),c=phase.cos().toVar(),push=s.mul(.5).add(.5)
   const peak=s.add(s.pow2().mul(2).sub(1).mul(.22),s.mul(c,.3))
   // Four or five waves to a set. Its envelope travels more slowly
   // than the individual crests, just as in the hull samples.
   const group=sets.sub(swash.y.mul(age,.217)).add(shore.mul(.88),along.mul(.4))
   const size=group.sin().mul(.27).add(.93,group.mul(2).add(.83).sin().mul(.115))
   const depth=smoothstep(.02,.46,shore),strength=min(.46,gain.mul(.54)).mul(size,mix(.36,1,exposure))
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
   spill.mulAssign(exposure);spent.mulAssign(exposure)
   exposure.assign(mix(1,exposure,run))
   slope.mulAssign(run.mul(.83).oneMinus())
  })
  const open=mix(lee.sample(p.mul(leeWindow.z).add(leeWindow.xy)).level(0).r,1,smoothstep(67,92,r)).toVar()
  h.mulAssign(open);tip.mulAssign(open);shift.mulAssign(open,run.oneMinus())
  gain.mulAssign(open);tilt.mulAssign(open);spill.mulAssign(open)
  return {h,slope,tip,gain,run,tilt,spill,spent,exposure,open,shift,power,at,direction:sea.zw}
 }
}

export function windWaves(u){
 const {sweep,wind,aloft}=inputs(u,'sweep wind aloft')
 const tile=address(u),n=u.spectrum.value.image.width
 function textureAt(p,facePoint,elevation,power,gust,ice,river,broad,narrow){
  // A pixel integrates a patch on the water and travels during the
  // exposure. Add the variances of those three intervals. A sinusoid
  // of wavenumber k retains exp(-variance*k*k/2) of its amplitude.
  const dx=dFdx(p),dy=dFdy(p)
  // Looking down, much of the apparent motion follows the same
  // visible patch from frame to frame. Keep its small ripples.
  const flight=smoothstep(.015,.36,aloft)
  const travel=sweep.mul(flight.mul(-.56).add(1))
  const width2=dot(dx,dx).add(dot(dy,dy),travel.pow2()).toVar()
  const width=width2.max(1e-9).sqrt().toVar()
  const ripples=gust.mul(.55).add(.57).mul(smoothstep(-.35,.14,elevation).mul(.51).add(.49)).toVar()
  const normal=vec2(0).toVar(),lost=float(0).toVar(),foam=float(0).toVar(),grain=float(0).toVar()
  for(const [i,band] of bands.entries()){
   // The wind ruffles the weather face before spilling over the
   // ridge. Keep the trough to leeward broad and dark.
   if(i===2){
    const gale=smoothstep(.29,.96,power.x)
    const face=smoothstep(-.045,.21,dot(normal,wind).negate())
    // Keep relief on the rising face, but let it die as the face
    // overturns. Otherwise the short waves pinch into bright combs.
    const lip=smoothstep(.17,.42,normal.length()).mul(gale)
    ripples.mulAssign(face.mul(.36).add(1,flight.mul(.29)),lip.mul(.63).oneMinus())
   }
   const scale=power.element(i).mul(i<2?1:ripples.mul(i===2?.93:mix(.72,.49,smoothstep(.33,.9,power.x))))
   const k=2*Math.PI/band.peak
   const retain=width2.mul(-k*k/24).exp()
   const level=width.mul(n/band.span).max(1).log2()
   // The small ripples form on the moving surface. Their spacing
   // stays in metres even where the long train compresses the mesh.
   // Offset only the short normals. A small phase difference between
   // neighbouring tiles hides the repeat without moving a hull or crest.
   const at=i<2?p:mix(p,facePoint,i===2?.62:.91).add((i===2?broad:narrow).sub(.5).mul(i===2?4:1))
   const q=tile(at,i,i*2+1,level).toVar()
   const mean=q.xy.mul(retain).toVar()
   // The short waves still stipple the sky in sheltered water. Use
   // their filtered slopes before scaling down the height in the lee.
   if(i>=2)grain.addAssign(dot(mean,wind).mul(i===2?.58:2.85))
   normal.subAssign(mean.mul(scale))
   lost.addAssign(max(0,q.w.sub(dot(mean,mean))).mul(scale.pow2()))
   foam.addAssign(q.z.mul(scale,[1,.64,.2,.04][i]))
  }
  const water=ice.oneMinus().mul(river.oneMinus())
  const rough=lost.sqrt().mul(3.2,water).saturate()
  return {slope:normal.mul(water),rough,foam:foam.mul(water),grain:grain.mul(water)}
 }
 const displace=(p,r,w,river)=>w.shift.mul(river.oneMinus())
 return {textureAt,displace}
}
