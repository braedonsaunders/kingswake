import {test} from 'node:test'
import assert from 'node:assert/strict'
import {chartPaper,lettering,chartRatio} from '../src/chartPaper.js'

test('the chart backs each CSS pixel with at most one on Low, or one and a half up to 2560',()=>{
 assert.equal(chartRatio(1920,true,2),1)
 assert.equal(chartRatio(1440,false,2),1.5)
 assert.equal(chartRatio(1920,false,2)*1920,2560)
 assert.equal(chartRatio(3840,true,2)*3840,2560)
 assert.equal(chartRatio(1280,false,1),1)
})

test('the names and the ships follow the paper under the pointer, including the last wheel step',()=>{
 const context={setTransform(){},clearRect(){}},layers=[]
 const surface={style:{},append(...all){layers.push(...all)},remove(){layers.length=0}}
 const canvas={surface,sheet:{canvas:{parentNode:surface}}}
 globalThis.document={createElement:()=>({style:{},getContext:()=>context,remove(){layers.splice(layers.indexOf(this),1)}})}
 try{
  const view={width:1400,height:800,x:200,z:-120,scale:.5}
  const sheet=lettering(canvas)
  const {mx,my}=sheet.start(view,chartRatio(view.width,false,2))
  const firstBadge=layers[1].style.transform
  const name={x:755+mx,y:420+my,w:60},contacts=[]
  let prints=0
  sheet.finish(view,[name],contacts,(_,x)=>{
   prints++
   contacts.splice(0,contacts.length,{x:x+mx,y:390+my})
  },710)
  assert.equal(layers[1].style.transform,firstBadge)
  assert.equal(name.x,755)
  assert.equal(contacts[0].x,710)
  const shifted={...view,x:280,z:-140}
  assert(sheet.slide(shifted))
  assert.equal(surface.style.transform,'translate3d(-40px,10px,0) scale(1)')
  assert.equal(name.x,755)
  const ink=layers[1].style.transform
  sheet.hit(shifted)
  assert.equal(name.x,715)
  assert.equal(layers[1].style.transform,ink)
  sheet.settle(shifted)
  const zoomed={...shifted,scale:1}
  assert(sheet.slide(zoomed))
  assert.equal(surface.style.transform,'translate3d(-700px,-400px,0) scale(2)')
  sheet.hit(zoomed)
  assert.equal(name.x,730)
  assert.equal(name.w,120)
  assert.equal(contacts[0].x,640)
  canvas.sheet.canvas.parentNode=null
  assert.equal(sheet.slide(view),false)
  canvas.sheet.canvas.parentNode=surface
  sheet.settle(view)
  assert.equal(surface.style.transform,'')
  assert.equal(name.x,755)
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
  assert(layers[0].width<=2560)
  const far={...view,x:3000,scale:3}
  assert(sheet.reuse(far,700))
  assert(sheet.moving(819))
  assert.equal(sheet.reuse(far,820),false)
  assert.equal(sheet.moving(820),false)
  assert.equal(prints,2)
  const prior=layers[1]
  sheet.start(far,1)
  // A second movement interrupts the unfinished layout.
  assert(sheet.reuse(shifted,830))
  assert.equal(layers[1],prior)
  assert.equal(name.x,715)
  sheet.start(shifted,1)
  sheet.finish(shifted,[],contacts,()=>{},710)
  assert.equal(layers[1],prior)
  assert.equal(prior.style.visibility,'hidden')
  assert.equal(layers[2].style.visibility,'')
  assert.equal(layers[2].style.transform,layers[0].style.transform)
  assert.equal(prints,2)
  sheet.start(far,1)
  sheet.finish(far,[],contacts,()=>{},710)
  assert.equal(prior.style.visibility,'')
  assert.equal(layers[2].style.visibility,'hidden')
  sheet.remove()
  assert.equal(layers.length,0)
 }finally{delete globalThis.document}
})

test('only the newest chart sheet reaches the glass and the names get a frame of their own',()=>{
 const shown=[],posted=[],closed=[],parent={}
 let worker
 const paperCanvas=()=>({
  style:{},
  getContext:()=>({transferFromImageBitmap:image=>shown.push(image.id)}),
  prepend(other){other.parentNode=this},after(other){other.parentNode=this.parentNode}
 })
 globalThis.OffscreenCanvas=class{transferToImageBitmap(){}}
 globalThis.Worker=class{
  constructor(){worker=this}
  postMessage(data){if(data.view)posted.push(data.view)}
 }
 globalThis.document={createElement:paperCanvas}
 try{
  const sheet=chartPaper({}),canvas={parentNode:parent,before(c){c.parentNode=parent}}
  const view={width:1280,height:720,scale:.05,x:0,z:0}
  const send=id=>worker.onmessage({data:{overview:id===0,view:posted.at(-1)||view,image:{id,width:1800,height:1000,close(){closed.push(id)}}}})
  send(0)
  sheet.show(canvas,view,1)
  send(1)
  sheet.show(canvas,view,1,true)
  assert.deepEqual(shown,[0])
  send(2)
  assert.deepEqual(closed,[1])
  sheet.show(canvas,view,1)
  const first=canvas.detail.canvas
  sheet.show(canvas,{...view,x:1800},1)
  assert.equal(posted.length,1)
  const far={...view,x:16000}
  sheet.show(canvas,far,1,false,true)
  assert.equal(posted.length,1)
  sheet.show(canvas,far,1)
  assert.equal(posted.length,2)
  send(3)
  sheet.show(canvas,far,1)
  assert.equal(first,canvas.detail.canvas)
  assert.deepEqual(shown,[0,2,3])
  // Back at the wheel, ask before the pilot unfolds the chart.
  sheet.prepare(view,1)
  sheet.prepare({...view,x:12},1)
  assert.equal(posted.length,3)
  send(4)
  const helm={...canvas,sheet:null}
  sheet.show(helm,view,1,true)
  assert.equal(helm.detail.canvas,first)
  assert.deepEqual(shown,[0,2,3,4])
  assert.equal(posted.length,3)
 }finally{
  delete globalThis.Worker
  delete globalThis.OffscreenCanvas
  delete globalThis.document
 }
})

test('moving the chart holds queued uploads until the last movement settles',async t=>{
 const {pauseUploads,queueUpload,sliceUploads}=await import('../src/surfaces.js')
 const frames=[],done=[],raf=globalThis.requestAnimationFrame
 let now=0
 t.mock.method(performance,'now',()=>now)
 t.mock.timers.enable({apis:['setTimeout']})
 globalThis.requestAnimationFrame=f=>frames.push(f)
 t.after(()=>{
  sliceUploads(false)
  if(raf)globalThis.requestAnimationFrame=raf;else delete globalThis.requestAnimationFrame
 })
 sliceUploads()
 queueUpload(()=>done.push('first'))
 pauseUploads()
 frames.shift()()
 assert.deepEqual(done,[])
 now=90
 t.mock.timers.tick(90)
 pauseUploads()
 queueUpload(()=>done.push('second'))
 now=120
 t.mock.timers.tick(30)
 frames.shift()()
 assert.deepEqual(done,[])
 now=210
 t.mock.timers.tick(90)
 frames.shift()()
 assert.deepEqual(done,['first','second'])
 assert.equal(frames.length,0)
})

test('wait for the survey and keep only the newest pending course of each kind',async()=>{
 let worker
 const asked=[]
 globalThis.Worker=class{
  constructor(){worker=this}
  postMessage(m){if(m.course)asked.push(m.course.end)}
  terminate(){}
 }
 globalThis.OffscreenCanvas=class{transferToImageBitmap(){}}
 globalThis.document={createElement:()=>({style:{},getContext:()=>({transferFromImageBitmap(){}})})}
 try{
  const page=chartPaper({})
  const first=page.course({},1,true)
  assert.deepEqual(asked,[])
  worker.onmessage({data:{overview:true,view:{width:100,height:60},image:{width:100,height:60}}})
  const old=page.course({},2,false),fresh=page.course({},3,false),pin=page.course({},4,true)
  assert.deepEqual(await old,[])
  assert.deepEqual(asked,[1])
  worker.onmessage({data:{path:[1]}})
  assert.deepEqual(await first,[1])
  worker.onmessage({data:{path:[3]}})
  assert.deepEqual(await fresh,[3])
  assert.deepEqual(asked,[1,3,4])
  worker.onerror()
  assert.equal(await pin,undefined)
  assert.equal(page.failed,true)
 }finally{delete globalThis.Worker;delete globalThis.OffscreenCanvas;delete globalThis.document}
})

test('a late course cannot replace the new pin and the compass shares the result',async()=>{
 const {pinCourse,plotting}=await import('../src/navyChart.js')
 const queue=[],s={x:0,z:0,hull:'swift',active:true,route:[]},a={x:60,z:0},b={x:100,z:0}
 const chart={height:()=>-8,paper:{course:()=>new Promise(resolve=>queue.push(resolve))}}
 assert.deepEqual(pinCourse(chart,s,a),[])
 assert.equal(plotting(chart),true)
 assert.deepEqual(pinCourse(chart,s,b),[])
 assert.equal(pinCourse(chart,s,b).length,0)
 assert.equal(queue.length,2)
 queue[1]([b])
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(plotting(chart),false)
 const path=pinCourse(chart,s,b)
 assert.deepEqual(path,[b])
 queue[0]([a])
 await new Promise(resolve=>setImmediate(resolve))
 assert.equal(pinCourse(chart,s,b),path)
 assert.deepEqual(s.route,[])
})

test('the chart keeps long West Arm courses up to the pilot’s waypoint limit',async()=>{
 const {surveyCourse}=await import('../src/chartCourse.js')
 const {maxWaypoints}=await import('../shared/navy.js')
 const s={x:0,z:0,hull:'swift'}
 for(const count of [54,maxWaypoints,maxWaypoints+1]){
  const path=Array.from({length:count},(_,i)=>({x:i+1,z:i%2}))
  const chart={height:()=>-8,paper:{course:async()=>path}}
  assert.deepEqual(await surveyCourse(chart,s,path.at(-1),false),count>maxWaypoints?[]:path)
 }
})

test('a shared sheet cannot send the pilot through a filled channel',async()=>{
 const {surveyCourse}=await import('../src/chartCourse.js')
 const s={x:0,z:0,hull:'swift'},end={x:60,z:0}
 let checked=0
 const chart={height:x=>{checked++;return x===30?1:-9},water:()=>false,paper:{course:async()=>[end]}}
 assert.deepEqual(await surveyCourse(chart,s,end,false),[])
 assert.ok(checked>1)
})

test('zooming out from either corner cannot take a pilot past the overview',async()=>{
 const {mapTools}=await import('../src/navyChart.js')
 globalThis.window={}
 try{
  const tools=mapTools({bounds:{minX:-44000,maxX:44000,minZ:-16000,maxZ:16000}})
  const {map}=tools
  for(const sign of [-1,1]){
   Object.assign(map,{width:1440,height:810,x:0,z:0,zoom:10,scale:.94*1440/8800})
   tools.pan(sign*1e5,sign*1e5)
   const {x,z}=map
   tools.zoom(sign>0?1440:0,sign>0?810:0,.105)
   assert.equal(map.x,x)
   assert.equal(map.z,z)
   tools.zoom(720,405,.5)
   assert.equal(map.x,0)
   assert.equal(map.z,0)
  }
 }finally{delete globalThis.window}
})
