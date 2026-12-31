import {openStores} from './stores.js'
import {bellows,seatFork} from './fork.js'
import {glasshouse,seatStation} from './station.js'
import {governmentDock,seatDock} from './corvenne.js'
import {publicRoom} from './civic.js'
import {belfry,ferry} from './clapper.js'
import {cityPreview,roadHeight,northQuay,landing,yards} from './waterfront.js'
import {layout,deux} from './plan.js'
import {from,block,room} from '../plan.js'
import {counter} from './counters.js'

const {cos,sin,hypot,max,ceil}=Math

// Only the whole city goes in the gazetteer. A footprint is a small site
// in the ground index so a footstep never tests a streetful of walls.
function footprint(x,z,r){
 return {x,z,r,y:0,c:1,n:0,plot:true,shape:[],clear:[],floors:[],solids:[]}
}
function plan(def){
 const {id,name,x,z}=def,{streets,lots,squares}=layout(def)
 const plots=[],marks=[],dirt=[]
 const quays=def.quays||[]
 // Put the map pin on the market, clear of the through road.
 const pin=squares[0]
 for(const q of quays){
  const p=footprint(x+q.x,z+q.z,hypot(q.w,q.d)/2+55)
  q.plot=p
  q.id=id+'.quay'+plots.length
  q.wall={x:p.x,z:p.z,a:-q.a,w:q.w/2,d:q.d/2,material:'pier'}
  p.clear.push({x:-q.dx*16,z:-q.dz*16,a:q.a,w:q.w+12,d:53})
  p.floors.push({x:0,z:0,a:q.a,w:q.w,d:q.d,y:q.y})
  if(q.x>-181&&q.x<-20&&q.z<0&&!q.timber){
   const at=from(q,q.w*.19,4.46)
   q.boat={x:x+at.x,z:z+at.z,w:3.35,d:1.04,a:-q.a,material:'pier'}
  }
  const l=id==='deux'&&landing(q,plots.length)
  if(l){
   const o={x:0,z:0,a:q.a+(q.dz<0?Math.PI:0)}
   const at=from(o,l.x,l.z)
   q.landing=l
   l.wall={x:p.x+at.x,z:p.z+at.z,w:l.w/2,d:l.d/2,a:-q.a,material:'pier'}
   for(const t of l.steps)p.floors.push({...from(o,l.x,t.z),a:o.a,w:t.w,d:t.d,y:t.y})
  }
  // Bring the back of the quay up to the walk. End the fill inside the
  // stone face, before it could change a sounding in the channel.
  if(!q.timber)p.shape.push({x:-q.dx*3,z:-q.dz*3,a:q.a,w:q.w,d:1.4,turn:[cos(q.a),sin(q.a)],fall:4.8,y:q.y-.055})
  plots.push(p)
 }
 if(id==='deux')ferry(quays,pin,marks)
 if(def.bridge){
  const {x:u,north,south,deck}=def.bridge
  const p=footprint(x+u,z+(north+south)/2,(south-north)/2+20)
  p.clear.push({x:0,z:0,w:11,d:south-north+38})
  for(const side of [-1,1]){
   const at=side*(south-north)/2
   const n=side<0?32:18
   let z=at
   for(let i=0;i<n;i++){
    const d=i===n/2?2.28:.39
    p.floors.push({x:0,z:z+side*d/2,w:3.4,d,y:deck-i*.18})
    z+=side*d
   }
  }
  for(const step of p.floors)p.solids.push({...step,y:-.3,top:step.y})
  def.bridge.steps=p.floors
  plots.push(p)
 }
 // The rock rises five metres under the cloth shop. Cut back the hump
 // and let the walk fall gently towards the coping between shop doors.
 const terrace=id==='deux'?northQuay():[]
 for(const t of terrace){
  const p=footprint(x+t.x,z,48)
  t.plot=p;t.id=id+'.walk'+t.index
  p.clear.push({x:0,z:-20,w:t.w,d:29})
  p.shape.push({x:0,z:-25.4,w:t.w,d:13.4,fall:2.6,y:roadHeight(t.x)-.05})
  p.shape.push({x:0,z:-20.6,w:t.w+.15,d:6,fall:2.2,y:2.31})
  p.shape.push({x:0,z:(t.end-17.4)/2,w:t.w+.15,d:17.4+t.end,fall:1.1,y:1.29})
  p.floors.push({x:0,z:-19,w:t.w,d:2,y:2.5})
  for(let j=0;j<5;j++)p.floors.push({x:0,z:-18+(j+.5)*.4,w:t.w,d:.4,y:2.5-.2*j})
  p.floors.push({x:0,z:(t.end+t.z)/2,w:t.w,d:t.end-t.z,y:1.5})
  plots.push(p)
 }
 // Broad steps keep a clear exit for the ferry between the walled gardens.
 const walks=[]
 if(id==='deux')for(const u of [-166,-131,-85,-32,36,88]){
  const q=quays.find(q=>q.dz<0&&Math.abs(q.x-u)<=cos(q.a)*q.w/2)
  const road=streets.slice(33,42).find(r=>r.u>x+u)
  const low=q.z-Math.tan(q.a)*(u-q.x)+1.32
  const high=road.z-z-Math.tan(road.a)*(x+u-road.x)-3.36
  const d=high-low,w=q.ferry?7:4.32
  const plot=footprint(x+u,z+(high+low)/2,d/2+9)
  plot.clear.push({x:0,z:0,w:w+4,d})
  plot.shape.push({x:0,z:0,w:w+.14,d,fall:1.18})
  walks.push({id:id+'.steps'+walks.length,plot,low,high,q,w,d,x:u})
  plots.push(plot)
 }
 const gardens=[]
 if(id==='deux')for(const [u,v,w,d] of yards){
  const plot=footprint(x+u,z+v,hypot(w,d)/2+4)
  const shed=gardens.length%2===0
  plot.clear.push({x:0,z:0,w:w+2,d:d+2})
  plot.shape.push({x:0,z:0,w:w-.6,d:d-1.6,fall:.7})
  plot.floors.push({x:0,z:-.47,w,d:d+.94,y:0})
  if(d>=13)plot.solids.push({x:w*.31,z:-d*.2,w:4.21,d:3.36,y:0,top:1.17})
  if(shed)plot.solids.push({x:-w*.29,z:0,w:5,d:4,y:0,top:3.9})
  gardens.push({id:id+'.garden'+gardens.length,plot,x:u,z:v,w,d,shed})
  plots.push(plot)
 }
 let r=0
 for(const b of lots){
  b.id=id+'.'+b.street+'-'+b.k
  const plot=footprint(b.x,b.z,hypot(b.w,b.d)/2+3),o={x:0,z:0,a:b.a,w:b.w,d:b.d}
  b.plot=plot
  // A wide pine crown can reach through the back wall and over a desk.
  const verge=b.landmark?12:3
  plot.clear.push({...o,w:b.w+verge,d:b.d+verge})
  if(b.landmark)plot.r=hypot(b.w+verge,b.d+verge)/2
  plot.shape.push({...o,w:b.w+.35,d:b.d+.35,turn:[cos(b.a),sin(b.a)],fall:1.65})
  if(id==='deux')publicRoom(b,pin,marks)
  const desk=counter(def,b)
  if(desk){
   const walls=room({...o,top:3.65,t:.3,doors:[{side:'f',at:0,w:1.95}]})
   plot.solids.push(...walls.solids,block(o,0,0,b.w*.53,.85,1.05))
   plot.floors.push(walls.floor)
   // Leave room under the back boards for the coarser ground triangles
   // climbing the bank. The door sill keeps its surveyed height.
   plot.shape.push({...o,x:-sin(b.a),z:-cos(b.a),d:b.d+.9,turn:[cos(b.a),sin(b.a)],mode:'cut',fall:1.35})
   b.room={...walls.dark,x:b.x-x,z:b.z-z}
   b.mark={id:b.street+'-'+b.k,x:b.x-pin.x,z:b.z-pin.z,talk:desk,label:desk.name,reach:2.2,when:()=>!plot.gone}
   marks.push(b.mark)
  }else if(!b.civic)plot.solids.push(block(o,0,0,b.w,b.d,b.h+1,-1))
  if(b.landmark==='church'&&id==='deux')belfry(b,pin,marks)
  plots.push(plot)
  r=max(r,hypot(b.x-x,b.z-z)+16)
 }
 for(const [index,q] of squares.entries()){
  const plot=footprint(q.x,q.z,hypot(q.w,q.d)/2+3)
  q.plot=plot;q.id=id+'.square'+index
  plot.clear.push({x:0,z:0,w:q.w+3,d:q.d+3})
  if(q.ward===0)plot.solids.push({x:0,z:0,r:1.54,y:-5,top:12})
  q.trees=[];q.stalls=[]
  if(q.ward===4||q.ward===0){
   for(const x of [-19,19])for(const z of [-15,-6,6,15]){
    q.trees.push({x,z})
    plot.solids.push({x,z,r:.54,y:-5,top:18})
   }
   q.bus={x:23,z:0}
   q.team=[-.66,.66].map(u=>({x:q.bus.x+u,z:-6.14}))
   for(const horse of q.team)plot.solids.push({...horse,w:.94,d:3.03,y:-5,top:18})
   plot.solids.push({...q.bus,w:2.24,d:7.58,y:-5,top:18})
  }
  if(q.ward===4){
   q.rostrum={x:0,z:5.5,w:1.45,d:1.21}
   plot.solids.push({...q.rostrum,y:-5,top:18,talkOver:true})
  }
  if(q.ward===4)for(const x of [-7,7])for(const z of [-12,-4,4,12]){
   q.stalls.push({x,z})
   plot.solids.push({x,z,w:2.2,d:4.1,y:-5,top:18,talkOver:true})
   for(const side of [-1,1])plot.solids.push({x:x-Math.sign(x)*.27,z:z+side*2.48,w:1.84,d:.56,y:-5,top:18})
  }
  plots.push(plot)
 }
 for(const s of streets){
  if([20,21,48,85].includes(s.index)&&id==='deux'){
   const {x,z,w,d,a}=s.path,p=footprint(x,z,w/2+6)
   s.walk={x:0,z:0,w:w+1,d:d+.6,a,y:1.54}
   p.floors.push(s.walk)
   plots.push(p)
  }
  dirt.push([s.x-pin.x,s.z-pin.z,s.u-pin.x,s.v-pin.z,s.width])
  const n=ceil(s.length/48),step=s.length/n
  for(let i=0;i<n;i++){
   const p=from(s,(i+.5)*step,0),plot=footprint(p.x,p.z,step/2+8)
   plot.clear.push({x:0,z:0,a:s.a,w:step+2,d:s.width*2+4})
   plots.push(plot)
  }
 }
 // An empty side yard may blend into the next one. A standing floor
 // always wins over the neighbour's verge.
 plots.sort((a,b)=>+!!a.floors.length-+!!b.floors.length)
 const site={id,name,x:pin.x,z:pin.z,y:0,yaw:0,r:max(...marks.map(m=>hypot(m.x,m.z)))+5,far:'A city on two banks',city:true,dirt,marks,kind:'City',way:true,small:true,line:def.text}
 return {id,name,x,z,r,revision:1,city:def,wharf:def.wharf||null,coachStop:def.coachStop||null,site,streets,lots,squares,quays,terrace,walks,gardens,plots,marks}
}
export const cities=cityPreview?[plan(deux),governmentDock(footprint),glasshouse(footprint),bellows(footprint)]:[]
for(const s of cities)openStores(s)
export function cityShopsAt(x,z){
 for(const s of cities)if(s.stores&&Math.abs(x-s.x)<s.r&&Math.abs(z-s.z)<s.r){
  for(const l of s.stores.shops)if(!l.plot.gone&&Math.abs(x-s.x-l.x)<14&&Math.abs(z-s.z-l.z)<14)return s.stores
 }
}
export const railway=cities.find(c=>c.rails)?.rails
export function seatCities(ground,changed){
 for(const city of cities)if(!changed||changed(city)){
  if(city.fork){seatFork(city,ground);continue}
  if(city.rails){seatStation(city,ground);continue}
  if(city.house){seatDock(city,ground);continue}
  for(const {plot:p,d} of city.gardens){
   p.y=max(1.78,ground(p.x,p.z+d*.38))
   p.shape[0].y=p.y-.1
  }
  for(const t of city.walks){
   const {plot:p,high,w,d}=t,y=ground(p.x,city.z+high),rise=y-1.5
   const n=max(3,ceil(rise/.18)+1)
   Object.assign(p.shape[0],{slope:rise/d,y:1.5+rise*.5-.19})
   p.floors.length=0
   for(let j=0;j<n;j++)p.floors.push({x:0,z:d*((j+.5)/n-.5),w,d:d/n,y:1.5+rise*j/(n-1)})
  }
  for(const b of city.lots){
   const y=b.mark&&b.street<=25&&city.id==='deux'?roadHeight(b.f.x-city.x)+.08:ground(b.f.x,b.f.z)+.1
   b.y=b.plot.y=y
   b.plot.shape[0].y=y-.095
   if(b.desk){
    b.desk.y=y
    b.room.y0=y-.2;b.room.y1=y+b.civic.top
   }
   if(b.suite){
    const {up,down,lower,upper,bed}=b.suite
    lower.y=up.y=y
    upper.y=down.y=bed.y=y+b.suite.y
   }
   if(b.tower){
    const {up,down,bell,top,bottom}=b.tower
    up.y=bottom.y=y
    down.y=bell.y=top.y=y+b.h+15
   }
   if(b.store)b.plot.shape[1].y=y-.45
   if(b.mark){
    b.plot.shape[1].y=y-.45
    b.mark.y=y
    b.room.y0=y-.15;b.room.y1=y+3.65
   }
  }
 }
}
// The lake book remembers an old claim even after its owner takes it down.
export function leavePlots(ids){
 const leave=new Set(ids)
 for(const s of cities)for(const b of [...s.lots,...s.quays,...s.terrace,...s.squares,...s.walks,...s.gardens])b.plot.gone=leave.has(b.id)||!!b.q?.plot.gone
}
