import {siteById} from '../../shared/sites.js'
import {abs,cameraPosition,uniform,vec2} from 'three/tsl'
import {coffer} from '../../shared/longSlip.js'

// Both lake sheets use camera-relative coordinates.
const width=uniform(coffer.w).onRenderUpdate(()=>siteById.get('long-slip').gone?0:coffer.w)
export function insideDock(p){
 const q=abs(cameraPosition.xz.sub(vec2(coffer.x,coffer.z)).add(p))
 return q.x.lessThan(width).and(q.y.lessThan(coffer.d))
}
