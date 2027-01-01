import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from './bareLake.mjs'
import {siteById,siteLawn,toWorld} from '../shared/sites.js'
import {at} from '../shared/field.js'
import {dressPoint} from '../src/ground.js'
import {herbNames,plant,undergrowth} from '../src/undergrowth.js'
import {yardPool} from '../src/settle/yard.js'
import {roadMap} from '../src/roads.js'
import {Mason} from '../src/portsMason.js'
import {deck} from '../src/portsQuay.js'
import {walkway} from '../src/portsFronts.js'
import {district} from '../shared/streets.js'

test('the broken granite at the quay foot stays between the fenders and clear of the gangway',()=>{
 const b=new Mason().at(0,2,0)
 deck(b,{type:'quay',x:0,y:2,end:2,w:40,d:13,bottom:-4},1,{port:{id:'west',people:['human']},seed:37,piers:[{x:0,w:7.6}]})
 const g=b.batches.dressed.geometry(),p=g.attributes.position
 const heights=new Set()
 let high=-1,low=1
 for(let i=0;i<p.count;i++){
  // The paving up on the quay is laid flush and may run to the gangway.
  if(p.getY(i)>1.9)continue
  assert.ok(Math.abs(p.getX(i))>3.8)
  assert.ok(p.getZ(i)<7.1)
  const y=p.getY(i)
  if(y>0)heights.add(Math.round(y*10))
  low=Math.min(low,y)
  high=Math.max(high,y)
 }
 assert.ok(low<-.4&&high>.32&&heights.size>=4)
 g.dispose()
})

test('the granite footing meets the sloped brick wall above the wash at Ash Isle',()=>{
 const chart=loadAtlas(),d=district(chart,chart.ports.find(p=>p.id==='kiln'))
 const p=d.decks.find(p=>p.kind==='brick')
 const b=new Mason().at(0,p.y,0)
 walkway(b,p,0,d,{port:d.port})
 const wall=b.batches.brick,base=b.batches.granite
 assert.ok(wall.minY>.5&&base.minY<0)
 assert.ok(base.maxY-wall.minY>.35)
 const g=base.geometry(),a=g.attributes.position
 const h=wall.geometry(),c=h.attributes.position
 // The two pieces must have the same seam, including every step
 // and all four corners, whichever side we measure from.
 const seam=pos=>{
  const points=[]
  for(let i=0;i<pos.count;i++)if(pos.getY(i)>0&&pos.getY(i)<p.y-.01)
   points.push([pos.getX(i),pos.getY(i),pos.getZ(i)])
  return points.sort()
 }
 assert.ok(seam(a).length>8)
 assert.deepEqual(seam(a),seam(c))
 g.dispose()
 h.dispose()
})

test('the wash reaches granite beside landings without covering named beaches or marsh',()=>{
 const chart=loadAtlas(),a=new Uint8Array(4),b=new Uint8Array(4)
 const edge=(x,z)=>{
  dressPoint(a,b,0,x,z,chart.height(x,z),chart.country)
  return {rock:128-b[3],sand:b[0]-128,marsh:a[0]}
 }
 for(const [x,z] of [[36967,3783],[-19701,-736],[-25290,2740],[-26332,1872]]){
  const {rock,sand}=edge(x,z)
  assert.equal(sand,0)
  assert.ok(rock>65,[x,z,rock])
 }
 for(const [x,z] of [[7704,5105],[25945,-3920]]){
  const {sand,rock}=edge(x,z)
  assert.ok(sand>100&&rock<=0)
 }
 const {marsh,rock}=edge(-33703,678)
 assert.ok(marsh>200&&rock<=0)
})

test('the meadow above the reeds continues into pockets of soil on the rocky bank',()=>{
 const chart=loadAtlas(),c=chart.country
 for(const [x,z] of [[-19701,-736],[-19703,-737],[-19704,-737],[-19704.61,-737.67]]){
  const y=chart.height(x,z)
  assert.ok(undergrowth(c,x,z,y,false,.36,.5,.25))
  assert.ok(['bent','sedge','bluejoint'].includes(herbNames[plant.kind]))
 }
})

test('low shrubs take root in a joint and leave the adjacent polished rock bare',()=>{
 const chart=loadAtlas(),c=chart.country,z=3095
 const bush=x=>undergrowth(c,x,z,chart.height(x,z),true,.1,.7,.42)
 assert.ok(bush(-31379.5))
 assert.equal(herbNames[plant.kind],'juniper')
 assert.ok(plant.high<.55)
 assert.ok(!bush(-31380.5)&&!bush(-31378.5))
})

test('the shrubs by both landings vary in height and leave open ground',()=>{
 const chart=loadAtlas(),c=chart.country
 for(const [u,v] of [[-25295,2736],[-26329,1875]]){
  const kinds=new Set()
  let low=0,tall=0,open=0
  for(let i=-8;i<=8;i++)for(let j=-8;j<=8;j++){
   const x=u+i,z=v+j,y=chart.height(x,z)
   if(y<.1||y>1.5||c.lakeEdge(x,z)>8)continue
   if(!undergrowth(c,x,z,y,true,at(i,j),at(i+51,j),at(i,j+177))){open++;continue}
   const kind=herbNames[plant.kind]
   if(!['juniper','blueberry','sweet gale'].includes(kind))continue
   kinds.add(kind)
   if(plant.high<.52)low++
   if(plant.high>.74)tall++
  }
  assert.ok(kinds.size===3&&low&&tall&&open,[u,v,...kinds,low,tall,open])
 }
})

test('low plants at Pitch-Kettle Cove favour soil over the adjoining granite',()=>{
 const chart=loadAtlas(),c=chart.country,a=new Uint8Array(4),b=new Uint8Array(4)
 const bare=[0,0],soil=[0,0]
 for(let i=-26;i<=26;i++)for(let j=-26;j<=26;j++){
  const x=-35004+i*.5,z=-3024+j*.5,y=chart.height(x,z)
  if(y<.21||y>.84||c.lakeEdge(x,z)>6)continue
  dressPoint(a,b,0,x,z,y,c)
  const rock=128-b[3]
  if(rock>12&&rock<70)continue
  const band=rock>=70?bare:soil
  band[0]++
  if(undergrowth(c,x,z,y,false,at(i+83,j),at(i,j+47),at(i+4,j+24)))band[1]++
 }
 assert.ok(bare[0]>20&&soil[0]>20,JSON.stringify([bare,soil]))
 assert.ok(soil[1]/soil[0]>bare[1]/bare[0]+.15,JSON.stringify([bare,soil]))
})

test('the rice bed has tall heads, short rushes and gaps at the same stage of growth',()=>{
 const chart=loadAtlas(),c=chart.country,z=1503
 let rice=0,rush=0,open=0
 for(let x=-27475.5;x<=-27466;x+=.5){
  const y=chart.height(x,z)
  if(!undergrowth(c,x,z,y,false,.2,.5,.5))open++
  else if(herbNames[plant.kind]==='wild rice'&&plant.high+y>.9)rice++
  else if(herbNames[plant.kind]==='bulrush'&&plant.high+y<.7)rush++
 }
 assert.ok(rice>=4&&rush>=4&&open>=2)
})

test('the beds by Mudhen, the balloon, the town swing and the bottle have a broken skyline',()=>{
 const chart=loadAtlas(),c=chart.country
 for(const [X,Z,kind] of [[-21671,207,'bulrush'],[-21964,-542,'bulrush'],[-21430,312,'wild rice'],[-21217,-274,'wild rice']]){
  let tall=0,short=0,gaps=0,stems=0
  for(let i=-20;i<=20;i++)for(let j=-12;j<=12;j++){
   const x=X+i*.5,z=Z+j*.5,y=chart.height(x,z)
   if(y>-.34||y<-1.15)continue
   if(!undergrowth(c,x,z,y,false,at(i,j),at(i+23,j),at(i,j+84))){gaps++;continue}
   if(herbNames[plant.kind]!==kind)continue
   stems++
   if(plant.high+y>(kind==='bulrush'?1.1:1.32))tall++
   if(plant.high+y<(kind==='bulrush'?.8:1))short++
   assert.ok(plant.wide<1.16)
  }
  assert.ok(tall>=3&&short>=3&&gaps>stems,kind+' at '+X)
 }
})

test('the grain and its furrows end inland of the Veuve River',()=>{
 const chart=loadAtlas(),c=chart.country,a=new Uint8Array(4),b=new Uint8Array(4)
 const sample=z=>{
  const x=-14317,y=chart.height(x,z)
  dressPoint(a,b,0,x,z,y,c)
  assert.ok(undergrowth(c,x,z,y,false,.33,.5,.47))
  return herbNames[plant.kind]
 }
 assert.equal(sample(-16996),'sedge')
 assert.equal(a[2],0)
 assert.notEqual(sample(-16998),'wheat')
 assert.ok(a[2]>0&&a[2]<128)
 assert.equal(sample(-17005),'wheat')
 assert.ok(a[2]>245)
})

test('the ramp boards meet the same plane all the way up to the quay',()=>{
 const b=new Mason(),d=7,rise=1.28
 deck(b,{type:'pier',x:0,z:11.5,w:7.6,d,y:1.29,end:1.29+rise},1,{port:{id:'west'}})
 const {position:p,normal:n}=b.batches.boardwood.geometry().attributes
 let tops=0
 for(let i=0;i<p.count;i++)if(n.getY(i)>.9){
  tops++
  assert.ok(Math.abs(p.getY(i)-(d/2-p.getZ(i))*rise/d)<.002)
 }
 assert.ok(tops>70)
})

test('a puddle fades up the slope before it reaches the rim',()=>{
 const g=yardPool((x,z)=>.16*x,0,0,3,2,0)
 const {position:p,color:c}=g.attributes
 let dry=0,wet=0
 for(let i=0;i<p.count;i++){
  if(Math.abs(p.getX(i))>.5){
   assert.equal(c.getW(i),0)
   dry++
  }
  if(Math.abs(p.getX(i))<.05&&c.getW(i)>.4)wet++
 }
 assert.ok(wet&&dry)
 g.dispose()
})

test('the lane south of Still Water has a packed centre and two graded shoulders',()=>{
 loadAtlas()
 const r=roadMap()
 r.update(-34559,7233)
 const map=r.uniforms.roadbed.value,{data,width}=map.image
 // Walk north to south across the lane. Red is the packed fraction in RGBA.
 const levels=[]
 for(let i=-18;i<=18;i++)levels.push(data[((width/2+i)*width+width/2)*4])
 const slope=a=>a.filter(t=>t>0&&t<255).length
 assert.equal(levels[0],0)
 assert.equal(levels.at(-1),0)
 assert.ok(levels.includes(255))
 assert.ok(slope(levels.slice(0,levels.indexOf(255)))>=3)
 assert.ok(slope(levels.slice(levels.lastIndexOf(255)))>=3)
 map.dispose()
})

test('grass thins at the edge of paths at large yards and small roadside stops alike',()=>{
 for(const id of ['west-arm-ferry']){
  const s=siteById.get(id)
  let fringe=0
  for(let i=-36;i<=36;i++)for(let j=-36;j<=36;j++){
   const {x,z}=toWorld(s,i,j)
   if(siteLawn(x,z,[s],.85)&&!siteLawn(x,z,[s],-.65))fringe++
  }
  assert.ok(fringe>5,id)
 }
})
