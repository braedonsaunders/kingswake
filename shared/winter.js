import {crowns} from './purse.js'
import {reserveAt} from './reserves.js'
import {freezeAt,iceState,iceMargin,iceHeight} from './ice.js'
import {dayOfYear,lakeDay,yearDays} from './season.js'

export const deepWinter=w=>dayOfYear(w)>=6&&dayOfYear(w)<28
export const onSheet=(t,q)=>q&&!q.swim&&!q.ride&&!q.deck&&!q.aboard&&!q.row&&Math.abs(q.y-iceHeight)<.02&&iceMargin(t,q.x,q.z)>=0
export function winterWild(t,v,x,z,pad=0,landing=null){
 if(reserveAt(x,z)||t.ports.some(o=>o.id!==landing&&(o.x-x)**2+(o.z-z)**2<(420+pad)**2))return false
 if(v.holds?.some(o=>(o.x-x)**2+(o.z-z)**2<=(400+pad)**2))return false
 return !v.builds.some(b=>Math.abs(x-b.x)<405+pad&&Math.abs(z-b.z)<405+pad&&(b.x-x)**2+(b.z-z)**2<=(400+pad)**2)
}
export const inBank=(v,q)=>v.banks?.some(b=>Math.abs(q.y-b.y)<1.3&&Math.hypot(q.x-b.x,q.z-b.z)<1.56)

export const fair={x:32540,y:iceHeight,z:-8370}
// The West Bay road to Pickerel Shoal Camp, north of the open channel.
const shoalRoad=[[-22364,-331],[-22800,-160],[-24676,1100],[-25940,1740],[-26316,1840]]
export const iceRoads=[
 [[32540,-8370],[31200,-8200],[25660,-4550]],
 [[24520,-3540],[17600,-3000],[9200,250],[5950,1760]],
 shoalRoad
]
// Within the harbour only the yard crew put out markers. Their line
// starts below the slip, skirts the galley turn and joins the public road.
const yardRoad=[[-21775,-393],[-21788,-404],[-21812,-444],[-21848,-464],
 [-21928,-488],[-21964,-492],[-22010,-481],[-22105,-439],shoalRoad[0]]
export const postedRoads=[...iceRoads,yardRoad]
export function fairOpen(t,w){
 return deepWinter(w)&&winterWild(t,w.province,fair.x,fair.z,56)&&iceMargin(t,fair.x,fair.z)>.15
}

// A pair of tops every 42 metres. The hut stands to one side of
// the runners so neither the sleigh nor the door gets blocked.
export function* roadStops(q,range){
 for(const line of postedRoads)for(let j=1;j<line.length;j++){
  const [x,z]=line[j-1],u=line[j][0]-x,r=line[j][1]-z,d=Math.hypot(u,r)
  const i=((q.x-x)*u+(q.z-z)*r)/d
  if(i< -range||i>d+range||Math.abs((q.x-x)*r-(q.z-z)*u)/d>range)continue
  for(let a=Math.max(0,Math.floor((i-range)/42));a*42<Math.min(i+range,d);a++){
   if(!a&&x===fair.x)continue
   const landing=line===yardRoad?'powder':null
   if(landing&&a&&d-a*42<14)continue
   yield {x:x+u*a*42/d,z:z+r*a*42/d,a,dx:r/d,dz:-u/d,landing,hut:!landing&&a%31===15}
  }
 }
}
export function winterRefuge(t,w,q){
 if(!t||!w.province.barrow||Math.abs(q.y-iceHeight)>.02)return false
 if(Math.hypot(q.x-fair.x-2.7,q.z-fair.z-1.43)<5&&fairOpen(t,w))return true
 for(const {x,z,dx,dz,hut} of roadStops(q,12)){
  if(hut&&Math.hypot(q.x-x-dx*8,q.z-z-dz*8)<1.5&&winterWild(t,w.province,x,z,12)&&
     iceMargin(t,x,z)>=.1&&iceMargin(t,x+dx*8,z+dz*8)>.12)return true
 }
 return false
}

export const stalls=[
 {x:fair.x,z:fair.z,price:{fish:1},give:{peasoup:1},text:'Trade a fish for hot pea soup'},
 {x:fair.x-8,z:fair.z-1,price:{gold:4},give:{furs:1},text:'Buy a fur for '+crowns(4)},
 {x:fair.x+8,z:fair.z-2,price:{fish:2},give:{gold:5},text:'Sell two fish for '+crowns(5)}
]
export const stallAt=q=>stalls.find(o=>Math.hypot(q.x-o.x,q.z-o.z)<3)

// The freeze and the thaw belong to the same winter, across New Year.
export const winterOf=w=>Math.floor(((w.time-w.yearStart)/lakeDay+30)/yearDays)

const keels=[[8500,0],[10000,-3100],[13500,-4200],[6500,-2000]]
export function barrowAt(w,t,obstructed){
 // Strike the site from the natural plates only. During a fight the
 // King's own blow can take out the plate at the foot of the mast.
 const ice=iceState(t)
 if(!ice||!deepWinter(w))return
 for(let i=0;i<keels.length;i++){
  const [x,z]=keels[(winterOf(w)+i)&3]
  if(!obstructed?.(x,z)&&winterWild(t,w.province,x,z,130)&&t.height(x,z)<-9&&ice.level-freezeAt(t,ice,x,z)>.16)return {x,z}
 }
}
export const kingsTrack='den:frostking/0'
export const galeAt=(w,q)=>{
 const e=w.province.tracks?.[kingsTrack]
 if(q&&e?.gale>w.time&&Math.hypot(q.x-e.x,q.z-e.z)<46)
  return Math.min(1,(e.gale-w.time)*.66,(w.time-e.call)*.8)
 return 0
}

// The same calendar drives the watch, the sky and the forecast. Put the
// warning exactly a lake day before each front, including across a reload.
export function coldSnap(w){
 if(w?.yearStart==null)return
 const day=dayOfYear(w)
 if(day>27)return
 const year=winterOf(w)
 for(let i=0;i<2+(year&1);i++){
  const seed=((year*137+i*17)%23+23)%23
  const at=(4+i*9+seed/9)*lakeDay,elapsed=Math.round((day*lakeDay-at)*1e6)/1e6
  const duration=480+seed*10
  if(elapsed< -lakeDay||elapsed>=duration)continue
  return {id:year*3+i,celsius:-30-(seed*7%16),warning:elapsed<0,elapsed,duration}
 }
}

// Real minutes on the clock, then seconds for the last dash for shelter.
export function frostLine(w){
 if(w?.lakeYear!==undefined)return ''
 const f=coldSnap(w)
 if(!f)return ''
 const left=Math.max(1,Math.ceil((f.warning?-f.elapsed:f.duration-f.elapsed)))
 const time=left<=90?left+' s':Math.ceil(left/60)+' min'
 return '−'+Math.abs(f.celsius)+' °C '+(f.warning?'in '+time:'· '+time+' left')
}
