import {likeness} from './visages.js'
import {present} from './figures.js'
import {women} from '../shared/citizens.js'
import {resident} from './crowd.js'
import {wearTownKit} from './kitOutWear.js'
import {castsNear,worldPose} from '../shared/population.js'
import {child} from '../shared/citizens.js'
import {seeded} from '../shared/rules.js'
import {outfit} from './wardrobe.js'
import {strideOf} from './throng.js'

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
 function update(g,eye){
  if(!g.w||!g.shore)return
  game=g;frame++
  players.length=0
  for(const p of g.players||[])if(p.travel&&!p.soar)players.push(p)
  for(const c of castsNear(g.shore,eye,140,g.w)){
   const plan=c.prepare?.(g.w,g.shore,players)
   for(const p of c.people){
    const key=p.key
    let q=live.get(key)
    const o=worldPose(c,p,g.w,g.shore,q||pose,players,plan)
    if(!o)continue
    if(!q){
     const r=seeded(p.seed),kind=present(p.as,women.has(p.as))
     const look=p.name?likeness(p.name,kind,p.dye,p.family):{...outfit(p.as,r),...p.look}
     const hand=throng.add({as:p.as,look,size:p.size,hat:p.hat,detail:p.detail})
     hand.populationKey=key;hand.shotId=child(p)?false:key;hand.offset=p.offset??(p.pair!=null?0:r()*6)
     q={...o,person:p,cast:c,hand}
     live.set(key,q)
     if(c.village)q.release=resident(key,()=>throng.actor(hand))
    }
    q.frame=frame
    wearTownKit(q.hand,g.w.province?.outfits?.[key]||p)
    if(q.held>=frame&&!(g.w.province?.casualties?.[key]?.alarm>g.w.time)){
     Object.assign(q,q.stop);q.a=Math.atan2(q.x-q.face.x,q.z-q.face.z);q.clip='chat';q.run=g.w.time
    }
    q.hand.put(q.x,q.y,q.z,q.a,q.clip,strideOf(q.hand,q.clip,q.run),q.prop)
   }
  }
  for(const [k,q] of live)if(q.frame!==frame){q.release?.();q.hand.shown=false;q.hand.leave();live.delete(k)}
 }
 return {live,hold,update}
}
