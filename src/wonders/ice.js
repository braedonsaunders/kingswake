import {sides,iron,brass} from '../portsMason.js'

const frost=0xdbf7fa,blue=0x7cb5c4,amber=0xdaaa63
function cakes(m,far){
 // Cakes from the lake packed in courses, with a warm blanket of sawdust.
 for(let j=0;j<6;j++){
  const n=9-Math.floor(j*.65),z=2.88-j*.33
  if(far)m.box('plain',j%2?blue:frost,0,j,-1.7,n,1,2*z+3.2)
  else for(let i=0;i<n;i++){
   const b=m.at(i-(n-1)/2,j,-1.95)
   for(const f of sides){
    b.box('plain',[0xb9dedb,0x9ecfd6,0x95bdc9,0xc6e7e9][(j*3+i)%4],0,-.07,f*(z-.37),.996,1.04,3.66+.17*Math.sin(i+j))
    b.box('plain',frost,0,.94,f*(z-.34),.996,.055,3.7)
   }
   b.box('plain',blue,0,0,0,1,.99,1.66)
  }
 }
}
export function hill(m,far,kit){
 if(kit){
  const blocks=kit.part(b=>cakes(b,false),m.x,m.y,m.z,m.a)
  const mesh=blocks.children[0],mat=mesh.material=mesh.material.clone()
  mat.emissive.setRGB(.025,.235,.6)
  kit.turn=({night})=>{mat.emissiveIntensity=night}
  kit.close=()=>mat.dispose()
 }else cakes(m,far)
 for(let j=0;j<6;j++){
  const n=9-Math.floor(j*.65),z=2.88-j*.33
  if(j%2===0||j===5){
   m.box('plain',amber,0,j+.97,-2,n+.12,.26,2*z+3.18)
   if(!far)for(let i=0;i<40;i++){
    const x=((i*7)%40/39-.5)*n
    const h=.12+.09*Math.sin(i)
    m.facets('plain',i%2?0xc48f52:amber,x,j+1-h,z-.43,.03,h+.08,.18,6)
   }
  }
 }
 // A runnel cut through to the top, with two raised lips.
 for(const f of sides){
  m.beam('plain',blue,[f*.94,6.25,.08],[f*.94,.16,8.3],.24,.23)
  m.beam('plain',frost,[f*.94,6.39,.08],[f*.94,.3,8.3],.19,.14)
 }
 m.beam('plain',0x80b9c6,[0,6.14,.06],[0,-.02,8.29],1.89,.25)
 if(!far)m.beam('plain',0xb4eef4,[0,6.29,.06],[0,.13,8.29],1.72,.13)
 for(const f of sides)m.box('plain',0x493932,-2.54+f*.83,-.2,2.83,.19,2.89,.28)
 m.box('plain',0x493932,-2.54,2.59,2.83,2,.24,.33)
 m.box('plain',0x285250,-2.54,-.15,2.75,1.6,2.75,.2)
 if(far)return
 for(let i=0;i<8;i++)m.box('oak',0x31615e,-3.19+i*.185,-.14,2.85,.18,2.75,.2)
 for(let j=0;j<2;j++)m.box('plain',iron,-2.85,.42+j*1.68,2.97,.94,.11,.06)
 m.round('brass',brass,-2,1.2,3,.07,.18)
 for(let i=0;i<12;i++)m.round('plain',frost,-3.38+i*.15,2.49+.13*Math.sin(i*2),3.04,.012,.32-.13*Math.sin(i*2),.065,6)
 for(let i=0;i<24;i++)m.box('plain',amber,Math.sin(i)*4.12,.014,3.22+Math.cos(i*4)*.35,.21,.045,.12)
}
