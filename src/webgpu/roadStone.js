import {If,Loop,add,dot,float,floor,fract,int,ivec2,mix,positionView,texture,smoothstep,sub,uint,vec2,vec3} from 'three/tsl'

// Read the slope of a small relief in metres in the two ground directions.
// The survey still decides the height the wheels stand on.
export function bedSlope(p,h){
 const dx=p.dFdx(),dy=p.dFdy(),det=dx.x.mul(dy.y).sub(dx.y.mul(dy.x)).toVar()
 const r=dy.mul(h.dFdx()).sub(dx.mul(h.dFdy())).mul(det.sign()).div(det.abs().max(1e-7)).clamp(-.65,.65).toVar()
 return vec3(r.y.negate(),0,r.x)
}

// The mason fits split stones to the space between their neighbours.
// Pick the two closest centres on a distorted lattice. Their bisector
// gives a chipped joint with a different width round each stone.
function flags(p,origin,scatter){
 const cell=ivec2(floor(p)).add(ivec2(origin)),f=fract(p)
 const first=float(9).toVar(),second=float(9).toVar()
 const seed=vec3(0).toVar(),other=vec2(0).toVar()
 Loop(9,({i})=>{
  const d=ivec2(i.mod(int(3)),i.div(int(3))).sub(ivec2(1)),c=cell.add(d)
  const h=uint(c.x).mul(uint(0x27d4eb2d)).bitXor(uint(c.y).mul(uint(0x165667b1))).toVar()
  h.assign(h.bitXor(h.shiftRight(15)).mul(uint(0x85ebca6b)))
  h.assign(h.bitXor(h.shiftRight(13)).mul(uint(0xc2b2ae35)))
  h.assign(h.bitXor(h.shiftRight(16)))
  const centre=vec2(h.bitAnd(uint(2047)),h.shiftRight(11).bitAnd(uint(2047))).div(2047).sub(.5).mul(scatter).add(.5)
  const v=vec2(d).sub(f).add(centre).toVar(),r=dot(v,v).toVar()
  If(r.lessThan(first),()=>{
   second.assign(first);other.assign(seed.xy)
   first.assign(r);seed.assign(vec3(v,float(h.shiftRight(22)).div(1023)))
  }).ElseIf(r.lessThan(second),()=>{second.assign(r);other.assign(v)})
 })
 const gap=second.sub(first).div(other.sub(seed.xy).length().mul(2).max(.08)).toVar()
 return {gap,seed}
}

export function pave({near,origin,range,stone,off,mid,broad,needles,grit,rut,rimMud,soilC,soilN,soilR,bond,laid=float(0)}){
 // Integer multiples of the 64 m floating origin keep each slab fixed
 // under the feet even at the two ends of the lake.
 const size=bond?.size||vec2(1.875,2.4375)
 const fit=bond?.fit||laid.mul(.68)
 // Signed course sizes describe a diagonal bond and a close split.
 // Transform the origin too, so changing camera cells never moves a seam.
 const project=p=>bond?mix(p,vec2(p.x.add(p.y),p.y.sub(p.x)),bond.turn).mul(size):p.mul(size)
 const at=project(near.xz).add(mid.rg.sub(.5).mul(.62).add(needles.bg.sub(.5).mul(.145),grit.rg.sub(.5).mul(.024)).mul(sub(1,fit.mul(.59)))).toVar()
 const {gap,seed}=flags(at,project(origin.xz),sub(.86,fit.mul(.58)))
 const wear=seed.z,polish=rut.mul(.8).toVar()
 const cracks=grit.a.sub(.5).mul(.022).add(needles.r.sub(.5).mul(.035))
 const joint=gap.sub(cracks).sub(wear.mul(.018)).add(fit.mul(.015)).toVar()
 const aa=near.xz.fwidth().length().mul(1.12).min(.15).toVar()
 const bevel=smoothstep(sub(.003,aa),aa.add(.069),joint).toVar()
 const face=smoothstep(sub(.012,aa),aa.add(.042),joint).toVar()
 // Frost breaks knots of stones out of the bed. At the edge the
 // surviving flags give way one by one to the gravel beneath them.
 // The steps and paved decks have a continuous facing. Only a road
 // laid on soil can expose earth where a whole stone has gone missing.
 const shoulder=smoothstep(2.52,4,off.add(needles.g.sub(.5).mul(.55))).mul(laid.oneMinus()).toVar()
 const intact=bond?float(1):smoothstep(.752,.843,
  mid.r.mul(.58).add(broad.g.mul(.22),needles.a.mul(.21),wear.mul(.21),grit.r.mul(.044),shoulder.mul(.46))).oneMinus().max(laid).toVar()
 const close=smoothstep(27,68,range).oneMinus().toVar()
 const lay=stone.mul(intact,close).toVar()
 // Dark western gneiss, ochre inland stone and the pink granite of the east.
 const x=origin.x.add(near.x),z=origin.z.add(near.z)
 const east=smoothstep(4800,23100,x.add(z.mul(.43)))
 const middle=smoothstep(-28700,-5600,x.sub(z.mul(.35)))
 const rock=mix(mix(vec3(.184,.183,.169),vec3(.235,.189,.132),middle),vec3(.237,.165,.144),east)
 const fleck=fract(wear.mul(35.73)).toVar()
 const grain=grit.b.sub(.5).mul(.46).add(needles.g.sub(.5).mul(.55),mid.b.sub(.5).mul(.47)).toVar()
 const shade=add(.62,wear.mul(.65),grain).mul(add(.68,bevel.mul(.32)))
 const colour=mix(rock,vec3(.48,.46,.425),fit).mul(shade,mix(vec3(.83,.92,1.05),vec3(1.12,1,.84),fleck)).toVar()
 // Soil and moss spill over the lips of the joints, worn bare by wheels.
 const growth=mid.g.mul(.37).add(needles.g.mul(.32),grit.g.mul(.31),shoulder.mul(.2)).sub(polish.mul(.48),fit.mul(.115)).toVar()
 const moss=smoothstep(.425,.585,growth).mul(smoothstep(.018,.135,joint.sub(grit.r.sub(.5).mul(.095))).oneMinus()).toVar()
 const grass=mix(vec3(.031,.045,.011),vec3(.16,.18,.037),grit.g.mul(needles.r).mul(1.8).clamp())
 const bed=mix(soilC.mul(.46),colour,face).toVar()
 bed.assign(mix(bed,grass,moss))
 bed.mulAssign(sub(1,rimMud.mul(.38),rut.mul(.29)))
 soilC.assign(mix(soilC,bed,lay))
 // Each stone tips independently. The wheel has rounded the high lips
 // and polished a shallow dish into the middle of the older flags.
 const tilt=dot(seed.xy,vec2(fleck,wear).sub(.5)).mul(.031)
 const top=add(.011,wear.mul(.016),tilt,grain.mul(.005)).mul(bevel,sub(1,polish.mul(.6)),sub(1,fit.mul(.48)))
 const relief=top.add(moss.mul(.009)).mul(intact).toVar()
 const bump=bedSlope(near.xz,relief).mul(smoothstep(8,28,range).oneMinus(),stone)
 soilN.assign(soilN.mul(sub(1,lay.mul(face,.73))).add(bump))
 soilR.assign(mix(soilR,sub(.69,polish.mul(.29)).add(grain.mul(.24)),lay.mul(face)))
}

// Special finishes on the ordinary lattice. Both the builder and
// the shader read these values in stones per metre.
export const sleepers=[3.125,2],shells=[-1.75,1.75]

// Same quarry, grain, splits, chipped edges and wear on both sides of a
// gate. The builder supplies the course size, the survey the walking plane.
export function streetStone({ground,street,normal,pattern,map,tracks,colour,tilt,rough}){
 const {near,origin,uv}=ground,range=positionView.length().toVar()
 const mineral=at=>texture(map,at).toVar()
 const mid=mineral(uv(.034)),needles=mineral(uv(.32))
 const loose=pattern.x.equal(0)
 // The orcs have rammed gravel between the sleepers where the others
 // split flags. The shell walk holds a film of water even in sunlight.
 const laid=([x,y])=>pattern.x.sub(x).abs().lessThan(.001).and(pattern.y.sub(y).abs().lessThan(.001))
 const gravel=laid(sleepers),wet=laid(shells)
 const fit=loose.select(0,pattern.y.lessThan(0).select(.95,.68))
 const size=loose.select(vec2(1.875,2.4375),pattern.abs())
 const bond={size,fit,turn:pattern.x.lessThan(0).select(1,0)}
 const off=street.sub(loose.select(pattern.y,0)).add(mid.r.sub(.5).mul(.5),needles.r.sub(.5).mul(.08)).abs()
 const path=smoothstep(.46,2.48,off).oneMinus()
 const rut=smoothstep(.05,.177,off.sub(.84).abs()).oneMinus().mul(smoothstep(.22,.56,mid.g.add(needles.r.mul(.19))))
 const rimMud=smoothstep(2.41,2.88,off).mul(smoothstep(2.98,3.65,off).oneMinus(),mid.r)
 tracks.assign(rut.mul(.61).add(path.mul(.16)))
 // Fine joint detail gives way to the average colour of the local stone.
 const bed=mix(vec3(.22,.16,.12),vec3(.44,.42,.386),fit).mul(mid.r.mul(.53).add(.71))
 colour.assign(bed)
 rough.assign(.78)
 tilt.assign(vec3(0))
 If(range.lessThan(68),()=>{
  const grit=mineral(uv(1.83))
  If(gravel,()=>{
   const chip=mineral(uv(4.81))
   const gritBed=grit.r.mul(.61).add(chip.g.mul(.66),needles.b.mul(.33)).toVar()
   const shade=mix(vec3(.083,.065,.058),vec3(.51,.421,.336),smoothstep(.33,1.31,gritBed))
   colour.assign(mix(shade.mul(sub(1,rut.mul(.36))),bed,smoothstep(27,68,range)))
   tilt.assign(bedSlope(near.xz,gritBed.mul(.011)).mul(smoothstep(10,28,range).oneMinus()))
   rough.assign(mix(sub(.88,rut.mul(.24)),.78,smoothstep(27,68,range)))
  }).Else(()=>{
   // A dark mortar under the facing. Fade it out with the joints.
   colour.mulAssign(smoothstep(27,68,range).mul(.65).add(.35),grit.g.mul(.42).add(.79))
   pave({near,origin,range,stone:float(1),off:float(0),mid,needles,grit,rut,rimMud,
    soilC:colour,soilN:tilt,soilR:rough,bond})
  })
 })
 const wash=wet.select(smoothstep(.26,.59,mid.g.add(needles.r.mul(.23))),0)
 rough.assign(mix(rough,.29,wash))
 colour.mulAssign(sub(1,wash.mul(.24)))
 tilt.assign(normal.add(tilt).normalize())
}
