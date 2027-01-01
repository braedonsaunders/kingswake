// Walks every landmark of the lake half a metre at a time. There are a good many
// of them, so they are dealt out like cards: walks.1.test.js to walks.8.test.js
// each take their share, and all of them run at once.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {loadAtlas} from '../server/atlas.js'
import {sites,siteById,markAt,reachMark,siteBlocked} from '../shared/sites.js'
import {walkable} from '../shared/lakeside.js'
import {bridgeClock} from '../shared/bridgePlan.js'
import {wonderHeight} from '../shared/wonders.js'
export const parts=8
// Places that drift on the open lake have no shore to walk from: they are reached
// by boat, and tests/wonders.test.js rows out to every one of them.
export const afloat=sites.filter(s=>s.drift)
export const share=k=>sites.filter(s=>!s.drift).filter((_,i)=>i%parts===k-1)
export function walks(k){
 const atlas=loadAtlas(),w=new World(null,()=>{}),v=w.w.province
 // A step has to be shorter than anything is thick, or the walk goes straight
 // through it. The ground nearest to what is still wanted is walked first.
 function flood(s,open,D=.25){
  v.sites.open=open
  // Use the same clock for the hull, the boards underfoot and their occupants.
  const land=s.crawler?Object.create(v):v
  const here=s.crawler?.(w.w.time,w.w)||s
  if(s.crawler)bridgeClock(w.w,land)
  const seen=new Set(),q=[],got=new Set(),wanted=s.marks.filter(m=>!m.deep),at=wanted.map(m=>s.crawler?markAt(s,m,w.w.time,w.w):markAt(s,m))
  let near=0,count=0
  const add=p=>{const k=Math.round(p.x/D)+','+Math.round(p.z/D)+','+Math.round(p.y/.9);if(!seen.has(k)){seen.add(k);count++;let d=1e9;wanted.forEach((m,i)=>{if(!got.has(m))d=Math.min(d,Math.hypot(p.x-at[i].x,p.z-at[i].z))});const b=d<1e9?Math.round(d*2):0;(q[b]??=[]).push(p);near=Math.min(near,b)}}
  for(let a=0;a<24;a++){const x=here.x+Math.sin(a*Math.PI/12)*(s.r+6),z=here.z+Math.cos(a*Math.PI/12)*(s.r+6),y=atlas.height(x,z);add({x,z,y:Math.max(y,-.59),swim:y<-.59,depth:0})}
  while(count&&got.size<wanted.length){
   while(!q[near]?.length)near++
   const p=q[near].pop();count--
   for(const m of wanted)if(!got.has(m)){
    const stairs=m.doing?.do==='climb'
    if(p.swim&&stairs)continue
    if(!reachMark(p,s,m,undefined,w.w.time,w.w)&&(s.crawler||m.doing||!reachMark(p,s,m)))continue
    got.add(m)
    const stair=stairs&&m.doing.to
    const climb=stair&&{...stair,y:wonderHeight(s,stair)}
    for(const to of [m.go,climb,...Object.values(m.talk?.nodes||{}).flatMap(n=>(n.choices||[]).map(c=>c.go))])if(to){const t=markAt(s,to);assert.ok(!siteBlocked(t.x,t.y,t.z,v.sites),s.id+'.'+m.id+' leads into a wall');add({...t,swim:false,depth:0})}
   }
   for(let a=0;a<8;a++){
    const n={...p},x=(Math.round(p.x/D)+Math.round(Math.sin(a*Math.PI/4)))*D,z=(Math.round(p.z/D)+Math.round(Math.cos(a*Math.PI/4)))*D
    if(Math.hypot(x-here.x,z-here.z)<=s.r+9&&walkable(w.atlas,n,x,z,land))add(n)
   }
  }
  return wanted.filter(m=>!got.has(m)).map(m=>m.id)
 }
 for(const s of share(k))test(s.id+' can be walked to and through',()=>{
  const gates=[...new Set([...s.solids.map(o=>o.gate),s.solved?.gate].filter(Boolean))]
  assert.deepEqual(flood(s,Object.fromEntries(gates.map(k=>[s.id+'.'+k,'x']))),[],s.id+' cannot be reached')
  // And with the gates shut, nobody gets any further than they should.
  const shut={mine:['heart'],haven:['steward','archive','gardener','window']}[s.id]
  if(shut)assert.deepEqual(flood(siteById.get(s.id),{},.5),shut)
 })
}
