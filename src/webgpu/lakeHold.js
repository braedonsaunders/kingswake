import {Matrix4,Vector4} from 'three/webgpu'
import {lowerDeck} from '../../shared/hullDeck.js'

// The open companionway can reveal the cabin even from the pier.
// Transform eye-relative water into the same moving room as the stairs.
export function holdMask(u){
 const room=new Vector4(),inverse=new Matrix4(),eye=new Matrix4()
 u.hold={value:room}
 u.intoHold={value:inverse}
 return (g,helm,camera)=>{
  room.x=0
  const deck=g.walker?.deck
  // A boarder still owns the ship alongside. The open stairs move
  // with the prize, even if the player's own ship has gone down.
  const prize=g.boarders?.prize?.()
  const ship=prize??(deck?.visitor?{id:deck.visitor,hull:deck.hull}:helm.vessel??g.p?.ship)
  if(!ship||ship.lost||(!prize&&helm.gone))return
  const root=prize?prize.root:(!helm.ashore&&helm.aboardRoot)||g.drawnHull?.(ship.id)||g.hullRoot?.(ship.id)
  if(!root?.visible)return
  const {x,y,z}=camera.position
  root.updateWorldMatrix(true,false)
  const m=root.matrixWorld.elements
  if(Math.abs(m[12]-x)>52||Math.abs(m[14]-z)>52)return
  const bounds=lowerDeck(ship.hull)
  if(!bounds)return
  inverse.copy(root.matrixWorld).invert().multiply(eye.makeTranslation(x,y,z))
  room.set(bounds.w+.1,bounds.start-.1,bounds.end+.1,bounds.y-.1)
 }
}
