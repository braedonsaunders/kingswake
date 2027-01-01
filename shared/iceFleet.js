// Working dimensions in metres. Seat and fitting locations are in model
// space, with the bow at negative Z. A tier is a material, never a hull id.
export const rigs={
 runner:{name:'Runner Skiff',first:1,half:1.8,width:.9,blade:.833,axle:.72,seat:.6,berths:[[0,.61,1.13]],bag:45,far:7.4,
  fast:42,tow:24,brake:5.2,hut:'plainHut',house:'Plain fishing hut',hx:1.4,hz:1.8,stock:[3,1,2]},
 yacht:{name:'Timber Ice-Yacht',first:4,half:2.7,width:1.3,blade:1.22,axle:.79,seat:.6,berths:[[-.34,.61,1.12],[.34,.61,1.12]],bag:180,far:9.6,
  fast:56,tow:32,brake:6.4,hut:'woodHut',house:'Wooden fishing hut',hx:1.5,hz:2,stock:[6,2,4]},
 cutter:{name:'Wind-Cutter Outrigger',first:7,half:3.5,width:2.6,blade:2.48,axle:.88,seat:.6,berths:[[-.53,.64,1.09],[.53,.64,1.09],[0,.61,1.88]],bag:215,far:11.2,
  fast:82,tow:40,brake:8.4,hut:'linedHut',house:'Insulated fishing hut',hx:1.7,hz:2.3,stock:[8,4,7],mounts:[[0,1.04,-2.68]]},
 steam:{name:'Dwarven Steam-Sledge',engine:true,first:10,half:4,width:1.7,blade:1.48,axle:1.65,seat:1.17,berths:[[-.55,1.17,1.31],[.55,1.17,1.31],[-.55,1.17,2.38],[.55,1.17,2.38]],bag:320,far:12,
  fast:52,tow:38,brake:7,hut:'expeditionHut',house:'Expedition hut',hx:1.9,hz:2.8,stock:[9,10,4],mounts:[[0,1.49,-2.91]]},
 dread:{name:'Runed Ice-Dreadnought',engine:true,core:true,first:13,half:6,width:2.5,blade:2.21,axle:2.3,seat:1.85,helmZ:1.15,
  berths:[[-1.06,1.85,1.15],[1.06,1.85,1.15],[-1.06,1.85,2.36],[1.06,1.85,2.36],[-1.06,1.85,3.62],[1.06,1.85,3.62],[0,1.85,3.62]],bag:500,far:15,
  fast:68,tow:44,brake:6.9,hut:'baseHut',house:'Linked ice base',hx:4.5,hz:2,stock:[14,12,7],mounts:[[-1.02,2.05,-3.18],[1.02,2.05,-3.18]]},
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
 const list={forgeCoal:['kiln','Sledge charcoal','fire',{wood:2},'forgeCoal',1,'Bank the forge for three minutes. The boiler also takes loose timber.']}
 for(const r of Object.values(rigs)){
  for(let n=r.first;n<r.first+3;n++){
   const [wood,metal,cloth]=r.stock,k=kitKey(n)
   list[k]=['table',r.name+' · Tier '+n,'roots',{['wood'+n]:wood,['metal'+n]:metal,['cloth'+n]:cloth,...r.core?{garnet:1,metal15:n===15?metal+1:1}:{}},k,1,
    (1+r.berths.length)+' seats. Up to '+Math.round(rigSpeed(n,false)/.44704)+' mph. Open Workshop on thick ice to set her down.']
  }
  const n=r.first
  list[r.hut]=['table',r.house,'roots',{['wood'+n]:n+2,['metal'+n]:Math.ceil(n/3),['cloth'+n]:3},r.hut,1,
   'Bunk, fishing hatch, stove and lamp. Hitch to your '+r.name+' from Workshop.']
 }
 return list
}
