// Server-authoritative two-player handshake and paired wonder lifecycle.
// Any two nearby players may join without a clan; waiting never exceeds 10 s,
// and walking away, disconnecting or being attacked frees both players at once.
import {signAction} from './company.js'
import {have,pay} from './goods.js'
import {markAt,toLocal} from '../shared/sites.js'
import {available} from '../shared/wonders.js'
import {roadThreat} from '../shared/marches.js'
import {pairConfig,pairTarget,pairBarOpen,MAX_PAIR_WAIT} from '../shared/pair.js'

const {hypot,min,max,floor,round}=Math

function clearOffer(p){
 if(!p)return
 delete p.pair
 delete p._pairHp
}

function grantOnce(world,p,tale,good,tell){
 if(!p||p.tales.includes(tale))return false
 p.tales.push(tale)
 p.goods[good]=(p.goods[good]||0)+1
 tell?.(world,p)
 return true
}

function eligible(world,p,site,mark,cfg,limit){
 const q=p?.travel,w=world.w
 if(!q||p.hp<=0||p.down||p.flight||p.soar||p.doing||p.course||q.cart||q.deck||q.aboard||q.ride)return false
 if(cfg.water?!q.row||q.seat:q.swim||q.row)return false
 if(roadThreat(w,q))return false
 if(!available(mark.doing,site,w)||pairBarOpen(site,cfg,w))return false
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

function startRace(world,host,guest,site,mark,cfg){
 const w=world.w,now=w.time,until=now+cfg.secs
 const {x,z}=markAt(site,mark.doing.to)
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 const state=w.province.sites.state
 if(guest){
  delete guest.pair;delete guest.sign
  guest._pairHp=guest.hp
  host.course={site:site.id,mark:mark.id,start:now,until,x,z,boat:host.travel.row,pair:guest.id}
  guest.course={site:site.id,mark:mark.id,start:now,until,x,z,boat:guest.travel.row,pair:host.id}
  state[site.id+'.heat']={at:now,start:now}
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'bell-ship',partner:host.id})
  world.msg('Winnie drops her red handkerchief! Pull for the spar buoy against '+guest.name+'!','bell-ship',host.id)
  world.msg('Winnie drops her red handkerchief! Pull for the spar buoy against '+host.name+'!','bell-ship',guest.id)
  return true
 }
 const beat=cfg.beat||18
 const loc=toLocal(site,host.travel.x,host.travel.z)
 // Put Cecil right abreast of the skiff bow on the open-water side so his tin tub
 // is unmistakably in view from the rower's seat before the first stroke.
 const sx=round((loc.x<5.2?max(5.1,loc.x+2.9):min(9.0,loc.x-2.9))*10)/10
 const sz=round(max(24.5,min(31.5,loc.z+3.4))*10)/10
 host.course={site:site.id,mark:mark.id,start:now,until,x,z,boat:host.travel.row,solo:cfg.resident,beat}
 state[site.id+'.heat']={at:now,start:now,solo:cfg.resident,beat,sx,sz}
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'bell-ship'})
 world.msg('Winnie drops her red handkerchief! Pull for the spar buoy against '+cfg.residentName+'!','bell-ship',host.id)
 return true
}

function startWitness(world,host,guest,site,mark,cfg,tell){
 const w=world.w,now=w.time,d=mark.doing,state=w.province.sites.state
 if(pairBarOpen(site,cfg,w)){
  clearOffer(host);clearOffer(guest)
  world.msg('The road is open.','',host.id)
  if(guest)world.msg('The road is open.','',guest.id)
  return false
 }
 if(d.cost&&!pay(host,d.cost)){
  clearOffer(host);clearOffer(guest)
  world.msg(d.short||'You have not brought enough.','',host.id)
  if(guest)world.msg('The toll was called off.','',guest.id)
  return false
 }
 const until=now+cfg.secs
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 state[site.id+'.bar']=now
 state[site.id+'.witness']={at:now,solo:guest?'':cfg.resident}
 const hq=host.travel
 if(guest){
  delete guest.pair;delete guest.sign
  guest._pairHp=guest.hp
  const gq=guest.travel
  host.doing={k:'witness',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:guest.id,role:0}}
  guest.doing={k:'witness',x:gq.x,y:gq.y+.45,z:gq.z,yaw:gq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:host.id,role:1}}
  recordVisit(world,host,site,mark,tell)
  recordVisit(world,guest,site,mark,tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'goose',partner:host.id})
  world.msg('With '+guest.name+' standing witness, Missus accepts the biscuit, gives one sharp nod, and lifts the bar.','goose',host.id)
  world.msg('You stand witness for '+host.name+'. Missus eyes you both, takes the biscuit, and lifts the bar for the pair of you.','goose',guest.id)
  return true
 }
 host.doing={k:'witness',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'goose'})
 world.msg(cfg.residentName+' holds up his ledger as witness. Missus takes the biscuit, gives one harsh nod, and lifts the bar.','goose',host.id)
 return true
}

function startDuet(world,host,guest,site,mark,cfg,tell){
 const w=world.w,now=w.time,until=now+cfg.secs,state=w.province.sites.state
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 const hq=host.travel
 state[site.id+'.duet']={at:now,until,paired:!!guest,solo:guest?'':cfg.resident}
 if(guest){
  delete guest.pair;delete guest.sign
  guest._pairHp=guest.hp
  const gq=guest.travel
  host.doing={k:'duet',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:guest.id,role:0}}
  guest.doing={k:'duet',x:gq.x,y:gq.y+.45,z:gq.z,yaw:gq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:host.id,role:1}}
  recordVisit(world,host,site,mark,tell)
  recordVisit(world,guest,site,mark,tell)
  const hb=grantOnce(world,host,'hive-duet-won','sugar',tell)
  const gb=grantOnce(world,guest,'hive-duet-won','sugar',tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,chord:true,paired:true,partner:host.id})
  world.msg('Across the clearing you and '+guest.name+' strike bass and treble on the same beat. All eleven hives rise into one golden chord'+(hb?', and Émile slides a cake of maple sugar into your pack.':'.'),'',host.id)
  world.msg('You answer '+host.name+' from the treble boxes. All eleven hives lock into one golden chord and the swarm lifts overhead'+(gb?', and Émile slides a cake of maple sugar into your pack.':'.'),'',guest.id)
  return true
 }
 host.doing={k:'duet',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,chord:true,paired:false})
 world.msg(cfg.residentName+' takes the treble boxes while you hold the bass. The four hives settle into a warm triad, though he says two visitors’ hands ring all eleven at once.','',host.id)
 return true
}

function startSignal(world,host,guest,site,mark,cfg,tell){
 const w=world.w,now=w.time,until=now+cfg.secs,state=w.province.sites.state
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 const hq=host.travel
 state[site.id+'.signal']={at:now,until,paired:!!guest,solo:guest?'':cfg.resident}
 if(guest){
  delete guest.pair;delete guest.sign
  guest._pairHp=guest.hp
  const gq=guest.travel
  host.doing={k:'signal',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:guest.id,role:0}}
  guest.doing={k:'signal',x:gq.x,y:gq.y+.45,z:gq.z,yaw:gq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:host.id,role:1}}
  recordVisit(world,host,site,mark,tell)
  recordVisit(world,guest,site,mark,tell)
  const hb=grantOnce(world,host,'inland-signal-won','oil',tell)
  const gb=grantOnce(world,guest,'inland-signal-won','oil',tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'bell-ship',paired:true,partner:host.id})
  world.msg('You flash the brass shutter while '+guest.name+' sights the pines and strikes the fog bell. Two answers blink back over the ridge and a steamer horn carries from the river'+(hb?'; Martin hands you a tin of beacon oil.':'.'),'',host.id)
  world.msg('You sight the pines and strike the fog bell on '+host.name+'’s third flash. Two lights answer back above the trees and a distant steamer blows her horn'+(gb?'; Martin hands you a tin of beacon oil.':'.'),'',guest.id)
  return true
 }
 host.doing={k:'signal',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'bell-ship',paired:false})
 world.msg(cfg.residentName+' takes the brass spyglass while you work the shutter. One faint glint answers through the pines, though he says a second hand on the fog bell brings the river steamers back on the horn.','',host.id)
 return true
}

function startWork(world,host,guest,site,mark,cfg,tell){
 const w=world.w,now=w.time,until=now+cfg.secs,state=w.province.sites.state
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 const hq=host.travel,skey=cfg.stateKey||'work'
 state[site.id+'.'+skey]={at:now,until,paired:!!guest,solo:guest?'':cfg.resident}
 const fmt=(s,other)=>String(s||'').replaceAll('{partner}',other||'').replaceAll('{resident}',cfg.residentName)
 if(guest){
  delete guest.pair;delete guest.sign
  guest._pairHp=guest.hp
  const gq=guest.travel
  host.doing={k:'work',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,stateKey:skey,start:now,until,pair:guest.id,role:0}}
  guest.doing={k:'work',x:gq.x,y:gq.y+.45,z:gq.z,yaw:gq.yaw,track:{site:site.id,mark:mark.id,stateKey:skey,start:now,until,pair:host.id,role:1}}
  recordVisit(world,host,site,mark,tell)
  recordVisit(world,guest,site,mark,tell)
  const hb=cfg.tale&&cfg.good?grantOnce(world,host,cfg.tale,cfg.good,tell):false
  const gb=cfg.tale&&cfg.good?grantOnce(world,guest,cfg.tale,cfg.good,tell):false
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:cfg.sound,paired:true,partner:host.id})
  world.msg(fmt(cfg.hostMsg,guest.name)+(hb&&cfg.bonusLine?' '+cfg.bonusLine:''),cfg.sound,host.id)
  world.msg(fmt(cfg.guestMsg,host.name)+(gb&&cfg.bonusLine?' '+cfg.bonusLine:''),cfg.sound,guest.id)
  return true
 }
 host.doing={k:'work',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,stateKey:skey,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:cfg.sound,paired:false})
 world.msg(fmt(cfg.soloMsg),cfg.sound,host.id)
 return true
}

function startPaired(world,host,guest,site,mark,cfg,tell){
 if(cfg.kind==='race')return startRace(world,host,guest,site,mark,cfg)
 if(cfg.kind==='witness')return startWitness(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='duet')return startDuet(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='signal')return startSignal(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='work')return startWork(world,host,guest,site,mark,cfg,tell)
 return startDance(world,host,guest,site,mark,cfg,tell)
}

function nearbyCandidate(world,p,site,mark,cfg){
 const at=markAt(site,mark,world.w.time,world.w),far=cfg.water?55:45
 for(const o of world.active.values()){
  if(o===p||!o.travel||o.hp<=0||o.down||o.flight||o.soar||o.doing||o.course)continue
  if(hypot(o.travel.x-at.x,o.travel.z-at.z)<=far)return o
 }
 return null
}

export function pairAction(world,p,site,mark,{fail,tell}){
 const cfg=pairConfig(site,mark)
 if(!cfg)return false
 const d=mark.doing,w=world.w,q=p.travel
 if(p.flight||p.soar||p.doing||p.course||q.cart||q.deck||q.aboard||q.ride){clearOffer(p);return true}
 if(cfg.water?!q.row||q.seat:q.swim||q.row){clearOffer(p);fail(cfg.water?'Take the oars first.':'Set foot on shore first.');return true}
 if(d.needs&&!p.tales.includes(d.needs)){clearOffer(p);fail(d.shut||'Something is missing.');return true}
 if(pairBarOpen(site,cfg,w)){clearOffer(p);fail('The road is open.');return true}
 // Already waiting on this mark -> start right away with the resident fallback.
 if(p.pair?.s===site.id&&p.pair.m===mark.id&&p.pair.u>w.time){
  if(!eligible(world,p,site,mark,cfg,cfg.leave+.5)){clearOffer(p);return true}
  startPaired(world,p,null,site,mark,cfg,tell)
  return true
 }
 // Look for another nearby waiting player on the same mark (no clan required).
 let host=null,bestDist=Infinity
 for(const o of world.active.values()){
  if(o===p||o.pair?.s!==site.id||o.pair.m!==mark.id||o.pair.u<=w.time)continue
  if(!eligible(world,o,site,mark,cfg,cfg.leave+.5))continue
  if(cfg.water&&o.travel.row===q.row)continue
  const dist=hypot(o.travel.x-q.x,o.travel.z-q.z)
  if(dist<bestDist){bestDist=dist;host=o}
 }
 if(host){
  if(!eligible(world,p,site,mark,cfg,cfg.reach+1)){clearOffer(p);return true}
  startPaired(world,host,p,site,mark,cfg,tell)
  return true
 }
 if(!eligible(world,p,site,mark,cfg,(mark.reach||2.4)+.5)){clearOffer(p);return true}
 if(d.cost&&!have(p,d.cost)){clearOffer(p);fail(d.short||'You have not brought enough.');return true}
 // If nobody else is nearby at all, go straight into the activity with the resident.
 if(!nearbyCandidate(world,p,site,mark,cfg)){
  startPaired(world,p,null,site,mark,cfg,tell)
  return true
 }
 // Another player is nearby: hold a short waiting offer (strictly <= 10 s).
 const wait=min(MAX_PAIR_WAIT,cfg.wait)
 p.pair={s:site.id,m:mark.id,u:floor((w.time+wait)*10)/10}
 p._pairHp=p.hp
 if(!cfg.water)signAction(world,p,{k:'wave'})
 const soloText=cfg.solo.replace(/^./,c=>c.toLowerCase())
 const waitMsg=cfg.kind==='witness'?'Missus eyes the road for a witness. Waiting up to '+wait+' s, or press again to '+soloText+'.'
  :cfg.kind==='race'?'Waiting up to '+wait+' s for a rival skiff, or press again to '+soloText+'.'
  :cfg.kind==='duet'?'Holding the bass hive. Waiting up to '+wait+' s for a second hand, or press again to '+soloText+'.'
  :cfg.kind==='signal'?'Hand on the brass shutter. Waiting up to '+wait+' s for a lookout, or press again to '+soloText+'.'
  :cfg.waitMsg?cfg.waitMsg.replaceAll('{wait}',String(wait)).replaceAll('{solo}',soloText)
  :'Waiting up to '+wait+' s for a partner, or press again to '+soloText+'.'
 world.msg(waitMsg,'',p.id)
 return true
}

// Release a player's waiting offer or active paired activity, freeing both
// players on the exact same tick.
export function leavePair(world,p,reason=''){
 if(!p)return
 delete p.pair
 const k=p.doing?.k,track=p.doing?.track
 if(track?.pair!=null){
  const otherId=track.pair
  delete p.doing;delete p._pairHp
  if(k==='duet'||k==='signal'||k==='work'){
   const st=world.w?.province?.sites?.state?.[track.site+'.'+(track.stateKey||k)]
   if(st&&st.until>world.w.time)st.until=world.w.time
  }
  const other=world.active.get(otherId)
  if(other?.doing?.track?.pair===p.id){
   delete other.doing;delete other._pairHp
   if(k==='witness'){
    if(reason==='disconnect')world.msg(p.name+' left the bar.','',other.id)
    else if(reason==='attack')world.msg('Court breaks up.','',other.id)
    else if(reason==='walk'||reason==='step')world.msg(p.name+' stepped away from the bar.','',other.id)
   }else if(k==='duet'){
    if(reason==='disconnect')world.msg(p.name+' left the hives.','',other.id)
    else if(reason==='attack')world.msg('The hives quiet down.','',other.id)
    else if(reason==='walk'||reason==='step')world.msg(p.name+' stepped away from the hives.','',other.id)
   }else if(k==='signal'){
    if(reason==='disconnect')world.msg(p.name+' left the watch.','',other.id)
    else if(reason==='attack')world.msg('The signal watch breaks off.','',other.id)
    else if(reason==='walk'||reason==='step')world.msg(p.name+' stepped off watch.','',other.id)
   }else if(k==='work'){
    if(reason==='disconnect')world.msg(p.name+' let go of the rig.','',other.id)
    else if(reason==='attack')world.msg('The heave breaks off.','',other.id)
    else if(reason==='walk'||reason==='step')world.msg(p.name+' stepped back from the rig.','',other.id)
   }else{
    if(reason==='disconnect')world.msg(p.name+' left the floor.','',other.id)
    else if(reason==='attack')world.msg('The dance breaks off.','',other.id)
    else if(reason==='walk'||reason==='step')world.msg(p.name+' stepped off the floor.','',other.id)
   }
  }
  return
 }
 if(track?.solo){
  if(k==='duet'||k==='signal'||k==='work'){
   const st=world.w?.province?.sites?.state?.[track.site+'.'+(track.stateKey||k)]
   if(st&&st.until>world.w.time)st.until=world.w.time
  }
  delete p.doing;delete p._pairHp
 }
 const course=p.course
 if(course?.pair!=null){
  const otherId=course.pair
  delete p.course;delete p._pairHp
  const other=world.active.get(otherId)
  if(other?.course?.pair===p.id&&other.course.start===course.start){
   delete other.course;delete other._pairHp
   if(reason==='disconnect')world.msg(p.name+' left the heat.','',other.id)
   else if(reason==='attack')world.msg('The heat is called off.','',other.id)
   else if(reason==='walk'||reason==='step')world.msg(p.name+' pulled out of the heat.','',other.id)
   else if(reason==='timeout')world.msg('The heat timed out.','',other.id)
  }
  return
 }
 if(course?.solo){delete p.course;delete p._pairHp}
 else delete p._pairHp
}

export function tickPair(world,tell,onCourse){
 const w=world.w,now=w.time
 for(const p of world.active.values()){
  if(p.pair){
   const hit=pairTarget(p.pair)
   const injured=p._pairHp!=null&&p.hp<p._pairHp
   if(!hit||injured||!eligible(world,p,hit.site,hit.mark,hit.cfg,hit.cfg.leave)){
    clearOffer(p)
   }else if(now>=p.pair.u){
    // Never wait longer than 10 s: fall back cleanly to the resident partner
    // (or clear the offer if unavailable so the notice fires once).
    startPaired(world,p,null,hit.site,hit.mark,hit.cfg,tell)
   }
  }
  const d=p.doing,track=d?.track
  if(track&&(track.pair!=null||track.solo)){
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
  const c=p.course
  if(c&&(c.pair!=null||c.solo)){
   const q=p.travel
   const injured=p._pairHp!=null&&p.hp<p._pairHp
   const threatened=!!q&&roadThreat(w,q)
   const down=p.down||p.hp<=0
   const abandoned=!q||q.row!==c.boat||q.seat||p.flight||p.soar||hypot(q.x-c.x,q.z-c.z)>130
   const expired=c.until!=null&&now>=c.until
   const partnerGone=c.pair!=null&&world.active.get(c.pair)?.course?.pair!==p.id
   if(injured||threatened||down)leavePair(world,p,'attack')
   else if(abandoned)leavePair(world,p,'walk')
   else if(expired)leavePair(world,p,'timeout')
   else if(onCourse)onCourse(world,p,tell)
  }
 }
}
