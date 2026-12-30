import {sundayBest} from './portsCitiesRush.js'
import {likeness} from './visages.js'
import {present} from './figures.js'
import {women} from '../shared/citizens.js'
import {resident} from './crowd.js'
import {wearTownKit} from './kitOutWear.js'
import {castsNear,worldPose} from '../shared/population.js'
import {child,absent,reactionAt} from '../shared/citizens.js'
import {seeded} from '../shared/rules.js'
import {outfit} from './wardrobe.js'
import {strideOf} from './throng.js'

const games=new WeakMap()
export function population(throng){
 const live=new Map(),players=[],pose={}
 let frame=0,game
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
   q={key,person,group,cast:{id:key.split('.')[0]}}
   live.set(key,q)
  }
  q.x=x;q.y=y;q.z=z;q.a=a;q.clip=clip;q.frame=frame+1
 }
 function update(g,eye){
  if(!g.w||!g.shore)return
  games.set(throng,g);game=g;frame++
  players.length=0
  for(const p of g.players||[])if((p.travel||p.flight)&&!p.soar)players.push(p)
  for(const c of castsNear(g.shore,eye,140,g.w)){
   const plan=c.prepare?.(g.w,g.shore,players)
   for(const p of c.roster?.(g.w,g.shore,eye,80,players)??c.people){
    const key=p.key
    let q=live.get(key)
    if(q?.station)q=null
    const o=worldPose(c,p,g.w,g.shore,q||pose,players,plan)
    if(!o)continue
    if(!q){
     const r=seeded(p.seed),kind=present(p.as,women.has(p.as))
     if(p.packet){r();r()}else if(c.deck)r()
     const look=p.name?likeness(p.name,kind,p.dye,p.family):{...outfit(p.as,r),...p.look}
     if(p.sunday)sundayBest(p.as,look,p.talk.seed,p.work)
     if(p.role==='police'){look.top=0x253442;look.bottom=0x222936}
     if(p.role==='speech'){look.style=1;look.second=0x63352e}
     const hand=throng.add({as:p.as,look,size:p.size,hat:p.hat,detail:p.detail})
     hand.populationKey=key;hand.shotId=child(p)?false:key;hand.offset=p.offset??(p.pair!=null?0:r()*6)
     q={...o,person:p,cast:c,hand}
     live.set(key,q)
     if(c.village)q.release=resident(key,()=>throng.actor(hand))
    }
    if(p.talk)q.hand.talk=p.talk
    q.person=p;q.frame=frame
    wearTownKit(q.hand,g.w.province?.outfits?.[key]||p)
    if(q.held>=frame&&!(g.w.province?.casualties?.[key]?.alarm>g.w.time)){
     Object.assign(q,q.stop);q.a=Math.atan2(q.x-q.face.x,q.z-q.face.z);q.clip='chat';q.run=g.w.time
    }
    q.hand.put(q.x,q.y,q.z,q.a,q.clip,strideOf(q.hand,q.clip,q.run),q.prop)
   }
  }
  for(const [k,q] of live)if(q.group){
   if(q.frame<frame||!q.group.visible||!q.group.parent)live.delete(k)
  }else if(!q.station&&q.frame!==frame){q.release?.();q.hand.shown=false;q.hand.leave();live.delete(k)}
 }
 return {live,hold,track,update,get frame(){return frame}}
}

// A ship or a house can own the attachment points for a hand. Its author
// supplies the station. This driver owns visibility, reactions and identity.
export function stationHand(throng,person,key){
 const hand=throng.add(person),{put,hide,leave}=hand
 const q={person,hand,station:true,cast:{}}
 function release(){
  if(q.live?.get(q.key)===q)q.live.delete(q.key)
 }
 hand.hide=()=>{release();hide()}
 hand.leave=()=>{release();leave()}
 hand.put=(x,y,z,a,clip,run,prop)=>{
  const game=games.get(throng),k=key??hand.shotId
  if(!game||!k){put(x,y,z,a,clip,run,prop);return}
  if(absent(game.w,k)){hand.hide();return}
  if(q.key!==k)release()
  q.cast.id=k.slice(0,k.lastIndexOf("."));q.live=game.population.live;q.key=hand.populationKey=k;hand.shotId=child(person)?false:k
  const old=q.live.get(k)
  if(old&&!old.station){old.release?.();old.hand.leave()}
  q.live.set(k,q)
  const f=game.w.province.justice?.flights?.[k]?null:reactionAt(game.w,k)
  if(f){
   a=f.a;clip=f.clip;run=f.run;prop=null
  }else if(q.face&&q.held>=game.population.frame){
   if(!person.mobile){x=q.stop.x;y=q.stop.y;z=q.stop.z}
   a=Math.atan2(x-q.face.x,z-q.face.z);clip='chat';run=game.w.time;prop=null
  }
  Object.assign(q,{x,y,z,a,clip,run,prop})
  if(!hand.resident&&!person.ship)wearTownKit(hand,game.w.province?.outfits?.[k]||person)
  put(x,y,z,a,clip,run,prop)
 }
 return hand
}

// A few jobs need a rig fixed to a ladder, a workbench or a rolling deck.
// Override the job after its hand grips have been posed.
export function reactFigure(person,f){
 const b=person.bones||person.b
 if(!b?.hips||!b?.chest||!f)return
 if(f.clip==='crouch'){
  b.hips.position.y-=.29
  b.chest.rotation.x=-.65
  b.head.rotation.x=.38
 }else if(f.clip==='surrender'||f.clip==='shout'){
  for(const side of ['R','L']){
   if(side==='L'&&f.clip==='shout')continue
   const arm=b['arm'+side]||b['arm'+(side==='L'?-1:1)]
   const elbow=b['elb'+side]||b['elbow'+(side==='L'?-1:1)]
   arm?.rotation.set(-1.6,0,side==='L'?-1:1)
   if(elbow)elbow.rotation.x=-1.2
  }
 }
}
