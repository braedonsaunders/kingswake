// Somebody at the reins, the wheel or the stick: works out how it goes the way
// the game does on the driver's own machine, and tells the lake after every step.
import {country,driveStep,park,report} from '../shared/driving.js'
import {flyStep,trimmed} from '../shared/flying.js'
export function driver(world,p){
 const land=world.w.province,v=land.vehicles[p.travel.ride],plane=v.kind==='plane',ground=country(world.atlas,land)
 const me={v,s:plane?trimmed(v):park(ground,v),said:[],back:null,
  go(c={},n=1,dt=.1){
   for(let i=0;i<n;i++){
    if(plane){me.s.hp=v.hp;me.s.fuel=v.fuel;flyStep(world.atlas,land,me.s,c,dt)}else driveStep(ground,me.s,c,dt)
    me.tell();world.tick()
   }
   return me
  },
  tell(o){world.action(p,{type:'transport',...report(v.id,me.s,me.s.harm),...o})},
  // Taken up again from where the lake has it.
  again(){me.s=plane?trimmed(v):park(ground,v);return me}}
 const emit=world.emit;world.emit=m=>{if(m.type==='transport'&&m.op==='back')me.back=m;emit?.(m)}
 return me
}
