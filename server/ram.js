// What is run over by whatever somebody drives. The way a vehicle has come since
// the last turn waits here, and is struck off together with every other blow, so
// that a person under a wheel is hurt by the same rules as a person before a gun.
import {heft} from '../shared/fling.js'
const {abs,ceil,hypot,max,min}=Math
const top={wagon:29,horse:16,buggy:13,carriage:12}
export function rolled(world,p,v,was){
 const speed=min(abs(v.v),top[v.kind]||0);if(!heft[v.kind]||speed<2.6)return
 const book=world.rams??=new Map();let r=book.get(v.id)
 if(r?.p!==p.id)book.set(v.id,r={p:p.id,ride:v.id,kind:v.kind,way:[],speed:0})
 r.speed=max(r.speed,speed);r.back=v.v<0?-1:1
 const n=max(1,min(12,ceil(hypot(v.x-was.x,v.z-was.z)/.7)))
 for(let i=1;i<=n;i++){const k=i/n;r.way.push({x:was.x+(v.x-was.x)*k,y:v.y,z:was.z+(v.z-was.z)*k,yaw:v.yaw})}
}
export function rams(world,area){
 if(!world.rams?.size)return
 for(const ram of world.rams.values()){const p=area.active.get(ram.p);if(p)area.combat.cuts.push({p,ram,origin:{x:p.x,y:p.y,z:p.z},at:area.w.time})}
 world.rams.clear()
}
