// Each sheet owns its lots by centre. Query neighbouring sheets as well
// where a footprint (or a longer farm path) can cross the boundary.
import {sheetKey,sheetSide} from './lidar.js'
import {setWardExclusions} from './anchorWards.js'
import {gameScope} from './gameScope.js'
import {lotSheets} from './lotIndex.js'
import {districtAt,dressLot} from './lotDistricts.js'
export {lotSheets}
const {abs,min,max,floor,cos,sin}=Math
const local=typeof process!=='undefined'&&process.versions?.node
const sheets=new Map(),names=new Map(lotSheets.map(([i,j])=>[sheetKey(i,j),i+'_'+j]))
const cell=x=>floor(x/32),key=(i,j)=>i+j*4096
const sq=x=>x*x
export let lotRevision=0

// Squared distance to the closed rectangular plan in its own frame.
export function lotDistance2(lot,x,z){
 const a=x-lot.x,b=z-lot.z,c=lot.cosYaw??cos(lot.yaw),s=lot.sinYaw??sin(lot.yaw)
 return sq(max(0,abs(c*a-s*b)-lot.w/2))+sq(max(0,abs(s*a+c*b)-lot.d/2))
}
function index(map,q,x,z,u,v,pad){
 for(let j=cell(min(z,v)-pad);j<=cell(max(z,v)+pad);j++)
  for(let i=cell(min(x,u)-pad);i<=cell(max(x,u)+pad);i++){
   const k=key(i,j),bucket=map.get(k)
   if(bucket)bucket.push(q)
   else map.set(k,[q])
  }
}
// A tree asks about every yard in its bucket. Index the rotated yard
// and the narrow path to the road, without a house-sized margin around
// the far end of every path. Both use the same orientation as the door.
function indexYard(map,q){
 const c=q.cosYaw,s=q.sinYaw,X=q.w/2+.7,Z=q.d/2
 const back=Z+(q.tier>=2?2:4),front=Z+(q.court?7.1:min(q.set,3))
 const end=(q.road.x-q.x)*s+(q.road.z-q.z)*c+.02
 const dx=abs(c)*X,dz=abs(s)*X
 const left=min(-s*back,s*front)-dx,right=max(-s*back,s*front)+dx
 const low=min(-c*back,c*front)-dz,high=max(-c*back,c*front)+dz
 index(map,q,q.x+min(left,s*end-1.2*abs(c)),q.z+min(low,c*end-1.2*abs(s)),
  q.x+max(right,s*end+1.2*abs(c)),q.z+max(high,c*end+1.2*abs(s)),.001)
}
export function garden(q,x,z,r){
 const a=x-q.x,b=z-q.z,c=q.cosYaw??cos(q.yaw),s=q.sinYaw??sin(q.yaw)
 const u=abs(c*a-s*b),v=s*a+c*b
 return u<=q.w/2+.7+r&&v>=-q.d/2-(q.tier>=2?2:4)-r&&v<=q.d/2+(q.court?7.1:min(q.set,3))+r||
  u<=1.2+r&&v>=q.d/2-r&&v<=(q.road.x-q.x)*s+(q.road.z-q.z)*c+r+.02
}

// Save-specific cuts live outside the immutable surveyed sheets. One server
// can run many independent lakes over the same cache.
const filters=new WeakMap(),browser={}
export const lotCuts=()=>filters.get(gameScope()??browser)
let notify
export function onLotCuts(fn){notify=fn}
export const lotHalo=192
// Notify only the changed part of the page's current lake. A cut can also
// expose or hide the garden at the opposite end of a long approach.
function changed(a,b){
 for(const [k,p] of a)if(!b.has(k))notify(p.x,p.z,p.r+lotHalo)
}
export function setLotExclusions(circles,scope=gameScope()){
 const cuts=new Map(),zones=new Map()
 for(const q of circles){
  index(cuts,q,q.x,q.z,q.x,q.z,q.r+17)
  zones.set(q.x+'/'+q.z+'/'+q.r,q)
 }
 const prior=filters.get(scope??browser)?.zones||new Map()
 filters.set(scope??browser,{cuts,zones,hidden:new WeakMap()})
 if(!scope&&notify){
  changed(prior,zones)
  changed(zones,prior)
 }
 lotRevision++
}
export function intersects(q,x,z,r){
 const a=x-q.x,b=z-q.z,c=q.cosYaw??cos(q.yaw),s=q.sinYaw??sin(q.yaw)
 const u=abs(c*a-s*b),v=s*a+c*b,front=q.d/2
 const back=front+(q.tier>=2?2:4)
 const end=(q.road.x-q.x)*s+(q.road.z-q.z)*c
 return sq(max(0,u-q.w/2-.7))+sq(max(0,-back-v,v-front-(q.court?7.1:min(3,q.set))))<=r*r||
  sq(max(0,u-1.2))+sq(max(0,front-v,v-end))<=r*r
}
function hidden(q,state){
 if(!state?.cuts.size)return false
 let hidden=state.hidden.get(q)
 if(hidden!==undefined)return hidden
 hidden=false
 check:for(let i=cell(min(q.x,q.road.x));i<=cell(max(q.x,q.road.x));i++)
  for(let j=cell(min(q.z,q.road.z));j<=cell(max(q.z,q.road.z));j++){
   const list=state.cuts.get(key(i,j))
   if(list)for(const p of list)if(intersects(q,p.x,p.z,p.r)){
    hidden=true
    break check
   }
  }
 state.hidden.set(q,hidden)
 return hidden
}
// Baked JSON has a line break between batches. The loader yields while
// building its private index and publishes the complete sheet in one step.
export let groveRevision=0
export function* lotSheetSteps(id,bytes,lazy=false){
 const text=new TextDecoder().decode(bytes)
 const byId=new Map(),near=new Map(),yards=new Map()
 for(let start=1;start<text.length-1;){
  let stop=text.indexOf(',\n',start)
  if(stop<0)stop=text.length-1
  const rows=JSON.parse('['+text.slice(start,stop)+']')
  for(const [n,x,z,yaw,w,d,floors,kind,people,seed,tier,u,v,set,court,sill] of rows){
   const q={id:'L'+id+'.'+n,x,z,yaw,w,d,floors,kind,people,seed,tier,road:{x:u,z:v},set,sill,cosYaw:cos(yaw),sinYaw:sin(yaw)}
   if(court)q.court=court
   dressLot(q)
   byId.set(q.id,q)
   index(near,q,x,z,x,z,10)
   indexYard(yards,q)
  }
  start=stop+2
  if(start<text.length-1)yield
 }
 sheets.set(id,{byId,near,yards})
 lotRevision++
 // The server reads the same immutable data again on cache misses.
 if(!lazy)groveRevision++
}
export function addLotSheet(id,bytes,lazy=false){
 const steps=lotSheetSteps(id,bytes,lazy)
 while(!steps.next().done)continue
}
export function dropLotSheet(id){
 if(sheets.delete(id)){lotRevision++;groveRevision++}
}
function sheet(id){
 if(!local||sheets.has(id)||!names.has(id))return sheets.get(id)
 const file=new URL('../public/lake/lots/'+names.get(id)+'.bin',import.meta.url)
 const data=process.getBuiltinModule('fs').readFileSync(file)
 if(sheets.size>=96)sheets.delete(sheets.keys().next().value)
 addLotSheet(id,process.getBuiltinModule('zlib').gunzipSync(data),true)
 return sheets.get(id)
}
export function* loadedLots(){
 const cuts=lotCuts()
 for(const tile of [...sheets.values()])for(const q of tile.byId.values())if(!hidden(q,cuts))yield q
}
export function lotById(id){
 const q=sheet(Number(id.slice(1,id.indexOf('.'))))?.byId.get(id)
 return q&&!hidden(q,lotCuts())?q:null
}
const band=x=>floor(x/sheetSide)
function at(x,z,r,clearing){
 // garden expands both local axes by r. Its corner can reach sqrt(2) r
 // along a world axis. The distance tests use circular padding.
 const pad=clearing===garden?r*Math.SQRT2:r
 const halo=pad+(clearing?lotHalo:10),cuts=lotCuts()
 for(let j=band(z-halo);j<=band(z+halo);j++)for(let i=band(x-halo);i<=band(x+halo);i++){
  const tile=sheet(sheetKey(i,j))
  if(!tile)continue
  const map=clearing?tile.yards:tile.near
  for(let b=cell(z-pad);b<=cell(z+pad);b++)for(let a=cell(x-pad);a<=cell(x+pad);a++){
   const bucket=map.get(key(a,b))
   if(bucket)for(const q of bucket)if((clearing?clearing(q,x,z,r):lotDistance2(q,x,z)<=r*r)&&!hidden(q,cuts))return q
  }
 }
 return null
}
export const lotAt=(x,z,pad=0)=>at(x,z,pad,false)
// How many of the four quarters around a point have a house within reach.
export function lotsAround(x,z,r){
 const cuts=lotCuts(),halo=r+10
 let sides=0
 for(let j=band(z-halo);j<=band(z+halo);j++)for(let i=band(x-halo);i<=band(x+halo);i++){
  const tile=sheet(sheetKey(i,j))
  if(!tile)continue
  for(let b=cell(z-r);b<=cell(z+r);b++)for(let a=cell(x-r);a<=cell(x+r);a++){
   const bucket=tile.near.get(key(a,b))
   if(bucket)for(const q of bucket){
    const side=1<<(q.x<x?1:0)+(q.z<z?2:0)
    if(!(sides&side)&&lotDistance2(q,x,z)<=r*r&&!hidden(q,cuts))sides|=side
   }
   if(sides===15)return 4
  }
 }
 return (sides&1)+(sides>>1&1)+(sides>>2&1)+(sides>>3&1)
}
export const lotCleared=(x,z,pad=0)=>!!at(x,z,pad,garden)
// Use the same circular distance when siting a new work as when hiding
// a lot at load. In particular the long passage counts, even at its end.
export const lotIntersects=(x,z,r=0)=>!!at(x,z,r,intersects)
export function lotsNear(x,z,r){
 const out=[],cuts=lotCuts(),halo=r+10
 for(let j=band(z-halo);j<=band(z+halo);j++)for(let i=band(x-halo);i<=band(x+halo);i++){
  const tile=sheet(sheetKey(i,j))
  if(!tile)continue
  if(r>=256){
   for(const q of tile.byId.values())if(lotDistance2(q,x,z)<=r*r&&!hidden(q,cuts))out.push(q)
  }else{
   const seen=new Set()
   for(let b=cell(z-r);b<=cell(z+r);b++)for(let a=cell(x-r);a<=cell(x+r);a++){
    const bucket=tile.near.get(key(a,b))
    if(bucket)for(const q of bucket)if(!seen.has(q)){
     seen.add(q)
     if(lotDistance2(q,x,z)<=r*r&&!hidden(q,cuts))out.push(q)
    }
   }
  }
 }
 return out
}
export function wardAt(x,z){
 const w=districtAt(x,z)
 if(w)return w
 const q=lotAt(x,z,25)
 return q?{city:null,name:'',tier:q.tier,paved:false}:null
}

// A field edge, milestone or other independent prop in a saved clearing.
export function lotExcluded(x,z,pad=0){
 const cuts=lotCuts()?.cuts
 if(!cuts)return false
 for(let j=cell(z-pad);j<=cell(z+pad);j++)for(let i=cell(x-pad);i<=cell(x+pad);i++){
  const list=cuts.get(key(i,j))
  if(list)for(const q of list)if((x-q.x)**2+(z-q.z)**2<=(q.r+pad)**2)return true
 }
 return false
}

setWardExclusions(lotExcluded)
