// Two-player handshake helpers shared by server and client.
// Any two nearby players may pair without a clan; a resident is always the
// fallback, and nobody waits longer than ten seconds.
import {siteById,markAt} from './sites.js'
import {available} from './wonders.js'

const {hypot,ceil,max,min,sin,atan2,floor,PI}=Math
export const MAX_PAIR_WAIT=10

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
