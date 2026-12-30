import {sides,iron,brass,tau} from '../portsMason.js'
const white=0xffedce,red=0xa13125

export function light(m,far,kit){
 const stone=far?'plain':'stone'
 m.round(stone,0x877964,0,-1,0,3.48,2.2,3.25,16)
 for(let i=0;i<6;i++)m.round('plain',i===3||i===4?red:white,0,1.2+3*i,0,3.15-i*.19,3,2.96-i*.19,20)
 m.round('plain',iron,0,19.2,0,2,.63,3.2,20)
 m.round('plain',red,0,19.83,0,3.24,.17,3.24,20)
 m.round('plain',white,0,20,0,1.7,1.22,1.7,16)
 m.round('plain',iron,0,21.22,0,1.85,.18,1.85,16)
 m.round('plain',0xffd27e,0,21.4,0,1.24,1.73,1.24,16)
 m.round('plain',iron,0,23.13,0,1.94,.15,1.94,16)
 m.round('plain',red,0,23.28,0,2.13,1.52,.24,16)
 m.round('plain',iron,0,24.8,0,.18,1.6,.04)
 if(far)return
 for(let i=0;i<16;i++){
  const b=m.at(0,0,0,tau*i/16)
  b.round('plain',iron,0,21.37,1.62,.065,1.8)
  b.beam('plain',0x7f231c,[0,23.31,2.13],[0,24.81,.24],.052)
  b.beam('plain',iron,[0,18.37,2],[0,19.88,3.14],.135)
  b.round('plain',iron,0,19.99,3.05,.045,1.09)
  for(const h of [20.45,21.03])b.beam('plain',iron,[0,h,3.05],[1.167,h,2.818],.063)
 }
 for(let j=0;j<11;j++)m.round('brass',brass,0,21.47+j*.15,0,1.34,.065,1.27,20)
 for(let i=0;i<6;i++){
  const b=m.at(0,3.65+i*2.56,0,.2+i*2)
  const z=3.02-i*.16
  b.box('plain',i===3||i===4?white:red,0,0,z,.87,1.52,.32)
  b.box('plain',iron,0,.1,z+.17,.68,1.32,.04)
  b.box('plain',white,0,.7,z+.22,.72,.055,.08)
  b.box('plain',white,0,.1,z+.22,.055,1.32,.08)
  b.box('plain',white,0,-.05,z+.16,1,.12,.34)
 }
 m.box('plain',red,0,-.25,3.12,1.82,3,.54)
 m.box('plain',white,0,2.68,3.25,2,.16,.56)
 for(let i=0;i<8;i++)m.box('oak',0x245451,(i-3.5)*.17,0,3.43,.163,2.44,.1)
 for(const f of sides)m.box('plain',white,f*.75,0,3.43,.13,2.56,.16)
 for(const y of [.4,1.98])m.box('plain',iron,-.38,y,3.51,.67,.09,.043)
 m.round('brass',brass,.52,1,3.54,.07,.12)
 const [x,y,z]=m.point(.3,2.52,3.88)
 kit.lights.push({wonder:true,x,y,z,power:10,colour:0xffb054})
 m.box('plain',iron,0,2.59,3.55,.62,.07,.62)
 m.round('brass',brass,0,2.5,3.69,.14,.12,.23)
 kit.lights.push({wonder:true,x:m.x,y:m.y+22.2,z:m.z,power:48,colour:0xffc16e})
}
