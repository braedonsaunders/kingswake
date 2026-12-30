import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {groveCell,spacing} from '../shared/grove.js'
import {crownWidth} from '../src/crowns.js'

test('the planted pines and conifers follow the survey in each 11 km band',()=>{
 const chart=loadAtlas(),c=chart.country,points=Array.from({length:8},()=>[])
 for(const ring of chart.coast)for(const p of ring)points[Math.floor(p[0]/11000)+4]?.push(p)
 let seed=2718,rim=0,white=0,rock=0
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
 // The furthest corner of a 4.5 m cell lies less than six metres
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
    const p=locations[Math.floor(random()*locations.length)],angle=random()*Math.PI*2,r=random()*114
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

test('white and red pine close over both banks and the island at the West Arm narrows',()=>{
 const chart=loadAtlas()
 // Use the same fifteen-metre crown radii as the aerial portraits.
 // Count the inner three quarters, leaving out the transparent fringe.
 for(const [x0,x1,z0,z1] of [[-31000,-30865,2630,2780],[-31000,-30865,2435,2570],[-30875,-30780,2590,2680]]){
  let trees=0,pines=0,dry=0,shade=0
  const covered=new Set()
  for(let i=Math.floor((x0-12)/spacing);i*spacing<=x1+12;i++)for(let j=Math.floor((z0-12)/spacing);j*spacing<=z1+12;j++){
   const t=groveCell(chart,i,j)
   if(t?.type!=='tree'||t.form===13)continue
   if(t.x>=x0&&t.x<x1&&t.z>=z0&&t.z<z1){
    trees++
    if(t.form===0||t.form===4||t.form===12)pines++
   }
   const r=.75*crownWidth[t.form]*t.height/15
   for(let x=Math.ceil(t.x-r);x<=t.x+r;x++)for(let z=Math.ceil(t.z-r);z<=t.z+r;z++){
    if((x-t.x)**2+(z-t.z)**2<r*r)covered.add(x+65536*z)
   }
  }
  for(let x=x0;x<x1;x+=2)for(let z=z0;z<z1;z+=2){
   if(chart.height(x,z)<1)continue
   dry++
   if(covered.has(x+65536*z))shade++
  }
  assert.ok(pines/trees>.65&&pines/trees<.95,'white and red pines '+pines+'/'+trees)
  assert.ok(shade/dry>.7,'crown cover '+shade+'/'+dry)
 }
})
