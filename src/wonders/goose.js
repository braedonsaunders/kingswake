import {tau,brass,iron} from '../portsMason.js'

const {sin,cos,PI,max,min}=Math,white=0xf2e8cd,red=0xa83220
export function oval(m,c,x,y,z,w,h,d){
 const point=(i,j)=>{
  const a=tau*i/12,b=(j-3)*PI/6
  return [x+w*sin(a)*cos(b),y+h*sin(b),z+d*cos(a)*cos(b)]
 }
 for(let i=0;i<12;i++)for(let j=0;j<6;j++)m.face('plain',c,point(i,j),point(i+1,j),point(i+1,j+1),point(i,j+1))
}
function pole(b){
 b.box('plain',white,2.7,-.073,0,6.7,.146,.14)
 for(let i=0;i<10;i++)b.box('plain',red,i*.62,-.077,0,.31,.154,.152)
 b.box('plain',iron,-.58,-.22,0,.43,.44,.27)
}
// The toll bar itself. Missus the goose is built by the shared animal base
// (shared/animals.js + src/placeAnimals.js) so she has real feathers, flees
// gunfire, can be shot and returns the next day.
export function goose(m,far,kit){
 for(const x of [-3,3]){
  m.box('plain',0x235549,x,-.6,0,.25,1.84,.26)
  m.box('plain',white,x,1.24,0,.31,.08,.32)
  m.round('plain',brass,x,1.32,0,.16,.18,.02)
 }
 if(far)return pole(m.at(-3,1,.21))
 const gate=kit.moving(pole,...m.point(-3,1,.21),m.a)
 gate.rotation.order='YXZ'
 const ease=t=>{const u=min(1,max(0,t));return u*u*(3-2*u)}
 kit.turn=({g,state})=>{
  const t=g.w.time,paid=t-(state.state[kit.site.id+'.bar']??-100)
  gate.rotation.z=1.42*ease((paid-.3)/1.6)*ease((15-paid)/2)
 }
}
