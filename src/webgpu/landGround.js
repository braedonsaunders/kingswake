import {depth,packedSnow,windDrift} from './landSnow.js'
import {Fn,positionPrevious,If,abs,add,cameraPosition,clamp,div,dot,exp,float,floor,fract,fwidth,length,mat2,max,min,mix,mul,normalize,positionView,select,sign,sin,smoothstep,step,sub,vec2,vec3} from 'three/tsl'
import {vec4,Loop,attribute,uniform,uniformArray,varying,positionGeometry,normalGeometry,modelWorldMatrix,positionWorld,texture,property} from 'three/tsl'
import {MeshStandardMaterial} from 'three/webgpu'
import {cuts,cutDirs} from '../caves/cut.js'
import {skyLight} from './waterSky.js'
import {cloudBand,cloudShade,sunDir} from './lightField.js'
import {exposure,meadow} from '../seasonView.js'
import {roadAt} from '../roads.js'
import {soilStart,earthMaps,period} from '../earth.js'
import {stoneMaps} from '../wildStone.js'
import {trod} from '../trodden.js'
import {anchored,live,whim} from './land.js'

// Granite breaks along long planes, then into smaller blocks at the foot.
function wall(q,mineral,joints){
 const wash=mineral(q.div(vec2(24,48))).toVar()
 const vein=mineral(q.div(24)).toVar()
 // Keep whole repeats in the 48 metre tile wrap. The two beds cross
 // at an angle and step out where ice has split the foot of the wall.
 const r=q.add(vein.ra.sub(.5).mul(vec2(.91,.47)),vec2(q.y.mul(.24),0))
 const bed=texture(joints,r.div(vec2(24,31))).toVar()
 const chip=texture(joints,r.div(vec2(8,7)).add(vec2(q.y.mul(-.051),.34))).toVar()
 const broken=smoothstep(.31,.78,wash.r.add(smoothstep(1,5,q.y).oneMinus().mul(.39))).toVar()
 const tilt=bed.rb.sub(.502).add(chip.rb.sub(.502).mul(broken,.75)).negate().toVar()
 const split=smoothstep(.21,.51,bed.g).oneMinus().max(smoothstep(.22,.48,chip.g).oneMinus().mul(broken))
 const dark=smoothstep(.49,.77,wash.g.mul(.57).add(vein.b.mul(.43)))
 const iron=smoothstep(.36,.76,vein.r.mul(.62).add(wash.b.mul(.38),bed.a.sub(.5).mul(.26))).toVar()
 const shadow=split.mul(.88).max(dark.mul(.62)).toVar()
 // Thin beds slip apart across the face. Light grazes the upper lip,
 // the undercut stays dark and water runs down from the open joints.
 const high=smoothstep(3,5.4,q.y).toVar()
 If(high.greaterThan(0),()=>{
  // The projecting shelves rise 15 cm per metre along the face.
  // A full 7.2 m bed in 48 m keeps this dip across tile boundaries.
  const shelf=texture(joints,vec2(q.x.div(48),q.y.div(7.2).sub(q.x.div(48))).add(vein.ra.mul(.031),wash.bg.mul(.105))).toVar()
  const run=mineral(vec2(q.x.div(12),q.y.div(42)).add(vein.rg.mul(.062))).toVar()
  const lip=shelf.b.sub(.502).mul(3.1).clamp(-1,1)
  const open=high.mul(smoothstep(.44,.69,wash.b.mul(.63).add(vein.r.mul(.37)))).toVar()
  const wet=smoothstep(.51,.715,run.g.mul(.71).add(wash.r.mul(.29))).mul(high)
  const seam=smoothstep(.235,.485,shelf.g).oneMinus().mul(open)
  tilt.mulAssign(high.mul(-.34).add(1))
  tilt.y.subAssign(lip.mul(open,.46))
  shadow.assign(shadow.max(seam.mul(.81)).max(wet.mul(.48)).add(lip.mul(open,.2)).clamp(-.23,.94))
  iron.assign(mix(iron,smoothstep(.4,.63,wash.b.mul(.54).add(vein.r.mul(.24),run.a.mul(.22))),high))
 })
 return vec4(tilt,iron,shadow)
}

function fracture(q,way,w,range,soilN,soilC,mineral,joints){
 const e=way.xz.abs().pow4(),f=e.div(e.x.add(e.y,.0001)),a=vec4(0).toVar(),b=vec4(0).toVar()
 If(f.x.greaterThan(.02),()=>{a.assign(wall(q.zy,mineral,joints))})
 If(f.y.greaterThan(.02),()=>{b.assign(wall(q.xy,mineral,joints))})
 const near=smoothstep(220,640,range).oneMinus().mul(w).toVar()
 const tilt=vec3(0,a.y,a.x).mul(f.x).add(vec3(b.xy,0).mul(f.y))
 soilN.assign(mix(soilN,tilt.mul(1.26).add(soilN.mul(.16)),near))
 const pink=f.dot(vec2(a.z,b.z)),stain=f.dot(vec2(a.w,b.w))
 const high=smoothstep(3,5.4,q.y)
 const stone=mix(vec3(.184,.185,.192),vec3(.351,.272,.231),pink).toVar()
 const stainEdge=smoothstep(.38,.61,pink).mul(smoothstep(.67,.85,pink).oneMinus())
 const pale=smoothstep(.69,.84,soilC.g.mul(1.1).add(pink.mul(.67)))
 stone.assign(mix(stone,mix(stone.mul(vec3(1.12,1.06,1.02)),vec3(.55,.23,.12),stainEdge.mul(.52)).add(vec3(.23,.26,.16).mul(pale)),high))
 soilC.assign(mix(soilC,mix(stone,soilC,.28).mul(stain.oneMinus()),near))
}

export function shoreMaterial(pit,roads,sky,tiles){
 const mat=new MeshStandardMaterial({roughness:1})
 mat.defines.KW_BANK=1
 const firepit=uniform(pit),frost=uniform(exposure().value),dryGrass=live(meadow),rutWet=live(roads.uniforms.rutWet)
 const stride=uniform(roads.uniforms.stride.value)
 const {vault}=skyLight(sky),holes=uniformArray(cuts),axes=uniformArray(cutDirs)
 const minerals=stoneMaps().minerals.value,mineral=p=>texture(minerals,p),joints=stoneMaps().joints.value
 earthMaps()
 const slope=property('vec3'),roughness=property('float'),pool=property('float'),glint=property('float')
 const colour=()=>{
  const bank=positionWorld,bankNormal=tiles?.bankNormal??varying(normalGeometry)
  const base=modelWorldMatrix.element(3).xyz
  const grid=tiles?.grid??varying(positionGeometry.add(vec3(base.x.mod(period),base.y,base.z.mod(period))))
  const strata=tiles?vec2(0,1):attribute('surface','vec2')
  const landA=tiles?.landA??attribute('groundA','vec4'),landB=tiles?.landB??attribute('groundB','vec4')
  const {near,origin,uv}=anchored(bank)
  const {cartTrack,roadNear,roadFar}=roadAt(roads.uniforms,near.xz,origin.xz)
  If(holes.element(0).z.greaterThan(0),()=>{
   Loop(4,({i})=>{
    const cut=holes.element(i),dir=axes.element(i),cd=bank.xz.sub(cut.xy)
    const q=vec2(cd.y.mul(dir.x).sub(cd.x.mul(dir.y)),cd.dot(dir)).abs()
    const inside=dir.dot(dir).lessThan(.5).select(cd.length().lessThan(cut.z),q.x.lessThan(cut.z).and(q.y.lessThan(cut.w)))
    cut.z.greaterThan(0).and(inside).discard()
   })
  })
  const landN=normalize(bankNormal).toVar()
  const p=bank.toVar()
  const wave=axis=>near.xz.dot(axis).add(origin.xz.dot(axis).mod(2*Math.PI))
  // The bed is only known by its distance from shore, which leaves a crease
  // down the middle of every creek. Water has worn those away.
  landN.assign(normalize(mix(landN,vec3(0,1,0),mul(.88,smoothstep(-.1,-.7,p.y)).mul(sub(1,smoothstep(.05,.34,abs(strata.x)))).mul(smoothstep(.75,.9,landN.y)))))
  const range=length(positionView).toVar()
  const uncut=sub(1,smoothstep(.05,.34,abs(strata.x))).toVar()
  const needles=mineral(uv(.32)).toVar()
  const mid=mineral(uv(.034)).toVar()
  const cover=mineral(uv(.00163)).toVar()
  // Two turned copies at odd scales, so that nothing repeats from the air.
  const rotated=(axes,k)=>axes.mul(near.xz).mul(k).add(axes.mul(origin.xz).mul(k).fract())
  const broad=mineral(rotated(mat2(vec2(.788,-.616),vec2(.616,.788)),.0117).add(.37)).toVar()
  const vast=mineral(rotated(mat2(vec2(.454,.891),vec2(-.891,.454)),.0043).add(.61)).toVar()
  const high=smoothstep(60,260,range).toVar()
  mid.assign(mix(mid,broad,high.mul(.62)))
  const grain=needles.b.sub(.5).toVar()
  const level=landN.y.add(mul(.13,mid.r.sub(.5))).add(mul(.09,needles.g.sub(.5))).toVar()
  const steep=sub(1,smoothstep(.7,.84,level)).toVar()
  const forest=smoothstep(.2,.7,cover.a.mul(.42).add(cover.r.mul(.58)).add(mid.g.mul(.19))).toVar()
  // A worn path wanders beyond the tents, ending in the leaf litter.
  const delta=near.xz.sub(firepit.xy.sub(origin.xz)).toVar()
  const lane=vec2(dot(delta,vec2(firepit.z,firepit.w.negate())),dot(delta,firepit.wz)).toVar()
  const scuff=needles.g.mul(.40).add(needles.r.mul(.48)).add(grain.mul(.24)).sub(.45).toVar()
  const tread=sub(1,smoothstep(2.05,5.75,length(lane.mul(vec2(1.1,.95))).add(scuff.mul(1.91)))).toVar()
  const trail=sub(1,smoothstep(.26,1.02,abs(lane.x.sub(mul(.57,sin(lane.y.mul(.65)))).sub(.45)).add(scuff))).mul(smoothstep(1,3,lane.y)).mul(sub(1,smoothstep(4,11,lane.y))).toVar()
  const worn=trod(near.xz,origin.xz).toVar()
  const bare=max(max(tread,trail),smoothstep(.38,.62,worn.add(scuff.mul(.34).mul(step(.02,worn))))).mul(uncut).toVar()
  const mire=landA.x.mul(uncut).toVar()
  const clearing=landA.y.mul(255).sub(128).div(127).mul(uncut).toVar()
  const lea=clearing.max(0).toVar(),shadeBelow=clearing.negate().clamp().toVar()
  const crop=landA.z.mul(uncut).toVar()
  const dome=landA.w.mul(uncut).toVar()
  const bankSoil=landB.x.mul(255).sub(128).div(127).mul(uncut).toVar()
  const beach=bankSoil.max(0).toVar(),clay=bankSoil.negate().clamp().toVar()
  const leafy=landB.y.toVar()
  const sunk=landB.z.mul(2.5).toVar()
  const wetBank=landB.w.mul(255).sub(128).div(127).mul(uncut).toVar()
  const seep=wetBank.max(0).toVar()
  // The survey already includes the named beaches. Low ground elsewhere
  // is usually the same shield above and below the water.
  const shelf=wetBank.negate().clamp().mul(max(dome,smoothstep(2.45,5.64,p.y.add(mid.r.sub(.5).mul(1.85),broad.g.sub(.5).mul(1.8))).oneMinus())).toVar()
  const ash=sub(1,smoothstep(.41,1.46,length(lane.sub(vec2(.45,.84))).add(scuff.mul(.42)))).toVar()
  const {soil,face,soilC,soilN,soilR,soilFar,soilEnd}=soilStart(grid.xz,range)
  const left=float(1).toVar()
  If(steep.greaterThan(0),()=>{
   // Continue the two side projections to the foot of a cliff. Moss
   // collects on steps and gives way to pale stone in the wave wash.
   face(8,grid,landN,steep.mul(.75),mix(vec3(.8,1.08,1.7),vec3(1.15,1.61,2.72),shelf))
   const moss=smoothstep(.16,.58,landN.y).mul(smoothstep(.45,.6,mid.a),sub(1,shelf))
   face(9,grid,landN,steep.mul(moss,.8),vec3(.8,.82,.86))
  })
  left.subAssign(steep)
  const dug=sub(1,uncut).mul(left).toVar()
  soil(3,dug.mul(.6),vec3(.7,.6,.52))
  soil(7,dug.mul(.5),vec3(.85))
  left.subAssign(dug)
  // Broken stone at the foot of both Sturgeon approaches.
  const bankOffset=bank.xz.sub(vec2(-1997.4,-13280)).abs()
  If(bankOffset.x.lessThan(58).and(bankOffset.y.lessThan(23)).and(bank.y.lessThan(6)),()=>{
   const d=length(vec2(max(0,sub(28.5,bankOffset.x)).mul(1.35),bankOffset.y))
   const stone=smoothstep(9,13,d).mul(smoothstep(18,21,d).oneMinus()).mul(smoothstep(3,6,bank.y).oneMinus())
   face(6,grid.mul(.22),landN,stone,vec3(.91,.96,1.04))
   soil(7,stone.mul(.6),vec3(.7,.76,.81))
  })
  // The road: packed earth with grass down the middle where only the horse
  // walks, two ruts, and water standing in the ruts where it is low.
  const cart=cartTrack.toVar()
  const way=smoothstep(.16,.8,cart.x.add(mul(.42,mid.r.sub(.5))).add(mul(.3,needles.r.sub(.5)))).mul(uncut).toVar()
  const type=cart.y.mul(255).sub(127).toVar()
  const gravel=type.greaterThan(0).toVar()
  const off=sub(5,abs(type).div(25.4)).toVar()
  const rut=float(0).toVar()
  const puddle=float(0).toVar()
  const rimMud=float(0).toVar()
  const crown=float(0).toVar()
  If(way.greaterThan(.01),()=>{
   const worked=smoothstep(.3,.7,mid.b.mul(.5).add(broad.g.mul(.5))).toVar()
   rut.assign(sub(1,smoothstep(.1,.36,abs(off.sub(.79).add(mul(.14,needles.g.sub(.5)))))).mul(way).mul(mix(.5,1,worked)))
   crown.assign(sub(1,smoothstep(.2,.62,off.add(mul(.5,needles.r.sub(.5))))).mul(step(off,.98)).mul(smoothstep(.36,.6,broad.r.mul(.55).add(mid.g.mul(.45)).add(.12))).mul(way))
   If(gravel,()=>{
    crown.assign(0)
    rut.mulAssign(.33)
    soil(7,left.mul(way).mul(.96),vec3(1.05,.98,.87))
   })
   // Shallow basins along each wheel track. A wider damp bank dries last.
   If(off.lessThan(1.45).and(range.lessThan(65)),()=>{
    const phase=vec2(wave(vec2(1.17,-.76)),wave(vec2(.69,1.36))).toVar()
    const trough=sin(wave(vec2(.403,-.521))).toVar()
    const depth=mul(.49,sin(phase.x.add(trough))).add(mul(.35,sin(phase.y))).add(mul(.26,trough)).add(mul(.85,broad.b.sub(.5))).add(mul(.25,mid.r.sub(.5))).add(rutWet.mul(.26)).toVar()
    const across=off.sub(.79).add(mul(.1,mid.b.sub(.5))).mul(sub(3.1,mul(.5,rutWet))).toVar()
    const basin=depth.sub(.49).sub(across.mul(across)).add(mul(.064,needles.g.sub(.5))).toVar()
    const levelRoad=way.mul(smoothstep(.94,.993,landN.y)).mul(sub(1,smoothstep(34,65,range))).toVar()
    rimMud.assign(smoothstep(-.56,-.08,basin).mul(levelRoad))
    puddle.assign(smoothstep(-.09,.14,basin).mul(levelRoad))
   })
   soil(4,left.mul(way).mul(sub(1,crown)).mul(select(gravel,.22,.85)),vec3(1.08,.9,.69).mul(add(.8,mul(.45,mid.g))))
   soil(7,left.mul(way).mul(sub(1,crown)).mul(sub(1,rut)).mul(.3).mul(smoothstep(.4,.6,mid.a)),vec3(.86,.74,.6))
   soil(3,left.mul(rut).mul(.8),vec3(.82,.66,.5))
   soil(0,left.mul(crown),vec3(.82,.98,.5))
   left.mulAssign(sub(1,way))
  })
  // The grader leaves the bottom of the ditch about 1.65 m beyond
  // each wheelway. Only the level hollows keep water after rain.
  If(off.greaterThan(3).and(off.lessThan(4.7)).and(range.lessThan(68)).and(bank.y.greaterThan(1.5)),()=>{
   const ditch=abs(off.sub(select(gravel,4.1,3.65)).add(mid.r.sub(.5).mul(.18)))
   const wet=smoothstep(.08,.4,rutWet).mul(roadNear).mul(uncut).mul(smoothstep(.88,.99,landN.y))
   const pool=wet.mul(smoothstep(.12,.39,ditch).oneMinus()).mul(smoothstep(.21,.51,mid.g))
   puddle.assign(max(puddle,pool))
   rimMud.assign(max(rimMud,wet.mul(smoothstep(.15,.52,ditch).oneMinus())))
   soil(3,rimMud,vec3(.47,.5,.52))
  })
  If(beach.greaterThan(0),()=>{
   const shingle=smoothstep(.4,.56,mid.b.mul(.6).add(mul(.4,needles.r))).mul(sub(1,mul(.94,beach))).toVar()
   soil(6,left.mul(beach).mul(shingle),vec3(.86,.82,.74))
   soil(5,left.mul(beach).mul(sub(1,shingle)),mix(vec3(1.75,1.6,1.32),vec3(2.8,2.76,2.62).mul(add(.9,mul(.2,mid.a))),beach))
  })
  soil(3,left.mul(clay),vec3(1.02,.81,.73))
  left.mulAssign(sub(1,bankSoil.abs().min(1)))
  const packed=select(worn.greaterThan(.02),smoothstep(.3,.62,mid.g.mul(.5).add(mid.b.mul(.5))).mul(sub(1,max(tread,trail))),0).toVar()
  soil(3,left.mul(bare).mul(select(worn.greaterThan(.02),add(.45,mul(.55,packed)),0)),vec3(1.12,.96,.78))
  soil(4,left.mul(bare).mul(sub(1,mul(.8,packed))),mix(vec3(.74,.68,.6),vec3(.16),ash))
  left.mulAssign(sub(1,bare))
  // Bare shield: pink and grey gneiss, with lichen on its back and moss,
  // needles and grass where a crack holds a little earth.
  const crack=smoothstep(.645,.71,mix(mid.r.mul(.55).add(needles.g.mul(.3)).add(mid.b.mul(.15)),broad.r.mul(.42).add(vast.r.mul(.33)).add(mid.b.mul(.15)).add(.05),high)).toVar()
  const ledge=shelf.mul(sub(1,way),sub(1,bare)).toVar()
  const bald=dome.mul(sub(1,crack.mul(.86)),sub(1,ledge)).toVar()
  left.mulAssign(sub(1,ledge))
  If(bald.greaterThan(0),()=>{
   const gneiss=mix(vec3(1.32,1.72,2.6),vec3(.98,1.5,2.7),smoothstep(.35,.65,cover.g.mul(.6).add(mid.a.mul(.4)))).toVar()
   // Drawn out in bands, pink and dark, all along the grain of the country.
   const band=sin(wave(vec2(.62,.79).mul(1.35)).add(mul(7,mid.g)).add(mul(2.2,needles.b))).mul(.6).add(sin(wave(vec2(.55,.83).mul(.31)).add(mul(9,mid.b))).mul(.55)).toVar()
   gneiss.mulAssign(mix(vec3(1),mix(vec3(.66,.64,.62),vec3(1.24,1.04,.98),smoothstep(-.55,.6,band)),sub(1,mul(.6,high))))
   soil(8,left.mul(bald).mul(.95),gneiss)
   const lichen=smoothstep(.5,.68,mid.a.mul(.6).add(needles.r.mul(.4))).toVar()
   soil(9,left.mul(bald,lichen,.4,smoothstep(.23,1.1,p.y)),vec3(1.2,1.38,1.2))
  })
  left.mulAssign(sub(1,bald.mul(.93)))
  // Peat, sedge and standing water.
  If(mire.greaterThan(0),()=>{
   soil(3,left.mul(mire).mul(.8),vec3(.42,.36,.27))
   soil(0,left.mul(mire).mul(smoothstep(.42,.62,mid.g.mul(.6).add(needles.r.mul(.4)))),vec3(1.02,.92,.5))
  })
  left.mulAssign(sub(1,mire.mul(.95)))
  // The clay plain, in long lots: stubble, hay, green rye and turned earth.
  const lot=floor(vec2(p.x.div(182).add(mul(.13,sin(p.z.mul(.004)))),p.z.div(410))).toVar()
  const crops=fract(lot.x.mul(.61803).add(lot.y.mul(.75488))).toVar()
  const across=fract(crops.mul(7)).lessThan(.5)
  const turn=select(across,near.x,near.z)
  const phase=turn.mul(8.2).add(select(across,origin.x,origin.z).mul(8.2).mod(2*Math.PI))
  // At 8.2 radians per metre, half a row is 38 cm. Average over the
  // rows when a pixel or a flying eye crosses that much in a frame.
  // Differentiate both axes before the choice changes at a lot line.
  const width=fwidth(near.xz).max(stride)
  const visible=sub(1,smoothstep(.09,.38,select(across,width.x,width.y))).mul(sub(1,smoothstep(35,110,range))).toVar()
  const rows=sin(phase).mul(.5,visible).add(.5).toVar()
  const ploughed=step(.82,crops).toVar()
  const stubble=step(crops,.32).toVar()
  const wheaten=step(crops,.56).sub(stubble).toVar()
  const blooming=step(crops,.66).mul(step(.56,crops)).toVar()
  const line=sub(1,smoothstep(.006,.016,abs(fract(p.x.div(182).add(mul(.13,sin(p.z.mul(.004)))).add(.5)).sub(.5)))).toVar()
  // Every second line across is a road: two ruts, and grass where the horse walks.
  const road=abs(p.z.sub(mul(820,floor(p.z.div(820).add(.5))))).add(mul(.35,broad.r.sub(.5))).add(mul(.3,needles.r.sub(.5)).mul(sub(1,smoothstep(38,68,range)))).toVar()
  const furrow=crop.mul(sub(1,smoothstep(.24,.44,abs(road.sub(.84))))).mul(left).mul(sub(1,smoothstep(60,240,range).mul(.35))).toVar()
  const lane_=crop.mul(sub(1,smoothstep(1.9,3.1,road))).mul(left).toVar()
  ploughed.mulAssign(sub(1,smoothstep(3.6,2.6,road)))
  const turned=ploughed.mul(crop).toVar()
  If(crop.greaterThan(0),()=>{
   soil(3,left.mul(crop).mul(mix(.3,.95,ploughed)),mix(vec3(1.05,.86,.66),vec3(1.22,.98,.76),rows).mul(mix(1,add(.72,mul(.4,rows)),ploughed)))
   soil(0,left.mul(crop).mul(sub(1,ploughed.mul(sub(1,line)))).mul(mix(add(.62,mul(.38,rows)),add(.3,mul(.7,rows)),stubble)),mix(mix(vec3(.86,.98,.46),vec3(1.72,1.45,.86),max(stubble,wheaten.mul(.8))),vec3(.8,.95,.5),line))
  })
  left.mulAssign(sub(1,crop.mul(.96)))
  const grassLight=mix(vec3(.56,1.11,.73),vec3(1.12,.97,.82),dryGrass).toVar()
  If(lea.greaterThan(0),()=>{
   soil(0,left.mul(lea).mul(.95),mix(vec3(.95,1.02,.55),vec3(1.5,1.3,.68),smoothstep(.35,.65,mid.b)).mul(grassLight))
   soil(4,left.mul(lea).mul(smoothstep(.62,.74,mid.r.mul(.6).add(needles.a.mul(.4)))).mul(.45),vec3(.58,.5,.38))
  })
  left.mulAssign(sub(1,lea.mul(.94)))
  If(seep.greaterThan(0),()=>{
   soil(3,left.mul(seep).mul(.55),vec3(.5,.46,.36))
   soil(9,left.mul(seep).mul(.5),vec3(.72,.95,.5))
  })
  left.mulAssign(sub(1,seep.mul(.75)))
  const litter=smoothstep(.30,.50,needles.a.mul(.3).add(mid.b.mul(.45)).add(forest.mul(.3))).toVar()
  const open1=smoothstep(.56,.70,mid.r.mul(.7).add(needles.r.mul(.3))).mul(.7).toVar()
  soil(3,left.mul(open1).mul(sub(1,litter)).mul(.7),vec3(.5,.42,.33))
  // Maple woods lie ankle deep in leaves. Pines lay down a red-brown carpet.
  soil(2,left.mul(litter).mul(mix(forest.mul(.35),1,leafy)),mix(vec3(1.55,1.14,.76),vec3(2.35,1.58,.95),leafy))
  soil(1,left.mul(sub(1,litter.mul(leafy))).mul(mix(.3,1,max(forest,sub(1,leafy)))),mix(vec3(1.3,.9,.56),vec3(1.12,.92,.6),leafy))
  // Cushions of moss lie in the damp shade between them.
  const cushion=smoothstep(.5,.64,mid.a.mul(.5).add(needles.g.mul(.28)).add(broad.b.mul(.22))).toVar()
  soil(9,left.mul(cushion).mul(sub(1,mul(.6,leafy))).mul(1.1),vec3(.62,.86,.3))
  soil(0,left.mul(sub(1,litter.mul(forest))).mul(sub(1,max(forest,shadeBelow))).mul(.9),grassLight.mul(vec3(.74,.84,.5)))
  soilEnd()
  If(steep.greaterThan(.02).and(range.lessThan(640)),()=>{
   fracture(grid,landN,steep,range,soilN,soilC,mineral,joints)
  })
  If(turned.greaterThan(.01),()=>{
   // Turned earth: a crest and a trench every two feet, and the light on one side of each.
   const sunside=vec2(.6).toVar()
   const sunF=sunDir.toVar()
   sunside.assign(vec2(select(fract(crops.mul(7)).lessThan(.5),sunF.x,sunF.z).div(max(.25,sunF.y)),sunF.y))
   const lumps=mineral(uv(1.9).add(.31)).toVar()
   const clod=needles.r.sub(.5).mul(.8).add(mid.g.sub(.5).mul(.5)).add(needles.a.sub(.5).mul(.6)).add(lumps.r.sub(.5).mul(.9).mul(visible)).toVar()
   const w0=phase.add(clod.mul(1.6)).toVar()
   const crest=add(.5,mul(.5,sin(w0))).add(clod.mul(.55)).toVar()
   const crest1=add(.5,mul(.5,sin(w0.add(mul(.9,sign(sunside.x)))))).add(clod.mul(.4)).toVar()
   const relief=clamp(add(1,crest.sub(crest1).mul(clamp(abs(sunside.x),.35,1.6)).mul(1.1)),.35,1.7).mul(mix(.5,1.15,smoothstep(.05,.75,crest))).toVar()
   const loam=mix(vec3(.062,.04,.026),vec3(.15,.105,.068),smoothstep(.2,.95,mix(.5,crest,visible).add(mul(.25,mid.b.sub(.5))))).mul(add(.55,mul(.5,needles.g)).add(mul(.45,mix(.5,smoothstep(.3,.7,lumps.g),visible)))).toVar()
   soilC.assign(mix(soilC,loam.mul(mix(1,relief,visible)),turned.mul(.93).mul(sub(1,steep))))
  })
  soilC.assign(mix(soilC,mix(vec3(.1,.115,.038),vec3(.17,.15,.065),mid.g).mul(add(.6,mul(.8,needles.g))),lane_.mul(.8)))
  soilC.assign(mix(soilC,mix(vec3(.21,.16,.108),vec3(.14,.1,.066),smoothstep(.45,.6,mid.b)).mul(add(.62,mul(.76,needles.b))),furrow.mul(.94)))
  // Between the leaves it is dark. A floor all of one brown is a carpet.
  const woods=sub(1,steep).mul(sub(1,beach)).mul(sub(1,bare)).mul(uncut).mul(sub(1,min(1,crop.add(mire)))).mul(sub(1,bald)).mul(sub(1,way)).toVar()
  soilC.mulAssign(mix(1,clamp(add(.28,mul(7.4,dot(soilC,vec3(.3,.6,.1)))),.34,1.5),woods.mul(sub(1,mul(.75,soilFar))).mul(.85)).mul(mix(1,.82,woods)))
  const stoneAmount=steep.toVar()
  // Past the reach of the drawn blades the ground takes on their colour.
  const grown=mix(.17,1,smoothstep(9,58,range)).mul(sub(1,steep)).mul(sub(1,beach)).mul(sub(1,bare)).mul(uncut).mul(sub(1,crop)).mul(sub(1,bald)).mul(sub(1,way.mul(sub(1,mul(.75,crown))))).toVar()
  If(way.greaterThan(.01),()=>{
   soilC.mulAssign(mix(1,.6,rut.mul(sub(1,soilFar.mul(.6)))))
   soilC.mulAssign(sub(1,mul(.6,rimMud)))
   soilN.mulAssign(sub(1,puddle))
  })
  const sward=mix(grassLight.mul(vec3(.12,.145,.036)),mix(vec3(.06,.088,.024),vec3(.115,.082,.028),leafy.mul(smoothstep(.4,.6,mid.b))),forest).toVar()
  sward.assign(mix(mix(sward,grassLight.mul(mix(vec3(.1,.16,.036),vec3(.2,.19,.05),smoothstep(.4,.62,mid.b))),lea),mix(vec3(.085,.12,.032),vec3(.2,.168,.042),smoothstep(.4,.6,mid.b)),mire))
  sward.assign(mix(sward,mix(vec3(.105,.115,.05),vec3(.135,.095,.045),smoothstep(.45,.62,mid.b)),dome))
  // Grass fills sunny openings. A shaded gap shows the same needles
  // and small cushions of moss as the floor seen between the trunks.
  const understory=shadeBelow.mul(woods,sub(1,shelf)).toVar()
  const duff=mix(vec3(.058,.035,.017),vec3(.036,.051,.016),smoothstep(.36,.6,mid.r.mul(.6).add(needles.a.mul(.4))))
  sward.assign(mix(sward,duff,understory))
  soilC.assign(mix(soilC,sward.mul(add(.45,mul(1.1,mid.g))).mul(add(.7,mul(.6,needles.g))),grown.mul(mix(.72,.94,smoothstep(40,110,range)))))
  // Beyond the drawn trees the slope takes the colour of its canopy.
  const distant=mix(vec3(.075,.1,.03),vec3(.022,.05,.026),forest).mul(add(.54,mul(.92,mid.r))).toVar()
  // Seen from the air there is always canopy, or marsh, and never bare floor.
  const aloft=smoothstep(45,170,cameraPosition.y).toVar()
  const away=smoothstep(mix(200,70,aloft),mix(900,300,aloft),range).mul(mix(smoothstep(.4,6,p.y),smoothstep(.12,.7,p.y),aloft)).toVar()
  If(away.greaterThan(0).or(aloft.greaterThan(0)),()=>{
   distant.assign(mix(distant,mix(vec3(.115,.12,.042),mix(vec3(.030,.052,.019),vec3(.085,.058,.017),smoothstep(.52,.66,mid.b)).mul(add(.45,mul(1.05,needles.r))),smoothstep(1.1,3.4,p.y.add(mul(1.6,mid.r.sub(.5))))).mul(add(.7,mul(.6,mid.g))),aloft))
   // Each kind of country keeps its own colour to the horizon.
   // Where the crowns thin out, carry the same leaf colour down the
   // slope. Birch and maple turn together, with the spruce still dark.
   const patch=smoothstep(.42,.62,mid.a.mul(.6).add(cover.r.mul(.4)))
   const leaf=mix(vec3(.071,.108,.032),vec3(.112,.133,.042),patch)
   const buds=mix(leaf,vec3(.14,.188,.061),frost.w)
   const autumn=mix(vec3(.32,.165,.024),vec3(.31,.061,.018),patch)
   const crown=mix(mix(buds,autumn,frost.x),vec3(.079,.065,.052),frost.y)
   const above=smoothstep(100,280,cameraPosition.y.sub(p.y))
   const canopy=mix(vec3(.028,.056,.031),crown,leafy.mul(.85)).mul(above.mul(-.16).add(1))
   distant.assign(mix(distant,canopy.mul(add(.5,mul(.85,mid.r))),.75))
   // The bare shield has a grain. Ice ground it along its bands, pink and grey,
   // and pines stand in rows wherever a crack runs through it.
   const run=dot(p.xz,vec2(.62,.79)).toVar()
   const over=dot(p.xz,vec2(-.79,.62)).toVar()
   const wave=mul(5.5,vast.g).add(mul(3,broad.b)).toVar()
   const strip=mineral(vec2(run.div(70).add(mul(.11,wave)),over.div(420))).r.toVar()
   const thin=mineral(vec2(run.div(23).add(mul(.17,wave)),over.div(170)).add(.4)).g.toVar()
   const shield_=mix(vec3(.335,.25,.2),vec3(.22,.215,.205),smoothstep(.36,.62,strip)).mul(add(.62,mul(.8,thin))).toVar()
   shield_.assign(mix(shield_,vec3(.15,.155,.115),smoothstep(.5,.66,mid.a.mul(.5).add(vast.b.mul(.5))).mul(.55)))
   shield_.assign(mix(shield_,vec3(.045,.066,.026).mul(add(.6,mul(.9,needles.g))),smoothstep(.53,.62,thin.mul(.55).add(broad.r.mul(.45))).mul(.9)))
   const field_=mix(vec3(.16,.19,.052),vec3(.37,.275,.1),stubble).toVar()
   field_.assign(mix(mix(field_,vec3(.4,.27,.075),wheaten),mix(vec3(.21,.2,.09),vec3(.36,.34,.22),mid.r),blooming))
   field_.assign(mix(mix(field_,vec3(.15,.1,.062),ploughed),vec3(.075,.11,.035),line.mul(.8)))
   distant.assign(mix(distant,field_.mul(add(.8,mul(.35,mid.g))),crop))
   const wide_=max(1.7,fwidth(near.z).mul(.8)).toVar()
   distant.assign(mix(distant,vec3(.235,.185,.125),crop.mul(sub(1,smoothstep(wide_.mul(.8),wide_.mul(1.7),road))).mul(min(1,div(2.6,wide_)))))
   // From above the open meadow breaks into swathes between the groves.
   // Keep the brighter grass underfoot and the crop lots distinct.
   const meadowLight=grassLight.mul(mix(vec3(.17,.185,.055),vec3(.25,.215,.085),mid.b))
   const glades=smoothstep(.29,.7,cover.r.mul(.41).add(vast.g.mul(.34),broad.r.mul(.25)))
   distant.assign(mix(distant,meadowLight,lea.mul(mix(.9,mix(.22,.56,glades),above))))
   distant.assign(mix(distant,mix(vec3(.155,.135,.055),vec3(.095,.115,.04),smoothstep(.4,.6,mid.b)).mul(add(.7,mul(.6,mid.r))),mire))
   // On the high shield pines fill the gaps between the distant crowns.
   // Keep the pale granite lip and steep faces bare.
   const pine=above.mul(smoothstep(2,8,p.y),smoothstep(.66,.88,landN.y))
   shield_.assign(mix(shield_,canopy,pine.mul(.8)))
   distant.assign(mix(distant,mix(shield_,vec3(.085,.09,.05),crack.mul(.6)).mul(add(.8,mul(.4,mid.a))),dome.mul(.9)))
   distant.assign(mix(distant,vec3(.5,.41,.27),beach))
   // Ferns and moss close over the brown between the stems.
   const ferns=sub(1,min(1,mire.add(crop).add(lea).add(dome).add(beach))).mul(aloft).mul(smoothstep(.35,.75,p.y)).mul(smoothstep(.34,.62,mid.g.mul(.5).add(needles.r.mul(.3)).add(cover.b.mul(.2)))).toVar()
   soilC.assign(mix(soilC,vec3(.052,.074,.02).mul(add(.5,mul(1,needles.g))),ferns.mul(.8).mul(sub(1,steep),sub(1,understory))))
   soilC.assign(mix(soilC,distant,away.mul(sub(1,shelf))))
  })
  // Nothing that grows lies flat. Lumps and hollows of a few metres, lit
  // from where the sun stands, for all that is past the drawn blades.
  const lumpy=smoothstep(26,80,range).mul(sub(1,smoothstep(500,1300,range))).mul(sub(1,steep)).mul(sub(1,beach)).mul(sub(1,bare)).mul(uncut).mul(sub(1,crop.mul(.8))).mul(sub(1,max(shelf,dome.mul(.55)))).toVar()
  If(lumpy.greaterThan(.01),()=>{
   const sunW=sunDir.toVar()
   const to=sunW.xz.div(max(.3,length(sunW.xz))).toVar()
   const l0=mineral(uv(.14).add(.2)).toVar()
   const l1=mineral(uv(.14,to.mul(.9)).add(.2)).toVar()
   const l2=mineral(uv(.32,to.mul(.36))).toVar()
   const swell=l0.r.sub(l1.r).mul(1.15).add(l0.b.sub(l1.b).mul(.7)).add(needles.r.sub(l2.r).mul(.55)).toVar()
   const hollow=smoothstep(.3,.62,l0.r.mul(.5).add(needles.r.mul(.3)).add(l0.b.mul(.2))).toVar()
   soilC.mulAssign(mix(1,clamp(add(1,swell.mul(min(3.4,div(1.5,max(.2,sunW.y))))),.25,1.9).mul(mix(.55,1.2,hollow)),lumpy))
  })
  // From further off, and from the air, a pale line through the trees.
  const ribbon=roadFar.mul(uncut).toVar()
  ribbon.assign(max(ribbon.mul(sub(1,roadNear)),max(way.mul(roadNear),ribbon.mul(.8)).mul(away)))
  soilC.assign(mix(soilC,vec3(.27,.205,.13).mul(add(.72,mul(.56,mid.g))),ribbon.mul(.9)))
  const damp=max(sub(1,smoothstep(.02,.33,p.y.add(mul(.2,needles.r.sub(.5))))).mul(sub(1,min(1,sunk.mul(30)))),max(mire.mul(.45).mul(smoothstep(.62,.4,mid.g)),seep.mul(needles.g.mul(.32).add(.61)))).toVar()
  const back=ledge.mul(sub(1,steep)).toVar()
  const height=p.y.add(mid.b.sub(.5).mul(.18),needles.r.sub(.5).mul(.06)).toVar()
  const chips=ledge.mul(smoothstep(.25,.75,landN.y),smoothstep(-.3,.03,height),smoothstep(.92,2.9,height.add(mid.r.sub(.5))).oneMinus(),smoothstep(230,510,range).oneMinus()).toVar()
  If(back.greaterThan(.01).and(chips.lessThan(.99)),()=>{
   // Ice scoured these backs smooth. A little mica remains in broad
   // bands between the joints. Use the same strike as the low bushes.
   const strike=wave(vec2(-.2628,.6744)).add(.5).toVar()
   const fold=strike.add(mid.r.sub(.5).mul(.53),needles.g.sub(.5).mul(.11)).toVar()
   const band=sin(fold.add(sin(wave(vec2(.12,.43))),broad.r.mul(4))).mul(.5).add(.5).toVar()
   const pink=smoothstep(.22,.71,broad.g.mul(.47).add(mid.b.mul(.33),band.mul(.2)))
   const slab=mix(vec3(.206,.207,.211),vec3(.395,.309,.286),pink).mul(mid.a.mul(.65).add(.675)).toVar()
   slab.mulAssign(mix(.63,1,smoothstep(.04,.47,band)))
   // Broad patches of black crust stay visible from across the bay.
   const crust=smoothstep(.54,.674,mid.g.mul(.74).add(mid.a.mul(.26))).mul(smoothstep(.32,1.04,height))
   slab.mulAssign(crust.mul(-.54).add(1))
   If(range.lessThan(94),()=>{
    // Broad bedding planes and a second set of steep joints.
    // Let them run out into moss instead of crossing every slab.
    const cut=wave(vec2(.36,.085)).add(p.y.mul(.29),broad.r.mul(3.7),mid.a.mul(.21))
    const line=sin(fold.add(p.y.mul(.48))).toVar()
    const joint=smoothstep(.003,.036,sin(cut).abs()).oneMinus().mul(smoothstep(.26,.55,mid.r))
    const exposed=sub(1,smoothstep(48,94,range)).mul(smoothstep(-.48,.04,height)).toVar()
    const split=max(joint,smoothstep(.009,.066,line.abs()).oneMinus().mul(smoothstep(.31,.62,mid.b))).mul(exposed)
    const quartz=smoothstep(.012,.072,line.sub(.15).abs()).oneMinus().mul(exposed,needles.g,smoothstep(.39,.63,mid.r))
    const iron=smoothstep(.062,.39,line.add(.08).abs()).oneMinus().mul(exposed,mid.a,mid.b)
    const lace=smoothstep(.485,.637,mid.g.mul(.55).add(needles.a.mul(.45))).mul(smoothstep(.36,1.3,height),exposed)
    slab.mulAssign(mix(vec3(1),vec3(1.31,.52,.27),iron))
    slab.addAssign(quartz.mul(vec3(.31,.29,.28)))
    slab.assign(mix(slab,mix(vec3(.016,.017,.014),vec3(.126,.144,.082),needles.b),lace))
    slab.assign(mix(slab,mix(vec3(.014,.013,.019),vec3(.051,.071,.023),needles.g),split))
   })
   soilC.assign(mix(soilC,slab,back))
   soilN.assign(mix(soilN,vec3(needles.r.sub(.5),0,needles.g.sub(.5)).mul(.21),back))
   // Higher up the bank whole sheets survive. Their long seams reach
   // the treeline while small broken blocks collect by the water.
   If(dome.greaterThan(.04).and(range.lessThan(510)),()=>{
    const plane=texture(joints,uv(.054).add(mid.ra.mul(.049),height.mul(vec2(.014,-.029)))).toVar()
    const exposed=dome.mul(back,smoothstep(230,510,range).oneMinus())
    const gap=smoothstep(.19,.51,plane.g).oneMinus()
    soilC.mulAssign(sub(1,exposed.mul(gap,.82)))
    soilN.addAssign(vec3(sub(.502,plane.r),0,sub(.502,plane.b)).mul(exposed,1.3))
   })
  })
  // The same stain and chalky high mark cross both projections.
  const wash=max(ledge,steep.mul(uncut,smoothstep(.01,.15,sunk).oneMinus())).toVar()
  If(wash.greaterThan(.01),()=>{
   // Ice pries the lowest beds apart. The same fractures as the loose
   // granite, here about two metres across with smaller chips between.
   If(chips.greaterThan(.01),()=>{
    const q=uv(.158).add(p.y.mul(vec2(-.072,.034)),mid.ra.mul(.073),needles.rg.mul(.012)).toVar()
    const bed=texture(joints,q).bias(smoothstep(60,104,range).mul(-.58)).toVar()
    // Look over the near lip into the crack. Use the original footprint
    // for filtering so a sharp break does not blur the adjacent face.
    If(range.lessThan(60),()=>{
     const ray=bank.sub(cameraPosition).div(range.max(.1))
     const slip=ray.xz.mul(smoothstep(24,60,range).oneMinus(),sub(.49,bed.g),.031)
     bed.assign(texture(joints,q.add(slip)).grad(q.dFdx(),q.dFdy()))
    })
    const flecks=needles.a.mul(.55).add(needles.b.mul(.54),.4)
    const stone=mix(vec3(.27,.251,.235),vec3(.57,.452,.411),mid.b).mul(mix(.04,1.26,smoothstep(.302,.581,bed.g)),flecks)
    const moss=smoothstep(.466,.608,bed.a.mul(.29).add(mid.g.mul(.38),needles.r.mul(.33))).mul(smoothstep(-.18,.92,height.add(mid.r.sub(.5))))
    const patch=mix(stone,mix(vec3(.028,.041,.009),vec3(.14,.158,.052),needles.g),moss)
    soilC.assign(mix(soilC,patch,chips))
    soilN.assign(mix(soilN,vec3(bed.r.negate().add(.502),0,bed.b.negate().add(.502)).mul(1.48),chips))
    height.addAssign(bed.g.sub(.46).mul(.51).add(.208).mul(chips))
   })
   const stain=smoothstep(.32,.45,height).oneMinus()
   const rim=smoothstep(.025,.11,height.sub(.49).abs()).oneMinus()
   soilC.mulAssign(add(1,stain.mul(-.83).add(rim.mul(.14)).mul(wash)))
   soilR.assign(mix(soilR,.58,wash))
  })
  // Pond water is weak tea.
  If(sunk.greaterThan(.004),()=>{
   soilC.mulAssign(mix(1,.62,min(1,sunk.mul(14))).mul(exp(sunk.negate().mul(vec3(.8,1.15,2.1)))).mul(sub(1,mul(.4,away))))
  })
  // The lake too, though clearer. A swimmer looks through less of it.
  const drowned=max(0,p.y.negate()).mul(uncut).mul(smoothstep(-.05,.5,cameraPosition.y)).mul(sub(1,min(1,sunk.mul(30)))).toVar()
  soilC.mulAssign(exp(min(drowned,4).negate().mul(vec3(.5,.62,1.25))))
  const drift=clamp(add(.42,needles.r.mul(.31)).add(mid.g.mul(.37)).sub(way.mul(.13)).sub(rut.mul(.38)),.0,1).toVar()
  const snowCover=smoothstep(.33,.82,landN.y).mul(smoothstep(-.02,.075,p.y)).mul(smoothstep(.01,.74,frost.z.mul(drift))).toVar()
  // A north-facing hollow holds the last snow after the paths thaw.
  // The same ground stays wet under the returning leaves.
  const shade=forest.mul(woods,landN.y.clamp()).toVar()
  If(frost.w.greaterThan(0),()=>{
   const pocket=shade.add(landN.z.mul(-.46),mid.r.mul(.68),needles.g.mul(.3))
   const bank=smoothstep(1.46,1.67,pocket).mul(smoothstep(0,.066,frost.z),uncut)
   snowCover.assign(max(snowCover,bank))
   damp.assign(max(damp,frost.w.mul(mid.b.mul(.42).add(.32),landN.y.clamp(),uncut)))
  })
  const leafyShade=shade.mul(frost.y.oneMinus(),away.oneMinus())
  soilC.mulAssign(leafyShade.mul(-.16).add(1))
  soilC.mulAssign(mix(vec3(1),vec3(1.16,.86,.64),max(frost.x,frost.y)))
  soilC.mulAssign(mix(vec3(1),vec3(.93,1.25,.76),frost.w))
  glint.assign(0)
  If(frost.z.greaterThan(0),()=>{
   const heel=packedSnow(near.xz,origin.xz)
   const powder=vec3(.86,.89,.93).mul(add(.81,mul(.28,drift)),heel.mul(vec3(.53,.44,.34)).oneMinus()).toVar()
   If(snowCover.greaterThan(.005).and(range.lessThan(32)),()=>{
    const crystal=mineral(uv(1.38)).toVar(),close=smoothstep(5,32,range).oneMinus()
    const crust=needles.g.mul(.58).add(crystal.a.mul(.42)).sub(.5)
    powder.mulAssign(crust.mul(.22,close).add(1))
    // The slope of the compressed snow, in metres. Its edges catch
    // the same low sun as the ripples the wind leaves between trees.
    const mound=windDrift(near.xz,origin.xz)
    const h=heel.mul(-.014).add(crust.mul(.0017),mound).toVar()
    const dx=near.xz.dFdx(),dy=near.xz.dFdy()
    const det=dx.x.mul(dy.y).sub(dx.y.mul(dy.x))
    const rise=dy.mul(h.dFdx()).sub(dx.mul(h.dFdy())).mul(det.sign()).div(det.abs().max(.0000001)).clamp(-.65,.65)
    soilN.addAssign(vec3(rise.y.negate(),0,rise.x).mul(close,snowCover,1.8))
    // A few ice grains flash in direct sun. Fade them before the
    // footprint exceeds one grain, or the snow crawls as we walk.
    const grains=uv(.875).fract().mul(256).floor()
    const sharp=smoothstep(.001,.0045,fwidth(near.xz).length()).oneMinus()
    glint.assign(smoothstep(.969,.997,whim(grains)).mul(sharp,crystal.g,snowCover,sunDir.y.clamp()))
   })
   soilC.assign(mix(soilC,powder,snowCover))
   soilN.mulAssign(snowCover.mul(.56).oneMinus())
   // No wave has wet the shore since the lake froze.
   damp.mulAssign(sub(1,snowCover))
   puddle.mulAssign(sub(1,snowCover))
   rimMud.mulAssign(sub(1,snowCover))
  })
  slope.assign(mix(landN.add(soilN.mul(away.mul(-.8).add(1.05))),vec3(0,1,0),puddle).normalize())
  roughness.assign(mix(mix(soilR.mul(1.15).clamp(.3,1),.3,damp.mul(.8)),.39,rimMud))
  pool.assign(puddle)
  const bankColour=soilC.mul(damp.mul(.5).oneMinus(),strata.y,mid.g.mul(.42).add(.8))
  return mat.kw.mined?mat.kw.mined(bankColour,slope,grid,landN,strata,landB):bankColour
 }
 mat.kw={key:'shore',colour,bump:()=>slope,rough:()=>roughness,
  finish:({reflectedLight,at})=>{
   const sun=mix(1,cloudShade(at.xz),cloudBand.y)
   reflectedLight.directDiffuse.mulAssign(sun.mul(mix(vec3(1),vec3(1.095,1.035,.945),frost.z).add(glint)))
   reflectedLight.directSpecular.mulAssign(sun)
  },
  output:({at,colour})=>{
   const road=colour.toVar()
   If(pool.greaterThan(.001),()=>{
    const ray=at.sub(cameraPosition).normalize().reflect(vec3(0,1,0))
    const glass=ray.y.clamp().oneMinus().pow(5).mul(.84).add(.065)
    road.assign(mix(colour,mix(colour.mul(.69),vault(ray),glass),pool))
   })
   return road
  }
 }
 if(!tiles)mat.kw.place=({position,normal})=>Fn(builder=>{
  const at=modelWorldMatrix.mul(vec4(position,1))
  const p=position.add(vec3(0,depth(at,normal.y,frost.z),0))
  if(builder.needsPreviousData())positionPrevious.assign(p)
  return p
 })()
 return mat
}
