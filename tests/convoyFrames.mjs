process.env.VITE_DIAG='1'
import {voyage,wait} from './harness.mjs'
import {vessel,supply} from '../shared/navy.js'
import {build} from '../server/flotilla.js'
const v=await voyage('convoy',({world,p,w})=>{
 w.time=680;p.shipless=false;p.travel=null;p.atYard=false
 for(let i=0;i<5;i++){
  const s=i?build(p,{hull:['','swift','heron','scow','schooner'][i],name:'Sail '+i},world.atlas.ports[0]):p.ship
  if(i)p.ships.push(s)
  else s.hull='brig'
  supply(s)
  Object.assign(s,{x:-17000+i%2*50,z:1500-i*39,active:true,anchor:true,grace:1e8,ambush:1e8,total:9000,yaw:0})
  if(i&&process.env.FOLLOW)Object.assign(s,{escort:p.id,signal:'Hold',officers:{captain:{name:'Bran',people:'human',level:1,xp:0}}})
 }
},{width:1280,height:720,quality:'low'})
try{
 await v.until(s=>s.mode==='nav'&&s.nav?.page==='helm')
 for(let i=0;i<5;i++)v.enemy({...vessel(-510-i,{x:-17050+i*27,z:1270,yaw:1.56},'brig'),active:true,anchor:false,name:'Hawk',testing:true})
 await wait(3000)
 console.log(await v.page.evaluate(async()=>{
  const times=[],start=performance.now()
  let last=start
  while(last-start<8000){
   await new Promise(requestAnimationFrame)
   const now=performance.now();times.push(now-last);last=now
  }
  times.sort((a,b)=>a-b)
  return {frames:times.length,mean:(last-start)/times.length,p95:times[Math.floor(times.length*.95)],enemies:kw.w.fleet.enemies.length}
 }))
 await v.snap(process.env.FOLLOW?'fight-after':'fight-before')
 console.log(v.errors)
}finally{await v.close()}
