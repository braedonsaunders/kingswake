// The compass needs its own small sheet. Both full-screen charts share
// the large one, including the last view on leaving one for the other.
export function chartPaper(survey){
 if(typeof Worker==='undefined'||typeof OffscreenCanvas==='undefined'||!OffscreenCanvas.prototype.transferToImageBitmap)return
 let worker
 try{worker=new Worker(new URL('./chartWorker.js',import.meta.url),{type:'module'})}catch{return}
 let whole,near,asked,failed=false,zoomed=0
 const stop=()=>{failed=true;worker.terminate();whole=near=null}
 worker.onerror=stop
 worker.onmessage=({data})=>{
  if(data.failed)return stop()
  const canvas=document.createElement('canvas'),{image,view}=data
  canvas.width=image.width;canvas.height=image.height
  const bitmap=canvas.getContext('bitmaprenderer')
  if(bitmap)bitmap.transferFromImageBitmap(image)
  else{canvas.getContext('2d').drawImage(image,0,0);image.close()}
  canvas.className='chart-layer'
  canvas.style.width=view.width+'px';canvas.style.height=view.height+'px'
  if(data.overview)whole={canvas,view}
  else near={canvas,view}
 }
 worker.postMessage(survey)
 return {
  tile(tile){if(!failed)worker.postMessage({tile},[tile])},
  get failed(){return failed},
  get ready(){return !!whole},
  show(canvas,view,ratio){
   const {width,height,x,z,scale}=view
   const place=({canvas:c,view:q})=>{
    const k=scale/q.scale,u=width/2+(q.x-x)*scale-q.width*k/2,v=height/2+(q.z-z)*scale-q.height*k/2
    c.style.transform='translate3d('+u+'px,'+v+'px,0) scale('+k+')'
   }
   if(!whole)return
   if(canvas.sheet!==whole||whole.canvas.parentNode!==canvas.parentNode){
    canvas.before(whole.canvas)
    canvas.sheet=whole;canvas.lastScale=0
   }
   if(near&&(canvas.detail!==near||near.canvas.parentNode!==canvas.parentNode)){
    canvas.detail?.canvas.remove()
    whole.canvas.after(near.canvas)
    canvas.detail=near
   }
   // The continuous wheel can report hundreds of slightly different
   // scales. Finish useful intermediate sheets and always do the last one.
   const now=performance.now()
   if(canvas.lastScale!==scale)zoomed=now
   if(!asked||asked.width!==width||asked.height!==height||asked.ratio!==ratio||
    Math.abs(asked.x-x)*scale>width*.12||Math.abs(asked.z-z)*scale>height*.12||
    asked.scale!==scale&&(now-zoomed>90||Math.abs(Math.log(scale/asked.scale))>.26)){
    asked={width,height,x,z,scale,ratio}
    worker.postMessage({view:{...asked,width:Math.ceil(width*1.4),height:Math.ceil(height*1.4)}})
   }
   if(canvas.lastX!==x||canvas.lastZ!==z||canvas.lastScale!==scale||canvas.lastWidth!==width||canvas.lastHeight!==height||canvas.placed!==near){
    canvas.lastX=x;canvas.lastZ=z;canvas.lastScale=scale;canvas.lastWidth=width;canvas.lastHeight=height;canvas.placed=near
    place(whole)
    if(near)place(near)
   }
  }
 }
}

// The printed names and their hit boxes travel together. Keep spare paper
// outside the glass, so a drag only changes one compositor transform.
export function lettering(canvas){
 const page=document.createElement('canvas')
 page.className='chart-layer'
 const ships=document.createElement('canvas')
 ships.className='chart-layer'
 canvas.after(ships,page)
 let at,boxes=[],contacts=[],draw,moved=0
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
 function move(view){
  const k=view.scale/at.scale,x=view.width/2+(at.x-view.x)*view.scale-at.width*k/2,y=view.height/2+(at.z-view.z)*view.scale-at.height*k/2
  page.style.transform=ships.style.transform='translate3d('+x+'px,'+y+'px,0) scale('+k+')'
  for(const list of [boxes,contacts])for(const r of list){r.x=x+r.u*k;r.y=y+r.v*k;if(r.span)r.w=r.span*k}
 }
 return {
  // The last small shift or turn of the wheel is always inked at
  // the exact screen resolution once the hand comes to rest.
  reuse(view,now){
   if(!at)return false
   const k=view.scale/at.scale,dx=Math.abs(view.x-at.x)*view.scale,dy=Math.abs(view.z-at.z)*view.scale
   if(k===1&&!dx&&!dy){if(moved){move(view);moved=0}return true}
   if(view.x!==at.lastX||view.z!==at.lastZ||view.scale!==at.lastScale){
    moved=now
    at.lastX=view.x;at.lastZ=view.z;at.lastScale=view.scale
    move(view)
   }
   return now-moved<125&&k>.72&&k<1.48&&dx<view.width*.24&&dy<view.height*.24
  },
  start(view,ratio){
   const mx=Math.round(view.width*.23),my=Math.round(view.height*.23),width=view.width+mx*2,height=view.height+my*2
   at={...view,width,height,ratio};moved=0
   const w=Math.round(width*ratio),h=Math.round(height*ratio)
   if(w!==page.width||h!==page.height){
    for(const target of [page,ships]){
     target.width=w;target.height=h
     target.style.width=width+'px';target.style.height=height+'px'
    }
   }
   const c=page.getContext('2d')
   c.setTransform(ratio,0,0,ratio,0,0)
   c.clearRect(0,0,width,height)
   return {c,mx,my}
  },
  sail,
  remove(){page.remove();ships.remove()},
  finish(view,list,movers,traffic,ship){
   boxes=list;contacts=movers;draw=traffic
   locate(boxes)
   sail(view,ship)
  }
 }
}
