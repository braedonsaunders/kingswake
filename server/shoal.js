import {crowns} from '../shared/purse.js'
import {stance} from './combat.js'
import {meet} from './sword.js'
import {fogAt} from '../shared/fog.js'
import {winterWild} from '../shared/winter.js'
import {beside} from './together.js'
import {flying} from '../shared/colours.js'
import {bay,beam,sweep,rampUp,third,shade,tipped,questions,inspection,lee,nightBoat,pause,sight,turning} from '../shared/shoal.js'
import {posture} from '../shared/posture.js'
import {siteById} from '../shared/sites.js'
import {range} from '../shared/navy.js'
import {isNight} from '../shared/talk.js'
import {weatherAt} from '../shared/skies.js'
import {mount} from '../shared/ladders.js'
import {pay} from './goods.js'
import {notice} from './outlaws.js'
import {ring} from './anchorages.js'

// Never trust a reported duration, stance, depth or target. Accumulate only
// consecutive server ticks. Disconnects and sleeping through a watch buy no time.
const watches=new WeakMap()
function clock(r,t){
 let c=watches.get(r)
 if(!c||c.step!==r.s||Math.abs(t-c.time-.1)>.01){
  c={step:r.s,work:0,heat:0}
  watches.set(r,c)
 }
 c.time=t
 return c
}
function seize(world,p,r,cost,line){
 const fine=Math.min(p.gold||0,cost)
 if(fine)pay(p,{gold:fine})
 world.msg((fine?'Lost '+crowns(fine)+'. ':'')+line,'bell',p.id)
 delete r.warn
 p.jobs.rev++
}
function wet(world,p){
 const q=p.travel
 if(q?.rung?.e==='lee'){
  delete q.rung
  Object.assign(q,{swim:true,y:-.59,depth:0})
  world.emit({type:'expedition',only:p.id,travel:q,atYard:false,district:''})
 }
}
export function dropLine(world,p,id){
 if(id==='shoal.supper'&&p.travel?.rung?.id===bay||id==='red.captain'&&p.travel?.rung?.id===id)wet(world,p)
 const r=p.jobs?.open?.[id]
 if(r?.shutter){
  if(r.shutter===p.ship.id)delete p.ship.unlit
  delete r.shutter
 }
}
// The tray is a sealed story parcel. Never mint saleable fish when a job
// is abandoned. A packed hold squeezes it back into view on the next look.
export function answerHail(world,p,entry,choice,target){
 const r=entry.record,s=p.ship
 if(entry.step.trick!=='quay')return answerSearch(world,p,entry,choice,target)
 if(r.impound||r.paid||p.travel||!s?.active||p.own)return
 const say=text=>world.msg(text,'',p.id)
 const look=inspection(world.w,s)
 if(choice===0){
  if(!look.quiet)return say('Slow below 5 mph to open the floor.')
  if(look.room<6)return say('Clear six spaces in the hold first.')
  r.stowed=s.id
  say('Ice over the loose tray. The floor lies flat.')
 }else if(choice===1){
  if(!r.warn||range(s,target)>target.r)return
  if(!pay(p,{gold:4}))return say('The duty hand wants '+crowns(4)+'.')
  r.paid=true
  say(crowns(4)+'. A thumb on the scale. They let you through.')
 }else if(choice===2){
  if(!look.quiet)return say('Ease below 5 mph to reach the stern light.')
  if(r.shutter)dropLine(world,p,entry.id)
  else if(!s.unlit){r.shutter=s.id;s.unlit=true}
 }else return
 p.jobs.rev++
}
// Previous choices are read from the recipient's own book, even if the
// first person to take the job invited a crew with different histories.
export function rigTrick(p,r,k){
 const chose=(id,e)=>p.jobs.done['shoal.'+id]?.e===e
 delete r.answered
 delete r.warn
 switch(k){
  case 'mail':r.decoy=chose('wake','self');break
  case 'belay':r.buyer=chose('belly','lea');break
  case 'measure':r.stamp=chose('nil','stamp');break
  case 'lever':r.twin=chose('saw','pair');break
  case 'bid':r.feel=chose('loft','tuft');r.stone=chose('chain','stone');break
  case 'gleam':r.skiff=chose('pike','chart');break
  case 'pleat':r.helpers=chose('oak','family');r.sewn=chose('cord','seam');break
  case 'till':r.blue=chose('six','blue');break
  case 'pins':case 'chair':r.goose=chose('skirt','goose');r.sewn=chose('cord','seam');break
  case 'tow':r.harness=chose('fare','harness');r.known=chose('inside','name');break
  case 'gate':r.goose=chose('skirt','goose');break
  case 'tail':r.chased=chose('bid','mine');break
  case 'pan':r.weight=chose('spoon','weight');r.quit=chose('gate','quit');r.dog=chose('drawer','drawer');break
  case 'stamp':r.oak=chose('hammer','oak');break
 }
}
function resetTrick(r,t){
 r.s=0;r.t=t
 delete r.warn
 delete r.limit
 delete r.remaining
 delete r.answered
}
const bow=(k,q)=>Math.cos(q.yaw+(k==='mail'?.43:0))>.45
function answerSearch(world,p,entry,i,target){
 const k=entry.step.trick,r=entry.record,q=p.travel||p.ship,t=world.w.time
 if(!Number.isInteger(i)||!questions[k]?.[i]||r.answered||!q||!target||range(q,target)>target.r||p.down||p.soar||p.hp<=0)return
 const fail=line=>world.msg(line,'wood',p.id)
 if(k==='measure'){
  if(!p.travel||q.swim)return
  if((i===0)!==r.stamp)return fail('That won’t match Vernon’s ledger. Try the other entry.')
 }else if(k==='bid'){
  if(!p.travel||!q.swim&&!q.row)return
  if((i===0)!==r.stone)return fail('Remember what you sent back with the purses.')
  if(!tipped(t,r))return fail('The pan is still up. Try again on the low swing.')
 }else{
  if(p.travel||!q.active||q.board||q.hp<=0||Math.abs(q.speed)>=2.4)return fail('Ease below 5 mph first.')
  if(k==='gate'||k==='mail'){
   if(!flying(q)||flying(q)!==r.cloth||(q.uid??q.id)!==r.ship||!bow(k,q))return fail('The same ship and cloth. Show your bow to the north.')
   if(k==='gate'&&!!i!==r.goose)return fail('Who did Céleste put in the chair?')
   if(k==='mail'&&i&&!pay(p,{gold:5}))return fail(crowns(5)+', or let him inspect the hem.')
  }
  if(k==='launch')r.ship=q.uid??q.id
 }
 r.answered=k;p.jobs.rev++
 world.msg(entry.step.log,'success',p.id)
}

export function workTrick(world,p,entry,target){
 const {step,record:r}=entry,k=step.trick,{w}=world,t=w.time
 const q=p.travel||p.ship
 if(r.shutter&&(p.travel||!q?.active||p.hp<=0||p.down||k==='shutter'&&(!isNight(t)||range(q,target)>target.r)))dropLine(world,p,entry.id)
 if(!q||!p.travel&&!q.active||p.hp<=0||p.down||p.justice?.until>t||p.soar)return false
 const d=range(q,target),near=d<=target.r
 if(k==='garden'&&!p.travel&&(q.uid??q.id)!==r.ship){
  resetTrick(r,t);r.s=1;p.jobs.rev++
  world.msg('New tow. Rig the shop again at Low Water.','wood',p.id)
  return false
 }
 if(d>target.r+50){
  if(r.warn){delete r.warn;p.jobs.rev++}
  return false
 }
 const c=clock(r,t),foot=p.travel&&!q.swim&&!q.row&&!q.ride&&!q.rung&&!q.aboard&&!q.deck
 if((k==='snag'||k==='gavel')&&!r.stripped&&!r.forfeit){
  if(c.remaining==null){
   c.remaining=r.remaining??Math.max(0,(r.limit??t)-t)
   r.limit=t+c.remaining;p.jobs.rev++
  }
  r.remaining=c.remaining=Math.max(0,c.remaining-.1)
 }
 const low=foot&&posture(q),moving=c.x!=null&&Math.hypot(q.x-target.x-c.x,q.z-target.z-c.z)>.025
 c.x=q.x-target.x;c.z=q.z-target.z
 const hold=(ok,n)=>{c.work=ok?c.work+1:0;return c.work>=n}
 const tell=(line,sound='')=>world.msg(line,sound,p.id)
 const heat=(risk,limit,line)=>{
  c.heat=Math.max(0,c.heat+(risk?1:-2))
  const warn=c.heat>=4
  if(warn!==!!r.warn){
   if(warn){r.warn=true;tell(line,'wood')}else delete r.warn
   p.jobs.rev++
  }
  return c.heat>=limit
 }
 const free=p.tool==='hands',sail=!p.travel&&q.active&&!q.board&&!q.lift,slow=Math.abs(q.speed)<2.4
 // A search costs the next few seconds of cover, never a passenger.
 if(entry.job.order==='redwake'){
  const watch=(risk,line)=>{
   if(heat(risk,14,line)){
    c.heat=0;c.work=0;delete r.warn;r.held=t+4;p.jobs.rev++
    tell('They search the wrong end. Stay down for four seconds.','wood')
   }
   return !risk&&!r.warn
  }
  if(r.held>t)return false
  const dark=p.tool!=='lantern'
  const punt=q.row&&w.province.skiffs?.[q.row]
  const rowing=punt&&!punt.tied&&q.seat===0
  switch(k){
   case 'lift':case 'papers':case 'shoes':
    return hold(near&&foot&&free&&!moving&&!low,13)
   case 'wedge':case 'thread':case 'fold':case 'clay':case 'bury':
    return hold(near&&low&&free&&!moving,14)
   case 'annis':return near&&foot&&r.played
   case 'burn':case 'resin':return hold(near&&foot&&!moving&&!dark,17)
   case 'smear':return hold(near&&low===2&&!moving,12)
   case 'knock':case 'dim':case 'rinse':
    return hold(near&&low&&!moving&&dark&&(k==='rinse'?pause(t):turning(t)),12)
   case 'picket':{
    const safe=watch(d<10&&(!dark||moving&&turning(t)),'They hear you! Stop while he looks this way.')
    return hold(near&&safe&&!moving&&turning(t)&&(step.frozen?foot||q.ride:rowing),9)
   }
   case 'duel':case 'bind':{
    if(!near||!foot||p.tool!=='sword'){delete c.beat;return false}
    const beat=Math.floor(t/3)
    if(c.beat==null)c.beat=beat
    if(c.beat===beat)return false
    c.beat=beat
    // Neither man is a damage target. Use the same stance and stamina
    // as a shore duel. Even losing the exchange leaves both alive.
    const met=meet(p,stance(world.marches,p),t,'cut',1)
    if(met==='parry'||met==='block'){
     r.guards=(r.guards||0)+1;p.jobs.rev++
     tell(r.guards===1?'Steel on steel. Once more.':'You have his blade.','wood')
     return r.guards>=2
    }
    c.hits=(c.hits||0)+1
    if(c.hits===3&&k==='duel'){
     ;(r.routes??={})[r.s+1]='yielded'
     tell('He takes your sword. Both of you are safe.')
     return true
    }
    tell('His point touches your coat. Guard the cut.','wood')
    return false
   }
   case 'teeth':{
    const help=p.jobs.done['red.decline']?.e==='refuse'
    return hold(near&&low&&!moving&&pause(t),help?6:16)
   }
   case 'oar':{
    const fog=fogAt(t,q.x,q.z).inside>.22
    return hold(near&&dark&&fog&&(step.frozen?low:rowing||q.swim),10)
   }
   case 'pennant':{
    const safe=watch(d<6&&(!dark||turning(t)&&moving),'He turns with the oar. Stay still.')
    return hold(near&&safe&&(step.frozen?low===2:q.swim&&q.depth>.55),12)
   }
   case 'well':
    if(!step.frozen)return hold(near&&q.swim&&q.depth>=1,9)
    if(hold(near&&low&&!moving,18)){
     const {x,z}=target
     if(!winterWild(world.atlas,w.province,x,z,2))return tell('The ice is protected here. Come back at thaw.')
     ;(w.province.breathing??=[]).push({x,z,until:t+180,ember:true})
     tell('Ice through! Dive at the float.','wood')
     c.work=0
    }
    return false
   case 'flap':return hold(near&&foot,5)
   case 'inspect':return hold(near&&foot&&dark&&!low&&!moving,18)
   case 'muster':case 'ports':return hold(near&&p.travel&&!dark&&!moving,12)
   case 'tally':return hold(near&&low&&!moving,16)
   case 'sock':return hold(near&&(step.frozen?low:q.swim),24)
   case 'founder':return hold(near&&p.travel,32)
   case 'seam':case 'hoops':case 'bung':case 'count':case 'warp':case 'halyard':{
    const pulling=k==='warp'||k==='halyard'
    const ready=pulling&&!step.frozen?rowing||q.swim:k==='bung'||k==='seam'?low===2:low
    const moment=k==='seam'||k==='halyard'?turning(t):k==='bung'||k==='warp'?pause(t):!pause(t)
    const safe=watch(near&&(!dark||!ready),'They hear you. Down and lights out!')
    return hold(safe&&near&&ready&&moment&&(!moving||pulling),12)
   }
   case 'scuttle':{
    if(!p.travel||!isNight(t))return false
    if(p.jobs.done['red.rate']?.e==='rate'&&!r.short){r.short=true;p.jobs.rev++}
    const safe=watch(d<6&&(!dark||sight(w,r,q,sweep(w,r,target))),'Stay below the rail. Wait for the beam.')
    if(!step.frozen&&near&&q.swim&&q.depth<.35&&safe){
     mount(q,{...target,b:{id:entry.id},e:'lee',y0:-.59,y1:2.2})
     q.yaw=Math.PI/2;q.pitch=.21
     world.emit({type:'expedition',only:p.id,travel:q,atYard:false,district:''})
    }
    if(hold(near&&safe&&(step.frozen?low===2:q.rung?.id===entry.id&&q.y>=.6),11)){
     if(!step.frozen)wet(world,p)
     return true
    }
    return false
   }
   case 'trail':case 'heels':case 'stitch':{
    if(!p.travel||!isNight(t))return false
    const hiding=k==='stitch'?step.frozen?low:foot||q.swim:low
    const safe=watch(d<6&&(!dark||!hiding||moving&&turning(t)),'He turns. Keep low and still.')
    return hold(safe&&near&&hiding&&dark&&!moving&&!turning(t),10)
   }
   case 'catch':case 'heel':case 'toe':case 'aboard':
    return hold(near&&foot&&q.rideSite?.id===step.at&&(k==='aboard'||(k==='catch'?low===2:low)),12)
   case 'lid':case 'dip':case 'sheets':{
    if(!p.travel)return false
    const mate=k==='sheets'&&near&&beside(world,p,12).find(o=>{
     const a=o.travel
     return a&&o.tool==='lantern'&&!a.swim&&range(a,target)>3&&range(a,target)<10
    })
    if((mate?.id||0)!==(r.shade||0)){
     if(mate)r.shade=mate.id
     else delete r.shade
     p.jobs.rev++
    }
    const covered=k==='dip'&&step.frozen&&low===2
    const safe=watch(d<5&&!covered&&(!dark||sight(w,r,q,sweep(w,r,target))),'The lamp swings back. Hide!')
    const ready=k==='sheets'?low&&!moving:step.frozen?low:k==='lid'?rowing:q.swim
    return hold(safe&&near&&ready&&dark,mate?5:12)
   }
   case 'stroke':{
    const driving=p.travel&&(step.frozen?foot||q.ride:rowing)
    const safe=watch(driving&&d<12&&moving&&pause(t),'The tail hears you! Stop between strokes.')
    return hold(near&&driving&&moving&&safe&&!pause(t),4)
   }
   case 'wax':case 'seal':case 'hymn':case 'labels':{
    const copying=k==='wax'||k==='seal'
    const ready=copying?low===2:low
    const safe=watch(near&&(!ready||!dark),'They look down. Put the light out and get low.')
    const moment=copying?pause(t):k==='labels'?turning(t):!pause(t)
    return hold(safe&&near&&ready&&dark&&moment&&!moving,10)
   }
  }
 }
 switch(k){
  case 'flash':return hold(near&&foot&&p.tool==='lantern',9)
  case 'screen':{
   if(r.lostGlass)return hold(near&&q.swim&&q.depth>.7,11)
   if(!p.travel)return false
   if(heat(p.tool==='lantern'||!low&&!q.swim||q.swim&&q.depth<.45,36,'The launch is turning! Hood your light, crouch or dive. '+crowns(7)+' at risk.')){
    r.lostGlass=true
    seize(world,p,r,7,'They broke the glass. Swim out to the red float and dive for the spare.')
    return false
   }
   return hold(near&&low&&p.tool!=='lantern'&&!moving,15)
  }
  case 'drum':return hold(near&&low&&!moving,19)
  case 'hook':return hold(near&&q.swim&&q.depth>.65&&rampUp(t),9)
  case 'bend':case 'tow':
   if(!near||!sail)return false
   if(!flying(q)){
    if(!c.told)tell('Hoist a flag in Orders. Still Water teaches false colours.')
    c.told=true;return false
   }
   if(!hold(k==='bend'||slow,r.harness?12:24))return false
   r.cloth=flying(q);r.ship=q.uid??q.id
   return true
  case 'wet':return hold(near&&q.swim&&q.depth>.66,13)
  case 'belay':return hold(near&&low&&free,r.buyer?9:14)
  case 'lift':return hold(near&&foot&&free&&!moving,10)
  case 'stack':return hold(near&&low&&!moving,12)
  case 'measure':case 'mail':case 'gate':case 'pocket':case 'bid':case 'launch':{
   if(!near)return false
   if(r.answered===k)return true
   if(k==='mail'||k==='gate'){
    if(!sail)return false
    const valid=flying(q)&&flying(q)===r.cloth&&(q.uid??q.id)===r.ship
    if(heat(!valid||!slow||!bow(k,q),r.decoy||r.known?92:63,'The glass is on your stern! Turn away and slow down.')){
     seize(world,p,r,5,'They saw the switch. A fresh lookout takes the outer buoy.')
     resetTrick(r,t)
    }
   }
   return false
  }
  case 'clutch':case 'prism':case 'waltz':case 'snag':{
   if(k==='snag'){
    if(r.stripped){
     if(hold(near&&low,22)){
      resetTrick(r,t);r.visits=p.wonders?.['chain-strider.do.brake-clutch']||0
      delete r.stripped;p.jobs.rev++
      tell('The line holds. Back to the crown brake.','wood')
     }
     return false
    }
    if(r.remaining<.001){
     r.stripped=true
     seize(world,p,r,10,'The clutch ran out! Mend the line by the tally board on the opposite hull.')
     return false
    }
    if(r.limit-t<9&&!r.warn){r.warn=true;p.jobs.rev++;tell('Nine seconds to the last tooth!','bell')}
   }
   if(!near||!foot||!(p.wonders?.[step.use]>r.visits))return false
   if(k==='clutch'&&q.y<8||k==='prism'&&q.y<10)return false
   if(k==='clutch'){
    r.remaining=34;r.limit=t+r.remaining
    tell('Thirty-four seconds. Down the east stairs and aft to the winch.','bell')
   }
   if(k==='snag')delete r.warn
   return true
  }
  case 'lever':return hold(near&&foot&&!!low===r.twin&&!moving,15)
  case 'can':return hold(near&&(q.swim||q.row),10)
  case 'gleam':return hold(near&&q.swim&&(r.skiff||q.depth>.83),12)
  case 'hoop':case 'pleat':return hold(near&&low&&(k==='pleat'&&r.helpers||third(t)),7)
  case 'wreck':return hold(near&&low&&q.floatPost==='bones',11)
  case 'till':case 'pins':{
   if(!near||!foot||k==='till'&&q.floatPost!=='bones')return false
   const clear=(k==='till'?!r.blue:r.goose)||shade(t)
   if(heat(!low||moving&&!clear,19,'Down! The clerk has stopped to listen.')){
    seize(world,p,r,4,'He found the first pin. Distract him again.')
    resetTrick(r,t);return false
   }
   return hold(low&&!moving&&clear,r.sewn?10:17)
  }
  case 'chair':return hold(near&&foot&&(r.goose||!low),13)
  case 'tail':return hold(near&&sail&&(r.chased?q.speed>3.13:q.speed>1.35&&q.speed<5),18)
  case 'pan':
   if(hold(near&&foot&&!low&&!moving,13)){
    r.remaining=12+(r.weight?4:0)+(r.quit?4:0)+(r.dog?3:0)
    r.limit=t+r.remaining
    tell('Now! Across to the other pan before the hammer falls.','bell')
    return true
   }
   return false
  case 'gavel':
   if(r.forfeit)return hold(near&&q.swim&&q.depth>1.15,18)
   if(r.remaining<.001){
    r.forfeit=true
    seize(world,p,r,16,'Sold! The lookout dropped the contracts under the red float. Dive for them.')
    ring(world,'haven-gallows')
    return false
   }
   if(r.limit-t<6&&!r.warn){r.warn=true;p.jobs.rev++;tell('Going twice! Get your weight down.','wood')}
   return hold(near&&low&&!moving,12)
  case 'stamp':return hold(near&&foot&&free,r.oak?9:14)
  case 'garden':return hold(near&&sail&&(q.uid??q.id)===r.ship&&q.speed>2.25&&Math.cos(q.yaw+siteById.get(step.at).yaw)<-.48,18)
  case 'scale':case 'pole':case 'lamp':case 'wheel':{
   // The work belongs to this player, not whoever last used the site.
   if(!foot||!near||!(p.wonders?.[step.use]>r.visits))return false
   if(k!=='wheel')return true
   const grip=p.doing?.track
   return hold(grip?.site===step.at&&grip.mark==='do.mill-grapple-winch'&&pause(t),8)
  }
  case 'nets':case 'ice':return hold(near&&low&&!moving,16)
  case 'corks':case 'tags':{
   if(heat(!low||moving&&turning(t)||q.tool==='lantern',17,'A cork rattles. Down, and keep still!')){
    r.s=0;r.t=t;delete r.warn;p.jobs.rev++
    tell('The alderman flew back to his perch. Try again behind the nets.','wood')
    return false
   }
   return hold(near&&low&&!moving&&!r.warn,7)
  }
  case 'stern':case 'rope':case 'lace':{
   if(r.cut)return hold(near&&q.swim&&q.depth>1.1,15)
   if(!p.travel||q.row||q.ride)return false
   const lamp=beam(w,r),submerged=q.depth>.44
   const rain=weatherAt(t,q.x,q.z).rain
   // Use the same hearing as the shore sentry. At the foot of the rope
   // the hull screens the swimmer. A gun still carries across the bay.
   const heard=lamp.lit&&!submerged&&!q.rung&&notice({...lamp,angle:lamp.angle+Math.PI,task:'lookout'},
    {...q,gunAt:p.gunAt,moving:moving?t:-1},t,rain,()=>false)
   if(heard&&!(r.heard>t-3)){
    r.heard=t+2.5;p.jobs.rev++
    tell('A splash. The lookout swings the light round.','wood')
   }
   if(heat(sight(w,r,q)||lamp.lit&&!submerged&&q.tool==='lantern',23,'In the light! Dive or slide down. '+crowns(8)+' at risk.')){
    r.cut=true;r.s=2;delete r.grip
    wet(world,p)
    seize(world,p,r,8,'They cut the sail loose! Follow the red float down.')
    ring(world,bay)
    return false
   }
   if(k==='stern')return hold(near&&q.swim&&submerged,5)
   if(q.rung)c.climbed=true
   if(c.climbed&&!q.rung){
    if(!near||submerged)c.climbed=false
    return false
   }
   if(!q.rung&&near&&q.swim&&!submerged){
    const {s,rope,h}=lee(w)
    r.grip=rope
    mount(q,{...rope,b:{id:bay},e:'lee',y0:-.59,y1:h.floorY+.6})
    q.yaw=s.yaw-Math.PI/2+.48;q.pitch=.28
    world.emit({type:'expedition',only:p.id,travel:q,atYard:false,district:''})
    p.jobs.rev++
    return k==='rope'
   }
   if(k==='lace'&&hold(near&&q.rung?.e==='lee'&&q.y>=.6&&!r.warn&&!sight(w,r,q),20)){
    wet(world,p)
    return true
   }
   return false
  }
  case 'quay':{
   if(p.travel||!near)return false
   const paper=p.jobs.done['shoal.alderman']?.e,look=inspection(w,q)
   if(r.impound)return hold(look.quiet,22)
   if(r.stowed&&look.room<6){delete r.stowed;p.jobs.rev++;tell('Cargo lifted the loose floor. Make room or turn away.')}
   const pass=look.covered||look.quiet&&(r.paid||r.stowed===q.id||paper==='receipt'||paper==='berth'&&d>75)
   if(heat(!pass,Math.round(120+look.conceal*50),'Customs hail! Answer in Quests. '+crowns(6)+' and the tray at risk.')){
    dropLine(world,p,entry.id)
    r.impound=true
    seize(world,p,r,6,'Tray seized. Find the duplicate at the red float.')
    return false
   }
   if(!hold(pass,24))return false
   dropLine(world,p,entry.id)
   return true
  }
  case 'wake':{
   if(p.travel||!isNight(t))return false
   const boat=nightBoat(w,t)
   if(hold(near&&range(q,boat)>115&&q.speed>1&&Math.cos(q.yaw-boat.yaw)>.3,28)){
    r.hail={x:q.x,z:q.z,yaw:q.yaw}
    tell('A cradle in the skiff! Slow down to close the shutter.','wood')
    return true
   }
   return false
  }
  case 'shutter':{
   if(p.travel||!near||!isNight(t))return false
   const slow=Math.abs(q.speed)<2.4
   if(slow&&!q.unlit&&!p.own){q.unlit=true;r.shutter=q.id}
   if(!slow&&r.shutter)dropLine(world,p,entry.id)
   if(hold(slow,p.jobs.done['shoal.supper']?.e==='own'?65:36)){
    if(r.shutter)dropLine(world,p,entry.id)
    return true
   }
   return false
  }
  case 'bolts':case 'legs':return hold(near&&q.swim&&q.depth>1.25,13)
  case 'hat':return hold(near&&low&&!p.worn?.head&&!q.worn?.head,9)

 }
 return false
}
