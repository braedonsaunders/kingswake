import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas,narrows} from './bareLake.mjs'
import {standAt,STANDS,STAND_LIGHT} from '../shared/forestStand.js'
import {groveCell,spacing,nearbyGrove} from '../shared/grove.js'
import {rockPlanes,toJoint} from '../shared/rockPlanes.js'
import {breaks,bushNear,eachShelf,heelDepth} from '../shared/forestThings.js'
import {walkable,realmLand,square} from '../shared/lakeside.js'
import {cutTuft,undergrowth,plant} from '../src/undergrowth.js'

const ROUTES=[
 ['Tess (B)',-20351,-840,-20344,-2994],
 ['Reg A',-28500,6000,-28500,4400],
 ['Reg C',6000,-15000,6000,-16600],
 ['Reg D',9000,7500,9000,5900],
 ['Reg E',28500,-12000,28500,-13600]
]

test('all nine forest stands follow the land and change every few hundred metres',()=>{
 const atlas=loadAtlas(),c=atlas.country
 const seen=new Set()
 let transitions=0,dryDist=0
 for(const [,x0,z0,x1,z1] of ROUTES){
  const L=Math.hypot(x1-x0,z1-z0)
  let last=''
  for(let d=0;d<=L;d+=20){
   const x=x0+(x1-x0)*d/L,z=z0+(z1-z0)*d/L,y=atlas.height(x,z)
   if(y<.2||c.still(x,z)!==null)continue
   dryDist+=20
   const kind=c.kind(x,z),st=standAt(c,x,z,y)
   if(kind===5||kind===9||kind===10)assert.equal(st.kind,'mixed')
   if(kind===2||kind===1)assert.notEqual(st.kind,'burn')
   if(st.kind!=='mixed'&&st.strength>.4){
    seen.add(st.kind)
    if(last&&st.kind!==last)transitions++
    last=st.kind
   }
  }
 }
 assert.equal(seen.size,STANDS.length,'missing stands: '+STANDS.filter(s=>!seen.has(s)).join(','))
 const avgSpan=dryDist/(transitions+ROUTES.length)
 assert.ok(avgSpan>110&&avgSpan<420,'unexpected avg stand span '+avgSpan)
 for(const k of STANDS)assert.ok(STAND_LIGHT[k],'missing light mood for '+k)
})

test('trees, boulders and undergrowth visibly reflect the stand character',()=>{
 const atlas=loadAtlas(),c=atlas.country
 const spots={}
 for(const [,x0,z0,x1,z1] of ROUTES){
  const L=Math.hypot(x1-x0,z1-z0)
  for(let d=0;d<=L;d+=20){
   const x=x0+(x1-x0)*d/L,z=z0+(z1-z0)*d/L,y=atlas.height(x,z)
   if(y<.3||c.still(x,z)!==null)continue
   const st=standAt(c,x,z,y)
   if(st.strength>.6&&(!spots[st.kind]||st.strength>spots[st.kind].strength))spots[st.kind]={x,z,y,strength:st.strength}
  }
 }
 // Verify burn has fireweed and charred snags, sugar bush is maple-led & open underfoot,
 // hemlock dark is conifer-led & bare underfoot, boulder field has abundant rocks.
 const burn=spots.burn
 assert.ok(burn,'no strong burn spot')
 let fireCount=0
 for(let k=0;k<80;k++){
  const x=burn.x+(k%9-4)*3,z=burn.z+(Math.floor(k/9)-4)*3,y=atlas.height(x,z)
  if(undergrowth(c,x,z,y,false,(k*37%100)/100,.5,.5)&&plant.fire)fireCount++
 }
 assert.ok(fireCount>=8,'expected fireweed in burn, got '+fireCount)

 function sampleStand(spot){
  let trees=0,rocks=0,forms=new Map(),herbs=0
  const ci=Math.floor(spot.x/spacing),cj=Math.floor(spot.z/spacing)
  for(let di=-5;di<=5;di++)for(let dj=-5;dj<=5;dj++){
   const n=groveCell(atlas,ci+di,cj+dj)
   if(!n)continue
   if(n.type==='rock')rocks++
   else{trees++;forms.set(n.form,(forms.get(n.form)||0)+1)}
  }
  for(let k=0;k<60;k++){
   const x=spot.x+(k%8-3.5)*3,z=spot.z+(Math.floor(k/8)-3.5)*3,y=atlas.height(x,z)
   if(undergrowth(c,x,z,y,false,(k*29%100)/100,.5,.5))herbs++
  }
  return {trees,rocks,forms,herbs}
 }

 const sugar=sampleStand(spots.sugar_bush)
 const hemlock=sampleStand(spots.hemlock_dark)
 const meadow=sampleStand(spots.beaver_meadow)
 const boulders=sampleStand(spots.boulder_field)
 assert.ok((sugar.forms.get(2)||0)/Math.max(1,sugar.trees)>.45,'sugar bush should be maple-dominated')
 assert.ok(((hemlock.forms.get(7)||0)+(hemlock.forms.get(3)||0)+(hemlock.forms.get(11)||0))/Math.max(1,hemlock.trees)>.6,'hemlock dark should be dark conifer-dominated')
 assert.ok(hemlock.herbs<meadow.herbs,'hemlock dark should be barer underfoot than beaver meadow')
 assert.ok(sugar.herbs<meadow.herbs,'sugar bush should be cleaner underfoot than beaver meadow')
 assert.ok(boulders.rocks>=12,'boulder field should have dense boulders, got '+boulders.rocks)
})
test('what is drawn in a stand of bush stops a walker, and never beside a building',()=>{
 const chart=realmLand(loadAtlas()),land={builds:[],felled:{},logs:{},tracks:{}};let met=0,roots=0
 for(const [X,Z] of [[-22706,-5727],[-23906,-7094]])for(const o of bushNear(chart,X,Z,70,[])){
  // Anything standing against it would stop the walk by itself.
  if(nearbyGrove(chart.source,o.x,o.z,6).some(n=>Math.hypot(n.x-o.x,n.z-o.z)<n.radius+2.2)||bushNear(chart,o.x,o.z,3,[]).length>1)continue
  const walk=builds=>{const p={x:o.x-3,z:o.z,y:chart.height(o.x-3,o.z)};for(let i=0;i<120&&p.x<o.x+3;i++)if(!walkable(chart,p,p.x+.05,p.z,{...land,builds}))break;return p.x-o.x}
  const at=walk([]);if(at<-2.9)continue
  assert.ok(at<-o.radius&&at>-o.radius-.3,o.id+' stopped at '+at);met++;roots+=o.id==='roots'
  assert.equal(bushNear(chart,o.x,o.z,1,[{x:o.x+8,z:o.z}]).length,0)
 }
 assert.ok(met>=4&&roots>0,met+' met, '+roots+' roots')
})
test('long blades clear a new shaft across a tile corner but stay above a tunnel',()=>{
 const x=-20992,z=384,chart=realmLand({height:(u,v)=>5+.12*(v-z)})
 const grass=(u,v,kind=0,width=.4)=>cutTuft(chart,chart.map.get(square(u,v)),u,chart.source.height(u,v),v,kind,width)
 const shaft={x:x-.15,z:z-.15,y:5,r:Math.SQRT2,box:1,lo:2,hi:5.5}
 chart.apply({...shaft,y:1,lo:0,hi:2})
 assert.equal(grass(x,z),false)
 chart.apply(shaft)
 assert.equal(grass(x,z),true)
 assert.equal(grass(x+1.4,z+1.4),true)
 assert.equal(grass(x+1.4,z+1.4,4),false)
 assert.equal(grass(x+1.8,z+1.8),false)
 assert.equal(grass(x+1.8,z+1.8,23,3),true)
 chart.replay([{x,z,y:5,r:1}])
 assert.equal(grass(x+1.8,z),true)
 assert.equal(grass(x+2.2,z),false)
})

test('the high ledges join the measured face and stop a walker at either end',()=>{
 const chart=narrows(),[p]=rockPlanes()
 for(const [x,z] of [[11025,5103],[-43720,19440],[11036,5086],[-49289,17249],[9551,4838],[-13994,12036],[-39844,-1699],[-30910,2560]]){
  let count=0
  eachShelf(chart,x,z,45,o=>{
   count++
   assert.ok(o.y-o.sy-Math.abs(o.sx*o.dip)>=3-1e-6)
   assert.ok(o.sz>0&&o.sz<=1.5)
   const dx=Math.cos(o.ang),dz=-Math.sin(o.ang)
   const split=breaks[o.variant]*o.sx
   assert.ok(rockPlanes().slice(1).some(plane=>Math.abs(toJoint(plane,o.x+dx*split,o.y+o.dip*split,o.z+dz*split))<1e-6))
   for(const u of [-.8*o.sx,0,.8*o.sx]){
    const X=o.x+dx*u,Z=o.z+dz*u,y=o.y+u*o.dip
    const bed=(X*p.x+y*p.y+Z*p.z+p.offset)/p.spacing
    assert.ok(Math.abs(bed-Math.round(bed))<1e-6)
    assert.ok(chart.height(X-dz*2*o.sz,Z+dx*2*o.sz)>y-o.sy)
    assert.ok(chart.height(X-dz*heelDepth*o.sz,Z+dx*heelDepth*o.sz)>y+.5*o.sy+.44)
    const match=v=>v.id==='ledge'&&Math.hypot(X-v.x,Z-v.z)<.01&&Math.abs(v.y-y)<.01
    assert.ok(bushNear(chart,X,Z,.5,[]).some(match))
    assert.ok(!bushNear(chart,X,Z,.5,[{x:X,z:Z}]).some(match))
   }
  })
  assert.ok(count>0,'no ledges near '+x+','+z)
 }
})

test('broken stone runs into the water at the narrows and on other low granite banks',()=>{
 const chart=narrows()
 for(const [x,z] of [[-30970,2650],[-30940,2665],[-30955,2635],[13250,-5494],[-39874,-1694],[-14734,11773]]){
  let chips=0,blocks=0,wet=0
  eachShelf(chart,x,z,26,()=>{},o=>{
   if(o.sx<.17)chips++
   if(o.sx>1)blocks++
   if(o.y<0&&o.y+o.sy>.05)wet++
   assert.ok(!nearbyGrove(chart,o.x,o.z,5).some(n=>n.type==='rock'&&Math.hypot(n.x-o.x,n.z-o.z)<n.radius+o.sx))
   if(o.sy>=.55)assert.ok(bushNear(chart,o.x,o.z,.5,[]).some(b=>b.id==='block'&&b.x===o.x&&b.z===o.z))
  })
  assert.ok(chips&&blocks&&wet,[x,z,chips,blocks,wet].join(','))
 }
 eachShelf(chart,1374,1077,26,()=>{},()=>assert.fail('split granite on the sand beach'))
})
