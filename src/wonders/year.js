import {sides,iron,brass} from '../portsMason.js'
import {oval} from './goose.js'

const {cos,sin,atan2}=Math
const black=0x221f1a,tin=0xa7a99f,brick=0x853927
export function evaporator(kit,pr){
 const b=kit.b.at(pr.x,kit.ground(pr.x,pr.z),pr.z,pr.a||0)
 b.box('plain',black,0,-.24,0,2.25,1.03,1.04)
 for(const f of sides){
  for(let i=0;i<6;i++)for(let j=0;j<5;j++){
   const c=[brick,0xa14829,0x6a3429,0x92452b][(i+j*3)%4]
   b.box('plain',c,(i-2.5)*.389,j*.165-.05,.504*f,.381,.155,.117)
  }
  b.box('plain',tin,0,.82,f*.548,2.43,.29,.038)
  b.box('plain',tin,1.18*f,.82,0,.049,.29,1.13)
  b.box('plain',iron,0,.974,f*.553,2.46,.041,.055)
 }
 b.box('plain',0xb65b13,0,.88,0,2.31,.036,1.07)
 for(let i=0;i<4;i++)b.box('plain',tin,(i-1.5)*.431,.885,0,.02,.087,.92)
 for(let i=0;i<35;i++){
  const x=.88*sin(i*9),z=.41*cos(i*3.1)
  b.facets('plain',i%2?0xf9d687:0xe9ae51,x,.89,z,.046,.034,.033,6)
 }
 b.box('plain',iron,-.96,.93,0,.45,.27,1.09)
 b.round('plain',black,-.96,1,0,.225,2.47,.178,14)
 for(const y of [1.25,2.31,3.37])b.round('plain',iron,-.96,y,0,.25-.015*y,.068,.25-.015*y,14)
 b.round('plain',black,-.96,3.46,0,.182,.012)
 b.box('plain',iron,1.134,.044,0,.094,.54,.84)
 b.box('fire',0xff6319,1.19,.123,0,.04,.34,.72)
 for(let i=-3;i<4;i++)b.box('plain',black,1.23,.111,i*.098,.052,.372,.048)
 b.box('plain',iron,1.17,.458,0,.107,.101,.84)
 b.tube('plain',brass,[[.78,.81,.53],[.78,.81,.88],[.78,.72,.88]],.043)
 b.box('plain',brick,.78,.92,.71,.24,.035,.047)
 b.round('plain',tin,.78,-.05,.88,.16,.37,.228)
 b.round('plain',0x974108,.78,.322,.88,.192,.012)
 b.effect('smoke',-.96,3.48,0,.34,.03)
 for(const x of [-.43,.27,.77])b.effect('smoke',x,.91,.17*sin(8*x),.26,.02)
 b.effect('spark',1.23,.24,0,.14,.42)
}

function goose(b){
 oval(b,0x776550,0,0,0,.122,.111,.36)
 oval(b,0xefebdc,0,-.036,.18,.102,.083,.206)
 b.tube('plain',black,[[0,0,-.21],[0,.073,-.36],[0,.11,-.63]],.047,7)
 oval(b,black,0,.116,-.654,.065,.068,.095)
 for(const f of sides){
  oval(b,0xf5ead4,f*.047,.099,-.653,.023,.039,.049)
  b.beam('plain',black,[0,0,.22],[.086*f,.01,.452],.06)
 }
 b.beam('plain',black,[0,.106,-.7],[0,.093,-.822],.049)
}
// One pair of wings for each bird. The two flights beat a little out
// of time. All the feathers in each flight share one moving batch.
function wings(b){
 for(const f of sides){
  const edge=(x,z)=>[x*f,x*.69,z]
  function panel(c,...corners){
   b.face('plain',c,...corners)
   b.face('plain',c,...corners.reverse())
  }
  panel(0x634f40,edge(.055,-.18),edge(.59,-.24),edge(.68,.09),edge(.07,.21))
  panel(0x483d33,edge(.57,-.24),edge(.84,-.13),edge(.94,.17),edge(.58,.106))
  for(let i=0;i<6;i++){
   const x=.56+.047*i,z=.024-.041*i
   panel(black,edge(x,z),edge(x+.055,z-.02),edge(x+.27,z+.267),edge(x+.218,z+.29))
  }
 }
}
export function skein(kit,pr){
 const part=kit.moving||kit.part
 const birds=(b,row,draw)=>{
  for(let i=-5;i<=6;i++){
   if(row!=null&&row!==(i+6)%2)continue
   const j=Math.abs(i)
   draw(b.at(i*2.34,0,j*1.88+.22*sin(i)))
  }
 }
 const flock=part(b=>birds(b,null,goose))
 const flights=[0,1].map(i=>part(b=>birds(b,i,wings)))
 const before=kit.turn
 kit.turn=env=>{
  before?.(env)
  const t=env.g.w.time,a=t*.157,x=96*sin(a),z=69*cos(a)-4
  const yaw=atan2(-96*cos(a),69*sin(a)),height=24+5*sin(a+.7)
  for(const o of [flock,...flights]){
   o.position.set(pr.x+x,height-kit.site.y,pr.z+z)
   o.rotation.y=yaw
  }
  for(const [i,o] of flights.entries()){
   const beat=sin(t*20+1.5*i),power=.5+.5*cos(t*1.55+i)
   const lift=.18+.8*power*beat
   o.scale.y=Math.abs(lift)<.016?.016:lift
  }
 }
}
