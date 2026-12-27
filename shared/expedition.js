import {townAt} from './lakeside.js'
export function findBeach(chart,ship){
 // Fan out from the bow first. A tender may cross shallow water but must
 // never put its passengers inside a building or on a sea stack.
 for(let d=3;d<=70;d+=1.5){
  for(let j=0;j<80;j++){
   const yaw=ship.yaw+(j%2?-1:1)*Math.ceil(j/2)*Math.PI/40
   const x=ship.x+d*Math.sin(yaw),z=ship.z-d*Math.cos(yaw)
   const town=townAt(chart,x,z)
   const y=town?town.ground(x,z):chart.height(x,z)
   if(y<.17||y>2.2||town?.blocked(x,z))continue
   return {x,y,z,yaw,pitch:0}
  }
 }
}
export const away=p=>!!(p?.ship?.active||p?.travel||p?.atYard)
export function localCrew(game){
 return [...game.active.values()].filter(p=>!away(p))
}
