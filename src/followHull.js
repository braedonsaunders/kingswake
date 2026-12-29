import {offset,wrap} from '../shared/navy.js'

// Run on from the last reported heading, then ease towards the helmsman's
// position at the estimated lake time.
export function followHull(mark,q,aim,rate,lag,dt,jump){
  const ease=jump?1:1-Math.exp(-dt*5.5)
  if(!jump){const step=offset({x:0,z:0,yaw:mark.yaw},q.sway*rate*dt,-q.speed*rate*dt);mark.x+=step.x;mark.z+=step.z;mark.yaw+=q.turn*dt}
  mark.x+=(aim.x-mark.x)*ease;mark.z+=(aim.z-mark.z)*ease
  mark.yaw+=wrap(q.yaw+q.turn*lag-mark.yaw)*ease
}
