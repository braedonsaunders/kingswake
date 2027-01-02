import {receive} from './workerInbox.js'
import {readCrags} from '../shared/crags.js'
import {decodeAtlas,decodeTiledAtlas} from '../shared/atlas.js'
import {decodeCountry} from '../shared/country.js'
import {traceGround} from './chartGround.js'
import {chartTiles} from './chartTiles.js'
import {routeTo} from './chartCourse.js'

// Keep the coarse sheet under every view. A new view supersedes the
// pending work, but keeps every finished square along the way.
let chart,tiles,ground,wanted,last,pending=false,overview=true
const whole={width:2560,height:1408,x:0,z:0,scale:.0112,ratio:1}
async function read(path){
 const response=await fetch(path)
 if(!response.ok)throw Error('Missing chart survey')
 return new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
}
function schedule(){
 if(!pending){
  pending=true
  setTimeout(paint,0)
 }
}
function paint(){
 pending=false
 const view=overview?whole:wanted
 if(!view||!ground)return
 const {width,height,x,z,scale,ratio}=view
 const dx=width/(2*scale),dz=height/(2*scale),a={x:x-dx,z:z-dz},b={x:x+dx,z:z+dz}
 const lay=tiles.plan(a,b,scale)
 if(tiles.busy){
  tiles.work(14)
  schedule()
  return
 }
 const page=new OffscreenCanvas(Math.ceil(width*ratio),Math.ceil(height*ratio))
 const c=page.getContext('2d',{alpha:false})
 c.scale(ratio,ratio)
 ground.draw(c,width,height,a,b,scale,ratio,lay)
 const image=page.transferToImageBitmap()
 postMessage({view,image,overview},[image])
 if(overview){overview=false;if(wanted)schedule()}
 else{last=view;wanted=null}
}
receive(async({data})=>{
 if(data.course){
  const {start,end,landing}=data.course
  try{postMessage({path:routeTo(chart,start,end,landing)})}
  catch{postMessage({path:null})}
  return
 }
 if(data.view){wanted=data.view;schedule();return}
 if(data.tile){
  // The production survey arrives in pieces. A square drawn before
  // its soundings arrived must not stay indistinct on the close chart.
  const [tx,ty]=chart.applyTile(data.tile,false)
  const touches=(x,z,r)=>chart.tilesFor(x,z,r+80).some(([i,j])=>i===tx&&j===ty)
  for(const [key,t]of tiles.tiles){
   const side=tiles.side(t.L)
   if(touches((t.i+.5)*side,(t.j+.5)*side,side/2))tiles.tiles.delete(key)
  }
  if(last&&!wanted&&touches(last.x,last.z,Math.max(last.width,last.height)/(2*last.scale))){wanted=last;schedule()}
  return
 }
 try{
  if(data.base)chart=decodeTiledAtlas(data.base)
  else{
   const [shore,land,laser,cuts]=await Promise.all(data.files.map(read))
   chart=decodeAtlas(shore,decodeCountry(land,null,laser))
   chart.country.addCrags(readCrags(cuts))
  }
  tiles=chartTiles(chart)
  const job=traceGround(chart)
  let step
  do{step=job.next()}while(!step.done)
  ground=step.value
  schedule()
 }catch{postMessage({failed:true})}
})
