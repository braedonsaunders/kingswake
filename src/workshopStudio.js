import * as T from 'three'
import {model,release} from './workshopArt.js'
import {easel} from './easel.js'
import {whenReady} from './props.js'
import {furniture,extents,limit,snap} from '../shared/workshop.js'
import {at,local} from '../shared/foundation.js'

// Product studies, thumbnails and the room cutaway, on the shared easel.
// Nothing is drawn while the workshop is shut.
// Stand a piece in the middle, seen a little from above. Gives the height that takes it all in.
function pose(camera,mesh,width,height,yaw){
 const [w,h,d]=mesh.userData.dims,kind=mesh.userData.kind
 mesh.position.set(0,-h/2,0);mesh.rotation.y=0
 camera.position.set(Math.sin(yaw)*7,kind==='runner'||kind==='carpet'?9:3,Math.cos(yaw)*7)
 camera.lookAt(0,0,0)
 return Math.max(Math.hypot(w,d)*height/width,h*.97+d*.34,w*.6)*1.19
}
// The small pictures in the lists. One is taken at a time, once the materials are in,
// and there is nothing to show until it has come back from the graphics card.
export const blank='data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
function thumbnails(){
 const {scene,paint}=easel({exposure:1.15}),camera=new T.OrthographicCamera(-1,1,1,-1,.1,45),images=new Map(),asked=[],width=220,height=156
 let stocked=false,busy=''
 whenReady(()=>{stocked=true;take()})
 function take(){
  if(!stocked||busy||!asked.length)return
  const kind=busy=asked.shift(),mesh=model(kind,false);mesh.userData.kind=kind
  const tall=pose(camera,mesh,width,height,.55)
  camera.top=tall/2;camera.bottom=-camera.top;camera.right=camera.top*width/height;camera.left=-camera.right
  camera.updateProjectionMatrix();scene.add(mesh)
  paint(camera,width,height,canvas=>{
   if(canvas)images.set(kind,canvas.toDataURL('image/webp',.94))
   for(const img of document.querySelectorAll('img[data-thumb="'+kind+'"]'))img.src=images.get(kind)||blank
   scene.remove(mesh);release(mesh);busy='';setTimeout(take)
  })
 }
 return kind=>{
  if(images.has(kind))return images.get(kind)
  if(busy!==kind&&!asked.includes(kind))asked.push(kind)
  take();return ''
 }
}
export function studio(){
 const {canvas,scene,paint}=easel(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,45)
 const thumb=thumbnails()
 const props=new T.Group(),made=new Map()
 scene.add(props)
 // The models are kept, since the plan is drawn again at every drag.
 const piece=kind=>{if(!made.has(kind)){const m=model(kind,false);m.userData.kind=kind;made.set(kind,m)}return made.get(kind)}
 const spare=[]
 const cube=new T.BoxGeometry(),circle=new T.CylinderGeometry(.5,.5,.025,24),paints=new Map()
 let angle=.52
 function block(c,x,y,z,w,h,d,alpha=1,round=false){
  const key=c+':'+alpha
  if(!paints.has(key))paints.set(key,new T.MeshBasicMaterial({color:c,transparent:alpha<1,opacity:alpha,depthWrite:alpha===1,toneMapped:false}))
  const m=new T.Mesh(round?circle:cube,paints.get(key))
  m.position.set(x,y,z);m.scale.set(w,h,d);props.add(m)
  return m
 }
 function frame(width,height,span){
  const ratio=width/height
  camera.top=span/2;camera.bottom=-camera.top
  camera.right=camera.top*ratio;camera.left=-camera.right
  camera.updateProjectionMatrix()
  paint(camera,width,height)
 }
 function product(kind,width,height,yaw){
  props.clear()
  props.add(piece(kind))
  frame(width,height,pose(camera,piece(kind),width,height,yaw))
 }
 function mount(el){
  if(canvas.parentNode!==el)el.append(canvas)
  canvas.onpointerdown=canvas.onpointermove=canvas.onclick=canvas.onpointerup=canvas.onlostpointercapture=null;delete canvas.dataset.spin
  const width=Math.max(1,Math.round(el.clientWidth*1.5)),height=Math.max(1,Math.round(el.clientHeight*1.5))
  return {width,height}
 }
 function display(el,kind){
  const {width,height}=mount(el)
  let drag=null,base
  canvas.dataset.spin=1
  product(kind,width,height,angle)
  canvas.onpointerdown=e=>{
   canvas.setPointerCapture(e.pointerId);drag=e.clientX;base=angle
  }
  canvas.onpointermove=e=>{
   if(drag!==null){
    angle=base+(e.clientX-drag)*.015
    product(kind,width,height,angle)
   }
  }
  canvas.onpointerup=canvas.onlostpointercapture=()=>{drag=null}
 }
 function plan(el,b,current,ghost,error,crew,onMove,onPick){
  const {width,height}=mount(el)
  const cottage=b.kind==='cottage',span=b.span?b.span*2+.5:cottage?5:3
  const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0)
  props.clear()
  camera.position.set(0,12,6.7);camera.lookAt(0,.21,0)
  block(0x422a20,0,-.114,0,span,.188,span)
  for(let j=0;j<span*4;j++){
   const z=(j+.5)/4-span/2
   block([0x916140,0x855737,0x84563e,0x9c6f4e,0x79503a][j%5],0,-.022,z,span,.043,.242)
   for(const side of [-1,1])block(0x503b2b,side*(span/2-.066),0,z,.032,.002,.027)
  }
  if(cottage){
   block(0x483e36,1.55,.159,-.9,1.06,.318,1.96)
   block(0x6f6053,1.73,.3,-.9,.72,.598,1.86)
   for(const s of [-1,1]){
    block(0x918270,1.52,.3,-.9+s*.827,1.054,.6,.246)
    block(0x613d29,s*2.315,.137,0,.37,.274,5)
    block(0x613d29,s*1.668,.137,2.31,1.661,.273,.37)
   }
   block(0xe79042,1.2,.327,-.9,.188,.021,1.03)
   block(0x613d29,0,.137,-2.31,5,.274,.37)
   block(0xf7cb71,0,.009,2.46,1.661,.016,.08)
   block(0xffcd83,0,.009,1.6,1.56,.014,1.29,.15)
  }else{
   const stairs=b.joinery?.loft
   if(stairs?.kind==='stairs')for(let j=0;j<10;j++){
    const p=at({x:0,z:0,r:stairs.r},-.757,-1.16+j*.2)
    block(0x423937,p.x,.04+j*.056,p.z,1.412,.1,.189).rotation.y=stairs.r*Math.PI/2
   }
   for(let i=0;i<4;i++){
    const wall=b.joinery?.['e0'+i]
    if(!wall)continue
    const p=at({x:0,z:0,r:i},0,1.38)
    block(['door','arch'].includes(wall.kind)?0xcea058:0x533428,p.x,.11,p.z,2.8,.22,.21).rotation.y=i*Math.PI/2
   }
  }
  function border(x,z,u,v,c,y=.027){
   for(const s of [-1,1]){
    block(c,x+s*u,y,z,.025,.009,v*2+.026)
    block(c,x,y,z+s*v,u*2,.009,.025)
   }
  }
  const bound=limit(b)
  border(0,0,bound,bound,0xffcd74)
  if(b.kind==='cabin')block(0x73988a,0,.015,0,.76,.01,bound*2,.42)
  if(ghost)for(let i=-bound+.25;i<bound;i+=.25){
   block(0xffecc3,0,.016,i,bound*2,.006,.008,.33)
   block(0xffecc3,i,.016,0,.008,.006,bound*2,.33)
  }
  for(const o of spare.splice(0))release(o)
  const objects=[]
  function place(f,selected){
   const [x,z]=local(b,f),[u,v]=extents({...f,r:f.r-b.r})
   // Two of a kind each need their own.
   const m=objects.some(o=>o.userData.kind===f.kind)?model(f.kind,false):piece(f.kind)
   if(m!==made.get(f.kind))spare.push(m)
   m.userData.kind=f.kind
   m.position.set(x,.022,z);m.rotation.y=(f.r-b.r)*Math.PI/2
   m.userData.id=f.id
   props.add(m);objects.push(m)
   block(0x120e09,x,.012,z,u*2+.06,.008,v*2+.06,.37)
   if(selected){
    const c=error?0xff6647:ghost?0x83ffcc:0xffdd89
    border(x,z,u+.03,v+.03,c,.064)
    const a=m.rotation.y
    block(c,x+Math.sin(a)*(furnitureFront(f)+.068),.084,z+Math.cos(a)*(furnitureFront(f)+.068),.206,.032,.078).rotation.y=a
    if(error)block(c,x,.031,z,u*2,.024,v*2,.56)
   }
  }
  for(const f of b.furniture||[])if(f.id!==ghost?.id)place(f,current===f.id&&!ghost)
  if(ghost)place(ghost,true)
  for(const q of crew){
   const [x,z]=local(b,q)
   if(Math.max(Math.abs(x),Math.abs(z))>span/2+.28||Math.abs(q.y-b.y)>1.7)continue
   block(0x184548,x,.078,z,.41,1,.41,1,true)
   block(0x95ffec,x,.102,z,.341,1,.341,1,true)
   block(0x184548,x,.132,z,.192,1,.192,1,true)
  }
  frame(width,height,Math.max(span*1.08,span*1.13*height/width))
  function point(e){
   const rect=canvas.getBoundingClientRect()
   ray.setFromCamera(new T.Vector2(2*(e.clientX-rect.left)/rect.width-1,1-2*(e.clientY-rect.top)/rect.height),camera)
   return ray.ray.intersectPlane(floor,new T.Vector3())
  }
  function drag(e){
   const hit=point(e)
   if(!hit)return
   const bound=limit(b)
   const step=v=>snap(Math.max(-bound,Math.min(bound,v)))
   onMove(at(b,step(hit.x),step(hit.z)))
  }
  canvas.onpointerdown=e=>{
   if(ghost){canvas.setPointerCapture(e.pointerId);drag(e)}
   else{
    point(e)
    let best=1e9,id=null
    const box=new T.Box3(),q=new T.Vector3()
    for(const o of objects){
     const [w,h,d]=o.userData.dims,turned=Math.abs(Math.sin(o.rotation.y))>.5
     box.setFromCenterAndSize(q.set(o.position.x,h/2,o.position.z),new T.Vector3(turned?d:w,h,turned?w:d))
     if(ray.ray.intersectBox(box,q)&&q.distanceTo(ray.ray.origin)<best){best=q.distanceTo(ray.ray.origin);id=o.userData.id}
    }
    if(id!=null)onPick(id)
   }
  }
  canvas.onpointermove=e=>{if(ghost&&canvas.hasPointerCapture(e.pointerId))drag(e)}
 }
 return {thumb,display,plan}
}
function furnitureFront(f){return extents({...f,r:0})[1]}
