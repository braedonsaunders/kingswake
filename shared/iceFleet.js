// Working dimensions in metres. Seat and fitting locations are in model
// space, with the bow at negative Z. A tier is a material, never a hull id.
export const rigs={
 runner:{name:'Runner Skiff',first:1,half:1.8,width:.9,blade:.833,axle:.72,seat:.6,berths:[[0,.61,1.13]],bag:45,far:7.4,
  fast:42,tow:24,brake:5.2,hut:'plainHut',house:'Plain fishing hut',hx:1.4,hz:1.8,stock:[3,1,2]},
 yacht:{name:'Timber Ice-Yacht',first:4,half:2.7,width:1.3,blade:1.22,axle:.79,seat:.6,berths:[[-.34,.61,1.12],[.34,.61,1.12]],bag:180,far:9.6,
  fast:56,tow:32,brake:6.4,hut:'woodHut',house:'Wooden fishing hut',hx:1.5,hz:2,stock:[6,2,4]},
}
export const rigOf=v=>Object.hasOwn(rigs,v?.kind)?rigs[v.kind]:null
export const byTier=n=>Number.isSafeInteger(n)&&Object.keys(rigs).find(k=>rigs[k].first<=n&&n<rigs[k].first+3)
export const eachRig=fn=>Object.fromEntries(Object.entries(rigs).map(([k,r])=>[k,fn(r,k)]))
export const rigSpeed=(n,tow)=>{
 const r=rigs[byTier(n)]
 return ((tow?r.tow:r.fast)-(r.first+2-n)*(tow?2:3))*.44704
}
export const kitKey=n=>byTier(n)+n
export function patterns(){
 const list={}
 for(const r of Object.values(rigs)){
  for(let n=r.first;n<r.first+3;n++){
   const [wood,metal,cloth]=r.stock,k=kitKey(n)
   list[k]=['table',r.name+' · Tier '+n,'roots',{['wood'+n]:wood,['metal'+n]:metal,['cloth'+n]:cloth},k,1,
    (1+r.berths.length)+' seats. Up to '+Math.round(rigSpeed(n,false)/.44704)+' mph. Open Workshop on thick ice to set her down.']
  }
  const n=r.first
  list[r.hut]=['table',r.house,'roots',{['wood'+n]:n+2,['metal'+n]:Math.ceil(n/3),['cloth'+n]:3},r.hut,1,
   'Bunk, fishing hatch, stove and lamp. Hitch to your '+r.name+' from Workshop.']
 }
 return list
}
