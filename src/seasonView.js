import {autumn} from './woodlandColour.js'
import {shelter,noise} from './webgpu/lightField.js'
import {winter,plainly,vouched} from './webgpu/lightPlain.js'
import {anchored,localDrift} from './webgpu/land.js'
import {packedSnow} from './webgpu/landSnow.js'
import {Fn,If,float,vec2,positionWorld,transformNormal,vec4,uv,positionPrevious,attribute,uniform,vec3,mix,smoothstep,normalWorldGeometry} from 'three/tsl'
import {MathUtils} from 'three'
import {dayOfYear,seasonAt,yearStartFor,dateLine} from '../shared/season.js'
// A lake has one sky, shared by the terrain, timber and both tree distances.
const surfaces=new WeakSet()
const colour={value:winter}
export let weathering={leaves:0,bare:0,snow:0,cold:0,spring:0,revision:0}
// Meadow grasses dry before the first maples turn. Cultivated wheat
// has its own growth cycle and is deliberately excluded.
export const meadow={value:0},standingGrain={value:1}
let sample,offset
// Whoever previews a month has it everywhere on this side of the wire: in the
// air, on foot and at the helm. The lake keeps the same month for them in
// server/season.js, so the ice in the picture is the ice underfoot. The date
// that everybody else has stays in lakeYear.
export function seeMonth(g){
 const {w}=g,month=g.p?.preview
 if(!w)return w
 if(w.lakeYear!==undefined){w.yearStart=w.lakeYear;delete w.lakeYear}
 if(month>=1&&month<=12){w.lakeYear=w.yearStart;w.yearStart=yearStartFor(w.time,month,7)}
 return w
}
export const dateOn=w=>(w.lakeYear===undefined?'':'Preview  ·  ')+dateLine(w)
export function seasonView(w){
 if(!w)return
 const t=Math.floor(w.time/10)
 if(sample===t&&w.yearStart===offset)return
 sample=t;offset=w.yearStart
 const d=dayOfYear(w),state=seasonAt(w)
 // Mostly green through August, then pale seed heads and dry stems.
 const ripening=Math.max(0,Math.min(1,(d-84)/24))
 meadow.value=.1+.9*ripening*ripening*ripening
 // Gather the grain in September. Only straw remains through the thaw.
 standingGrain.value=MathUtils.smoothstep(d,53,76)*(1-MathUtils.smoothstep(d,97,102))
 const spring=1-Math.min(1,Math.abs(d-55)/13)
 const r=Math.round(state.leaves*26)+Math.round(state.bare*33)*40+Math.round(state.snow*24)*2000+Math.round(spring*12)*60000
 weathering={...state,spring,revision:r}
 colour.value.set(state.leaves,state.bare,state.snow,spring)
}

export function exposure(){
 return colour
}
export function snowOn(m,grass=false,kind=''){
 if(surfaces.has(m))return
 surfaces.add(m)
 const frost=uniform(colour.value),base=m.kw||{}
 const face=normalWorldGeometry,coord=attribute('snowCoord','vec2')
 const roof=kind==='slate'||/^House · (roof|slate)$/.test(m.name)
 const cap=kind==='stone'||kind==='log',street=kind==='oak'||kind==='goods'
 // The two ends of an ice tooth meet at the eave until the first freeze.
 const ice=coord.x.lessThan(-100)
 let dust=smoothstep(.14,.66,face.y).mul(smoothstep(.015,.68,frost.z))
 if(roof)dust=smoothstep(.055,.43,face.y).mul(smoothstep(.015,.52,frost.z))
 if(kind==='slate'){
  const cool=smoothstep(.54,1.2,coord.length().add(coord.y.mul(6).sin().mul(.12)))
  // A thin dusting stays in the joints after a sheet slides off.
  // Turn the larger patches across the courses of slate so the
  // texture's grid doesn't draw vertical stripes down every hip.
  const slope=dust
  dust=Fn(()=>{
   const cover=slope.toVar()
   If(frost.z.greaterThan(.02).and(face.y.greaterThan(.01)).and(face.y.lessThan(.43)),()=>{
    const p=uv().mul(vec2(.58,.43))
    const q=vec2(p.x.mul(.8).add(p.y.mul(.6)),p.y.mul(.8).sub(p.x.mul(.6)))
    const bank=noise.sample(q.add(coord.yx.mul(.037),positionWorld.y.mul(.021))).level(1)
    const sheet=bank.r.mul(.6).add(bank.b.mul(.28),bank.g.mul(.12),face.y.mul(.24))
    const hold=smoothstep(.26,.76,sheet).mul(.73).add(.095).mul(smoothstep(.06,.88,frost.z))
    cover.assign(cover.max(hold))
   })
   return ice.select(1,cover.mul(cool))
  })().toVar()
 }
 if(kind==='boardwood'){
  const path=coord.x.add(coord.y.mul(.89).sin().mul(.13),coord.y.mul(4.6).sin().mul(.045))
  dust=dust.mul(smoothstep(.02,.51,path.abs().sub(.28).abs()).mul(.59).add(.41))
 }
 if(kind==='bridge')dust=dust.mul(smoothstep(.1,.36,coord.x.abs().sub(.79).abs()).mul(.58).add(.42))
 if(kind==='deck')dust=dust.mul(.78)
 if(street||cap){
  // A ragged edge below the crown of a stone or the round of a rail.
  // A crate inside the shop is dry, even if it shares a batch with the quay.
  dust=Fn(()=>{
   const amount=float(0).toVar()
   If(frost.z.greaterThan(.005).and(face.y.greaterThan(-.15)),()=>{
    const {uv}=anchored(positionWorld)
    const speck=noise.sample(uv(.34,positionWorld.y.mul(.51))).level(1).g.sub(.5)
    const open=shelter(positionWorld.add(vec3(0,.12,0))).x
    const lip=smoothstep(.04,.45,face.y.add(speck.mul(.53)))
    const dry=kind==='stone'?smoothstep(.02,.18,positionWorld.y):1
    amount.assign(lip.mul(open,dry,smoothstep(.01,.68,frost.z)))
   })
   return amount
  })().toVar()
 }
 m.kw={...base,key:(base.key||'')+(grass?' grass':' roof ')+kind,tint:args=>{
  const c=base.tint?base.tint(args):args.colour
  if(grass){
   const straw=c.dot(vec3(.39,.5,.11)).mul(vec3(1.52,1.03,.52))
   const winter=mix(straw,vec3(.61,.66,.7),face.y.abs().mul(.26).add(.09))
   return mix(mix(c,straw,frost.x.mul(.7).add(frost.y.mul(.65)).min(1)),winter,frost.z)
  }
  let flakes=c.g.mul(.7).min(.09).add(.94)
  if(kind==='pave'||kind==='boardwood'||kind==='bridge'){
   const {near,origin}=anchored(args.at)
   flakes=flakes.mul(packedSnow(near.xz,origin.xz).mul(.46).oneMinus())
  }
  return mix(c,vec3(.96,.965,.97).mul(flakes),dust.mul(.965))
 }}
 // Lift both slopes to the ridge. The outer edge meets the snow lip.
 if(!base.place&&roof){
  m.kw.place=({position,normal})=>Fn(builder=>{
   const bank=smoothstep(0,1,uv().y).mul(smoothstep(.14,.55,normal.y),.09).add(.039)
   const height=kind==='slate'?ice.select(coord.y,bank):.045
   const p=position.add(vec3(0,smoothstep(.02,.95,frost.z).mul(height),0))
   if(builder.needsPreviousData())positionPrevious.assign(p)
   return p
  })()
 }
 if(cap&&!base.place)m.kw.place=({position,normal,matrix})=>Fn(builder=>{
  if(!matrix)return position
  // The cut face and the bark have different normals along the same
  // edge. Lift both by height so the log stays closed at its ends.
  const radius=matrix.element(0).xyz.length()
  const up=kind==='log'?matrix.mul(vec4(position,0)).y.div(radius.max(.001)):transformNormal(normal,matrix).y
  const h=radius.mul(.26).min(kind==='stone'?.11:.075)
  const lift=h.mul(smoothstep(.04,.89,frost.z),smoothstep(-.09,.75,up))
  const p=position.add(localDrift(matrix,vec3(0,lift,0)))
  if(builder.needsPreviousData())positionPrevious.assign(p)
  return p
 })()
 const known=vouched(base)&&!base.tint&&!base.bump
 if(!grass)m.kw.bump=args=>mix(base.bump?base.bump(args):args.normal,face,dust.mul(.67)).normalize()
 if(known&&(kind==='oak'||kind==='log'||kind==='deck'||!kind&&!grass&&!roof))
  plainly(m.kw,{snow:street||cap?1:2,snowy:kind==='deck'?.78:1},m.kw.tint,m.kw.bump)
}
// The snag carries bare twigs on its sheet all year.
export const hardwood=n=>n.form!==13&&(n.form%4===1||n.form%4===2)
export const naked=n=>weathering.bare>0&&hardwood(n)&&weathering.bare>=Math.abs(n.angle*.31831)%1
export function foliage(crown,n,k,amber){
 const {leaves,bare,spring,snow}=weathering
 // The portraits use the same variation in treeDye.
 const r=1+.29*amber,g=1+.11*amber,b=1-.21*amber
 if(hardwood(n)){
  if(naked(n))return
  const [red,green,blue]=autumn[n.form]
  const orange=n.form===2?(k-.93)*1.92:0
  const early=leaves<.58&&!bare?Math.min(1,Math.max(0,(leaves-.37*(Math.abs(n.angle*1.73)%1)-(n.form===6?0:.18))*3)):1
  const a=Math.min(1,early*leaves+bare*.86*(1-Math.min(1,spring*4)))
  crown(n.pose,k*r*(1+(red-1)*a)*(1+.33*spring),k*g*(1+(green+orange-1)*a)*(1+.45*spring),k*b*(1+(blue-1)*a)*(1+.08*spring),n.prune)
 }else if(n.form===15&&leaves>.74){
  const [red,green,blue]=autumn[15],t=(leaves-.74)/.26,a=t*t*(3-2*t)
  crown(n.pose,k*r*(1+a*(red-1)),k*g*(1+a*(green-1)),k*b*(1+a*(blue-1)),n.prune)
 }else crown(n.pose,k*r*(1+snow*.38),k*g,k*b*(1+snow*.68),n.prune)
}
