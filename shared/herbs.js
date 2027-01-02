import {reserved,nearbyGrove} from './grove.js'
import {lotEdge,frontageGap} from './farmland.js'
import {reserveAt} from './reserves.js'
import {seasonAt,lakeDay} from './season.js'
// Where the herbs stand. One draw for every square of ground, the same on the
// server and on everybody's screen, so only what has been picked has to be told.
const {floor,hypot,abs,imul}=Math
const patch=19
export const arm=2.5,again=2*lakeDay
const roll=(i,j,n)=>{let h=imul(i+7717,0x9e3779b1)^imul(j-3371,0x85ebca6b)^imul(n+1,0xc2b2ae35);h=imul(h^h>>>15,0x2c1b3c6d);h=imul(h^h>>>12,0x297a2d39);return ((h^h>>>15)>>>0)/4294967296}
// What would grow here, if anything: by the cover of the ground and the water.
function sort(c,chart,x,z,y,r){
 const m=c.mix(x,z);let kind=0;for(let i=1;i<11;i++)if(m[i]>m[kind])kind=i
 const beach=[[7,0],[-7,0],[0,7],[0,-7]].some(([a,b])=>chart.height(x+a,z+b)<0),wet=kind>=1&&kind<=4
 if(wet)return r<.34?'hemlock':r<.52?'willow':null
 if(beach||c.nearWater(x,z)<4)return r<.3?'willow':r<.42&&kind!==5?'juniper':null
 if(kind===8||kind===9)return r<.42?'juniper':null
 if(kind===6||kind===7)return r<.3?'yarrow':null
 if(kind===10)return null
 if(kind===5)return r<.6&&lotEdge(x,z)<2.4&&frontageGap(z)>2.6?'yarrow':null
 const w=c.forest(x,z)
 return w.shut<.72&&r<.13?'yarrow':r>.93?'juniper':null
}
function herbAt(chart,i,j){
 const c=chart.country;if(!c)return null
 const x=(i+.1+.8*roll(i,j,1))*patch,z=(j+.1+.8*roll(i,j,2))*patch
 if(chart.fast(x,z)<-1)return null
 const y=chart.height(x,z);if(y<.12)return null
 const pool=c.still(x,z);if(pool!==null&&pool>y)return null
 // Jory's cuttings along the west bank of Corkwater. Two separate
 // patches so the next hand needn't cross the bay for a strip of bark.
 const cuttings=i===-1852&&j===263||i===-1853&&j===262
 const k=cuttings?'willow':sort(c,chart,x,z,y,roll(i,j,3));if(!k)return null
 if(abs(chart.height(x+.8,z)-chart.height(x-.8,z))+abs(chart.height(x,z+.8)-chart.height(x,z-.8))>1.1)return null
 if(reserved(chart,x,z,1,true)||reserveAt(x,z)||nearbyGrove(chart,x,z,3).some(n=>hypot(n.x-x,n.z-z)<n.radius+.7))return null
 return {id:i+','+j,k,x,y,z,turn:roll(i,j,4)*6.2832,size:.85+.3*roll(i,j,5)}
}
const caches=new WeakMap()
export function forgetHerbs(chart,under){
 const cache=caches.get(chart)
 if(!cache)return
 for(const key of cache.keys()){
  const j=Math.round(key/65536),i=key-j*65536
  if(under(i*patch,j*patch,patch))cache.delete(key)
 }
}
function herbFrom(chart,i,j){
 let cache=caches.get(chart);if(!cache)caches.set(chart,cache=new Map())
 const key=i+j*65536;let h=cache.get(key)
 if(h===undefined){h=herbAt(chart,i,j);if(cache.size>4096)cache.delete(cache.keys().next().value);cache.set(key,h)}
 return h
}
export const herbById=(chart,id)=>{const m=/^(-?\d{1,5}),(-?\d{1,5})$/.exec(id);return m?herbFrom(chart,+m[1],+m[2]):null}
// Yarrow and hemlock die back under the snow. Bark and juniper are there all year.
const inLeaf=(w,k)=>k==='willow'||k==='juniper'||seasonAt(w).snow<.35
export const standing=(w,h)=>!(w.province.picked?.[h.id]>w.time)&&inLeaf(w,h.k)&&!w.province.builds.some(b=>abs(b.x-h.x)<6&&abs(b.z-h.z)<6&&hypot(b.x-h.x,b.z-h.z)<(b.kind==='camp'?1.6:3.2))
export function herbsNear(chart,x,z,r){
 const out=[]
 for(let i=floor((x-r)/patch);i<=floor((x+r)/patch);i++)for(let j=floor((z-r)/patch);j<=floor((z+r)/patch);j++){
  const h=herbFrom(chart,i,j);if(h&&hypot(h.x-x,h.z-z)<=r)out.push(h)
 }
 return out
}
// A good patch gives three, most give two.
export const yieldOf=h=>roll(...h.id.split(',').map(Number),6)<.3?3:2
