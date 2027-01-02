import {sailingShip} from './echoShips.js'
import {soul,crate,barrel,WOOD,DARK,SNOW} from './echoKit.js'
import {soft,bob,H} from './echoScenes.js'
const {sin,cos,PI,abs}=Math

// The boats, each on the day it is remembered for. Bows are built at -Z, so a
// boat turned by a goes towards (-sin a, -cos a).
// Planks out from the shore, for whoever came down to look.
function quay(kit,x0,x1,z,{w=3.4,y=.75}={}){
 kit.part(b=>{b.box('g',WOOD,(x0+x1)/2,y-.14,z,x1-x0,.14,w);for(let x=x0+.4;x<x1;x+=1.1)b.box('g',DARK,x,y-.02,z,.05,.03,w);for(let x=x0+.6;x<x1;x+=4.2)for(const f of [-1,1])b.beam('g',DARK,[x,-1.6,z+f*w*.44],[x,y+(f<0?.7:0),z+f*w*.44],.26)},{motes:.5})
 return y
}
export const fleet={
 'northern-belle'(kit){
  const o=kit.empty(0,0,-3,PI/2);sailingShip(kit,o,true);quay(kit,-17,17,2.6)
  kit.part(b=>{for(let i=0;i<6;i++)(i%2?barrel:crate)(b,-8+i*3,.75,3,.9)})
  for(const x of [-9,9])kit.lamp(x,1.7,3,{size:2})
  // The flames spread along the deck. At rest the lamps are still burning.
  const fires=[kit.fire([['flame',0,2.6,6,2.6,3],['flame',1,4.2,2,2.2,3.4],['halo',0,5,4,16]],{to:o}),kit.fire([['flame',-.8,4.2,-3,2.4,4],['flame',.4,6.5,-1,2.6,4.6],['flame',0,6.6,5,2.6,4.4],['spark',0,7,1,2.4,16],['halo',0,7,0,34]],{to:o}),kit.fire([['flame',0,8,-5.6,2,4],['flame',0,2.6,-9,2.2,3],['flame',0,2.4,12,2.6,3.6],['spark',0,8,-4,3,20]],{to:o}),kit.fire([['smoke',0,8,1,4,1.2],['smoke',0,7,-6,3,1.2]],{to:o})]
  for(const f of fires)f.power=0
  kit.every(({s,t,rest,k})=>{const T=rest?0:s,f=[(T-9)/5,(T-12)/6,(T-15)/6,(T-10)/8];fires.forEach((m,i)=>{m.power=soft(f[i])*(1-.8*soft((T-31)/6))});kit.u.burn.value=soft((T-11)/9)*.92
   const down=soft((T-27)/14);o.position.y=bob(t)*.6-2.1*down;o.rotation.z=.006*sin(t*.8)+.1*down;o.rotation.x=.03*down});return {sound:'echo-blaze',feel:.15,time:44}
 },
 aletis(kit){
  const o=kit.empty(0,0,0,.35);sailingShip(kit,o,false);kit.sheet('ice',86,86,{y:.09,edge:16,cut:2.6})
  // What the lake pushed up against her.
  const slabs=kit.crowd(b=>b.facets('g',SNOW,0,0,0,1,.16,.8,5),46,i=>[0,-3,0]),at=Array.from({length:46},(_,i)=>{const f=i%2?1:-1,z=-10+20*H(i),out=2.4+2.2*H(i,2)*(1-.4*abs(z)/10);return [cos(.35)*f*out+sin(.35)*z,-sin(.35)*f*out+cos(.35)*z,f,i]})
  kit.swarm(900,70,16,70,{fall:1.5,size:1.1,wild:.6});kit.part(b=>{for(const [x,z,a] of [[9,7,-2.4],[10.4,6,-2.1]])soul(b,x,.12,z,a,{hat:2,tone:0x35506b})})
  kit.every(({s,t,rest})=>{const T=rest?14:s,raised=soft((T-27)/10),press=soft((T-3)/12)*(1-raised),down=soft((T-15)/11)*(1-raised);for(const [x,z,f,i] of at){const u=soft((T-2-9*H(i,5))/5),e=1.35-.35*u+.64*raised;slabs.put(i,x*e,-.3+.55*u*H(i,3)+.12,z*e,H(i,4)*6,.7+.9*H(i,6),.5*u*(H(i,7)-.3),f*(.25+.55*H(i,8))*u)}
   o.position.y=(1-press)*bob(t)-2.5*down;o.rotation.z=.05*press*sin(1+T*.3)+.2*down;o.rotation.x=-.07*down});return {sound:'echo-ice',feel:.1,time:40}
 }
}
