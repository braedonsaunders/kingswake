// Server-authoritative two-player handshake and paired wonder lifecycle.
// Any two nearby players may join without a clan; waiting never exceeds 10 s,
// and walking away, disconnecting or being attacked frees both players at once.
import {signAction} from './company.js'
import {markAt} from '../shared/sites.js'
import {available} from '../shared/wonders.js'
import {roadThreat} from '../shared/marches.js'
import {pairConfig,pairTarget,MAX_PAIR_WAIT} from '../shared/pair.js'

const {hypot,min,floor}=Math

function clearOffer(p){
 if(!p)return
 delete p.pair
 delete p._pairHp
}

function eligible(world,p,site,mark,cfg,limit){
 const q=p?.travel,w=world.w
 if(!q||p.hp<=0||p.down||p.flight||p.soar||p.doing||q.cart||q.deck||q.aboard||q.ride)return false
 if(cfg.water?!q.row||q.seat:q.swim||q.row)return false
 if(roadThreat(w,q))return false
 if(!available(mark.doing,site,w))return false
 const at=markAt(site,mark,w.time,w)
 return hypot(at.x-q.x,at.z-q.z)<=limit&&Math.abs(at.y-q.y)<=3.2
}

// Reserve one of four dance pair slots (0, 2, 4, 6) so couples never overlap.
function pairSlot(world,site,mark){
 const used=new Set()
 for(const o of world.active.values()){
  const r=o.doing?.track
  if(r?.site===site.id&&r.mark===mark.id)used.add(r.slot>>1)
 }
 for(let i=0;i<4;i++)if(!used.has(i))return i*2
 return null
}

function recordVisit(world,p,site,mark,tell){
 const d=mark.doing,key=site.id+'.'+mark.id,own=p.wonders??={},state=world.w.province.sites.state
 const n=own[key]=(own[key]||0)+1
 state[key]=(state[key]||0)+1
 if(d.flag&&!p.tales.includes(d.flag)){p.tales.push(d.flag);tell?.(world,p)}
 if(d.heard&&!p.heard.includes(d.heard)){p.heard.push(d.heard);tell?.(world,p)}
 return n
}

function startDance(world,host,guest,site,mark,cfg,tell){
 const slot=pairSlot(world,site,mark)
 if(slot==null){
  clearOffer(host)
  clearOffer(guest)
  world.msg('There is no room on the floor just now.','',host.id)
  if(guest)world.msg('There is no room on the floor just now.','',guest.id)
  return false
 }
 const now=world.w.time,until=now+cfg.secs
 const d=mark.doing
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 const hq=host.travel
 if(guest){
  delete guest.pair;delete guest.sign
  guest._pairHp=guest.hp
  const gq=guest.travel
  host.doing={k:'dance',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,slot,start:now,until,pair:guest.id,role:0}}
  guest.doing={k:'dance',x:gq.x,y:gq.y+.45,z:gq.z,yaw:gq.yaw,track:{site:site.id,mark:mark.id,slot,start:now,until,pair:host.id,role:1}}
  recordVisit(world,host,site,mark,tell)
  recordVisit(world,guest,site,mark,tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'step-wood',partner:host.id})
  world.msg('You take the floor with '+guest.name+'.','step-wood',host.id)
  world.msg('You take the floor with '+host.name+'.','step-wood',guest.id)
  return true
 }
 host.doing={k:'dance',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,slot,start:now,until,solo:cfg.resident,role:0}}
 const n=recordVisit(world,host,site,mark,tell)
 const lines=n>1&&d.again?d.again:d.lines
 const line=Array.isArray(lines)?lines[(n-1)%lines.length]:lines
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'step-wood',line})
 return true
}

function nearbyCandidate(world,p,site,mark){
 const at=markAt(site,mark,world.w.time,world.w)
 for(const o of world.active.values()){
  if(o===p||!o.travel||o.hp<=0||o.down||o.flight||o.soar||o.doing)continue
  if(hypot(o.travel.x-at.x,o.travel.z-at.z)<=45)return o
 }
 return null
}

export function pairAction(world,p,site,mark,{fail,tell}){
 const cfg=pairConfig(site,mark)
 if(!cfg)return false
 const d=mark.doing,w=world.w,q=p.travel
 if(p.flight||p.soar||p.doing||q.cart||q.deck||q.aboard||q.ride){clearOffer(p);return true}
 if(cfg.water?!q.row||q.seat:q.swim||q.row){clearOffer(p);fail(cfg.water?'Take the oars first.':'Set foot on shore first.');return true}
 if(d.needs&&!p.tales.includes(d.needs)){clearOffer(p);fail(d.shut||'Something is missing.');return true}
 // Already waiting on this mark -> start right away with the resident fallback.
 if(p.pair?.s===site.id&&p.pair.m===mark.id&&p.pair.u>w.time){
  if(!eligible(world,p,site,mark,cfg,cfg.leave+.5)){clearOffer(p);return true}
  startDance(world,p,null,site,mark,cfg,tell)
  return true
 }
 // Look for another nearby waiting player on the same mark (no clan required).
 let host=null,bestDist=Infinity
 for(const o of world.active.values()){
  if(o===p||o.pair?.s!==site.id||o.pair.m!==mark.id||o.pair.u<=w.time)continue
  if(!eligible(world,o,site,mark,cfg,cfg.leave+.5))continue
  const dist=hypot(o.travel.x-q.x,o.travel.z-q.z)
  if(dist<bestDist){bestDist=dist;host=o}
 }
 if(host){
  if(!eligible(world,p,site,mark,cfg,cfg.reach+1)){clearOffer(p);return true}
  startDance(world,host,p,site,mark,cfg,tell)
  return true
 }
 if(!eligible(world,p,site,mark,cfg,(mark.reach||2.4)+.5)){clearOffer(p);return true}
 // If nobody else is nearby at all, go straight into the dance with the resident.
 if(!nearbyCandidate(world,p,site,mark)){
  startDance(world,p,null,site,mark,cfg,tell)
  return true
 }
 // Another player is nearby: hold a short waiting offer (strictly <= 10 s).
 const wait=min(MAX_PAIR_WAIT,cfg.wait)
 p.pair={s:site.id,m:mark.id,u:floor((w.time+wait)*10)/10}
 p._pairHp=p.hp
 signAction(world,p,{k:'wave'})
 world.msg('Waiting up to '+wait+' s for a partner, or press again to '+cfg.solo.replace(/^./,c=>c.toLowerCase())+'.','',p.id)
 return true
}

// Release a player's waiting offer or active paired activity, freeing both
// players on the exact same tick.
export function leavePair(world,p,reason=''){
 if(!p)return
 delete p.pair
 const track=p.doing?.track
 if(track?.pair!=null){
  const otherId=track.pair
  delete p.doing;delete p._pairHp
  const other=world.active.get(otherId)
  if(other?.doing?.track?.pair===p.id){
   delete other.doing;delete other._pairHp
   if(reason==='disconnect')world.msg(p.name+' left the floor.','',other.id)
   else if(reason==='attack')world.msg('The dance breaks off.','',other.id)
   else if(reason==='walk'||reason==='step')world.msg(p.name+' stepped off the floor.','',other.id)
  }
  return
 }
 if(track?.solo){delete p.doing;delete p._pairHp}
 else delete p._pairHp
}

export function tickPair(world,tell){
 const w=world.w,now=w.time
 for(const p of world.active.values()){
  if(p.pair){
   const hit=pairTarget(p.pair)
   const injured=p._pairHp!=null&&p.hp<p._pairHp
   if(!hit||injured||!eligible(world,p,hit.site,hit.mark,hit.cfg,hit.cfg.leave)){
    clearOffer(p)
   }else if(now>=p.pair.u){
    // Never wait longer than 10 s: fall back cleanly to the resident partner
    // (or clear the offer if the floor is full so the notice fires once).
    startDance(world,p,null,hit.site,hit.mark,hit.cfg,tell)
   }
  }
  const d=p.doing,track=d?.track
  if(!track||(track.pair==null&&!track.solo))continue
  const q=p.travel
  const hit=pairTarget({s:track.site,m:track.mark})
  const injured=p._pairHp!=null&&p.hp<p._pairHp
  const threatened=!!q&&roadThreat(w,q)
  const walked=!q||hypot(d.x-q.x,d.z-q.z)>3.4||p.flight||p.soar||q.swim||q.row||q.ride||q.cart||q.deck||q.aboard
  const down=p.down||p.hp<=0
  const expired=now>=track.until||!hit||!available(hit.mark.doing,hit.site,w)
  const partnerGone=track.pair!=null&&world.active.get(track.pair)?.doing?.track?.pair!==p.id
  if(injured||threatened||down)leavePair(world,p,'attack')
  else if(walked)leavePair(world,p,'walk')
  else if(expired||partnerGone)leavePair(world,p,'')
 }
}
