import {stationStreet,seatStreet,streetCounters} from './stationStreet.js'
import {from,block,room} from '../plan.js'
import {cartPose,railCurve} from '../caves/rails.js'

const {sin,cos,atan2,hypot,PI}=Math
const origin={x:33410,z:-8681,a:-.19}
const axis={x:0,z:0,a:origin.a}
const at=(x,z)=>from(origin,x,z)
const turn=a=>[cos(a),sin(a)]
export function glasshouse(footprint){
 const lots=[],plots=[],marks=[],track=[]
 const part=(p,w,d,a=origin.a,tram=false)=>{
  const plot=footprint(p.x,p.z,hypot(w,d)/2+9)
  plot.clear.push({x:0,z:0,w:w+5,d:d+5,a})
  plot.shape.push({x:0,z:0,w:w+.6,d:d+.6,turn:turn(a),fall:tram?1.6:5})
  const b={...p,w,d,a,plot,id:tram?'crown.streetcar':'crown.station'}
  plots.push(plot);lots.push(b)
  return b
 }
 const ledge=part(origin,116,40)
 const open=()=>!ledge.plot.gone
 for(const x of [-114,-76,76,114,152,190]){
  const p=part(at(x,0),38,36)
  if(x===152)p.plot.floors.push({...from(axis,0,14),a:origin.a,w:38,d:9,y:0})
 }
 for(const side of [-1,1]){
  ledge.plot.floors.push({...from(axis,0,side*14.75),a:origin.a,w:114,d:10.5,y:0})
  for(let i=-6;i<=6;i++)if(side<0||i)ledge.plot.solids.push(block(axis,i*9.5,side*18.96,.37,.37,8))
 }
 for(let i=-6;i<=6;i++)ledge.plot.solids.push(block(axis,i*9.5,0,.37,.37,8))
 // A pedestrian bridge joins the two platforms without a level crossing.
 const bridge=5.72
 for(const side of [-1,1]){
  for(let i=1;i<=32;i++)ledge.plot.floors.push({...from(axis,31+(i-.5)*.34,side*15),a:origin.a,w:.342,d:3,y:i*bridge/32})
  ledge.plot.solids.push(block(axis,43.49,side*16.425,3.26,.11,1.08,bridge))
  for(const z of [-1.5,1.5])ledge.plot.solids.push(block(axis,36.45,side*15+z,10.9,.08,7))
  ledge.plot.solids.push(block(axis,43.49+side*1.56,0,.09,27,2,bridge))
 }
 ledge.plot.floors.push({...from(axis,43.49,0),w:3.24,d:33,a:origin.a,y:bridge})
 const office=part(at(0,26),40,12)
 const court=part(at(0,41),44,18)
 court.plot.floors.push({x:0,z:0,a:origin.a,w:44,d:18,y:0})
 for(const side of [-1,1]){
  for(const x of [6,19])court.plot.solids.push(block(axis,side*x,4,.34,.34,4))
  for(const z of [-2,3])court.plot.solids.push(block(axis,side*16,z,.91,3.4,1))
 }
 const walls=room({...axis,w:40,d:12,top:6,doors:[{side:'f',at:0,w:5},{side:'b',at:0,w:5}]})
 office.plot.solids.push(...walls.solids,block(axis,-10,0,9,1.41,1.15),block(axis,10,0,9,1.41,1.15))
 office.plot.floors.push(walls.floor)
 office.plot.shape.push(walls.cut)
 office.room={}
 marks.push({...from(axis,-10,26),label:'Parcels and lost property',id:'parcels',when:open,talk:{name:'Parcel clerk',nodes:{
  first:{text:'Mail goes by rail. People go by streetcar. The mayor went in a crate once, but he had a stamp.',choices:[
   {say:'Where is the streetcar?',to:'hill'},{say:'Buy a packed lunch',cost:{gold:2},give:{food:2}}]},
  hill:{text:'Take the footbridge to the north platform. The green car climbs Kite Hill.'}
 }}})
 const path=[]
 for(let i=0;i<=36;i++){
  const t=i*7.5
  path.push(at(-18-.57*t-42*sin(t*.011),-29-t))
  if(!i)continue
  const p=path[i-1],q=path[i],a=atan2(q.x-p.x,q.z-p.z)
  const b=part({x:(p.x+q.x)/2,z:(p.z+q.z)/2},8,hypot(q.x-p.x,q.z-p.z)+.08,a,true)
  b.q=ledge
  b.plot.floors.push({x:0,z:0,a,w:8,d:b.d,y:0})
  track.push(b)
 }
 const lane=part(at(-18,-26),5,12,origin.a,true)
 lane.q=ledge
 lane.plot.floors.push({x:0,z:0,a:origin.a,w:5,d:12,y:0})
 const street=stationStreet(origin,part,ledge,track,path)
 const counters=[...street.entries()].filter(([,b])=>b.trade||b.kiosk||b.stand&&b.kind!=='bags')
 const route=street.flatMap(b=>b.strips?.map(strip=>({...strip,plot:b.plot}))||[])
 route.sort((a,b)=>a.start.x-b.start.x)
 streetCounters(street,marks,origin,open)
 const publicHouse=street.find(b=>b.bay===47),light=street.find(b=>b.kiosk)
 const pub=from(publicHouse,0,publicHouse.d/2-publicHouse.walk+1)
 const tunes=['alehouse','lastcup']
 const band={x:pub.x-origin.x,z:pub.z-origin.z,r:39,v:.78,get night(){return open()&&!publicHouse.plot.gone?tunes:null}}
 const lamp=from(light,3,.51)
 const argument={id:'argument',label:'The last customer',x:lamp.x-origin.x,z:lamp.z-origin.z,when:(book,night)=>open()&&!light.plot.gone&&night,talk:{name:'The last customer',nodes:{
  first:{text:'Would you tell that lighthouse to quit winking at me? I’m a married man.',choices:[
   {say:'You winked first.',to:'firstBlink'},{say:'That’s a steady light.',to:'steady'}]},
  firstBlink:{text:'I was closing one eye to see which of the two was doing it.'},
  steady:{text:'Well, one of us is moving. Would you mind holding the square still?'}
 }}}
 marks.push(argument)
 const tram={id:'tram',run:48,pause:14,half:4.5,width:1.31,step:2.56}
 const train={id:'train',run:28,pause:19,half:19,width:1.68,step:4.8}
 const freight={id:'freight',run:33,pause:20,half:17,width:1.7}
 const rails={tram,train,freight}
 for(const line of [tram,train])for(const end of [0,1]){
  const label=line===tram?end?'Ride to Glasshouse Station':'Ride up Kite Hill':end?'Ride to Glasshouse Station':'Ride to East Yard'
  const m={id:line.id+end,label,line:line.id,end,reach:2.6,when:()=>open()&&(line!==tram||!track[0].plot.gone)}
  marks.push(m)
 }
 const site={id:'glasshouse',name:'Glasshouse Station',x:origin.x,z:origin.z,y:0,yaw:0,r:360,far:'A railway under glass',city:true,pinOnly:true,band,marks,kind:'Station',way:true,small:true,line:'Trains on the south side. Over the bridge for Kite Hill.'}
 return {id:site.id,name:site.name,...origin,r:370,revision:3,rails,bridge,ledge,office,court,lane,path,track,street,route,counters,publicHouse,light,argument,site,plots,marks,lots,quays:[],squares:[],gardens:[],walks:[],terrace:[]}
}

export function seatStation(s,ground){
 const {rails,track,path}=s
 const y=s.y=ground(s.x,s.z)+.12
 for(const b of s.lots)if(!b.q){
  b.y=b.plot.y=y
  b.plot.shape[0].y=y-.16
 }
 seatStreet(s,ground)
 s.site.band.y=s.publicHouse.y+1.43
 s.argument.y=s.light.y
 Object.assign(s.office.room,{y0:y-.1,y1:y+6.24})
 const pts=path.map(p=>[p.x,ground(p.x,p.z)+.08,p.z])
 for(const [i,b] of track.entries()){
  const h=pts[i][1],k=pts[i+1][1]
  Object.assign(b.plot.floors[0],{y:h,to:k})
  Object.assign(b.plot.shape[0],{y:(h+k)*.5-.11,slope:(k-h)/b.d})
 }
 const h=pts[0][1]+.045
 Object.assign(s.lane.plot.floors[0],{y:h,to:y})
 Object.assign(s.lane.plot.shape[0],{y:(h+y)/2-.17,slope:(y-h)/12})
 const pos=(x,z)=>{const p=at(x,z);return [p.x,y,p.z]}
 rails.tram.rail={id:'tram',path:pts}
 rails.train.rail={id:'train',path:[pos(0,7.15),pos(152,7.15)]}
 rails.freight.rail={id:'freight',path:[pos(39,-7.15),pos(-108,-7.15)]}
 for(const m of s.marks){
  if(!m.line){if(m.id==='parcels')m.y=y;continue}
  const line=rails[m.line],p=railPosition(line,m.end*(line.run+line.pause))
  const q=from({...p,a:-p.yaw},line.step,0)
  Object.assign(m,{x:q.x-s.x,z:q.z-s.z,y:p.y})
 }
}

const zero={x:0,y:0,z:0}
export function railPosition(line,time,state){
 const {id,rail,pause,run}=line
 const h=state?.[id],span=pause+run,t=(h?.held??time)-(h?.late||0)
 const phase=(t%(2*span)+2*span)%(2*span),end=phase>=span?1:0,dt=phase-end*span
 const u=Math.max(0,(dt-pause)/run),ease=u*u*(3-2*u)
 const len=railCurve(rail).len,margin=id==='tram'?6:0
 const s=margin+(len-2*margin)*(end?1-ease:ease)
 const p=cartPose(zero,rail,{carts:{[id]:{s}}})
 p.end=dt<pause?end:-1
 p.wait=pause-dt
 p.dir=end?-1:1
 return p
}
export function seatPassenger(q,p){
 const i=q.rail.seat
 const a=-p.yaw,side=i%2?-.78:.78
 const point=p.seats[i>>1]
 q.x=point.x+side*cos(a);q.z=point.z-side*sin(a);q.y=point.y+.06
}

// A friend riding opposite shares the same moving frame. Interpolating
// old footsteps here would trail the car by a whole network tick.
export function railCompanion(q,line,w){
 const p=railPosition(line,w.time,w.province.rail)
 const seat={...q,yaw:p.yaw+(q.rail.seat%2?1:-1)*PI/2}
 seatPassenger(seat,p)
 return seat
}
