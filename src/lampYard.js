import {Mason} from './portsMason.js'
import {hash,lathe} from './timbers.js'
import {burning} from './flames.js'
const {sin,cos,PI}=Math
const iron=0x443e3b,oak=0x564033,tar=0x372c27,verdigris=0x576b62

// Wind-driven sleet collects on the upper edge. The ends thin almost
// to nothing before the drip freezes against the next one.
export function rime(b,a,c,n){
 const at=t=>a.map((v,i)=>v+(c[i]-v)*t)
 b.tube('plain',0xb6cad1,[a,c],.031,6)
 for(let i=0;i<n;i++){
  const [x,y,z]=at((i+.1+.8*hash(i,n))/n)
  const d=.082+.44*hash(i,z)**3
  b.tube('plain',i%3?0xa6c5d5:0xd9e7e7,[[x,y,z],[x+.01,y-d*.39,z],[x+.024,y-d,z+.012]],t=>(.025+.05*d)*(1-.99*t),6)
 }
}

export function winterCloth(g,badge,r){
 g.fillStyle=badge?'#a2b9bd':'#b1bec0';g.fillRect(0,0,512,512)
 for(let i=0;i<24;i++){
  const x=i*22
  g.fillStyle=i%3?'#d8f6ff33':'#738f9980'
  g.fillRect(x,0,14+r()*8,512)
  g.fillStyle='#f6ffff88';g.fillRect(x,0,2,512)
  g.fillStyle='#37556533';g.fillRect(x+2,0,3,512)
 }
}

export function splitHem(g,r){
 g.save();g.globalCompositeOperation='destination-out';g.fillStyle='#000'
 for(let i=0;i<24;i++){
  const x=i*22+11*r(),v=i%3===1?21+327*r()**2:9+106*r()**2
  g.beginPath();g.moveTo(x-3,513)
  g.lineTo(x+2,511-v);g.lineTo(x+3,516-v*.57);g.lineTo(x+5,513);g.fill()
  for(let j=0;j<10;j++){
   const y=509-13*r()-8*sin(i*2)-18*cos(i*6)
   g.fillRect(x+j*2,y,2,42)
  }
 }
 g.restore()
}

export function lampYard(b,k,s,lights,root,palette,fine,own,cage){
 const z=k.half*.78,pale=s.pale
 // The heel of the yard is held under the after legs of the shear frame.
 // A pair of backstays goes from the crane head to the quarter knees.
 const at=d=>[0,8.37+.462*d,z+d]
 for(const e of [-1,1]){
  const foot=[e*(k.width(.78)-.12),k.floorY-.11,z],head=[e*.11,10.11,z+3.43]
  b.tube('oak',oak,[foot,head],t=>.184-.067*t,12)
  const toe=[e*(k.width(.92)-.15),k.floorY-.08,k.half*.92]
  b.beam('oak',tar,toe,[e*.09,9.75,z+3.52],.177)
  b.beam('brass',iron,foot,[foot[0]*.96,foot[1]+.47,z+.22],.29)
  b.beam('oak',oak,[e*.96,k.floorY,z-.68],[e*.05,8.09,z-.65],.18)
  b.tube('plain',tar,[foot,[e*.08,12.77,z+9.6]],.032,6)
  b.tube('plain',tar,[toe,[e*.05,8.06,z-.68]],.032,6)
  for(let i=0;i<4;i++){
   const t=.13+i*.23,p=u=>foot.map((v,j)=>v+u*(head[j]-v))
   b.tube('brass',i%2?iron:verdigris,[p(t),p(t+.017)],.2-.069*t,12)
  }
  if(!pale||!fine)continue
  const rim=t=>[e*k.width(t),k.sheer(t)+k.wall(t)+.037,t*k.half]
  for(let i=-6;i<6;i++)rime(fine,rim(i*.15),rim((i+1)*.15),8)
 }
 b.tube('oak',oak,[at(-.95),at(-.93),at(3.5),at(10.03),at(10.05)],t=>t===0||t===1?.001:.26-.171*t,16)
 b.beam('oak',tar,[0,7.78,z-.69],[0,11.81,z+7.48],.15)
 b.tube('brass',iron,[[-.43,9.96,z+3.44],[.43,9.96,z+3.44]],.067,12)
 for(const d of [-.74,-.49,2.91,3.79,4.96,7.25,9.54,9.88]){
  b.tube('brass',d<4?iron:verdigris,[at(d-.09),at(d+.09)],.245-.008*d,14)
  if(fine)for(const a of [-.14,.15])fine.cord(Array.from({length:29},(_,j)=>{
   const r=.246-.008*d,u=j*PI/7,[,y,z]=at(d+a+.0012*j)
   return [r*cos(u),y+.91*r*sin(u),z-.419*r*sin(u)]
  }),.014,0x897359,5)
 }
 if(pale&&fine)rime(fine,at(0),at(10),51)
 let glass=palette.glass
 if(pale&&own){
  glass=glass.clone();own.push(glass)
  glass.emissive.setHex(0x69edff)
 }
 const shutters=[],lamps=[]
 for(let i=0;i<3;i++){
  const d=4.96+2.29*i,[,head,u]=at(d),y=4.98-i*.58
  const frame=new Mason()
  const f=1.36,drop=(head-y)/f
  cage(frame,0,-drop,0)
  frame.tube('brass',verdigris,[[0,0,0],[0,1.3-drop,0]],.021,6)
  for(const h of [-.23,1.44-drop]){
   lathe(frame,'brass',iron,0,h,0,[[.031,-.07],[.052,-.06],[.052,.05],[.03,.09]],8)
  }
  if(pale&&fine)for(let j=0;j<7;j++){
   const a=j*PI*2/7,x=.25*cos(a),z=.25*sin(a)
   frame.tube('brass',0xd4e6e6,[[x,.1-drop,z],[x,-drop-.28*hash(j,i),z]],t=>.04-.039*t,6)
  }
  const lamp=frame.finish({...palette,glass})
  lamp.position.set(0,head,u);lamp.scale.setScalar(f);root.add(lamp)
  lights.push(['halo',0,y+.8,u,4.5],['wick',0,y+.44,u,.22,.5])
  shutters.push(['halo',0,y+.8,u,7],['wick',0,y+.44,u,.48,.86])
  lamps.push(lamp)
 }
 const glow=burning(shutters)
 root.add(glow)
 return (ship,t)=>{
  const flash=!!ship.ruse&&ship.unlit&&ship.aimAt>t
  glow.visible=flash
  if(pale&&own)glass.emissiveIntensity=ship.hp<=0?0:flash?4.1:1.66+.23*sin(t*2.37)
  for(let i=0;i<3;i++){
   const p=lamps[i],down=ship.ruse?.broken&&i===2
   p.rotation.x=-root.rotation.x*.84+.052*sin(t*(1.21-.12*i)+i)
   p.rotation.z=-root.rotation.z*.9+.058*sin(t*(1.53-.16*i)+i*.74)
   p.visible=p.matrixWorldAutoUpdate=!down
  }
 }
}
