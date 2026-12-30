import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lettering} from '../src/chartPaper.js'

test('the names and the ships follow the paper under the pointer, including the last wheel step',()=>{
 const context={setTransform(){},clearRect(){}},layers=[]
 const canvas={after(...all){layers.push(...all)}}
 globalThis.document={createElement:()=>({style:{},getContext:()=>context})}
 try{
  const view={width:1400,height:800,x:200,z:-120,scale:.5}
  const sheet=lettering(canvas)
  const {mx,my}=sheet.start(view,2)
  const name={x:755+mx,y:420+my,w:60},contacts=[]
  let prints=0
  sheet.finish(view,[name],contacts,(_,x)=>{
   prints++
   contacts.splice(0,contacts.length,{x:x+mx,y:390+my})
  },710)
  assert.equal(name.x,755)
  assert.equal(contacts[0].x,710)
  const shifted={...view,x:280,z:-140}
  assert(sheet.reuse(shifted,130))
  assert.equal(name.x,715);assert.equal(name.y,430)
  assert.equal(contacts[0].x,670)
  assert.equal(prints,1)
  assert.equal(layers[0].style.transform,layers[1].style.transform)
  sheet.sail(shifted,720)
  assert.equal(contacts[0].x,680)
  assert.equal(name.x,715)
  const closer={...shifted,scale:.625}
  assert(sheet.reuse(closer,210))
  assert.equal(name.w,75)
  assert.equal(name.x,718.75)
  assert.equal(sheet.reuse(closer,400),false)
  assert(sheet.reuse(view,520))
  assert.equal(name.x,755)
  assert.equal(name.w,60)
  assert.equal(prints,2)
 }finally{delete globalThis.document}
})
