// Walks every landmark of the lake half a metre at a time. There are a good many
// of them, so they are dealt out like cards: walks.1.test.js to walks.8.test.js
// each take their share, and all of them run at once.
import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from './sailors.js'
import {loadAtlas} from '../server/atlas.js'
import {sites,siteById,markAt,reachMark,siteBlocked} from '../shared/sites.js'
import {bridgeClock} from '../shared/bridgePlan.js'
import {wonderHeight} from '../shared/wonders.js'
import {walkable} from '../shared/lakeside.js'
export const parts=8
// Places that drift on the open lake have no shore to walk from: they are reached
// by boat, and tests/wonders.test.js rows out to every one of them.
export const afloat=sites.filter(s=>s.drift)
// The arch that crawls along its chain is climbed while it moves, in
// tests/chainStrider.test.js.
export const share=k=>sites.filter(s=>!s.drift).filter((_,i)=>i%parts===k-1)
export function walks(k){
 const atlas=loadAtlas(),w=new World(null,()=>{}),v=w.w.province
 bridgeClock(w.w,v)
 // A step has to be shorter than anything is thick, or the walk goes straight
 // through it. The ground nearest to what is still wanted is walked first.
 function flood(s,open,D=.25){
  v.sites.open=open
  // Walk a snapshot of the moving hull at the same clock as the
  // physical floors. The middle of its course has no boards.
  const centre=s.crawler?.(w.w.time,w.w)||s
  const point=m=>s.crawler?markAt(s,m,w.w.time,w.w):markAt(s,m)
  const seen=new Set(),q=[],got=new Set(),wanted=s.marks.filter(m=>!m.deep),at=wanted.map(point)
  let near=0,count=0
  const add=p=>{const k=Math.round(p.x/D)+','+Math.round(p.z/D)+','+Math.round(p.y/.9);if(!seen.has(k)){seen.add(k);count++;let d=1e9;wanted.forEach((m,i)=>{if(!got.has(m))d=Math.min(d,Math.hypot(p.x-at[i].x,p.z-at[i].z))});const b=d<1e9?Math.round(d*2):0;(q[b]??=[]).push(p);near=Math.min(near,b)}}
  for(let a=0;a<24;a++){const x=centre.x+Math.sin(a*Math.PI/12)*(s.r+6),z=centre.z+Math.cos(a*Math.PI/12)*(s.r+6),y=atlas.height(x,z);add({x,z,y:Math.max(y,-.59),swim:y<-.59,depth:0})}
  while(count&&got.size<wanted.length){
   while(!q[near]?.length)near++
   const p=q[near].pop();count--
   for(const m of wanted)if(!got.has(m)&&(!s.crawler&&reachMark(p,s,m)||reachMark(p,s,m,undefined,w.w.time,w.w))){
    got.add(m)
    // Follow the game's climb action too (including the Mary Bright's
    // gangplank). Its landing is measured from the foot of the prop.
    const climb=m.doing?.do==='climb'&&m.doing.to
    for(const to of [m.go,climb&&{...climb,y:wonderHeight(s,climb)},...Object.values(m.talk?.nodes||{}).flatMap(n=>(n.choices||[]).map(c=>c.go))])if(to){const t=point(to);assert.ok(!siteBlocked(t.x,t.y,t.z,v.sites),s.id+'.'+m.id+' leads into a wall');add({...t,swim:false,depth:0})}
   }
   for(let a=0;a<8;a++){
    const n={...p},x=(Math.round(p.x/D)+Math.round(Math.sin(a*Math.PI/4)))*D,z=(Math.round(p.z/D)+Math.round(Math.cos(a*Math.PI/4)))*D
    if(Math.hypot(x-centre.x,z-centre.z)<=s.r+9&&walkable(w.atlas,n,x,z,v))add(n)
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
