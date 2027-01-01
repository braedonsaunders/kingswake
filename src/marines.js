import * as T from 'three'
import {form} from '../shared/hullDeck.js'
import {toShip} from '../shared/galleyDeck.js'
import {marinePlaces} from '../shared/deckPeople.js'

// Camera framing and state for marine boarding clashes. The fighters themselves
// live in the one population and fall through remains.js.
const {sin,min,max,sign,exp}=Math
const ease=t=>{t=min(1,max(0,t));return t*t*(3-2*t)}
export function makeMarines(g){
 let on=null
 function clear(){on=null}
 function update(s,e,root,t,dt){
  const b=s?.board,live=b?.how==='marines'&&!b.foot&&!b.clear&&e&&root
  if(!live){
   if(on&&(on.over=(on.over||0)+dt)>1.8)clear()
   return
  }
  if(on?.id!==e.id){
   const side=sign(toShip(e,s.x,s.z).x)||1
   on={id:e.id,side,...marinePlaces(e.hull,side)}
  }
 }
 // Seen from outboard of her, over her own rail, with your ship behind them.
 const eye=new T.Vector3(),look=new T.Vector3(),turn=new T.Quaternion(),M=new T.Matrix4(),Y=new T.Vector3(0,1,0)
 let k=0
 function pose(camera,root,dt){
  k+=((on&&!on.over&&root?1:0)-k)*(1-exp(-dt*(on?2.4:3.4)))
  if(k<.004||!root||!on&&!eye.lengthSq())return
  if(on){
   const n=on.pairs.length||1,x=on.pairs.reduce((a,o)=>a+o.x,0)/n,z=on.pairs.reduce((a,o)=>a+o.z,0)/n,b=form(on.plan.hull).beam,wide=camera.aspect<1.4?1.5:1
   eye.set(x*.4-on.side*(b+3.1*wide),on.way.y+4.1,z+on.f*(1.9+.5*sin(g.clock*.13)))
   look.set(x*.6,on.way.y-.35,z+on.f*.35)
   root.localToWorld(eye);root.localToWorld(look);turn.setFromRotationMatrix(M.lookAt(eye,look,Y))
  }
  camera.position.lerp(eye,ease(k));camera.quaternion.slerp(turn,ease(k))
 }
 function state(){
  if(!on)return null
  let ours=0,foes=0
  for(const k of g.population?.live?.keys()||[]){
   if(k.startsWith('marine.'+on.id+'.'))ours++
   else if(k.startsWith('defender.'+on.id+'.'))foes++
  }
  return {ours,foes,pairs:on.pairs.length}
 }
 return {update,clear,pose,get on(){return !!on},state}
}
