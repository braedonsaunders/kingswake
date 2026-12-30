// Two-player handshake helpers shared by server and client.
// Any two nearby players may pair without a clan; a resident is always the
// fallback, and nobody waits longer than ten seconds.
import {siteById,markAt} from './sites.js'
import {available} from './wonders.js'

const {hypot,ceil,max,min,sin,cos,atan2,floor,PI}=Math
export const MAX_PAIR_WAIT=10

// Shared geometry and smooth extrapolation for the High Trestle pump handcar.
// Both riders, any third spectator, and the solo resident share the exact same
// car position, wheel spin, walking-beam rock, and brake state.
export const TRESTLE_Z0=2.5
export const TRESTLE_LEN=60
export const TRESTLE_RISE=2.6
export const TRESTLE_RAIL_Y=.62
export const TRESTLE_DECK_H=.66
export const HANDCAR_SPAN=1.02
export const HANDCAR_GRADE=-.78
export const HANDCAR_PITCH=atan2(TRESTLE_RISE,TRESTLE_LEN)

export function handcarPos(car,time){
 if(!car){
  return {
   u:0,v:0,p:0,beam:0,brake:0,sync:0,peak:0,active:false,
   z:TRESTLE_Z0,railY:TRESTLE_RAIL_Y,deckY:TRESTLE_RAIL_Y+TRESTLE_DECK_H,
   pitch:HANDCAR_PITCH,wheelAngle:0
  }
 }
 const dt=min(.25,max(0,(time??car.at??0)-(car.at??time??0)))
 let v=car.v||0
 const brake=car.b?1:0
 if(dt>0){
  let a=HANDCAR_GRADE-v*.16
  if(brake){
   const dec=8.5*dt
   if(Math.abs(v)<=dec){v=0;a=0}
   else v-=Math.sign(v)*dec
  }
  v=max(-8.5,min(11.5,v+a*dt))
 }
 const u0=car.u||0
 const u=min(1,max(0,u0+((car.v||0)+v)*.5*dt/TRESTLE_LEN))
 if((u<=0&&v<0)||(u>=1&&v>0))v=0
 // Smooth walking-beam angle: tracks server phase p plus subtle crank roll when coasting.
 const p=(car.p||0)+(car.b?0:v*dt*.35)
 const beam=sin(p)*.46
 const dist=u*TRESTLE_LEN
 const railY=TRESTLE_RAIL_Y+u*TRESTLE_RISE
 return {
  u,v,p,beam,brake,sync:car.sync||0,peak:car.peak?1:0,
  active:!!(car.pair||car.solo),
  z:TRESTLE_Z0+dist,
  railY,
  deckY:railY+TRESTLE_DECK_H,
  pitch:HANDCAR_PITCH,
  wheelAngle:dist/.34
 }
}

// Site-local rider stand position on the moving handcar deck.
// Role 0 stands at the stern facing +z (forward down the trestle and across at role 1).
// Role 1 stands at the bow facing -z (opposite role 0 across the walking beam).
export function handcarRiderLocal(car,time,role=0){
 const c=handcarPos(car,time)
 const side=role?1:-1
 const dz=side*HANDCAR_SPAN
 const yOff=dz*sin(HANDCAR_PITCH)
 return {
  x:0,
  y:c.deckY+yOff,
  z:c.z+dz*cos(HANDCAR_PITCH),
  localYaw:role?PI:0,
  beam:c.beam,
  brake:c.brake,
  u:c.u,
  v:c.v,
  sync:c.sync,
  peak:c.peak
 }
}

// Shared geometry and smooth interpolation for the Fallen Pine crosscut saw.
// Role 0 stands at x = -SAW_SPAN facing +x; Role 1 stands at x = +SAW_SPAN facing -x.
export const SAW_SPAN=1.32
export const SAW_STROKE=.20

export function sawPos(st,time){
 if(!st){
  return {c:0,x:0,sync:0,split:0,active:false,handleY:1.21}
 }
 const dt=min(.35,max(0,(time??st.at??0)-(st.at??time??0)))
 const k=1-Math.exp(-dt*12)
 const x0=st.px??st.x??0,tx=st.x??0
 const x=x0+(tx-x0)*k
 const c=min(1,max(0,st.c||0))
 return {
  c,x,sync:st.sync||0,split:st.split?1:0,
  active:!!(st.pair||st.solo),
  handleY:1.21-c*.82
 }
}

export function sawRiderLocal(st,time,role=0){
 const p=sawPos(st,time)
 return {
  x:(role?SAW_SPAN:-SAW_SPAN)+p.x*.5,
  y:0,
  z:0,
  sawX:p.x,
  cut:p.c,
  handleY:p.handleY,
  split:p.split,
  sync:p.sync
 }
}

// Shared trajectory for Cecil Armitage's tin washtub in a solo Regatta heat.
// Starts abreast of the rower, pulls slightly ahead for the first third, then
// slows on each tin-bailer cycle so a steady rower pulls past to the buoy.
export function cecilTubPos(heat,time,to){
 const tx=(to?.x??-2)+3,tz=to?.z??85
 const sx=heat?.sx??5.6,sz=heat?.sz??23.8
 const beat=heat?.beat||18
 const dt=heat?.solo==='cecil'?time-heat.start:-1
 if(dt<0||dt>beat+6){
  return {racing:false,x:5.6,z:23.8,yaw:atan2(tx-5.6,tz-23.8),u:0,bailing:0,beatIdx:-1}
 }
 const p=min(1,max(0,dt/beat))
 const u=min(1,p+.16*sin(PI*p)*Math.pow(1-p,.65))
 const cyc=(dt%3)/3
 const bailing=u<1&&dt>.6&&cyc>=.62&&cyc<=.96?(cyc-.62)/.34:0
 return {
  racing:true,
  x:sx+(tx-sx)*u,
  z:sz+(tz-sz)*u,
  yaw:atan2(tx-sx,tz-sz),
  u,
  bailing,
  beatIdx:floor(dt/3)
 }
}

export function pairConfig(site,mark){
 const p=mark?.doing?.pair
 if(!p)return null
 return {
  kind:p.kind||'dance',
  wait:min(MAX_PAIR_WAIT,max(1,p.wait??MAX_PAIR_WAIT)),
  reach:p.reach??max(mark.reach||2.4,8),
  leave:p.leave??max(mark.reach||2.4,6),
  resident:p.resident||null,
  residentName:p.residentName||'the keeper',
  verb:p.verb||'Join',
  solo:p.solo||('Go with '+(p.residentName||'the keeper')),
  secs:p.secs??24,
  beat:p.beat||0,
  water:!!p.water,
  stateKey:p.stateKey||p.kind||'work',
  sound:p.sound||'creak',
  waitMsg:p.waitMsg||null,
  hostMsg:p.hostMsg||null,
  guestMsg:p.guestMsg||null,
  soloMsg:p.soloMsg||null,
  tale:p.tale||null,
  good:p.good||null,
  bonusLine:p.bonusLine||''
 }
}

export function pairTarget(offer){
 if(!offer||typeof offer.s!=='string'||typeof offer.m!=='string')return null
 const site=siteById.get(offer.s)
 const mark=site?.marks.find(k=>k.id===offer.m)
 const cfg=pairConfig(site,mark)
 return cfg?{site,mark,cfg}:null
}

export function pairWaiter(players,meId,siteId,markId,now){
 if(!Array.isArray(players))return null
 for(const o of players){
  if(!o||o.id===meId||!o.pair||o.down||!(o.hp>0)||!o.travel)continue
  if(o.pair.s===siteId&&o.pair.m===markId&&o.pair.u>now)return o
 }
 return null
}

const dryOrBoat=(q,cfg)=>cfg.water?!!q.row&&!q.seat:!q.swim&&!q.row
export const pairBarOpen=(site,cfg,w)=>cfg.kind==='witness'&&w.time-(w.province?.sites?.state?.[site.id+'.bar']??-100)<16

export function pairSpotLabel(g,site,mark){
 const cfg=pairConfig(site,mark)
 if(!cfg||!g?.w||!g.p||pairBarOpen(site,cfg,g.w))return null
 const now=g.w.time
 if(g.p.pair?.s===site.id&&g.p.pair.m===mark.id&&g.p.pair.u>now){
  const left=max(1,min(MAX_PAIR_WAIT,ceil(g.p.pair.u-now)))
  return cfg.solo+' <span class="hint">waiting '+left+' s</span>'
 }
 const host=pairWaiter(g.players,g.p.id,site.id,mark.id,now)
 if(host)return cfg.verb+' '+host.name
 return null
}

// Passing prompt evaluated after atHand(), so it never steals E from a wheel,
// a door, a person being looked at, or anything else directly at hand.
export function pairOfferFor(g,q,send){
 const p=g?.p,w=g?.w
 if(!p||!w||!q||p.doing||p.course||p.down||!(p.hp>0)||p.flight||p.soar||q.ride||q.cart||q.deck||q.aboard)return null
 const now=w.time
 let best=null,bestDist=Infinity
 for(const o of g.players||[]){
  if(!o||o.id===p.id||!o.pair||o.pair.u<=now||o.down||!(o.hp>0)||!o.travel)continue
  const hit=pairTarget(o.pair)
  if(!hit)continue
  const {site,mark,cfg}=hit
  if(!dryOrBoat(q,cfg)||!available(mark.doing,site,w)||pairBarOpen(site,cfg,w))continue
  const at=markAt(site,mark,now,w)
  const d=hypot(at.x-q.x,at.z-q.z)
  if(d>cfg.reach||Math.abs(at.y-q.y)>3.2)continue
  if(d<bestDist){
   bestDist=d
   best={pair:true,text:cfg.verb+' '+o.name,go:()=>send('site',{site:site.id,mark:mark.id})}
  }
 }
 if(best)return best
 if(p.pair&&p.pair.u>now){
  const hit=pairTarget(p.pair)
  if(hit){
   const {site,mark,cfg}=hit
   if(dryOrBoat(q,cfg)&&available(mark.doing,site,w)&&!pairBarOpen(site,cfg,w)){
    const at=markAt(site,mark,now,w)
    if(hypot(at.x-q.x,at.z-q.z)<=cfg.leave&&Math.abs(at.y-q.y)<=3.2){
     const left=max(1,min(MAX_PAIR_WAIT,ceil(p.pair.u-now)))
     return {pair:true,text:cfg.solo+' <span class="hint">waiting '+left+' s</span>',go:()=>send('site',{site:site.id,mark:mark.id})}
    }
   }
  }
 }
 return null
}
