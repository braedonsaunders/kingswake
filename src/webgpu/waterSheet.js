import {insideDock} from './dryDock.js'
import {northWindows} from './stillReflection.js'
import {packedSnow} from './landSnow.js'
import * as T from 'three/webgpu'
import {iceHeight,plateSize,ragged} from '../../shared/ice.js'
import {screenSize,screenCoordinate,cameraPosition,positionGeometry,Fn,uint,vec3,vec2,sin,float,varying,property,array,ivec2,int,Loop,dot,If,Continue,select,smoothstep,dFdx,dFdy,sqrt,max,abs,length,sub,mix,vec4,Discard,clamp,min,add,div,bool,mul,step,fract,Break,pow,normalize} from 'three/tsl'
import {dither} from '../light.js'
import {inputs} from './water.js'
import {iceField} from './waterIce.js'

// The same integer hash as the ice under the player's feet.
const iceHash=Fn(([c])=>{
 const h=uint(c.x).mul(uint(0x27d4eb2d)).bitXor(uint(c.y).mul(uint(0x165667b1))).toVar()
 h.assign(h.bitXor(h.shiftRight(15)).mul(uint(0x85ebca6b)))
 h.assign(h.bitXor(h.shiftRight(13)).mul(uint(0xc2b2ae35)))
 return h.bitXor(h.shiftRight(16))
})
const iceSeed=Fn(([c])=>{
 const h=iceHash(c)
 return vec3(vec2(h.bitAnd(uint(2047)),h.shiftRight(11).bitAnd(uint(2047))).mul(.8).div(2047).add(.1),float(h.shiftRight(22)).div(1023).mul(2).sub(1))
})

export function sheetMaterial(u,own){
 const {underNet}=inputs(own,'underNet')
 const {icePlace,iceAt,iceMargin}=iceField(u)
 const {iceLevel,iceThaw}=inputs(u,'iceLevel iceThaw')
 const {iceGrain,iceBlow,iceRun,iceHull,iceSize,iceLay}=inputs(own,'iceGrain iceBlow iceRun iceHull iceSize iceLay')
 const iceRel=varying(positionGeometry.xz),pixel=vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y))
 const iceRough=property('float'),iceN=property('vec3'),iceDx=property('vec2'),iceDy=property('vec2')
 const icePick=property('int'),iceNext=property('int'),iceWay=property('vec2')
 const iceSeeds=array('vec3',9).toVar()
 const delta=n=>ivec2(n.mod(int(3)),n.div(int(3))).sub(ivec2(1))
 // Find the nearest centre, then the closest boundary with any neighbour.
 function iceCell(at,f,seed,rim){
  const best=float(99).toVar()
  icePick.assign(0)
  Loop(9,({i})=>{
   const offset=delta(i),q=iceSeed(at.add(offset)).toVar()
   q.xy.addAssign(vec2(offset).sub(f))
   iceSeeds.element(i).assign(q)
   const d=dot(q.xy,q.xy)
   If(d.lessThan(best),()=>{best.assign(d);icePick.assign(i)})
  })
  seed.assign(iceSeeds.element(icePick))
  rim.assign(9)
  Loop(9,({i})=>{
   If(i.equal(icePick),()=>{Continue()})
   const q=iceSeeds.element(i).xy,d=q.sub(seed.xy),e=q.add(seed.xy).mul(.5).dot(d).div(d.length())
   If(e.lessThan(rim),()=>{rim.assign(e);iceNext.assign(i);iceWay.assign(d.div(d.length()))})
  })
  return at.add(delta(icePick))
 }
 function iceFloe(at,g,many,crowd,room,aa,push,into,own,way){
  const p=g.mul(many),s=vec3(0).toVar(),r=float(0).toVar()
  const id=iceCell(at.add(ivec2(40009,-50021)).mul(int(many)).add(ivec2(p.floor())),p.fract(),s,r)
  own.assign(float(iceHash(id.add(ivec2(3,1))).bitAnd(uint(1023))).div(1023))
  way.assign(iceWay)
  const size=float(plateSize).div(many),far=s.xy.length(),edge=own.mul(43).fract().mul(.28).add(.5).sub(far)
  // Corners are the first to go.
  If(edge.lessThan(r),()=>{r.assign(edge);way.assign(s.xy.negate().div(far.max(.01)))})
  into.assign(r.mul(size).sub(own.mul(13.7).fract().mul(.3).add(.02).mul(room,size.mul(.5).min(1)).add(.03)).sub(push))
  return select(own.lessThan(crowd),smoothstep(aa.negate(),aa,into),0)
 }
 const iceTex=(q,size)=>iceGrain.sample(q.div(size)).grad(iceDx.div(size),iceDy.div(size))
 const iceTurn=Fn(([v])=>{
  return vec2(dot(v,vec2(.84,.5426)),dot(v,vec2(-.5426,.84)))
 })
 // Lumps of one size as a height, with its slopes along and across the wind.
 const iceLumps=Fn(([q,size,reach,pick])=>{
  const h=dot(iceTex(q,size),pick).toVar()
  return vec3(h,dot(iceTex(q.add(vec2(reach,0)),size),pick).sub(h).div(reach),dot(iceTex(q.add(vec2(0,reach.mul(.4))),size),pick).sub(h).div(reach.mul(.4)))
 })
 const skinOf=Fn(()=>{
  const rel=iceRel.toVar()
  const ax=dFdx(rel).toVar(),ay=dFdy(rel).toVar()
  const major=sqrt(max(dot(ax,ax),dot(ay,ay))).toVar(),area=abs(ax.x.mul(ay.y).sub(ax.y.mul(ay.x))).toVar()
  // Metres of ice to one point of the picture.
  const px=sqrt(area).toVar(),range=length(rel).toVar()
  const [at,f]=icePlace(rel)
  const here=iceAt(at,f).toVar()
  // Farther off than the tiles reach there is only the white.
  const known=sub(1,smoothstep(7300,8200,range)).toVar()
  here.assign(mix(vec4(40,.42,0,1),here,known))
  If(here.w.lessThan(.25).or(insideDock(rel)),()=>{
   Discard()
  })
  const base=iceLevel.sub(here.y).sub(iceThaw.mul(.56,here.z)).toVar(),cold=clamp(base.add(.16).div(.14),0,1).toVar()
  const edge=max(0,sub(1.09,iceLevel).mul(25)).toVar(),gap=here.x.sub(edge).toVar()
  // As much of this point as is closed, when plates are too small to see.
  const foot=min(major,abs(dFdx(gap)).add(abs(dFdy(gap))).add(px.mul(.35))).toVar()
  const shut=max(clamp(add(.5,gap.div(max(5.2,foot))),0,1),sub(1,div(44,max(foot,44)))).mul(smoothstep(-.012,.012,base)).toVar()
  const sure=gap.greaterThan(13).and(base.greaterThan(.05)).toVar(),gone=gap.lessThan(-13).or(base.lessThan(-.06)).toVar()
  const blur=smoothstep(2.4,4.6,px).toVar(),pick=dither(pixel).toVar()
  const holds=bool(sure).toVar(),strength=base.toVar()
  const seed=vec3(0).toVar()
  const rim=float(9).toVar(),lip=float(99).toVar()
  const lipWay=vec2(0).toVar()
  const plate=ivec2(at).toVar()
  const cells=blur.lessThan(1).and(gone.not()).and(here.x.lessThan(30).or(sure.not())).toVar()
  If(cells,()=>{
   plate.assign(iceCell(at,f,seed,rim))
   rim.mulAssign(plateSize)
   If(sure.not().and(gone.not()),()=>{
    strength.assign(iceMargin(iceAt(at,seed.xy.add(f)),seed.z.mul(ragged)))
    holds.assign(strength.greaterThanEqual(0))
    // How far it is to open water, for whoever stands on a sound plate.
    If(holds.and(px.lessThan(1.2)),()=>{
     Loop({start: 0,end: 9,name: 'n'},({n})=>{
      If(n.equal(icePick),()=>{
       Continue()
      })
      const d=iceSeeds.element(n).xy.sub(seed.xy).toVar()
      const e=dot(mul(.5,iceSeeds.element(n).xy.add(seed.xy)),d).div(length(d)).mul(plateSize).toVar()
      If(e.lessThan(min(lip,3.2)).and(iceMargin(iceAt(at,iceSeeds.element(n).xy.add(f)),iceSeeds.element(n).z.mul(ragged)).lessThan(0)),()=>{
       lip.assign(e)
       lipWay.assign(d.div(length(d)))
      })
     })
    })
   })
  })
  // --- What lies on the ice ---
  iceDx.assign(iceTurn(ax))
  iceDy.assign(iceTurn(ay))
  const local=iceTurn(rel).toVar(),q=iceLay.add(local).toVar()
  const grain=span=>local.add(iceLay.mod(span))
  // Several sizes that never come round together, so that no patch is met twice.
  const t0=iceTex(q,vec2(1440,480)).toVar(),t1=iceTex(q.add(vec2(37,11)),vec2(450,144)).toVar(),t2=mix(iceTex(q,vec2(72,18)),vec4(.5),smoothstep(.7,3,px)).toVar()
  const land_=iceTex(q.yx.add(vec2(911,170)),vec2(4800,7200)).r.toVar(),mid=iceTex(q.add(vec2(5,71)),vec2(800,225)).r.toVar()
  const lay=add(.5,mul(.75,land_.sub(.5))).add(mul(.5,t0.b.sub(.5))).add(mul(.42,mid.sub(.5))).add(mul(.34,t1.r.sub(.5)).add(mul(.2,t1.b.sub(.5))).mul(sub(1,mul(.7,smoothstep(3,9,px))))).add(mul(.2,t2.r.sub(.5))).add(mul(.1,t2.g.sub(.5))).toVar()
  // Blown clear in long patches. Grey where the snow has soaked and frozen.
  const soft=add(.012,mul(.02,smoothstep(.3,6,px))).add(mul(.05,smoothstep(3,12,px))).toVar()
  const scour=smoothstep(.53,.69,t2.b.mul(.67).add(t1.g.mul(.33))).mul(.18)
  lay.subAssign(scour)
  const snow=smoothstep(sub(.375,soft),add(.375,soft),lay.sub(mul(.12,iceThaw)).sub(mul(.1,sub(1,smoothstep(.2,.75,iceLevel))))).toVar()
  const grey=smoothstep(.3,.385,lay.add(mul(.12,t2.b.sub(.5)))).toVar()
  const white=vec3(.86,.89,.93).mul(add(.93,sub(.24,mul(.16,smoothstep(3,9,px))).mul(t1.r.sub(.5))).add(mul(.2,t0.g.sub(.5))).add(mul(.16,t2.r.sub(.5)))).toVar()
  // Scoured ice still has cloudy seams and long drifts of frost.
  // Leave the deep blue reflection to open water between the floes.
  const clear=mix(vec3(.178,.235,.268),vec3(.35,.415,.46),grey).mul(add(.8,mul(.5,t2.b))).toVar()
  const frost=smoothstep(.49,.68,t2.g.mul(.68).add(t2.r.mul(.32)))
  clear.assign(mix(clear,white,frost.mul(.29)))
  // From high up a bare patch is mostly the thin streaks of snow that lie on it.
  clear.assign(mix(clear,white.mul(.72),mul(.55,smoothstep(1.5,9,px))))
  If(snow.lessThan(.99).and(px.lessThan(1.1)),()=>{
   // Long cracks of the cold nights, white in the dark ice. They bend, they
   // end, and they seldom meet.
   const big=at.add(int(30000)).div(int(7)).sub(int(4285)).toVar()
   const s4=vec3(0).toVar()
   const r4=float(0).toVar()
   const t4=iceTex(q.add(vec2(17,29)),vec2(61,53)).toVar()
   const one=iceCell(big.add(ivec2(9311,int(-7177))),vec2(at.sub(big.mul(7))).add(f).div(7).add(t1.rg.sub(.5).mul(.4)).add(t4.rg.sub(.5).mul(.34)).add(t2.rb.sub(.5).mul(.1)),s4,r4).toVar()
   const tie=float(iceHash(one.add(big).add(ivec2(add(9311,iceNext.mod(int(3))).sub(1),iceNext.div(int(3)).sub(7178)))).bitAnd(uint(255))).div(255).toVar()
   const w=add(.03,mul(.06,t2.g).mul(tie)).toVar()
   r4.assign(abs(r4.mul(43.4)))
   clear.assign(mix(clear,vec3(.62,.7,.75),step(tie,.5).mul(sub(1,smoothstep(w,w.add(max(px,.03)),r4))).mul(min(1,div(.12,max(px,.001)))).mul(.85)))
  })
  const heel=packedSnow(rel,cameraPosition.xz)
  const skin=mix(clear,white.mul(heel.mul(vec3(.53,.44,.34)).oneMinus()),snow).toVar()
  const rough=mix(mix(.46,.66,grey),.97,snow).toVar()
  // Hard ridges the wind has carved, and the long low swells beyond them.
  const low=sub(1,smoothstep(1.2,6,px)).toVar(),fine=sub(1,smoothstep(.05,.42,px)).toVar()
  const tilt=vec2(0).toVar()
  If(low.greaterThan(.01),()=>{
   const h=iceLumps(q,vec2(144,36),max(1.2,px),vec4(.62,0,.38,0)).toVar()
   tilt.addAssign(h.yz.mul(.62,low).mul(add(.3,mul(.7,snow))))
  })
  If(fine.greaterThan(.01),()=>{
   const h=iceLumps(q.add(vec2(3,7)),vec2(20,5),max(.09,px),vec4(0,.3,.7,0)).toVar()
   // A shallow windward slope ends in a steep lip on the lee side.
   const ridge=smoothstep(.43,.57,h.x).mul(snow).toVar()
   tilt.addAssign(h.yz.mul(.17,fine).mul(add(.12,mul(.88,snow),ridge.mul(ridge.oneMinus(),6))))
   skin.mulAssign(add(1,h.x.sub(.5).mul(.18,fine).mul(snow)))
   const rime=smoothstep(.53,.69,h.x.add(t2.b.sub(.5).mul(.22)))
   skin.assign(mix(skin,white,rime.mul(fine,snow.oneMinus(),.52)))
  })
  // At one's feet: crusts broken off at the lee side, and the grain of the snow.
  const feet=sub(1,smoothstep(.006,.05,px)).toVar()
  If(feet.greaterThan(.01),()=>{
   // Choose whole repeats within the 14.4 km ice origin wrap.
   const flake=vec2(14400/2769,14400/6857),grainSize=vec2(14400/17349,14400/20282)
   const h=iceLumps(grain(flake).add(vec2(1,4)).add(t2.rb.sub(.5).mul(2)),flake,max(.02,px),vec4(.45,0,.55,0)).toVar(),k=iceLumps(grain(grainSize),grainSize,max(.004,px),vec4(0,.5,0,.5)).toVar()
   const crust=smoothstep(.46,.54,h.x).toVar()
   // Air caught under the clear skin shows in tiny white clusters.
   const bubbles=smoothstep(.61,.73,k.x.add(h.x.sub(.5).mul(.38)))
   skin.assign(mix(skin,white,bubbles.mul(feet,snow.oneMinus(),.58)))
   tilt.addAssign(h.yz.mul(.09).mul(add(.4,mul(1.6,crust).mul(crust.oneMinus()).mul(4))).add(k.yz.mul(.0045)).mul(feet).mul(add(.1,mul(.9,snow))))
   skin.mulAssign(add(1,crust.sub(.5).mul(.1).add(k.x.sub(.5).mul(.16)).mul(feet).mul(add(.25,mul(.75,snow)))))
  })
  // Near the track the sheet has been broken and has frozen together again.
  const frozen=smoothstep(.43,.58,t0.r.mul(.58).add(mid.mul(.42)).add(mul(.22,t1.b.sub(.5)))).mul(cold).toVar()
  const worked=sub(1,smoothstep(18,30,here.x)).mul(frozen.oneMinus()).mul(sub(1,smoothstep(4,44,here.x.add(mul(22,mid.sub(.5)))))).mul(cold,known).toVar()
  skin.assign(mix(skin,vec3(.41,.485,.55).mul(add(.8,mul(.4,t2.r))),worked.mul(sub(1,smoothstep(.36,.56,t1.b.mul(.6).add(t2.b.mul(.4))))).mul(.75)))
  If(cells,()=>{
   const own=float(iceHash(plate.add(ivec2(17,5))).bitAnd(uint(255))).div(255).toVar(),sharp=blur.oneMinus().toVar()
   const other=at.add(ivec2(iceNext.mod(int(3)).sub(1),iceNext.div(int(3)).sub(1))).toVar()
   // Only here and there has a crack stayed open to be seen.
   const pair=float(iceHash(plate.add(other)).bitAnd(uint(255))).div(255).toVar(),shown=step(pair,mul(.6,worked).mul(worked)).toVar()
   skin.mulAssign(add(1,own.sub(.62).mul(.16,worked).mul(sharp)))
   tilt.addAssign(vec2(own,fract(own.mul(7.3))).sub(.5).mul(.07,worked).mul(sharp))
   const w=add(.02,mul(.2,pair).mul(t2.g)).toVar()
   const seam=sub(1,smoothstep(w,w.add(.05).add(px.mul(.7)),rim.add(mul(.34,t2.b.sub(.5))))).toVar()
   skin.assign(mix(skin,mix(vec3(.3,.375,.42),white.mul(.98),smoothstep(.42,.56,t2.r)),seam.mul(shown,.62).mul(sharp).mul(min(1,div(.3,max(px,.05))))))
  })
  // The same pressure ridge and its drift as the runners feel (iceRig).
  // Put a narrow blue shadow under the lip, fading into the distant sheet.
  If(range.lessThan(240).and(holds),()=>{
   const p=vec2(at).add(f).mul(plateSize).toVar()
   const along=dot(p,vec2(.021,.015)).toVar(),across=dot(p,vec2(-.032,.044))
   const wave=sin(across.add(sin(along.mul(1.83)).mul(.54)).add(sin(p.x.mul(.18)).mul(.14))).toVar()
   const bank=sin(along).toVar(),fade=smoothstep(130,240,range).oneMinus()
   const ridge=smoothstep(.32,.46,bank).mul(smoothstep(.04,.1,abs(wave)).oneMinus(),fade)
   const drift=smoothstep(.09,.28,bank).mul(smoothstep(.08,.22,abs(wave.sub(.21))).oneMinus(),fade)
   skin.assign(mix(skin,white,drift.mul(.77)))
   skin.assign(mix(skin,mix(vec3(.22,.31,.38),white,smoothstep(-.041,.023,wave.add(t2.b.sub(.5).mul(.061)))),ridge.mul(.84)))
   tilt.addAssign(vec2(-.22,.31).mul(ridge,wave.mul(14)))
   skin.assign(mix(skin,clear.mul(.81),smoothstep(.1,.17,strength).oneMinus().mul(fade,.6)))
  })
  // Water has washed up over the edge and frozen there.
  If(lip.lessThan(3),()=>{
   const wash=sub(1,smoothstep(.15,add(1.1,mul(1.7,t2.r)),lip.add(mul(.8,t2.b.sub(.5))))).toVar()
   skin.assign(mix(skin,vec3(.34,.43,.48).mul(add(.75,mul(.5,t2.g))),wash.mul(.72)))
   rough.assign(mix(rough,.4,wash.mul(.8)))
   tilt.subAssign(iceTurn(lipWay).mul(.5).mul(sub(1,smoothstep(0,.3,lip))).mul(sub(1,smoothstep(.1,.4,px))))
  })
  // --- Where it does not bear ---
  // Grey new ice, loose floes and the black water between them.
  const inside=max(0,gap.negate()).toVar(),far=float(0).toVar()
  // The last ship's own dark thread wanders between the banks it has thrown up.
  const reach_=smoothstep(.4,.6,iceTex(q.add(vec2(333,91)),vec2(1440,1200)).b).toVar()
  const heavy=mix(1,mix(.22,.86,reach_),smoothstep(0,mix(13,20,reach_),inside.add(mul(26,t1.b.sub(.5))).add(mul(20,mid.sub(.5))))).mul(cold).toVar()
  heavy.assign(max(heavy,mul(.8,sub(1,smoothstep(0,.05,base.negate()))).mul(cold.oneMinus())))
  // Dark young ice is the very same plate that gives the walker a warning.
  skin.assign(mix(skin,vec3(.033,.085,.116).mul(add(.76,mul(.5,t2.g))),sub(1,smoothstep(0,.085,strength)).mul(.73)))
  const wake=float(0).toVar(),stroke=float(0).toVar()
  Loop(12,({i})=>{
   const h=iceHull.element(i).toVar(),z=iceSize.element(i).toVar()
   If(z.x.lessThanEqual(0),()=>{
    Break()
   })
   const d=rel.sub(h.xy).toVar()
   If(z.w.lessThan(-3.5),()=>{
    const edge=length(d).sub(sin(d.x.mul(.57).add(d.y.mul(.3))).mul(2)).sub(sin(d.y.mul(.91)).mul(1.7)).sub(sin(d.x.mul(2)).mul(.6))
    If(edge.lessThan(z.x),()=>{
     holds.assign(true)
     skin.assign(mix(white.mul(add(.56,mul(.4,t2.r))),vec3(.28,.37,.43),smoothstep(20,32,edge).mul(.87)))
    }).Else(()=>{
     heavy.assign(max(heavy,smoothstep(32,41,edge).oneMinus().mul(.92)))
    })
    Continue()
   })
   If(z.w.lessThan(0),()=>{
    const r=length(d).div(z.x).toVar()
    If(r.greaterThan(1.5),()=>{Continue()})
    If(z.w.lessThan(-1.5),()=>{
     const flake=r.add(t2.g.sub(.5).mul(.15)).add(sin(d.x.mul(29).add(d.y.mul(13))).mul(.023)).add(sin(d.y.mul(17)).mul(.041)).toVar()
     If(z.w.greaterThan(-2.5).and(flake.lessThan(1)),()=>{Discard()})
     skin.assign(mix(skin,vec3(.15,.31,.39),sub(1,smoothstep(1,1.29,flake))))
     const ring=sub(1,smoothstep(.029,.082,abs(flake.sub(1.06)))).toVar()
     const split=abs(fract(flake.mul(2.5).add(t2.r.mul(.54))).sub(.5)).toVar()
     skin.assign(mix(skin,vec3(.014,.058,.082),sub(1,smoothstep(.97,1.05,r)).mul(sub(.98,mul(.53,smoothstep(.02,.13,split))))))
     skin.assign(mix(skin,vec3(.75,.95,1),ring))
    }).Else(()=>{
     const a=dot(d,h.zw).div(z.x),b=dot(d,vec2(h.w.negate(),h.z)).div(z.y)
     const shade=length(vec2(a,b.mul(add(1.6,mul(.58,a.negate()))))).add(t2.b.sub(.5).mul(.4))
     skin.assign(mix(skin,vec3(.014,.052,.067),sub(1,smoothstep(.46,1.22,shade)).mul(.86)))
    })
    Continue()
   })
   // Wick breaks a channel even through the winter sheet. Cracks
   // radiate from the cut, with windblown snow above the split.
   If(z.w.equal(2),()=>{
    const along=dot(d,h.zw).toVar(),across=abs(dot(d,vec2(h.w.negate(),h.z))).toVar()
    If(abs(along).greaterThan(26).or(across.greaterThan(13)),()=>{Continue()})
    const edge=across.add(t2.b.sub(.5).mul(.71)).add(abs(along.add(5)).sub(11).max(0).mul(.52)).toVar()
    If(edge.lessThan(4.18).and(along.lessThan(z.x)),()=>{Discard()})
    const inner=smoothstep(4.1,5.65,edge).oneMinus()
    const crack=abs(fract(along.mul(.22).add(across.mul(.096)).add(t2.r.mul(.38))).sub(.5))
    const split=smoothstep(.003,.017,crack).oneMinus().mul(smoothstep(5,11,edge).oneMinus())
    const dust=smoothstep(.47,.74,t2.g).mul(smoothstep(4.6,7.1,edge).oneMinus())
    skin.assign(mix(mix(skin,white,dust),vec3(.025,.087,.115),max(inner,split)))
    Continue()
   })
   // Arms part only the floating pieces. A swimmer must still see
   // the very edge of the sound plate to climb back onto it.
   If(z.w.greaterThan(0),()=>{
    stroke.assign(smoothstep(.52,2.55,length(d)).oneMinus())
    Continue()
   })
   const a=dot(d,h.zw).toVar(),b=abs(dot(d,vec2(h.w.negate(),h.z))).toVar()
   If(abs(a).greaterThan(z.x.add(z.z)).or(b.greaterThan(z.y.mul(2).add(3))),()=>{
    Continue()
   })
   // Nothing lies inside a hull, and a lane stays open astern of her.
   const bow=z.y.mul(sub(1,pow(clamp(abs(a).div(z.x),0,1),4))).toVar()
   If(abs(a).lessThan(z.x).and(b.lessThan(bow.sub(.12))),()=>{
    Discard()
   })
   If(a.lessThan(z.x).and(z.z.greaterThan(0)),()=>{
    const gone_=clamp(z.x.sub(a).div(z.x.add(z.z)),0,1).toVar()
    wake.assign(max(wake,sub(1,gone_.mul(gone_)).mul(sub(1,smoothstep(z.y.mul(.8),z.y.mul(1.25).add(.3),b.add(mul(1.5,t2.b.sub(.5))))))))
   })
  })
  heavy.assign(mix(heavy,add(.69,mul(.31,smoothstep(.55,2.6,px))),frozen).mul(wake.oneMinus()))
  const floe=vec3(.46,.55,.61).toVar(),dark=vec3(.012,.026,.031).toVar()
  const open_=mix(dark,mix(floe.mul(.9),white.mul(.72),mul(.5,reach_)),heavy.mul(.7).add(.05)).toVar()
  const openRough=mix(.12,.75,heavy).toVar()
  If(holds.not().and(blur.lessThan(1)),()=>{
   // Large pieces among small ones, crowded where they have drifted together.
   // Their edges are chewed, not cut.
   const t3=iceTex(q,vec2(11,9)).toVar()
   const pack=iceTex(q.add(vec2(60,20)),vec2(48,40)).b.toVar(),own=float(0).toVar(),into=float(0).toVar(),own2=float(0).toVar(),into2=float(0).toVar(),aa=max(px,.03).mul(.6).toVar()
   // Even the tightest pack on the swimming side has water between
   // the pieces. Keep the margins in metres, independent of the eye.
   const room=sub(1.52,heavy.mul(.57)).toVar()
   const crowd=heavy.add(pack.sub(.5).mul(1.5).mul(smoothstep(0,.4,heavy)).mul(sub(1,heavy.mul(.6)))).min(.8).toVar()
   const g=f.add(t3.rg.sub(.5).mul(.17)).toVar(),way=vec2(0).toVar(),way2=vec2(0).toVar()
   const bits=iceTex(q,vec2(3.6,3.2)).g.toVar()
   const push=stroke.mul(stroke,bits.mul(.65).add(1.47)).toVar()
   const large=crowd.mul(.54).sub(.1)
   const solid=iceFloe(at,g,4,crowd,room,aa,push,into,own,way).toVar(),big=iceFloe(at,g.add(.31),2,large,room,aa,push,into2,own2,way2).toVar()
   // A small floe against a large one must not bridge the gap.
   If(own2.lessThan(large),()=>{solid.mulAssign(smoothstep(-.23,-.09,into2).oneMinus())})
   // What froze since the last ship: thin and dark, and flowered with frost,
   // with all the crumbs of the breaking frozen into it.
   const crumbs=smoothstep(.5,.62,crowd.mul(.34).add(.18).add(mul(.6,t3.g.sub(.5))).add(mul(.5,bits.sub(.5))).add(.17)).mul(smoothstep(.1,.5,heavy)).toVar()
   // Slush catches in clumps. A continuous skim across the channels
   // makes loose ice look as sound as the plate beside it.
   const skim=crumbs.mul(smoothstep(.54,.74,bits.mul(.67).add(pack.mul(.33)).sub(wake).sub(stroke))).toVar()
   const thin=mix(vec3(.05,.078,.092),vec3(.2,.25,.28),smoothstep(.42,.66,t2.g.mul(.5).add(t1.b.mul(.5)))).mul(add(.85,mul(.3,t3.r))).toVar()
   thin.assign(mix(thin,floe.mul(add(.7,mul(.7,bits))),crumbs.mul(.85)))
   const top=thin.toVar()
   const lean=vec2(bits.sub(.5),t3.a.sub(.5)).mul(.25,crumbs).toVar()
   const nr=mix(.24,.7,crumbs).toVar(),near_=sub(1,smoothstep(.12,.5,px)).toVar()
   Loop({start: 0,end: 2,name: 'k'},({k})=>{
    const on=select(k.equal(0),solid,big).toVar(),in_=select(k.equal(0),into,into2).toVar(),who=select(k.equal(0),own,own2).toVar()
    const out_=select(k.equal(0),way,way2).toVar()
    If(on.lessThanEqual(0),()=>{
     Continue()
    })
    const c=mix(floe.mul(add(.62,mul(.4,fract(who.mul(9.1))))),white.mul(.86),mul(.85,smoothstep(.45,1,fract(who.mul(21)).add(mul(.3,t2.r.sub(.5)))))).mul(add(.8,mul(.36,t3.b))).toVar()
    // A wet rim that the light falls off, and a hump of snow in the middle.
    const brow=sub(1,smoothstep(0,select(k.equal(0),.13,.2),in_)).toVar()
    c.assign(mix(c,vec3(.24,.33,.37),brow.mul(.55,near_)))
    const l=vec2(fract(who.mul(17)),fract(who.mul(29))).sub(.5).mul(.16).sub(iceTurn(out_).mul(brow.mul(.75).add(.09)).mul(near_)).add(vec2(t3.r.sub(.5),bits.sub(.5)).mul(.3,near_)).toVar()
    top.assign(mix(top,c,on))
    lean.assign(mix(lean,l,on))
    nr.assign(mix(nr,.85,on))
   })
   solid.assign(max(solid,big))
   const near=top.toVar()
   If(solid.lessThan(.5).and(skim.lessThan(.5)),()=>{
    // The real water shows here. From far off it is painted, one and the same dark.
    If(pick.greaterThanEqual(smoothstep(1,1.9,px)),()=>{
     Discard()
    })
    near.assign(dark)
    nr.assign(.1)
    lean.assign(vec2(0))
   })
   open_.assign(mix(near,open_,blur))
   openRough.assign(mix(nr,openRough,blur))
   If(holds.not(),()=>{
    tilt.assign(mix(lean,vec2(0),blur))
   })
   // Looking down past the lip, the cut side of the plate stands behind it.
   const look_=normalize(vec3(rel.x,sub(iceHeight,cameraPosition.y),rel.y)).toVar()
   If(px.lessThan(.09).and(gone.not()),()=>{
    const p2=rel.add(look_.xz.mul(div(.15,max(.02,look_.y.negate())))).toVar()
    const sx=vec3(0).toVar()
    const rx=float(0).toVar()
    const [c2,f2]=icePlace(p2)
    iceCell(c2,f2,sx,rx)
    If(iceMargin(iceAt(c2,sx.xy.add(f2)),sx.z.mul(ragged)).greaterThanEqual(0),()=>{
     open_.assign(vec3(.24,.36,.41).mul(add(.7,mul(.6,t2.g))))
     openRough.assign(.45)
     tilt.assign(vec2(0))
    })
   })
  })
  // Snow catches on the rafts where pressure has piled them together.
  const bank=sub(1,smoothstep(1,8,abs(gap.add(mul(26,mid.sub(.5))).add(mul(16,t1.b.sub(.5)))))).toVar()
  open_.assign(mix(open_,skin.mul(add(.93,mul(.18,bank))),frozen.mul(wake.oneMinus()).mul(smoothstep(.32,2.6,px))))
  const whole=mix(select(holds,1,0),shut,blur).toVar()
  If(blur.greaterThanEqual(1),()=>{
   whole.assign(shut)
  })
  skin.assign(mix(open_,skin,whole))
  rough.assign(mix(openRough,rough,whole))
  If(holds.not(),()=>{
   tilt.mulAssign(mix(1,whole,blur))
  })
  // --- Loose snow, running before the wind ---
  If(iceRun.w.greaterThan(.01),()=>{
   const u=iceRun.xy.add(vec2(dot(rel,iceBlow),dot(rel,vec2(iceBlow.y.negate(),iceBlow.x)))).toVar()
   iceDx.assign(vec2(dot(ax,iceBlow),dot(ax,vec2(iceBlow.y.negate(),iceBlow.x))))
   iceDy.assign(vec2(dot(ay,iceBlow),dot(ay,vec2(iceBlow.y.negate(),iceBlow.x))))
   // They wind a little, and always along the same bends.
   u.y.addAssign(iceTex(q.add(vec2(71,13)),vec2(480,400)).r.sub(.5).mul(22))
   const v=u.sub(vec2(iceRun.z.mul(.18),0)).toVar()
   const gust=iceTex(v,vec2(1440,360)).r.mul(.6).add(iceTex(v,vec2(480,90)).b.mul(.4)).toVar()
   const a=iceTex(u,vec2(240,16)).b.mul(.55).add(iceTex(v.add(vec2(0,5)),vec2(180,9)).g.mul(.45)).toVar()
   const blown=smoothstep(.48,.64,a).mul(smoothstep(.42,.56,gust)).mul(iceRun.w).mul(mix(whole,1,.3)).mul(sub(1,smoothstep(1500,4000,range))).toVar()
   skin.assign(mix(skin.mul(sub(1,mul(.16,iceRun.w).mul(smoothstep(.34,.48,a)).mul(blown.oneMinus()).mul(sub(1,smoothstep(300,1500,range))))),vec3(.93,.95,.975),blown.mul(.76)))
   rough.assign(mix(rough,.97,blown.mul(.7)))
  })
  // Beneath the hauling net. View through the actual snow grain, with
  // deeper, softer shadows for shoulders than for fingers on the underside.
  If(underNet.z.greaterThan(0).and(range.lessThan(28)),()=>{
   const offset=rel.sub(underNet.xy).toVar()
   const side=clamp(offset.x.div(2.35).round(),-1,1).toVar()
   const hand=side.mul(.7).add(.35).cos().mul(underNet.w.mul(1.9).add(side.mul(3)).sin()).mul(.05)
   const d=offset.sub(vec2(side.mul(2.35),side.mul(.57).sin().add(2.1))).add(t2.rg.sub(.5).mul(.07)).toVar()
   If(side.add(1).lessThan(underNet.z).and(length(d).lessThan(1.4)),()=>{
    const p=d.add(normalize(vec3(rel,sub(iceHeight,cameraPosition.y))).xy.mul(.18)).toVar()
    const shade=(v,a,b)=>smoothstep(a,b,v).oneMinus()
    const head=shade(length(p.mul(vec2(1,.84))),.075,.24)
    const shoulders=shade(length(p.sub(vec2(0,.46)).mul(vec2(1,.65))),.19,.48)
    const u=d.sub(vec2(.35,hand.sub(.29))).toVar()
    const fore=shade(length(u.sub(vec2(.018,.32)).mul(vec2(1,.226))),.042,.127)
    const elbow=shade(length(u.sub(vec2(-.081,.54)).mul(vec2(.79,1))),.067,.228)
    const palm=shade(length(u.mul(vec2(1,.8))),.056,.092)
    const finger=u.x.mul(26).add(1.5).round().clamp(0,3).sub(1.5)
    const tip=vec2(u.x.sub(finger.mul(.038)).add(u.y.mul(finger).mul(.071)),u.y.add(.098).add(abs(finger.sub(.22)).mul(.016)).mul(.242))
    const fingers=shade(length(tip),.013,.022)
    const thumb=shade(length(vec2(u.x.add(.071).sub(u.y.mul(.61)),u.y.add(.042).mul(.39))),.012,.027)
    const body=max(max(head,shoulders).mul(.77),max(fore.mul(.84),elbow.mul(.65)))
    const shadow=max(body,max(palm,max(fingers,thumb))).mul(t1.g.mul(.18).add(.76))
    skin.assign(mix(skin,vec3(.012,.063,.087),shadow))
   })
  })
  const back=vec2(tilt.x.mul(.84).sub(tilt.y.mul(.5426)),tilt.x.mul(.5426).add(tilt.y.mul(.84))).toVar()
  iceN.assign(normalize(vec3(back.x.negate(),1,back.y.negate())))
  iceRough.assign(rough)
  northWindows(skin,vec3(rel.x,0,rel.y),iceN,float(0),float(0),rough)
  return skin
 })

 const m=new T.MeshStandardMaterial({name:'Lake ice',roughness:1})
 m.userData.run=own.iceRun.value
 m.kw={key:'lake ice',colour:()=>skinOf(),rough:()=>iceRough,bump:()=>iceN}
 return m
}
