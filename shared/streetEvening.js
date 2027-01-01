// Last calls and shift changes on the same clock as the market.
// Keep partners together, and time a walk to finish at the homeward turn.
const {hypot,atan2,round,sin,cos}=Math
const capitals=new Set(['crown','elm','saint','salt','lamp','pine','kiln','drift'])
export const eveningTown=d=>capitals.has(d.port.id)
const children=new Set(['lad','lass','cub'])
const supper=new Set(['stew','lute','dice'])
const porch=new Set(['chat','hear','sit','lute','sweep'])
function lastCall(list){
 for(const [i,q] of list.entries()){
  if(children.has(q.as)||q.work||q.job==='porter')continue
  const roll=i*73%193,walk=(q.home?.length||0)/1.15
  if(q.kind==='walk'){
   if(q.off>2400)continue
   const partner=list[i-1]
   if(q.legs===partner?.legs){q.shift=partner.shift;q.off=partner.off;continue}
   q.off=(q.lane?1370+roll*.8:1520+roll*.75)-walk
   q.shift=-q.off
  }else if(q.kind==='rest'||q.kind==='scene'){
   if(supper.has(q.scene))q.off=1590+roll*.48
   else if(q.scene==='gossip'||q.scene==='fish'||q.scene==='fruit'||q.kind==='rest')q.off=1420+roll*.76
   else if(q.scene==='nets')q.off=1500+roll*.49
   else if(q.scene==='yard'&&porch.has(q.clip)&&q.off>1000)q.off=1370+roll*.75
  }
 }
}

// Work in local metres. A station belongs to one household and has an
// actual walk to the nearest front door, both before and after the shift.
export function* evening(d,{list,dress,path,doors,free,home}){
 if(!eveningTown(d))return
 lastCall(list)
 const crown=d.port.id==='crown',used=list.filter(q=>!q.lane&&q.x!=null)
 function* post(scene,as,clip,thing,x,z,fx,fz,on,off){
  let spot
  for(let i=0;i<48;i++){
   const r=.38*Math.sqrt(i),u=x+r*sin(i*2.4),v=z+r*cos(i*2.4),w=d.world(u,v)
   if(!free.at(round(u/.75),round(v/.75))||d.level(u,v)<.75||d.blocked(w.x,w.z))continue
   if(used.some(p=>hypot(u-p.x,v-p.z)<.92))continue
   spot={x:u,z:v};break
  }
  if(!spot)return
  const distance=p=>hypot(p.x-spot.x,p.z-spot.z)
  const door=doors.reduce((a,b)=>distance(a)<distance(b)?a:b,doors[0]||home)
  const route=yield* path(door,spot)
  if(!route)return
  const a=atan2(spot.x-fx,spot.z-fz),size=children.has(as)?.62+list.length%4*.045:.96+list.length%6*.016
  const q={kind:'scene',as,scene,clip,thing,...spot,a,on,off,door,home:route,size,look:dress(as)}
  if(!thing&&(clip==='chat'||clip==='hear'))q.exchange=list.length*6.8
  used.push(q);list.push(q)
 }
 if(crown){
  // A clerk takes petitions under the west arcade. Opposite, a lesson
  // on the arms above the gate. Leave the landing for the guard patrol.
  yield* post('petition','clerk','tally','books',-24,-93,-24,-90,80,1455)
  for(const [i,as] of ['merchant','goodwife','smith','elder','maid','docker'].entries())
   yield* post('petition',as,i%3?'hear':'chat',i===1?'handbasket':null,-24+i%2*1.2,-91.5+i*.82,-24,-93,137+i*44,1450-i*23)
  yield* post('lesson','elder','read','books',8,-93,8,-90,270,980)
  for(const [i,as] of ['lad','lass','cub','lass','lad'].entries())
   yield* post('lesson',as,i===3?'wave':'gaze',null,6.5+i%3*1.34,-91.4+Math.floor(i/3)*1.2,8,-93,276+2*i,952+3*i)
  for(const [i,x] of [-32,-19,-8,10,22,29].entries()){
   const z=-92+i%2
   yield* post('relief','guard','gaze',null,x,z,x,-85,50+i*12,1410+i*17)
   yield* post('relief','guard','gaze',i%2?'lantern':null,x+1.2,z+.3,x,-86,1403+i*17,2450+i*12)
  }
  yield* post('relief','clerk','read','books',-31,-89,-32,-92,1360,1515)
  yield* post('relief','guard','hear',null,-29,-89,-31,-89,1367,1509)
 }
 // Carry light along the unlit stretches between the square and the
 // two inns. Take a whole number of trips and end at the starting door.
 const lamps=crown?[[-30,-36,-30,-60],[30,-49,30,-24],[-3,-56,-3,-25],[3,-29,3,-63],[-10,-35,10,-46],[3,-18,-3,9]]:[[3,d.street,3,d.back],[-2,5,-2,d.street]]
 for(const [i,[x,z,u,v]] of lamps.entries()){
  const stop=(x,z)=>{const p=free.near(x,z,3);return p&&{x:p.i*.75,z:p.j*.75,a:atan2(x,z-d.street),act:'gaze'}}
  const a=stop(x,z),b=stop(u,v)
  if(!a||!b)continue
  const distance=p=>hypot(p.x-a.x,p.z-a.z),door=doors.reduce((a,b)=>distance(a)<distance(b)?a:b,doors[0]||home)
  const entry=yield* path(door,a),r=yield* path(a,b)
  if(!entry||!r||r.length<5||r.length>hypot(u-x,v-z)*1.8)continue
  const back={points:r.points.slice().reverse(),run:r.run.map(n=>r.length-n).reverse(),length:r.length}
  const speed=1.04+i*.041,walk=r.length/speed,stay=6+i,span=2*(walk+stay),on=1300+i*23
  const legs=[{at:a,r,from:0,walk,stay},{at:b,r:back,from:walk+stay,walk,stay}]
  const as=i%2?'guard':'sailor'
  list.push({kind:'walk',job:'round',thing:'lantern',as,look:dress(as),size:1,door,home:entry,legs,span,shift:-on,speed,side:0,on,off:on+round((2320-on)/span)*span})
 }
 // The last boats come in on one tide and go out on the next.
 const dock=crown?24:8,inn=d.lots.find(l=>l.use==='inn')
 for(const f of [-1,1]){
  const x=f*dock
  yield* post('landing','docker','lift',null,x-2,4.5,x-2,6,42,1475)
  yield* post('landing','clerk','tally','books',x-3,4,x-2,4.5,87,1492)
  yield* post('landing','deckhand','ahoy',null,x+2,5.7,x,10,130,1572)
  yield* post('tide','sailor','ahoy',null,x+1,5.6,x,11,1480,2375)
  yield* post('tide','docker','gaze','lantern',x,5,x+1,6,1500,2420)
  yield* post('tide','deckhand','mend',null,x-.8,5.7,x,6,2100,2510)
 }
 if(inn){
  const x=inn.x+sin(inn.a)*(inn.d/2+1.8),z=inn.z+cos(inn.a)*(inn.d/2+1.8)
  yield* post('last orders','sailor','cheer','tankard',x-2,z,x-1,z,1342,1830)
  yield* post('last orders','rover','hear',null,x-1,z,x-2,z,1330,1892)
  yield* post('bread','cook','lift',null,x+2,z,x+2,z-1,2000,2460)
  yield* post('bread','maid','sweep','broom',x+3,z,x+3,z-1,2110,2510)
 }
}
