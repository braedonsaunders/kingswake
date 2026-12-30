import {from} from '../plan.js'

// Families keep the same pace. Leave a clear lane past the awnings
// and a little room for the last person to turn round.
const routes=[
 [-15,-9,-4,4,9,15],
 [-15,-12.71,-5.36,-3.84,3.94,5.41,12.91,15]
]
const shoppers=['sailor','goodwife','maid','captain']
const parcels=[['books','handbasket','bucket'],['handbasket','bucket','sack']]

export function promenade(q,time,night,place){
 const market=+(q.ward===4),lines=routes[market]
 for(let i=0;i<(night?1:lines.length);i++){
  const u=i*71+q.ward*675,t=time*(1.08+i%4*.097)+u,d=(t%60+60)%60
  const x=(d<30?d:60-d)-15
  for(let j=0;j<(i%2?2:3);j++){
   const p=from(q,x+(j===2?-1.14:j*.22),lines[i]+(j===2?.1:j-.46))
   place(u+3000+j,p,d<30?-Math.PI/2:Math.PI/2,shoppers[(i+j)%4],night?'lantern':parcels[market][j])
  }
 }
}
