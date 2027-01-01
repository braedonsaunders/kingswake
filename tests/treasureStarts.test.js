import assert from 'node:assert/strict'
import test from 'node:test'
import {World} from './sailors.js'
import {buildStart,placePlayer,starts} from '../server/starts.js'
import {digHoard,tickDrift} from '../server/drift.js'
import {charts,chartWing,readable} from '../shared/treasure.js'
import {valuables} from '../shared/goods.js'

const worth=p=>Object.entries(valuables).reduce((sum,[k,v])=>sum+v.silver*(p.goods[k]||0),0)
for(const id of ['shore','halves','rivals'])test('a friend follows the link after save · '+id,()=>{
 const point=starts.get(id),leaf=point.leaf,h=charts[leaf]
 const from=buildStart(point,[{key:'rowan',name:'Rowan'}])
 const w=new World(JSON.parse(JSON.stringify(from.save())))
 const a=w.add('rowan','Rowan'),b=w.add('iris','Iris')
 placePlayer(w,b,1,point)
 for(const p of [a,b]){
  assert.ok(p.maps.includes(leaf))
  assert.ok(p.travel.y>0)
  assert.ok(Math.hypot(p.travel.x-h.x,p.travel.z-h.z)<80)
  if(!h.cache)assert.ok(p.gear.shovel&&p.belt.includes(p.tool)&&p.tool==='shovel')
 }
 assert.deepEqual(a.kin,[b.id])
 const unfold=p=>w.action(p,{type:'treasure',op:'unfold',id:leaf})
 const before=worth(a)+worth(b)
 if(h.half){
  assert.equal(chartWing(a,leaf),'left')
  assert.equal(chartWing(b,leaf),'right')
  unfold(b);unfold(b)
  assert.ok(!readable(h,a,w.w)&&!readable(h,b,w.w))
  assert.equal(digHoard(w,a,h),false)
  unfold(a)
  assert.ok(readable(h,a,w.w)&&readable(h,b,w.w))
 }
 if(h.rival){
  tickDrift(w)
  assert.equal(w.w.province.sites.state['race.'+leaf],w.w.time+42)
  Object.assign(b.travel,{x:h.x,y:w.atlas.height(h.x,h.z),z:h.z})
  w.action(b,{type:'treasure',op:'open',id:leaf})
 }else assert.ok(digHoard(w,a,h))
 assert.ok(w.w.province.sites.found['hoard.'+leaf])
 assert.equal(worth(a)+worth(b)-before,h.gold*10)
 assert.ok(worth(a)>0&&worth(b)>0)
})
