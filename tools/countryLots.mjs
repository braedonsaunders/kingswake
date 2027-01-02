// Dress surveyed footprints only. No settlement is scattered along empty
// stretches of road. Decisions are made across sheet edges before packing.
import {roadLines,bridges,isRoad,track} from '../shared/roads.js'
import {reserveAt} from '../shared/reserves.js'
import {openGround,crofts,wheelSite,ferrySite} from '../shared/countryPlaces.js'

const {floor,round,hypot}=Math
const cell=x=>floor(x/160)
function neighbourhood(points){
 const bins=new Map()
 for(const p of points){
  const k=cell(p.x)+2048*cell(p.z)
  if(!bins.has(k))bins.set(k,[])
  bins.get(k).push(p)
 }
 return (p,d)=>{
  const out=[]
  for(let i=cell(p.x-d);i<=cell(p.x+d);i++)for(let j=cell(p.z-d);j<=cell(p.z+d);j++)
   for(const q of bins.get(i+2048*j)||[])if((q.x-p.x)**2+(q.z-p.z)**2<=d*d)out.push(q)
  return out
 }
}

// Only a shared surveyed vertex with three distinct arms is a junction.
// Joining two successive pieces of the same road doesn't count.
export function junctions(roads){
 const key=(l,i)=>round(l[i]*10)+2000000*round(l[i+1]*10)
 const seen=new Set(),turns=new Map()
 for(const road of roads)if(isRoad(road)){
  const l=road[3]
  for(let i=0;i<l.length;i+=2){
   const k=key(l,i)
   if(seen.has(k))turns.set(k,{x:l[i],z:l[i+1],arms:new Set(),main:false})
   seen.add(k)
  }
 }
 for(const road of roads)if(isRoad(road)){
  const l=road[3]
  for(let i=0;i<l.length;i+=2){
   const t=turns.get(key(l,i))
   if(!t)continue
   if(i)t.arms.add(key(l,i-2))
   if(i+2<l.length)t.arms.add(key(l,i+2))
   if(road.class==='king'||road.class==='main')t.main=true
  }
 }
 return [...turns.values()].filter(t=>t.arms.size>=3)
}

function meadow(country,lot){
 for(const point of crofts(lot)){
  let open=0
  for(let u=-6;u<=6;u+=4)for(let v=3;v<=15;v+=4){
   const {x,z}=point(u,v)
   if(openGround(country,x,z)&&!track(x,z,2)&&!reserveAt(x,z))open++
  }
  if(open>=12)return true
 }
 return false
}

const work=new Map()
export function prepareCountry(lots,chart){
 work.clear()
 const rural=lots.filter(l=>l.tier<2&&!['row','warehouse','market'].includes(l.kind))
 const near=neighbourhood(rural)
 const assign=(lot,kind)=>work.set(lot.id,kind)
 const has=(lot,r,...kinds)=>near(lot,r).some(l=>kinds.includes(work.get(l.id)))
 const distance=(l,p)=>hypot(l.x-p.x,l.z-p.z)
 const bySeed=(a,b)=>a.seed-b.seed||a.id.localeCompare(b.id)
 const picks=(p,d)=>near(p,d).filter(l=>!work.has(l.id)).sort((a,b)=>distance(a,p)-distance(b,p)||bySeed(a,b))
 // A keeper lives at one approach, not on the bridge. Keep the other
 // bank free. The same distance and size rule identifies the keeper's yard.
 for(const b of bridges)if(b.long>=18&&!b.fork){
  const ends=[b.p[0],b.p.at(-1)].map(([x,,z])=>({x,z}))
  const gap=l=>Math.min(...ends.map(p=>distance(l,p)))
  const a=ends.flatMap(p=>picks(p,64)).sort((a,b)=>gap(a)-gap(b)||bySeed(a,b))
  if(a.length)assign(a[0],'house')
 }
 const forks=junctions(roadLines).sort((a,b)=>b.main-a.main||b.arms.size-a.arms.size)
 for(const p of forks){
  const candidates=picks(p,64).filter(l=>distance(l.road,p)<=44)
  if(!candidates.length)continue
  const village=near(p,155).length>=6
  if(!p.main&&!village)continue
  for(const kind of ['inn','smithy']){
   if(has(p,kind==='inn'?620:420,kind))continue
   const l=candidates.find(l=>!work.has(l.id)&&l.w*l.d>=(kind==='inn'?61:40))
   if(l)assign(l,kind)
  }
 }
 // Prefer a larger plan for the village's common roof. Outlying houses
 // still belong to their hamlet when the survey cuts it in two.
 const village=rural.filter(l=>l.tier===1).sort((a,b)=>b.w*b.d-a.w*a.d||bySeed(a,b))
 for(const l of village)if(!work.has(l.id)){
  const n=near(l,160).length
  if(n>=9&&!has(l,490,'chapel'))assign(l,'chapel')
  else if(n>=5&&!has(l,160,'shop'))assign(l,'shop')
  else if(n>=12&&!has(l,290,'stable'))assign(l,'stable')
 }
 // Walk by sheet for the atlas cache. Within each sheet the priority
 // belongs to the same household after a rebake or a source shuffle.
 const sheet=l=>floor(l.x/2304)+128*floor(l.z/2304)
 rural.sort((a,b)=>sheet(a)-sheet(b)||bySeed(a,b))
 for(const l of rural)if(!work.has(l.id)){
  if(wheelSite(chart,l)&&!has(l,280,'mill'))assign(l,'mill')
  else if(!has(l,340,'boathouse')&&ferrySite(chart,l))assign(l,'boathouse')
  else if(!l.tier&&meadow(chart.country,l)&&!has(l,76,'farm'))assign(l,'farm')
 }
 for(const l of rural)if(!work.has(l.id)){
  if(!l.tier&&has(l,64,'farm')&&!has(l,50,'barn')&&l.w*l.d>=54)assign(l,'barn')
  else if(l.tier&&l.seed%13===0)assign(l,'workshop')
  else assign(l,'house')
 }
}
export function dressCountry(lot){
 const kind=work.get(lot.id)
 if(kind)lot.kind=kind
}
