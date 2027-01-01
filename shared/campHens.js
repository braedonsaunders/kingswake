import {DAY} from './holds.js'
import {breeds,nestX,nestZ} from './pens.js'

// A pair shares a lean-to in the gap between the two western seats.
export const roostPrice=breeds.henHouse.price
export {nestX,nestZ}
export const henRun={minX:-3.04,maxX:.23,minZ:nestZ-.5,maxZ:3.47,boxes:[],circles:[],
 shelter:{minX:nestX-.92,maxX:nestX+.92,minZ:nestZ-.48,maxZ:nestZ+.49}}
export function nestAt(b){
 const a=b.r*Math.PI/2,c=Math.cos(a),s=Math.sin(a)
 return {x:b.x+c*nestX+s*nestZ,y:b.y,z:b.z-s*nestX+c*nestZ}
}
export function nearNest(b,q){
 if(!b?.done||b.kind!=='camp'||!q||q.swim||q.ride||q.row||q.deck||Math.abs(b.y-q.y)>2.5)return false
 const n=nestAt(b)
 return Math.hypot(n.x-q.x,n.z-q.z)<3.1
}
// No tick or backlog. A full nest holds six and never spoils. Only
// completed half days count, including the two after a handful of grain.
export function basket(s,t){
 const half=DAY/2,periods=Math.max(0,Math.floor((t-s.at)/half))
 const fed=Math.min(periods,Math.max(0,Math.floor((s.fed-s.at)/half)))
 return {eggs:Math.min(6,s.eggs+(periods+fed)*s.n),at:s.at+periods*half}
}
