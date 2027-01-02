#!/usr/bin/env node
// Validate settlement files in shared/settle/.
// Usage: node tools/settle.mjs [westArm|trail|openLake]
import {loadAtlas} from '../server/atlas.js'
import {sites,siteById,reachMark,markAt} from '../shared/sites.js'
import {floats} from '../shared/skiffs.js'
import {canOfferInMode} from '../shared/stopReach.js'
import {ports} from '../shared/harbors.js'
import {castMember} from '../shared/cast.js'
import {clearings,dens} from '../shared/clearings.js'
import {roadLines,track} from '../shared/roads.js'
import {reserveAt} from '../shared/reserves.js'
import {cargoKeys} from '../shared/goods.js'
import {creatures} from '../shared/wildlife.js'
import {from} from '../shared/plan.js'
import {isPeople} from '../shared/peoples.js'
import {regions} from '../shared/settle/index.js'
import {dens as beastDens} from '../shared/greatBeasts.js'
import {BUILDING_TYPES,PROP_TYPES,BEAST_KINDS,PLACE_SIZES,PLACE_ONS,JOB_KINDS,STEP_DOS,buildingSpec,planPlace,seatSite,groundBase} from '../shared/settle/kit.js'

const {sin,cos,hypot,min,max,abs,floor,ceil}=Math
const GOODS=new Set(cargoKeys)
const GIVE_GOODS=new Set([...cargoKeys,'gold'])
const ANIMALS=new Set([...Object.keys(creatures),...BEAST_KINDS])
const ID_RE=/^[a-z0-9]+(?:-[a-z0-9]+)*$/

const normLine=s=>String(s||'').toLowerCase().replace(/\s+/g,' ').trim()
const validDays=d=>Array.isArray(d)&&d.length===2&&d.every(n=>Number.isInteger(n)&&n>=0&&n<144)
function daysOverlap(a,b){
 if(!validDays(a)||!validDays(b))return true
 const has=(r,d)=>r[0]<=r[1]?d>=r[0]&&d<=r[1]:d>=r[0]||d<=r[1]
 for(let d=0;d<144;d++)if(has(a,d)&&has(b,d))return true
 return false
}

// Precompute gate points (port centres, land landings, port clearings and road gates).
function buildGatePoints(){
 const portIds=new Set(ports.map(p=>p.id)),pts=[]
 for(const p of ports){
  pts.push({id:p.id,x:p.x,z:p.z})
  if(p.landX!=null)pts.push({id:p.id,x:p.landX,z:p.landZ})
  const c=clearings[p.id]
  if(c)pts.push({id:p.id,x:c[0],z:c[1]})
 }
 for(const [n,r] of roadLines.entries()){
  // A branch of the track ends at the fork.
  const line=r[3]
  if(!line||line.length<4)continue
  if(portIds.has(r[0]))pts.push({id:r[0],x:line[0],z:line[1]})
  if(portIds.has(r[1]))pts.push({id:r[1],x:line[line.length-2],z:line[line.length-1]})
 }
 return pts
}

function toWorld(place,lx,lz){
 const c=cos(place.yaw||0),n=sin(place.yaw||0)
 return [place.x+c*lx+n*lz,place.z-n*lx+c*lz]
}

// Point-in-solid check in local site coordinates (radius = walker radius).
function blockedLocal(site,x,z,y=0,r=.32){
 for(const o of site.solids){
  if(o.lock)continue
  if(o.top!=null&&y>o.top-.1)continue
  if(o.y!=null&&y+1.6<o.y)continue
  if(o.r!=null){
   if((x-o.x)**2+(z-o.z)**2<(o.r+r)**2)return true
  }else{
   const dx=x-o.x,dz=z-o.z,ca=cos(o.a||0),sa=sin(o.a||0)
   const lx=ca*dx-sa*dz,lz=sa*dx+ca*dz
   if(abs(lx)<o.w/2+r&&abs(lz)<o.d/2+r)return true
  }
 }
 return false
}

function onFloorLocal(site,x,z){
 for(const f of site.floors){
  const dx=x-f.x,dz=z-f.z,ca=cos(f.a||0),sa=sin(f.a||0)
  const lx=ca*dx-sa*dz,lz=sa*dx+ca*dz
  if(abs(lx)<=f.w/2+.2&&abs(lz)<=f.d/2+.2)return true
 }
 return false
}

// Grid BFS in local coordinates from paths to check open doorways & interiors.
function reachableSet(site,place,atlas,baseHeight){
 const R=min(120,(place.r||45)+6),step=.85
 const n=ceil((R*2)/step)+1
 const idx=(ix,iz)=>ix+iz*n
 const toI=v=>floor((v+R)/step)
 const fromI=i=>i*step-R
 const seen=new Uint8Array(n*n)
 const passable=(lx,lz)=>{
  if(blockedLocal(site,lx,lz,site._ground?.(lx,lz)??0,.28))return false
  if(onFloorLocal(site,lx,lz))return true
  const [wx,wz]=toWorld(place,lx,lz)
  if(atlas.water(wx,wz)&&baseHeight(wx,wz)<-.1)return false
  return true
 }
 const q=[]
 const push=(lx,lz)=>{
  const ix=toI(lx),iz=toI(lz)
  if(ix<0||iz<0||ix>=n||iz>=n)return
  const k=idx(ix,iz)
  if(seen[k])return
  if(!passable(fromI(ix),fromI(iz)))return
  seen[k]=1;q.push(k)
 }
 if(place.paths?.length){
  for(const [x0,z0,x1,z1] of place.paths){
   const L=max(1,hypot(x1-x0,z1-z0)),steps=ceil(L/step)
   for(let i=0;i<=steps;i++){const t=i/steps;push(x0+(x1-x0)*t,z0+(z1-z0)*t)}
  }
 }
 if(!q.length)push(0,0)
 for(let h=0;h<q.length;h++){
  const k=q[h],ix=k%n,iz=(k-ix)/n
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=ix+dx,nz=iz+dz
   if(nx<0||nz<0||nx>=n||nz>=n)continue
   const nk=idx(nx,nz)
   if(seen[nk])continue
   if(!passable(fromI(nx),fromI(nz)))continue
   seen[nk]=1;q.push(nk)
  }
 }
 return (lx,lz)=>{
  const ix=toI(lx),iz=toI(lz)
  for(let dx=-1;dx<=1;dx++)for(let dz=-1;dz<=1;dz++){
   const nx=ix+dx,nz=iz+dz
   if(nx>=0&&nz>=0&&nx<n&&nz<n&&seen[idx(nx,nz)])return true
  }
  return false
 }
}

function floorHeightLocal(site,x,z){
 let y=null
 for(const f of site.floors){
  const dx=x-f.x,dz=z-f.z,ca=cos(f.a||0),sa=sin(f.a||0)
  const lx=ca*dx-sa*dz,lz=sa*dx+ca*dz
  if(abs(lx)<=f.w/2+.15&&abs(lz)<=f.d/2+.15){
   const fy=site.y+(f.y||0)
   if(y===null||fy>y)y=fy
  }
 }
 return y
}

// Walk every connected approach path from its outermost entry to its inner
// terminal end(s), stepping around grazing path-edge stones and stopping at
// solid walls or deep water.
function walkStopApproach(site,place,atlas,baseH,{radius=.32,dryMin=-.35,walkways=true}={}){
 const segs=(place.paths||[]).map(p=>[p[0],p[1],p[2],p[3],p[4]||.8])
 if(walkways){
  for(const pr of place.props||[]){
   if((pr.type==='footbridge'||pr.type==='jetty')&&Array.isArray(pr.to)){
    segs.push([pr.x,pr.z,pr.to[0],pr.to[1],(pr.w||1.8)/2])
   }
  }
 }
 if(!segs.length)return []
 const pts=segs.flatMap(g=>[[g[0],g[1]],[g[2],g[3]]])
 const split=[]
 for(const [x0,z0,x1,z1,hw] of segs){
  const dx=x1-x0,dz=z1-z0,l2=dx*dx+dz*dz||1,L=Math.sqrt(l2)
  const ts=[0,1]
  for(const [px,pz] of pts){
   const t=((px-x0)*dx+(pz-z0)*dz)/l2
   if(t<=.04||t>=.96)continue
   if(hypot(px-(x0+t*dx),pz-(z0+t*dz))<.8)ts.push(t)
  }
  if(segs.length<=2&&hypot(x0,z0)>8&&hypot(x1,z1)>8){
   const t0=((-x0)*dx+(-z0)*dz)/l2
   if(t0>.15&&t0<.85&&hypot(x0+t0*dx,z0+t0*dz)<3)ts.push(t0)
  }
  ts.sort((a,b)=>a-b)
  for(let i=0;i<ts.length-1;i++){
   if((ts[i+1]-ts[i])*L<.3)continue
   split.push([x0+ts[i]*dx,z0+ts[i]*dz,x0+ts[i+1]*dx,z0+ts[i+1]*dz,hw])
  }
 }
 const nodes=[]
 const getNode=(x,z)=>{
  for(let i=0;i<nodes.length;i++)if(hypot(nodes[i].x-x,nodes[i].z-z)<.9)return i
  nodes.push({x,z,adj:[]})
  return nodes.length-1
 }
 for(const [x0,z0,x1,z1,hw] of split){
  const a=getNode(x0,z0),b=getNode(x1,z1)
  if(a!==b&&!nodes[a].adj.some(e=>e.to===b)){
   nodes[a].adj.push({to:b,hw})
   nodes[b].adj.push({to:a,hw})
  }
 }
 let entry=0,bestD=-1
 for(let i=0;i<nodes.length;i++){
  const d=hypot(nodes[i].x,nodes[i].z)+(nodes[i].adj.length===1?1000:0)
  if(d>bestD){bestD=d;entry=i}
 }
 const ends=[]
 const walkEdge=(ax,az,bx,bz,hw,started)=>{
  const L=hypot(bx-ax,bz-az),steps=max(1,ceil(L/.25))
  const nx=-(bz-az)/(L||1),nz=(bx-ax)/(L||1),stepOff=min(1.45,max(1.1,hw+.6))
  let sx=ax,sz=az,ok=started,stopped=false
  for(let i=0;i<=steps;i++){
   const t=i/steps,cx=ax+(bx-ax)*t,cz=az+(bz-az)*t
   const offs=i>=steps-4?[0]:[0,stepOff*.4,-stepOff*.4,stepOff*.75,-stepOff*.75,stepOff,-stepOff]
   let placed=null
   for(const off of offs){
    const lx=cx+nx*off,lz=cz+nz*off
    const fy=floorHeightLocal(site,lx,lz),[wx,wz]=toWorld(place,lx,lz),hy=fy??baseH(wx,wz)
    const wet=fy===null&&atlas.water(wx,wz)&&hy<dryMin
    if(wet)continue
    if(!blockedLocal(site,lx,lz,hy-site.y,radius)){placed={lx,lz};break}
   }
   if(!placed){
    if(!ok){
     const fy=floorHeightLocal(site,cx,cz),[wx,wz]=toWorld(place,cx,cz),hy=fy??baseH(wx,wz)
     if(fy===null&&atlas.water(wx,wz)&&hy<dryMin)continue
    }
    if(ok){stopped=true;break}
    continue
   }
   ok=true;sx=placed.lx;sz=placed.lz
  }
  return {lx:sx,lz:sz,ok,stopped}
 }
 const seen=new Set([entry])
 const dfs=(u,started)=>{
  const nexts=nodes[u].adj.filter(e=>!seen.has(e.to))
  if(!nexts.length||(u!==entry&&hypot(nodes[u].x,nodes[u].z)<2.5&&nodes[u].adj.every(e=>hypot(nodes[e.to].x,nodes[e.to].z)>8))){
   const n=nodes[u],[wx,wz]=toWorld(place,n.x,n.z),fy=floorHeightLocal(site,n.x,n.z)
   ends.push({lx:n.x,lz:n.z,x:wx,z:wz,y:fy??baseH(wx,wz)})
   if(!nexts.length)return
  }
  for(const {to:v,hw} of nexts){
   seen.add(v)
   const res=walkEdge(nodes[u].x,nodes[u].z,nodes[v].x,nodes[v].z,hw,started)
   if(res.stopped){
    const [wx,wz]=toWorld(place,res.lx,res.lz),fy=floorHeightLocal(site,res.lx,res.lz)
    ends.push({lx:res.lx,lz:res.lz,x:wx,z:wz,y:fy??baseH(wx,wz),stopped:true})
   }else dfs(v,res.ok)
  }
 }
 dfs(entry,false)
 return ends
}

function closestSkiffForStop(site,chart,land,w,maxDist=11){
 let best=null
 for(const m of site.marks){
  if(!canOfferInMode({row:'skiff'},m))continue
  const at=markAt(site,m,w.time,w)
  for(let dist=1;dist<=maxDist;dist+=1){
   if(best&&dist>best.d+1.5)break
   for(let k=0;k<20;k++){
    const ang=k*Math.PI/10,bx=at.x+sin(ang)*dist,bz=at.z+cos(ang)*dist
    const yaw0=Math.atan2(at.x-bx,-(at.z-bz))
    for(const yaw of [yaw0,yaw0+Math.PI/2]){
     const b={x:bx,z:bz,yaw,y:0}
     if(!floats(chart,land,b))continue
     const qx=b.x+sin(b.yaw)*-.55,qz=b.z-cos(b.yaw)*-.55,d=hypot(at.x-qx,at.z-qz)
     if(!best||d<best.d)best={x:qx,z:qz,y:-.5,row:'skiff',d}
    }
   }
  }
 }
 return best
}

// Check if two oriented rectangles (building footprints) overlap.
function boxesOverlap(a,b){
 const sat=(p,q)=>{
  const ca=cos(p.a||0),sa=sin(p.a||0)
  for(const [ux,uz,half] of [[ca,-sa,p.w/2],[sa,ca,p.d/2]]){
   const dc=abs((q.x-p.x)*ux+(q.z-p.z)*uz)
   const cb=cos(q.a||0),sb=sin(q.a||0)
   const proj=abs(cb*ux-sb*uz)*q.w/2+abs(sb*ux+cb*uz)*q.d/2
   if(dc>=half+proj-.05)return false
  }
  return true
 }
 return sat(a,b)&&sat(b,a)
}

// The floor of a house already seated in this world, or none for a draft.
function floorOf(place,b){
 const s=sites.find(s=>s.id===place.id&&s.settle)
 return s&&b._y!=null?s.y+b._y:-Infinity
}

// Validate a list of {region, place} entries against world rules.
export function validatePlaces(entries,{atlas,baseHeight,onlyRegion=null,allEntries=null}={}){
 const a=atlas||loadAtlas()
 const baseH=baseHeight||groundBase||a.height
 const faults=[]
 const add=(id,msg)=>faults.push(`${id}: ${msg}`)
 const gates=buildGatePoints()
 const existingSites=sites.filter(s=>!s.settle)
 const existingIds=new Set([...existingSites.map(s=>s.id),...ports.map(p=>p.id)])
 const denList=Object.entries(dens)
 const seenLines=new Map()
 const seenPlaceIds=new Map()
 const seenPersonNames=new Map()
 const seenJobIds=new Set()

 // Build full lookup across all entries (for cross-place job references and global uniqueness).
 const full=allEntries||entries
 const byId=new Map()
 const allPlaceIds=new Map()
 const allPersonNames=new Map()
 for(const {region,place} of full){
  if(!place)continue
  if(place.id){
   byId.set(place.id,place)
   if(!allPlaceIds.has(place.id))allPlaceIds.set(place.id,[])
   allPlaceIds.get(place.id).push({region,place})
  }
  for(const p of place.people||[]){
   if(!p?.name||typeof p.name!=='string')continue
   const nn=normLine(p.name)
   if(!nn)continue
   if(!allPersonNames.has(nn))allPersonNames.set(nn,[])
   allPersonNames.get(nn).push({region,placeId:place.id||'(missing-id)',personId:p.id||'?',person:p})
  }
 }

 const checkText=(ctx,str)=>{
  if(typeof str!=='string')return
  if(str.includes('\u2014'))add(ctx,'em dash in game text')
  if(/welcome,\s*travell?er/i.test(str))add(ctx,'filler greeting')
  const n=normLine(str)
  if(n.length>=24){
   if(seenLines.has(n))add(ctx,`repeats line from ${seenLines.get(n)}: "${str.slice(0,50)}"`)
   else seenLines.set(n,ctx)
  }
 }

 const checkReward=(ctx,{standing,...goods})=>{
  checkGoodsMap(ctx,goods,true)
  if(standing)for(const [k,n] of Object.entries(standing))
   if(!isPeople(k)||!Number.isSafeInteger(n))add(ctx,'Invalid standing for '+k)
 }
 const checkGoodsMap=(ctx,obj,allowGold)=>{
  if(!obj||typeof obj!=='object'||Array.isArray(obj)){add(ctx,'expected goods object');return}
  const valid=allowGold?GIVE_GOODS:GOODS
  for(const [k,v] of Object.entries(obj)){
   if(!valid.has(k))add(ctx,`unknown good "${k}"`)
   if(typeof v!=='number'||!Number.isFinite(v)||v<=0)add(ctx,`invalid amount/price for "${k}"`)
  }
 }

 const checkRef=(ctx,ref,wantPerson)=>{
  if(typeof ref!=='string'||!ref){add(ctx,'missing reference');return}
  const dot=ref.indexOf('.')
  if(wantPerson){
   if(dot<1){add(ctx,`expected "place.person" reference, got "${ref}"`);return}
   const pid=ref.slice(0,dot),who=ref.slice(dot+1)
   if(castMember(pid,who))return
   const target=byId.get(pid)
   if(!target){add(ctx,`unknown place "${pid}" in "${ref}"`);return}
   if(!(target.people||[]).some(p=>p.id===who))add(ctx,`unknown person "${who}" in place "${pid}"`)
  }else{
   const pid=dot>0?ref.slice(0,dot):ref
   const target=byId.get(pid)
   if(!target){add(ctx,`unknown place "${pid}" in "${ref}"`);return}
   if(dot>0&&!(target.people||[]).some(p=>p.id===ref.slice(dot+1))){
    add(ctx,`unknown person "${ref.slice(dot+1)}" in place "${pid}"`)
   }
  }
 }

 const checkSteps=(ctx,steps,place)=>{
  if(!Array.isArray(steps)||!steps.length){add(ctx,'steps must be a non-empty array');return}
  for(const [si,st] of steps.entries()){
   const sc=`${ctx}.step[${si}]`
   if(!st||typeof st!=='object'){add(sc,'step must be an object');continue}
   if(!STEP_DOS.has(st.do)){add(sc,`unknown step do "${st.do}"`);continue}
   checkText(sc,st.label);checkText(sc,st.text);checkText(sc,st.log)
   if(st.do==='find'){
    if(st.at)checkRef(sc,st.at,false)
    if(!Number.isFinite(st.x)||!Number.isFinite(st.z))add(sc,'find step needs finite x,z')
    if(!st.label)add(sc,'find step needs label')
   }else if(st.do==='ask'){
    checkRef(sc,st.who,true)
   }else if(st.do==='bring'){
    if(!GIVE_GOODS.has(st.good))add(sc,`unknown good "${st.good}"`)
    if(!Number.isFinite(st.n)||st.n<=0)add(sc,'bring step needs positive n')
    checkRef(sc,st.to,true)
   }else if(st.do==='carry'){
    if(!st.parcel)add(sc,'carry step needs parcel description')
    checkRef(sc,st.to,true)
   }else if(st.do==='hunt'){
    if(!ANIMALS.has(st.animal))add(sc,`unknown animal "${st.animal}"`)
    if(!Number.isFinite(st.n)||st.n<=0)add(sc,'hunt step needs positive n')
    if(!Number.isFinite(st.x)||!Number.isFinite(st.z))add(sc,'hunt step needs finite x,z')
    else if(reserveAt(st.x,st.z))add(sc,`hunt point on reserve "${reserveAt(st.x,st.z)}"`)
   }else if(st.do==='clear'){
    if(!Number.isFinite(st.x)||!Number.isFinite(st.z))add(sc,'clear step needs finite x,z')
    else if(reserveAt(st.x,st.z))add(sc,`clear point on reserve "${reserveAt(st.x,st.z)}"`)
    if(!Number.isFinite(st.n)||st.n<=0)add(sc,'clear step needs positive n')
   }else if(st.do==='escort'){
    checkRef(sc,st.who,true)
    checkRef(sc,st.to,false)
   }else if(st.do==='reach'){
    if(!Number.isFinite(st.x)||!Number.isFinite(st.z))add(sc,'reach step needs finite x,z')
    else if(reserveAt(st.x,st.z))add(sc,`reach point on reserve "${reserveAt(st.x,st.z)}"`)
   }else if(st.do==='slay'){
    if(!beastDens[st.beast])add(sc,`unknown beast "${st.beast}"`)
    if(!st.label||!st.log)add(sc,'slay step needs label and log')
    if(!Number.isFinite(st.x)||!Number.isFinite(st.z))add(sc,'slay step needs finite x,z')
    else if(reserveAt(st.x,st.z))add(sc,`slay point on reserve "${reserveAt(st.x,st.z)}"`)
   }else if(st.do==='settle'){
    if(!st.log)add(sc,'settle step needs log')
   }else if(st.do==='mend'){
    if(st.at)checkRef(sc,st.at,false)
    if(typeof st.good==='string'){if(!GOODS.has(st.good))add(sc,`unknown good "${st.good}"`)}
    else checkGoodsMap(sc,st.good,false)
   }else if(st.do==='choose'){
    if(!Array.isArray(st.options)||st.options.length<2)add(sc,'choose step needs >= 2 options')
    else for(const [oi,opt] of st.options.entries()){
     checkText(`${sc}.opt[${oi}]`,opt.say)
     if(opt.reward)checkReward(`${sc}.opt[${oi}].reward`,opt.reward)
     if(opt.then?.length)checkSteps(`${sc}.opt[${oi}]`,opt.then,place)
    }
   }
  }
 }

 const targets=onlyRegion?entries.filter(e=>e.region===onlyRegion):entries
 for(const {region,place} of targets){
  const pid=place?.id||'(missing-id)'
  if(!place||typeof place!=='object'){add(pid,'entry is not an object');continue}
  // 1. Shape & IDs
  if(!place.id||typeof place.id!=='string'||!ID_RE.test(place.id))add(pid,'id must be lower-case with dashes')
  else if(seenPlaceIds.has(place.id))add(pid,`duplicate settlement id (also in ${seenPlaceIds.get(place.id)})`)
  else if(onlyRegion&&(allPlaceIds.get(place.id)||[]).some(o=>o.place!==place&&o.region!==region)){
   const other=allPlaceIds.get(place.id).find(o=>o.place!==place&&o.region!==region)
   add(pid,`duplicate settlement id (also in ${other.region})`)
   seenPlaceIds.set(place.id,region||'?')
  }else if(existingIds.has(place.id))add(pid,'collides with existing site or port id')
  else seenPlaceIds.set(place.id,region||'?')
  if(!PLACE_SIZES.has(place.size))add(pid,`invalid size "${place.size}"`)
  if(!PLACE_ONS.has(place.on))add(pid,`invalid on "${place.on}"`)
  if(!place.kind||typeof place.kind!=='string')add(pid,'missing kind')
  if(!place.name||typeof place.name!=='string')add(pid,'missing name')
  if(!place.text||typeof place.text!=='string')add(pid,'missing text')
  if(!Number.isFinite(place.x)||!Number.isFinite(place.z))add(pid,'x and z must be finite numbers')
  if(!Number.isFinite(place.r)||place.r<15||place.r>200)add(pid,`r must be 15..200 (got ${place.r})`)
  checkText(pid,place.name);checkText(pid,place.kind);checkText(pid,place.text)

  if(!Number.isFinite(place.x)||!Number.isFinite(place.z))continue

  // 2. Reserves (centre and compass points at r)
  const r=place.r||45
  for(const [dx,dz,tag] of [[0,0,'centre'],[r,0,'east'],[-r,0,'west'],[0,r,'south'],[0,-r,'north']]){
   const res=reserveAt(place.x+dx,place.z+dz)
   if(res){add(pid,`${tag} inside or within 60 m of reserve "${res}"`);break}
  }

  // 3. Distances: existing sites (>= 90 m), other settlements (>= 90 m), town gates (>= 500 m), bandit dens
  for(const s of existingSites){
   const d=hypot(place.x-s.x,place.z-s.z)
   if(d<90)add(pid,`${d.toFixed(0)} m from existing site "${s.id}" (need >= 90 m)`)
  }
  for(const other of full){
   if(other.place===place||!other.place||!Number.isFinite(other.place.x))continue
   if(other.place.id<place.id)continue
   const d=hypot(place.x-other.place.x,place.z-other.place.z)
   if(d<90)add(pid,`${d.toFixed(0)} m from settlement "${other.place.id}" (need >= 90 m)`)
  }
  // A single roadside stop may stand a little nearer than a village.
  const room=place.id.startsWith('stop-')?400:500
  let nearGate=null
  for(const g of gates){
   const d=hypot(place.x-g.x,place.z-g.z)
   if(d<room&&(!nearGate||d<nearGate.d))nearGate={id:g.id,d}
  }
  if(nearGate)add(pid,`${nearGate.d.toFixed(0)} m from town "${nearGate.id}" gate (need >= ${room} m)`)
  for(const [did,den] of denList){
   const need=max(90,(den[3]||10)+r+25),d=hypot(place.x-den[0],place.z-den[1])
   if(d<need)add(pid,`${d.toFixed(0)} m from bandit camp "${did}" (need >= ${need.toFixed(0)} m)`)
  }

  // Centre terrain
  const ch=baseH(place.x,place.z)
  if(place.on==='water'){
   if(!a.water(place.x,place.z))add(pid,'water stop needs a lake landing')
   const route=place.waypoints||[]
   if(!Array.isArray(route)||route.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)))add(pid,'invalid waypoint')
   else for(const [i,[x,z]] of route.entries()){
    const [u,v]=route[(i+1)%route.length],n=Math.max(1,Math.ceil(hypot(u-x,v-z)/4))
    for(let j=0;j<n;j++){
     const [wx,wz]=toWorld(place,x+(u-x)*j/n,z+(v-z)*j/n)
     if(!a.water(wx,wz)||reserveAt(wx,wz)){add(pid,'drift leaves open water on leg '+(i+1));break}
    }
   }
  }else if(a.water(place.x,place.z)||a.still(place.x,place.z)!=null||ch<.4){
   add(pid,`centre in water or below flood (${ch.toFixed(2)} m)`)
  }

  // 4. Paths
  if(!Array.isArray(place.paths)||!place.paths.length){
   if(place.on!=='water')add(pid,'missing paths (at least one trodden path to road, trail or landing)')
  }else{
   for(const [pi,p] of place.paths.entries()){
    if(!Array.isArray(p)||p.length<5||p.some(v=>!Number.isFinite(v))||p[4]<=0){
     add(pid,`paths[${pi}] must be [x0,z0,x1,z1,halfWidth]`)
    }
   }
  }

  // 5. Buildings: type, ids, radius, water, slope, roads, reserves, overlaps
  const bIds=new Set(),bBoxes=[]
  for(const [bi,b] of (place.buildings||[]).entries()){
   const bc=`${pid}.building[${b?.id||bi}]`
   if(!b||typeof b!=='object'){add(bc,'building must be an object');continue}
   if(!b.id||typeof b.id!=='string')add(bc,'missing building id')
   else if(bIds.has(b.id))add(bc,'duplicate building id')
   else bIds.add(b.id)
   if(!BUILDING_TYPES.has(b.type)){add(bc,`unknown building type "${b.type}"`);continue}
   if(!Number.isFinite(b.x)||!Number.isFinite(b.z)){add(bc,'x and z must be finite');continue}
   checkText(bc,b.name)
   const sp=buildingSpec(b),ca=cos(b.a||0),sa=sin(b.a||0)
   const rad=hypot(sp.w,sp.d)/2
   if(hypot(b.x,b.z)+rad>r+6)add(bc,`extends beyond place radius r=${r}`)
   const pts=[[0,0],[sp.w/2,sp.d/2],[-sp.w/2,sp.d/2],[sp.w/2,-sp.d/2],[-sp.w/2,-sp.d/2]]
   let lo=Infinity,hi=-Infinity,wet=false,onRoad=false,onRes=''
   for(const [px,pz] of pts){
    const lx=b.x+ca*px+sa*pz,lz=b.z-sa*px+ca*pz
    const [wx,wz]=toWorld(place,lx,lz)
    const ground=baseH(wx,wz)
    // A fixed crib has to support the footprint above both rock and flood.
    const crib=place.piled&&place.decks?.find(d=>d.y===b.y&&d.to==null&&
     Math.abs(lx-d.x)<=d.w/2&&Math.abs(lz-d.z)<=d.d/2)
    const h=crib?(place.y??0)+crib.y:ground
    lo=min(lo,h);hi=max(hi,h)
    if(place.piled){
     if(!crib||h<.6||h<ground)add(bc,'missing or buried deck under piled building')
    }else if(!place.floating){
     // Low ground will do where the seated house has raised its floor clear.
     if(!sp.shore&&(a.water(wx,wz)||a.still(wx,wz)!=null||max(h,floorOf(place,b))<.6))wet=true
     if(sp.shore&&px===0&&pz===0&&h<.1)wet=true
    }
    if(track(wx,wz,6))onRoad=true
    if(!onRes){const rs=reserveAt(wx,wz);if(rs)onRes=rs}
   }
   if(wet)add(bc,`in water or below spring flood (min h=${lo.toFixed(2)} m)`)
   const maxSlope=max(1.8,hypot(sp.w,sp.d)*.25)
   if(!place.floating&&hi-lo>maxSlope)add(bc,`ground too steep under building (drop ${(hi-lo).toFixed(2)} m > ${maxSlope.toFixed(1)} m)`)
   if(onRoad)add(bc,'within 6 m of a road edge')
   if(onRes)add(bc,`on reserve "${onRes}"`)
   const box={id:b.id,x:b.x,z:b.z,a:b.a||0,w:sp.w,d:sp.d}
   for(const other of bBoxes){
    if(boxesOverlap(box,other))add(bc,`overlaps building "${other.id}"`)
   }
   bBoxes.push(box)
  }

  // 6. Props
  const pIds=new Set()
  for(const [pi,pr] of (place.props||[]).entries()){
   const pc=`${pid}.prop[${pr?.id||pi}]`
   if(!pr||typeof pr!=='object'){add(pc,'prop must be an object');continue}
   if(pr.id){
    if(pIds.has(pr.id)||bIds.has(pr.id))add(pc,'duplicate prop/building id')
    pIds.add(pr.id)
   }
   if(!PROP_TYPES.has(pr.type))add(pc,`unknown prop type "${pr.type}"`)
   if(!Number.isFinite(pr.x)||!Number.isFinite(pr.z)){add(pc,'x and z must be finite');continue}
   if(hypot(pr.x,pr.z)>r+8)add(pc,`beyond place radius r=${r}`)
   const [wx,wz]=toWorld(place,pr.x,pr.z)
   const rs=reserveAt(wx,wz)
   if(rs)add(pc,`on reserve "${rs}"`)
   if(pr.days!=null&&!validDays(pr.days))add(pc,'days must be [start,end] integers in 0..143')
   if((pr.type==='jetty'||pr.type==='footbridge')&&(!Array.isArray(pr.to)||pr.to.length<2||!Number.isFinite(pr.to[0])||!Number.isFinite(pr.to[1]))){
    add(pc,`${pr.type} requires to:[x,z]`)
   }
  }
  for(const [di,d] of (place.doings||[]).entries()){
   const dc=`${pid}.doing[${d?.id||di}]`
   if(!d||typeof d!=='object'){add(dc,'doing must be an object');continue}
   if(d.days!=null&&!validDays(d.days))add(dc,'days must be [start,end] integers in 0..143')
   checkText(dc,d.label)
   const lines=Array.isArray(d.lines)?d.lines:(typeof d.lines==='string'?[d.lines]:[])
   for(const [li,ln] of lines.entries())checkText(`${dc}.lines[${li}]`,ln)
  }

  // 7. Beasts
  for(const [bi,bs] of (place.beasts||[]).entries()){
   const bc=`${pid}.beast[${bi}]`
   if(!bs||typeof bs!=='object'){add(bc,'beast must be an object');continue}
   if(!BEAST_KINDS.has(bs.kind))add(bc,`unknown beast kind "${bs.kind}"`)
   if(!Number.isFinite(bs.x)||!Number.isFinite(bs.z))add(bc,'x and z must be finite')
   if(bs.n!=null&&(!Number.isFinite(bs.n)||bs.n<1||bs.n>20))add(bc,`invalid beast count n=${bs.n}`)
  }

  // 8. People
  const folkIds=new Set()
  for(const [fi,p] of (place.people||[]).entries()){
   const fc=`${pid}.person[${p?.id||fi}]`
   if(!p||typeof p!=='object'){add(fc,'person must be an object');continue}
   if(!p.id||typeof p.id!=='string'||!ID_RE.test(p.id))add(fc,'person id must be lower-case with dashes')
   else if(folkIds.has(p.id))add(fc,'duplicate person id')
   else folkIds.add(p.id)
   if(p.days!=null&&!validDays(p.days))add(fc,'days must be [start,end] integers in 0..143')
   if(!p.name||typeof p.name!=='string')add(fc,'missing person name')
   else{
    const nn=normLine(p.name),loc=`${region||'?'}/${pid}.${p.id||fi}`
    const prev=seenPersonNames.get(nn)||[]
    // A captive is at home before the raid and at a later address after.
    const overlaps=o=>daysOverlap(o.person.days,p.days)&&
     !(o.person.taken&&p.fromShanty||o.person.fromShanty&&p.taken)
    const clash=prev.find(overlaps)
    if(clash)add(fc,`duplicate person name "${p.name}" (already in ${clash.loc})`)
    else if(onlyRegion&&(allPersonNames.get(nn)||[]).some(o=>o.person!==p&&o.region!==region&&overlaps(o))){
     const o=allPersonNames.get(nn).find(x=>x.person!==p&&x.region!==region&&overlaps(x))
     add(fc,`duplicate person name "${p.name}" (also in ${o.region}/${o.placeId}.${o.personId})`)
    }
    prev.push({loc,person:p})
    seenPersonNames.set(nn,prev)
   }
   if(p.sex&&p.sex!=='m'&&p.sex!=='f')add(fc,`invalid sex "${p.sex}"`)
   if(p.age!=null&&(!Number.isFinite(p.age)||p.age<5||p.age>(p.people==='elf'?900:p.people==='dwarf'?300:110)))add(fc,`invalid age ${p.age}`)
   if(p.home&&!bIds.has(p.home))add(fc,`home "${p.home}" not in place buildings`)
   checkText(fc,p.name);checkText(fc,p.looks)
   for(const [di,entry] of (p.day||[]).entries()){
    if(!Array.isArray(entry)||entry.length<2){add(fc,`day[${di}] invalid`);continue}
    const [hr,target]=entry
    if(!Number.isFinite(hr)||hr<0||hr>=24)add(fc,`day[${di}] hour ${hr} out of 0..24`)
    if(Array.isArray(target)){
     if(target.length<2||!Number.isFinite(target[0])||!Number.isFinite(target[1]))add(fc,`day[${di}] coord invalid`)
    }else if(target!=='home'&&!bIds.has(target)&&!pIds.has(target)){
     add(fc,`day[${di}] unknown target "${target}"`)
    }
   }
   if(p.lines&&typeof p.lines==='object'){
    for(const [lk,val] of Object.entries(p.lines)){
     const arr=Array.isArray(val)?val:[val]
     for(const [li,s] of arr.entries())checkText(`${fc}.lines.${lk}[${li}]`,s)
    }
   }
   if(p.trade){
    if(p.trade.sells)checkGoodsMap(`${fc}.trade.sells`,p.trade.sells,false)
    if(p.trade.buys)checkGoodsMap(`${fc}.trade.buys`,p.trade.buys,false)
   }
  }

  // 9. Finds
  const findIds=new Set()
  for(const [fi,f] of (place.finds||[]).entries()){
   const fc=`${pid}.find[${f?.id||fi}]`
   if(!f||typeof f!=='object'){add(fc,'find must be an object');continue}
   if(!f.id||typeof f.id!=='string')add(fc,'missing find id')
   else if(findIds.has(f.id))add(fc,'duplicate find id')
   else findIds.add(f.id)
   if(!Number.isFinite(f.x)||!Number.isFinite(f.z))add(fc,'x and z must be finite')
   if(!f.label)add(fc,'missing find label')
   if(!f.text)add(fc,'missing find text')
   checkText(fc,f.label);checkText(fc,f.text)
   if(f.give)checkGoodsMap(`${fc}.give`,f.give,true)
  }

  // 10. Jobs
  for(const [ji,j] of (place.jobs||[]).entries()){
   const jc=`${pid}.job[${j?.id||ji}]`
   if(!j||typeof j!=='object'){add(jc,'job must be an object');continue}
   if(!j.id||typeof j.id!=='string')add(jc,'missing job id')
   else if(seenJobIds.has(j.id))add(jc,'duplicate job id')
   else seenJobIds.add(j.id)
   if(!j.giver||!folkIds.has(j.giver)&&!castMember(...j.giver.split('.')))add(jc,`giver "${j.giver}" not in place people`)
   if(!JOB_KINDS.has(j.kind))add(jc,`unknown job kind "${j.kind}"`)
   if(!j.title)add(jc,'missing job title')
   if(!j.offer)add(jc,'missing job offer')
   if(!j.ask)add(jc,'missing job ask')
   if(!j.after)add(jc,'missing job after')
   checkText(jc,j.title);checkText(jc,j.offer);checkText(jc,j.ask);checkText(jc,j.after)
   if(j.reward)checkReward(`${jc}.reward`,j.reward)
   checkSteps(jc,j.steps,place)
  }

  // 11. Foot reachability to every open:true door and inside
  const openRaw=(place.buildings||[]).filter(b=>BUILDING_TYPES.has(b.type)&&buildingSpec(b).open&&!buildingSpec(b).tower)
  if(openRaw.length){
   const site=planPlace(place)
   seatSite(site,baseH)
   const planned=site.settle||place
   const openBuildings=(planned.buildings||[]).filter(b=>BUILDING_TYPES.has(b.type)&&buildingSpec(b).open&&!buildingSpec(b).tower)
   const canReach=reachableSet(site,planned,a,baseH)
   for(const b of openBuildings){
    const sp=buildingSpec(b),o={x:b.x,z:b.z,a:b.a||0}
    const outside=from(o,0,sp.d/2+sp.porch+.95)
    const inside=from(o,0,0)
    if(!canReach(outside.x,outside.z))add(`${pid}.building[${b.id}]`,'doorway cannot be reached on foot from paths')
    else if(!canReach(inside.x,inside.z))add(`${pid}.building[${b.id}]`,'interior cannot be walked into through doorway')
   }
  }
  // 12. Stop approach prompt reach (foot path end, saddle on road stops, skiff on water/waterfront stops)
  if(place.size==='stop'){
   const live=siteById.get(place.id)
   const site=live&&live.settle===place?live:(()=>{const s=planPlace(place);seatSite(s,baseH);return s})()
   if(site.marks.length){
    const probeW={time:600,province:{sites:{found:{},open:{},state:{}}}}
    const planned=site.settle||place
    if(planned.paths?.length){
     const ends=walkStopApproach(site,planned,a,baseH,{radius:.32,dryMin:-.35,walkways:true})
     if(!ends.length||!ends.some(q=>site.marks.some(m=>reachMark(q,site,m,undefined,probeW.time,probeW)))){
      add(pid,'approach end has no prompt in reach on foot')
     }
     if(planned.on==='road'){
      const rides=walkStopApproach(site,planned,a,baseH,{radius:1,dryMin:.15,walkways:false})
      if(!rides.length||!rides.some(q=>{const rq={...q,ride:'horse'};return site.marks.some(m=>canOfferInMode(rq,m)&&reachMark(rq,site,m,undefined,probeW.time,probeW))})){
       add(pid,'road approach has no prompt in reach from the saddle')
      }
     }
    }
    if(['water','shore','island','river'].includes(planned.on)){
     const chart={...a,floor:(x,_y,z)=>baseH(x,z)}
     const land={builds:[],sites:{found:{},open:{},state:{}}}
     const sk=closestSkiffForStop(site,chart,land,probeW,planned.on==='water'?20:9.5)
     if(sk&&sk.d<=(planned.on==='water'?20:9.5)){
      if(!site.marks.some(m=>canOfferInMode(sk,m)&&reachMark(sk,site,m,undefined,probeW.time,probeW))){
       add(pid,'waterfront approach has no prompt in reach from a skiff')
      }
     }else if(planned.on==='water'){
      add(pid,'water stop has no floating skiff approach in reach')
     }
    }
   }
  }
 }
 return faults
}

// CLI entrypoint
if(import.meta.url===`file://${process.argv[1]}`){
 const arg=process.argv[2]
 let only=null
 if(arg){
  const key=arg
  if(!regions[key]){
   console.error(`unknown region "${arg}" (use ${Object.keys(regions).join(', ')})`)
   process.exit(2)
  }
  only=key
 }
 const atlas=loadAtlas()
 const entries=Object.entries(regions).flatMap(([region,list])=>(list||[]).map(place=>({region,place})))
 const faults=validatePlaces(entries,{atlas,onlyRegion:only,allEntries:entries})
 for(const line of faults)console.log(line)
 if(faults.length)process.exit(1)
}
