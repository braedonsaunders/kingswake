// Towns where one crew can unload the morning boat. Keep the street roll
// and its keys. The same families come out in turns over the course of a day.
export const smallTown=d=>['veil','white','cairn'].includes(d.port.id)
const young=new Set(['lad','cub','lass'])
const supper=new Set(['stew','dice','lute'])
const {min,max,floor}=Math
function watch(q,start,end){
 const span=q.span
 // Meet the first stop going both ways, with no jump on the last leg.
 q.on=start;q.off=start+max(1,floor((end-start)/span))*span;q.shift=-start
 q.roundTrip=true
}
// Leave the crates at the lifting spots and the carts on their own paths.
const cargo={veil:['basket','rushes','pail'],white:['fish','pail','fish'],cairn:['log','timber','sack']}
function shifts(id,list){
 let lane=0,pass=0,load=0
 const turns=[[-105,192],[213,468],[490,710],[760,955],[1010,1285]]
 for(const [i,q] of list.entries()){
  const n=i*71%101,walk=(q.home?.length||0)/1.15
  if(q.kind==='walk'&&q.off>2400||q.kind==='lamps'||q.kind==='call'||q.delivery)continue
  if(q.job==='porter'&&q.load!=='crate'&&q.load!=='barrow'){
   const goods=cargo[id]
   q.load=goods[load++%goods.length]
  }
  if(q.job==='pair'&&q.legs===list[i-1]?.legs){
   const {on,off,shift,roundTrip}=list[i-1]
   Object.assign(q,{on,off,shift,roundTrip});continue
  }
  if(q.lane){
   const [start,end]=turns[lane++%turns.length]
   if(q.kind==='walk')watch(q,start+n*.6,min(end+n*.45,1340))
   else if(q.kind==='scene'){
    q.on=start+n*.5;q.off=min(end+n*.6,young.has(q.as)?1300-walk:1420-walk)
   }
  }else if(q.kind==='walk'&&q.home){
   const turn=pass++%4
   watch(q,[-75,310,640,977][turn]+n*.7,[350,685,984,q.job==='porter'?1380:1540][turn]-walk)
  }else if(q.kind==='scene'){
   if(young.has(q.as))continue
   if(supper.has(q.scene))q.off=(id==='white'?1410:id==='veil'?1390:1460)+n*.86-walk
   else if(q.scene==='fruit'||q.scene==='fish'){
    if(id==='veil'){
     // Cool hours for the catch, late boats for the fruit and rushes.
     if(q.z< -50)q.off=680+n
     else{q.on=q.scene==='fruit'?724+n:40+n;q.off=1465+n*.64-walk}
    }else if(q.z< -45)q.on=743+n
    else if(q.scene==='fish')q.off=848+n
   }else if(q.scene==='crier')q.off=640+n
   else if(q.scene==='gossip'){q.on=310+n;q.off=827+n}
   else if(q.scene==='nets'||q.scene==='porters')q.off=690+n
   else if(id==='cairn'&&q.scene==='grinder')q.off=1450+n*.5
  }else if(q.kind==='rest'){q.on=280+n;q.off=780+n}
  else if(q.kind==='angler'&&i%2)q.off=min(q.off,663+n)
 }
}

export function* smallHours(d,list,post){
 const id=d.port.id
 shifts(id,list)
 if(id==='veil'){
  // The quay fish table opens to the late boats. Stand on the free
  // side of the existing catch, with customers facing the seller.
  const seller=list.find(q=>q.scene==='fish'&&q.z>0&&q.as==='crone')
  if(seller){
   const {x,z}=seller
   for(const [i,as] of ['maid','rover','elder','merchant','goodwife','deckhand'].entries())
    yield* post('rush market',as,['browse','hear','count','tally','chat','wave'][i],['handbasket','lantern','books','books',null,'handbasket'][i],x-2+i*.96,z+2.15+i%2,x,z,1280+i*17,1540+i*8)
  }
 }else if(id==='white'){
  // Sing towards the water in two answering rows. Leave the landing
  // clear between the little boats and the packet.
  for(const [i,as] of ['elder','maid','clerk','deckhand','sailor','crone','rover','goodwife'].entries()){
   const x=-14.5+i*1.17
   const q=yield* post('choir',as,'sing',null,x,6.6-.06*(i-3.5)**2-i%2*.94,-10,12,1292+i*11,1518+i*7)
   if(q){q.verse=i%2;q.people='gral'}
  }
  for(const f of [-1,1])yield* post('shore light','sailor','gaze','lantern',-10+f*5.4,6.3,-10,6,1312+f*9,1610+f*8)
 }else if(id==='cairn'){
  // Outgoing hands sign the book while the next crew comes up from
  // the pier. Keep both sides of the steps open.
  const wheel=list.find(q=>q.scene==='grinder'&&!q.lane)
  if(wheel){
   const {x,z}=wheel
   yield* post('pay book','clerk','tally','books',x-2,z+2,x,z,1190,1530)
   for(const [i,as] of ['smith','docker','sailor','smith'].entries())
    yield* post('pay book',as,'gaze',i%2?'lantern':null,x-3+i*1.24,z+3.4,x-2,z+2,1340+i*19,1480+i*14)
  }
 }
 const routes={
  veil:[[0,17,3,4],[1,-30,4,3]],
  white:[[-19,4,-14,5],[1,16,-6,4]],
  cairn:[[-2,8,-2,-40],[2,-42,2,5],[-2,-40,-2,9],[1,12,2,-38]]
 }
 return routes[id]
}
