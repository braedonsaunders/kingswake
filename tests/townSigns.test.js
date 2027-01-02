import test from 'node:test'
import assert from 'node:assert/strict'
import {towns,spaceTowns} from '../src/chartSettlements.js'
import {frameFit} from '../src/zoom.js'
import {seaPosts} from '../shared/rovers.js'
import {camps} from '../shared/marches.js'
import {coves} from '../shared/anchorages.js'

function whole(width,height,pan=0){
 const scale=.94*Math.min(width/88000,height/32000)
 const paper=q=>({x:width/2+q.x*scale+pan,y:height/2+q.z*scale})
 const tags=towns.filter(t=>t.port||t.rank>=4).map(t=>({...t,...paper(t.q)}))
 const fixed=[...seaPosts,...camps.filter(t=>t.size===2),...coves.filter(t=>t.fort)].map(t=>({...paper(t),w:11,h:12}))
 const frame={left:82+pan,right:width-6+pan,top:62,bottom:height-54}
 // Allow a wider face than Barlow Condensed while the web font is loading.
 spaceTowns(tags,frame,(name,font)=>name.length*(font.startsWith('700')?11:8),fixed)
 const boxes=[]
 for(const {q,x,y,r,label,landing} of tags){
  assert.ok(label,q.name)
  assert.deepEqual(landing,paper(q))
  boxes.push({x,y,w:r+4,h:r+4,id:q.name},{...label,y:label.y-6,id:q.name+' caption'})
 }
 assert.ok(tags.length>=19)
 for(const [i,a] of boxes.entries()){
  assert.ok(a.x-a.w>=frame.left&&a.x+a.w<=frame.right&&a.y-a.h>=frame.top&&a.y+a.h<=frame.bottom,a.id)
  for(const b of boxes.slice(0,i))assert.ok(Math.abs(a.x-b.x)>=a.w+b.w||Math.abs(a.y-b.y)>=a.h+b.h,a.id+' covers '+b.id)
 }
 return boxes
}

for(const pixels of [1920,1227,1280])test('every town and its caption fit at full zoom out on a '+pixels+'px screen',()=>{
 const {width,height}=frameFit(pixels,pixels===1280?720:1080)
 const boxes=whole(width,height),pan=410
 const moved=whole(width,height,pan)
 for(const [i,b] of moved.entries()){
  assert.ok(Math.abs(b.x-boxes[i].x-pan)<.01,b.id)
  assert.ok(Math.abs(b.y-boxes[i].y)<.01,b.id)
 }
})
