// Only the survey reserves civic footprints. Both sides use the same
// authored districts and shop assignments, including at sheet boundaries.
import {anchorWard,dressAnchor,anchorOpen} from './anchorWards.js'
import {otherWardAt,dressOtherLot,otherOpen} from './otherWards.js'
export const districtAt=(x,z)=>anchorWard(x,z)||otherWardAt(x,z)
export const leaveOpen=(x,z,r,includeBanks=true)=>anchorOpen(x,z,r,includeBanks)||otherOpen(x,z,r,includeBanks)
export function dressLot(q){
 if(anchorWard(q.x,q.z))dressAnchor(q)
 else dressOtherLot(q)
}
