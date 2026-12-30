import {Vector3} from 'three/webgpu'
import {cabinOf} from '../../shared/cabins.js'

// Rooms already travel with daylight. Match a port's two ground floors
// to their openings once, while their town plan is in memory.
const scenes=new WeakMap(),plans=new WeakMap()
export function roomSource(g){scenes.set(g.scene,g)}
function openings(plan){
 let doors=plans.get(plan)
 if(doors)return doors
 doors=[]
 for(const lot of plan.lots){
  if(!lot.room&&!lot.hall)continue
  const {x,z}=plan.world(lot.x,lot.z)
  doors.push({x,z,end:lot.room?.endWall??null,width:(lot.room||lot.hall).door/2})
 }
 plans.set(plan,doors)
 return doors
}
const centre=new Vector3()
function stern(g){
 const s=g.p?.ship
 if(!s?.hull)return
 const eye=g.walker
 if(eye&&g.mode!=='nav'&&(Math.abs(eye.x-s.x)>45||Math.abs(eye.z-s.z)>45))return
 const hull=g.drawnHull?.(s.id)
 if(!hull?.visible)return
 const c=cabinOf(s.hull),z=(c.z+c.end)*.5
 hull.localToWorld(centre.set(0,c.floor,z))
 const m=hull.matrixWorld.elements
 // Keep the sole and ceiling level with the hull as she heels.
 return {x:centre.x,z:centre.z,a:Math.atan2(m[8],m[10]),w:c.f.width(z/c.f.half)-.13,d:z-c.z,
  y0:centre.y-.28,y1:centre.y+c.ceiling-c.floor+.14,gable:m[1],pane:m[9],
  windows:3,opening:s.unlit?-c.span:c.span}
}
export function roomOpenings(scene,list){
 const g=scenes.get(scene)
 if(!g)return list
 const ship=stern(g)
 if(list.length){
  for(const plan of g.towns?.plans?.()||[]){
   for(const door of openings(plan)){
    const room=list.find(q=>Math.abs(q.x-door.x)<.01&&Math.abs(q.z-door.z)<.01)
    if(!room)continue
    room.windows=door.end===null?0:door.end*2||1
    room.opening=door.width
   }
  }
 }
 return ship?[ship,...list]:list
}
