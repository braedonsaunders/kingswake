import {bearingIce,iceHeight} from './ice.js'
// A fictional crewed lake flier inspired by Langley's 1896 steam Aerodrome.
// The original was an unpiloted, catapult-launched experiment.
// https://www.smithsonianmag.com/smithsonian-institution/odd-early-flying-machine-made-history-didnt-have-right-stuff-180977658/
const {abs,ceil,max,round}=Math
export const planeSpec={name:'Steam floatplane',seat:1.2,width:5,front:3,back:3.9}
// Seconds of steam at full power. At the pace the crew like it lasts twice as
// long, and somebody with timber to hand can feed it anywhere, the air included.
export const boiler=600,perLog=150,lowSteam=100
export const steamLeft=v=>{const m=(v.fuel||0)/max(.5,v.throttle||0)/60;return m>=1?round(m)+' min':ceil(m*60)+' s'}
export const planeState=()=>({fuel:boiler,hp:100,vy:0,air:false,bank:0,pitch:0,throttle:0})
export const tied=v=>!v.air&&abs(v.v)<1.5
export const water=v=>({x:v.x,z:v.z,yaw:v.yaw,onIce:v.onIce})
export const repairCost=v=>v.hp<100?max(4,ceil((100-v.hp)*.25)):(v.fuel??boiler)<boiler*.9?3:0
export const rebuildCost=o=>max(60,round((o?.cost||220)*.45))
export function recordLostPlane(land,v,time=0){
 if(!v||v.kind!=='plane'||!v.owner||v.lesson)return null
 const list=land.lostPlanes??=[]
 const i=list.findIndex(o=>o.id===v.id)
 const entry={id:v.id,owner:v.owner,name:v.name||planeSpec.name,...(v.look?{look:{...v.look}}:{}),cost:v.cost||220,at:time}
 if(i>=0)list[i]=entry;else list.push(entry)
 if(list.length>24)list.splice(0,list.length-24)
 return entry
}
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
