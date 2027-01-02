import {Fn,If,Loop,uv,modelWorldMatrix,materialReference,uniform,uniformArray,positionGeometry,positionPrevious,attribute,screenCoordinate,screenSize,vec2,vec3,vec4,float,mix,smoothstep,positionViewDirection,normalView,diffuseColor,materialEmissive} from 'three/tsl'
import {plainly,worked} from './lightPlain.js'
import {noise,row,radiance,sunDir,day} from './lightField.js'

const screenDoor=offset=>vec2(screenCoordinate.x,screenSize.y.sub(screenCoordinate.y)).add(offset).dot(vec2(.06711056,.00583715)).fract().mul(52.9829189).fract()
const halfWave=q=>q.sin().mul(.5).add(.5)
const cubic=f=>f.mul(f,vec3(3).sub(f.mul(2)))
const char3=Fn(([p])=>{
 const i=p.floor(),f=cubic(p.fract())
 const h=i.dot(vec3(7.1,157.3,113.7)).add(vec4(0,157.3,113.7,271))
 const roll=x=>x.sin().mul(43758.5).fract()
 const c=mix(roll(h),roll(h.add(7.1)),f.x)
 return mix(mix(c.x,c.y,f.y),mix(c.z,c.w,f.y),f.z)
})

// The grain shows through a coat of paint. Leave most of the colour
// to the painter, and keep the scan's fine changes of gloss.
export function rubbed(name,tone,grain){
 const base=vec3(...tone).mul(1-grain),key='rubbed '+name
 const timber=c=>c.mul(grain).add(base)
 // Hands polish the top of the moulding and leave its underside dry.
 const rub=[...tone.map(c=>c*(1-grain)),grain]
 if(name==='oak'){
  const kw={key,colour:({colour})=>timber(colour),
   rough:({rough,normal})=>rough.mul(smoothstep(.48,.94,normal.y).mul(-.34).add(1))}
  return plainly(kw,{rub,polish:.34},kw.colour,kw.rough)
 }
 // The scan has thirteen courses. Each board stays within one, even
 // where the deck tapers at the bow. Let the seam fade before it aliases.
 const k=uv().y.mul(13),variation=k.floor().mul(.618).fract().sub(.5)
 const seam=smoothstep(.414,.449,k.fract().sub(.5).abs()).mul(smoothstep(.04,.33,k.fwidth()).oneMinus())
 const kw={key,
  colour:({colour})=>timber(colour).mul(vec3(.21,.28,.33).mul(variation).add(1),seam.mul(-.29).add(1)),
  rough:({rough})=>rough.add(variation.mul(.18),seam.mul(.12)).clamp(.12,1),
  finish:name==='hull'?waterLight:undefined}
 return plainly(kw,{rub,planks:1,hull:name==='hull'?1:0},kw.colour,kw.rough,kw.finish)
}

// The seam, oak plugs and pitch stay in the frame of the rolling
// ship. Use the same noise as the dancing light below. No per-ship map.
export function weatheredBoards(c,p,cloth,gang,distance){
 const along=p.z.add(p.x.mul(.22)),course=cloth.y.mul(13)
 const row=course.floor(),v=course.fract().sub(.5).abs()
 const fine=smoothstep(13,38,distance).oneMinus()
 const grain=noise.sample(vec2(along.mul(.047),p.y.mul(.81))).level(0).rg
 const streak=noise.sample(vec2(along.mul(.41),p.y.mul(.028))).level(0).r
 const seam=smoothstep(.392,.452,v).mul(fine)
 const joint=along.div(4.8).add(row.mul(.382)).add(.5).fract().sub(.5).abs().mul(4.8)
 const tar=smoothstep(.004,.018,joint).oneMinus().mul(fine)
 const across=v.sub(.22).mul(.19),end=joint.sub(.075)
 const plug=smoothstep(.009,.022,vec2(end,across).length()).oneMinus().mul(fine)
 const run=smoothstep(.65,.84,streak).mul(grain.x.mul(.66).add(.26))
 const wear=smoothstep(.1,1.32,gang.sub(p.z).abs().add(grain.y.mul(.54))).oneMinus()
 const edge=smoothstep(.275,.41,v).mul(fine,grain.x)
 const raw=vec3(.34,.182,.082)
 const wood=mix(c,raw,wear.mul(edge.add(.085)).add(edge.mul(.21)))
 const lapped=wood.mul(seam.mul(-.62).add(1),tar.mul(-.79).add(1),run.mul(-.64).add(1))
 const tide=p.y.add(grain.y.sub(.5).mul(.32),streak.mul(.069))
 const weed=smoothstep(.26,.54,tide).oneMinus().mul(smoothstep(.11,.69,grain.x).mul(.66).add(.34))
 return mix(mix(lapped,raw.mul(.72),plug),vec3(.049,.065,.018),weed.mul(.91))
}

// Two ripples crossing in the sun throw narrow moving arcs up the
// outside of the hull. Leave the inner bulwarks and the cabin alone.
export function waterLight({reflectedLight,normal,at,position:p=positionGeometry}){
 const t=row(3).w
 const outside=normal.dot(modelWorldMatrix.element(0).xyz).mul(p.x.sign()).clamp()
 const fall=smoothstep(.28,2.3,at.y).oneMinus().mul(smoothstep(-.06,.26,at.y),outside)
 const q=p.zy.mul(vec2(.17,.34)),drift=vec2(5,-12).mul(t.div(1024))
 const a=noise.sample(q.add(drift)).g,b=noise.sample(q.mul(1.43).sub(drift.yx)).g
 const arc=smoothstep(.025,.27,a.add(b).sub(1).abs()).oneMinus()
 const light=fall.mul(day,sunDir.y.max(0),arc.pow4().mul(.21).add(.046))
 reflectedLight.indirectDiffuse.addAssign(diffuseColor.rgb.mul(radiance,vec3(.49,.79,.96),light))
}

export function soot(colour,p,hurt){
 const smoke=char3(p.mul(.7)).mul(.6).add(char3(p.mul(2.3).add(4)).mul(.28),char3(p.mul(9)).mul(.12))
 return colour.mul(mix(1,.1,smoothstep(.86,1.02,smoke.add(hurt.mul(.5)))).mul(hurt.mul(.25).oneMinus()))
}
// Recent hits stay exactly where the ball entered, even on a listing hull.
export const holes=(colour,p,hit)=>Fn(()=>{
 const c=colour.toVar()
 Loop(10,({i})=>{
  const q=hit(i),delta=q.xyz.sub(p)
  If(q.w.notEqual(0).and(delta.y.abs().lessThanEqual(1.5)).and(delta.z.abs().lessThanEqual(1.5)).and(q.x.mul(p.x).greaterThanEqual(0)),()=>{
   const o=delta.mul(vec3(0,1,.8)),w=q.w.abs()
   const jag=char3(p.mul(vec3(8,15,6)).add(q.w.mul(9))).sub(.5)
   const raw=vec3(.66,.46,.27).mul(char3(p.mul(vec3(7,46,3))).mul(.8).add(.5))
   c.mulAssign(smoothstep(w.mul(1.6),w.mul(5),o.length()).mul(.6).add(.4))
   const torn=o.mul(vec3(1,1.35,.62)).length().add(jag.mul(1.5,w))
   c.assign(mix(raw,c,smoothstep(w.mul(1.5),w.mul(2.5),torn)))
   c.assign(mix(vec3(.005,.004,.004),c,smoothstep(w.mul(.88),w.mul(1.12),o.length().add(jag.mul(w)))))
  })
 })
 return c
})()
export function scars(hurt,holed,shots){
 const h=uniform(0).onFrameUpdate(()=>hurt.value),hits=holed?uniformArray(shots.value):null
 return {key:holed?'shot holes':'scorched',colour:({colour})=>Fn(()=>{
  const p=positionGeometry,c=colour.toVar()
  If(h.greaterThan(.01),()=>{c.assign(soot(c,p,h))})
  return holed?holes(c,p,i=>hits.element(i)):c
 })()}
}

export function sail(veil){
 const amount=uniform(0).onFrameUpdate(()=>veil.value)
 return {key:'canvas',
  place:({position})=>{positionPrevious.assign(attribute('lastSail','vec3'));return position},
  // Thinning the cloth to see past it must leave its shadow intact.
  colour:({colour})=>Fn(()=>{screenDoor(0).lessThan(amount).discard();return colour})()
 }
}

// Each lookup used to expand eight hashes in the calling graph. Keep
// the arithmetic shared by the three scales of the painted board.
const field=(name,make)=>Fn(([p])=>make(p)).setLayout({name,type:'float',inputs:[{name:'p',type:'vec3'}]})
const oilH=field('shipOilHash',q=>{
 const p=q.mul(.1031).fract(),v=p.add(p.dot(p.zyx.add(31.32)))
 return v.x.add(v.y).mul(v.z).fract()
})
export function grain3(p,hash){
 const i=p.floor(),f=cubic(p.fract())
 const row=(y,z)=>mix(hash(i.add(vec3(0,y,z))),hash(i.add(vec3(1,y,z))),f.x)
 const layer=z=>mix(row(0,z),row(1,z),f.y)
 return mix(layer(0),layer(1),f.z)
}
const oil=field('shipOil',p=>grain3(p,oilH))
export const gloss=p=>oil(p.mul(vec3(2.3,2.9,2.3))).sub(.5).mul(.16)
export function brushed({colour,uv,position:p=positionGeometry,boarded}){
 const big=oil(p.mul(vec3(.9,1.7,.9))),fine=oil(p.mul(vec3(7,9,7)))
 const c=colour.mul(big.mul(.1).add(.93).sub(fine.mul(.04)),mix(vec3(1),vec3(.97,.95,.88),smoothstep(.55,.9,big).mul(.6)))
 const k=uv.y.mul(11),f=k.fract(),w=k.fwidth(),show=smoothstep(.22,.7,w).oneMinus().mul(boarded)
 const under=smoothstep(0,w.add(.16),f).oneMinus().mul(.42).sub(smoothstep(.9,1,f).mul(.05))
 const row=k.floor(),u=uv.x.mul(.42).add(oilH(vec3(row,3.1,7.7)).mul(5))
 const joint=smoothstep(0,u.fwidth().add(.0016),float(.5).sub(u.fract().sub(.5).abs())).oneMinus().mul(.3)
 return c.mul(show.mul(.05,oilH(vec3(row,u.floor(),1.7)).sub(.5)).oneMinus(),show.mul(under.add(joint)).oneMinus())
}
export function varnish(){
 return worked({key:'galley finish',shared:true,tide:materialReference('userData.tide','float'),
  rough:({rough})=>rough.add(gloss(positionGeometry)),
  colour:q=>brushed({...q,boarded:materialReference('userData.boarded','float')})
 },'paint')
}

export function ghost(power,window){
 const {k,fire,rim,lamps,clock:t}=power,p=positionGeometry
 return {key:window?'galley windows':'galley paint',
  colour:({colour})=>Fn(()=>{
   const fleck=p.mul(5).floor().dot(vec3(12.9,78.2,37.7)).sin().mul(437.58).fract()
   mix(screenDoor(t.mul(7.3).fract().mul(61)),fleck,.35).greaterThan(k.mul(1.02)).discard()
   return colour.mul(window?.1:fire.mul(.8).oneMinus())
  })(),
  glow:()=>{
   if(window){
    const lamp=lamps.mul(halfWave(t.mul(3.1).add(p.z.mul(2.3))).mul(.28).add(.72))
    const flame=fire.mul(t.mul(11).add(p.z.mul(3.1)).sin().mul(1.9,t.mul(7.3).add(p.z).sin()).add(3.2))
    return diffuseColor.rgb.mul(10,lamp.add(flame),vec3(1,.5,.19))
   }
   const lick=t.mul(8.7).add(p.z.mul(1.3),t.mul(5.1).add(p.y.mul(2)).sin()).sin().mul(.45,t.mul(6.1).sub(p.z.mul(.7)).sin()).add(.55)
   const blaze=vec3(1,.27,.045).mul(fire,lick,smoothstep(1.2,5,p.y).mul(.55,smoothstep(6,12.5,p.y).oneMinus()).add(.16))
   let near=float(0)
   for(const z of [-7,-2.6,5.6,10.4]){
    const q=vec3(p.x.abs(),p.yz).sub(vec3(3.3,3.9,z))
    near=near.add(q.dot(q).add(.5).reciprocal())
   }
   near=near.add(float(1.2).div(p.sub(vec3(0,9.4,-11)).length().pow2().mul(.6).add(.6)))
   const glow=diffuseColor.rgb.mul(vec3(1,.52,.2),near,lamps,fire.oneMinus(),.55)
   const edge=normalView.normalize().dot(positionViewDirection).abs().oneMinus().max(0).pow(2.4)
   return materialEmissive.add(blaze,glow,vec3(.2,.34,.42).mul(rim,edge,.2))
  }}
}

export function distantBoats(){
 const dye=attribute('dye','vec3'),cloth=attribute('cloth','float')
 const kw={key:'far boats',
  place:({position})=>{
   const sail=dye.x.lessThan(0).and(cloth.greaterThan(.5)).select(vec3(0),position)
   positionPrevious.assign(sail)
   return sail
  },
  tone:()=>mix(vec3(1),dye.abs(),cloth).mul(1.25)
 }
 return plainly(kw,{lift:.18})
}
