import {peopleStep} from './peopleStep.js'
import {child,absent,reactionAt} from '../shared/citizens.js'

const games=new WeakMap()
export function bindStations(throng,game){games.set(throng,game)}

// A ship or a house can own the attachment points for a hand. Its author
// supplies the station. This driver owns visibility, reactions and identity.
export function stationHand(throng,person,key){
 const hand=throng.add(person)
 if(key===null)return hand
 const {put,hide,leave}=hand,kid=child(person)
 const q={person,hand,station:true,cast:{}}
 function release(){
  if(q.live?.get(q.key)===q)q.live.delete(q.key)
 }
 hand.hide=()=>{release();hide()}
 hand.leave=()=>{release();leave()}
 hand.put=(x,y,z,a,clip,run,prop)=>{
  const game=games.get(throng),k=key??(hand.shotId||hand.populationKey)
  if(!game||!k){put(x,y,z,a,clip,run,prop);return}
  if(absent(game.w,k)){hand.hide();return}
  if(q.key!==k){
   release()
   q.cast.id=k.slice(0,k.lastIndexOf('.'));q.key=hand.populationKey=k
  }
  if(kid)hand.shotId=false
  else hand.shotId=k
  q.live=game.population.live
  const old=q.live.get(k)
  if(old!==q){
   if(old&&!old.station){old.release?.();old.hand?.leave()}
   q.live.set(k,q)
  }
  const f=game.w.province.justice?.flights?.[k]?null:reactionAt(game.w,k)
  if(f){
   a=f.a;clip=f.clip;run=f.run;prop=null
  }else if(q.face&&q.held>=game.population.frame){
   if(!person.mobile){x=q.stop.x;y=q.stop.y;z=q.stop.z}
   a=Math.atan2(x-q.face.x,z-q.face.z);clip='chat';run=game.w.time;prop=null
  }
  q.x=x;q.y=y;q.z=z;q.a=a;q.clip=clip;q.run=run;q.prop=prop
  if(!hand.resident&&!person.ship)game.population.wearTownKit(hand,game.w.province?.outfits?.[k]||person)
  if(!person.mobile&&!person.ship)peopleStep(q,game.clock)
  put(q.x,q.y,q.z,q.a,q.clip,q.run,q.prop)
 }
 return hand
}
