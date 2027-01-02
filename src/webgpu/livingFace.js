import {cells} from '../kinds.js'
import {Vector3} from 'three'
import {If,vec2,vec3,vec4,float,attribute,positionPrevious,uniform,smoothstep as step,mix,max,min,atan,texture} from 'three/tsl'
import {grit,mottle} from './livingWeave.js'

// Even the smallest lateral eye sits 44 mm from the centre line.
// The widest forward-facing pair measures 34 mm on either side.
export const lateral=eye=>eye.x.greaterThan(.039)

// Press hair down inside the crown, allowing for the slope of the brim.
export function press(p,at,room,low){
 const c=at.w.cos(),s=at.w.sin(),a=p.sub(at.xyz)
 const q=vec3(a.x,c.mul(a.y).add(s.mul(a.z)),c.mul(a.z).sub(s.mul(a.y))).toVar()
 If(q.y.greaterThan(-.08),()=>{
  const r=q.xz.div(room.xy).length().toVar(),slope=room.w.greaterThan(0).select(room.w,room.w.negate().mul(q.z.div(.07).saturate().mul(.7).add(.3)))
  If(r.greaterThan(1).and(slope.greaterThan(0)),()=>{
   const under=slope.negate().mul(q.xz.length(),r.reciprocal().oneMinus()).sub(.005)
   q.y.assign(mix(q.y,min(q.y,under),step(.012,.03,q.y).oneMinus()))
  })
  const inside=step(low.negate(),low.mul(-.75).add(.02),q.y).toVar()
  q.xz.assign(q.xz.mul(mix(1,r.max(.001).reciprocal().min(1),inside)))
  const lid=room.z.mul(q.xz.div(room.xy).length().min(1).pow(2).mul(.7).oneMinus().max(0).sqrt())
  q.y.assign(mix(q.y,min(q.y,lid),inside))
  p.assign(vec3(q.x,c.mul(q.y).sub(s.mul(q.z)),s.mul(q.y).add(c.mul(q.z))).add(at.xyz))
 })
}

// The lids carry the three expression weights. Keep the last pose per skeleton,
// including when several people wear the same material or cast several shadows.
const poses=new WeakMap(),still=new Vector3(1,1,1)
function expression(previous){
 return uniform(new Vector3()).onObjectUpdate(({object,frameId})=>{
  const live=object.skeleton?.bones[20]?.scale||still
  let p=poses.get(object)
  if(!p)poses.set(object,p={now:live.clone(),last:live.clone()})
  if(p.frame!==frameId){p.last.copy(p.now);p.now.copy(live);p.frame=frameId}
  return previous?p.last:p.now
 }).sub(1).saturate()
}
export function facePlace(u){
 const now=expression(false),last=expression(true)
 return ({position})=>{
  const part=attribute('part','vec4'),blink=attribute('blink','vec4').xyz,open=attribute('agape','vec4').xyz
  const head=part.x.greaterThan(254.5),m=position.sub(u.grinAt),x=m.x.abs()
  const far=q=>q.dot(q).negate().exp()
  const a=far(vec3(x.sub(.026),m.y,m.z.sub(.012)).div(vec3(.013,.015,.032)))
  const b=far(vec3(x.sub(.037),m.y.sub(.029),m.z.sub(.02)).div(vec3(.018,.018,.034)))
  const grin=vec3(m.x.sign().mul(a.mul(.0052).add(b.mul(.0015))),a.mul(.0074).add(b.mul(.0034)),a.mul(.0035).sub(b.mul(.0026))).add(blink.mul(.008))
  const pose=live=>{
   const p=position.add(blink.mul(.05,live.x),open.mul(.05,live.y)).toVar()
   If(head.and(live.z.greaterThan(.001)),()=>{p.addAssign(grin.mul(live.z))})
   If(head.and(part.w.greaterThan(1.5)).and(part.w.lessThan(5.5).or(part.w.equal(7))).and(u.capTop.lessThan(90)),()=>{
    const fit=part.w.greaterThan(3.5).select(u.capRoom.mul(vec4(.93,.93,.92,1)),u.capRoom)
    press(p,u.capAt,fit,u.capLow)
   })
   return p
  }
  positionPrevious.assign(pose(last))
  return pose(now)
 }
}

function beardMask(p,m,eye,style){
 const d=p.sub(m),x=d.x.abs(),y=d.y,z=d.z
 const lip=step(.028,.016,x).mul(step(.0105,.0035,y.abs()),step(.032,.014,z)).oneMinus()
 const arch=y.add(x.mul(x,16)),h=x.div(.034).min(1).pow(2).mul(-.48).add(1).mul(.0082),lo=float(.013).sub(h),hi=h.add(.013)
 const stache=step(.036,.014,x).mul(step(lo,lo.add(.005),arch),step(hi,hi.sub(.005),arch),step(.04,.02,z))
 const chin=step(.033,.014,x).mul(step(-.058,-.036,y),step(-.004,-.014,y),step(.06,.032,z))
 const join=step(.034,.025,x).mul(step(.014,.021,x),step(-.024,-.011,y),step(.013,.003,y),step(.044,.022,z))
 const top=step(.032,.07,x).mul(eye.sub(m.y,.026)).add(.004),neck=step(.08,.046,z.sub(y.add(.038).mul(-1.55).max(0)))
 const jaw=step(.084,.06,x).mul(step(top.add(.012),top.sub(.01),y),step(-.062,-.038,y),step(.1,.072,z),neck)
 return max(stache,style.equal(2).select(0,style.equal(3).select(max(chin,join.mul(.8)),jaw))).mul(lip)
}
const lum=c=>c.dot(vec3(.2126,.7152,.0722))
const dyed=(c,hue,hair)=>hue.rgb.mul(lum(c).div(lum(hair.rgb).max(.004)).pow(.62).clamp(.18,2.6)).min(.8)
function beardColour(u){
 const hair=u.hairMane.a.greaterThan(.5).select(u.hairMane.rgb,u.mane.a.greaterThan(.5).select(u.mane.rgb,vec3(.042,.026,.016)))
 const dye=u.vats.element(4)
 return dye.a.greaterThan(.5).select(dye.rgb,hair).max(vec3(.028,.017,.012))
}
function beard({rgb,nap,mane,rise},u,p,uv){
 const ang=atan(p.x,u.beardAt.z.add(.08).sub(p.z)),lip=step(.002,.014,p.y.sub(u.beardAt.y)).mul(step(.038,.016,p.x.abs()))
 // Comb the three shells down the chin. The outer hairs end at
 // different heights, even where the source mesh has a straight edge.
 const locks=vec2(ang.mul(39),p.y.mul(86))
 const bend=grit(locks).mul(3.9).add(uv.y.mul(1.7))
 const q=mix(vec2(ang.mul(144).add(bend),p.y.mul(190)),vec2(p.x.mul(970).add(p.x.sign().mul(p.y,280)),p.y.mul(210)),lip)
 const strand=step(.21,.81,grit(q).mul(.57).add(grit(q.mul(vec2(1.91,1.22))).mul(.43)))
 // Leave more skin between the first whiskers on the cheeks. The
 // short beard grows in a narrower band along the jaw than the full one.
 const y=p.y.sub(u.beardAt.y),short=u.hairCut.w.equal(4)
 const hollow=step(.014,.003,p.x.abs()).mul(step(.022,.006,y.add(.014).abs()))
 const cheek=step(-.038,.014,y).mul(step(.025,.054,p.x.abs()))
 const density=uv.x.sub(hollow.mul(.31),cheek.mul(short.select(.27,.13)))
 const tip=grit(vec2(ang.mul(77),p.y.mul(52))).sub(.5)
 const limit=uv.y.mul(.54).add(short.select(.19,.14))
 density.mul(.75).add(strand.sub(.5).mul(.68),tip.mul(.24)).lessThan(limit).discard()
 const fibre=strand.mul(1.34).add(.57,tip.mul(.41))
 rgb.assign(beardColour(u).mul(fibre,mix(.85,1.24,uv.y)).min(.8))
 rise.assign(strand.sub(.5).mul(.00019))
 nap.assign(.32);mane.assign(1)
}
// Height above the eyes, rising at the temples. Bend each lock
// away from the parting and break its edge into individual hairs.
function hairline(p,cut){
 const x=p.x,y=p.y.sub(cut.x),side=x.abs(),turn=step(.03,.068,side)
 const recess=turn.mul(.009).sub(step(.053,.078,side).mul(.029)).add(x.mul(177).sin().mul(.0018))
 const path=x.add(y.sub(.05).mul(x.add(.016).mul(50).sin(),.55))
 const lock=grit(vec2(path.mul(109),y.mul(28))).sub(.5)
 const hair=grit(vec2(path.mul(1060).add(lock.mul(2)),y.mul(130))).sub(.5)
 return step(.046,.067,y.sub(recess).add(p.z.sub(cut.y).max(0).mul(.27),hair.mul(.007),lock.mul(.009)))
}
function comb(s,u,p){
 const y=p.y.sub(u.hairCut.x),z=p.z.sub(u.hairCut.y)
 const front=step(.068,.008,z)
 const path=p.x.add(y.sub(.05).mul(p.x.add(.016).mul(50).sin(),.55))
 const a=mix(y.sub(z.mul(.38)).add(z.mul(32).sin().mul(.008)),path,front),b=z.add(y.mul(.48))
 const lock=grit(vec2(a.mul(115),b.mul(23))).sub(.5)
 const fibre=grit(vec2(a.mul(1190).add(lock.mul(4)),b.mul(47))).sub(.5)
 const k=s.close.mul(s.mane)
 s.rgb.assign(s.rgb.max(vec3(.016,.009,.006)).mul(lock.mul(.34).add(fibre.mul(.43)).mul(k).add(1)))
 s.rise.assign(lock.mul(.00039).add(fibre.mul(.00007)).mul(k))
 s.flow.assign(a)
}
export function face(s,u,{part,p,uv,vat,hair,dx,dy},fine){
 const {rgb,skin,mane,nap,wet,bare,deep,rise}=s,w=part.w
 const portrait=at=>u.layer?texture(u.face,at).depth(u.layer):texture(u.face,at)
 const tex=portrait(uv).grad(dx,dy).toVar()
 if(u.sheet)If(u.detail.lessThan(1).and(w.lessThan(3.5)),()=>{
  const distant=texture(u.sheet,uv.add(u.tile).div(cells)).grad(dx.div(cells),dy.div(cells))
  tex.assign(mix(distant,tex,u.detail))
 })
 const locks=(sample,cov,dye,threshold)=>{
  if(fine&&u.eye){
   const edge=grit(vec2(p.x.add(p.z.mul(.61)).mul(1190),p.y.mul(93))).sub(.5)
   const fringe=step(.02,.04,p.y.sub(u.hairCut.x)).mul(s.close)
   // The clear part of a card can lie over the eyes. Only fray the
   // transition, so even the lightest strand remains rooted in hair.
   const transition=cov.mul(cov.oneMinus(),4)
   const fray=edge.mul(.28,u.gaze.z).add(fringe.mul(edge.mul(.33).add(.075)))
   cov.add(fray.mul(transition)).lessThan(threshold).discard()
  }else cov.lessThan(threshold).discard()
  rgb.assign(mix(sample.rgb,dyed(sample.rgb,vat,dye),vat.a.mul(dye.a)))
  nap.assign(.25);mane.assign(1)
  if(fine&&u.speaker)If(u.speaker.greaterThan(0).and(w.equal(2)).and(uv.x.greaterThan(.75)).and(uv.y.lessThan(.4)).and(p.y.lessThan(u.beardAt.y.add(.014))).and(p.z.lessThan(u.beardAt.z.add(.052))),()=>{
   // The braids and their overlaid wisps occupy separate strips.
   // Comb both in face space so a twist protruding through a wisp
   // continues the same fibres instead of leaving a dark polygon.
   const drop=u.beardAt.y.sub(p.y)
   const join=step(.012,.045,drop).mul(step(.14,.084,drop))
   const path=p.x.add(p.x.mul(68).sin().mul(drop,.052))
   const strand=grit(vec2(path.mul(910),drop.mul(48)))
   const shade=grit(vec2(path.mul(151),drop.mul(26)))
   const colour=beardColour(u).mul(strand.mul(.51).add(shade.mul(.28),.76))
   rgb.assign(mix(rgb,colour,join.mul(.93)))
   s.plait.assign(join.mul(.84))
   bare.assign(join)
  })
 }
 const base=()=>{If(w.lessThan(1.5),()=>{
  rgb.assign(tex.rgb);wet.assign(1)
  if(fine&&u.eye){
   const q=vec2(p.x.sub(p.x.sign().mul(u.eye.x)),p.y.sub(u.eye.y))
   // The cornea turns in the pose pass. The upper lid shades the
   // sclera even at noon. The limbus is the dark rim of the iris.
   const d=q.sub(vec2(-.0019,.00165)).add(u.gaze.xy.mul(.004)).length()
   const r=q.length(),iris=step(.00655,.00565,r),ring=step(.00562,.0048,r)
   const pupil=step(.00325,.0025,r)
   const fibre=grit(vec2(atan(q.x,q.y).mul(32),r.mul(260)))
   const pigment=tex.rgb.mul(.24).add(vec3(.037,.026,.016),vec3(.65,.29,.036).mul(u.blood??0)).mul(fibre.mul(.68).add(.62),ring).add(.006)
   const white=tex.rgb.mul(.36).add(.068).min(vec3(.28,.25,.23))
   const eye=mix(white,mix(pigment,vec3(.003,.002,.002),pupil),iris)
   // A lateral eye carries its iris in the plane of its own cornea.
   rgb.assign(mix(tex.rgb,eye.mul(mix(.99,.41,step(-.002,.004,q.y))),lateral(u.eye).select(0,u.detail)))
   // Keep one reflection when the iris is only a few pixels across.
   const spread=q.fwidth().length().mul(.4).min(.00135)
   s.glint.assign(step(spread.add(.0015),.0004,d).mul(u.gaze.z,.68))
  }
 }).ElseIf(w.lessThan(2.5),()=>locks(tex,tex.a,hair,.42)).Else(()=>{
  rgb.assign(fine?mix(tex.rgb,tex.rgb.mul(vat.rgb),u.detail??1):tex.rgb)
  const fuzz=tex.a.oneMinus(),hue=fine?u.vats.element(4):vat
  let keep=fuzz
  if(fine){
   const cut=u.hairCut,y=p.y.sub(cut.x),z=p.z.sub(cut.y)
   const temple=step(.043,.061,p.x.abs()).mul(step(-.051,-.008,y))
   const shave=cut.z.greaterThan(.5).select(max(temple,max(step(.012,.025,y),step(.02,.045,z))),0)
   If(shave.greaterThan(.01),()=>{
    // When a parting moves, the old hairline is still painted on the
    // skin. Feather the repair into the forehead below that line.
    const height=y.add(p.x.abs().mul(.36),z.max(0).mul(.47))
    const blend=max(step(.022,.043,height),temple)
    bare.assign(shave.mul(max(blend,step(.002,.055,fuzz))))
    const grain=mottle(p.mul(320))
    const c=portrait(u.skinUV).level(3).rgb.mul(vat.rgb,grain.mul(.15).add(.87))
    const root=step(.038,.081,height.add(grain.mul(.009))).mul(u.hairMane.w)
    const shade=root.mul(.48).oneMinus()
    rgb.assign(mix(rgb,c.mul(shade),bare))
   })
   keep=fuzz.mul(shave.oneMinus())
  }
  If(keep.greaterThan(.02),()=>{rgb.assign(mix(rgb,dyed(tex.rgb,hue,hair),hue.a.mul(hair.a,keep)))})
  If(keep.greaterThan(.45),()=>{nap.assign(.25);mane.assign(1)}).Else(()=>{skin.assign(1)})
  if(fine)If(u.hairCut.w.greaterThan(.5),()=>{
   const mask=beardMask(p,u.beardAt.xyz,u.hairCut.x,u.hairCut.w)
   If(mask.greaterThan(.01),()=>{
    const stubble=u.hairCut.w.lessThan(1.5)
    const across=atan(p.x,u.beardAt.z.add(.08).sub(p.z))
    const grain=grit(vec2(across.mul(185).add(p.y.mul(148)),p.y.mul(365)))
    const amount=stubble.select(mask.mul(grain.mul(.63).add(.11)),mask.mul(mask,.65)).mul(u.detail??1)
    rgb.assign(mix(rgb,beardColour(u).mul(stubble.select(.9,.75)),amount))
    skin.mulAssign(amount.mul(stubble.select(.55,1)).oneMinus())
   })
  })
 })}
 if(fine)If(w.greaterThan(9.5),()=>{
  const mid=uv.x.sub(.5).abs()
  const tip=step(.49,.16,mid).mul(step(.04,.61,uv.y),step(.005,.06,mid).mul(.28).add(.72))
  rgb.assign(mix(vec3(.145,.021,.018),vec3(.41,.09,.074),tip))
  deep.assign(.74)
  if(u.eye)s.bounce.assign(rgb.mul(.18))
 }).ElseIf(w.greaterThan(7.5).and(w.lessThan(8.5)),()=>{
  // Individual upper teeth are just behind the lip. Only the lower
  // edge of the arch catches light through the opening.
  const rim=uv.x.sub(.5).mul(3.14).cos()
  const enamel=rim.mul(.09).add(.91).mul(mix(.48,1,uv.y),step(.026,.013,p.x.abs()))
  rgb.assign(vec3(.28,.165,.122).mul(enamel).add(vec3(.058,.021,.014)))
  deep.assign(.66)
  if(u.eye)s.bounce.assign(rgb.mul(.16))
 }).ElseIf(w.greaterThan(6.5),()=>{
  const fibre=grit(vec2(uv.x.mul(9),uv.y.mul(2)))
  const width=uv.y.mul(.42).oneMinus().mul(.47)
  uv.x.sub(.5).abs().add(fibre.mul(.22)).greaterThan(width).discard()
  w.lessThan(7.5).and(u.mane.w.lessThan(.5)).and(u.hairMane.w.lessThan(.5)).discard()
  rgb.assign(beardColour(u).mul(fibre.mul(.64).add(.52)))
  mane.assign(1);nap.assign(.34)
 }).ElseIf(w.greaterThan(5.5),()=>beard(s,u,p,uv)).ElseIf(w.greaterThan(3.5),()=>{
  const sample=texture(u.hairMap,uv).grad(dx,dy)
  locks(sample,w.greaterThan(4.5).select(sample.a.oneMinus(),sample.a),u.hairMane,.38)
  // The donor scalp has the donor’s skin painted between the roots.
  // Keep the locks but take that colour out at their lower boundary.
  If(w.greaterThan(4.5),()=>{
   rgb.assign(mix(rgb,beardColour(u),step(.02,.41,sample.a).mul(.96)))
  })
 }).Else(base)
 else base()
 if(fine&&u.eye)If(s.close.greaterThan(.001),()=>{
  const cut=u.hairCut
  s.flow.assign(p.x)
  If(cut.z.greaterThanEqual(0).and(w.greaterThan(2.5)).and(w.lessThan(3.5)).and(p.y.greaterThan(cut.x.add(.022))).and(p.z.lessThan(cut.y.add(.079))),()=>{
   const scalp=cut.z.greaterThan(.5).select(u.hairMane.a,u.mane.a)
   const cover=hairline(p,cut).mul(scalp,s.close,step(.022,.034,p.y.sub(cut.x)),step(.079,.054,p.z.sub(cut.y)))
   // The first short hairs are colour on the skin. Giving them the
   // raised normal of a whole lock produces sharp glints on the brow.
   const shadow=grit(vec2(p.x.mul(230),p.y.mul(74))).mul(.46).add(.68)
   rgb.assign(mix(rgb,beardColour(u).mul(shadow),cover.mul(.9)))
  })
  If(mane.greaterThan(.1).and(w.lessThan(5.5)).and(p.y.sub(cut.x).abs().greaterThan(.013).or(p.x.abs().greaterThan(.052))),()=>comb(s,u,p))
 })
 // Only the light that fits through the lips reaches the teeth.
 const light=part.z.div(255)
 If(light.lessThan(.97),()=>{
  skin.assign(0)
  const mouth=teeth(tex.rgb,p,light,fine?u.beardAt.y:null)
  rgb.assign(mouth.colour)
  if(fine&&u.eye){
   const tongue=step(.004,-.01,p.y.sub(u.beardAt.y)).mul(step(.024,.012,p.x.abs()))
   rgb.assign(mix(vec3(.078,.014,.012),vec3(.38,.072,.06),tongue))
   // Diffuse light reflected from the lips reaches the mouth even
   // when the directional light is blocked by the upper lip.
   const rim=step(.04,.69,light)
   s.bounce.assign(vec3(.15,.025,.022).mul(rim.mul(.16).add(.027)))
  }
  deep.assign(mouth.depth)
  if(fine)rise.addAssign(mouth.rise)
 }).Else(()=>{rgb.mulAssign(mix(.34,1,light))})
}

export function teeth(base,p,light,lip){
 const tooth=step(.03,.11,lum(base)).mul(step(.16,.36,light)),x=p.x.abs(),corner=step(.024,.003,x)
 const gap=x.div(.0065).add(step(.0065,.018,x).mul(.18)).mul(3.14159).sin().abs()
 const gum=lip?step(.01,.018,p.y.sub(lip)).mul(.36).oneMinus():1
 const groove=gap.pow(.29).mul(.42).add(.58)
 const cavity=base.mul(1.15).add(vec3(.052,.012,.01)),ivory=base.mul(1.25).add(vec3(.07,.058,.042)).mul(vec3(1,.95,.86),groove,corner.mul(.42).add(.58),gum)
 return {colour:mix(cavity,ivory,tooth),
  depth:mix(light.sqrt().mul(.32).add(.26),light.sqrt().mul(.46,corner.mul(.45).add(.55)).add(.32),tooth),
  rise:gap.sqrt().mul(.0011).sub(.00055).mul(tooth)}
}
