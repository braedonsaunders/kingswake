import {monitorEventLoopDelay,PerformanceObserver} from 'node:perf_hooks'
import {BlockList,isIPv4} from 'node:net'

// Proxies are on the same network as the game. Never serve a forwarded request.
const cluster=new BlockList()
// Use the k3s pod range only inside Kubernetes. A standalone game
// listens for metrics on loopback unless given an explicit IPv4 CIDR.
const subnet=process.env.KINGSWAKE_CLUSTER??(process.env.KUBERNETES_SERVICE_HOST?'10.42.0.0/16':'')
const [net,bits]=subnet.split('/')
if(isIPv4(net)&&Number.isInteger(+bits)&&+bits>0&&+bits<=32)cluster.addSubnet(net,+bits)
export function local(req){
 const ip=req.socket.remoteAddress?.replace(/^::ffff:/,'')
 return !Object.keys(req.headers).some(k=>k==='forwarded'||k.startsWith('x-forwarded-')||k==='x-real-ip')&&
  (ip==='::1'||ip==='127.0.0.1'||isIPv4(ip)&&cluster.check(ip))
}
export function stats(list){
 const a=Array.from(list).sort((a,b)=>a-b)
 const at=p=>+(a[Math.ceil(a.length*p)-1]||0).toFixed(3)
 return {n:a.length,p50:at(.5),p95:at(.95),p99:at(.99),worst:at(1)}
}
function samples(n=600){
 const data=[]
 let i=0
 return {add(x){data[i++%n]=x},read:()=>stats(data)}
}
export function pace(profile){
 const span=profile?18000:600
 const tick=samples(span),sleep=samples(span),late=samples(span),gc=samples(span),parts=new Map(),rate=samples(60)
 let observer,delay,bytes=0,start,over50=0
 return {
  start(){
   start=performance.now()
   delay=monitorEventLoopDelay({resolution:10});delay.enable()
   observer=new PerformanceObserver(list=>{for(const e of list.getEntries())gc.add(e.duration)})
   observer.observe({entryTypes:['gc']})
  },
  stop(){delay.disable();observer.disconnect()},
  guard:run=>!profile?run:(name,fn)=>{
   const t=performance.now(),result=run(name,fn)
   if(!parts.has(name))parts.set(name,samples())
   parts.get(name).add(performance.now()-t)
   return result
  },
  sent(c){
   const n=c._socket.bytesWritten
   bytes+=n-(c.written??n);c.written=n
  },
  extra(start){
   const dt=performance.now()-start
   sleep.add(dt)
   if(dt>50)over50++
  },
  record(now,due){
   late.add(Math.max(0,now-due))
   const end=performance.now()
   tick.add(end-now)
   if(end-now>50)over50++
   if(end-start>=1000){rate.add(Math.round(bytes*1000/(end-start)));start=end;bytes=0}
  },
  read(people){
   const ms=n=>+(n/1e6).toFixed(3)
   const loop={n:delay.count,p50:ms(delay.percentile(50)),p95:ms(delay.percentile(95)),p99:ms(delay.percentile(99)),worst:ms(delay.max)}
   return {people,tick:tick.read(),sleep:sleep.read(),over50,late:late.read(),loop,gc:gc.read(),memory:process.memoryUsage(),bytesPerSecond:rate.read(),parts:Object.fromEntries(Array.from(parts,([k,v])=>[k,v.read()]))}
  }
 }
}
