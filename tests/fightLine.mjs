// A slow line both ways: every packet waits half the round trip and a little
// more, and none overtakes another. Set line.rtt and line.jitter in ms.
import net from 'node:net'

export function fightLine(){
 const line={rtt:0,jitter:0},open=new Set()
 let server
 function carry(from,to){
  const queue=[]
  let last=0,timer
  const drain=()=>{
   timer=0
   while(queue.length&&queue[0].at<=performance.now()){
    const {d}=queue.shift()
    if(d===null)to.end();else if(to.writable)to.write(d)
   }
   if(queue.length)timer=setTimeout(drain,queue[0].at-performance.now())
  }
  const take=d=>{
   last=Math.max(last,performance.now()+line.rtt/2+Math.random()*line.jitter)
   queue.push({at:last,d})
   if(!timer)drain()
  }
  from.on('data',take);from.on('end',()=>take(null));from.on('error',()=>to.destroy())
  from.on('close',()=>open.delete(from))
 }
 line.via=port=>new Promise(done=>{
  server=net.createServer(c=>{
   const s=net.connect(port,'127.0.0.1');open.add(c);open.add(s)
   carry(c,s);carry(s,c)
  })
  server.listen(0,'127.0.0.1',()=>done(server.address().port))
 })
 line.close=()=>{for(const s of open)s.destroy();server?.close()}
 return line
}
