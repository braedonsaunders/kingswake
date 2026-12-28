// Sample each port for one lake day, including the local people at counters.
// STEP=.05 tests consecutive frames on the same walk. CROWD=1 includes
// the independent stream of extras and weather-driven shelter.
import * as T from 'three'
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {attend} from '../shared/attend.js'
import {actor} from '../src/portsCitizens.js'
import {makeBustle} from '../src/bustle.js'
import {makeShelter} from '../src/shelter.js'
const chart=loadAtlas(),step=+(process.env.STEP||1),end=+(process.env.END||2400),start=+(process.env.START||0)
for(const id of (process.env.TOWNS||'west,cairn,bell').split(',')){
 const d=district(chart,chart.ports.find(p=>p.id===id)),people=[],vendors=d.lots.filter(p=>p.type==='stall').sort((a,b)=>Number(b.local)-Number(a.local)).slice(0,2)
 const berth=d.piers.find(p=>p.x&&p.y===p.end)
 if(berth)vendors.unshift({angler:true,x:berth.x+.79*Math.sign(berth.x),z:berth.front-.58,y:berth.y,a:Math.PI})
 const inn=d.lots.find(p=>p.room)
 if(inn){
  vendors.push({x:inn.x+inn.room.bar.x,y:inn.y,z:inn.z-1.243,a:0,host:true})
  const {table}=inn.room
  for(const s of table.w>2.81?[-1,1]:[-1])vendors.push({guest:true,x:inn.x+table.x+s*table.w*.16,z:inn.z+table.z+s*.904,y:inn.y,a:s<0?Math.PI:0})
 }
 const site={d,root:new T.Group(),l:{},people,vendors},base=d.npc.length+d.paths.length
 const palette=new Proxy({},{get:()=>new T.MeshStandardMaterial()})
 for(let i=0;i<base+vendors.length;i++){
  const q=actor(site,i,palette)
  q.type=i<d.npc.length?'resident':i<base?'walker':vendors[i-base].host?'host':vendors[i-base].angler?'angler':vendors[i-base].guest?'guest':'stall'
  people.push(q)
 }
 const counts={},pairs=new Set(),last=[],eye={x:0,z:vendors.find(v=>v.type==='stall').z}
 let near=0,seen=0,flip=0,jumps=0,crowdFlip=0
 const extra=!process.env.CROWD?null:makeBustle(site,{add:()=>({put(){},hide(){},leave(){}})})
 const others={},game={w:{}}
 if(extra)site.shelter=makeShelter(d)
 for(let t=start;t<end;t+=step){
  attend(d,t)
  game.w.time=t;site.shelter?.look(t)
  for(const [i,q] of people.entries()){
   q.animate(t,eye,null,game)
   const {x,y,z}=q.group.position
   if(!q.group.visible){last[i]=null;continue}
   const prev=last[i],dx=x-prev?.x,dz=z-prev?.z
   let reversed=false
   if(step<.1&&prev){
    if(Math.hypot(dx,dz)>.2){
     jumps++;if(process.env.VERBOSE)console.log('jump',t,i,q.type,dx,dz,d.world(x,z))
    }
    // Two reversals in three consecutive steps, even below the jump threshold.
    reversed=dx*prev.dx+dz*prev.dz<-(.04**2)
    if(reversed&&prev.reversed){
     flip++;if(process.env.VERBOSE)console.log('flip',t,i,q.type,dx,dz,d.world(x,z))
    }
   }
   last[i]={x,z,dx,dz,reversed}
   for(let j=0;j<i;j++){
    const b=people[j],p=b.group.position
    if(!b.group.visible||Math.abs(y-p.y)>1.2)continue
    seen++
    if((x-p.x)**2+(z-p.z)**2<.45**2){
     const k=b.type+'-'+q.type;counts[k]=(counts[k]||0)+1;near++
     const key=j+'-'+i
     if(!pairs.has(key)&&process.env.VERBOSE)console.log(id,t,key,k,d.world(x,z))
     pairs.add(key)
    }
   }
  }
  if(extra){
   do{extra.update(step,t,eye,true)}while(!extra.ready)
   const visible=extra.here.filter(h=>h.seen)
   for(const [i,h] of visible.entries()){
    if(step<.1){
     const prev=h.sample,dx=h.x-prev?.x,dz=h.z-prev?.z,reverse=prev&&dx*prev.dx+dz*prev.dz<-(.04**2)
     if(reverse&&prev.reverse){crowdFlip++;if(process.env.VERBOSE&&crowdFlip<6)console.log("crowdFlip",t,h.q.kind,h.q.job,h.q.clip,h.dx,h.dz,h.x,h.z,dx,dz,prev.dx,prev.dz)}
     h.sample={x:h.x,z:h.z,dx,dz,reverse}
    }
    const check=(p,type)=>{
     if(Math.abs(h.y-p.y)<1.2&&(h.x-p.x)**2+(h.z-p.z)**2<.45**2){
      const k=type+'-crowd'
      others[k]=(others[k]||0)+1
      if(others[k]===1&&process.env.VERBOSE)console.log(id,t,k,h.q.kind,d.world(h.x,h.z))
     }
    }
    for(const b of people)if(b.group.visible)check(b.group.position,b.type)
    for(let j=0;j<i;j++)check(visible[j],'crowd')
   }
  }
 }
 console.log(id,{near,seen,counts,pairs:pairs.size,...step<.1?{flip,jumps,crowdFlip}:{},...extra?{others}:{}})
 extra?.dispose()
 for(const q of people)q.dispose()
}
