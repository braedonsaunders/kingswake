import {reserveAt} from './reserves.js'
import {iceMargin,iceHeight} from './ice.js'
import {dayOfYear,lakeDay,yearDays} from './season.js'

export const deepWinter=w=>dayOfYear(w)>=6&&dayOfYear(w)<28
export const onSheet=(t,q)=>q&&!q.swim&&!q.ride&&!q.deck&&!q.aboard&&!q.row&&Math.abs(q.y-iceHeight)<.02&&iceMargin(t,q.x,q.z)>=0
export function winterWild(t,v,x,z,pad=0){
 if(reserveAt(x,z)||t.ports.some(o=>(o.x-x)**2+(o.z-z)**2<(420+pad)**2))return false
 if(v.holds?.some(o=>(o.x-x)**2+(o.z-z)**2<=(400+pad)**2))return false
 return !v.builds.some(b=>Math.abs(x-b.x)<405+pad&&Math.abs(z-b.z)<405+pad&&(b.x-x)**2+(b.z-z)**2<=(400+pad)**2)
}
export const inBank=(v,q)=>v.banks?.some(b=>Math.abs(q.y-b.y)<1.3&&Math.hypot(q.x-b.x,q.z-b.z)<1.56)

export const fair={x:32540,y:iceHeight,z:-8370}
export const iceRoads=[
 [[32540,-8370],[31200,-8200],[25660,-4550]],
 [[24520,-3540],[17600,-3000],[9200,250],[5950,1760]]
]
export function fairOpen(t,w){
 return deepWinter(w)&&winterWild(t,w.province,fair.x,fair.z,56)&&iceMargin(t,fair.x,fair.z)>.15
}

export const stalls=[
 {x:fair.x,z:fair.z,price:{fish:1},give:{peasoup:1},text:'Trade a fish for hot pea soup'},
 {x:fair.x-8,z:fair.z-1,price:{gold:4},give:{furs:1},text:'Buy a fur for four crowns'},
 {x:fair.x+8,z:fair.z-2,price:{fish:2},give:{gold:5},text:'Sell two fish for five crowns'}
]
export const stallAt=q=>stalls.find(o=>Math.hypot(q.x-o.x,q.z-o.z)<3)

// The freeze and the thaw belong to the same winter, across New Year.
export const winterOf=w=>Math.floor(((w.time-w.yearStart)/lakeDay+30)/yearDays)
