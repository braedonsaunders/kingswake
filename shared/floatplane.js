import {bearingIce,iceHeight} from './ice.js'
// A fictional crewed lake flier inspired by Langley's 1896 steam Aerodrome.
// The original was an unpiloted, catapult-launched experiment.
// https://www.smithsonianmag.com/smithsonian-institution/odd-early-flying-machine-made-history-didnt-have-right-stuff-180977658/
import {district} from './streets.js'
const {abs}=Math
const berths=new WeakMap()
export const planeSpec={name:'Steam floatplane',seat:1.2,width:5,front:3,back:3.9}
export function aerodromes(chart){
 const source=chart.source||chart
 let offers=berths.get(source)
 if(!offers){
  offers=[]
  for(const port of source.ports){
   if(!['west','rook','bell'].includes(port.id))continue
   const d=district(source,port),point=d.world(-13,d.tip+7)
   offers.push({kind:'plane',id:port.id+'-plane',port:port.id,...point,y:0,yaw:d.yaw+Math.PI+(port.id==='west'?.52:0),turn:0,v:0})
  }
  berths.set(source,offers)
 }
 return offers
}
export const planeState=()=>({fuel:95,hp:100,vy:0,air:false,bank:0,pitch:0,throttle:0})
export const tied=v=>!v.air&&abs(v.v)<1.5
export const water=v=>({x:v.x,z:v.z,yaw:v.yaw,onIce:v.onIce})
export function restFloats(chart,v){
 if(v.air)return
 if(bearingIce(chart,v.x,v.z)){v.onIce=true;v.y=iceHeight}
 else{delete v.onIce;v.y=0}
}
export function moor(v){
 if(v.air&&v.lastWater)Object.assign(v,v.lastWater)
 Object.assign(v,{air:false,stall:false,bank:0,pitch:0,y:v.onIce?iceHeight:0,vy:0,v:0,turn:0,throttle:0})
 delete v.lastWater
}
