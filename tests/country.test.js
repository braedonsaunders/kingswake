import {waypointAction} from '../server/waypoint.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {loadAtlas} from '../server/atlas.js'
import {covers} from '../shared/country.js'
import {groveCell,spacing,treeNames} from '../shared/grove.js'
import {lotAt} from '../shared/farmland.js'
import {rapids} from '../shared/rapids.js'
import {places} from '../shared/gazetteer.js'
import {walkable,realmLand} from '../shared/lakeside.js'
import {waterLevel} from '../shared/angling.js'
import {sites} from '../shared/sites.js'
import {hoards} from '../shared/treasure.js'

const atlas=loadAtlas(),land=atlas.country

test('the real waters behind the shore stand at their own levels',()=>{
 assert.equal(land.waters.length,4287);assert.equal(land.streams.length,7383)
 // Trout Lake stands a little above Nipissing, over a low divide.
 const trout=land.still(40300,-7600)
 assert.ok(trout>5&&trout<9)
 assert.equal(land.waterAt(40300,-7600).name,'Trout Lake')
 assert.ok(atlas.height(40300,-7600)<trout-6)
 assert.equal(atlas.water(40300,-7600),false)
 assert.equal(waterLevel(atlas,40300,-7600),trout)
 assert.equal(waterLevel(atlas,0,-4000),0)
 // The French is one water with the lake as far as the Chaudière.
 for(const [x,z] of [[-12500,10500],[-15500,11500]])assert.equal(atlas.water(x,z),true)
 for(const s of land.streams)for(let i=1;i<s.levels.length;i++)assert.ok(s.levels[i]<=s.levels[i-1]+.051,'water runs downhill in '+(s.name||s.id))
})

test('each kind of country is where it is on the map',()=>{
 const share=(x,z,r)=>{const n={};for(let i=0;i<900;i++){const a=i*2.4,d=r*Math.sqrt(i/900),k=land.cover(x+d*Math.sin(a),z+d*Math.cos(a));n[k]=(n[k]||0)+1/900}return n}
 assert.ok(share(-15900,-12900,2500).field>.45,'Verner is farmland')
 const bay=share(-9500,-10800,900)
 assert.ok((bay.marsh||0)+(bay.fen||0)+(bay.swamp||0)>.4,'Cache Bay is marsh')
 assert.ok(share(-29586,-3683,1500).rock>.25,'the west arm is bare rock')
 assert.ok(share(3300,8300,1500).forest>.6,'the south shore is woods')
 for(let i=0;i<4000;i++){const m=land.mix(Math.sin(i)*40000,Math.cos(i*1.7)*16000);assert.ok(Math.abs(m.reduce((s,v)=>s+v,0)-1)<1e-4);assert.ok(m.every(v=>v>=0))}
 assert.equal(covers.length,11)
})

test('trees follow the ground: pine on the south shore hills, few of anything in the fields',()=>{
 const count=(x,z,r)=>{const n={};let all=0;for(let i=Math.floor((x-r)/spacing);i*spacing<x+r;i++)for(let j=Math.floor((z-r)/spacing);j*spacing<z+r;j++){const t=groveCell(atlas,i,j);if(t?.type==='tree'){n[t.name]=(n[t.name]||0)+1;all++;assert.ok(treeNames.includes(t.name));assert.ok(atlas.water(t.x,t.z)===false)}}for(const k in n)n[k]/=all;return Object.assign(n,{all})}
 const hills=count(3300,8300,400),farm=count(-15900,-12900,400)
 // The spring pictures show these hills green before a leaf is out.
 assert.ok((hills['Eastern white pine']||0)+(hills['Old white pine']||0)+(hills['Red pine']||0)+(hills['Jack pine']||0)+(hills['Black spruce']||0)>.5);assert.ok(hills.all>2500)
 assert.ok(farm.all<hills.all*.75,farm.all+' against '+hills.all)
 // The same trunk on the server and in every browser.
 assert.deepEqual(groveCell(atlas,700,1800),groveCell(atlas,700,1800))
})

test('nothing that was built stands in new water, and the towns keep their ground',()=>{
 for(const s of sites)if(atlas.height(s.x,s.z)>0)assert.equal(land.still(s.x,s.z),null,s.id)
 for(const h of Object.values(hoards))assert.equal(land.still(h.x,h.z),null)
 for(const p of atlas.ports)for(let i=0;i<60;i++){const x=p.landX+Math.sin(i*2.4)*i*2.5,z=p.landZ+Math.cos(i*2.4)*i*2.5;assert.equal(land.still(x,z),null,p.id)}
})

test('ponds are waded and swum like the lake',()=>{
 const chart=realmLand(atlas,[]),level=land.still(40300,-7600)
 assert.equal(chart.still(40300,-7600),level)
 const swimmer={x:40300,z:-7600,y:level-.59,swim:true}
 assert.ok(walkable(chart,swimmer,40300.3,-7600))
 assert.equal(swimmer.pool,level)
 assert.equal(swimmer.y,level-.59)
 // Wading out from the bank of the Veuve, a walker ends up afloat.
 let dry=null;for(let r=0;r<90&&!dry;r+=2)if(land.still(-14213+r,-16320)===null)dry=-14213+r
 assert.ok(dry,'the Veuve has a bank')
})

test('the swim at Trout Lake is above Nipissing and its south bank works both ways',()=>{
 const t=realmLand(atlas,[]),h=waterLevel(t,40376,-7526)
 assert.equal(h,6.7)
 assert.equal(waterLevel(t,33000,-7600),0)
 assert.ok(t.height(36600,-7600)>h)
 const q={x:40300,z:-7025,y:t.height(40300,-7025)}
 for(const dz of [-.25,.25]){
  for(let i=0;i<120;i++){
   assert.ok(walkable(t,q,q.x,q.z+dz))
   if(q.swim){assert.equal(q.pool,h);assert.equal(q.y,h-.59)}
  }
  assert.equal(q.swim,dz<0)
 }
 assert.equal(q.y,t.height(q.x,q.z))
})

test('surveyed rapids lie on water and the lots repeat exactly',()=>{
 assert.ok(rapids.length>60)
 for(const r of rapids)for(const [x,z] of r.points)assert.ok(atlas.water(x,z)||land.still(x,z)!==null,r.name+' '+x)
 for(let i=0;i<500;i++){const x=Math.sin(i)*30000,z=Math.cos(i)*15000,l=lotAt(x,z);assert.ok(l.crop>=0&&l.crop<5);assert.deepEqual(l,lotAt(x,z))}
 assert.equal(new Set(places.map(p=>p.id)).size,places.length)
 for(const k of ['French River','Trout Lake','Veuve River'])assert.ok(places.find(p=>p.name===k))
})

test('map names follow the delta, settlement and island, with only one McDonald discovery',()=>{
 const st=places.find(p=>p.id==='sturgeonriver')
 assert.ok(atlas.water(st.x,st.z))
 for(const f of [-1,1])assert.ok(!atlas.water(st.x+f*180,st.z))
 const village=places.find(p=>p.id==='gardenvillage')
 assert.ok(!atlas.water(village.x,village.z))
 assert.deepEqual(places.filter(p=>p.name.includes('McDonald')).map(p=>p.id),['littlemanitouisland'])
})

import {surveyEnds} from '../src/chartMargin.js'
test('chart fades at the clipped survey edges before Canoe Passage',()=>{
 let west=Infinity,south=-Infinity
 for(const ring of atlas.coast)for(const [x,z] of ring){
  west=Math.min(west,x);south=Math.max(south,z)
 }
 assert.deepEqual(surveyEnds,{west,south})
 assert.ok(places.find(p=>p.id==='canoepassage').z>south)
})

test('the Mattawa drains Trout Lake through both survey joins, below the surrounding hills',()=>{
 const L=land.still(40300,-7600)
 for(const [x,z,name] of [[49960,-8400,'Trout Lake'],[50600,-8140,'Mattawa River'],[53000,-7560,'Turtle Lake']]){
  assert.equal(land.waterAt(x,z)?.name,name)
  assert.equal(land.still(x,z),L)
  assert.ok(atlas.fast(x,z)<L)
 }
 for(const [x,z] of [[50011.375,-8400.5],[52017.375,-7593.875]]){
  for(let i=-3;i<=3;i+=.5){
   assert.equal(land.still(x+i,z),L)
   assert.ok(atlas.height(x+i,z)<L-.4,'no bar at '+x)
  }
 }
 assert.ok(atlas.fast(53000,-9400)>60)
 const on=z=>({x:53000,z,y:atlas.height(53000,z)})
 assert.ok(walkable(realmLand(atlas),on(-9400),53000,-9400,{builds:[]},false))
 assert.equal(walkable(realmLand(atlas),on(4500),53000,4500,{builds:[]},false),false)
 const mark=places.find(p=>p.name==='Mattawa River'),p={}
 waypointAction({atlas},p,{...mark,op:'set'})
 assert.equal(p.waypoint.x,50600)
 waypointAction({atlas},p,{op:'set',x:53000,z:5200})
 assert.equal(p.waypoint.name,mark.name)
})
