// Use the real clock, scout, writer, sockets and state updates. Samples
// come from the server, so driver memory is excluded.
import {setTimeout as wait} from 'node:timers/promises'
import {lake} from './gamesServer.js'
let close
const {enter,metrics}=await lake({after:f=>close=f})
const crew=[],games=[]
try{
 const accounts=await Promise.all(['Rowan','Iris'].map(name=>enter({name})))
 for(const point of ['main','january','ice','borrower']){
  const id=point==='main'?point:(await accounts[0].games({op:'create',point,name:point,public:true})).id
  games.push(id)
  for(const a of accounts){
   const c=await a.back(id)
   if(c.welcome.type!=='welcome')throw Error('Join failed')
   const p=c.welcome.players.find(p=>p.id===c.welcome.id)
   crew.push({send:c.send,q:p.travel})
  }
  if(games.length===3)continue
  for(let i=0;i<200;i++){
   for(const {q,send} of crew)send({type:'expedition',op:'move',x:q.x+(i%2?.08:0),z:q.z,yaw:i/20,pitch:0,tool:i%2?'axe':'hands'})
   await wait(100)
  }
  const meters=await metrics()
  const {rss,heapUsed}=meters.main.memory
  console.log(JSON.stringify({games:games.length,rssMB:Math.round(rss/1e6),heapMB:Math.round(heapUsed/1e6),
   times:games.map(id=>{const {people,tick,late}=meters[id];return {people,tick,late95:late.p95}})}))
 }
}finally{await close()}
