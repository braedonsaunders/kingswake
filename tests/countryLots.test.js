import test from 'node:test'
import assert from 'node:assert/strict'
import {junctions,prepareCountry,dressCountry} from '../tools/countryLots.mjs'
import {wheelSite,ferrySite,openGround} from '../shared/countryPlaces.js'
import {roadLines,bridges} from '../shared/roads.js'
import {cover} from '../shared/realWoods.js'

const X=-25000,Z=-15000
const tile={x:X-256,z:Z-256,ground:new Uint8Array(1152*1152/2).fill(0x66)}
const chart={country:{woodsAt:()=>tile,survey:()=>0,brookNear:()=>null},outline:()=>500}
const lot=(seed,x=X,z=Z,tier=0)=>({id:'L0.'+seed,seed,x,z,tier,kind:'house',yaw:0,w:9,d:10,road:{x,z:z+10}})
function dress(lots,land=chart){
 prepareCountry(lots,land)
 for(const l of lots)dressCountry(l,land)
 return lots.map(l=>l.kind)
}

test('a bend, an overpass and a continuation are not an inn crossroads',()=>{
 const road=(...p)=>[null,null,4,p,[]]
 const main=road(-2,0,0,0,2,0)
 assert.deepEqual(junctions([main,road(1,-1,1,1),road(2,0,3,0)]),[])
 assert.equal(junctions([main,road(0,-1,0,0)])[0].arms.size,3)
})

test('village trades gather at a real fork, independent of input order',()=>{
 const p=junctions(roadLines).find(t=>t.main&&!bridges.some(b=>Math.hypot(t.x-b.x,t.z-b.z)<b.long+170))
 const village=Array.from({length:12},(_,i)=>lot(i,p.x+i*11,p.z-10,1))
 const kinds=dress(village)
 for(const k of ['inn','smithy','chapel','shop','stable'])assert.ok(kinds.includes(k),k)
 assert.deepEqual(dress(village.reverse()).reverse(),kinds)
})

test('open fields take a farm and barn. Forest, missing sheets and city lots stay put',()=>{
 const buildings=()=>[lot(1),lot(2,X+20),lot(3,X+40,Z,2),{...lot(4),kind:'market'}]
 assert.deepEqual(dress(buildings()),['farm','barn','house','market'])
 const country={...chart.country,woodsAt:()=>null}
 assert.deepEqual(dress(buildings(),{...chart,country}),['house','house','house','market'])
 country.woodsAt=()=>({...tile,ground:new Uint8Array(1152*1152/2).fill(cover.woods)})
 country.survey=()=>5
 assert.equal(openGround(country,X,Z),false)
})

test('a wheel needs running water and the ferry needs both a dry bank and sailing depth',()=>{
 const l=lot(1)
 const brook={...chart,country:{brookNear:()=>({x:X+12,z:Z,half:1,d:11,steep:.02})},still:()=>null}
 assert.equal(wheelSite(brook,l),null)
 assert.equal(wheelSite({...brook,still:()=>5},l).y,5)
 const lake={outline:()=>14,water:(x,z)=>z<Z-14,height:()=>.3,sounding:()=>.2}
 assert.equal(ferrySite(lake,l),null)
 const stage=ferrySite({...lake,sounding:()=>2},l)
 assert.ok(stage&&!lake.water(stage.x,stage.z))
})
