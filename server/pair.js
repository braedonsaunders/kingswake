import {crowns,plusCoin} from '../shared/purse.js'
// Server-authoritative two-player handshake and paired wonder lifecycle.
// Any two nearby players may join without a clan; waiting never exceeds 10 s,
// and walking away, disconnecting or being attacked frees both players at once.
import {signAction} from './company.js'
import {have,pay,give} from './goods.js'
import {veuveChurnOutcome} from '../shared/settle/veuveGanderCreamery.js'
import {markAt,toLocal} from '../shared/sites.js'
import {available} from '../shared/wonders.js'
import {roadThreat} from '../shared/marches.js'
import {pairConfig,pairTarget,pairBarOpen,MAX_PAIR_WAIT,TRESTLE_LEN,TREAD_CART_GRADE,SAW_STROKE,DIVE_MAX_DEPTH,DIVE_SECS} from '../shared/pair.js'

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
 // Put Cecil right abreast of the skiff bow on the open-water side so his copper tub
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
  world.msg('You flash the brass shutter while '+guest.name+' sights the pines and strikes the fog bell. Two answers blink back over the ridge and a galley horn carries from the river'+(hb?'; Martin hands you a pot of beacon oil.':'.'),'',host.id)
  world.msg('You sight the pines and strike the fog bell on '+host.name+'’s third flash. Two lights answer back above the trees and a distant galley sounds her horn'+(gb?'; Martin hands you a pot of beacon oil.':'.'),'',guest.id)
  return true
 }
 host.doing={k:'signal',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'bell-ship',paired:false})
 world.msg(cfg.residentName+' takes the brass spyglass while you work the shutter. One faint glint answers through the pines, though he says a second hand on the fog bell brings the river galleys back on the horn.','',host.id)
 return true
}

function startHeliotrope(world,host,guest,site,mark,cfg,tell){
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
  const hb=grantOnce(world,host,site.id+'-heliotrope-won','oil',tell)
  const gb=grantOnce(world,guest,site.id+'-heliotrope-won','oil',tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'bell-ship',paired:true,partner:host.id})
  world.msg('You snap the brass heliotrope shutter while '+guest.name+' aligns the granite sight-vane. Two bright silver flashes answer over the Daoust pines'+(hb?'; '+cfg.residentName+' hands you a pot of beacon oil.':'.'),'',host.id)
  world.msg('You line up the granite sight-vane on '+host.name+'’s third flash. Two bright silver blinks answer from the far ridge'+(gb?'; '+cfg.residentName+' hands you a pot of beacon oil.':'.'),'',guest.id)
  return true
 }
 host.doing={k:'signal',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'bell-ship',paired:false})
 world.msg(cfg.residentName+' sights the granite alidade while you work the brass shutter. A clean silver glint cuts south over the pines, though he says a second hand on the rock vane draws a double answer from the far ridge.','',host.id)
 return true
}

function startCapstan(world,host,guest,site,mark,cfg,tell){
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
  const hb=grantOnce(world,host,site.id+'-capstan-won','maple',tell)
  const gb=grantOnce(world,guest,site.id+'-capstan-won','maple',tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'bell-ship',paired:true,partner:host.id})
  world.msg('You and '+guest.name+' lean into opposite ash bars. The iron pawls clack fast, the striped centre-pole snaps taut, and the fairground bell rings twice'+(hb?'; '+cfg.residentName+' hands you a pot of fairground maple sugar.':'.'),'',host.id)
  world.msg('You match '+host.name+'’s stride on the opposite capstan bar. The hemp hawser sings tight and the ridge bell rings twice across the king’s road'+(gb?'; '+cfg.residentName+' hands you a pot of fairground maple sugar.':'.'),'',guest.id)
  return true
 }
 host.doing={k:'signal',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'bell-ship',paired:false})
 world.msg(cfg.residentName+' throws her shoulder onto the opposite ash bar beside you. The pawls bite three clean notches and the bunting snaps in the breeze, though she grins that two travellers together can haul it all the way to the ridge bell.','',host.id)
 return true
}

function startPress(world,host,guest,site,mark,cfg,tell){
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
  const hb=grantOnce(world,host,site.id+'-press-won','bannock',tell)
  const gb=grantOnce(world,guest,site.id+'-press-won','bannock',tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'wood',paired:true,partner:host.id})
  world.msg('You and '+guest.name+' turn both oak screw-bars dead level. Golden whey streams into the copper trough and the 80-pound cheddar locks firm'+(hb?'; '+cfg.residentName+' wraps you a warm cheddar bannock.':'.'),'',host.id)
  world.msg('You match '+host.name+' turn for turn on the far iron screw. The oak platen seats level over the cedar hoop'+(gb?'; '+cfg.residentName+' wraps you a warm cheddar bannock.':'.'),'',guest.id)
  return true
 }
 host.doing={k:'signal',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'wood',paired:false})
 world.msg(cfg.residentName+' takes the far ash screw-bar beside you. The platen seats clean and whey runs bright, though he says two visitors turning level press a prize parish wheel in half the time.','',host.id)
 return true
}

function startWork(world,host,guest,site,mark,cfg,tell){
 const w=world.w,now=w.time,dur=guest?cfg.secs:(cfg.soloSecs||cfg.secs),until=now+dur,state=w.province.sites.state
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 const hq=host.travel,skey=cfg.stateKey||'work'
 if(cfg.holdClutch){
  const prev=state[site.id+'.'+skey]
  let delay=prev?.delay||0
  if(prev?.holdAt!=null&&prev?.until!=null){
   if(now>=prev.until)delay+=prev.until-prev.holdAt
   else if(now>prev.holdAt)delay+=now-prev.holdAt
  }
  state[site.id+'.'+skey]=guest
   ?{at:now,holdAt:now,until,delay,paired:true,solo:''}
   :{at:now,holdAt:null,until,delay,paired:false,solo:cfg.resident}
 }else{
  state[site.id+'.'+skey]={at:now,until,paired:!!guest,solo:guest?'':cfg.resident}
 }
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
  if(cfg.keep){
   for(const pl of [host,guest]){
    pl.keeps??=[]
    if(!pl.keeps.includes(cfg.keep)){pl.keeps.push(cfg.keep);tell(world,pl)}
   }
  }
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

const treadCartMeta=new WeakMap()
const roundN=(v,n)=>Math.round(v*n)/n

function treadCartRiders(world,siteId){
 const out=[]
 for(const o of world.active.values()){
  if(o.doing?.k==='treadCart'&&o.doing.track?.site===siteId)out.push(o)
 }
 return out
}

function startTreadCart(world,host,guest,site,mark,cfg,tell){
 if(treadCartRiders(world,site.id).length){
  clearOffer(host);clearOffer(guest)
  world.msg('The tread cart is out on the trestle just now.','',host.id)
  if(guest)world.msg('The tread cart is out on the trestle just now.','',guest.id)
  return false
 }
 const w=world.w,now=w.time,until=now+cfg.secs,state=w.province.sites.state
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 const hq=host.travel
 state[site.id+'.trolley']={u:0,v:0,p:0,b:0,at:roundN(now,100),solo:guest?'':cfg.resident,pair:guest?1:0,sync:0,peak:0}
 treadCartMeta.set(world,{
  site:site.id,mark:mark.id,lastRole:-1,lastAt:-99,roleAt:[-99,-99],
  brakes:[false,false],gordAt:-1,targetP:0,returned:false,lastTick:now
 })
 if(guest){
  delete guest.pair;delete guest.sign
  guest._pairHp=guest.hp
  const gq=guest.travel
  host.doing={k:'treadCart',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:guest.id,role:0}}
  guest.doing={k:'treadCart',x:gq.x,y:gq.y+.45,z:gq.z,yaw:gq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:host.id,role:1}}
  recordVisit(world,host,site,mark,tell)
  recordVisit(world,guest,site,mark,tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'metal',partner:host.id})
  world.msg('You and '+guest.name+' take opposite handles on the tread cart. Alternate strokes in time with W or Space; hold S for the iron brake.','metal',host.id)
  world.msg('You take the bow handle opposite '+host.name+'. Alternate strokes in time with W or Space; hold S for the iron brake.','metal',guest.id)
  return true
 }
 host.doing={k:'treadCart',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'metal'})
 world.msg(cfg.residentName+' steps onto the opposite handle. Pump with W or Space and he will answer your stroke; hold S to brake.','metal',host.id)
 return true
}

export function treadCartInput(world,p,op,on){
 const d=p?.doing,tr=d?.track
 if(d?.k!=='treadCart'||!tr)return false
 const state=world.w?.province?.sites?.state,car=state?.[tr.site+'.trolley']
 const meta=treadCartMeta.get(world)
 if(!car||!meta||meta.site!==tr.site)return false
 const now=world.w.time,role=tr.role?1:0
 if(op==='brake'){
  const was=car.b
  meta.brakes[role]=!!on
  car.b=(meta.brakes[0]||meta.brakes[1])?1:0
  car.at=roundN(now,100)
  if(car.b&&!was&&Math.abs(car.v)>1.2){
   world.emit({type:'site',site:tr.site,mark:tr.mark,op:'brake',id:p.id})
  }
  return true
 }
 if(op==='pump'){
  if(now-meta.roleAt[role]<.22)return true
  const dt=now-meta.lastAt
  let boost=0
  if(car.pair){
   if(meta.lastRole!==role){
    if(meta.lastRole<0||(dt>=.2&&dt<=1.3)){
     car.sync=min(6,(car.sync||0)+1)
     boost=2.45+.26*car.sync
    }else{
     car.sync=1
     boost=1.9
    }
   }else{
    car.sync=max(0,(car.sync||0)-1)
    boost=.72
   }
  }else{
   if(meta.lastRole!==0){
    car.sync=min(3,(car.sync||0)+1)
    boost=1.75+.14*car.sync
   }else{
    boost=.65
   }
   meta.gordAt=now+.46
  }
  meta.lastRole=role
  meta.lastAt=now
  meta.roleAt[role]=now
  if(!car.b){
   const cap=car.pair?10.6:6.8
   car.v=roundN(min(cap,(car.v<0?car.v*.35:car.v)+boost),100)
   meta.targetP+=Math.PI
  }
  car.at=roundN(now,100)
  world.emit({type:'site',site:tr.site,mark:tr.mark,op:'pump',role,sync:car.sync,id:p.id})
  return true
 }
 return false
}

function tickTreadCart(world,tell){
 const meta=treadCartMeta.get(world)
 if(!meta)return
 const state=world.w?.province?.sites?.state,car=state?.[meta.site+'.trolley']
 if(!car)return
 const now=world.w.time,dt=min(.25,max(0,now-meta.lastTick))
 meta.lastTick=now
 if(dt<=0)return
 const riders=treadCartRiders(world,meta.site)
 if(!riders.length){
  car.pair=0;car.solo='';car.b=0;car.sync=0
  if(car.u<=0&&Math.abs(car.v)<.05){car.u=0;car.v=0;return}
  let v=max(-4.5,car.v+TREAD_CART_GRADE*dt-car.v*.25*dt)
  let u=max(0,car.u+v*dt/TRESTLE_LEN)
  if(u<=0){u=0;v=0}
  car.u=roundN(u,10000);car.v=roundN(v,100);car.p=roundN((car.p||0)+v*dt*.35,100);car.at=roundN(now,100)
  return
 }
 // Solo resident counter-stroke in time with the player.
 if(car.solo&&meta.gordAt>0&&now>=meta.gordAt){
  meta.gordAt=-1
  meta.lastRole=1
  meta.lastAt=now
  if(!car.b){
   car.v=roundN(min(6.8,(car.v<0?car.v*.35:car.v)+1.55),100)
   meta.targetP+=Math.PI
   world.emit({type:'site',site:meta.site,mark:meta.mark,op:'pump',role:1,sync:car.sync})
  }
 }
 let v=car.v||0
 let a=TREAD_CART_GRADE-v*.16
 if(car.b){
  const dec=8.5*dt
  if(Math.abs(v)<=dec){v=0;a=0}
  else v-=Math.sign(v)*dec
 }
 v=max(-8.2,min(11,v+a*dt))
 let u=car.u+v*dt/TRESTLE_LEN
 if(u>=1){
  u=1
  if(v>0)v=-min(1.5,v*.28)
 }else if(u<=0){
  u=0
  if(v<0)v=0
 }
 // Smoothly advance walking-beam phase toward stroke target (or roll gently when coasting).
 const dp=meta.targetP-(car.p||0)
 let p=car.p||0
 if(Math.abs(dp)>.02)p+=dp*min(1,dt*10)
 else if(!car.b&&Math.abs(v)>.2)p+=v*dt*.35
 if(car.sync>0&&now-meta.lastAt>1.6)car.sync=max(0,car.sync-1)
 if(u>=.94&&!car.peak){
  car.peak=1
  if(car.pair&&riders.length===2){
   for(const r of riders){
    const bonus=grantOnce(world,r,'trestle-handcar-won','tools',tell)
    world.msg('Bent twelve! Fifteen metres over Lake Nipissing with the whole north shore behind you. Ease off to coast back down, or hold S to hang over the water'+(bonus?'; Gord tucks a bundle of rail tools into your pack.':'.'),'bell-ship',r.id)
   }
  }else{
   const r=riders[0]
   world.msg('You and Gord reach bent twelve high above Lake Nipissing! Ease off to coast back down, or hold S for the brake.','bell-ship',r.id)
  }
 }
 if(car.peak&&!meta.returned&&u<=.03&&v<=.1){
  meta.returned=true
  for(const r of riders){
   world.msg('Smooth coast back to the boarding deck. Pump again for another run or press E to step off.','metal',r.id)
  }
 }
 car.u=roundN(u,10000)
 car.v=roundN(v,100)
 car.p=roundN(p,100)
 car.at=roundN(now,100)
}

const sawMeta=new WeakMap()

function sawWorkers(world,siteId){
 const out=[]
 for(const o of world.active.values()){
  if(o.doing?.k==='saw'&&o.doing.track?.site===siteId)out.push(o)
 }
 return out
}

function startSaw(world,host,guest,site,mark,cfg,tell){
 if(sawWorkers(world,site.id).length){
  clearOffer(host);clearOffer(guest)
  world.msg('Two hands are already on the saw.','',host.id)
  if(guest)world.msg('Two hands are already on the saw.','',guest.id)
  return false
 }
 const w=world.w,now=w.time,until=now+cfg.secs,state=w.province.sites.state
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 const hq=host.travel
 state[site.id+'.saw']={c:0,x:0,px:0,at:roundN(now,100),solo:guest?'':cfg.resident,pair:guest?1:0,sync:0,split:0,splitAt:0}
 sawMeta.set(world,{
  site:site.id,mark:mark.id,lastRole:-1,lastAt:-99,roleAt:[-99,-99],henriAt:-1,resetAt:-1
 })
 if(guest){
  delete guest.pair;delete guest.sign
  guest._pairHp=guest.hp
  const gq=guest.travel
  host.doing={k:'saw',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:guest.id,role:0}}
  guest.doing={k:'saw',x:gq.x,y:gq.y+.45,z:gq.z,yaw:gq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:host.id,role:1}}
  recordVisit(world,host,site,mark,tell)
  recordVisit(world,guest,site,mark,tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'wood',partner:host.id})
  world.msg('You and '+guest.name+' take opposite handles of the crosscut saw. Pull alternating strokes with W or Space.','wood',host.id)
  world.msg('You take the far handle opposite '+host.name+'. Pull alternating strokes with W or Space; never push the blade.','wood',guest.id)
  return true
 }
 host.doing={k:'saw',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'wood'})
 world.msg(cfg.residentName+' steps to the far handle. Pull with W or Space and he will draw the blade back.','wood',host.id)
 return true
}

function finishSaw(world,st,meta,tell){
 const now=world.w.time
 st.c=1;st.split=1;st.splitAt=roundN(now,100);st.at=roundN(now,100)
 meta.resetAt=now+14
 const workers=sawWorkers(world,meta.site)
 world.emit({type:'site',site:meta.site,mark:meta.mark,op:'split'})
 if(st.pair&&workers.length===2){
  for(const r of workers){
   const bonus=grantOnce(world,r,'fallen-pine-saw-won','wedge',tell)
   world.msg('Crack! The white pine splits clean and rolls off the track, uncovering the brass survey stake beneath'+(bonus?'; Henri passes you a steel timber wedge.':'.'),'treefall',r.id)
   delete r.doing;delete r._pairHp
  }
 }else{
  for(const r of workers){
   world.msg('The white pine splits clean through and rolls aside, uncovering the brass survey stake beneath. Henri says two fresh visitors clear it in half the strokes.','treefall',r.id)
   delete r.doing;delete r._pairHp
  }
 }
 st.pair=0;st.solo=''
}

export function sawInput(world,p,tell){
 const d=p?.doing,tr=d?.track
 if(d?.k!=='saw'||!tr)return false
 const state=world.w?.province?.sites?.state,st=state?.[tr.site+'.saw']
 const meta=sawMeta.get(world)
 if(!st||st.split||!meta||meta.site!==tr.site)return false
 const now=world.w.time,role=tr.role?1:0
 if(now-meta.roleAt[role]<.24)return true
 const dt=now-meta.lastAt
 let bite=0
 if(st.pair){
  if(meta.lastRole!==role){
   if(meta.lastRole<0||(dt>=.24&&dt<=1.4)){
    st.sync=min(6,(st.sync||0)+1)
    bite=.092+.012*st.sync
   }else{
    st.sync=1
    bite=.078
   }
  }else{
   st.sync=max(0,(st.sync||0)-1)
   bite=.018
  }
 }else{
  if(meta.lastRole!==0){
   st.sync=min(3,(st.sync||0)+1)
   bite=.062+.008*st.sync
  }else{
   bite=.016
  }
  meta.henriAt=now+.5
 }
 meta.lastRole=role;meta.lastAt=now;meta.roleAt[role]=now
 st.px=st.x
 st.x=role?SAW_STROKE:-SAW_STROKE
 st.c=roundN(min(1,(st.c||0)+bite),1000)
 st.at=roundN(now,100)
 world.emit({type:'site',site:tr.site,mark:tr.mark,op:'sawpull',role,sync:st.sync,id:p.id})
 if(st.c>=1)finishSaw(world,st,meta,tell)
 return true
}

function tickSaw(world,tell){
 const meta=sawMeta.get(world)
 if(!meta)return
 const state=world.w?.province?.sites?.state,st=state?.[meta.site+'.saw']
 if(!st)return
 const now=world.w.time
 const workers=sawWorkers(world,meta.site)
 if(st.split){
  if(!workers.length&&meta.resetAt>0&&now>=meta.resetAt){
   st.c=0;st.x=0;st.px=0;st.sync=0;st.split=0;st.splitAt=0;st.pair=0;st.solo='';st.at=roundN(now,100)
   meta.resetAt=-1
  }
  return
 }
 if(!workers.length){
  if(st.pair||st.solo){st.pair=0;st.solo='';st.sync=0}
  return
 }
 if(st.solo&&meta.henriAt>0&&now>=meta.henriAt){
  meta.henriAt=-1
  meta.lastRole=1
  meta.lastAt=now
  st.px=st.x
  st.x=SAW_STROKE
  st.c=roundN(min(1,(st.c||0)+.056),1000)
  st.at=roundN(now,100)
  world.emit({type:'site',site:meta.site,mark:meta.mark,op:'sawpull',role:1,sync:st.sync})
  if(st.c>=1)finishSaw(world,st,meta,tell)
 }
}


const diveMeta=new WeakMap()

function diveRiders(world,siteId){
 const out=[]
 for(const o of world.active.values()){
  if(o.doing?.k==='dive'&&o.doing.track?.site===siteId)out.push(o)
 }
 return out
}

function startDive(world,host,guest,site,mark,cfg,tell){
 if(diveRiders(world,site.id).length){
  clearOffer(host);clearOffer(guest)
  world.msg('The diving bell is already down on the bottom.','',host.id)
  if(guest)world.msg('The diving bell is already down on the bottom.','',guest.id)
  return false
 }
 const w=world.w,now=w.time,secs=cfg.secs||DIVE_SECS,until=now+secs,state=w.province.sites.state
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 const hq=host.travel
 state[site.id+'.dive']={
  at:roundN(now,100),start:roundN(now,100),until:roundN(until,100),
  depth:0,air:.86,pump:0,haul:0,found:0,paired:!!guest,solo:guest?'':cfg.resident
 }
 diveMeta.set(world,{site:site.id,mark:mark.id,lastTick:now,foundSent:false,lowWarnAt:-99})
 if(guest){
  delete guest.pair;delete guest.sign
  guest._pairHp=guest.hp
  const gq=guest.travel
  host.doing={k:'dive',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,stateKey:'dive',start:now,until,pair:guest.id,role:0}}
  guest.doing={k:'dive',x:gq.x,y:gq.y+.45,z:gq.z,yaw:gq.yaw,track:{site:site.id,mark:mark.id,stateKey:'dive',start:now,until,pair:host.id,role:1}}
  recordVisit(world,host,site,mark,tell)
  recordVisit(world,guest,site,mark,tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'plunge',paired:true,partner:host.id})
  world.msg('You duck under the heavy copper rim as '+guest.name+' takes the brass air pump. Three minutes of air: look out the glass portholes as the bell drops toward the granite bottom!','plunge',host.id)
  world.msg(host.name+' drops into the copper diving bell. Crank W or Space to keep air pressure high on the bottom; press S to haul the bell back up.','creak',guest.id)
  return true
 }
 host.doing={k:'dive',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,stateKey:'dive',start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'plunge',paired:false})
 world.msg(cfg.residentName+' takes the brass air pump on deck while you ride the copper bell down. Three minutes below: look through the thick glass portholes into the granite depths.','plunge',host.id)
 return true
}

export function diveInput(world,p,op,tell){
 const d=p?.doing,tr=d?.track
 if(d?.k!=='dive'||!tr)return false
 const state=world.w?.province?.sites?.state,st=state?.[tr.site+'.dive']
 if(!st||st.until<=world.w.time)return false
 const now=world.w.time,role=tr.role?1:0
 if(op==='pump'){
  if(role===1){
   st.air=roundN(min(1,(st.air||.5)+.16),100)
   st.pump=(st.pump||0)+1
   st.at=roundN(now,100)
   world.emit({type:'site',site:tr.site,mark:tr.mark,op:'divepump',id:p.id})
  }else{
   // Diver tugs the copper signal lanyard -> chimes on deck to alert pump hand!
   world.emit({type:'site',site:tr.site,mark:tr.mark,op:'divebell',id:p.id})
   if(tr.pair!=null){
    const other=world.active.get(tr.pair)
    if(other)world.msg(p.name+' tugs the copper signal line from below: keep the air pump turning!','bell-ship',other.id)
   }
  }
  return true
 }
 if(op==='salvage'){
  if(role!==0||st.found||(st.depth||0)<DIVE_MAX_DEPTH-1.5)return false
  st.found=1
  st.foundAt=roundN(now,100)
  st.at=roundN(now,100)
  world.emit({type:'site',site:tr.site,mark:tr.mark,op:'divesalvage',id:p.id})
  const riders=diveRiders(world,tr.site)
  for(const o of riders){
   const first=grantOnce(world,o,'wahnapitae-log-tube','oil',tell)
   const payGold=first?12:4
   o.gold=plusCoin(o.gold||0,payGold)
   if(o.id===p.id){
    world.msg(first
     ?'You work the iron grapple through the bottom well and draw up the Wahnapitae’s sealed brass log-tube, stamped November 1884 (+'+crowns(12)+' and a pot of beacon oil).'
     :'You snag a stamped Lake Superior copper ingot from the Wahnapitae’s spilled cargo ledge (+'+crowns(4)+').','coin',o.id)
   }else{
    world.msg(first
     ?p.name+' jerks the signal line twice from thirteen metres down: the Wahnapitae’s sealed brass log-tube is in the basket (+'+crowns(12)+' and a pot of beacon oil).'
     :p.name+' hooks a copper ingot off the wreck ledge below (+'+crowns(4)+').','coin',o.id)
   }
  }
  return true
 }
 if(op==='haul'){
  if(!st.haul){
   st.haul=1
   const eta=max(5,min(14,Math.ceil((st.depth||0)/.95)))
   st.until=roundN(min(st.until,now+eta),100)
   st.at=roundN(now,100)
   for(const o of diveRiders(world,tr.site)){
    if(o.doing?.track)o.doing.track.until=st.until
    world.msg('Winch pawl engaged: hauling the copper diving bell back to the deck.','creak',o.id)
   }
  }
  return true
 }
 return false
}

function tickDive(world,tell){
 const meta=diveMeta.get(world)
 if(!meta)return
 const state=world.w?.province?.sites?.state,st=state?.[meta.site+'.dive']
 const riders=diveRiders(world,meta.site)
 if(!st||!riders.length){
  if(st&&st.until>world.w.time)st.until=roundN(world.w.time,100)
  diveMeta.delete(world)
  return
 }
 const now=world.w.time,dt=min(.5,max(0,now-meta.lastTick))
 if(dt<=0)return
 meta.lastTick=now
 const rem=max(0,st.until-now),age=max(0,now-(st.start||now))
 if(st.paired){
  st.air=roundN(max(.12,(st.air??.85)-dt*.015),1000)
 }else{
  // Captain Arthur Bell keeps steady air pressure when working the pump solo.
  st.air=roundN(.78+.06*Math.sin(age*.7),1000)
  st.pump=floor(age*1.1)
 }
 const upTime=16,downTime=18
 const target=st.haul?0:(rem<upTime?DIVE_MAX_DEPTH*(rem/upTime):age<downTime?DIVE_MAX_DEPTH*(age/downTime):DIVE_MAX_DEPTH*min(1,max(.42,(st.air||.5)/.55)))
 const cur=st.depth||0
 const step=dt*(target>=cur?.72:.95)
 st.depth=roundN(Math.abs(target-cur)<=step?target:cur+Math.sign(target-cur)*step,100)
 st.at=roundN(now,100)
 // Warn pump hand if paired air gets low.
 if(st.paired&&st.air<.32&&now-meta.lowWarnAt>14){
  meta.lowWarnAt=now
  const pumpHand=riders.find(o=>o.doing?.track?.role===1)
  if(pumpHand)world.msg('Air gauge dropping! Crank W or Space to keep the bell on the bottom.','creak',pumpHand.id)
 }
 // First time reaching the 14 m granite canyon floor: award discovery + message!
 if(!meta.foundSent&&st.depth>=DIVE_MAX_DEPTH-1.1){
  meta.foundSent=true
  for(const o of riders){
   const bonus=grantOnce(world,o,'manitou-bottom-seen','oil',tell)
   const note=o.doing?.track?.role===0
    ?'The bell settles beside the sunken paddle-tug Wahnapitae on the granite bottom. Giant lake sturgeon glide past the warm brass porthole'+(bonus?'; Maren logs your deep sounding and sets aside a pot of beacon oil.':'.')
    :'Depth mark reached: thirteen metres down on the granite canyon floor'+(bonus?'. Maren logs your dive and sets aside a pot of beacon oil for you.':'.')
   world.msg(note,'bell-ship',o.id)
  }
 }
}

const churnMeta=new WeakMap()

function churnRiders(world,siteId){
 const out=[]
 for(const o of world.active.values()){
  if(o.doing?.k==='churn'&&o.doing.track?.site===siteId)out.push(o)
 }
 return out
}

function startChurn(world,host,guest,site,mark,cfg,tell){
 if(churnRiders(world,site.id).length){
  clearOffer(host);clearOffer(guest)
  world.msg('Both saddles on the pedal butter-churn are already busy.','',host.id)
  if(guest)world.msg('Both saddles on the pedal butter-churn are already busy.','',guest.id)
  return false
 }
 const w=world.w,now=w.time,until=now+cfg.secs,state=w.province.sites.state
 delete host.pair;delete host.sign
 host._pairHp=host.hp
 const hq=host.travel
 state[site.id+'.churn']={prog:0,crank:0,pcrank:0,at:roundN(now,100),solo:guest?'':cfg.resident,pair:guest?1:0,sync:0,done:0,doneAt:0,outcome:''}
 churnMeta.set(world,{
  site:site.id,mark:mark.id,lastRole:-1,lastAt:-99,roleAt:[-99,-99],aldericAt:-1,resetAt:-1
 })
 if(guest){
  delete guest.pair;delete guest.sign
  guest._pairHp=guest.hp
  const gq=guest.travel
  host.doing={k:'churn',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:guest.id,role:0}}
  guest.doing={k:'churn',x:gq.x,y:gq.y+.45,z:gq.z,yaw:gq.yaw,track:{site:site.id,mark:mark.id,start:now,until,pair:host.id,role:1}}
  recordVisit(world,host,site,mark,tell)
  recordVisit(world,guest,site,mark,tell)
  world.emit({type:'site',id:guest.id,site:site.id,mark:mark.id,sound:'creak',partner:host.id})
  world.msg('Toi pis '+guest.name+' embarquez sur les deux selles de la baratte! Pédalez à tour de rôle avec W ou Espace.','creak',host.id)
  world.msg('Tu sautes sur la selle devant '+host.name+'! Pédalez en cadence avec W ou Espace pour battre le beurre.','creak',guest.id)
  return true
 }
 host.doing={k:'churn',x:hq.x,y:hq.y+.45,z:hq.z,yaw:hq.yaw,track:{site:site.id,mark:mark.id,start:now,until,solo:cfg.resident,role:0}}
 recordVisit(world,host,site,mark,tell)
 world.emit({type:'site',only:host.id,id:host.id,site:site.id,mark:mark.id,sound:'creak'})
 world.msg(cfg.residentName+' saute sur la selle d’en face. Pédale avec W ou Espace pis il va te donner la réplique!','creak',host.id)
 return true
}

function finishChurn(world,st,meta,tell){
 const now=world.w.time,state=world.w.province.sites.state
 const batchKey=meta.site+'.churnBatches'
 const batchNum=state[batchKey]=(state[batchKey]||0)+1
 const workers=churnRiders(world,meta.site)
 const paired=!!(st.pair&&workers.length===2)
 let outcomeKind='golden-print'
 for(const r of workers){
  const own=r.wonders??={}
  const res=veuveChurnOutcome(batchNum,{
   paired,
   hasButterStamp:!!r.keeps?.includes('veuve-butter-stamp'),
   hasGanderPaddle:!!r.keeps?.includes('veuve-gander-paddle'),
   gotGrease:!!own[meta.site+'.gotChurnGrease']
  })
  outcomeKind=res.kind
  if(res.rewardKeep){
   r.keeps??=[]
   if(!r.keeps.includes(res.rewardKeep)){r.keeps.push(res.rewardKeep);tell?.(world,r)}
  }
  if(res.rewardGoods){
   if(res.rewardGoods.grease)own[meta.site+'.gotChurnGrease']=1
   give(r,res.rewardGoods);tell?.(world,r)
  }
  if(res.flag&&!r.tales.includes(res.flag)){r.tales.push(res.flag);tell?.(world,r)}
  world.msg(res.line,res.sound,r.id)
  delete r.doing;delete r._pairHp
 }
 st.prog=1;st.done=1;st.doneAt=roundN(now,100);st.outcome=outcomeKind;st.at=roundN(now,100)
 st.pair=0;st.solo=''
 meta.resetAt=now+10
 world.emit({type:'site',site:meta.site,mark:meta.mark,op:'churndone',outcome:outcomeKind,paired})
}

export function churnInput(world,p,tell){
 const d=p?.doing,tr=d?.track
 if(d?.k!=='churn'||!tr)return false
 const state=world.w?.province?.sites?.state,st=state?.[tr.site+'.churn']
 const meta=churnMeta.get(world)
 if(!st||st.done||!meta||meta.site!==tr.site)return false
 const now=world.w.time,role=tr.role?1:0
 if(now-meta.roleAt[role]<.20)return true
 const dt=now-meta.lastAt
 let gain=0
 if(st.pair){
  if(meta.lastRole!==role){
   if(meta.lastRole<0||(dt>=.18&&dt<=1.35)){
    st.sync=min(6,(st.sync||0)+1)
    gain=.095+.015*st.sync
   }else{
    st.sync=1
    gain=.082
   }
  }else{
   st.sync=max(0,(st.sync||0)-1)
   gain=.022
  }
 }else{
  if(meta.lastRole!==0){
   st.sync=min(3,(st.sync||0)+1)
   gain=.064+.008*st.sync
  }else{
   gain=.020
  }
  meta.aldericAt=now+.48
 }
 meta.lastRole=role;meta.lastAt=now;meta.roleAt[role]=now
 st.pcrank=st.crank||0
 st.crank=roundN((st.crank||0)+Math.PI*(st.pair?.95:.75),100)
 st.prog=roundN(min(1,(st.prog||0)+gain),1000)
 st.at=roundN(now,100)
 world.emit({type:'site',site:tr.site,mark:tr.mark,op:'churnpedal',role,sync:st.sync,id:p.id})
 if(st.prog>=1)finishChurn(world,st,meta,tell)
 return true
}

function tickChurn(world,tell){
 const meta=churnMeta.get(world)
 if(!meta)return
 const state=world.w?.province?.sites?.state,st=state?.[meta.site+'.churn']
 if(!st)return
 const now=world.w.time
 const workers=churnRiders(world,meta.site)
 if(st.done){
  if(!workers.length&&meta.resetAt>0&&now>=meta.resetAt){
   st.prog=0;st.crank=0;st.pcrank=0;st.sync=0;st.done=0;st.doneAt=0;st.outcome='';st.pair=0;st.solo='';st.at=roundN(now,100)
   meta.resetAt=-1
  }
  return
 }
 if(!workers.length){
  if(st.pair||st.solo){st.pair=0;st.solo='';st.sync=0}
  return
 }
 if(st.solo&&meta.aldericAt>0&&now>=meta.aldericAt){
  meta.aldericAt=-1
  meta.lastRole=1
  meta.lastAt=now
  st.pcrank=st.crank||0
  st.crank=roundN((st.crank||0)+Math.PI*.72,100)
  st.prog=roundN(min(1,(st.prog||0)+.058),1000)
  st.at=roundN(now,100)
  world.emit({type:'site',site:meta.site,mark:meta.mark,op:'churnpedal',role:1,sync:st.sync})
  if(st.prog>=1)finishChurn(world,st,meta,tell)
 }
}

function startPaired(world,host,guest,site,mark,cfg,tell){
 if(cfg.kind==='race')return startRace(world,host,guest,site,mark,cfg)
 if(cfg.kind==='witness')return startWitness(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='duet')return startDuet(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='signal')return startSignal(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='heliotrope')return startHeliotrope(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='capstan')return startCapstan(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='press')return startPress(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='work')return startWork(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='dive')return startDive(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='treadCart')return startTreadCart(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='saw')return startSaw(world,host,guest,site,mark,cfg,tell)
 if(cfg.kind==='churn')return startChurn(world,host,guest,site,mark,cfg,tell)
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
  :cfg.kind==='heliotrope'?'Hand on the brass heliotrope mirror. Waiting up to '+wait+' s for a sight-vane partner, or press again to '+soloText+'.'
   :cfg.kind==='capstan'?'Shoulder against the ash capstan bar. Waiting up to '+wait+' s for a second hand, or press again to '+soloText+'.'
   :cfg.kind==='press'?'Hand on the oak screw-bar. Waiting up to '+wait+' s for a second turner, or press again to '+soloText+'.'
  :cfg.kind==='treadCart'?'Hand on the pump crossbar. Waiting up to '+wait+' s for a second hand, or press again to '+soloText+'.'
  :cfg.kind==='saw'?'Hand on the crosscut saw. Waiting up to '+wait+' s for a second sawyer, or press again to '+soloText+'.'
  :cfg.kind==='churn'?'Feet on the butter-churn pedals. Waiting up to '+wait+' s for a second pedaller, or press again to '+soloText+'.'
  :cfg.waitMsg?cfg.waitMsg.replaceAll('{wait}',String(wait)).replaceAll('{solo}',soloText)
  :'Waiting up to '+wait+' s for a partner, or press again to '+soloText+'.'
 world.emit({type:'notice',only:p.id,text:waitMsg,sound:'',pairUntil:p.pair.u})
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
  if(k==='duet'||k==='signal'||k==='work'||k==='dive'){
   const st=world.w?.province?.sites?.state?.[track.site+'.'+(track.stateKey||k)]
   if(st&&st.holdAt==null&&st.until>world.w.time)st.until=world.w.time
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
   }else if(k==='dive'){
     if(reason==='disconnect')world.msg(p.name+' left the diving station; reeling the bell up.','',other.id)
     else if(reason==='attack')world.msg('The dive breaks off; hauling the bell up.','',other.id)
     else if(reason==='walk'||reason==='step')world.msg(p.name+' called the dive early; hauling the bell back to deck.','',other.id)
    }else if(k==='work'){
    if(reason==='disconnect')world.msg(p.name+' let go of the rig.','',other.id)
    else if(reason==='attack')world.msg('The heave breaks off.','',other.id)
    else if(reason==='walk'||reason==='step')world.msg(p.name+' stepped back from the rig.','',other.id)
   }else if(k==='treadCart'){
    if(reason==='disconnect')world.msg(p.name+' left the tread cart.','',other.id)
    else if(reason==='attack')world.msg('The trestle run breaks off.','',other.id)
    else if(reason==='walk'||reason==='step')world.msg(p.name+' stepped off the tread cart.','',other.id)
   }else if(k==='churn'){
    if(reason==='disconnect')world.msg(p.name+' hopped off the butter-churn.','',other.id)
    else if(reason==='attack')world.msg('The churning breaks off.','',other.id)
    else if(reason==='walk'||reason==='step')world.msg(p.name+' stepped off the pedal churn.','',other.id)
   }else if(k==='saw'){
    if(reason==='disconnect')world.msg(p.name+' left the saw.','',other.id)
    else if(reason==='attack')world.msg('The sawing breaks off.','',other.id)
    else if(reason==='walk'||reason==='step')world.msg(p.name+' let go of the saw.','',other.id)
   }else{
    if(reason==='disconnect')world.msg(p.name+' left the floor.','',other.id)
    else if(reason==='attack')world.msg('The dance breaks off.','',other.id)
    else if(reason==='walk'||reason==='step')world.msg(p.name+' stepped off the floor.','',other.id)
   }
  }
  return
 }
 if(track?.solo){
  if(k==='duet'||k==='signal'||k==='work'||k==='dive'){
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
   const walkLim=d.k==='dive'?6.5:3.4
    const walked=!q||hypot(d.x-q.x,d.z-q.z)>walkLim||p.flight||p.soar||q.swim||q.row||q.ride||q.cart||q.deck||q.aboard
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
 tickTreadCart(world,tell)
 tickSaw(world,tell)
 tickChurn(world,tell)
 tickDive(world,tell)
}
