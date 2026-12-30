import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {bareBank,beaches,shoreKind,shoreNames} from '../shared/shore.js'
import {dressPoint} from '../src/ground.js'
import {groveCell,spacing} from '../shared/grove.js'

test('all lake rings have a bank, and only known beaches have sand',()=>{
 const {coast,country}=loadAtlas(),hits=new Set(),kinds=new Set()
 let total=0,sand=0
 for(const [index,ring] of coast.entries())for(const [x,z] of ring){
  const kind=shoreKind(country,x,z)
  assert.ok(shoreNames[kind])
  kinds.add(kind)
  total++
  if(kind!==2)continue
  sand++
  const beach=beaches.find(b=>(b.ring??0)===index&&Math.hypot(x-b.x,z-b.z)<b.r+80)
  assert.ok(beach,'unlisted sand at '+x+', '+z)
  hits.add(beach)
 }
 assert.equal(kinds.size,shoreNames.length)
 assert.equal(hits.size,beaches.length)
 assert.ok(sand<total*.02)
})

test('the south beach of Great Manitou leaves its north point rocky and the reeds of the West Arm stand in mud',()=>{
 const {country}=loadAtlas()
 assert.equal(shoreKind(country,7704,5105),2)
 assert.equal(shoreKind(country,25945,-3920),2)
 assert.equal(shoreKind(country,25534,-4552),0)
 assert.equal(shoreKind(country,-33703,678),3)
 assert.equal(shoreKind(country,-17952,423),0)
})

test('the lake edge stays put, the shelf rolls up and the high bank stands above it',()=>{
 const a=loadAtlas(),c=a.country
 const [x,z]=a.coast[128][0]
 assert.equal(c.lakeEdge(x,z),0)
 assert.equal(c.lakeEdge(0,0),36)
 const bench=a.height(-12660,14134)
 assert.ok(c.lastEdge>4&&c.lastEdge<8)
 const high=a.height(-12660,14137)
 assert.ok(high>8&&high<16)
 // The laser puts the lower shelf at 2.58 m. Saved places keep the
 // former higher bench, and both profiles must rise into the cliff.
 assert.ok(bench>2.45&&bench<2.7&&bench<high-2)
 const old=a.heightBeforeSurvey(-12660,14134),top=a.heightBeforeSurvey(-12660,14137)
 assert.ok(old>3&&old<top-2)
 assert.ok(a.height(-12660,14124)<0)
 const low=a.height(28310,6652)
 assert.ok(low>1&&low<5)
})

test('the West Arm waterline follows the laser between the chart points',()=>{
 const a=loadAtlas()
 let points=0,coves=0,shoals=0
 for(const ring of a.coast)for(let j=1;j<ring.length;j++){
  const [x,z]=ring[j-1],[u,v]=ring[j]
  if(Math.abs(x+30800)>134||Math.abs(z-2640)>134)continue
  const length=Math.hypot(u-x,v-z)
  for(let i=.5;i<length;i++){
   const X=x+(u-x)*i/length,Z=z+(v-z)*i/length,h=a.height(X,Z)
   if(h>.1)points++
   if(h<-.1)coves++
   assert.equal(a.water(X,Z),h<0)
   const bx=X-(v-z)*2/length,bz=Z+(u-x)*2/length
   const y=a.height(bx,bz)
   if(y<0&&y>-.19&&a.country.lakeEdge(bx,bz)>1){
    assert.ok(Math.abs(a.sounding(bx,bz)+y)<.01)
    shoals++
   }
  }
 }
 assert.ok(points>30&&coves>30&&shoals>10,[points,coves,shoals].join(','))
 assert.equal(a.height(-31029,2604),a.heightBeforeSurvey(-31029,2604))
})

test('granite varies from wooded waterline to bare backs across the narrows',()=>{
 const atlas=loadAtlas(),c=atlas.country,a=new Uint8Array(4),b=new Uint8Array(4)
 let woods=0,point=0,back=0,young=0
 for(let x=-31000;x<-30750;x++)for(let z=2480;z<2730;z++){
  const edge=c.lakeEdge(x,z)
  if(edge>=26||shoreKind(c,x,z)!==0||c.still(x,z)!==null||c.nearWater(x,z)<=2||c.wild(x,z)<1)continue
  const h=atlas.height(x,z)
  if(h<=0)continue
  const bare=bareBank(c.crowns(x,z),x,z,h,edge)
  dressPoint(a,b,0,x,z,h,c,false,edge)
  assert.ok(Math.abs(a[3]/255-bare)<.004)
  if(edge<1&&bare<.12)woods++
  if(edge<1&&bare>.8)point++
  if(edge>20&&bare>.8)back++
 }
 for(let i=Math.floor(-31000/spacing);i*spacing<-30750;i++)for(let j=Math.floor(2480/spacing);j*spacing<2730;j++){
  const tree=groveCell(atlas,i,j)
  if(!tree?.young)continue
  const {x,y,z}=tree,edge=c.lakeEdge(x,z)
  if(edge>=26||shoreKind(c,x,z)!==0||c.nearWater(x,z)<=2)continue
  assert.ok(bareBank(c.crowns(x,z),x,z,y,edge)<.57)
  young++
 }
 assert.ok(woods>50&&point>50&&back>50&&young>20,[woods,point,back,young].join(','))
})
