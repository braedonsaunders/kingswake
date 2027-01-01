import {brass,iron} from '../portsMason.js'

const cedar=0x89482b,red=0xa53323,white=0xf5e8c9
export function instruments(kit){
 const {site:s,b,ground}=kit,part=kit.moving||kit.part
 const moving=[]
 let last
 for(const m of s.marks){
  const d=m.doing
  if(!d)continue
  const {x,z}=d
  if(d.id==='read-gauge'){
   const y=.42-s.y
   b.box('plain',white,x+1.05,y-1,z,.19,2.05,.18)
   for(let i=-6;i<=9;i++){
    const w=i%2?.09:.19
    b.box('plain',i===0?red:iron,x+1.15-w/2,y+i*.1,z,w,.032,.194)
   }
   b.box('plain',red,x+1.05,y+1.05,z,.22,.12,.22)
  }
  if(d.id==='crank-horn'){
   const y=ground(x,z)+1.3,u=x+.77
   b.box('plain',cedar,u,y-1.6,z,.27,1.6,.28)
   b.box('plain',iron,u,y-.39,z,.45,.48,.56)
   b.tube('brass',brass,[[u,y,z],[u,y+.33,z],[u,y+.43,z+.18]],.12,10)
   const ring=(i,r,h)=>[u+r*Math.cos(i*Math.PI/8),y+.43+r*Math.sin(i*Math.PI/8),z+h]
   for(let i=0;i<16;i++){
    const rim=[ring(i,.12,.13),ring(i+1,.12,.13),ring(i+1,.55,1.25),ring(i,.55,1.25)]
    b.face('brass',brass,...rim)
    b.face('plain',0x654022,...rim.reverse())
    b.beam('brass',brass,ring(i,.55,1.25),ring(i+1,.55,1.25),.054)
   }
   const wheel=part(q=>{
    q.box('plain',red,0,0,0,.074,.34,.067)
    q.box('plain',iron,-.14,.27,0,.34,.065,.075)
   },u-.27,y-.14,z)
   moving.push({m,move:t=>{wheel.rotation.x=4*Math.PI*Math.min(1,t/1.75)}})
  }
  if(!d.order)continue
  if(d.id.startsWith('stake-')){
   const y=ground(x,z),h=2.14-.25*d.order
   b.round('plain',cedar,x,y-.48,z+.32,.104,h+.48,.084,8)
   b.round('plain',white,x,y+h-.34,z+.32,.096,.34)
   for(let j=0;j<d.order;j++)b.round('plain',red,x,y+h-.09-j*.095,z+.32,.1,.05)
  }
  if(d.id.startsWith('chime-')){
   const y=ground(x,z)+2.47,h=1.54-d.order*.15,p=[x,y,z]
   if(last)b.beam('plain',cedar,last,p,.14)
   if(!last||d.finish)b.box('plain',cedar,x+(last ? .35 : -.35),y-2.9,z,.14,3.04,.14)
   b.box('plain',cedar,x,y-.064,z,.91,.13,.14)
   last=p
   const bell=part(q=>{
    q.round('plain',iron,0,-.32,0,.019,.32)
    q.round('plain',0x54706c,0,-.32-h,0,.16,h,.12)
    q.round('brass',brass,0,-.32-h,0,.2,.085,.16)
    q.round('brass',brass,0,-.48-h,0,.046,.16)
   },...p)
   moving.push({m,move:t=>{bell.rotation.z=.29*Math.sin(t*9)*Math.exp(-t*1.5)}})
  }
 }
 if(moving.length)return {
  strike(m){const q=moving.find(o=>o.m===m);if(q)q.at=kit.g.clock},
  update(){
   for(const q of moving)if(q.at!=null){
    const t=kit.g.clock-q.at
    q.move(t)
    if(t>4)q.at=null
   }
  }
 }
}
