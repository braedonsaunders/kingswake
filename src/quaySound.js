// The clock which moves each load also tells us when it touches down.
// Don't replay a whole shift on approach, waking up or changing the watch.
export function slingSound(period,beats){
 let last
 return (sound,t,at)=>{
  const from=last
  last=t
  if(t==null||!sound?.ear||from==null||t<=from||t-from>1)return
  for(const [mark,k,v] of beats){
   if(Math.floor((from-mark)/period)===Math.floor((t-mark)/period))continue
   const q=at()
   if(Math.hypot(q.x-sound.ear.x,q.z-sound.ear.z)<56)
    sound.emit(k,{at:q,v:v*(sound.talking?.4:1),r:56})
  }
 }
}

const squares=new WeakMap()
export function powderSquare(town){
 let square=squares.get(town)
 if(!square){
  const stalls=town.lots.filter(o=>o.type==='stall')
  const middle=k=>stalls.reduce((s,p)=>s+p[k],0)/stalls.length
  const wheels=town.lots.filter(o=>o.use==='mill').map(p=>({
   ...town.world(p.x,p.z+p.d/2+3.25),y:p.y+1.26,r:48
  }))
  const tower=town.lots.find(o=>o.type==='tower'&&o.z===-15)
  square={market:{...town.world(middle('x'),middle('z')),y:middle('y')+1.2},
   bell:{...town.world(tower.x,tower.z),y:tower.y+tower.h+tower.rad*1.11+.53},wheels}
  squares.set(town,square)
 }
 return square
}
