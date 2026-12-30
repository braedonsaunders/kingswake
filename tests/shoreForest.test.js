import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {groveCell,spacing} from '../shared/grove.js'

test('the planted pines and conifers follow the survey in each 11 km band',()=>{
 const chart=loadAtlas(),c=chart.country,points=Array.from({length:8},()=>[])
 for(const ring of chart.coast)for(const p of ring)points[Math.floor(p[0]/11000)+4]?.push(p)
 let seed=2718,rim=0,white=0,rock=0
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 // The furthest corner of a 4.5 m cell lies less than four metres
 // from the sample. Draw shore stems within 120 m of a mapped vertex.
 for(const inland of [false,true])for(let band=0;band<8;band++){
  let n=0,pines=0,needles=0,survey=0,surveyConifers=0
  const locations=points[band]
  for(let i=0;i<60000&&n<2500;i++){
   let x,z
   if(inland){
    x=11000*(band-4+random());z=32000*random()-16000
    if(chart.fast(x,z)<1||c.nearLake(x,z))continue
   }else{
    const p=locations[Math.floor(random()*locations.length)],angle=random()*Math.PI*2,r=random()*116
    x=p[0]+r*Math.sin(angle);z=p[1]+r*Math.cos(angle)
   }
   const tree=groveCell(chart,Math.floor(x/spacing),Math.floor(z/spacing))
   if(tree?.type!=='tree'||Math.floor(tree.x/11000)+4!==band)continue
   const w=c.forest(tree.x,tree.z),f=tree.form,pine=f===0||f===4||f===8||f===12
   n++
   survey+=w.pine+w.jack
   surveyConifers+=w.pine+w.jack+w.fir+w.spruce+w.cedar+w.larch
   if(pine)pines++
   if(pine||f===3||f===7||f===11||f===15)needles++
   if(!inland&&tree.x<8000&&c.kind(tree.x,tree.z)===8){
    rock++
    if(pine)rim++
    if(f===0||f===4)white++
   }
  }
  const where=(inland?'inland':'shore')+' band '+band
  assert.equal(n,2500,where)
  function check(family,total,count){
   assert.ok(Math.abs(total-count)<=n*.05,where+' '+family+' survey '+(100*total/n).toFixed(1)+'% planted '+(100*count/n).toFixed(1)+'%')
  }
  check('pine',survey,pines)
  check('all conifers',surveyConifers,needles)
 }
 assert.ok(rock>1000)
 assert.ok(rim/rock>=.7&&rim/rock<=.85,'western rock pine '+rim+'/'+rock)
 assert.ok(white>rim*.6&&white<rim*.95,'white pine '+white+'/'+rim)
})
