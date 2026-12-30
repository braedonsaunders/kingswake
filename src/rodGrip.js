import {Vector3} from 'three'
// The line is drawn later than the crew. Keep its origin on the same
// wrist even when the player is turning or the ship rolls under them.
const grips=new WeakMap(),at=new Vector3(),way=new Vector3()
export function angleRod(o,f,t){
 const a=-1.12+(f.phase==='fight'&&f.run?.19:0)+.04*Math.sin(t*4)
 grips.set(f,o.bones.hand1)
 o.hold(1,at.set(.17,1.16+.02*Math.sin(t*4),-.31),way.set(0,Math.cos(a),Math.sin(a)))
 o.grasp(1,1)
 o.hold(-1,at.set(.09,1.1+.04*Math.sin(t*6),-.36),way.set(.5,.1,-1))
 o.grasp(-1,.75)
}
export function onRod(rod,f){
 const h=grips.get(f)
 if(!h)return false
 h.getWorldQuaternion(rod.quaternion)
 h.localToWorld(rod.position.set(0,-.07,0))
 rod.rotateX(-Math.PI/2)
 rod.translateY(.85)
 return true
}
