import {singe} from './spellMarks.js'
import {depth,packedSnow,windDrift} from './landSnow.js'
import {int,Fn,positionPrevious,If,abs,add,cameraPosition,clamp,div,dot,exp,float,floor,fract,fwidth,length,mat2,max,min,mix,mul,normalize,positionView,select,sign,sin,smoothstep,step,sub,vec2,vec3} from 'three/tsl'
import {vec4,Loop,attribute,uniform,uniformArray,varyingProperty,positionGeometry,normalGeometry,modelWorldMatrix,positionWorld,texture,property} from 'three/tsl'
import {MeshStandardMaterial} from 'three/webgpu'
import {cuts,cutDirs} from '../caves/cut.js'
import {skyLight} from './waterSky.js'
import {engrave} from './inscription.js'
import {runoff} from './lakeRock.js'
import {cloudBand,cloudShade,radiance,sunDir} from './lightField.js'
import {exposure,meadow} from '../seasonView.js'
import {yardSoil} from '../lots/yardSoil.js'
import {roadAt} from '../roads.js'
import {pave,bedSlope} from './roadStone.js'
import {soilStart,earthMaps,period,lights} from '../earth.js'
import {stoneMaps} from '../wildStone.js'
import {trod} from '../trodden.js'
import {anchored,live,whim} from './land.js'
import {rockPlanes} from '../../shared/rockPlanes.js'

// Cut the same planes through the surveyed slope and the projecting lips.
// Measure before wrapping so that even a grazing view filters the joint.
function shield(near,origin,landN,range,weight,soilC,soilN,mineral,mid,broad,shadeBelow){
 const planes=rockPlanes(),axis=planes.map(({x,y,z})=>vec3(x,y,z))
 const wrap=(d,s)=>d.div(s).add(.5).fract().sub(.5).mul(s)
 const distance=(n,spacing,offset)=>{
  const along=near.dot(n).add(origin.dot(n).add(offset).mod(spacing))
  return wrap(along,spacing).toVar()
 }
 const [bed,a,b]=planes.map(({spacing,offset},i)=>distance(axis[i],spacing,offset))
 const width=fwidth(near).length().mul(.45).clamp(.002,.55).toVar()
 const line=(d,w)=>smoothstep(sub(w*.35,width),width.add(w*1.5),d.abs()).oneMinus().mul(div(w,max(w,width)))
 const h=near.y
 // Incline the grain so it also runs up steep faces.
 const sample=(u,v,s)=>{
  const at=p=>vec2(p.dot(u),p.dot(v)).mul(s)
  return mineral(at(near).add(at(origin).fract())).toVar()
 }
 const vein=sample(vec3(1,.08,.86),axis[0],.048)
 const cloud=sample(vec3(-.72,.23,1),vec3(.36,.89,-.29),.076)
 const grain=sample(vec3(.83,.52,.38),vec3(-.37,.79,.86),.43)
 const chip=grain.r.sub(.5).mul(.076).add(grain.g.sub(.5).mul(.029),cloud.g.sub(.5).mul(.073)).toVar()
 // Count sheets from the lake origin. Change the throw at the actual
 // upright cracks, including the small bends in their edges.
 // At the low end of a slab the joint follows changes in the grain.
 // Leave the upright split in place where the cliff blocks sit on it.
 const shelfWear=smoothstep(.63,.96,landN.y).mul(smoothstep(1.5,3.45,h).oneMinus()).toVar()
 const sweep=mid.r.sub(.5).mul(.8).add(cloud.r.sub(.5).mul(.53)).mul(shelfWear).toVar()
 const bend=broad.r.sub(.5).mul(.94).add(vein.r.sub(.5).mul(.74)).mul(shelfWear).toVar()
 const left=a.add(chip,mid.r.sub(.5).mul(.32),bend).toVar()
 const right=b.sub(chip).add(vein.r.sub(.5).mul(.26),sweep).toVar()
 const [course,u,v]=planes.map(({spacing,offset},i)=>near.dot(axis[i]).add(origin.dot(axis[i]),offset).div(spacing).add(.5).floor())
 const block=u.sub(step(0,left.negate())).mul(.618034).add(v.sub(step(0,right.negate())).mul(.414214))
 const binding=block.add(course.mul(.292893)).fract().toVar()
 const shift=binding.sub(.5).mul(2.17,smoothstep(.09,.37,binding.sub(.5).abs()))
 const bedEdge=bed.add(chip,vein.r.sub(.5).mul(.24),cloud.r.sub(.5).mul(.17)).toVar()
 const sheet=bedEdge.sub(shift).toVar()
 const open=smoothstep(.27,.61,cloud.r.mul(.6).add(vein.g.mul(.22),mid.g.mul(.18))).toVar()
 const exposed=vein.r.mul(.47).add(cloud.r.mul(.28),broad.g.mul(.11),binding.mul(.14))
 const ends=smoothstep(.41,.65,cloud.r.mul(.56).add(vein.g.mul(.28),grain.r.mul(.16)))
 // Leave a whole back intact between broken sheets. The ledges still
 // meet their beds, but the cut rarely reaches the next upright.
 const worn=smoothstep(.21,.68,binding.mul(3.71).fract().mul(.69).add(vein.r.mul(.19),cloud.r.mul(.12))).toVar()
 const peel=smoothstep(.42,.65,exposed).mul(ends,worn,smoothstep(.3,.61,mid.g),.88).toVar()
 const shade=smoothstep(.48,.71,binding).toVar()
 const seam=line(sheet,.06).mul(peel).toVar()
 // The upright joints also cross the polished tops. Only the deep
 // parts of a joint are still visible there after the ice has passed.
 const back=smoothstep(.39,.84,landN.y).toVar()
 const cut=mix(1,smoothstep(.39,.71,vein.r.mul(.55).add(cloud.r.mul(.45))),back).toVar()
 // The shorter splits peter out against the long fault.
 const branch=open.mul(mix(1,smoothstep(.28,2.35,right.abs().add(chip.mul(5))),back)).toVar()
 const gap=max(line(left,.038).mul(branch),line(right,.049).mul(open.oneMinus().add(.25).min(1))).mul(cut).toVar()
 const lip=line(sheet.sub(.134),.089).mul(peel,cloud.r,shade.oneMinus()).toVar()
 // At an overhang the underside opens just below the surveyed bed.
 const wall=smoothstep(.36,.76,landN.y).oneMinus().mul(smoothstep(2,3.5,h)).toVar()
 const cleft=bedEdge.add(.31,shift.mul(.19)).toVar()
 const span=smoothstep(.21,1.46,min(left.abs(),right.abs())).oneMinus()
 const mouth=wall.mul(span,mix(.16,1,worn),smoothstep(.12,.53,cloud.r.mul(.7).add(vein.g.mul(.3)))).toVar()
 const recess=line(cleft,.079).mul(mouth)
 const under=max(recess,line(sheet.add(.097),.105).mul(peel,shade)).toVar()
 const split=max(seam,gap).toVar()
 const tilt=axis[0].mul(lip.mul(.48).sub(seam.mul(.32),under.mul(.46))).toVar()
 tilt.subAssign(axis[1].mul(line(left,.125),branch,left.sign(),.44).add(axis[2].mul(line(right,.145),right.sign(),.33,open.oneMinus())).mul(cut))
 // Only broken ends beneath a step and pockets at the foot collect rubble.
 const foot=smoothstep(.49,1.46,h.add(vein.r.sub(.5).mul(1.36))).oneMinus()
 const broken=max(foot,line(sheet.add(.34),.32).mul(peel)).mul(smoothstep(.31,.61,cloud.r.mul(.58).add(mid.g.mul(.42))),smoothstep(75,250,range).oneMinus()).toVar()
 If(broken.greaterThan(.02),()=>{
  // Short forks die out at a vein. Avoid cutting both families of
  // parallel lines over the same patch of polished granite.
  const d=wrap(left.add(sweep),planes[1].spacing/3).add(chip.mul(.38)).toVar()
  const e=wrap(right.sub(bend),planes[2].spacing/5).add(vein.g.mul(.13)).toVar()
  const part=smoothstep(.32,.68,mid.g.mul(.36).add(vein.r.mul(.64))).toVar()
  const along=part.mul(broken,smoothstep(.14,.76,right.abs())).toVar()
  const across=part.oneMinus().mul(broken,smoothstep(.16,.81,left.abs())).toVar()
  const flake=max(line(e,.021).mul(across),line(d,.026).mul(along))
  split.assign(split.max(flake))
  tilt.subAssign(axis[1].mul(d.sign(),line(d,.13),along,.62).add(axis[2].mul(e.sign(),line(e,.1),across,.48)))
 })
 // Long pale bands of feldspar with dark, folded ribbons of gneiss.
 const band=axis[0].mul(1.17).add(axis[2].mul(.38))
 const fold=sin(near.dot(band).add(origin.dot(band).mod(2*Math.PI),vein.r.mul(4.7),cloud.r.mul(2.1),vein.a.mul(.86)))
 // The same 5–30 metre patches cross a cliff and its fallen blocks.
 // Keep their colour when the finer grain has filtered away.
 const mass=sample(vec3(.84,.28,.62),vec3(-.53,.67,.83),.013)
 const iron=broad.r.mul(.48).add(mass.r.mul(.32),vein.r.mul(.14),cloud.r.mul(.06)).toVar()
 // Ice dragged stones over the backs in long runs. Stretch the coarse
 // scratches and their fine streaks in the same direction into the lake.
 const ice=sample(vec3(.99,.21,.14),vec3(-.82,.18,5.88),.011)
 const scour=smoothstep(.24,.68,ice.r.mul(.68).add(ice.a.mul(.22),mass.r.mul(.1))).toVar()
 const polish=back.mul(mix(.22,.89,scour)).toVar()
 const rock=mix(vec3(.213,.207,.204),vec3(.437,.327,.284),smoothstep(.39,.56,iron)).toVar()
 rock.assign(mix(rock,vec3(.318,.196,.136),smoothstep(.6,.745,iron)))
 rock.assign(mix(rock,mix(vec3(.476,.45,.41),vec3(.615,.506,.423),smoothstep(.37,.69,iron)),polish))
 const cap=smoothstep(.55,.76,mass.g.mul(.31).add(mass.r.mul(.36),cloud.r.mul(.2),grain.g.mul(.13)))
 // A few open backs are scrubbed pale. Between them, umber shelves
 // and pockets of damp moss run down to the high-water mark.
 const dry=smoothstep(.56,1.98,h.add(chip.mul(4),vein.r.sub(.5).mul(1.26),cloud.r.sub(.5).mul(1.93))).toVar()
 const scrub=smoothstep(.42,.68,scour.mul(.26).add(broad.g.mul(.37),vein.r.mul(.37))).mul(sub(1,shadeBelow??0)).toVar()
 const ledge=mix(vec3(.147,.115,.091),vec3(.468,.426,.381),scrub)
 rock.assign(mix(rock,vec3(.122,.117,.091),cap.mul(back,dry,.67)))
 rock.assign(mix(rock,ledge,dry.oneMinus().mul(.84)))
 // On low shelves spring floods leave grey silt and brown streaks
 // on the polished side. High backs keep their pale feldspar.
 const shelf=smoothstep(1.61,3.14,h.add(vein.r.sub(.5).mul(1.74))).oneMinus().mul(back,smoothstep(.43,.92,h))
 const silt=smoothstep(.29,.43,rock.g).mul(shelf,mix(.3,.94,smoothstep(.24,.59,cloud.g.mul(.61).add(grain.r.mul(.39)))))
 rock.assign(mix(rock,vec3(.158,.135,.115),silt))
 rock.mulAssign(mix(.76,1.05,smoothstep(-.98,-.46,fold)).mul(add(.44,grain.b.mul(.39),grain.a.mul(.18),vein.a.mul(.29),cloud.g.mul(.29))))
 rock.mulAssign(mix(1,ice.a.mul(.39).add(.805),back))
 // Above the reach of the waves the rock has had ten thousand years to
 // grow a skin. Salmon gneiss shows through crusts of grey-green map
 // lichen, black rock tripe darkens the damp backs, and rusty needles
 // and pale cushions of reindeer moss gather in the hollows.
 const aged=smoothstep(1.5,3.1,h.add(vein.r.sub(.5).mul(1.6),cloud.r.sub(.5))).toVar()
 const calm=aged.mul(mix(.94,.45,smoothstep(.5,.68,vein.b.mul(.5).add(cloud.a.mul(.5)))),-1).add(1).toVar()
 If(aged.greaterThan(.01),()=>{
  // A crust spreads evenly whichever way the stone leans: look at each
  // face from the side it turns towards, and hide the join in the grain.
  const lean=landN.abs().add(vec3(grain.r,cloud.g,grain.g).sub(.5).mul(.22)).toVar()
  const top=step(.6,lean.y).toVar(),east=step(lean.z,lean.x).toVar()
  const flat=s=>{
   const at=p=>{const q=p.mul(s);return mix(mix(vec2(q.x.mul(.93).add(q.z.mul(.21)),q.y.mul(.97)),vec2(q.z.mul(.93).sub(q.x.mul(.21)),q.y.mul(.97).add(.37)),east),vec2(q.x.mul(.94).add(q.z.mul(.34)),q.z.mul(.94).sub(q.x.mul(.34))),top)}
   return at(near).add(at(origin).fract())
  }
  const lay=s=>mineral(flat(s)).toVar()
  const stand=lay(.071),patch=lay(.31),fleck=lay(1.37),dust=lay(5.3)
  const soft=width.mul(2.1).add(.075).min(.3).toVar()
  const edge=(at,v)=>smoothstep(at.sub(soft),at.add(soft),v)
  // The photographed stone brings the grit no noise has.
  const [scan]=earthMaps()
  const shot=(i,s,mean)=>texture(scan,flat(s)).depth(int(i)).rgb.dot(vec3(.2126,.7152,.0722)).div(mean)
  const stone=shot(8,.41,lights[8]).toVar(),tooth=shot(9,.83,lights[9]).toVar(),chips=shot(7,.74,lights[7]).toVar()
  // Rose granite and grey gneiss, folded together in bands a few metres
  // across. This is what the ridge is seen to be from any distance.
  const swirl=sin(stand.r.mul(15).add(patch.r.mul(3.1),near.dot(band).mul(.55),origin.dot(band).mul(.55).mod(2*Math.PI))).toVar()
  const rose=smoothstep(.24,.54,iron.mul(.34).add(stand.g.mul(.36),swirl.mul(.075),patch.b.mul(.22))).toVar()
  const flesh=mix(vec3(.37,.3,.3),vec3(.7,.34,.275),rose).toVar()
  flesh.assign(mix(flesh,vec3(.76,.5,.44),smoothstep(.35,1,swirl).mul(rose,.55)))
  flesh.mulAssign(stone.min(1.9).mul(.36).add(dust.r.mul(.42),fleck.b.mul(.3),.27))
  const bite=tooth.min(2).sub(1).mul(.13).add(chips.min(2).sub(1).mul(.06)).toVar()
  // Pale rosettes of map lichen, a hand across, closer on the old backs.
  const spread=stand.r.mul(.5).add(mass.g.mul(.22),patch.g.mul(.28)).sub(back.oneMinus().mul(.05)).toVar()
  const map=edge(mix(float(.7),float(.45),smoothstep(.36,.66,spread)),fleck.r.mul(.52).add(dust.g.mul(.3),patch.a.mul(.18),bite)).toVar()
  flesh.assign(mix(flesh,mix(vec3(.36,.315,.29),vec3(.55,.49,.45),dust.b.mul(.5).add(fleck.g.mul(.5))).mul(tooth.mul(.4).add(.62)),map.mul(.5)))
  // Where water lingers the stone is stained dark, never evenly: the grain
  // comes through, and the stain fades out instead of stopping at a line.
  const damp=stand.b.mul(.5).add(cloud.b.mul(.16),mass.r.mul(.16),patch.r.mul(.18)).toVar()
  const wash=smoothstep(.44,.74,damp.add(back.oneMinus().mul(.05))).toVar()
  const tripe=smoothstep(.26,.74,fleck.g.mul(.46).add(dust.r.mul(.34),patch.b.mul(.2),bite.negate())).mul(.62).add(.38).mul(wash).toVar()
  flesh.mulAssign(mix(vec3(1),mix(vec3(.34,.305,.31),vec3(.56,.5,.5),dust.g),tripe.mul(.86)))
  const wooded=shadeBelow??float(0)
  const catches=back.mul(smoothstep(.2,.66,wooded.mul(.55).add(stand.a.mul(.42),patch.a.mul(.18)))).toVar()
  const needles=edge(float(.54),patch.r.mul(.44).add(fleck.a.mul(.32),dust.b.mul(.24),bite)).mul(catches)
  flesh.assign(mix(flesh,mix(vec3(.105,.052,.028),vec3(.27,.137,.07),dust.a).mul(chips.mul(.6).add(.4)),needles.mul(.7)))
  const cushion=edge(float(.59),patch.a.mul(.5).add(fleck.b.mul(.34),dust.g.mul(.16),bite)).mul(catches).toVar()
  flesh.assign(mix(flesh,mix(vec3(.24,.25,.165),vec3(.5,.505,.4),dust.g.mul(.6).add(fleck.r.mul(.4))).mul(tooth.mul(.7).add(.3)),cushion.mul(.8)))
  // The laser gives the ledges here. Ten thousand winters have rounded the
  // small joints away, all but a few.
  tilt.mulAssign(aged.mul(-.7).add(1))
  rock.assign(mix(rock,flesh,aged))
  tilt.addAssign(dust.rgb.sub(.5).mul(.34).add(fleck.rgb.sub(.5).mul(.3)).mul(aged,smoothstep(8,45,range).oneMinus()))
 })
 const run=sample(vec3(.68,0,.74),vec3(-.74,.129,.68),.095)
 const below=smoothstep(-1.44,-.35,cleft).mul(smoothstep(-.1,.12,cleft).oneMinus(),mouth).toVar()
 // Water drains through the open joints. Let the streaks start under
 // a lip and thin out before they reach the next bed.
 const face=smoothstep(.68,2.5,h).mul(smoothstep(.46,.85,landN.y).oneMinus()).toVar()
 const rain=smoothstep(.51,.736,run.g.mul(.52).add(run.r.mul(.36),grain.g.mul(.12),below.mul(.13)))
 const drip=max(below,mix(smoothstep(.29,.74,cloud.r),smoothstep(.43,.73,cloud.r.mul(.55).add(vein.g.mul(.45))),face)).toVar()
 rock.mulAssign(sub(1,rain.mul(.76,dry,drip,back.mul(-.76).add(1),aged.mul(-.6).add(1))).mul(sub(1,below.mul(.61))))
 const lace=smoothstep(.59,.74,grain.g.mul(.19).add(vein.r.mul(.33),cloud.g.mul(.33),mass.g.mul(.15))).mul(dry,aged.mul(-.8).add(1))
 rock.assign(mix(rock,mix(vec3(.24,.233,.169),vec3(.386,.223,.116),smoothstep(.51,.73,broad.g)),lace))
 // Pale crusts on the dry face break into flecks along their edges.
 // The two sides of a deep fracture catch different amounts of light.
 const crust=smoothstep(.49,.72,cloud.g.mul(.46).add(vein.r.mul(.32),grain.b.mul(.22)))
 const flecks=smoothstep(.37,.68,grain.r.mul(.34).add(cloud.b.mul(.66)))
 rock.assign(mix(rock,vec3(.54,.53,.46),crust.mul(flecks,face,drip.mul(.66).oneMinus(),aged.mul(-.7).add(1),.65)))
 const cleave=mix(left,right,step(right.abs(),left.abs())).add(vein.g.sub(.5).mul(.24),chip).toVar()
 const depth=face.mul(smoothstep(.31,.68,vein.g.mul(.37).add(cloud.g.mul(.36),binding.mul(.27)))).toVar()
 const slot=line(cleave,.106).mul(depth,calm)
 const cheek=line(cleave.add(.23),.28).mul(depth)
 split.assign(max(split,slot))
 rock.mulAssign(add(1,cheek.mul(.27,calm),line(cleave.sub(.22),.24).mul(depth,calm,-.51)))
 tilt.addAssign(landN.cross(vec3(0,1,0)).mul(cheek,.32))
 const quartz=distance(vec3(.55,-.48,.89),15.6,1.2).add(chip.mul(.81),cloud.r.mul(.147))
 const thin=quartz.div(mix(.46,1.77,smoothstep(.24,.75,vein.r)))
 rock.addAssign(vec3(.38,.35,.32).mul(line(thin,.029),aged.mul(-.6).add(1),smoothstep(.472,.673,cloud.r.mul(.59).add(vein.r.mul(.26),grain.r.mul(.15)))))
 // Where the two sides of a long joint have weathered unevenly,
 // project the shadow of the higher side along the plane of the rock.
 const rise=mix(-1,1,step(.5,v.mul(.618034).fract()))
 const edge=right.mul(rise).toVar(),across=axis[2].mul(rise)
 // The raised edge wears away first at a crossing.
 const intact=smoothstep(.18,1.62,left.abs().add(chip.mul(5))).mul(back,smoothstep(.06,.77,h))
 const relief=smoothstep(.29,.63,mass.r.mul(.39).add(vein.r.mul(.25),cloud.r.mul(.36))).mul(intact).toVar()
 const sun=sunDir.dot(landN).toVar()
 const reach=sunDir.sub(landN.mul(sun)).dot(across).max(0).mul(.26,relief).div(sun.max(.22)).min(.82)
 const blur=width.add(.037)
 const cast=smoothstep(blur.negate(),blur,edge.add(reach)).sub(smoothstep(blur.negate(),blur,edge)).mul(smoothstep(.04,.26,sun),smoothstep(.36,1.63,radiance.g))
 const notch=line(edge.add(.073),.135).mul(relief)
 split.assign(split.max(line(edge,.052).mul(relief)))
 tilt.subAssign(across.mul(notch,.8,calm))
 rock.mulAssign(sub(1,max(cast.mul(.63),notch.mul(.44)).mul(calm)))
 rock.mulAssign(add(1,lip.mul(.33,calm),max(split.mul(.87),under.mul(.72)).mul(calm).negate()))
 // Only the recessed side holds soil and needles after a rain.
 const hollow=max(line(sheet.add(.085),.171).mul(peel),max(line(left,.153).mul(branch),line(right,.129).mul(open)).mul(cut)).mul(calm).toVar()
 const mat=hollow.mul(dry,smoothstep(.36,.67,grain.r.mul(.63).add(grain.g.mul(.37))),smoothstep(.18,.78,landN.y))
 rock.assign(mix(rock,mix(vec3(.122,.065,.024),vec3(.066,.096,.029),mid.g),mat))
 if(shadeBelow){
  // Carry tongues of moss out from the first trees, leaving the
  // high polished ridges between them bare right up to the roots.
  const roots=shadeBelow.mul(.37).add(scour.oneMinus().mul(.26),cloud.r.mul(.39),grain.r.mul(.13),hollow.mul(.11),grain.g.sub(.5).mul(.095))
  const fringe=smoothstep(.21,.61,h).mul(smoothstep(.12,.61,shadeBelow))
  const moss=smoothstep(.45,.64,roots).mul(back,max(dry,fringe))
  const tuft=mix(vec3(.071,.069,.031),vec3(.235,.248,.095),mid.g).mul(grain.b.mul(.61).add(.695))
  rock.assign(mix(rock,tuft,moss))
 }
 tilt.addAssign(grain.rgb.sub(.5).mul(.29).add(cloud.rgb.sub(.5).mul(.26)))
 soilN.assign(mix(soilN,tilt.sub(landN.mul(tilt.dot(landN))),weight))
 soilC.assign(mix(soilC,rock,weight.mul(mix(.68,.99,smoothstep(.19,.72,landN.y)))))
}

// One high-water mark crosses the face, the projecting beds and the
// blocks that have fallen into the shallows.
function waterMark(at,normal,mid,needles){
 const height=at.y.add(mid.b.sub(.5).mul(.18),needles.r.sub(.5).mul(.06),mid.r.sub(.5).mul(.55)).toVar()
 const stain=smoothstep(.36,.63,height).oneMinus()
 // On a low shelf the wash spreads across the whole landing. Keep
 // the black band on the wall and let the grain show on its back.
 const face=smoothstep(.72,.98,normal.y)
 return runoff(at,normal,mid,needles,stain.mul(face.mul(.39).sub(.92)))
}

// The indirect draw batches ledges and loose stones by material identity.
const banks=new WeakMap()
export function bankStone(owner){
 if(owner&&banks.has(owner))return banks.get(owner)
 const mat=new MeshStandardMaterial({vertexColors:true,roughness:.67})
 const minerals=stoneMaps().minerals.value,mineral=p=>texture(minerals,p)
 const slope=property('vec3'),rough=property('float')
 mat.kw={key:'bank stone',bump:()=>slope,rough:()=>rough,colour:({at,normal})=>{
  const {near,origin,uv}=anchored(at)
  const mid=mineral(uv(.034)).toVar(),needles=mineral(uv(.32)).toVar()
  const turn=mat2(vec2(.788,-.616),vec2(.616,.788))
  const broad=mineral(turn.mul(near.xz).mul(.0117).add(turn.mul(origin.xz).mul(.0117).fract(),.37)).toVar()
  const stone=vec3(.32,.296,.28).toVar(),tilt=vec3(0).toVar()
  shield(near,origin,normal,length(positionView),float(1),stone,tilt,mineral,mid,broad)
  slope.assign(normal.add(tilt).normalize())
  const dry=smoothstep(.02,.33,at.y.add(needles.r.sub(.5).mul(.2)))
  // Dust gathers on the upper ledges, above the clean splash band.
  const high=smoothstep(1.15,3,near.y)
  const dust=high.mul(smoothstep(.04,.36,normal.y),mix(.93,.68,needles.r))
  // The underside sees little sky, especially over a narrow recess.
  const shade=smoothstep(.14,.64,normal.y.negate()).mul(high,.24)
  rough.assign(mix(.37,.67,dry).add(dust.mul(.29)))
  return stone.mul(waterMark(at,normal,mid,needles).add(1),mix(.5,1,dry),mid.g.mul(.42).add(.8),dust.oneMinus(),shade.oneMinus())
 }}
 if(owner)banks.set(owner,mat)
 return mat
}

// Whoever lays the ground fills these in, for the tiles of the lattice and
// for a dug bank alike, so that both are drawn by one program.
export const groundThreads=()=>({grid:varyingProperty('vec3'),bankNormal:varyingProperty('vec3'),
 landA:varyingProperty('vec4'),landB:varyingProperty('vec4'),strata:varyingProperty('vec2')})
export function shoreMaterial(pit,roads,sky,tiles){
 const {grid,bankNormal,landA,landB,strata}=tiles||groundThreads()
 const mat=new MeshStandardMaterial({roughness:1})
 mat.defines.KW_BANK=1
 const firepit=uniform(pit),frost=uniform(exposure().value),dryGrass=live(meadow),rutWet=live(roads.uniforms.rutWet)
 const stride=uniform(roads.uniforms.stride.value)
 const {vault}=skyLight(sky),holes=uniformArray(cuts),axes=uniformArray(cutDirs)
 const minerals=stoneMaps().minerals.value,mineral=p=>texture(minerals,p)
 earthMaps()
 const coal=property('vec3'),slope=property('vec3'),roughness=property('float'),pool=property('float'),glint=property('float')
 const colour=()=>{
  const bank=positionWorld
  const {near,origin,uv}=anchored(bank)
  const {cartTrack,roadNear,roadFar,farStone}=roadAt(roads.uniforms,near.xz,origin.xz)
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
  const {soil,face,soilC,soilN,soilR,soilFar,soilEnd}=soilStart(grid,range,landN)
  const left=float(1).toVar()
  If(steep.greaterThan(0),()=>{
   // Continue the two side projections to the foot of a cliff. Moss
   // collects on steps and gives way to pale stone in the wave wash.
   face(8,steep.mul(.75),mix(vec3(.8,1.08,1.7),vec3(1.15,1.61,2.72),shelf))
   const moss=smoothstep(.16,.58,landN.y).mul(smoothstep(.45,.6,mid.a),sub(1,shelf))
   face(9,steep.mul(moss,.8),vec3(.8,.82,.86))
  })
  left.subAssign(steep)
  const dug=sub(1,uncut).mul(left).toVar()
  soil(3,dug.mul(.6),vec3(.7,.6,.52))
  soil(7,dug.mul(.5),vec3(.85))
  left.subAssign(dug)
  // The road: packed earth with grass down the middle where only the horse
  // walks, two ruts, and water standing in the ruts where it is low.
  const yard=yardSoil(near.xz,origin.xz).toVar()
  const cart=cartTrack.toVar()
  const court=yard.b.mul(cart.x.oneMinus()).toVar()
  cart.x.assign(cart.x.max(court))
  cart.z.assign(cart.z.max(court))
  cart.w.assign(cart.w.max(court.mul(.095)))
  // Wear back the shoulders in patches. Both ends of the blend
  // stay fixed so no gravel leaks into an untouched clearing.
  const wear=mid.r.sub(.5).mul(.94).add(needles.r.sub(.5).mul(.56),mid.g.sub(.5).mul(.46))
  const fringe=cart.x.mul(cart.x.oneMinus(),3.6)
  const way=smoothstep(.045,.94,cart.x.add(wear.mul(fringe))).mul(uncut).toVar()
  const stone=smoothstep(.15,.78,cart.z).mul(way).toVar()
  const laid=smoothstep(.02,.085,cart.w).mul(stone).toVar()
  const trackway=smoothstep(.025,.4,cart.w).mul(smoothstep(.01,.12,cart.z).oneMinus()).toVar()
  const type=cart.y.mul(255).sub(127).toVar()
  const gravel=type.greaterThan(0).toVar()
  const off=sub(5,abs(type).div(25.4)).toVar()
  const rut=float(0).toVar()
  const puddle=float(0).toVar()
  const rimMud=float(0).toVar()
  const crown=float(0).toVar()
  If(way.greaterThan(.01),()=>{
   // Where traffic thins, the two tracks wander and the middle grows in.
   const worked=smoothstep(.29,.68,mid.b.mul(.57).add(broad.g.mul(.43))).toVar()
   const gauge=mid.g.sub(.5).mul(.39).add(broad.b.sub(.5).mul(.24),needles.g.sub(.5).mul(.155),.81).toVar()
   const wheel=abs(off.sub(gauge)).toVar()
   const tread=smoothstep(.048,add(.31,worked.mul(.12)),wheel).oneMinus().toVar()
   rut.assign(tread.mul(way,mix(.53,.99,worked)))
   crown.assign(smoothstep(.08,.73,off).oneMinus().mul(smoothstep(.31,.68,broad.r.mul(.35).add(mid.g.mul(.48),needles.r.mul(.17)))).mul(way))
   const wheelway=smoothstep(.105,add(.34,needles.a.mul(.22)),wheel).oneMinus()
   way.mulAssign(mix(1,wheelway,trackway))
   If(gravel,()=>{
    crown.assign(0)
    rut.mulAssign(mix(.65,.91,stone))
    // Loose pale chips wash out to the sides. The polished middle is
    // smaller grit pressed into the clay by wheels and hooves.
    const ballast=smoothstep(1.25,2.65,off.add(needles.a.sub(.5).mul(.73))).mul(stone.oneMinus())
    soil(6,left.mul(way,ballast,.75),vec3(.91,.8,.68))
    soil(7,left.mul(way,sub(1,rut.mul(.52))),vec3(1.04,.97,.86))
   })
   If(trackway.greaterThan(.01),()=>{
    const leaves=smoothstep(.35,.66,mid.a.mul(.56).add(needles.r.mul(.44)))
    soil(2,left.mul(way,trackway,leaves,rut.oneMinus(),.94),vec3(.85,.74,.52))
   })
   // Shallow basins along each wheel track. A wider damp bank dries last.
   If(off.lessThan(1.45).and(range.lessThan(65)),()=>{
    const phase=vec2(wave(vec2(1.17,-.76)),wave(vec2(.69,1.36))).toVar()
    const trough=sin(wave(vec2(.403,-.521))).toVar()
    const depth=mul(.49,sin(phase.x.add(trough))).add(mul(.35,sin(phase.y))).add(mul(.26,trough)).add(mul(.85,broad.b.sub(.5))).add(mul(.25,mid.r.sub(.5))).add(rutWet.mul(.26)).toVar()
    const across=off.sub(gauge).add(mul(.083,mid.b.sub(.5))).mul(sub(3.5,mul(.63,rutWet))).toVar()
    const basin=depth.sub(.62).sub(across.mul(across)).add(mul(.22,needles.g.sub(.5)),mul(.17,worked)).toVar()
    const levelRoad=way.mul(smoothstep(.94,.993,landN.y)).mul(sub(1,smoothstep(34,65,range))).toVar()
    rimMud.assign(smoothstep(-.56,-.08,basin).mul(levelRoad))
    puddle.assign(smoothstep(-.09,.14,basin).mul(levelRoad))
   })
   soil(4,left.mul(way).mul(sub(1,crown)).mul(select(gravel,.22,.85)),vec3(1.08,.9,.69).mul(add(.8,mul(.45,mid.g))))
   soil(7,left.mul(way).mul(sub(1,crown)).mul(sub(1,rut)).mul(.3).mul(smoothstep(.4,.6,mid.a)),vec3(.86,.74,.6))
   soil(3,left.mul(rut).mul(select(gravel,.48,.89)),vec3(.82,.66,.5))
   soil(0,left.mul(crown,trackway.oneMinus()),vec3(.72,.89,.43))
   left.mulAssign(sub(1,way))
  })
  // The grader leaves the bottom of the ditch about 1.65 m beyond
  // each wheelway. Only the level hollows keep water after rain.
  If(off.greaterThan(3).and(off.lessThan(4.7)).and(range.lessThan(68)).and(bank.y.greaterThan(1.5)),()=>{
   const ditch=abs(off.sub(select(gravel,4.1,3.65)).add(mid.r.sub(.5).mul(.18)))
   const wet=smoothstep(.08,.4,rutWet).mul(roadNear,laid.oneMinus()).mul(uncut).mul(smoothstep(.88,.99,landN.y))
   const pool=wet.mul(smoothstep(.12,.39,ditch).oneMinus()).mul(smoothstep(.21,.51,mid.g))
   puddle.assign(max(puddle,pool))
   rimMud.assign(max(rimMud,wet.mul(smoothstep(.15,.52,ditch).oneMinus())))
   soil(3,rimMud,vec3(.47,.5,.52))
  })
  // Waves sort the loose chips into the low notches between shoulders.
  // Keep the sheltered pockets under trees dark with moss and needles.
  const cove=smoothstep(.035,.25,shelf).mul(smoothstep(.33,.73,shelf).oneMinus(),sub(1,shadeBelow),sub(1,mire),sub(1,crop),sub(1,bankSoil.abs()),smoothstep(.15,.78,p.y.add(scuff.mul(.55))).oneMinus()).toVar()
  If(cove.greaterThan(.015),()=>{
   soil(6,left.mul(cove),vec3(.64,.6,.58))
   left.mulAssign(cove.oneMinus())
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
   soil(3,left.mul(mire).mul(.8),vec3(.62,.5,.32))
   soil(0,left.mul(mire).mul(smoothstep(.42,.62,mid.g.mul(.6).add(needles.r.mul(.4)))),vec3(.92,.72,.4))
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
  // Between the leaves it is dark. A floor all of one brown is a carpet.
  const woods=sub(1,steep).mul(sub(1,beach)).mul(sub(1,bare)).mul(uncut).mul(sub(1,min(1,crop.add(mire)))).mul(sub(1,bald)).mul(sub(1,way)).toVar()
  soilC.mulAssign(mix(1,clamp(add(.28,mul(7.4,dot(soilC,vec3(.3,.6,.1)))),.34,1.5),woods.mul(sub(1,mul(.75,soilFar))).mul(.85)).mul(mix(1,.82,woods)))
  // Past the reach of the drawn blades the ground takes on their colour.
  const grown=mix(.17,1,smoothstep(9,58,range)).mul(sub(1,steep)).mul(sub(1,beach)).mul(sub(1,bare)).mul(uncut).mul(sub(1,crop)).mul(sub(1,bald)).mul(sub(1,way.mul(sub(1,mul(.75,crown))))).toVar()
  If(way.greaterThan(.01),()=>{
   soilC.mulAssign(mix(1,.6,rut.mul(sub(1,soilFar.mul(.6)))))
   soilC.mulAssign(sub(1,mul(.6,rimMud)))
   soilN.mulAssign(sub(1,puddle))
  })
  const sward=mix(grassLight.mul(vec3(.12,.145,.036)),mix(vec3(.06,.088,.024),vec3(.115,.082,.028),leafy.mul(smoothstep(.4,.6,mid.b))),forest).toVar()
  sward.assign(mix(mix(sward,grassLight.mul(mix(vec3(.1,.16,.036),vec3(.2,.19,.05),smoothstep(.4,.62,mid.b))),lea),mix(vec3(.098,.082,.036),vec3(.15,.108,.052),smoothstep(.4,.6,mid.b)),mire))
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
   // From above the open meadow breaks into swathes between the groves.
   // Keep the brighter grass underfoot and the crop lots distinct.
   const meadowLight=grassLight.mul(mix(vec3(.17,.185,.055),vec3(.25,.215,.085),mid.b))
   const glades=smoothstep(.29,.7,cover.r.mul(.41).add(vast.g.mul(.34),broad.r.mul(.25)))
   distant.assign(mix(distant,meadowLight,lea.mul(mix(.9,mix(.22,.56,glades),above))))
   distant.assign(mix(distant,mix(vec3(.15,.106,.058),vec3(.1,.094,.042),smoothstep(.4,.6,mid.b)).mul(add(.8,mul(.4,mid.r))),mire))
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
  const lumpy=yard.r.oneMinus().mul(smoothstep(26,80,range)).mul(sub(1,smoothstep(500,1300,range))).mul(sub(1,steep)).mul(sub(1,beach)).mul(sub(1,bare)).mul(uncut).mul(sub(1,crop.mul(.8))).mul(sub(1,max(shelf,dome.mul(.55),mire.mul(.8)))).toVar()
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
  // Past the last houses the grass still takes the distant canopy.
  // Inside the block bring back worn greens, clay and turned beds before
  // laying the lanes, snow and shadows over them.
  If(yard.r.greaterThan(.001),()=>{
   const cover=yard.r.mul(uncut,steep.oneMinus(),beach.oneMinus(),way.oneMinus())
   const wear=yard.g.add(mid.b.sub(.5).mul(.27)).clamp()
   const hay=mix(vec3(.065,.087,.03),vec3(.185,.166,.064),smoothstep(.32,.72,broad.r.mul(.62).add(vast.g.mul(.38))))
   const clay=mix(vec3(.134,.084,.045),vec3(.28,.208,.125),smoothstep(.4,.65,broad.g))
   const ground=mix(mix(hay,clay,wear),vec3(.071,.04,.019),yard.a)
   const grain=add(.57,needles.g.mul(.48),mid.g.mul(.38))
   soilC.assign(mix(soilC,ground.mul(grain),cover.mul(mix(.6,.98,smoothstep(6,32,range)))))
  })
  // From further off, and from the air, a pale line through the trees.
  const ribbon=roadFar.mul(uncut).toVar()
  ribbon.assign(max(ribbon.mul(sub(1,roadNear)),max(way.mul(roadNear),ribbon.mul(.8)).mul(away)))
  // Beyond the detailed paving, carry the same court plan up to
  // the road ribbon. Otherwise the stones vanish in the gap between
  // the 68 m grit cut and the distant road pass.
  ribbon.assign(max(ribbon,court.mul(uncut,smoothstep(44,68,range))))
  soilC.assign(mix(soilC,mix(vec3(.27,.205,.13),vec3(.29,.27,.246),farStone.max(stone)).mul(add(.72,mul(.56,mid.g))),ribbon.mul(.9)))
  // Crossfall and the worn troughs share the line used by the wet
  // patches above. Break the lip of each rut into clods of varying height.
  If(way.greaterThan(.001).and(range.lessThan(68)),()=>{
   const grit=mineral(uv(1.83)).toVar()
   const close=smoothstep(18,52,range).oneMinus().toVar()
   const spread=select(gravel,add(2.7,stone.mul(1.1)),1.9)
   const camber=smoothstep(0,spread,off).oneMinus().mul(select(gravel,.097,.048))
   const hollow=rut.mul(add(.053,grit.r.mul(.007),needles.b.mul(.022)),add(1,trackway.mul(.39)))
   const lip=rut.mul(rut.oneMinus(),.046,mid.r.add(.5))
   const h=camber.add(lip).sub(hollow).sub(rimMud.mul(.014)).mul(way).toVar()
   const dry=close.mul(rimMud.oneMinus())
   const gritLight=add(1,lip.mul(4),grit.g.sub(.5).mul(.24)).mul(sub(1,rut.mul(.15)))
   soilC.mulAssign(mix(1,gritLight,way.mul(close)))
   If(stone.greaterThan(.001),()=>{
    // A shallow channel and a raised stone edge run along both sides.
    // The distance is measured from the verge even on a narrow lane.
    const course=cart.w.mul(255).sub(24).div(231).add(grit.a.sub(.5).mul(.034))
    const lip=smoothstep(.04,.13,course).mul(smoothstep(.17,.26,course).oneMinus())
    const gutter=smoothstep(.18,.33,course).mul(smoothstep(.4,.55,course).oneMinus(),stone,close).toVar()
    pave({near,origin,range,stone,laid,off,mid,broad,needles,grit,rut,rimMud,soilC,soilN,soilR})
    h.addAssign(lip.mul(.058,stone).sub(gutter.mul(.065)))
    soilC.mulAssign(add(1,lip.mul(.32,stone,close)).sub(gutter.mul(add(.37,rutWet.mul(.2)))))
    soilR.assign(mix(soilR,.24,gutter.mul(rutWet)))
   })
   soilN.addAssign(bedSlope(near.xz,h).mul(dry))
  })
  const damp=max(sub(1,smoothstep(.02,.33,p.y.add(mul(.2,needles.r.sub(.5))))).mul(sub(1,min(1,sunk.mul(30)))),max(mire.mul(.45).mul(smoothstep(.62,.4,mid.g)),seep.mul(needles.g.mul(.32).add(.61)))).toVar()
  const wash=max(ledge,steep.mul(uncut,smoothstep(.01,.15,sunk).oneMinus())).toVar()
  If(wash.greaterThan(.01),()=>{
   If(range.lessThan(640),()=>{
    shield(near,origin,landN,range,wash.mul(smoothstep(320,640,range).oneMinus()).toVar(),soilC,soilN,mineral,mid,broad,shadeBelow)
   })
   soilC.mulAssign(add(1,waterMark(p,landN,mid,needles).mul(wash)))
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
  // Wind sweeps the open rock. It shows through in patches all winter.
  drift.subAssign(wash.mul(smoothstep(.535,.615,mid.b.mul(.36).add(needles.g.mul(.1),broad.r.mul(.54))),.95))
  drift.assign(drift.max(0))
  // Frozen rock is wet and grey, whatever colour it dries to.
  soilC.assign(mix(soilC,vec3(soilC.dot(vec3(.3,.6,.1))).mul(vec3(.8,.76,.74)),wash.mul(frost.z,.8)))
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
    soilN.addAssign(bedSlope(near.xz,h).mul(close,snowCover,1.8))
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
  const bankColour=soilC.mul(damp.mul(.5).oneMinus(),strata.y,mid.g.mul(.42).add(.8)).toVar()
  singe(p,bankColour)
  engrave(p,bankColour,slope,roughness,needles,coal)
  // Where somebody has dug, the rock below shows through.
  if(!mat.kw.mined)return bankColour
  const ground=bankColour.toVar()
  If(mat.kw.dug,()=>{ground.assign(mat.kw.mined(ground,slope,grid,landN,strata,landB))})
  return ground
 }
 mat.kw={key:'shore',groundB:landB,strata,colour,bump:()=>slope,rough:()=>roughness,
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
   return road.add(coal)
  }
 }
 if(!tiles)mat.kw.place=({position,normal})=>Fn(builder=>{
  const at=modelWorldMatrix.mul(vec4(position,1))
  const p=position.add(vec3(0,depth(at,normal.y,frost.z),0))
  if(builder.material.colorWrite){
   const base=modelWorldMatrix.element(3).xyz
   bankNormal.assign(normalGeometry)
   grid.assign(positionGeometry.add(vec3(base.x.mod(period),base.y,base.z.mod(period))))
   strata.assign(attribute('surface','vec2'))
   landA.assign(attribute('groundA','vec4'));landB.assign(attribute('groundB','vec4'))
  }
  if(builder.needsPreviousData())positionPrevious.assign(p)
  return p
 })()
 return mat
}
