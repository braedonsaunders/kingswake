// Somebody at the reins or the tiller: works out how it goes the way
// the game does on the driver's own machine, and tells the lake after every step.
import {country,driveStep,park,report} from '../shared/driving.js'
export function driver(world,p){
 const land=world.w.province,v=land.vehicles[p.travel.ride],ground=country(world.atlas,land)
 const me={v,s:park(ground,v),said:[],back:null,
  go(c={},n=1,dt=.1){
   for(let i=0;i<n;i++){
    ground.sky.time=world.w.time
    driveStep(ground,me.s,c,dt)
    me.tell();world.tick()
   }
   return me
  },
  tell(o){world.action(p,{type:'transport',...report(v.id,me.s),...o})},
  // Taken up again from where the lake has it.
  again(){me.s=park(ground,v);return me}}
 const emit=world.emit;world.emit=m=>{if(m.type==='transport'&&m.op==='back')me.back=m;emit?.(m)}
 return me
}
