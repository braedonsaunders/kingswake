import {barriers,touching} from './fending.js'
// Whether a hull would lie in a pier, and how deep. The older callers ask only
// this. A ship under way is fended off instead (fending.js).
export const pierDepth=(chart,q,h,yaw=q.yaw,works,ships)=>touching(barriers(chart,q,h.L/2+2,works,ships),q,h,yaw)
export function hitsPier(chart,from,q,h,yaw,prior,works,ships){
 const list=barriers(chart,q,h.L/2+4,works,ships);if(!list.length)return false
 const d=touching(list,q,h,yaw)
 return d>0&&d>=touching(list,from,h,prior)-1e-6
}
