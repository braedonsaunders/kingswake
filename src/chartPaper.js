// A little more room to travel across the lake than up it. Keep the
// terrain and the ink on the same size sheet, even after a resize.
export const chartRatio=(width,low,dpr)=>Math.min(low?1:1.5,dpr,2560/width)
const margin=(width,height,ratio)=>[Math.min(Math.ceil(width*.3),Math.max(0,Math.floor((2560/ratio-width)/2))),Math.ceil(height*.2)]

// Keep the whole lake, the close survey, the ships and the ink on one
// moving sheet. The glass with the compass and scale stays in front.
function sheet(canvas){
 if(!canvas.surface){
  const node=document.createElement('div')
  node.className='chart-sheet'
  canvas.before(node)
  canvas.surface=node
 }
 return canvas.surface
}

// The compass needs its own small sheet. Both full-screen charts share
// the large one, including the last view on leaving one for the other.
export function chartPaper(survey){
 if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||!OffscreenCanvas.prototype.transferToImageBitmap)return
 let worker
 try{worker=new Worker(new URL('./chartWorker.js',import.meta.url),{type:'module'})}catch{return}
 let whole,near,asked,waiting,failed=false
 const requests=new Map()
 let plotting
 function plotNext(){
  if(!whole||plotting||!requests.size)return
  const [landing,{start,end,resolve}]=requests.entries().next().value
  requests.delete(landing)
  plotting=resolve
  worker.postMessage({course:{start,end,landing}})
 }
 const stop=()=>{
  failed=true;worker.terminate();waiting?.image.close();whole=near=waiting=null
  plotting?.()
  for(const q of requests.values())q.resolve()
  requests.clear()
 }
 worker.onerror=stop
 function mount(canvas,{image,view}){
  if(canvas.width!==image.width)canvas.width=image.width
  if(canvas.height!==image.height)canvas.height=image.height
  const bitmap=canvas.getContext('bitmaprenderer')
  if(bitmap)bitmap.transferFromImageBitmap(image)
  else{canvas.getContext('2d').drawImage(image,0,0);image.close()}
  canvas.className='chart-layer'
  canvas.style.width=view.width+'px';canvas.style.height=view.height+'px'
  return {canvas,view}
 }
 worker.onmessage=({data})=>{
  if(data.failed)return stop()
  if('path' in data){
   plotting(data.path);plotting=null;plotNext()
  }else if(data.overview){
   whole=mount(document.createElement('canvas'),data)
   plotNext()
  }else{
   // A busy hand can have several views in transit. Only the last
   // complete sheet should become a compositor layer.
   waiting?.image.close()
   waiting=data
  }
 }
 worker.postMessage(survey)
 function prepare({width,height,x,z,scale},ratio){
  if(failed)return
  const [mx,my]=margin(width,height,ratio)
  if(!asked||asked.width!==width||asked.height!==height||asked.ratio!==ratio||asked.scale!==scale||
   Math.abs(asked.x-x)*scale>mx*.9||Math.abs(asked.z-z)*scale>my*.9){
   asked={width,height,x,z,scale,ratio}
   worker.postMessage({view:{...asked,width:width+mx*2,height:height+my*2}})
  }
 }
 return {
  prepare,
  course(start,end,landing){
   // Keep just the latest pin and the latest pilot preview, even
   // while the player is stepping rapidly through ports on a pad.
   return new Promise(resolve=>{
    if(failed)return resolve()
    requests.get(landing)?.resolve([])
    requests.set(landing,{start,end,resolve})
    plotNext()
   })
  },
  tile(tile){if(!failed)worker.postMessage({tile},[tile])},
  get failed(){return failed},
  get ready(){return !!whole},
  show(canvas,view,ratio,inking,moving=false){
   const {width,height,x,z,scale}=view
   const place=({canvas:c,view:q})=>{
    const k=scale/q.scale,u=width/2+(q.x-x)*scale-q.width*k/2,v=height/2+(q.z-z)*scale-q.height*k/2
    c.style.transform='translate3d('+u+'px,'+v+'px,0) scale('+k+')'
   }
   if(!whole)return
   const surface=sheet(canvas),opening=canvas.sheet!==whole||whole.canvas.parentNode!==surface
   if(opening){
    surface.prepend(whole.canvas)
    canvas.sheet=whole;canvas.lastScale=0
   }
   // Never present a large new bitmap on the frame that repaints the
   // labels. Keep the same canvas attached throughout the drag.
   if(waiting&&!moving&&(opening||!inking)){
    near=mount(near?.canvas||document.createElement('canvas'),waiting)
    waiting=null
   }
   if(near&&near.canvas.parentNode!==surface)whole.canvas.after(near.canvas)
   canvas.detail=near
   // During a gesture even a completed bitmap waits. The overview
   // underneath covers the water beyond the edge of the last sheet.
   if(!moving)prepare(view,ratio)
   if(canvas.lastX!==x||canvas.lastZ!==z||canvas.lastScale!==scale||canvas.lastWidth!==width||canvas.lastHeight!==height||canvas.placed!==near){
    canvas.lastX=x;canvas.lastZ=z;canvas.lastScale=scale;canvas.lastWidth=width;canvas.lastHeight=height;canvas.placed=near
    place(whole)
    if(near)place(near)
   }
  }
 }
}

// The printed names and their hit boxes travel together. Keep both sheets
// mounted. Replacing a canvas makes the browser check the whole HUD again
// when the ship labels ask for font metrics.
export function lettering(canvas){
 let page=document.createElement('canvas'),spare=document.createElement('canvas'),next
 const ships=document.createElement('canvas')
 page.className=spare.className=ships.className='chart-layer'
 spare.style.visibility='hidden'
 const surface=sheet(canvas)
 surface.append(ships,page,spare)
 let at,boxes=[],contacts=[],draw,moved=-Infinity
 function locate(list){
  for(const r of list){r.u=r.x;r.v=r.y;r.span=r.w}
 }
 function sail(view,ship){
  const c=ships.getContext('2d')
  c.setTransform(at.ratio,0,0,at.ratio,0,0)
  c.clearRect(0,0,at.width,at.height)
  draw(c,ship)
  locate(contacts)
  move(view)
 }
 function move(view,print=true){
  const k=view.scale/at.scale,x=view.width/2+(at.x-view.x)*view.scale-at.width*k/2,y=view.height/2+(at.z-view.z)*view.scale-at.height*k/2
  if(print)page.style.transform=ships.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')'
  for(const list of [boxes,contacts])for(const r of list){r.x=x+r.u*k;r.y=y+r.v*k;if(r.span)r.w=r.span*k}
 }
 return {
  // A gesture moves just the common parent. Even the hit boxes can
  // wait until someone picks a name or lets go.
  slide(view){
   if(!at||canvas.sheet?.canvas.parentNode!==surface)return false
   const k=view.scale/at.lastScale
   const x=view.width*(1-k)*.5+(at.lastX-view.x)*view.scale
   const y=view.height*(1-k)*.5+(at.lastZ-view.z)*view.scale
   surface.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')'
   return true
  },
  hit(view){move(view,false)},
  settle(view){
   surface.style.transform=''
   at.lastX=view.x;at.lastZ=view.z;at.lastScale=view.scale
   moved=-Infinity
   move(view)
  },
  reuse(view,now){
   if(!at)return false
   if(view.x!==at.lastX||view.z!==at.lastZ||view.scale!==at.lastScale){
    moved=now
    at.lastX=view.x;at.lastZ=view.z;at.lastScale=view.scale
    move(view)
   }
   return now-moved<120||view.scale===at.scale&&view.x===at.x&&view.z===at.z
  },
  moving(now){return now-moved<120},
  start(view,ratio){
   const [mx,my]=margin(view.width,view.height,ratio),width=view.width+mx*2,height=view.height+my*2
   next={...view,width,height,ratio,lastX:view.x,lastZ:view.z,lastScale:view.scale}
   // A new drag can interrupt the lettering. Keep the last complete
   // sheet under the hand until the new names and hit boxes are ready.
   const target=at?spare:page
   const w=Math.round(width*ratio),h=Math.round(height*ratio)
   if(w!==target.width||h!==target.height){target.width=w;target.height=h}
   target.style.width=width+'px';target.style.height=height+'px'
   // On first opening there is no previous ink to cover this one.
   // The very first badge must already line up with the coast.
   if(!at)target.style.transform='translate3d('+(-mx)+'px,'+(-my)+'px,0) scale(1)'
   const c=target.getContext('2d')
   c.setTransform(ratio,0,0,ratio,0,0)
   c.clearRect(0,0,width,height)
   return {c,mx,my}
  },
  sail,
  remove(){surface.remove();canvas.surface=null},
  finish(view,list,movers,traffic,ship){
   if(at){
    const old=page;page=spare;spare=old
   }
   at=next;moved=-Infinity
   if(page.width!==ships.width||page.height!==ships.height){
    ships.width=page.width;ships.height=page.height
   }
   ships.style.width=page.style.width;ships.style.height=page.style.height
   boxes=list;contacts=movers;draw=traffic
   locate(boxes)
   sail(view,ship)
   spare.style.visibility='hidden'
   page.style.visibility=''
  }
 }
}
