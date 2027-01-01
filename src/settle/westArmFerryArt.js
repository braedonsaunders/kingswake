// The slipways are part of the bank. Keep everything afloat out of the
// static collision bake, including the hinged ends and both capstan shafts.
import {
 FERRY_ID,FERRY_ORIGIN_X,FERRY_DECK_Y,FERRY_WEST_SHORE_X,FERRY_WEST_SHORE_Y,
 FERRY_WEST_FLAT_X,FERRY_WEST_LIP_X,FERRY_EAST_SHORE_X,FERRY_EAST_SHORE_Y,
 FERRY_EAST_FLAT_X,FERRY_EAST_LIP_X,FERRY_SLIP_HALF_Z,
 FERRY_HALF_L as L,FERRY_HALF_B as B,FERRY_RAMP_LEN as R,FERRY_RAMP_HALF_Z as W,
 westArmFerryPose,barTurn,spindleZ
} from '../../shared/westArmFerry.js'
import {yardPool} from './yard.js'
import {sides,tau} from '../portsMason.js'
import {log,grey,peeled} from '../backwoods.js'
import {fittings} from '../peoples/fittings.js'

const {cos,sin,ceil,abs}=Math
const tar=0x473126,oak=0x845a39,hemp=0xba9055,light=0xd2ad6a
const local=x=>x-FERRY_ORIGIN_X
const ropeZ=-2.99
const banks=[
 [local(FERRY_WEST_SHORE_X),FERRY_WEST_SHORE_Y-FERRY_DECK_Y,local(FERRY_WEST_FLAT_X),local(FERRY_WEST_LIP_X)],
 [local(FERRY_EAST_SHORE_X),FERRY_EAST_SHORE_Y-FERRY_DECK_Y,local(FERRY_EAST_FLAT_X),local(FERRY_EAST_LIP_X)]
]
function bind(m,x,y,z,r,n=4){
 const pts=[]
 for(let j=0;j<=n*10;j++)pts.push([x+r*cos(j*tau/10),y+.0048*j,z+r*sin(j*tau/10)])
 m.tube('oak',hemp,pts,.026,5)
}
function piles(m,x,y,z){
 log(m,[x,-2.45,z],[x,y,z],.18,{tint:grey[3],top:.155})
 bind(m,x,y-.36,z,.175)
}
function boards(m,x,u,y,v,w){
 const n=ceil(abs(u-x)/.37)
 for(let i=0;i<n;i++){
  const a=(i+.5)/n
  m.box('oak',i%7===0?grey[0]:peeled[i%4],x+(u-x)*a,y+(v-y)*a-.17,0,abs(u-x)/n-.005,.17,2*w,.73+(i%5)*.043)
 }
}
export function distantWestArmFerry(b,s){
 if(s.id!==FERRY_ID)return
 const m=b.at(0,FERRY_DECK_Y-s.y,0)
 for(const [shore,h,flat,lip] of banks){
  m.beam('oak',oak,[shore,h-.33,0],[flat,-.33,0],.64,FERRY_SLIP_HALF_Z*2)
  m.box('oak',tar,(flat+lip)/2,-.69,0,abs(lip-flat),.69,FERRY_SLIP_HALF_Z*2)
 }
}
export function slipways({b,site,ground}){
 // Fieldstone at the head of the slip keeps carts out of the mud.
 const bed=(i,j)=>{
  const x=2.82-.61*i+(i===8?.28*sin(14*j):0),z=.64*(j-5)
  return [x,ground(x,z)+.044,z]
 }
 for(let i=0;i<8;i++)for(let j=0;j<10;j++){
  if(i>5&&abs(j-4.5)>10-i)continue
  b.face('pave',0x958675,bed(i,j),bed(i+1,j),bed(i+1,j+1),bed(i,j+1))
 }
 // Damp patch where the wet warp is laid out to dry.
 const pool=yardPool(ground,-2.58,9.47,1.56,3,.13)
 const {position,color}=pool.attributes
 for(let i=0;i<pool.index.count;i+=3){
  const a=pool.index.getX(i),c=pool.index.getX(i+1),d=pool.index.getX(i+2)
  const point=j=>[position.getX(j),position.getY(j)-.032,position.getZ(j)]
  if(color.getW(a)+color.getW(c)+color.getW(d)>.67)b.face('rock',0x463a30,point(a),point(c),point(d))
 }
 pool.dispose()
 const m=b.at(0,FERRY_DECK_Y-site.y,0),D=FERRY_SLIP_HALF_Z
 for(const [shore,h,flat,lip] of banks){
  boards(m,shore,flat,h,0,D)
  boards(m,flat,lip,0,0,D)
  const dx=(lip-flat)/3
  for(const f of sides){
   const z=f*(D+.065)
   for(let i=0;i<4;i++){
    const x=flat+i*dx
    piles(m,x,i===3?1.61:.96,z)
    if(i!==3){
     m.cord([[x,.79,z],[x+dx/2,.61,z],[x+dx,.79,z]],.044,hemp,6)
     m.beam('oak',tar,[x,-1.1,z],[x+dx,-.21,z],.23)
    }
   }
   for(let i=0;i<4;i++)log(m,[flat,-.29-i*.29,f*(D-.24)],[lip,-.29-i*.29,f*(D-.24)],.158,{tint:grey[i]})
   m.beam('oak',tar,[shore,h-.28,f*(D-.34)],[flat,-.28,f*(D-.34)],.36)
   piles(m,shore,h+1,z)
   m.beam('oak',grey[0],[shore,h+.88,z],[flat,.88,z],.14)
  }
  const x=flat+dx*.82
  m.facets('oak',oak,x,-.24,ropeZ,.24,1.51,.23,11)
  bind(m,x,.46,ropeZ,.26,7)
  m.box('oak',tar,x,1.23,ropeZ,.61,.14,.54)
  m.facets('oak',light,x,1.37,ropeZ,.082,.09,.075,7)
  m.box('oak',oak,lip,1.53,D-.22,.19,.16,1.11)
  fittings('human').candle(m,lip,1.55,D-.65,3.6,1.23)
  m.put('coil',flat,0,2.4,.34,1.21)
 }
 // A thick laid line through the rollers. A second, lighter strand catches
 // the sun on each turn, without a material or a texture of its own.
 const [a,e]=banks.map(([, ,x,u])=>x+(u-x)*.82)
 m.cord([[a,.71,ropeZ],[e,.71,ropeZ]],.078,hemp,9)
 const pts=[]
 for(let i=0;i<=1600;i++){
  const t=i/1600,q=213*tau*t
  pts.push([a+(e-a)*t,.71+.073*sin(q),ropeZ+.073*cos(q)])
 }
 m.cord(pts,.018,light,3)
}

function raft(m){
 // Whole cedar stems under the transverse sleepers, with the end grain
 // exposed on both bows.
 for(let i=0;i<12;i++){
  const z=(i-5.5)*.49
  log(m,[-L+.09,-.57,z],[L-.09,-.57,z],.248,{tint:grey[i%4],sides:10})
 }
 for(let i=-3;i<=3;i++)m.box('oak',tar,i*1.99,-.38,0,.24,.22,2*B+.12)
 boards(m,-L,L,0,0,B)
 for(const f of sides){
  const z=f*(B-.16)
  m.box('oak',tar,0,0,z,2*L,.19,.25)
  for(let i=-3;i<=3;i++){
   const x=i*1.96
   log(m,[x,-.44,z],[x,1.13,z],.117,{tint:oak})
   bind(m,x,.08,z,.135,5)
   bind(m,x,.82,z,.134,3)
   if(i<3)m.tube('oak',hemp,[[x,.56,z],[x+.98,.41,z],[x+1.96,.56,z]],.034,5)
  }
  m.box('oak',grey[0],0,.96,z,12.3,.12,.2)
  const x=f*(L-.4)
  for(const g of sides){
   const u=g*(W+.21)
   m.box('oak',oak,x,-.22,u,.23,2.96,.24)
   m.beam('oak',tar,[x-f*1.19,.15,u],[x,2.34,u],.17)
   m.beam('oak',peeled[1],[x,1.79,u],[x,2.58,u-g*.84],.13)
   bind(m,x,2.31,u,.18,4)
   m.tube('oak',hemp,[[x,2.5,u],[x-.62*f,1.63,u],[x-1.45*f,.91,u]],.042,6)
  }
  m.box('oak',tar,x,2.52,0,.3,.23,W*2+1.13)
  for(let i=0;i<7;i++)m.box('oak',i%2?0xb78047:0x773321,x+f*.17,2.55,(i-3)*.16,.04,.14,.115)
  m.box('oak',0x3a261c,x,2.1,.01,.34,.42,.37)
  m.box('oak',0xffc471,x,2.14,.01,.36,.26,.32,1.45)
  for(const g of sides)m.box('oak',tar,x,2.1,.01+g*.166,.4,.4,.046)
 }
 // Rope fenders on the outside of the rail.
 for(const f of sides)for(const x of [-4.1,-1.6,1.6,4.1]){
  m.tube('oak',hemp,[[x,.97,f*(B-.2)],[x,1.04,f*B],[x,.03,f*(B+.18)]],.036,5)
  m.facets('oak',tar,x,-.33,f*(B+.18),.16,.49,.15,9)
  bind(m,x,-.35,f*(B+.18),.16,10)
 }
 m.box('oak',tar,0,0,-1.88,1.19,.16,2.19)
 for(const f of sides)m.box('oak',peeled[3],f*.52,.16,-1.86,.12,.075,2.11)
}

function drum(m,bar){
 const r=bar?.31:.42
 m.facets('oak',oak,0,.14,0,r,.97,r,14)
 for(const y of [.28,.93])m.facets('oak',tar,0,y,0,r+.082,.12,r+.082,14)
 if(bar){
  m.box('oak',peeled[0],0,.845,0,3.16,.113,.14)
  for(const f of sides){
   const wrap=Array.from({length:51},(_,i)=>[f*(.96+.007*i),.901+.088*sin(i*tau/6),.088*cos(i*tau/6)])
   m.tube('oak',hemp,wrap,.022,5)
  }
 }else bind(m,0,.43,0,.427,9)
 for(let i=0;i<16;i++)m.at(0,.22,0,i*tau/16).box('oak',peeled[2],0,0,.61,.113,.14,.26)
 m.facets('oak',peeled[1],0,1.1,0,.18,.1,.14,8)
}
export function launch(kit){
 const deck=kit.part(raft),child=(fn,x,z)=>{
  const part=kit.part(fn,x,0,z)
  deck.add(part)
  part.userData.moves=true
  return part
 }
 deck.userData.moves=true
 const crank=child(m=>drum(m,true),0,spindleZ)
 const roller=child(m=>drum(m,false),0,ropeZ+.42)
 const [west,east]=sides.map(f=>child(m=>{
  boards(m,0,f*R,0,0,W)
  for(const g of sides)m.box('oak',tar,f*R/2,0,g*(W-.06),R,.094,.12)
  m.box('oak',grey[3],f*(R-.1),-.18,0,.22,.2,2*W)
 },f*L,0))
 kit.turn=({t,g})=>{
  const p=westArmFerryPose(g.w?.time??t)
  deck.position.set(local(p.x),FERRY_DECK_Y+p.y-kit.site.y,0)
  deck.rotation.set(p.pitch,0,p.roll,'YXZ')
  west.rotation.z=-(1-p.westRamp)*.66
  east.rotation.z=(1-p.eastRamp)*.66
  crank.rotation.y=barTurn(p)
  roller.rotation.y=p.sheaveAngle
 }
 kit.turn({t:600,g:kit.g})
}
