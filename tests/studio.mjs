import {newGrowth} from '../shared/growth.js'
// The close-up tools run inside a blank Vite page. Use the same WebGPU
// device and material library as the lake, with each tool's own lights.
import * as T from 'three/webgpu'
import {mooring} from '../shared/harbours.js'
import {vessel} from '../shared/navy.js'
import {boot} from '../src/webgpu/boot.js'
import {dressMaterials} from '../src/light.js'

export async function studio(width=innerWidth,height=innerHeight){
 const gpu=await boot({width,height}),r=gpu.renderer
 r.gpu=gpu
 r.capabilities=r.backend.capabilities
 r.autoClear=true
 r.frameAutoUpdate=false
 r.toneMapping=T.ACESFilmicToneMapping
 dressMaterials(r)
 // A WebGPU canvas expires after presentation. Copy each pose into the
 // sheet before moving the camera, even if the next model is still loading.
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 sheet.width=width;sheet.height=height
 document.body.append(sheet)
 function photo(scene,camera,x=0,y=0,w=width,h=height){
  if(r.domElement.width!==w||r.domElement.height!==h)r.setSize(w,h)
  // Three updates a skeleton only once per frame, even across cameras.
  r.updateFrame(1/60)
  r.render(scene,camera)
  ctx.drawImage(r.domElement,x,height-y-h,w,h)
 }
 // A close-up is the first use of most portraits. Start the texture
 // upload and wait for both the face and the chosen clothes to arrive.
 async function ready(group){
  const pending=[]
  group.traverseVisible(o=>{
   const {portrait,cut}=o.material?.userData||{}
   if(portrait?.ready===false){r.initTexture(portrait.map);pending.push(portrait)}
   if(cut&&!cut.ready)pending.push(cut)
  })
  const until=performance.now()+12000
  while(pending.some(p=>!p.ready)){
   if(performance.now()>until)throw Error('The portrait or clothes never arrived')
   await new Promise(f=>setTimeout(f,25))
  }
 }
 return {T,r,photo,sheet,ready}
}

// The chart marks the deep water approach. Stretching a gangway from
// there puts the foot of the plank far beyond the end of the hull.
export function mooredShip(chart,port){
 const s=vessel(1,port),{x,z,yaw}=mooring(port,s,chart)
 return Object.assign(s,{x,z,yaw})
}

// A province drawn without the menus, keyboard, sound or a socket.
export function stageWorld(g){
 g.w.province.sites??={state:{},found:{},open:{}}
 g.w.fleet??={enemies:[],wrecks:[],shots:[]}
 g.p.gear??={};g.p.growth??=newGrowth()
 return {
  safe:(k,f)=>f(),pace:0,steps:0,swings:{},swing:0,earth:[],heard:[],report(){},
  scope:{k:0,lens:(dt,f)=>f,turn:()=>1,aloft(){},draw(){}},
  quests:{current(){return null}},transport:{draw(){}},...g,
  sound:{emit(){},bark(){},warm(){},play(){},near(){},say(){},...g.sound}
 }
}

// Keep the camera still while the town uploads its last ward and Three
// compiles the pipelines it will need. Only count frames after that.
export async function settleView(g,paint){
 const r=g.view.renderer,until=performance.now()+30000
 let quiet=0
 while(quiet<16){
  if(performance.now()>until)throw Error('The view did not settle')
  await new Promise(requestAnimationFrame)
  paint()
  const stream=window.__kwStream?.()
  quiet=r.late?.pending||g.towns?.pending?.()||stream?.queued||stream?.inFlight||window.__kwUploads?.().queued?0:quiet+1
 }
 await r.backend.device.queue.onSubmittedWorkDone()
}
