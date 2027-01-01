import {Matrix4,Vector4} from 'three/webgpu'
import {cabinOf} from '../../shared/cabins.js'
import {lowerDeck,sweepBay} from '../../shared/hullDeck.js'

// The open companionway can reveal the cabin even from the pier.
// Transform eye-relative water into the same moving room as the stairs.
export function holdMask(u){
 const room=new Vector4(),stern=new Vector4(),inverse=new Matrix4(),eye=new Matrix4()
 u.sternRoom={value:stern}
 u.hold={value:room}
 u.intoHold={value:inverse}
 return (g,helm,camera)=>{
  room.x=stern.x=0
  const deck=g.walker?.deck
  // A boarder still owns the ship alongside. The open stairs move
  // with the prize, even if the player's own ship has gone down.
  const prize=g.boarders?.prize?.()
  const ship=prize??(deck?.visitor?{id:deck.visitor,hull:deck.hull}:helm.vessel??g.p?.ship)
  if(!ship?.hull||ship.lost||(!prize&&helm.gone))return
  const root=prize?prize.root:(!helm.ashore&&helm.aboardRoot)||g.drawnHull?.(ship.id)||g.hullRoot?.(ship.id)
  if(!root?.visible)return
  const {x,y,z}=camera.position
  root.updateWorldMatrix(true,false)
  const m=root.matrixWorld.elements
  if(Math.abs(m[12]-x)>52||Math.abs(m[14]-z)>52)return
  const bounds=lowerDeck(ship.hull)
  // On the low working boats the cabin sole is close to the water
  // line, aft of the hold. The cutter only has this second room.
  const c=cabinOf(ship.hull)
  if(c.oared)return
  stern.set(c.wide,c.z,c.end,c.floor-.05)
  inverse.copy(root.matrixWorld).invert().multiply(eye.makeTranslation(x,y,z))
  if(bounds){
   const width=ship.hull==='barge'?sweepBay.outer:bounds.w
   room.set(width+.1,bounds.start-.1,bounds.end+.1,bounds.y-.1)
  }
 }
}
