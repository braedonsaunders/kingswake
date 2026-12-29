import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {World} from '../../server/world.js'
import {readSave} from '../../server/readSave.js'
import {feet,wornBy,holdAt} from '../../shared/holds.js'
import {isPier,jettyBox} from '../../shared/works.js'
import {tech} from '../../shared/workshop.js'
import {drawings,levels,place,stand} from './lodge.mjs'
import {raise} from './build.mjs'

export function cottage(saved){
 const {w,people,earth=[]}=saved,v=w.province,plan=drawings()
 const hold=v.holds.find(h=>h.name==='Bear Landing')
 const key=Object.keys(people).find(k=>people[k].id===hold?.owner)
 if(!hold||!key||!Number.isSafeInteger(hold.owner))throw Error('Cannot find Bear Landing and its owner')
 const sites=plan.bays.map(b=>place(b.i,b.j))
 if(sites.every(p=>v.builds.some(b=>b.kind==='deck'&&b.x===p.x&&b.z===p.z)))throw Error('The lodge is already there')
 // Include the yards, the stair landings and a clear strip around the whole site.
 const xs=sites.map(p=>p.x),zs=sites.map(p=>p.z)
 const west=Math.min(...xs),east=Math.max(...xs),north=Math.min(...zs),south=Math.max(...zs)
 function check(o,what,pad=15){
  if(o&&o.x>=west-pad&&o.x<=east+pad&&o.z>=north-pad&&o.z<=south+pad)
   throw Error('Ground is no longer free. Found '+what+' at '+o.x+', '+o.z)
 }
 if(sites.some(o=>holdAt(v,o.x,o.z)!==hold))throw Error('The lodge must lie within Bear Landing')
 const {R,W}=feet
 for(const h of v.holds)for(const [id,n] of Object.entries(v.hearths?.[h.id]?.wear||{})){
  if(!wornBy(n))continue
  const x=h.x+id%W-R,z=h.z+Math.floor(id/W)-R
  if(sites.some(o=>Math.abs(o.x-x)<3.1&&Math.abs(o.z-z)<3.1))throw Error('Ground is no longer free. A path crosses the site at '+x+', '+z)
 }
 for(const k of ['builds','vehicles','holds','logs','piles','tracks','loot','bodies'])for(const o of Object.values(v[k]||{}))check(o,o.kind||k)
 for(const b of v.builds)if(isPier(b.kind)){
  const box=jettyBox(b)
  if(box.x1>=west-5&&box.x0<=east+5&&box.z1>=north-5&&box.z0<=south+5)throw Error('Ground is no longer free. A pier reaches into the site')
 }
 for(const e of earth)check(e,'a dig',e.r+5)
 for(const p of Object.values(people)){
  check(p.travel,'a player',5)
  for(const ship of [p.ship,...Object.values(p.ships||{})])check(ship,'a ship',30)
 }
 const world=new World(structuredClone(saved)),copy=world.w.province,p=world.add(key,people[key].name)
 p.travel??={}
 for(const k of Object.keys(tech))world.w.workshop.known[k]=true
 const start=copy.builds.length,digs=world.earth.length,trees=new Set(Object.keys(copy.felled))
 const {refused,laid,fitted,set}=raise(world,p,plan,{stand,levels})
 if(refused.length)throw Error('Lodge refused. '+refused[0])
 const builds=copy.builds.slice(start),cuts=world.earth.slice(digs)
 if(builds.length!==sites.length||laid.size!==sites.length||fitted!==plan.parts.length||set!==plan.things.length||
    builds.some(b=>!b.done||b.owner!==hold.owner||b.id<=w.serial)||cuts.some(e=>!(e.r>0&&e.r<=2.16)))throw Error('Incomplete lodge or invalid foundation')
 const felled={...v.felled}
 for(const [id,value] of Object.entries(copy.felled)){
  if(!trees.has(id))felled[id]=value
  else if(v.felled[id]!==value)throw Error('An existing tree would change. Choose another site')
 }
 return {...saved,w:{...w,serial:world.w.serial,province:{...v,builds:[...v.builds,...builds],felled}},earth:[...earth,...cuts]}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [input,output]=process.argv.slice(2)
  if(!input||!output)throw Error('Usage: node lab/gifts/cottage.mjs <in.json> <out.json>')
  const saved=readSave(input,false)
  if(!saved)throw Error('Missing or outdated save')
  const result=cottage(saved)
  writeFileSync(output,JSON.stringify(result),{flag:'wx',mode:0o600})
  console.log('Raised the lodge west of Bear Landing in '+output)
 }catch(e){
  console.error(e.message)
  process.exitCode=1
 }
}
