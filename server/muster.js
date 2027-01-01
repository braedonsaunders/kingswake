import {fighters} from '../shared/combat.js'
export function putFighter(world,kind,spot,group,k,source){
 const {name,hp,gun}=fighters[kind]
 const e={...spot,id:++world.w.serial,kind,wild:true,group,index:k,name,hp,full:hp,gun,
  angle:(k*1.7)%(2*Math.PI),walk:0,wind:0,next:world.w.time+.7,beat:k%3,...source}
 world.w.province.enemies.push(e)
 return e
}
