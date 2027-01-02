import {If,attribute,positionView,cameraViewMatrix,positionGeometry,normalWorldGeometry,negateOnBackSide,faceDirection,cameraPosition,uniform,uniformTexture,uniformArray,varying,texture,textureLoad,ivec2,vec2,vec3,vec4,float,int,max,mix,smoothstep as step} from 'three/tsl'
import {garments,cells} from '../kinds.js'
import {exposure} from '../seasonView.js'
import {sunDir,day,wetness,radiance} from './lightField.js'
import {mottle,detail} from './livingWeave.js'
import {face,facePlace,lateral} from './livingFace.js'

export function dye(v,other){
 const c=vec3(v.div(65536),v.div(256),v).mod(256).floor().div(255)
 return v.lessThan(0).select(other,vec4(c.mul(c.mul(c.mul(.305306).add(.682171)).add(.012523)),1))
}
function tint(u,part,fine,row){
 const slot=part.y
 if(fine)return part.x.greaterThan(254.5).and(part.w.equal(3)).select(u.sun,u.vats.element(int(slot.min(6).add(.5))))
 const d=row?row(18):attribute('dyeing','vec4'),who=row?row(19):attribute('who','vec3')
 const skin=vec4(u.skins.element(int(who.x.add(.5))),1)
 // The last word in the crowd row carries the same leather dye as the
 // close rig. Only the tailor's palm vertices take it.
 const hand=row?part.x.lessThan(1.5).and(part.w.greaterThan(.5)).and(who.w.greaterThanEqual(0)):null
 return slot.lessThan(.5).select(row?hand.select(vec4(dye(who.w,skin).rgb,0),skin):skin,
  slot.lessThan(1.5).select(dye(d.x,vec4(.45,.39,.26,1)),
  slot.lessThan(2.5).select(dye(d.y,vec4(.095,.053,.027,1)),
  slot.lessThan(3.5).select(dye(d.z,vec4(.1,.07,.042,1)),
  slot.lessThan(5.5).select(vec4(1,1,1,0),vec4(.64,.58,.44,1))))))
}
const number=name=>Object.keys(garments).indexOf(name)+2
function body(s,u,{part,p,uv,dx,dy,vat},fine){
 const {rgb,skin,gloss,steel,nap,tilt}=s
 const of=u.cloths.element(int(part.x.add(.5))),layer=int(of.x.add(.5)),slot=part.y
 const ready=t=>of.x.greaterThanEqual(0).and(textureLoad(t,ivec2(layer,0)).r.greaterThan(.5))
 const hi=ready(u.clothHiHas),pic=hi.or(ready(u.clothHas))
 const sample=t=>texture(t,uv).depth(layer).grad(dx,dy)
 const tex=vec4(vec3(.22),slot.lessThan(.5).select(0,1)).toVar()
 If(pic,()=>{tex.assign(hi.select(sample(u.clothHi),sample(u.cloth)))})
 If(slot.lessThan(.5),()=>{
  rgb.assign(vat.rgb.mul(pic.select(tex.rgb,vec3(.4))));skin.assign(1)
  If(part.x.greaterThan(1.5).and(part.x.lessThan(number('folded'))),()=>{
   rgb.mulAssign(vec3(1.13,.71,.47))
   const scale=mottle(p.mul(141)).sub(.5)
   rgb.mulAssign(scale.mul(.72).add(.95))
   s.rise.addAssign(scale.mul(.0015))
  })
  If(part.x.equal(number('folded')).or(part.x.equal(number('spread'))),()=>{
   // Shaft, pale outer edge and angled barbs share the coordinates
   // of a single feather, both on the arm and in the folded fan.
   const d=uv.x.sub(.5).abs(),v=uv.y.sub(d.mul(.23))
   const line=step(.036,.012,d),tip=step(.71,.92,v.add(mottle(p.mul(85)).mul(.12)))
   const fibres=v.mul(270).sin().mul(.087).add(v.mul(423).cos().mul(.04))
   rgb.mulAssign(vec3(.99,.74,.51).mul(fibres.add(.94,line.mul(.63),tip.mul(-.44),step(.45,.5,d).mul(.38))))
   const edge=step(.415,.493,d.add(fibres.mul(.13)))
   rgb.mulAssign(edge.mul(-.28).add(1,mottle(p.mul(105)).sub(.5).mul(.27)))
   s.rise.addAssign(line.mul(.0007).add(fibres.mul(.00054)))
   skin.assign(0);nap.assign(.61)
  })
  if(!fine)If(vat.w.lessThan(.5),()=>{rgb.assign(vat.rgb);skin.assign(0)})
  if(fine)If(u.glove.w.greaterThan(.5).and(part.w.greaterThan(.5)),()=>{
   const g=mottle(p.mul(70)).mul(.6).add(mottle(p.mul(310)).mul(.4))
   rgb.assign(u.glove.rgb.mul(g.mul(.7).add(.62)));skin.assign(0)
   const metal=u.glove.w.greaterThan(1.5)
   steel.assign(metal.select(1,0));gloss.assign(metal.select(1.6,.7))
  })
 }).Else(()=>{
  const w=of.y,base=tex.rgb.mul(vat.rgb),l=tex.rgb.dot(vec3(.33))
  rgb.assign(mix(base,base.div(.22),tex.a.mul(1.03).min(1)))
  nap.assign(w.equal(2).select(1,w.equal(5).select(.9,w.equal(6).or(w.equal(7)).select(0,w.equal(9).select(2.6,.4)))))
  gloss.assign(w.equal(6).select(1,0))
  steel.assign(0)
  // Fixed leather has no dye. Before its picture arrives, the neutral
  // swatch divided by .22 would give every boot a solid white upper.
  If(w.equal(6).and(slot.greaterThan(4.5)),()=>{
   const hide=vec3(.11,.068,.04)
   rgb.assign(pic.select(mix(rgb,hide,step(.22,.46,l)),hide))
  })
  If(slot.greaterThan(4.5).and(slot.lessThan(5.5)).and(vat.a.greaterThan(.5)),()=>{rgb.assign(vat.rgb.mul(l.div(.07).clamp(.25,2.2)))})
  // Slightly uneven dye along the warp, polished where the folds rub.
  If(w.greaterThan(0).and(w.lessThan(7)),()=>{
   const nap=mottle(p.mul(vec3(85,34,65))).sub(.5)
   const cloud=mottle(p.mul(14)).sub(.5)
   rgb.mulAssign(nap.mul(.31).add(1,cloud.mul(.27)))
  })
  If(w.equal(7),()=>{
   // Hammered iron. The hem darkens and catches more light where
   // the mail trails through the shallows.
   const dent=mottle(p.mul(61)).sub(.5),pit=mottle(p.mul(291)).sub(.5)
   const damp=step(-.09,-.29,p.y.add(dent.mul(.083)))
   rgb.assign(mix(vec3(.085,.079,.071),vat.rgb,.08).mul(dent.mul(.53).add(.94,pit.mul(.38),damp.mul(-.35))))
   gloss.assign(damp.mul(.52).add(.43,dent.mul(.21)))
   steel.assign(.72)
   // Town-dyed hauberks have a split surcoat. Leave the sleeves,
   // collar and plain undyed mail in the smith's iron.
   const colour=vat.rgb,bright=colour.r.max(colour.g).max(colour.b),dark=colour.r.min(colour.g).min(colour.b)
   If(part.x.equal(number('mail')).and(slot.lessThan(1.5)).and(dark.lessThan(bright.mul(.74))),()=>{
    const side=p.x.abs(),hem=p.y.add(.23).sub(side.mul(.22))
    const neck=p.y.sub(.591).sub(side.min(.106).mul(.76))
    const border=side.sub(.163).max(hem.negate()).max(neck).max(p.y.add(.06).max(side.sub(.022)).negate())
    const panel=step(.004,-.004,border),binding=step(-.017,-.011,border)
    const lozenge=side.add(p.y.sub(.411).abs().mul(.7)).sub(.064).abs()
    const wool=mix(colour,vec3(.62,.385,.113),binding.max(step(.013,.008,lozenge))).mul(dent.mul(.36).add(.98,pit.mul(.21)))
    rgb.assign(mix(rgb,wool,panel))
    steel.mulAssign(panel.oneMinus())
    gloss.mulAssign(panel.mul(-.65).add(1))
   })
   s.rise.addAssign(dent.mul(.0017).add(pit.mul(.00029)))
  })
  If(w.equal(6).and(slot.lessThan(4)),()=>{
   rgb.assign(mix(rgb,vec3(.078,.042,.023),.4));gloss.assign(.51)
  })
  // A belt and a brass tongue are separate pieces in the same cut.
  // Keep their colour at every distance, even on a coat of mail.
  If(slot.greaterThan(4.5).and(of.x.lessThan(0)),()=>{
   const brass=slot.greaterThan(5.5)
   rgb.assign(brass.select(vec3(.52,.29,.095),vat.a.greaterThan(.5).select(vat.rgb,vec3(.093,.046,.021))))
   gloss.assign(brass.select(1.5,.84));steel.assign(brass.select(.72,0));nap.assign(0)
  })
  If(part.x.equal(number('robe')).and(slot.greaterThan(4.5)),()=>{
   rgb.assign(vec3(.28,.182,.084).mul(l.mul(.87).add(.44)))
  })
  If(part.x.greaterThanEqual(number('reed')).and(slot.lessThan(4)),()=>{
   const edge=step(.49,.41,uv.x.sub(.5).abs()),v=uv.y
   const grain=mottle(p.mul(vec3(217,53,217))).sub(.5)
   const band=step(.04,.015,v.sub(.81).abs())
   const worn=mix(rgb,vec3(.25,.162,.064),band.mul(.45))
   rgb.assign(worn.mul(edge.mul(.25).add(.69,grain.mul(.69),v.mul(.15))))
   s.rise.addAssign(grain.mul(.001).add(band.mul(.0014)))
  })
  If(part.x.equal(number('scutes')).or(part.x.equal(number('shell'))).and(slot.lessThan(4)),()=>{
   const v=uv.y,edge=step(.9,.99,v),flake=mottle(p.mul(214)).sub(.5)
   const ridge=v.mul(45).add(flake.mul(1.4)).cos(),lip=step(.038,.009,v.sub(.93).abs())
   const horn=vec3(.138,.12,.085).mul(flake.mul(.69).add(.86,ridge.mul(.13),edge.mul(.65)))
   rgb.assign(mix(rgb,horn,step(.25,.91,v).mul(.78)))
   s.rise.addAssign(lip.mul(.0018).add(ridge.mul(.00026)))
   gloss.assign(edge.mul(.37).add(.52))
  })
  // Wide strips of fulled wool overlap on the calf.
  If(part.x.equal(number('trousers')).and(p.y.lessThan(-.345)),()=>{
   const q=p.y.add(p.x.abs().mul(.18),p.z.mul(.23)).mul(23),edge=q.fract()
   const lap=step(.0,.17,edge).mul(step(1,.92,edge))
   rgb.assign(mix(rgb,vec3(.126,.096,.061).mul(lap.mul(.63).add(.44)),step(-.345,-.36,p.y)))
   s.rise.addAssign(lap.mul(.002))
  })
  // Tablet-woven borders and crossed ties. Work from the cut edge
  // so the trim follows the neck and the hem as they move.
  If(part.x.equal(number('tunic')).or(part.x.equal(number('gambeson'))).or(part.x.equal(number('shirt'))).or(part.x.equal(number('hide'))),()=>{
   const distance=part.w.mul(.04/255),narrow=part.x.equal(number('shirt'))
   const edge=step(narrow.select(.012,.032),narrow.select(.007,.025),distance)
   const row=distance.mul(346).cos().abs(),twist=p.x.add(p.z).mul(300).add(distance.mul(270).sin().mul(2)).sin()
   const braid=step(.82,.99,row).add(step(.5,.96,twist).mul(.43))
   const trim=mix(vat.rgb.mul(.48),vec3(.47,.29,.11),braid.mul(narrow.select(.12,.52)))
   rgb.assign(mix(rgb,trim,edge.mul(slot.lessThan(4).select(.93,0))))
   If(p.z.lessThan(-.085).and(p.y.greaterThan(.468)).and(p.x.abs().lessThan(.031)),()=>{
    const line=step(.007,.003,p.x.abs()),cord=step(.003,.0008,p.x.abs().sub(p.y.mul(26).fract().sub(.5).abs().mul(.032)).abs())
    rgb.assign(mix(rgb.mul(line.mul(-.73).add(1)),vec3(.26,.167,.078),cord))
    s.rise.addAssign(cord.mul(.002))
   })
  })
  if(fine){
   // The crowd uses the same cloth without the raised seams. Let them
   // come into view inside the range of even the low detail figures.
   const close=step(6.5,3.5,positionView.length()),plain=rgb.toVar()
   If(close.greaterThan(0),()=>{
    If(pic,()=>{tilt.assign(hi.select(sample(u.weftHi),sample(u.weft)).ra.mul(2).sub(1).mul(vec2(1,-1)))})
    detail(s,p,uv,of,part.w.div(255),u.speaker)
   })
   // The turned inside of a collar gets diffuse light reflected by
   // the neck. Its painted underside can be black on the cloth sheet.
   if(u.eye)If(p.y.greaterThan(u.beardAt.y.sub(.19)).and(faceDirection.lessThan(0)).and(part.x.lessThan(number('reed'))),()=>{
    const lining=mix(vat.rgb,vec3(.17,.119,.08),.38)
    rgb.assign(mix(rgb,lining,.64))
    s.bounce.assign(lining.mul(.11))
   })
   // Linen at a collar goes pale where the folded edge rubs. A worn
   // sleeve takes a darker patch at the elbow, with a stitched edge.
   const edgeWear=step(.016,.001,part.w.mul(.04/255)).mul(step(.18,.42,p.y))
   rgb.assign(mix(rgb,vec3(.39,.31,.21),edgeWear.mul(.22)))
   const elbow=vec2(p.x.abs().sub(.356),p.y.sub(.389))
   If(of.w.equal(1).and(p.z.greaterThan(.005)).and(elbow.length().lessThan(.092)),()=>{
    const q=elbow.div(vec2(.068,.051))
    const r=q.length()
    const patch=step(1,.92,r)
    const seam=step(.054,.01,r.sub(.86).abs()).mul(q.x.add(q.y).mul(37).sin().mul(.5).add(.5))
    rgb.mulAssign(vec3(.72,.68,.62).sub(1).mul(patch).add(1,seam.mul(.38)))
    s.rise.addAssign(patch.mul(.0012).add(seam.mul(.0004)))
   })
   rgb.assign(mix(plain,rgb,close))
   tilt.mulAssign(close)
   s.rise.mulAssign(close)
   const napSide=normalWorldGeometry.y.saturate(),snow=uniform(exposure().value).z
   If(wetness.greaterThan(.01).or(snow.greaterThan(.01)),()=>{
    const tuft=mottle(p.mul(135)),ridge=step(.38,.88,napSide.add(tuft.sub(.5).mul(.31)))
    const dust=step(.29,.46,p.y).mul(snow,ridge,step(.18,.61,tuft))
    rgb.assign(mix(rgb.mul(wetness.mul(s.nap.min(1),-.18).add(1)),vec3(.72,.79,.86),dust))
    gloss.assign(mix(gloss.add(wetness.mul(.22)),.08,dust))
   })
  }
  const worn=mottle(p.mul(9)).mul(.6).add(mottle(p.mul(31)).mul(.4))
  rgb.mulAssign(worn.mul(.24).add(.88))
 })
 rgb.mulAssign(mix(.34,1,part.z.div(255)))
}

function pores({rgb,gloss,rise,flush,bare},u,p,head){
 const near=step(.0008,.0026,p.fwidth().length()).oneMinus(),blush=mottle(p.mul(95)).mul(.6).add(mottle(p.mul(260)).mul(.4)).sub(.5)
 If(near.greaterThan(.01),()=>{gloss.assign(mottle(p.mul(vec3(720,900,720))).sub(.5).add(mottle(p.mul(1500)).sub(.5).mul(.6)).mul(near))})
 if(u.eye)If(head.and(u.gaze.z.greaterThan(0)),()=>{
  // Distances on the undeformed face. Keeping these in metres prevents
  // a brow crease sliding across the skin when the speaker turns.
  const x=p.x.abs(),y=p.y.sub(u.eye.y),z=p.z.sub(u.eye.z),age=step(1,3,u.age)
  const front=step(.05,.014,z),side=x.sub(u.eye.x),grain=mottle(p.mul(330)).sub(.5)
  const ear=step(.061,.078,x).mul(step(.065,.012,y.add(.021).abs()))
  const bridge=step(.02,.008,x).mul(step(.062,.027,y.abs()),front)
  const nose=step(.021,.009,x).mul(step(.017,.008,y.add(.036).abs()),front)
  const brow=step(.032,.055,y).mul(step(.092,.068,y),front)
  const oil=max(bridge,brow).mul(grain.mul(.37).add(.83))
  const dark=step(.26,.045,rgb.dot(vec3(.24,.68,.08)))
  const blush=mottle(p.mul(119)).mul(.58).add(grain.mul(.26),.41)
  const cheek=step(.035,.009,y.add(.025).abs()).mul(step(.013,.032,x),front)
  flush.assign(ear.add(nose.mul(.62),cheek.mul(.3)).mul(blush).saturate())
  const red=max(ear,max(nose,cheek)).mul(blush)
  rgb.mulAssign(vec3(.16,-.13,-.13).mul(red).add(1))
  rgb.mulAssign(mix(vec3(1),vec3(1.13,1,.92),dark))
  gloss.assign(gloss.mul(.46).add(oil.mul(.64,bare.oneMinus()),dark.mul(.21)).sub(cheek.mul(.19),bare.mul(.28)))
  rise.addAssign(grain.mul(.000035,near))
  if(u.speaker)If(u.speaker.greaterThan(0),()=>{
   // Fine colour variation survives a soft diffuse key. Follow the
   // skin in bind space so the texture stays put as the mouth moves.
   const tooth=mottle(p.mul(vec3(570,710,570))).sub(.5)
   const pore=tooth.mul(.65).add(grain.mul(.35)).mul(near,bare.oneMinus())
   rgb.mulAssign(pore.mul(.16).add(1))
   rise.addAssign(pore.mul(.00009))
  })
  If(age.greaterThan(.01).and(front.greaterThan(.01)),()=>{
   const under=y.add(.01,side.mul(side,8),grain.mul(.0015))
   const bag=step(.002,.0003,under.abs()).mul(step(.024,.009,side.abs()))
   const furrow=y.sub(.038).add(p.x.mul(69).sin().mul(.0018),grain.mul(.001))
   const furrowLine=step(.0017,.0003,furrow.abs().min(furrow.sub(.007).abs())).mul(step(.048,.022,x))
   const fan=step(.013,.02,side).mul(step(.036,.023,side),step(.014,.005,y.abs()))
   const crow=fan.mul(y.add(grain.mul(.0007)).div(side.max(.006)).mul(28).cos().mul(.5).add(.5).pow(4))
   const crease=bag.add(furrowLine,crow).mul(front,age,step(.004,.001,p.fwidth().length()))
   rgb.mulAssign(crease.mul(-.21).add(1))
   rise.subAssign(crease.mul(.00034))
  })
 })
 rgb.mulAssign(blush.mul(vec3(.05,.1,.1)).add(1,gloss.mul(vec3(.08,.1,.1))))
 If(head.not().and(attribute('part','vec4').w.greaterThan(.5)),()=>{
  rgb.mulAssign(vec3(1.14,.92,.89))
 })
 If(u.singe.w.greaterThan(.5).and(head).and(p.z.lessThanEqual(-.06)),()=>{
  const b=p.xy.sub(u.singe.xy).div(vec2(.03,.0115))
  rgb.assign(mix(rgb,vec3(.42,.24,.17),step(.7,1.1,b.length()).oneMinus().mul(.95)))
 })
}
function bump({uv},s,u){
 const surface=negateOnBackSide(normalWorldGeometry)
 // At conversation distance each twist of a braid faces a different
 // way. Borrow some of the outer locks’ normal inside the plait.
 const normal=s.plait?mix(surface,vec4(positionView.normalize().negate(),0).mul(cameraViewMatrix).xyz,s.plait).normalize():surface
 // At twenty kilometres from the origin, adjacent pixels can round
 // to the same world point. Differentiate the interpolated view position
 // and rotate its two displacements back without normalising them.
 const world=v=>vec4(v,0).mul(cameraViewMatrix).xyz
 const sx=world(positionView.dFdx()),sy=world(positionView.dFdy()),r1=sy.cross(normal),r2=normal.cross(sx),det=sx.dot(r1).mul(faceDirection)
 const g=r1.mul(s.rise.dFdx()).add(r2.mul(s.rise.dFdy())).mul(det.sign()),lim=det.abs().mul(.95)
 const n=s.rise.notEqual(0).and(det.notEqual(0)).select(normal.mul(det.abs()).sub(g.mul(lim.div(g.length().max(1e-20)).min(1))).normalize(),normal)
 const part=attribute('part','vec4'),bump=texture(u.faceBump,uv),faceTilt=(u.layer?bump.depth(u.layer):bump).ra.mul(2).sub(1).mul(.9,s.bare.oneMinus(),u.detail??1)
 const tilt=part.x.greaterThan(254.5).select(part.w.lessThan(3.5).select(faceTilt,vec2(0)),s.tilt).clamp(-.95,.95)
 const a=sy.cross(n),b=n.cross(sx),dx=uv.dFdx(),dy=uv.dFdy(),t=a.mul(dx.x).add(b.mul(dy.x)),v=a.mul(dx.y).add(b.mul(dy.y))
 const k=max(t.dot(t),v.dot(v)).max(1e-30).inverseSqrt().mul(faceDirection)
 return tilt.dot(tilt).greaterThan(1e-6).select(t.mul(tilt.x).add(v.mul(tilt.y)).mul(k).add(n.mul(tilt.dot(tilt).oneMinus().max(.04).sqrt())).normalize(),n)
}

// Skin scatters red at grazing incidence. Wool holds light in its nap.
function finish({reflectedLight:l,at,normal},s){
 const nl=normal.dot(sunDir),edge=normal.dot(cameraPosition.sub(at).normalize()).saturate().oneMinus()

 const rim=edge.mul(edge,edge,s.nap),a=nl.sub(.12).div(.2)
 l.directDiffuse.mulAssign(mix(vec3(1),vec3(1.26,.94,.86),s.skin.mul(a.mul(a).negate().exp())).mul(s.deep,rim.mul(.55).add(1)))
 l.indirectDiffuse.mulAssign(mix(vec3(1),vec3(1.06,.98,.95),s.skin.mul(step(-.2,.3,nl).oneMinus())).mul(s.deep,rim.mul(.9).add(1)))
 l.directSpecular.mulAssign(s.deep.lessThan(1).select(0,s.mane.mul(.45).oneMinus()))
 l.indirectSpecular.mulAssign(s.deep.lessThan(1).select(0,s.mane.mul(.8).oneMinus()))
 if(s.glint){
  // A lock reflects a narrow pale band and a broader one coloured
  // by the fibres. Its tangent runs along a constant comb coordinate.
  const dx=s.flow.dFdx(),dy=s.flow.dFdy()
  const strand=positionView.dFdy().mul(dx).sub(positionView.dFdx().mul(dy))
  If(s.mane.mul(s.close).greaterThan(.01),()=>{
   const t=vec4(strand,0).mul(cameraViewMatrix).xyz
   const half=sunDir.add(cameraPosition.sub(at).normalize()).normalize()
   const slope=t.dot(half).mul(t.dot(t).max(1e-22).inverseSqrt())
   const lobe=(shift,width)=>slope.add(shift).pow2().mul(-width).exp()
   const tint=s.rgb.div(s.rgb.dot(vec3(.24,.68,.08)).max(.016))
   const sheen=tint.mul(lobe(.22,16),.026).add(lobe(-.08,51).mul(.021))
   l.directSpecular.addAssign(sheen.mul(s.mane,s.close,nl.saturate(),radiance))
  })
  // Break up the line where the warm lamp gives way to blue sky.
  // Let each side keep its brightness and share some of the skin hue.
  const wrap=day.oneMinus().mul(s.skin,.58)
  const weights=vec3(.24,.68,.08)
  const hue=s.rgb.div(s.rgb.dot(weights).max(.018))
  const combined=l.directDiffuse.add(l.indirectDiffuse)
  const warm=combined.r.sub(combined.b.mul(2.5))
  const hot=step(.03,.31,warm).mul(step(.13,.52,combined.r),s.skin).toVar()
  const pigment=mix(hue,vec3(1),hot.mul(.22))
  for(const light of [l.directDiffuse,l.indirectDiffuse]){
   // At a bright hearth, let some of the skin's own colour through
   // before the red channel clips. Leave the softer amber shadows.
   light.assign(mix(light,pigment.mul(light.dot(weights)),max(wrap,hot.mul(.78))))
   light.mulAssign(hot.mul(.16).oneMinus())
  }
  // Light through the thin cartilage and the edge of the nostrils.
  const through=nl.negate().saturate().mul(edge).add(.13)
  l.directDiffuse.addAssign(radiance.mul(vec3(.085,.014,.005),s.flush,through))
  l.directSpecular.mulAssign(s.wet.mul(.9).oneMinus())
  l.indirectSpecular.mulAssign(s.wet.mul(.94).oneMinus())
  l.indirectSpecular.addAssign(vec3(.96,.98,1).mul(s.glint).add(s.bounce))
 }
}

export const wardrobe=['sun','mane','hairMane','hairCut','beardAt','singe','glove']
// The mirror has one sitter. Keep the graph and its bindings while the
// tailor changes the cut. The cloth sheets are common to every outfit.
export function fitting(get){
 const own=get(),live={...own}
 for(const key in own){
  const value=own[key].value,read=()=>get()[key].value
  if(key==='face'||key==='faceBump'||key==='hairMap')live[key]={node:uniformTexture(value).onObjectUpdate(read)}
  else if(key==='vats')live[key]={node:uniformArray(value).onObjectUpdate(function(){this.array=read()})}
  else if(!value.isTexture&&!Array.isArray(value))live[key]={get value(){return read()}}
 }
 return complexion(live)
}
export function complexion(own,headData=null,row=null,maps=null,sheet=null){
 const fine=!!own.vats,u={}
 for(const [key,item] of Object.entries(own)){
  if(item.node){u[key]=item.node;continue}
  const v=item.value
  u[key]=v.isTexture?v:Array.isArray(v)?uniformArray(v):uniform(v).onObjectUpdate(()=>item.value)
 }
 if(maps){
  // One node graph per culling mode. Changing the portrait page must
  // only change a texture binding, even for someone newly in sight.
  u.face=uniformTexture(maps[0]).onObjectUpdate(({object})=>object.portrait[0])
  u.faceBump=uniformTexture(maps[1]).onObjectUpdate(({object})=>object.portrait[1])
  u.hairMap=uniformTexture(u.hairMap).onObjectUpdate(({object})=>object.locks)
  const hair=row(30)
  u.vats={element:i=>i===4?hair:row(int(i).add(int(26)))}
  for(let i=0;i<wardrobe.length;i++)u[wardrobe[i]]=row(33+i)
  // The portrait and the crowd have the same UVs. Start with the
  // actual tile seen across the street, then bring out the detail.
  u.sheet=sheet
  u.tile=vec2(row(15).y.mod(cells),row(15).y.div(cells).floor())
  // A friend never becomes a crowd instance. Keep their own portrait
  // and dyes out on the lake, even if no town has loaded the sheet.
  u.detail=step(10,7,positionView.length()).max(row(15).z)
  u.eye=row(14);u.age=row(15).x;u.gaze=row(10);u.blood=u.gaze.w
  const detail=row(40)
  u.skinUV=detail.xy;u.layer=int(detail.z.add(.5));u.speaker=detail.w
 }
 // Each colour pass owns the intermediate values consumed by its lighting hooks.
 let s
 return {key:maps?'portrait':fine?'figure':headData?'faces':'crowd',place:fine?facePlace(u):null,
  colour:({uv})=>{
   const zero=()=>float(0).toVar()
   s={rgb:vec3(0).toVar(),skin:zero(),gloss:zero(),steel:zero(),nap:zero(),bare:zero(),mane:zero(),wet:zero(),deep:float(1).toVar(),rise:zero(),tilt:vec2(0).toVar()}
   s.flush=zero()
   if(u.eye){
    s.close=step(6,3,positionView.length());s.flow=zero()
    if(u.speaker)s.plait=zero()
    s.glint=zero();s.bounce=vec3(0).toVar()
   }
   const part=attribute('part','vec4')
   const data=headData||{part,p:varying(positionGeometry),uv,vat:varying(tint(u,part,fine,row)),hair:u.mane}
   const sample={...data,dx:data.uv.dFdx().toVar(),dy:data.uv.dFdy().toVar()}
   if(headData)face(s,u,sample,false)
   else if(fine){
    const head=part.x.greaterThan(254.5)
    If(head,()=>face(s,u,sample,true)).Else(()=>body(s,u,sample,true))
    If(s.skin.greaterThan(.5),()=>{
     if(u.eye){
      // The portrait and the body have different painted necks. Both
      // meet at the same unshaded skin colour across the welded ring.
      const p=data.p,below=u.beardAt.y.sub(p.y)
      const neck=step(.029,.063,below).mul(step(.155,.103,below),step(.104,.073,p.x.abs()))
      s.rgb.assign(mix(s.rgb,u.vats.element(int(0)).rgb.mul(vec3(.57,.323,.215)),neck))
      s.bare.assign(max(s.bare,neck))
     }
     pores(s,u,data.p,head)
     if(u.eye)If(lateral(u.eye),()=>{
      // Carry the speckled hide down the throat and onto the hands.
      // The pattern crosses the neck weld in the same body coordinates.
      const p=data.p,hide=step(.025,.078,u.beardAt.y.sub(p.y)).mul(s.close)
      const fleck=mottle(p.mul(175)).sub(.5),patch=mottle(p.mul(51)).sub(.5)
      const shade=fleck.mul(.52).add(patch.mul(.39),-.1)
      // Stagger the throat plates. A ridge on each lower edge
      // catches the same light as the scales under the jaw.
      const throat=hide.mul(step(.152,.086,p.x.abs()),step(.25,.17,u.beardAt.y.sub(p.y)))
      const row=p.y.add(p.z.mul(.17)).mul(63),across=p.x.add(p.z.mul(.53)).mul(54)
      const d=across.add(row.floor().mul(.5),patch.mul(.094)).fract().sub(.5)
      const seam=step(.13,.026,row.fract().sub(.25).sub(d.mul(d,.83)).abs())
      const ledge=seam.add(step(.416,.5,d.abs()).mul(.56)).mul(throat,head.and(uv.x.greaterThan(.91)).select(0,1))
      s.rgb.mulAssign(ledge.mul(-.32).add(1))
      s.rise.subAssign(ledge.mul(.0013))
      s.rgb.mulAssign(hide.mul(shade).add(1))
      s.rise.addAssign(fleck.mul(hide,.00135))
      s.skin.assign(0);s.nap.assign(.16);s.gloss.assign(.31)
      // Water collects inside the rim of each lid and on the lip.
      If(head,()=>{
       const q=vec3(p.x.abs(),p.yz).sub(u.eye.xyz)
       const rim=vec2(q.x.mul(.6).add(q.z.mul(.8)),q.y.mul(1.49)).length()
       const lid=step(.005,.001,rim.sub(.015).abs()).mul(step(.027,.012,q.length()))
       const lip=uv.x.greaterThan(.52).and(uv.x.lessThan(.57)).and(uv.y.lessThan(.115))
       s.gloss.assign(lip.select(1.12,lid.mul(.84).add(.31)))
       s.rgb.mulAssign(lid.mul(-.28).add(1))
      })
     })
     if(u.eye)If(u.beardAt.w.greaterThan(1.5).and(lateral(u.eye).not()),()=>{
      const p=data.p,x=p.x.abs(),below=u.beardAt.y.sub(p.y)
      const h=below.sub(.105).add(p.z.add(.08).mul(.075),x.mul(.24))
      If(h.greaterThan(0).and(below.lessThan(.35)).and(x.lessThan(.2)),()=>{
       const weave=mottle(p.mul(440)),close=step(6.5,3.5,positionView.length())
       const linen=vec3(.35,.28,.18).mul(weave.mul(.2).add(.74),step(0,.04,h).mul(.4).add(.53))
       s.rgb.assign(mix(s.rgb,linen,close))
       s.skin.assign(close.oneMinus());s.nap.assign(close.mul(.5))
       s.rise.assign(weave.mul(.00019).mul(close))
      })
     })
    })
   }else body(s,u,sample,false)
   return s.rgb
  },
  metal:()=>s.steel.mul(.55),
  rough:()=>s.wet.greaterThan(.5).select(.07,s.skin.greaterThan(.5).select(s.gloss.mul(-.2).add(.5),mix(.9,.52,s.gloss))),
  bump:fine?args=>bump(args,s,u):null,
  finish:args=>finish(args,s)
 }
}
