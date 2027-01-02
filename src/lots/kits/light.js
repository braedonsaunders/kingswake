import {profile} from './profile.js'
import {cutRoof} from './roof.js'

// Middle distance. One batch for masonry, roof and frame, one for glass.
export function light(m,lot){
 const p=profile(lot),{w,d,floors}=lot
 const {eave,chimney}=p
 const wood=0x543c2e
 for(let i=0;i<4;i++){
  const a=m.at(0,0,0,i*Math.PI/2),W=i%2?d:w,Z=(i%2?w:d)/2
  a.panel('plain',p.wallColor,0,-3,Z,W,eave+3)
  a.panel('plain',wood,0,eave-.22,Z+.03,W,.22)
  if(!i)a.panel('plain',0x342720,0,0,Z+.04,1.65,2.39)
  for(const f of [-1,1])a.panel('plain',wood,f*(W/2-.1),0,Z+.02,.19,eave)
  for(let j=0;j<Math.min(floors,4);j++){
   const y=j*eave/floors
   if(j)a.panel('plain',wood,0,y-.13,Z+.04,W,.21)
   for(const f of [-1,1])a.panel('lit',0xc2cacc,f*W*.285,y+.92,Z+.06,Math.min(1.64,W*.17),1.35)
  }
 }
 cutRoof(m,lot,p,false)
 if(chimney)m.box('plain',0x796253,chimney.x,eave,chimney.z,.55,chimney.y-eave,.53)
}
