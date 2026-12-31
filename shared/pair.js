// Two-player handshake helpers shared by server and client.
// Any two nearby players may pair without a clan; a resident is always the
// fallback, and nobody waits longer than ten seconds.
import {siteById,markAt} from './sites.js'
import {available} from './wonders.js'

const {hypot,ceil,max,min,sin,cos,atan2,floor,abs,PI}=Math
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

// Shared geometry and smooth interpolation for the Veuve tandem pedal butter-churn.
// Role 0 sits on the west tractor saddle facing +x; Role 1 sits on the east saddle facing -x.
export const CHURN_X=1.4
export const CHURN_Z=-1.8
export const CHURN_SPAN=1.35

export function churnPos(st,time){
 if(!st){
  return {prog:0,crank:0,drum:0,flywheel:0,sync:0,done:0,doneAt:0,outcome:'',active:false,paired:false}
 }
 const t=time??st.at??0
 const dt=min(.45,max(0,t-(st.at??t)))
 const k=1-Math.exp(-dt*10)
 const c0=st.pcrank??st.crank??0,tc=st.crank??0
 const crank=c0+(tc-c0)*k+(st.done?max(0,1.4-min(1.4,t-(st.doneAt||t)))*.9:0)
 const prog=min(1,max(0,st.prog||0))
 return {
  prog,
  crank,
  drum:crank*.72,
  flywheel:crank*1.65,
  sync:st.sync||0,
  done:st.done?1:0,
  doneAt:st.doneAt||0,
  outcome:st.outcome||'',
  active:!!(st.pair||st.solo),
  paired:!!st.pair
 }
}

export function churnRiderLocal(st,time,role=0){
 const p=churnPos(st,time)
 return {
  x:CHURN_X+(role?CHURN_SPAN:-CHURN_SPAN),
  y:.52,
  z:CHURN_Z,
  crank:p.crank,
  prog:p.prog,
  sync:p.sync,
  done:p.done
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


// Shared geometry and 3-minute descent trajectory for the Manitou Shoal diving bell.
// Role 0 rides dry inside the patinated copper bell looking out the brass viewing windows;
// Role 1 works the twin-flywheel brass air pump on deck (or Captain Arthur Bell solos the pump).
export const DIVE_BELL_X=1.0
export const DIVE_BELL_Z=10.6
export const DIVE_PUMP_X=-1.8
export const DIVE_PUMP_Z=6.8
export const DIVE_REST_Y=1.55
export const DIVE_MAX_DEPTH=12.6
export const DIVE_SECS=180

export function divePos(st,time){
 if(!st||!(st.until>time)){
  return {
   active:false,drop:0,bellY:DIVE_REST_Y,air:1,flywheel:0,
   bubbles:0,phase:'rest',remaining:0,paired:false,
   found:false,depthFrac:0,touchdown:false
  }
 }
 const t=time??st.at??0
 const start=st.start??st.at??t
 const total=max(12,(st.until-start)||DIVE_SECS)
 const age=max(0,t-start)
 const rem=max(0,st.until-t)
 const dt=min(1.5,max(0,t-(st.at??t)))
 // Smoothly approach server target depth, rising cleanly during the final 16 s or on haul.
 const downTime=18,upTime=16
 const target=st.haul?0:(rem<upTime?DIVE_MAX_DEPTH*(rem/upTime):age<downTime?DIVE_MAX_DEPTH*(age/downTime):DIVE_MAX_DEPTH*min(1,max(.38,(st.air??.8)/.55)))
 const cur=st.depth??0
 const rate=target>=cur?.72:.95
 const drop=min(DIVE_MAX_DEPTH,max(0,cur+(target-cur)*min(1,dt*rate/(abs(target-cur)||1))))
 const bellY=DIVE_REST_Y-drop
 const phase=st.haul||rem<upTime?'rising':drop<DIVE_MAX_DEPTH-.9&&age<downTime+6?'lowering':'bottom'
 const air=min(1,max(0,(st.air??.85)-dt*(st.paired?.014:0)))
 const flywheel=(st.pump||0)*1.9+(st.solo?age*2.6:age*.9)
 const bubbles=bellY<.25?min(1,.45+(st.paired?.45:.25)+(air>.5?.2:0)):0
 const depthFrac=min(1,max(0,drop/DIVE_MAX_DEPTH))
 const touchdown=drop>=DIVE_MAX_DEPTH-1.5
 return {
  active:true,drop,bellY,air,flywheel,bubbles,phase,
  remaining:ceil(rem),paired:!!st.paired,
  found:!!st.found,depthFrac,touchdown
 }
}

export function diveRiderLocal(st,time,role=0){
 const d=divePos(st,time)
 if(role===0){
  return {
   x:DIVE_BELL_X,y:d.bellY+.08,z:DIVE_BELL_Z,eyeY:d.bellY+.94,
   insideBell:true,drop:d.drop,air:d.air,remaining:d.remaining,phase:d.phase
  }
 }
 return {
  x:DIVE_PUMP_X,y:0,z:DIVE_PUMP_Z+.92,eyeY:1.58,
  insideBell:false,drop:d.drop,air:d.air,remaining:d.remaining,phase:d.phase,flywheel:d.flywheel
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
  keep:p.keep||null,
  holdClutch:!!p.holdClutch,
  soloSecs:p.soloSecs||0,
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
