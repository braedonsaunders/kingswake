import {warmSpeech} from '../shared/strangers.js'
import {newGround} from './newGround.js'
import {patchAway} from '../shared/driftingHouse.js'
import {pool,crossed} from '../shared/stillPool.js'
import {likeness} from './visages.js'
import {present,dresses} from './figures.js'
import {peopleStep} from './peopleStep.js'
import {women,child,sparring} from '../shared/citizens.js'
import {resident} from './crowd.js'
import {wearTownKit} from './kitOutWear.js'
import {castsNear,worldPose} from '../shared/population.js'
import {deckPlace} from './deckPeople.js'
import {bindStations,stationHand} from './stationHand.js'
import {seeded} from '../shared/rules.js'
import {outfit} from './wardrobe.js'
import {strideOf} from './throng.js'

// What somebody on the roll has on, and the dice it was drawn with.
function dressOf(c,p){
 const r=seeded(p.seed),kind=present(p.as,women.has(p.as))
 if(p.packet){r();r()}else if(c.deck)r()
 const look=p.name&&!p.generated?likeness(p.name,kind,p.dye,p.family,p.people):{...outfit(p.as,r,p.people),...p.look}
 if(p.role==='police'){look.top=0x253442;look.bottom=0x222936}
 if(p.role==='speech'){look.style=1;look.second=0x63352e}
 return {r,kind,look}
}
export function population(throng){
 const live=new Map(),players=[],pose={}
 let frame=0,game,came
 function hold(key,point){
  const q=live.get(key)
  if(!q||!point)return
  if(game?.report&&!(q.asked>game.w.time)){game.report('justice',{op:'greet',key});q.asked=game.w.time+3.5}
  if(!q.held||q.held<frame)q.stop={x:q.x,y:q.y,z:q.z}
  q.held=frame+1;q.face=point
 }
 // Keep special rigs (reins, instruments, scripted work) in the same index.
 function track(key,person,group,x,y,z,a,clip){
  let q=live.get(key)
  if(!q||q.group!==group){
   q?.release?.();q?.hand?.leave()
   q={key,person,group,cast:{id:key.split('.')[0]}}
   live.set(key,q)
  }
  q.person=person;q.x=x;q.y=y;q.z=z;q.a=a;q.clip=clip;q.frame=frame+1
 }
 function update(g,eye){
  if(!g.w||!g.shore)return
  bindStations(throng,g);game=g;frame++
  came??=newGround((g.shore.source||g.shore).country)
  const under=came()
  if(under){
   // worldPose caches the ground under stationary feet. The scratch pose
   // also survives between casts, including across a flight back here.
   pose.chart=null
   for(const q of live.values())if(q.chart&&under(q.gx,q.gz,0)){
    q.chart=null
    if(q.held>=frame&&q.stop)q.stop.y=g.shore.height(q.stop.x,q.stop.z)+q.rise
   }
  }
  players.length=0
  for(const p of g.players||[])if((p.travel||p.flight)&&!p.soar)players.push(p)
  for(const c of castsNear(g.shore,eye,140,g.w)){
   if(c.id===pool&&!crossed(g.p))continue
   const plan=c.prepare?.(g.w,g.shore,players)
   for(const p of c.roster?.(g.w,g.shore,eye,80,players,g.options?.quality,g)??c.people){
    // Landmarks draw their keepers with rigs of their own, from the same plan.
    if(p.rig)continue
    const key=p.key
    // Whoever is holding a blade up for somebody is not also by the fire.
    if(g.w&&sparring(g.w,key)){if(!dresses.has(key)){const {kind,look}=dressOf(c,p);dresses.set(key,{as:kind,look:p.hat?{...look,hat:p.hat}:look})}continue}
    if(patchAway(g,key))continue
    let q=live.get(key)
    if(q?.station||q?.group)q=null
    if(q&&p.deckHull?.kind==='ship'&&p.name!==q.person.name){
     q.hand.shown=false;q.hand.leave();live.delete(key);q=null
    }
    const o=worldPose(c,p,g.w,g.shore,q||pose,players,plan,eye)
    if(!o)continue
    if(!q){
     if(p.home&&p.people)warmSpeech(p.people)
     const {r,look}=dressOf(c,p)
     const hand=stationHand(throng,{as:p.as,look,size:p.size,hat:p.hat,detail:p.detail},null)
     hand.populationKey=key;hand.shotId=child(p)||p.visit?false:key;hand.offset=p.offset??(p.pair!=null?0:r()*6)
     if(p.galley)hand.voice=women.has(p.as)?3+Math.floor(r()*3):Math.floor(r()*3)
     q={...o,person:p,cast:c,hand}
     live.set(key,q)
     if(c.village)q.release=resident(key,()=>throng.actor(hand))
    }
    // They cry out, and afterwards talk it over in low voices.
    const hurt=g.w.province?.casualties?.[key]
    if(hurt?.alarm>g.w.time&&!hurt.raised&&Math.hypot(q.x-eye.x,q.z-eye.z)<30)g.people?.alarm(null,{at:hurt.hit,until:hurt.alarm},g.w.time,q.x,q.y,q.z,women.has(p.as))
    if(p.talk)q.hand.talk=p.talk
    if(p.bow){
     q.hand.bow=true;q.hand.lakeTime=g.w.time
     q.hand.draw=q.held>=frame||q.clip!=='idle'?null:q.at.draw
    }
    q.person=p;q.frame=frame
    if(p.deckHull)deckPlace(g,p,q)
    if(p.deckHull?.kind!=='ship')wearTownKit(q.hand,g.w.province?.outfits?.[key]||p)
    if(q.held>=frame&&!(g.w.province?.casualties?.[key]?.alarm>g.w.time)){
     if(!p.mobile)Object.assign(q,q.stop)
     q.a=Math.atan2(q.x-q.face.x,q.z-q.face.z);q.clip='chat';q.run=g.w.time
    }
    if(!p.mobile&&!c.deck&&!c.site?.settle?.floating)peopleStep(q,g.clock)
    q.hand.put(q.x,q.y,q.z,q.a,q.clip,strideOf(q.hand,q.clip,q.run),q.prop)
   }
  }
  for(const [k,q] of live)if(q.group){
   if(q.frame<frame||!q.group.visible||!q.group.parent)live.delete(k)
  }else if(!q.station&&q.frame!==frame){
   q.release?.();q.hand.shown=false;q.hand.leave();live.delete(k)
  }
 }
 return {live,hold,track,update,wearTownKit,palm:throng.palm,get frame(){return frame}}
}
