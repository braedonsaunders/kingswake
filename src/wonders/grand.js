import {sides,brass} from '../portsMason.js'
import {flights} from '../../shared/wonders.js'

const red=0x981f2d,gold=0xe6af61,walnut=0x583322,cream=0xf6daa7
function newel(m,x,y,z){
 m.box('oak',walnut,x,y,z,.18,1.04,.18)
 for(const h of [.08,.88,1.01])m.box('plain',gold,x,y+h,z,.21,.045,.21)
 m.round('brass',brass,x,y+1.04,z,.052,.12,.12,10)
 m.round('brass',brass,x,y+1.16,z,.12,.115,.036,10)
}

// Each return is open to the air. There is no fifth wall to spoil the view.
export function grand(m,far){
 for(const f of sides)for(const z of [-4.78,4.78]){
  const h=z>0?12:15
  m.box('plain',walnut,2.78*f,-1,z,.26,h+1,.26)
  m.box('plain',cream,2.78*f,-.4,z,.51,1,.51)
 }
 m.box('plain',gold,1.5,15.96,-2.84,2.75,.095,.11)
 if(!far)for(let i=0;i<10;i++)m.box('plain',cream,.16+i*.29,15,-2.84,.05,1,.05)
 for(const {x,y,a} of flights){
  const b=m.at(x,y,0,a)
  b.box('plain',walnut,1.5,2.65,-3.85,5.85,.34,2.16)
  b.box('plain',red,1.5,2.99,-3.85,5.72,.01,2.1)
  b.beam('plain',walnut,[0,-.2,2.82],[0,2.8,-2.82],2.69,.23)
  for(const f of sides){
   b.beam('plain',walnut,[f*1.33,.01,2.8],[f*1.33,3.01,-2.8],.14,.41)
   b.beam('plain',gold,[f*1.33,1,2.8],[f*1.33,4,-2.8],.106)
   b.box('plain',gold,1.5+f*2.83,3.96,-3.85,.11,.095,2.15)
   b.beam('plain',walnut,[1.5+f*2.78,.7,-4.78],[1.5+f*2.78,2.76,-2.81],.16)
  }
  b.box('plain',gold,1.5,3.96,-4.86,5.8,.095,.11)
  if(far){b.beam('plain',red,[0,.07,2.8],[0,3.07,-2.8],1.86,.14);continue}
  for(let j=0;j<16;j++){
   const z=2.625-j*.35,y=(j+1)*.1875
   b.box('oak',0x9e6642,0,y-.27,z,2.65,.26,.36)
   b.box('plain',red,0,y-.21,z,1.9,.21,.39)
   b.beam('brass',brass,[-1,y+.018,z-.141],[1,y+.018,z-.141],.032)
   for(const f of sides){
    b.box('plain',gold,.86*f,y-.212,z,.058,.217,.397)
    b.box('plain',cream,1.33*f,y,z,.054,.92,.054)
    b.box('oak',walnut,1.33*f,y+.33,z,.084,.33,.084)
   }
  }
  for(const f of sides){
   newel(b,f*1.33,0,2.8)
   newel(b,f*1.33,3,-2.8)
   newel(b,1.5+f*2.83,3,-4.86)
   for(let j=1;j<7;j++)b.box('plain',cream,1.5+f*2.83,3,-2.8-j*.31,.05,1,.05)
  }
  for(let j=1;j<19;j++)b.box('plain',cream,1.5+(j-9.5)*.31,3,-4.86,.05,1,.05)
  if(y===9){
   b.box('oak',walnut,1.5,3.34,-4.35,2,.12,.56)
   for(const f of sides)b.box('oak',walnut,1.5+f*.84,3,-4.35,.13,.34,.42)
   b.seat(1.5,3.46,-4.35,Math.PI,1.5,'bench')
  }
 }
}
