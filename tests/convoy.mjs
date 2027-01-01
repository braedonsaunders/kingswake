// Time the same battle with five helms or with one helm and four captains.
import {World} from './sailors.js'
import {build} from '../server/flotilla.js'
import {tickNavy} from '../server/navy.js'
import {supply,vessel} from '../shared/navy.js'
const w=new World(),port=w.atlas.ports.find(s=>s.id==='elm')
console.log(port.name,port.x,port.z,port.yaw)
const lead=w.add('one','One'),ships=[],crew=process.argv.includes('--crew')
w.w.time=620
for(let i=0;i<5;i++){
 const hull=['brig','heron','swift','trader','schooner'][i]
 let s
 if(i&&crew){
  s=build(lead,{hull,name:hull},port);lead.ships.push(s)
  s.officers={captain:{name:'Bran',people:'human',level:1,xp:0}}
  s.escort=lead.id;s.signal='Attack'
 }else{
  const p=i?w.add('hand'+i,'Hand '+i):lead
  p.shipless=false;p.travel=null;p.atYard=false;s=p.ship;s.hull=hull
  w.helms.get(p.id).calm=0
 }
 supply(s)
 ships.push(s,vessel(-500-i,port,hull))
}
const times=[]
for(let i=0;i<2600;i++){
 if(i%100===0){
  w.w.fleet.enemies=ships.filter(o=>o.id<0)
  for(const [j,s] of ships.entries()){
   supply(s)
   Object.assign(s,{x:-17000+(j%2?120:0),z:1500+Math.floor(j/2)*55,active:true,anchor:false,yaw:0,sail:2,speed:6,canvas:.66,grace:1e9,ambush:1e9,total:9000,testing:true})
  }
 }
 w.w.time+=.1
 const at=performance.now()
 tickNavy(w)
 if(i>=600)times.push(performance.now()-at)
}
times.sort((a,b)=>a-b)
console.log('mean',times.reduce((a,b)=>a+b)/times.length,'median',times[1000],'p95',times[1900])
