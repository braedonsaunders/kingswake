import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {World} from './sailors.js'
import {finds,seams,seamOf,seamAt,again,share,recipes,lessons,stock} from '../shared/materials.js'
import {recipes as all,tech,furniture,materials,costOf} from '../shared/workshop.js'
import {cargoKeys,weights} from '../shared/goods.js'
import {wares,trades,role} from '../shared/market.js'
import {nearbyGrove} from '../shared/grove.js'
import {rockStrikes} from '../shared/woods.js'
import {armour} from '../shared/armour.js'

const world=new World(),chart=world.atlas.source||world.atlas
const rocks=(x,z,n=6)=>{const out=new Map();for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)for(const r of nearbyGrove(chart,x+i*90,z+j*90,62))if(r.type==='rock'&&r.s>=.7)out.set(r.id,r);return [...out.values()]}

test('every find has buyers, is good for something, and has a picture and a word about it',()=>{
 for(const k in finds){
  assert.ok(cargoKeys.includes(k)&&weights[k]>0&&wares[k].base>0,k)
  assert.ok(Object.values(all).some(r=>r[3][k]),k+' makes nothing');assert.ok(lessons[k].length<100,k)
  assert.ok(Object.keys(trades).some(id=>role(id,k)==='wants'),k)
  assert.equal(Object.keys(trades).some(id=>role(id,k)==='makes'),!['goldOre','silverOre','krakenink'].includes(k),k)
  assert.ok(existsSync(new URL('../public/art/gear/'+k+'.webp',import.meta.url)),k)
 }
 assert.ok(existsSync(new URL('../public/art/gear/nsteel.webp',import.meta.url)))
 for(const [id,[at,name,need,cost,key,n,text]] of Object.entries(recipes))assert.ok(furniture[at]&&tech[need]&&name&&n>0&&text.length<100&&(materials[key]||cargoKeys.includes(key)||key==='edge')&&Object.values(cost).every(n=>n>0),id)
})
test('one good rock in a dozen has something in it: nickel to the west, garnet to the north, soapstone to the south',()=>{
 const count=(x,z)=>{const l=rocks(x,z),n={};for(const r of l){const k=seamOf(r);if(k)n[k]=(n[k]||0)+1}return {all:l.length,n,part:Object.values(n).reduce((a,b)=>a+b,0)/l.length}}
 const west=count(-28602,561),south=count(28399,9147),north=count(-15937,-7939)
 for(const o of [west,south])assert.ok(o.all>300&&Math.abs(o.part-share)<.035,JSON.stringify(o))
 assert.ok(west.n.nickel>(west.n.garnet||0)+(west.n.soapstone||0),JSON.stringify(west.n))
 assert.ok(south.n.soapstone>(south.n.nickel||0)+(south.n.garnet||0),JSON.stringify(south.n))
 assert.ok(north.n.garnet>(north.n.soapstone||0),JSON.stringify(north.n))
 const r=rocks(-28602,561,1).find(r=>seamOf(r)),{seam,...bare}=r;assert.equal(seamOf({...bare}),seam)
 assert.equal(seamOf({...bare,s:.5}),null,'too small');assert.equal(seamOf({...bare,type:'tree'}),null)
})
test('a pick takes out what is in the rock, once, and it is three days before there is more',()=>{
 const lake=new World(),p=lake.add('one','Pine'),{w}=lake,v=w.province;w.time=700
 const r=rocks(-28602,561).find(r=>seamOf(r)==='nickel');assert.ok(r)
 delete p.district;p.tool='pick';p.travel={x:r.x,z:r.z+r.radius+.7,y:r.y,yaw:0,pitch:-.2,steps:0}
 const mine=()=>{for(let i=0;i<=rockStrikes(r)*3&&!v.felled[r.id];i++){w.time+=1.2;lake.action(p,{type:'expedition',op:'attack'})}}
 mine();assert.ok(v.felled[r.id],'it broke');assert.equal(p.goods.nickel,seams.nickel.gives);assert.ok(p.goods.stone>=5&&p.goods.ore>=2);assert.equal(p.seen.nickel,1)
 assert.equal(seamAt(v,r,w.time),null);const back=new World(JSON.parse(JSON.stringify(lake.save())));assert.equal(seamAt(back.w.province,r,w.time),null,'after a restart too')
 delete v.felled[r.id];mine();assert.equal(p.goods.nickel,2,'only stone and iron the second time');w.time+=again;assert.equal(seamAt(v,r,w.time),'nickel')
})
test('all equipment tiers take two real materials without increasing the grind',()=>{
 for(const [id,[,,,,k]] of Object.entries(all)){
  if(!armour[k]?.cost&&!['bow','sword','boardingaxe','spear','knife','maul'].includes(id))continue
  for(let t=1;t<=15;t++){
   const c=costOf({gear:{}},id,t)
   assert.equal(Object.keys(c).length,2)
   for(const [key,n] of Object.entries(c))assert.ok(stock[key]&&key.endsWith(String(t))&&n>0&&n<=2,key)
  }
 }
})
test('native silver and gold in quartz each have a solid pack model and all treasure has a display name',async()=>{
 const {provision,drawn}=await import('../src/supplies.js')
 const {nameOf}=await import('../src/itemName.js')
 const {valuables}=await import('../shared/goods.js')
 for(const k of Object.keys(valuables))assert.equal(nameOf(k),valuables[k].name)
 for(const k of ['goldOre','silverOre']){
  assert.ok(drawn(k))
  const item=provision(k)
  let vertices=0
  item.traverse(o=>{
   if(!o.geometry)return
   o.geometry.computeBoundingSphere()
   assert.ok(o.geometry.boundingSphere.radius>0&&o.geometry.boundingSphere.radius<1)
   vertices+=o.geometry.attributes.position.count
  })
  assert.ok(vertices>300)
 }
})
