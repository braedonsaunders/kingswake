// The clay plain between Verner and Sturgeon Falls was laid out in long lots.
// The ground's shader (src/coast.js) draws the same lots, so keep them alike.
const {floor,sin}=Math
export const wide=182,deep=410
// Every second line across is a road, and every farm lies along one of them.
export const roads=2*deep
export const crops=['stubble','wheat','buckwheat','hay','ploughed']
const fract=v=>v-floor(v)
export function lotAt(x,z){
 const u=x/wide+.13*sin(z*.004),v=z/deep,i=floor(u),j=floor(v),h=fract(i*.61803+j*.75488)
 return {i,j,crop:h<.32?0:h<.56?1:h<.66?2:h<.82?3:4,across:fract(h*7)<.5,u:u-i,v:v-j,hash:h}
}
// Where the k-th line between two lots runs, so far down the map.
export const lotLine=(k,z)=>wide*(k-.13*sin(z*.004))
// Metres to the middle of the nearest road.
export const roadGap=z=>Math.abs(z-roads*floor(z/roads+.5))
// Hay is cut one half at a time. Nobody knows what the weather will do.
export const mown=l=>l.crop===3&&fract(l.hash*13)<.62
// Metres to the nearest line between two lots, where the hedges and rails stand.
export function lotEdge(x,z){
 const l=lotAt(x,z)
 return Math.min(Math.min(l.u,1-l.u)*wide,Math.min(l.v,1-l.v)*deep)
}
