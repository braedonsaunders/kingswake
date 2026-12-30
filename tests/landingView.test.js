import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group} from 'three'
import {World} from '../server/world.js'
import {harbour} from '../src/highseasHarbour.js'
import {layers} from '../src/surfaces.js'
import materials from '../src/materials.js'

test('a quay never stamps bare water, including on a return to the same port',()=>{
 const scene=new Scene(),town=new Group(),chart=new World().atlas,u={}
 const port=chart.ports.find(p=>p.id==='crown')
 const camera={position:{x:port.landX,z:port.landZ}}
 const update=harbour(scene,chart,u,'low')
 town.name=port.name
 scene.add(town)
 for(const [visible,ready,fade] of [[true,false,0],[true,true,1],[false,true,0],[true,false,0],[true,true,1]]){
  town.visible=visible
  town.userData.quayReady=ready
  update(camera)
  assert.equal(u.harbourFade.value,fade)
 }
})

test('the first terrain draw uses the colour and roughness of each soil',()=>{
 const names=['grass','sand','pebbles'],[colour]=layers(names)
 const bytes=colour.mipmaps[0].data
 for(const [i,name] of names.entries()){
  const {mean,rough}=materials[name]
  for(let c=0;c<3;c++){
   const v=bytes[i*4+c]/255
   assert.ok(Math.abs(((v+.055)/1.055)**2.4-mean[c])<.004)
  }
  assert.equal(bytes[i*4+3],Math.round(rough*255))
 }
})
