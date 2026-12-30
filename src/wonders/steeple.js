import {sides,brass} from '../portsMason.js'

const {sin,cos,PI}=Math,white=0xe7dcc5,copper=0x46675f,trim=0x854831
export function steeple(m,far,kit){
 // Leave both windows open. The water can be seen right through the nave.
 for(const f of sides){
  m.beam('plain',copper,[f*4.32,.48,0],[0,5.16,0],.21,11.5)
  m.box('plain',white,f*3.84,-2,0,.19,3.12,10.9)
  const b=m.at(0,0,f*5.43,f<0?PI:0)
  for(const side of sides)b.face('plain',white,[-side*2.15,2.69,0],[side*2.15,2.69,0],[0,5.19,0])
  for(const side of sides){
   b.face('plain',white,[1.57*side,-.86,0],[3.86*side,-.86,0],[3.86*side,1,0],[1.57*side,3.42,0])
   b.face('plain',white,[1.57*side,3.42,0],[3.86*side,1,0],[3.86*side,-.86,0],[1.57*side,-.86,0])
   b.box('plain',trim,1.57*side,-1,0,.22,2.24,.23)
   b.beam('plain',white,[0,5.16,.3],[4.33*side,.48,.3],.24,.32)
  }
  for(let i=0;i<16;i++){
   const point=j=>[cos(j*PI/16)*1.57,1.24+sin(j*PI/16)*1.57,.09]
   b.beam('plain',trim,point(i),point(i+1),.16,.22)
   const a=point(i),e=point(i+1)
   b.face('plain',white,e,a,[a[0],3,.09],[e[0],3,.09])
   b.face('plain',white,a,e,[e[0],3,.09],[a[0],3,.09])
  }
  if(!far){
   for(let i=0;i<18;i++)m.beam('plain',0x69867b,[f*4.32,.64,i*.64-5.45],[0,5.32,i*.64-5.45],.069)
   for(let i=0;i<12;i++){
    const rose=j=>[.49*sin(j*PI/6),3.65+.49*cos(j*PI/6),.12]
    b.beam('plain',trim,rose(i),rose(i+1),.076)
    b.beam('plain',0x716047,[0,3.65,.12],rose(i),.044)
   }
  }
 }
 m.box('plain',trim,0,5.07,0,.21,.19,11.6)
 const b=m.at(0,4.05,-2.8)
 b.box('plain',white,0,0,0,2.4,1.56,2.4)
 for(const f of sides)for(const h of sides)b.box('plain',white,f,1.48,h,.24,2.23,.24)
 b.box('plain',white,0,3.66,0,2.5,.32,2.5)
 b.facets('plain',copper,0,3.98,0,1.92,4.64,.053,8)
 b.round('plain',trim,0,8.5,0,.07,1.98)
 b.box('plain',trim,0,9.71,0,1.2,.15,.15)
 if(!far){
  const bell=kit.moving(q=>{
   q.round('brass',brass,0,-1.56,0,.68,.18,.55)
   q.round('brass',brass,0,-1.39,0,.55,1.03,.24)
   q.round('plain',trim,0,-1.8,0,.12,1.84)
  },...b.point(0,3.66,0),b.a)
  bell.rotation.order='YXZ'
  kit.turn=({g})=>{bell.rotation.z=.18*sin(g.w.time*1.86)+.043*sin(g.w.time*3.42)}
  for(const f of sides)b.box('plain',trim,0,1.56,f*1.16,2.4,.16,.12)
 }
}
