// Working dimensions in metres. Seat and fitting locations are in model
// space, with the bow at negative Z. A tier is a material, never a hull id.
export const rigs={
 runner:{name:'Runner Skiff',first:1,half:1.8,width:.9,blade:.833,axle:.72,seat:.6,berths:[[0,.61,1.13]],bag:45,far:7.4,
  mph:[10,11,12],brake:5.2,hut:'plainHut',house:'Plain fishing hut',hx:1.4,hz:1.8,stock:[3,1,2]},
 yacht:{name:'Timber Ice-Yacht',first:4,half:2.7,width:1.3,blade:1.22,axle:.79,seat:.6,berths:[[-.34,.61,1.12],[.34,.61,1.12]],bag:180,far:9.6,
  mph:[18,20,22],brake:6.4,hut:'woodHut',house:'Wooden fishing hut',hx:1.5,hz:2,stock:[6,2,4]},
 cutter:{name:'Wind-Cutter Outrigger',first:7,half:3.5,width:2.6,blade:2.48,axle:.88,seat:.6,berths:[[-.53,.64,1.09],[.53,.64,1.09],[0,.61,1.88]],bag:215,far:11.2,
  mph:[28,32,35],brake:8.4,hut:'linedHut',house:'Insulated fishing hut',hx:1.7,hz:2.3,stock:[8,4,7],mounts:[[0,1.04,-2.68]]},
 steam:{name:'Dwarven Steam-Sledge',engine:true,first:10,half:4,width:1.7,blade:1.48,axle:1.65,seat:1.17,berths:[[-.55,1.17,1.31],[.55,1.17,1.31],[-.55,1.17,2.38],[.55,1.17,2.38]],bag:320,far:12,
  mph:[35,39,42],brake:7,hut:'expeditionHut',house:'Expedition hut',hx:1.9,hz:2.8,stock:[9,10,4],mounts:[[0,1.49,-2.91]]},
 dread:{name:'Runed Ice-Dreadnought',engine:true,core:true,first:13,half:6,width:2.5,blade:2.21,axle:2.3,seat:1.85,helmZ:1.15,
  berths:[[-1.06,1.85,1.15],[1.06,1.85,1.15],[-1.06,1.85,2.36],[1.06,1.85,2.36],[-1.06,1.85,3.62],[1.06,1.85,3.62],[0,1.85,3.62]],bag:500,far:15,
  mph:[45,48,50],brake:6.9,hut:'baseHut',house:'Linked ice base',hx:4.5,hz:2,stock:[14,12,7],mounts:[[-1.02,2.05,-3.18],[1.02,2.05,-3.18]]},
}
export const rigOf=v=>Object.hasOwn(rigs,v?.kind)?rigs[v.kind]:null
export const byTier=n=>Number.isSafeInteger(n)&&Object.keys(rigs).find(k=>rigs[k].first<=n&&n<rigs[k].first+3)
export const eachRig=fn=>Object.fromEntries(Object.entries(rigs).map(([k,r])=>[k,fn(r,k)]))
export const rigSpeed=(n,tow)=>{
 const r=rigs[byTier(n)]
 // Keep the tow loss proportional even on the slowest runners.
 return r.mph[n-r.first]*.44704*(tow?.82:1)
}
export const heatedHut=r=>r.first>=7
export const kitKey=n=>byTier(n)+n
export function patterns(){
 const list={forgeCoal:['kiln','Sledge charcoal','fire',{wood:2},'forgeCoal',1,'Three minutes under steam. Load the stern rack, then stoke from the driver’s seat.']}
 for(const r of Object.values(rigs)){
  for(let n=r.first;n<r.first+3;n++){
   const [wood,metal,cloth]=r.stock,k=kitKey(n)
   list[k]=['table',r.name+' · Grade '+n,'roots',{['wood'+n]:wood,['metal'+n]:metal,['cloth'+n]:cloth,...r.core?{garnet:1,metal15:n===15?metal+1:1}:{}},k,1,
    (1+r.berths.length)+' seats. Up to '+Math.round(rigSpeed(n,false)/.44704)+' mph. Open Workshop on thick ice to set her down.']
  }
  const n=r.first
  list[r.hut]=['table',r.house,'roots',{['wood'+n]:n+2,['metal'+n]:Math.ceil(n/3),['cloth'+n]:3},r.hut,1,
   (heatedHut(r)?'Heated. Wet clothes dry faster.':'Unheated. Keeps the wind out.')+' Bunk, hatch, stove and lamp. Hitch to your '+r.name+' in Workshop.']
 }
 return list
}

// The three material grades and the house are covered by one set of plans.
export const icePlans={
 runner:{city:'Still Water',port:'west',price:0,job:'still.boat',hint:'Collect free at Still Water or win the boat auction.'},
 yacht:{city:'Sylhaven',job:'oak.stone',hint:'Finish The Stone in the Grove at Sylhaven.'},
 cutter:{city:'Cross Wake',job:'powder.keel',hint:'Lay a keel with Rusk at Cross Wake.'},
 steam:{city:'Stone Keel',port:'lamp',price:12,hint:'Buy in Workshop at Stone Keel.'},
 dread:{city:'High-Anchor',port:'crown',price:20,hint:'Buy in Workshop at High-Anchor as the last chapter opens.'}
}
const families=new Map()
for(const [kind,r] of Object.entries(rigs)){
 families.set(r.hut,kind)
 for(let i=0;i<3;i++)families.set(kitKey(r.first+i),kind)
}
export const planFor=key=>families.get(key)
export function hasPlan(p,kind){
 const kit=p.workshop||{},done=p.jobs?.done
 if(kit.icePlans?.[kind]||icePlans[kind].job&&done?.[icePlans[kind].job])return true
 // Old kits keep a zero when deployed. A packed house is proof too.
 const r=rigs[kind]
 return [r.hut,kind+r.first,kind+(r.first+1),kind+(r.first+2)].some(k=>Object.hasOwn(kit,k))
}
export function planLock(p,key){
 const k=planFor(key)
 return k&&!hasPlan(p,k)?icePlans[k].hint:''
}
// The tow ends chapter V. Both yards open before the trip to the mill.
export function highAnchorOpen(book){
 const done=book?.done
 return !!(done?.['stair.tow']||done?.['pine.lock']||done?.['crown.keys']||book?.open?.['crown.keys'])
}
export function planSale(p,k,port){
 const a=icePlans[k]
 return !!a.port&&a.port===port&&!hasPlan(p,k)&&(k!=='dread'||highAnchorOpen(p.jobs))
}
export const nearFire=(w,q)=>q&&!q.ride&&!q.row&&!q.aboard&&!q.swim&&!q.deck&&w.province.builds.find(b=>b.kind==='camp'&&b.done&&Math.abs(q.y-b.y)<2&&Math.hypot(q.x-b.x,q.z-b.z)<5)

// Seconds under way. Winding the auxiliary drive still moves a cold rig.
export const bunker=1800,raiseSteam=60,crawl=1.65
export const worn=v=>v.runnerUse>=3600||v.boilerUse>=3600
export const underSteam=(v,t)=>v.fuel>0&&!(v.boilAt>t)
export function rigLimit(v,t,tow){
 if(rigOf(v).engine&&!underSteam(v,t))return crawl
 return rigSpeed(v.tier,tow)*(worn(v)?.85:1)
}
