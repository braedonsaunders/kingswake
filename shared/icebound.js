import {iceHeight} from './ice.js'
import {toShip} from './galleyDeck.js'

// The lashings and both ends of the boarding planks are the same in
// the shipyard and underfoot. The ketch carries a false deck over her load.
export const deck=1.76,gang=2.35,foot=7.4,rail=2.45
export const ramp=u=>iceHeight+(deck-iceHeight)*Math.min(1,(foot-u)/(foot-rail))
export const stories={
 wood:{name:'Last Splinter',line:'We burnt the handles off the oars last night. Four lengths of timber will see us home.'},
 trade:{name:'Penny Post',line:'The letters went on by sled. I kept the scales, in case somebody came the other way.'},
 trap:{name:'Second Bell',line:'A distress bell tied to the lid. The other end of the cord runs into a keg.'},
 silent:{name:'Six Pairs',line:'Six pairs of tracks run for the shore. A note under the lamp reads “Take what you need. We got the little one across.”'}
}
export const living=b=>b.kind==='wood'||b.kind==='trade'
export const heldAt=(v,b,time)=>b&&time>=b.at&&time<b.until&&!v.damageAtSea?.['t'+b.id]?.seized&&
 !v.damageAtSea?.['t'+b.id]?.plundered&&v.damageAtSea?.['t'+b.id]?.sunk==null
export function underfoot(v,x,z){
 if(!v?.icebound)return
 for(const b of v.icebound.ships){
  if(Math.abs(x-b.x)>13||Math.abs(z-b.z)>13||!b.held)continue
  const q=toShip(b,x,z),u=Math.abs(q.x)
  if(Math.abs(q.z-gang)<.81&&u<=foot)return {b,...q,y:ramp(u)}
  if(q.z< -8.5||q.z>9.3)continue
  const t=q.z/9.25,w=2.5*(t<0?(1-Math.abs(t)**2.25)**.74:1-.34*t**2.5)
  if(u>w)continue
  return {b,...q,y:deck}
 }
}
export function aboard(v,q){
 if(!q||q.swim||q.deck||q.ride||q.aboard||q.row||q.fall||Math.abs(q.y-deck)>.16)return
 const at=underfoot(v,q.x,q.z)
 if(at&&at.y===deck)return at
}
export function offer(v,q,time){
 const at=aboard(v,q)
 if(!at)return
 const {b,z}=at,{name}=stories[b.kind]
 if(b.kind==='trade')return {b,text:'Trade aboard '+name,op:'trade'}
 if(b.done)return
 if(b.kind==='wood')return {b,text:'Give four timber for supper · '+name,op:'wood'}
 if(b.fuse){
  const left=Math.max(0,Math.ceil(b.fuse-time))
  return {b,text:(z>4?'Cut the fuse':'Run aft to cut the fuse')+' · '+left+' s',op:'cut'}
 }
 return {b,text:(b.kind==='trap'?'Lift the wired lid':'Open the abandoned hold')+' · '+name,op:b.kind}
}
