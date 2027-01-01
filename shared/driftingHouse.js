import {floatingPose} from './floatingDeck.js'
import {registerMovingSite} from './movingSites.js'

// A short scope on a long anchor cable. One clock for the lake, even if
// the passenger coming aboard and the one at the tiller have different books.
export const moorings=[{x:-14650,z:-1985},{x:-6500,z:-6600},{x:3200,z:-1685}]
export const house='drifting-house'
export const patchAway=(g,key)=>key===house+'.patch'&&(g.p?.jobs?.done?.['red.decline']?.e==='dead'||g.duellingPatch)
const deck={B:10,L:23,heave:.43,tilt:.33}
export function housePose(time=0,state){
 const station=moorings[state?.redBerth]||moorings[0]
 const t=(state?.redFreeze??time)-(state?.redDelay||0)
 const angle=.33*Math.sin(t/41)
 const x=station.x+22*Math.sin(angle),z=station.z+22*(1-Math.cos(angle)),yaw=angle
 if(state?.redFreeze!=null)return {x,z,yaw,y:0,pitch:0,roll:0}
 return {...floatingPose(Object.assign(deck,{x,z,yaw}),time)}
}
export const houseAt=(t,w)=>housePose(t,w?.province?.sites?.state)

registerMovingSite({
 id:house,label:'the Drifting House',crawler:true,reach:16,trackRadius:90,pose:housePose,
 localFloor(x,z,y,step,fy){
  const u=Math.abs(x),v=Math.abs(z)
  const h=u<=5&&v<=11?.94:u<=6.25&&v<=4?.43:-Infinity
  return h+fy<=y+step?h+fy:-Infinity
 },
 localOver(x,z,lo,hi,fy){
  return Math.abs(x)<3.85&&z>-9&&z<4&&lo<fy+3.86&&hi>fy+3.86
 },
 localHullHit:(x,z)=>Math.abs(x)<5&&Math.abs(z)<11,
 syncSnap:true,
 reconnect:{lxMin:-4.9,lxMax:4.9,lzMin:-10.8,lzMax:10.8,defaultY:.94},
 tie:{maxRange:14,lxMin:5.8,lxMax:10,lzMax:7,tieLx:7.6,lzClamp:3}
})
