import {loanBoats,berth} from './longSlip.js'
import {nearbyGrove,bulk} from './grove.js'
import {reserveAt} from './reserves.js'
import {mawGap} from './greatBeasts.js'
import {bridgeTime} from './bridgePlan.js'
import {stoppedByChain,checkedAtWarren} from './sluice.js'
import {bridgeBlocked} from './roads.js'
import {caveNear,caveById} from './caves/index.js'
import {hollow,air,cavePoolAt} from './caves/ground.js'
import {current} from './chaudiere.js'
import {bearingIce} from './ice.js'
// A rowing skiff. She has weight: each stroke shoves her along, she carries her
// way between them, and she turns because one oar pulls harder than the other.
// The same water and the same timber stop her on both sides of the wire.
import {district} from './streets.js'
import {townAt,nearbyGround,walkable} from './lakeside.js'
import {siteBlocked,siteById,toWorld} from './sites.js'
import {distance} from './rules.js'
import {berthOf,hull as galleyHull} from './galleys.js'
import {headOf} from './ferries.js'
const {sin,cos,abs,min,max,hypot,exp,atan2,PI}=Math
export function snapper(land,b){
 for(const id in land?.tracks){
  const e=land.tracks[id]
  if(e.kind==='vesksnapper'&&e.hp>0&&(e.tow===b.id&&b.id||distance(e,b)<5))return e
 }
}
// draft: how deep her bark is drawn. needs: the least water she slides over, sitting light.
export const hull={L:4.5,B:1.72,draft:.3,needs:.16}
// Forward of amidships and off to starboard, for the oarsman and a guest.
export const seats=[{u:-.55,v:0},{u:-1.46,v:0}]
export const top=11,fetch=600,drag=.9,scoop=32
export const ownId=p=>'own.'+p.id
export const helmOf=yaw=>[sin(yaw),-cos(yaw)]
export const spotOn=(b,u,v)=>{const s=sin(b.yaw),c=cos(b.yaw);return {x:b.x+s*u+c*v,z:b.z-c*u+s*v}}

// Seven places round her waterline, and what is under each of them.
const rim=[[2.2,0],[1.3,.62],[1.3,-.62],[-.1,.84],[-.1,-.84],[-1.9,.6],[-1.9,-.6]]
const levelAt=(chart,x,z)=>chart.water(x,z)?0:chart.still?.(x,z)??null
const probe={x:0,y:0,z:0}
const REGATTA_SLIPS=[['regatta:1',2.2,17.4],['regatta:2',2.3,23.2]]
function regattaSlip(id){
 const hit=REGATTA_SLIPS.find(o=>o[0]===id);if(!hit)return null
 const s=siteById.get('bathtub-regatta');if(!s)return null
 const at=toWorld(s,hit[1],hit[2]),to=toWorld(s,-2,85)
 return {id,x:at.x,z:at.z,y:0,yaw:atan2(to.x-at.x,at.z-to.z)}
}
function caveBoatSlip(id){
 if(!id?.startsWith?.('cave:'))return null
 const [,cid,bid]=id.split(':'),c=caveById.get(cid),b=c?.boats?.find(o=>o.id===bid)
 return b?{id,x:c.x+b.at[0],z:c.z+b.at[2],y:c.y+b.at[1],yaw:b.yaw||0,cave:c.id}:null
}
function wetAt(chart,land,x,z,level){
 if(abs(x)>49900||abs(z)>21900)return false
 const cc=caveNear(x,z)
 if(cc&&level<cc.y+cc.bounds[4]-.5){
  const h=hollow(x,level,z)
  if(!h)return false
  const pl=cavePoolAt(cc,x,h.lo,z,land)
  return abs(pl-level)<.08&&h.lo<level-hull.needs&&air(x,level+.45,z)>.26
 }
 const town=townAt(chart,x,z)
 if(town){
  if(town.blocked(x,z))return false
  // The boats that lie along the piers are somebody's.
  const q=town.local(x,z)
  for(const o of town.boats)if(abs(o.x-q.x)<.8&&abs(o.z-q.z)<2.1)return false
 }
 const l=levelAt(chart,x,z)
 if(l===null||abs(l-level)>.06||bridgeBlocked(x,z,level,.08,1.45,bridgeTime(land)))return false
 probe.x=x;probe.z=z;probe.y=level+1.45
 return nearbyGround(chart,probe,x,z,land)<level-hull.needs&&!siteBlocked(x,level,z,land?.sites)
}
// How much of her is on something, and which way is off it.
export function aground(chart,land,b){
 const s=sin(b.yaw),c=cos(b.yaw),level=b.y||0;let n=0,nx=0,nz=0,arm=0
 for(const [u,v] of rim){
  const x=b.x+s*u+c*v,z=b.z-c*u+s*v
  if(wetAt(chart,land,x,z,level))continue
  n++;arm+=u
  // Which way is off: wherever round about the place there is water.
  let gx=0,gz=0;for(let k=0;k<8;k++){const i=.42*sin(k*PI/4),j=.42*cos(k*PI/4);if(wetAt(chart,land,x+i,z+j,level)){gx+=i;gz+=j}}
  const g=hypot(gx,gz);if(g>.05){nx+=gx/g;nz+=gz/g}else{const l=hypot(x-b.x,z-b.z)||1;nx-=(x-b.x)/l;nz-=(z-b.z)/l}
 }
 const d=hypot(nx,nz)||1
 return {n,x:nx/d,z:nz/d,arm:n?arm/n:0}
}
export const floats=(chart,land,b)=>!aground(chart,land,b).n

export const launch=(x,z,yaw,y=0)=>({x,z,yaw,y,vx:0,vz:0,w:0,l:0,r:0,beat:0,rate:0,hit:0})
// Scale the pull and its drag together. A boat full of water still
// answers both oars and can always make way into a head sea.
export function rowingPace(s,yaw){
 if(!s?.sea&&!s?.bilge)return 1
 const sea=min(1,max(0,((s.sea||0)-.2)/1.4))
 const follow=cos(yaw-(s.downwind||0))
 const water=(s.bilge||0)*.0017
 return max(.47,1-sea*(.23-.26*follow-.055*follow*follow)-water)
}
// Dry Keel borrows the ordinary strokes and steering. Rest the boat on
// three points of her keel. A low bank is fair, a wall or a tree is not.
export function dryHeight(chart,land,b){
 const h=chart.height(b.x,b.z)
 if(h>9||abs(b.x)>49895||abs(b.z)>21895||townAt(chart,b.x,b.z)||reserveAt(b.x,b.z))return null
 let high=h
 for(const u of [-1.94,1.94]){
  const {x,z}=spotOn(b,u,0),y=chart.height(x,z)
  if(y>h+1.12&&y>.22||siteBlocked(x,max(0,y),z,land.sites)||bridgeBlocked(x,z,max(0,y),.08,1.45,bridgeTime(land)))return null
  high=max(high,y)
 }
 if(high<-.4)return 0
 for(const o of land.builds||[])if(distance(o,b)<4.5)return null
 for(const o of nearbyGrove(chart.source||chart,b.x,b.z,4)){
  if(land.felled?.[o.id]||o.height<.4)continue
  const x=o.x-b.x,z=o.z-b.z,s=sin(b.yaw),c=cos(b.yaw)
  if(hypot(max(0,abs(x*s-z*c)-1.52),x*c+z*s)<.82+bulk(o))return null
 }
 return max(0,high+.3)
}
// One step at the oars. fwd and turn are -1 to 1. env.solid pushes her off other
// hulls and says which way, or nothing.
export function pull(b,input,dt,{chart,land,strong=1,fend=null,sea=null,dry=false,rower=null}){
 const fwd=max(-1,min(1,input.fwd||0)),turn=max(-1,min(1,input.turn||0)),hard=input.rush&&fwd>0
 const [ux,uz]=helmOf(b.yaw),along=b.vx*ux+b.vz*uz
 // What each arm is asked for. Alone, a turn is one oar pulling and the other
 // backing. Under way it is mostly the outside one that does the work.
 const want=f=>{
  let k=fwd<0?fwd*.72:fwd
  k+=f*turn*(abs(fwd)<.1?.78:fwd<0?-.5:.5)
  return max(-.85,min(1,k))
 }
 const ease=1-exp(-dt*7),busy=abs(fwd)>.05||abs(turn)>.05
 b.l+=((busy?want(1):0)-b.l)*ease;b.r+=((busy?want(-1):0)-b.r)*ease
 const work=max(abs(b.l),abs(b.r))
 b.rate+=((busy?(hard?5.3:3.7):0)-b.rate)*(1-exp(-dt*4))
 // The blades are in the water for half of each beat and that is when she moves.
 b.beat+=b.rate*dt
 const bite=max(0,cos(b.beat)),shove=(.38+1.94*bite)*(work>.03?1:0)
 const mean=(b.l+b.r)/2,pace=rowingPace(sea,b.yaw+(mean<0?PI:0))
 const power=(hard?6.9:3.55)*strong*pace,braking=mean*along<0?1.5:1
 const drag=.12+.1*hypot(b.vx,b.vz)/pace
 let ax=ux*mean*power*shove*braking,az=uz*mean*power*shove*braking
 const maw=land?.tracks?.['den:sedgemaw/0']
 if(maw?.hp&&distance(maw,b)<8){
  const overlap=2.95-mawGap(maw,b)
  if(overlap>0){
   const r=max(.01,distance(maw,b)),x=(b.x-maw.x)/r,z=(b.z-maw.z)/r
   const push=min(34,21*overlap-6*min(0,b.vx*x+b.vz*z))
   ax+=x*push;az+=z*push
  }
 }
 const shell=snapper(land,b)
 if(shell?.hp&&shell.meeting&&distance(shell,b)<2.7){
  const k=6*(2.7-distance(shell,b))
  ax+=(b.x-shell.x)*k;az+=(b.z-shell.z)*k
 }
 if(shell?.hp&&shell.tow===b.id&&b.id){
  const dx=shell.x-b.x,dz=shell.z-b.z,k=min(2.4,5/max(.1,hypot(dx,dz)))
  ax+=dx*k-b.vx*.75;az+=dz*k-b.vz*.75
 }
 b.vx+=(ax-b.vx*drag)*dt;b.vz+=(az-b.vz*drag)*dt
 // A keel. Little of the old heading survives a turn, but some of it does.
 const [a,c]=helmOf(b.yaw),fore=b.vx*a+b.vz*c,sx=b.vx-a*fore,sz=b.vz-c*fore,keep=exp(-dt*2.3)
 b.vx=a*fore+sx*keep;b.vz=c*fore+sz*keep
 const twist=(b.l-b.r)*(1.02+.1*min(6,abs(fore)))*(.5+1.6*bite)*(hard?1.12:1)
 b.w+=(twist-b.w*1.75)*dt
 b.hit=max(0,b.hit-dt*3)
 glide(b,dt,chart,land,fend,!b.y&&current(b.x,b.z),dry,rower)
 return b
}
// Carries her on, along whatever she comes up against.
export function glide(b,dt,chart,land,fend,flow=null,dry=false,rower=null){
 if(dry){
  const scale=min(1,4.4/(hypot(b.vx,b.vz)||1))
  b.vx*=scale;b.vz*=scale
  const q={x:b.x+b.vx*dt,z:b.z+b.vz*dt,yaw:b.yaw+b.w*dt}
  const y=dryHeight(chart,land,q)
  if(y===null||y>b.y+.68||stoppedByChain(land,b,q,hull)){
   b.hit=.3;b.vx=b.vz=0
   return
  }
  if(y||b.y){
   if(fend?.(q)){b.vx=b.vz=0;return}
   Object.assign(b,q,{y})
   return
  }
 }
 // The edge of the ice stops her. Caught in it, she is shoved over it by hand.
 const iced=!b.y&&bearingIce(chart,b.x,b.z)
 if(iced){const v=hypot(b.vx,b.vz),k=v>drag?drag/v:1;b.vx*=k;b.vz*=k;flow=null}
 else if(!b.y&&bearingIce(chart,b.x+b.vx*dt+2.2*Math.sign(b.vx*sin(b.yaw)-b.vz*cos(b.yaw))*sin(b.yaw),b.z+b.vz*dt-2.2*Math.sign(b.vx*sin(b.yaw)-b.vz*cos(b.yaw))*cos(b.yaw))){b.hit=max(b.hit,min(1,hypot(b.vx,b.vz)/4));b.vx=b.vz=0;flow=null}
 let vx=b.vx,vz=b.vz
 if(flow){
  vx+=flow.x;vz+=flow.z
  const share=top/max(top,hypot(vx,vz));vx*=share;vz*=share
 }
 const was=aground(chart,land,b),q={x:b.x+vx*dt,z:b.z+vz*dt,yaw:b.yaw+b.w*dt,y:b.y}
 if(rower&&checkedAtWarren(rower,b,q,hull)){b.vx=-1.6;b.yaw=q.yaw;return}
 if(stoppedByChain(land,b,q,hull)){b.vx=b.vz=0;b.yaw=q.yaw;return}
 const at=aground(chart,land,q)
 if(at.n<=was.n&&(!at.n||at.n<was.n||hypot(b.vx,b.vz)>.01))Object.assign(b,q)
 if(at.n&&at.n>=was.n){
  const into=b.vx*at.x+b.vz*at.z
  if(into<0){
   b.hit=max(b.hit,min(1,-into/4))
   b.vx-=at.x*into*1.22;b.vz-=at.z*into*1.22
   // She comes round away from what her bow has found.
   const [ux,uz]=helmOf(b.yaw),side=(at.z*ux-at.x*uz)*Math.sign(at.arm||1)
   b.w+=side*min(1.1,-into*.4)
   b.vx*=.985;b.vz*=.985
  }
  if(at.n>was.n){
   // Slide: either half of the step on its own, then the turn by itself.
   const t={x:b.x+b.vx*dt,z:b.z+b.vz*dt,yaw:b.yaw,y:b.y}
   if(aground(chart,land,t).n<=was.n){b.x=t.x;b.z=t.z}
   else for(const [i,j] of [[b.vx,0],[0,b.vz]]){const s={x:b.x+i*dt,z:b.z+j*dt,yaw:b.yaw,y:b.y};if(aground(chart,land,s).n<=was.n){b.x=s.x;b.z=s.z;break}}
   const r={x:b.x,z:b.z,yaw:b.yaw+b.w*dt,y:b.y}
   if(aground(chart,land,r).n<=was.n)b.yaw=r.yaw;else b.w*=-.3
  }
 }
 // On something already: whatever way is off it, a little at a time.
 if(was.n&&was.n<7){const s={x:b.x+was.x*dt*.8,z:b.z+was.z*dt*.8,yaw:b.yaw,y:b.y};if(aground(chart,land,s).n<=was.n){b.x=s.x;b.z=s.z}}
 const off=fend?.(b)
 if(off){
  const s={x:b.x+off.x,z:b.z+off.z,yaw:b.yaw,y:b.y};if(aground(chart,land,s).n<=max(1,was.n)){b.x=s.x;b.z=s.z}
  const d=hypot(off.x,off.z)||1,into=((b.vx-(off.vx||0))*off.x+(b.vz-(off.vz||0))*off.z)/d
  if(into<0){b.hit=max(b.hit,min(1,-into/4));b.vx-=off.x/d*into*1.2;b.vz-=off.z/d*into*1.2}
 }
 b.yaw=atan2(sin(b.yaw),cos(b.yaw))
}

// Clear of the paddle galley lying across the head of the pier.
function hitsGalley(berth,x,z,pad=2){
 if(!berth)return false
 const dx=x-berth.x,dz=z-berth.z,s=sin(berth.yaw),c=cos(berth.yaw)
 return abs(dx*s-dz*c)<galleyHull.L/2+pad&&abs(dx*c+dz*s)<galleyHull.W/2+pad
}
function laneClear(chart,lake,berth,b,far=38){
 const [ux,uz]=helmOf(b.yaw)
 for(let d=0;d<=far;d+=2.2){
  const x=b.x+ux*d,z=b.z+uz*d
  if(hitsGalley(berth,x,z,2))return false
  if(!floats(chart,lake,{x,z,yaw:b.yaw,y:0}))return false
 }
 return true
}
// Every town keeps one at its pier for whoever needs it, tied up with a clear
// lane out past the paddle galley's berth and everybody else's boat.
const slips=new WeakMap()
export function slipOf(chart,id){
 if(loanBoats.includes(id)){
  const [key,x,z,a]=berth(id),s=siteById.get(key)
  return {id,...toWorld(s,x,z),yaw:a-s.yaw,y:0}
 }
 if(id?.startsWith?.('cave:'))return caveBoatSlip(id)
 if(id?.startsWith?.('regatta:'))return regattaSlip(id)
 const base=chart.source||chart;let m=slips.get(base);if(!m)slips.set(base,m=new Map());if(m.has(id))return m.get(id)
 const port=chart.ports.find(p=>p.id===id);let slip=null
 if(port){
  const D=district(base,port),lake={builds:[]},a=D.world(0,0),o=D.world(0,1),yaw=atan2(o.x-a.x,a.z-o.z)
  const berth=berthOf(base,id),head=headOf(base,id)
  const piers=[...D.piers].filter(p=>p.end===p.y&&p.y<1.4&&p.w>3).sort((a,b)=>abs(a.x)-abs(b.x)||b.front-a.front)
  // Prefer the main pier's port side with an open lane past any berthed galley.
  open:for(const pier of piers){
   const sides=!pier.x?[-1]:[-1,1]
   for(const spread of [0,.35,.55,.72,.9,1.08,1.22]){
    const halfX=max(...rim.map(([u,v])=>abs(u)*sin(spread)+abs(v)*cos(spread)))
    for(const f of sides){
     const aim=atan2(sin(yaw-f*spread),cos(yaw-f*spread))
     for(let z=pier.front-3.5;z>=pier.back+2.2;z-=.9){
      const x=pier.x+f*(pier.w/2+halfX+.22)
      if(D.boats.some(b=>abs(b.x-x)<2.3&&abs(b.z-z)<4.6))continue
      const at=D.world(x,z),b={id,x:at.x,z:at.z,yaw:aim,y:0,pier,side:f}
      if(head&&hypot(head.x-b.x,head.z-b.z)<=5)continue
      if(!laneClear(chart,lake,berth,b,38))continue
      if((spread<.8?[0,1]:[0]).some(dz=>{const st=D.world(pier.x+f*(pier.w/2-.6),z+dz);return !reachable(b,{...st,y:D.ground(st.x,st.z)})}))continue
      const out=landing(chart,lake,b,aim+f*PI/2)
      if(!out||out.y<=.9)continue
      slip=b;break open
     }
    }
   }
  }
  const own=!slip&&D.slip&&D.piers.find(p=>!p.x&&p.front>=D.slip.z&&p.back<=D.slip.z)
  if(own){const x=D.slip.side*(own.w/2+hull.B/2+.22),at=D.world(x,D.slip.z),b={x:at.x,z:at.z,yaw,y:0};if(floats(chart,lake,b))slip={...b,id,pier:own,side:D.slip.side}}
  find:for(const near of slip?[]:[6.6,4.6])for(const pier of piers)for(let z=pier.front-4;z>pier.back+3;z-=.8)for(const f of [-1,1]){
   const x=pier.x+f*(pier.w/2+hull.B/2+.28)
   // Clear of the paddle galley's berth, and of everybody else's boat.
   if(D.boats.some(b=>abs(b.x-x)<2.3&&abs(b.z-z)<near))continue
   const at=D.world(x,z),b={x:at.x,z:at.z,yaw,y:0}
   if(!floats(chart,lake,b))continue
   const wide=D.world(x+f*2.6,z);if(!floats(chart,lake,{...b,x:wide.x,z:wide.z}))continue
   slip={id,x:at.x,z:at.z,yaw,y:0,pier,side:f};break find
  }
 }
 m.set(id,slip);return slip
}
// Where a skiff lies now: wherever somebody left her, or at home.
export const whereIs=(chart,land,id)=>land.damageAtSea?.['r'+id]?.sunk!=null?null:land.skiffs?.[id]||slipOf(chart,id)
export function near(chart,land,q,range){
 const out=[],seen=new Set(),add=(id,s)=>{if(!s||seen.has(id)||land.damageAtSea?.['r'+id]?.sunk!=null)return;seen.add(id);const d=distance(s,q);if(d<range)out.push({id,s,d})}
 for(const id in land.skiffs||{})add(id,land.skiffs[id])
 const port=chart.nearest(q.x,q.z);if(port&&!seen.has(port.id))add(port.id,slipOf(chart,port.id))
 const cc=caveNear(q.x,q.z);if(cc)for(const b of cc.boats||[]){const id='cave:'+cc.id+':'+b.id;if(!seen.has(id))add(id,caveBoatSlip(id))}
 const reg=siteById.get('bathtub-regatta');if(reg&&distance(reg,q)<range+40)for(const [id] of REGATTA_SLIPS)if(!seen.has(id))add(id,regattaSlip(id))
 return out.sort((a,b)=>a.d-b.d)
}
// Within a step of her side, from a pier, a beach or the water.
export function reachable(s,q){
 const dx=q.x-s.x,dz=q.z-s.z,a=sin(s.yaw),b=-cos(s.yaw),u=dx*a+dz*b,v=dz*a-dx*b,y=q.y-(s.y||0)
 return max(0,abs(u)-hull.L/2)+max(0,abs(v)-hull.B/2)<1.9&&y<2.6&&y>-1.4
}
// Somewhere to put a foot: the way they are looking first, planks before mud.
export function landing(chart,land,b,yaw){
 const q={x:b.x,z:b.z,y:(b.y||0)+.75,swim:false,depth:0,...(b.cave?{cave:b.cave}:{})};let best=null
 for(let r=1.1;r<=3.9;r+=.4)for(let k=0;k<24;k++){
  const a=k*PI/12,at=spotOn(b,0,0),x=at.x+r*sin(a),z=at.z-r*cos(a),v=abs((x-b.x)*cos(b.yaw)+(z-b.z)*sin(b.yaw)),u=abs((x-b.x)*sin(b.yaw)-(z-b.z)*cos(b.yaw))
  if(v<hull.B/2+.15&&u<hull.L/2+.1)continue
  if(max(0,u-hull.L/2)+max(0,v-hull.B/2)>1.75)continue
  const s={...q};if(!walkable(chart,s,x,z,land)||s.swim)continue
  const y=s.y-(b.y||0);if(y<-.34||y>1.62)continue
  const score=2*cos(a-yaw)-r*.35+(y>0?1:0)+(y>1?.4:0)
  if(!best||score>best.score)best={x,y:s.y,z,score}
 }
 return best
}
// Water enough off this shore to put a boat in, out in front of somebody.
export function shallows(chart,land,q){
 for(const r of [3,3.8,4.8,6])for(const t of [0,.4,-.4,.8,-.8]){
  const a=q.yaw+t,b={x:q.x+r*sin(a),z:q.z-r*cos(a),yaw:q.yaw,y:0},l=levelAt(chart,b.x,b.z)
  if(l===null||abs(l-q.y)>1.7)continue
  b.y=l
  // Face the water the paddler chose. Launch broadside only when the stern would ground.
  for(const turn of [0,PI/2,-PI/2]){const s={...b,yaw:atan2(sin(q.yaw+turn),cos(q.yaw+turn))};if(floats(chart,land,s))return s}
 }
 return null
}
