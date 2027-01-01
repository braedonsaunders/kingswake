// For an offline copy of the owner's Mac test lake only. No live server hook.
// Continue the player's existing decking at the same height into two fairways.
import {realpathSync,readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {build} from '../server/flotilla.js'
import {harbourOf,mooring} from '../shared/harbours.js'
import {fitsPier} from '../shared/flotilla.js'
import {footing} from '../shared/foundation.js'
import {hulls} from '../shared/navy.js'
import {plans} from '../shared/rules.js'
import {works} from '../shared/works.js'

const south=['sovereign','dugout','raft','mackinaw','swift','canoe','heron','gunscow','scow','trader']
const steamSlips=[['skiff',39],['tug',54],['liner',72]]
const east=['schooner','barge','brig','packet','crown','longbarge','frigate']
export function testDock(world,p,{extendOnly=false}={}){
 const {atlas,w}=world,v=w.province
 const home=v.holds.find(h=>h.owner===p.id&&h.name==='Bear Landing')
 if(!home||p.name!=='Wayfarer')throw Error('Only Wayfarer at Bear Landing')
 const existing=v.builds.filter(b=>b.yardDock)
 if(extendOnly&&!existing.length)throw Error('No dock to extend')
 const fingers=existing.filter(b=>b.finger&&!b.reserve&&!b.steamSlip)
 if(existing.length&&fingers.length!==south.length+east.length)throw Error('Partial dock')
 const start=v.builds.find(b=>b.id===30&&b.kind==='deck'&&b.done&&b.owner===p.id)
 if(!start||Math.hypot(start.x+19627,start.z+760.5)>.05)throw Error('The original walk has changed')
 const row=[]
 const add=(kind,x,z,info)=>{
  const b={id:++w.serial,kind,x:start.x+x,z:start.z+z,y:start.y,r:0,done:true,owner:p.id,yardDock:true,...info}
  if(v.builds.some(o=>Math.hypot(o.x-b.x,o.z-b.z)<2.98))throw Error('Occupied at '+x+', '+z)
  if(kind==='deck'){
   const base=footing({...b,datum:b.y},atlas,plans.deck)
   b.posts=base.posts;b.cost=base.cost
  }else b.cost=works.harbour.cost
  b.paid={...b.cost};b.count=b.total=Object.values(b.cost).reduce((n,x)=>n+x,0)
  v.builds.push(b);row.push(b)
  return b
 }
 const deck=(x,z)=>add('deck',x,z,{trestle:true,tied:true,rise:0})
 if(!existing.length){
  for(let z=3;z<51;z+=3)deck(0,z)
  for(let x=-99;x<=75;x+=3)deck(x,51)
  for(let z=-66;z<51;z+=3)deck(75,z)
 }
 const park=(key,x,z,r,steamSlip)=>{
  const b=add('harbour',x,z,{r,finger:true,land:home.id,jetty:1.5,span:40,way:r?-1:1,steamSlip})
  const port=harbourOf(v,b)
  if(!port)throw Error(key+' outside Bear Landing')
  const s=build(p,{hull:key,name:hulls[key].name},port)
  if(!fitsPier(atlas,port,s))throw Error(key+' needs deeper water')
  Object.assign(s,mooring(port,s,atlas),{yardHull:true})
  p.ships.push(s)
  const own=p.own||p.ship
  if(!own.owned.includes(key))own.owned.push(key)
  if(!own.known.includes(port.id))own.known.push(port.id)
 }
 if(!existing.length){
  south.forEach((key,i)=>park(key,-99+[0,16,27,38,49,60,71,84,97,110][i],65.5,1))
  east.forEach((key,i)=>park(key,89.5,-66+18*i,0))
 }
 // Leave the spare at +27 untouched. These three are additions to the south walk.
 for(const [key,x] of steamSlips){
  if(existing.some(b=>b.steamSlip===key))continue
  park(key,x,65.5,1,key)
 }
 return existing.concat(row)
}

// Operates on the stopped Mac lake or a copy. Retain hull identities, stores,
// selected hull and the exact position of anyone already aboard.
export function clearYard(world,p){
 const {atlas,w}=world,v=w.province
 const fingers=v.builds.filter(b=>b.yardDock&&b.finger&&b.owner===p.id)
 if(p.name!=='Wayfarer'||!v.holds.some(h=>h.name==='Bear Landing'&&h.owner===p.id)||fingers.length<14)throw Error('Not the Mac yard')
 const selected=p.own||p.ship,used=new Set(),moved=[]
 const boats=[selected,...p.ships].filter(s=>!s.active&&!s.waiting&&!s.eta&&!s.pilotage&&fingers.some(b=>s.port==='own.'+b.id))
 for(const s of boats.sort((a,b)=>Number(!!b.yardHull)-Number(!!a.yardHull))){
  if(used.has(s.port)){
   if(s.yardHull||fingers.some(b=>b.reserve))throw Error('The spare berth is in use')
   const start=v.builds.find(b=>b.id===30&&b.kind==='deck')
   const b={...fingers.find(b=>b.r===1),x:start.x+27,z:start.z+65.5,reserve:true,id:++w.serial}
   if(v.builds.some(o=>Math.hypot(o.x-b.x,o.z-b.z)<3))throw Error('Spare berth blocked')
   v.builds.push(b);fingers.push(b);s.port='own.'+b.id
   if(!selected.known.includes(s.port))selected.known.push(s.port)
  }
  used.add(s.port)
  const port=harbourOf(v,fingers.find(b=>s.port==='own.'+b.id))
  if(!port||!fitsPier(atlas,port,s))throw Error('No clearance for '+s.name)
  const at=mooring(port,s,atlas),dx=at.x-s.x,dz=at.z-s.z
  if(Math.hypot(dx,dz)<.001)continue
  if(s===p.ship&&(p.travel?.aboard||p.travel?.gang)){p.travel.x+=dx;p.travel.z+=dz}
  Object.assign(s,at);moved.push([s.name,Math.hypot(dx,dz).toFixed(2)])
 }
 return moved
}

// Never write a running lake. Load a clone for its atlas and checks, then append
// only the new slips and ships to the original document. A second run is a no-op.
export function extendSteamYard(saved,atlas){
 const w=saved.w,p=saved.people.wayfarer
 if(!p?.ships||!p.nextHull)throw Error('Wayfarer has no existing fleet')
 const before=w.province.builds.length,first=p.ships.length
 const known=new Set([p.ship,p.own,...p.ships].filter(Boolean).map(s=>s.uid))
 testDock({w,atlas},p,{extendOnly:true})
 const added=p.ships.slice(first)
 if(added.some(s=>known.has(s.uid)))throw Error('Hull number already in use')
 if(w.province.builds.length-before!==added.length)throw Error('Incomplete yard')
 return added
}

if(process.argv[1]&&import.meta.url===pathToFileURL(realpathSync(process.argv[1])).href){
 const [from,to]=process.argv.slice(2)
 if(!from)throw Error('Run node tools/testyard-dock.mjs INPUT.json [NEW.json]')
 const saved=JSON.parse(readFileSync(from,'utf8'))
 const {World}=await import('../server/world.js')
 const world=new World(structuredClone(saved))
 const added=extendSteamYard(saved,world.atlas)
 console.log(added.map(s=>s.name+' at '+s.port).join('\n')||'All three slips already exist.')
 if(to)writeFileSync(to,JSON.stringify(saved),{flag:'wx',mode:0o600})
}
