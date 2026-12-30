import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,MeshLambertMaterial} from 'three'
import {sailcloth} from '../src/shipwright.js'

test('Reefing and gusts leave the head of every sail on its spar or stay',()=>{
 const material=new MeshLambertMaterial(),width=12,height=11
 for(const detail of [true,false])for(const rig of ['lug','square','lateen','jib']){
  const cloth=sailcloth(new Group(),material,rig,width,height,detail)
  const {uv,position:p}=cloth.mesh.geometry.attributes
  for(const open of [.32,.68,1]){
   cloth.draw(open*9,open,1,open===1?1:-1)
   for(let i=0;i<p.count;i++){
    const u=uv.getX(i),v=uv.getY(i),x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    if(rig==='jib'){
     if(!u)assert.ok(Math.abs(x)+Math.abs(y/height-z/width)<1e-6)
    }else if(v===1){
     if(rig==='lateen')assert.ok(Math.abs(x)+Math.abs(z/width+.71+y/height*1.04/.49)<1e-6)
     else assert.ok(Math.abs(z)+Math.abs(y/height+(rig==='lug'?.18:0)*(.5-x/width))<1e-6)
    }
   }
  }
  cloth.mesh.geometry.dispose()
 }
 material.dispose()
})
