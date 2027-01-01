// A walk to an exit and a walk by the water, both starting at the quay
// gate. Use the same walkable deck graph as the townspeople. The camera
// looks ahead at a walking pace of 3 m/s, with a 72 degree vertical field.
import {loadAtlas} from '../server/atlas.js'
import {district} from '../shared/streets.js'
import {rounds,way} from '../shared/rounds.js'
import {herds,awake,roam} from '../shared/wildlife.js'
import {nearbyGrove} from '../shared/grove.js'
const a=loadAtlas(),{hypot,abs,max,min}=Math
function walk(d,shore){
 const {map}=rounds(d),gate={x:0,z:-1}
 const out=d.decks.filter(l=>l.type==='trail'||l.type==='bridge'&&l.back<d.high)
 const end=out.map(l=>({x:l.cross?l.x+(l.w/2-1)*l.cross:l.x,z:l.cross?l.z:l.back+1}))
 const dais=d.decks.find(l=>l.type==='dais')
 const edge={x:dais.w/2-2,z:dais.back+2}
 for(const goal of shore?[{x:-d.q+3,z:5},{x:d.q-3,z:5},{x:0,z:d.tip-3}]:[...end,edge,{x:-edge.x,z:edge.z},{x:0,z:d.high+1}]){
  const w=way(map,gate,goal)
  if(w)return w
 }
 throw Error(d.port.id+' has no path')
}
function point(w,t){
 const m=min(w.length,t*3)
 let i=1
 while(w.run[i]<m)i++
 const f=(m-w.run[i-1])/(w.run[i]-w.run[i-1]||1)
 return w.points[i].map((x,k)=>w.points[i-1][k]*(1-f)+x*f)
}
function first(d,list,w){
 for(let t=0;t<120;t+=.25){
  const [x,z]=point(w,t),[X,Z]=point(w,t+1),[u,v]=point(w,max(0,t-1))
  const eye=d.world(x,z),y=w.boat?1.25:d.level(x,z)+1.67
  let dir=Math.atan2(X-u,Z-v)
  if(3*t>=w.length){
   // At the end stop and look around once.
   if(t>w.length/3+8)break
   const [A,B]=point(w,max(0,w.length/3-1))
   dir=Math.atan2(x-A,z-B)+(t-w.length/3)*Math.PI/4
  }
  for(const h of list)if(awake(h.kind,false))for(let i=0;i<h.n;i++){
   const b=roam(a,h,i,580+t),q=d.local(b.x,b.z),dx=q.x-x,dz=q.z-z,r=hypot(dx,dz)
   if(r>60||r<.2||(dx*Math.sin(dir)+dz*Math.cos(dir))/r<.615)continue
   const top=max(0,a.height(b.x,b.z))+({loon:.24,heron:.94,sheep:.81,hare:.27,turtle:.14,fox:.42,deer:1.2}[h.kind]||.5)
   if(abs(top-y)>.72*r)continue
   let clear=true
   for(let k=1;k<r-.5;k+=.7){
    const g=k/r,p=d.world(x+dx*g,z+dz*g),H=y+(top-y)*g
    if(d.ground(p.x,p.z)>H||d.blocked(p.x,p.z)&&H<d.ground(p.x,p.z)+2.4||
       nearbyGrove(a,p.x,p.z,.6).some(o=>o.type==='tree'&&hypot(o.x-p.x,o.z-p.z)<.4)){
     clear=false;break
    }
   }
   if(clear)return [t,h.kind,Math.round(r)]
  }
 }
 return []
}
for(const p of a.ports){
 const d=district(a,p),q=herds(a,p.landX,p.landZ,600)
 const counts=[150,300,600].map(r=>q.filter(h=>hypot(h.x-p.landX,h.z-p.landZ)<r).length)
 const path=walk(d,false),coast=walk(d,true)
 console.log(p.id,counts.join('/'),first(d,q,path).join(':')||'-',first(d,q,coast).join(':')||'-',path.points.at(-1).map(Math.round).join(','),coast.points.at(-1).map(Math.round).join(','))
}

const west=a.ports.find(p=>p.id==='west'),d=district(a,west)
const course={points:[[0,d.tip+9],[-80,d.tip+9]],run:[0,80],length:80,boat:true}
for(let i=0;i<=80;i++){
 const p=d.world(-i,d.tip+9)
 if(a.height(p.x,p.z)>-.5)throw Error('Aground at '+i)
}
console.log('Still Water rowing',first(d,herds(a,west.landX,west.landZ,600),course).join(':')||'-')
