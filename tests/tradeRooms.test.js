import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {furnishShop} from '../src/shopRooms.js'
import library from '../src/library.js'
import * as T from 'three'
// Count the shop alone, with the till safe and no keepsakes. The goods
// batch shares the lake's index buffer. Charge each placed model only
// for the part of that buffer it uses at each of the three distances.
// 7f7b9395c: draws, detailed / middle / distant triangles, goods.
const limits={
 'west.baker':[11,107409,48688,17946,73],
 'oak.tanner':[11,256389,121017,54024,99],
 'veil.healer':[11,137683,56882,19187,71],
 'thorn.stable':[11,181968,78550,32406,79],
 'cairn.jeweller':[9,147161,63600,18592,79],
 'elm.charts':[10,102485,46460,17975,71],
 'elm.chandler':[10,207581,84696,24181,79],
 'elm.stable':[11,318208,133528,44732,103],
 'elm.tanner':[11,261075,122605,54382,103],
 'lamp.jeweller':[9,153549,66160,19408,83],
 'lamp.chandler':[10,218447,88773,25285,83],
 'saint.market':[10,226686,95615,27769,99],
 'saint.baker':[10,264039,111947,32908,109],
 'saint.healer':[10,154453,63668,20890,83],
 'saint.fletcher':[11,168150,75880,31620,78],
 'salt.market':[11,94376,42752,16277,83],
 'salt.stable':[11,188306,79050,30434,83],
 'kiln.tanner':[11,111753,62761,40764,71],
 'kiln.market':[11,97242,45618,19143,83],
 'rook.fletcher':[11,166380,74110,29850,78],
 'white.chandler':[10,257105,104271,29007,99],
 'crown.baker':[12,124793,56083,20735,85],
 'crown.chandler':[12,219035,89361,25873,83],
 'crown.charts':[12,120169,53800,20399,83],
 'crown.jeweller':[11,154017,66628,19876,83],
 'crown.healer':[12,300081,122916,35142,111],
 'bell.jeweller':[11,285854,120191,32397,106],
 'pine.fletcher':[11,282491,122618,41453,95],
 'pine.healer':[11,297080,122607,36870,106],
 'tarn.market':[11,69827,32077,12837,59],
 'drift.chandler':[11,286803,118026,36107,110],
 'drift.charts':[11,159789,71361,25513,110],
 'powder.chandler':[10,77256,36072,12915,22],
 'powder.healer':[11,227811,96478,30875,57],
 'powder.baker':[9,42281,21099,8215,30],
 'ash.chandler':[11,177129,72238,20841,67],
}
test('the 36 workshops fit their original draw and geometry budgets at every detail',()=>{
 const a=loadAtlas(),palette=new Proxy({},{get:(t,k)=>t[k]??=new T.MeshBasicMaterial({name:k})})
 const seen=new Set()
 for(const p of a.ports){
  const d=district(a,p)
  for(const l of d.shops)if(l.shop.people){
   const s=l.shop,limit=limits[s.id]
   assert.ok(limit,s.id)
   seen.add(s.id)
   assert.deepEqual(s.displays.map(o=>o.k),s.list.filter(o=>o.prop).map(o=>o.k))
   const room=furnishShop(l,{d},palette,[])
   const cost=[0,0,0,0,0]
   room.getObjectByName('Under the till')?.removeFromParent()
   room.traverseVisible(o=>{
    if(o.isMesh){
     cost[0]++
     const g=o.geometry
     const n=Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3
     for(let i=0;i<3;i++)cost[i+1]+=n
    }
    if(o.userData.goods){
     cost[0]++
     for(const {name} of o.userData.goods){
      cost[4]++
      for(let i=0;i<3;i++)cost[i+1]+=library.props[name].lods[i][1]/3
     }
    }
   })
   assert.ok(cost.every((n,i)=>n<=limit[i]),s.id+' '+cost+' exceeds '+limit)
  }
 }
 assert.equal(seen.size,Object.keys(limits).length)
})
