import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {World} from '../../server/world.js'
import {store} from '../../server/goods.js'
import {readSave} from '../../server/readSave.js'
import {inside,size} from '../../shared/rules.js'
import {holdAt} from '../../shared/holds.js'
import {tech,snap} from '../../shared/workshop.js'
import {drawings,place} from './lodge.mjs'

// Continue the track from camp where it bends west beyond the watchtower.
export const grounds=[
 ['footpath',-19711.5,-774,0],
 ...Array.from({length:10},(_,i)=>['footpath',-19711.5+3*i,[-776.5,-776.5,-776.5,-776.5,-776.5,-776,-776,-776,-777,-778][i],1]),
 ['flowerbed',-19716.5,-771.5,0],['flowerbed',-19720,-771.5,0],
 ['flowerbed',-19706.5,-771.5,0],['flowerbed',-19703,-771.5,0],
 ['flowerbed',-19714.5,-774,1],['flowerbed',-19708.5,-774,1],
 ['gardenBench',-19711.5,-779,0],['flowerbed',-19714.5,-779,0],['flowerbed',-19708.5,-779,0],
 ['cordwood',-19695,-772,2]
].map(([kind,x,z,r])=>({kind,x,z,r}))

// Leave the centre aisle and both stair landings open.
export const hall=[
 [3,2,'runner',.55,0],[4,2,'runner',-.55,0],
 [2,2,'books',-.85,0,1],[2,2,'seat',.5,.45,3],[2,2,'stool',.5,-.4],[2,2,'carpet',0,0],
 [5,2,'desk',.75,.1,3],[5,2,'seat',0,.1,1],[5,2,'bloom',-.8,-.8],
 [3,3,'carpet',0,0],[3,3,'settee',-.8,0,1],[3,3,'stool',.1,0],
 [4,3,'carpet',0,0],[4,3,'seat',.75,-.5,3],[4,3,'seat',.75,.5,3],
 [2,4,'carpet',0,0],[2,4,'settee',.35,-.75],[2,4,'stool',.05,.15],[2,4,'bloom',.8,.8],
 [2,5,'carpet',0,0],[2,5,'seat',.65,-.6,3],
 [3,4,'chest',-.8,0,1],[3,5,'seat',-.75,-.4,3],
 [5,3,'cabinet',.85,.15,3],[5,3,'pine',-.8,-.65],[5,3,'chest',-.7,.45,1]
]

export function furnishLodge(saved){
 const {w,people}=saved,v=w.province,hold=v.holds.find(h=>h.name==='Bear Landing')
 const key=Object.keys(people).find(k=>people[k].id===hold?.owner)
 if(!hold||!key||!Number.isSafeInteger(hold.owner))throw Error('Cannot find Bear Landing and its owner')
 const deck=(i,j)=>{
  const {x,z}=place(i,j)
  return v.builds.find(b=>b.kind==='deck'&&b.x===x&&b.z===z)
 }
 if(grounds.every(p=>v.builds.some(b=>b.kind===p.kind&&b.x===p.x&&b.z===p.z)))throw Error('The lodge grounds are already laid out')
 const plan=drawings(),rooms=new Set(),entry=[deck(3,0),deck(4,0)]
 if(entry.some(b=>!b?.done||!b.block||b.r!==0||b.owner!==hold.owner||!(b.joinRev>=3)||b.joinery?.roof?.kind!=='slope'))throw Error('The lodge entrance has changed')
 // A door left open counts as a turn of joinRev and is no change to the hall.
 for(const [i,j] of hall){
  if(rooms.has(deck(i,j)))continue
  const b=deck(i,j),parts=plan.parts.filter(o=>o.i===i&&o.j===j)
  const original=plan.things.filter(o=>o.i===i&&o.j===j&&!o.l)
  if(!b?.done||!b.block||b.owner!==hold.owner||b.r!==0||b.y!==entry[0].y||!(b.joinRev>=parts.length)||
     (b.furniture?.length||0)!==original.length||original.some(({kind,u,v,r})=>!b.furniture.some(f=>f.kind===kind&&!f.rev&&f.x===snap(b.x+u)&&f.z===snap(b.z+v)&&f.r===r))||
     Object.keys(b.joinery||{}).length!==parts.length||
     parts.some(({slot,i,j,...p})=>Object.entries(p).some(([k,t])=>b.joinery[slot]?.[k]!==t)))throw Error('The great hall is missing or has changed at bay '+i+', '+j)
  rooms.add(b)
 }
 const near=[...Object.values(v.vehicles||{}),...Object.values(v.logs||{}),...Object.values(v.piles||{}),...Object.values(v.loot||{}),...Object.values(v.bodies||{}),...Object.values(people).map(p=>p.travel).filter(Boolean)]
 for(const site of [...grounds,...rooms]){
  const fail=()=>{throw Error('Ground is no longer free at '+site.x+', '+site.z)}
  if(holdAt(v,site.x,site.z)!==hold||near.some(o=>inside(site,o,.6)))fail()
  if(rooms.has(site)){
   if(v.builds.some(b=>b!==site&&inside(site,b,1.49)))fail()
   continue
  }
  const [width,depth]=size(site)
  for(const b of v.builds){
   const [u,d]=size(b)
   const margin=entry.includes(b)?-.01:.4
   if(Math.abs(site.x-b.x)<(width+u)/2+margin&&Math.abs(site.z-b.z)<(depth+d)/2+margin)fail()
  }
  // Square cuts keep to their own plan. Of the older round ones only the four quarter cuts of each original portico bay can reach the path.
  for(const e of saved.earth||[])if(inside(site,e,e.r)){
   if(!e.box&&!(e.r===2.15&&e.level===4.33&&e.y===5.23&&Math.abs(e.z+771)===.75&&[-19713,-19710].some(x=>Math.abs(e.x-x)===.75)))fail()
  }
 }
 const world=new World(structuredClone(saved)),p=world.add(key,people[key].name),copy=world.w.province
 const stock=store(world.w,hold),start=copy.builds.length
 let notice=''
 world.emit=m=>{if(m.type==='notice')notice=m.text}
 for(const k of Object.keys(tech))world.w.workshop.known[k]=true
 function action(a,q){
  notice=''
  for(const k of ['wood','food','peg','ink','cloth','stone'])stock.goods[k]=(stock.kept?.[k]||0)+200
  p.travel={...p.travel,x:q.x,z:q.z+3,y:q.y??world.atlas.height(q.x,q.z+3)}
  world.cool.clear()
  world.action(p,a)
 }
 for(const o of grounds){
  const n=copy.builds.length
  action({type:'expedition',op:'plan',...o},o)
  const b=copy.builds[n]
  if(!b)throw Error(o.kind+' refused at '+o.x+', '+o.z+'. '+notice)
  for(let i=0;i<10&&!b.done;i++)world.work(b,p)
  if(!b.done||b.owner!==hold.owner)throw Error('Unfinished '+o.kind)
 }
 const added=new Map()
 for(const [i,j,kind,u,d,r=0] of hall){
  const b=deck(i,j),q=copy.builds.find(o=>o.id===b.id),n=q.furniture?.length||0
  action({type:'workshop',op:'place',base:b.id,kind,x:b.x+u,z:b.z+d,r,source:'make'},b)
  if(q.furniture?.length!==n+1)throw Error(kind+' refused in bay '+i+', '+j+'. '+notice)
  if(!added.has(b.id))added.set(b.id,[...b.furniture||[]])
  added.get(b.id).push(q.furniture[n])
 }
 for(const [id,value] of Object.entries(copy.felled))if(v.felled[id]!==value)throw Error('A tree is in the way')
 const builds=v.builds.map(b=>added.has(b.id)?{...b,furniture:added.get(b.id)}:b).concat(copy.builds.slice(start))
 return {...saved,w:{...w,serial:world.w.serial,province:{...v,builds}}}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  const [input,output]=process.argv.slice(2)
  if(!input||!output)throw Error('Usage: node lab/gifts/grounds.mjs <in.json> <out.json>')
  const saved=readSave(input,false)
  if(!saved)throw Error('Missing or outdated save')
  writeFileSync(output,JSON.stringify(furnishLodge(saved)),{flag:'wx',mode:0o600})
  console.log('Furnished the hall and laid out the lodge grounds in '+output)
 }catch(e){
  console.error(e.message)
  process.exitCode=1
 }
}
