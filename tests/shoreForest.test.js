import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {groveCell,spacing,groveOrigin,nearbyGrove} from '../shared/grove.js'
import {stems} from '../shared/realWoods.js'
import {rustAngle,shoreLeaders} from '../src/woodlandColour.js'
import {crownWidth} from '../src/crowns.js'

// The sheets of real trees say what stands where they reach. This is what
// is planted everywhere else, so these look at the country without them.
process.env.KW_BARE='1'
const bare=(await import('../server/atlas.js?bare')).loadAtlas()
delete process.env.KW_BARE
test('the planted pines and conifers follow the survey in each 11 km band',()=>{
 const chart=bare,c=chart.country,points=Array.from({length:8},()=>[])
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

test('without laser returns white and red pine close over both banks and the island at the West Arm narrows',()=>{
 const atlas=bare,chart={...atlas,country:{...atlas.country,crowns:null}}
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

test('the laser survey keeps the real leaders including pairs in one cell',()=>{
 const chart=bare,tile=chart.country.crowns(-31029,2604)
 const seen=new Set()
 let leaders=0,pairs=0,pine=0,young=0,snags=0,rust=0,hardwood=0
 for(let i=Math.floor(tile.x/spacing);i*spacing<tile.x+tile.width;i++)for(let j=Math.floor(tile.z/spacing);j*spacing<tile.z+tile.height;j++){
  for(let n=groveCell(chart,i,j);n;n=n.next){
   if(n.young){
    assert.ok(n.height>=1.4&&n.height<=7.5&&!n.diameter)
    young++
   }
   if(!n.diameter)continue
   if(n.form===13)snags++
   if(n.form%4===0&&n.angle<rustAngle)rust++
   if(n.form===1||n.form===2)hardwood++
   assert.equal(n.x,Math.floor(n.x)+.5)
   assert.equal(n.z,Math.floor(n.z)+.5)
   assert.ok(n.height>=3&&n.height<=34&&n.diameter>=3&&n.diameter<=13.5)
   assert.deepEqual(groveOrigin(n.id),{x:i*spacing,z:j*spacing})
   assert.ok(!seen.has(n.id))
   seen.add(n.id)
   leaders++
   if(n.form===0||n.form===4||n.form===12)pine++
   if(n.next){
    pairs++
    assert.ok(nearbyGrove(chart,n.x,n.z,7).some(q=>q.id===n.next.id))
   }
  }
 }
 assert.ok(leaders>13000&&leaders<15000&&pairs>100)
 assert.ok(pine/leaders>.8)
 assert.ok(young>leaders*.2&&young<leaders)
 assert.ok(snags>leaders*.01&&snags<leaders*.05)
 assert.ok(rust>pine*.004&&rust<pine*.012)
 assert.ok(hardwood>leaders*.06&&hardwood<leaders*.12)
})

test('mixed woods below the signal tower leave a clear view over the crowns',()=>{
 const chart=bare
 for(const d of [50,150,250,350]){
  const x=32930-.45*d,z=-9150+d
  let trees=0,leaf=0
  const crowns=new Set()
  for(let i=Math.floor((x-108)/spacing);i*spacing<x+108;i++)for(let j=Math.floor((z-58)/spacing);j*spacing<z+58;j++){
   for(let n=groveCell(chart,i,j);n;n=n.next){
    if(n.type!=='tree')continue
    assert.ok(n.y+n.height<45.5)
    const r=.8*crownWidth[n.form]*n.s
    if(n.form%4===1||n.form%4===2)leaf++
    trees++
    for(let u=Math.ceil(n.x-r);u<=n.x+r;u++)for(let v=Math.ceil(n.z-r);v<=n.z+r;v++){
     if(Math.abs(u-x)<100&&Math.abs(v-z)<50&&(u-n.x)**2+(v-n.z)**2<r*r)crowns.add(u+65536*v)
    }
   }
  }
  const cover=crowns.size/200
  assert.ok(cover>50&&cover<90,'cover at '+d+' m is '+cover+'%')
  assert.ok(leaf>trees*.5&&leaf<trees*.95)
 }
})

test('the island beside the West Arm narrows resolves into small pine crowns from above',()=>{
 const chart=bare,c=chart.country
 let crowns=0,trees=0,snags=0
 const tip=groveCell(chart,Math.floor(-30811.5/spacing),Math.floor(2658.5/spacing))
 assert.ok(tip?.young&&tip.form===0&&tip.y>0)
 assert.ok(nearbyGrove(chart,tip.x,tip.z,2).some(t=>t.id===tip.id))
 for(let i=Math.floor(-30840/spacing);i*spacing<-30780;i++)for(let j=Math.floor(2611/spacing);j*spacing<2671;j++){
  for(let n=groveCell(chart,i,j);n;n=n.next){
   if(n.type!=='tree'||Math.hypot(n.x+30810,n.z-2641)>30)continue
   if(n.young&&n.form===13)snags++
   if(!n.diameter)continue
   trees++
   crowns+=shoreLeaders(c,n)?3:1
   assert.ok(!shoreLeaders(c,{...n,x:-31400,z:1800}))
  }
 }
 assert.ok(trees>=14&&trees<=19&&crowns>=40&&crowns<=50,[trees,crowns].join(','))
 assert.ok(snags>0&&snags<5)
})

test('every tree on a measured sheet stands where the laser found it',()=>{
 const chart=loadAtlas(),c=chart.country
 let trees=0,moved=0
 for(const [x0,z0] of [[-20000,-3000],[-9000,2500],[-14000,-6500],[3500,1500]]){
  if(!c.woodsAt(x0,z0))continue
  for(let i=0;i<60;i++)for(let j=0;j<60;j++){
   const u=Math.floor(x0/spacing)+i,v=Math.floor(z0/spacing)+j,sheet=c.woodsAt((u+.5)*spacing,(v+.5)*spacing)
   if(!sheet)continue
   for(let tree=groveCell(chart,u,v);tree;tree=tree.next){
    if(tree.type!=='tree'||tree.x<sheet.x||tree.z<sheet.z||tree.x>=sheet.x+2304||tree.z>=sheet.z+2304)continue
    trees++
    const same=[...stems(sheet,u,v)].some(t=>Math.hypot(t.x-tree.x,t.z-tree.z)<2.8&&Math.abs(t.height-tree.height)<.01)
    if(!same)moved++
   }
  }
 }
 assert.ok(trees>200,'trees '+trees)
 assert.equal(moved,0)
})
