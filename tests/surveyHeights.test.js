// The whole map against the laser survey. The table holds one point to each
// few square kilometres, read from the metre survey by tools/survey_points.py.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {loadAtlas} from '../server/atlas.js'
import {roadAt} from '../shared/roads.js'
import {sites} from '../shared/sites.js'
import {clearings} from '../shared/clearings.js'

const {points}=JSON.parse(readFileSync(new URL('./surveyHeights.json',import.meta.url)))
const near=(x,z,o,r)=>(o.x-x)**2+(o.z-z)**2<r*r

// Where the game shapes the ground on purpose. Everywhere else is as it was flown.
function shaped(atlas,x,z){
 const c=atlas.country
 // Open water, and the 36 metres over which the chart's outline meets the land.
 if(atlas.water(x,z)||c.lakeEdge(x,z)<36)return 'shore'
 // Ponds and brooks, and the banks made for them.
 if(atlas.still(x,z)!==null||c.nearWater(x,z)<36)return 'pond or brook'
 // A road's bed and the banks run out from it.
 if(roadAt(x,z,20))return 'road'
 // Ground levelled for a hand-built place, a town or a camp.
 if(sites.some(s=>!s.gone&&near(x,z,s,Math.max(s.settled||0,s.reach??s.r)+34))||
  atlas.ports.some(p=>near(x,z,{x:p.landX,z:p.landZ},p.kind==='capital'?700:430))||
  Object.values(clearings).some(([u,v])=>near(x,z,{x:u,z:v},47)))return 'place'
}

test('natural ground over the whole map stands where the survey found it',t=>{
 const atlas=loadAtlas(),off=[],left={}
 for(const [x,z,h] of points){
  const why=shaped(atlas,x,z)
  if(why){left[why]=(left[why]||0)+1;continue}
  // The game keeps dry land a step above the water.
  off.push(Math.abs(atlas.height(x,z)-Math.max(.35,h)))
 }
 off.sort((a,b)=>a-b)
 const mean=off.reduce((a,b)=>a+b,0)/off.length,most=off[Math.floor(off.length*.95)]
 t.diagnostic(`${off.length} of ${points.length} points, mean ${mean.toFixed(2)} m, 95% ${most.toFixed(2)} m, worst ${off.at(-1).toFixed(2)} m, ${(100*off.filter(d=>d<.5).length/off.length).toFixed(1)}% within half a metre; left out ${JSON.stringify(left)}`)
 assert.ok(off.length>300,'too few points of natural ground')
 assert.ok(mean<.5,'mean error '+mean)
 assert.ok(most<1.5,'95% error '+most)
})
