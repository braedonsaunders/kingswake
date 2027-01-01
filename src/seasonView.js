import {coldSnap,frostLine} from '../shared/winter.js'
import {stillAir} from './webgpu/stillAir.js'
import {autumn} from './woodlandColour.js'
import {slope,tooth,slates,trail,wheels,ragged,flakes,whiten} from './webgpu/roofSnow.js'
import {winter,plainly,vouched} from './webgpu/lightPlain.js'
import {anchored,localDrift} from './webgpu/land.js'
import {packedSnow} from './webgpu/landSnow.js'
import {Fn,transformNormal,vec4,uv,positionPrevious,attribute,uniform,vec3,mix,smoothstep,normalWorldGeometry} from 'three/tsl'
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
export const dateOn=w=>w.lakeYear!==undefined?'Preview  ·  '+dateLine(w):[dateLine(w),frostLine(w)].filter(Boolean).join('  ·  ')
export function seasonView(w){
 if(!w)return
 const t=Math.floor(w.time/10)
 if(sample===t&&w.yearStart===offset)return
 sample=t;offset=w.yearStart
 stillAir.value=coldSnap(w)?1:0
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
 const ice=tooth(coord)
 let dust=slope(face,frost.z)
 if(roof)dust=smoothstep(.055,.43,face.y).mul(smoothstep(.015,.52,frost.z))
 if(kind==='slate')dust=Fn(()=>slates({face,coord,cloth:uv(),snow:frost.z}))().toVar()
 if(kind==='boardwood')dust=dust.mul(trail(coord))
 if(kind==='bridge')dust=dust.mul(wheels(coord))
 if(kind==='deck')dust=dust.mul(.78)
 if(street||cap)dust=ragged(face,frost.z,kind==='stone').toVar()
 m.kw={...base,key:(base.key||'')+(grass?' grass':' roof ')+kind,tint:args=>{
  const c=base.tint?base.tint(args):args.colour
  if(grass){
   const straw=c.dot(vec3(.39,.5,.11)).mul(vec3(1.52,1.03,.52))
   const winter=mix(straw,vec3(.61,.66,.7),face.y.abs().mul(.26).add(.09))
   return mix(mix(c,straw,frost.x.mul(.7).add(frost.y.mul(.65)).min(1)),winter,frost.z)
  }
  let flake=flakes(c)
  if(kind==='pave'||kind==='boardwood'||kind==='bridge'){
   const {near,origin}=anchored(args.at)
   flake=flake.mul(packedSnow(near.xz,origin.xz).mul(.46).oneMinus())
  }
  return whiten(c,flake,dust)
 }}
 if(!base.place&&(roof||cap))m.kw.stance='under snow '+(roof?kind||'roof':kind)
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
 // A ship brings the snowy deck of the yard and gets her own on top.
 const again=kind==='deck'&&!!base.tint,known=vouched(base)&&(!base.tint||again||kind==='bridge')
 if(!grass)m.kw.bump=args=>mix(base.bump?base.bump(args):args.normal,face,dust.mul(.67)).normalize()
 // Bark, bare rock, lime and canvas all use the ordinary slope above.
 // The material already carries its grain and normal in the shared surface.
 const lies={oak:1,log:1,deck:2,granite:2,bark:2,rock:2,lime:2,canvas:2,slate:3,pave:4,boardwood:5,bridge:6}[kind]||(!kind&&!grass&&!roof?2:0)
 if(known&&lies)plainly(m.kw,{snow:again?7:lies,snowy:kind==='deck'?.78:1},m.kw.tint,m.kw.bump)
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
