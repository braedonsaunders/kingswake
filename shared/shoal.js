import {crowns} from './purse.js'
import {chainStriderPose} from './chainStrider.js'
import {movingToWorld} from './movingSites.js'
import {postDecks} from './seaDecks.js'
import {floatingPoint} from './floatingDeck.js'
import {mistHookCycle} from './mistHook.js'
// Marks move with the work. The book, the lookout and the helmsman read
// the same bearing, including after the cutter or Ada has been taken.
import {shipLoad,holdLimit} from './goods.js'
import {offset,range} from './navy.js'
import {form} from './hullDeck.js'
import {havenById} from './anchorages.js'
import {courseOf,huntById,patrolAt} from './patrols.js'
import {isNight} from './talk.js'
import {posture} from './posture.js'
import {fogAt} from './fog.js'
import {weatherAt} from './skies.js'

export const bay='haven-lampblack'
export const piling=havenById.get(bay).berths[0]
const run=huntById.get('night')
export function lee(w){
 const e=w?.fleet?.enemies?.find(o=>o.haven===bay&&!o.post&&o.watch&&o.hp>0&&range(o,piling)<4)
 const s=e||piling,h=form(e?.hull||'mackinaw')
 return {s,h,rope:offset(s,h.beam+1.08,h.half*.78),stern:offset(s,0,h.half+1.8),empty:!e}
}
export function nightBoat(w,time){
 const fleet=w?.fleet
 return fleet?.enemies&&!fleet.hunts?.night?.winter&&!fleet.hunts?.night?.lost?.[0]?courseOf(fleet,run,time):patrolAt(run,time)
}
export function trickTarget(entry,at,time,w){
 const {record:r,step}=entry,k=step.trick
 let point=at,radius=step.r,name=step.label
 if(k==='scuttle'&&r?.b?.[0]===1)point={...at,x:at.x+10}
 else if(k==='stern'||k==='rope'||k==='lace'){
  const l=lee(w)
  if(r?.cut){
   point=offset(piling,15,-34);radius=3;name='Dive for the cut sail under the red float'
  }else{
   point=k==='stern'?l.stern:l.rope
   if(k==='lace'&&r?.grip)point=r.grip
  }
 }else if(k==='wake'){
  point=offset(nightBoat(w,time),0,205)
 }else if(k==='shutter')point=r?.hail||at
 else if(k==='quay'&&r?.impound){
  point={x:-2028,z:-8924};radius=28;name='Stop alongside the seizure float for the buyer’s duplicate'
 }
 return {...at,x:point.x,z:point.z,r:radius,name,kind:'reach',...loadPoint(k,r||{},time,w)}
}
// Each pass lingers on the return. A splash turns the glass towards the
// rope early. The warm strip on the water follows this angle too.
export function beam(w,r){
 const time=w.time,{s,h,empty}=lee(w)
 const from=offset(s,h.beam*.82,-1)
 const searching=r?.heard>time
 const angle=-s.yaw+(searching?.08:1.35+1.53*Math.cos(time*.57))
 return {...from,y:h.floorY+1.3,angle,searching,lit:!empty&&!w.province?.encounters?.[bay]?.cleared}
}
export const turning=t=>t%8>5.4
export const pause=t=>t%7>4.2
export function sweep(w,r,target){
 const diverted=!!r.shade||r.short&&pause(w.time)
 return {x:target.x-8,z:target.z,y:2.55,lit:true,
  angle:diverted?-.4:Math.PI/2+1.17*Math.cos(w.time*.89)}
}
export function sight(w,r,q,lamp=beam(w,r)){
 const dx=q.x-lamp.x,dz=q.z-lamp.z,d=Math.hypot(dx,dz)
 if(!lamp.lit||d>25||q.depth>.44||q.rung&&q.y<.16)return false
 const across=Math.abs(dx*Math.cos(lamp.angle)-dz*Math.sin(lamp.angle))
 return across<1.5+.25*d&&dx*Math.sin(lamp.angle)+dz*Math.cos(lamp.angle)>0
}
export function inspection(w,s){
 const {time}=w,fog=fogAt(time,s.x,s.z).inside,rain=weatherAt(time,s.x,s.z).rain
 const quiet=Math.abs(s.speed)<2.4
 const dark=isNight(time),conceal=Math.max(fog,rain*.5,dark?.35:0)
 const room=holdLimit(s)-shipLoad(s)
 return {quiet,room,covered:quiet&&(fog>.4||rain>.65||dark&&s.unlit),conceal}
}
export function instruction(k,q,w,r,target,step,tool){
 const low=posture(q),t=w.time
 switch(k){
  case 'trail':case 'heels':case 'stitch':
   if(!isNight(t))return 'Wait till dark · The customer comes after the lamps go out'
   if(k==='stitch')return step.frozen?'Kneel at the sledge · Find the red thread':'Feel under the tongue · Stay still'
   return turning(t)?'He looks back · Freeze':low?'Follow the boots · Keep low':'Crouch and put out your light'
  case 'catch':return low===2?'Keep your thumb on the catch':'Lie flat between the boards'
  case 'lid':case 'dip':case 'sheets':
   if(r.shade)return 'He’s following the other lamp · Kneel behind the sheet'
   if(sight(w,r,q,sweep(w,r,target)))return k==='dip'?(step.frozen?'Lie flat on the ice':'Dive below the light'):'In the light · Wait for the sweep to pass'
   if(k==='sheets'&&tool==='lantern')return 'Stand off to the side · Keep the lamp up for your mate'
   return target.name
  case 'stroke':return pause(t)?'Quiet! Let it glide.':step.frozen?'The sledge bell rings · Pull!':'The ferry rattles · Row!'
  case 'wax':case 'seal':return low!==2?'Lie flat at the edge of the pay table':pause(t)?'Now! Press up through the knot':'Wait for the hammer to stop'
  case 'hymn':return pause(t)?'They draw breath · Hands off':'They sing · Crouch to pull the charge'
  case 'duel':case 'bind':{
   const wind=tool!=='sword'?'Draw your sword':t%3>1.8?'Guard now!':'Watch his shoulder'
   return (k==='duel'?'Surrender · E  |  ':'')+wind+' · '+(r.guards||0)+' / 2'
  }
  case 'teeth':return pause(t)?'Missing tooth · Kneel and haul':'One · Two · Three · Wait for the gap'
  case 'picket':return turning(t)?'He looks this way · Stop':'Keep the light out · Move'
  case 'oar':return fogAt(t,q.x,q.z).inside>.22?target.name:'Wait for a fog bank before dawn · Listen for the scrape'
  case 'knock':case 'dim':return turning(t)?target.name:'Kneel with your light out. Wait for his back to turn.'
  case 'rinse':return pause(t)?'Scrub now · Stay low':'Wait for the sheets to drop'
  case 'scuttle':
   if(!isNight(t))return 'Wait for dark to board'
   if(sight(w,r,q,sweep(w,r,target)))return 'Search lamp · Keep below the rail'
   return step.frozen?'Lie flat at the scuttle':q.rung?(q.y<.6?'Climb halfway up the rope':'Hold on the rope'):'Surface by the rope'
  case 'seam':case 'halyard':return turning(t)?target.name:'Wait for him to turn'
  case 'hoops':case 'count':return pause(t)?'Stay still · Wait for the next count':target.name
  case 'bung':case 'warp':return pause(t)?target.name:'Wait for slack'
  case 'labels':return turning(t)?'He’s looking away · Kneel by the boots':'Wait for the clerk to turn'
  case 'nets':return low?'Keep still. Watch the bird.':'Crouch behind the nets'
  case 'corks':case 'tags':return turning(t)?'He turns! Stay still.':low?'Keep low. Move now.':'Down! The corks will rattle.'
  case 'stern':case 'rope':case 'lace':
   if(r.cut)return 'Red float · Dive below the broken line'
   if(!beam(w,r).lit&&k==='stern')return 'Empty berth · Dive under the mooring'
   if(sight(w,r,q))return q.rung?'Slide down into shadow!':'Dive! Get below the beam'
   if(k==='stern')return 'Swim under the stern · Dive to hide'
   if(!q.rung)return 'Dip under · Surface at the rope to take hold'
   if(q.y<.16)return sight(w,r,{...q,y:1})?'Hidden · Wait for shadow':'Climb halfway while the light is away'
   return q.y<.6?'A little higher':'Hold still · Unlace the sail'
  case 'wheel':return pause(t)?'Hold the grapple · The wheel is still':'Work the winch · Keep the line taut'
  case 'wake':return isNight(t)?'Follow astern · Stay beyond 115 m':'Follow the wake after dusk'
  case 'shutter':return 'Ease below 5 mph to shutter the light'
  case 'quay':
   if(r.impound)return 'Stop at the seizure float'
   if(r.paid)return 'Pass bought · Slow below 5 mph'
   if(r.warn)return 'Hailed · Ease below 5 mph, break away or answer in Quests'
   return r.stowed?'Tray hidden · Ease below 5 mph':'Loose tray · Open Quests to stow or answer the watch'
  case 'hat':return 'Bareheaded · Duck beneath the pole'
 }
 return signal(k,q,w,r)
}
// Carry only live coordinates in the journal. A private recovery never
// moves the other crew's marker or resets a cleared anchorage.
function loadPoint(k,r,t,w){
 const deck=(x,z)=>movingToWorld(x,z,chainStriderPose(t,w?.province?.sites?.state))
 if(r.stripped&&k==='snag')return {...deck(-4.25,7.35),r:1.8,name:'Shelter by the tally board · Crouch to splice the rope'}
 if(k==='screen'&&r.lostGlass)return {x:-1889.85,z:6042.26,r:2.6,name:'Dive by the black gig for the spare glass'}
 if(k==='gavel'&&r.forfeit)return {...offset(havenById.get('haven-gallows'),12,-33),r:4,name:'Dive under the red float to recover the contracts'}
 if(k==='wreck'||k==='till')return floatingPoint(postDecks.get('bones'),k==='wreck'?-3:.25,k==='wreck'?0:1.38,t)
 if(k==='chair'||k==='pins')return offset(havenById.get('haven-bolt'),k==='chair'?-5:1,-9)
 if(k==='pan'||k==='gavel')return offset(havenById.get('haven-gallows'),k==='pan'?-5:4,-5.4)
 if(k==='bid'||k==='can'){
  const active=mistHookCycle(t,w?.province?.sites?.state).active
  return {x:21200,z:active?4216:4238,ring:active}
 }
}
export const rampUp=t=>t%8<4
export const third=t=>t%3.6>=2.2
export const shade=t=>t%9<5.6
export const tipped=(t,r)=>t%8<(r.feel?5:3)
export const questions={
 mail:['Offer the hem for inspection','Refuse the search and pay '+crowns(5)],
 measure:['Show Vernon’s stamp','Count the hat as a second hand'],
 bid:['Set down a bidding stone','Wait for the clerk to drop his purse'],
 gate:['Invite the lady to dance','Open the goose’s travelling basket'],
 pocket:['Raise the yellow pocket'],
 launch:['Run up the stamp and the yellow pocket']
}
export function signal(k,q,w,r){
 const t=w.time
 switch(k){
  case 'flash':return 'Lift your lantern between the reeds'
  case 'screen':return r.lostGlass?'Red float · Dive for the spare glass':r.warn?'Douse the light! Get low behind the far screen':'Put the lantern away and crouch behind the second screen'
  case 'drum':return 'Crouch beside the chain. Listen for the second drum.'
  case 'hook':return rampUp(t)?'Ramp up · Dive to free the hook':'Hold clear. The chain is tightening.'
  case 'bend':return 'Hoist a flag before the outer buoy · Orders'
  case 'mail':return 'Keep your bow north-west and slow below 5 mph · Answer in Quests'
  case 'wet':return 'Dive below the yellow boards'
  case 'belay':return 'Crouch at the west tackle with both hands free'
  case 'lift':return 'Sheathe your tools and stand by the stack'
  case 'stack':return 'Set it down on your knees'
  case 'measure':return 'Show the watch your reckoning in Quests'
  case 'clutch':case 'prism':case 'waltz':return 'Use the marked station · Use again for a local hand'
  case 'snag':return r.stripped?'Crouch beside the tally board to mend the line':'Work the starboard winch · '+Math.max(0,Math.ceil(r.limit-t))+' s before the clutch slips'
  case 'lever':return r.twin?'Crouch beside the two short boards':'Stand still and lean on the long board'
  case 'can':return 'Swim to the copper speaking tube'
  case 'bid':return r.bid?'Bid accepted':tipped(t,r)?'Pan down · Bid in Quests':'Keep still. Feel for the weight.'
  case 'gleam':return r.skiff?'Swim out to the pilots’ skiff':'Dive below the line of yellow light'
  case 'hoop':case 'pleat':return third(t)?'Three · Crouch now':'Wait on the beat · '+(t%3.6<1.1?'One':'Two')
  case 'wreck':return 'Board the Broken Keel · Crouch at the rail'
  case 'till':return r.blue&&!shade(t)?'Blue boots! Stop moving.':'Stay low beside the pan'
  case 'chair':return 'Slip ashore with the chair'
  case 'pins':return shade(t)?'Crouch under the counter · Work the pins':'Keep very still'
  case 'tow':return 'Fly a flag and slow below 5 mph to rig the load'
  case 'gate':return 'Keep the stern away · Offer the chair in Quests'
  case 'tail':return r.chased?'Keep moving past the gig above 7 mph':'Follow the gig between 3 and 11 mph'
  case 'pocket':return 'Slow below 5 mph and signal in Quests'
  case 'pan':return 'Stand still on the west pan'
  case 'gavel':return r.forfeit?'Dive below the float for the contracts':'Cross and crouch on the east pan · '+Math.max(0,Math.ceil(r.limit-t))+' s'
  case 'stamp':return 'Raise the stamp with both hands free'
  case 'launch':return 'Slow at the float and hoist in Quests'
  case 'garden':return 'Lookout · Hold the south-west course above 5 mph'
 }
}
