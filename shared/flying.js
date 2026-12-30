import {bearingIce,iceHeight} from './ice.js'
import {district} from './streets.js'
import {nearbyGrove} from './grove.js'
import {onWharf} from './works.js'
import {strike} from './driving.js'
// How the floatplane flies. It wants to fly: let go of everything and the crew
// keep steam up and hold her level. Lift comes from speed and from how far the
// nose is above the way she is going, and a wing that is asked for too much
// sinks and lowers its nose until it has its speed back. Water is water. She
// comes down on it, skips, digs in her floats and runs on.
const {sin,cos,abs,min,max,hypot,atan2,exp,ceil,sign,PI,tan,tanh}=Math
const clamp=(v,a,b)=>min(b,max(a,v)),wrap=a=>atan2(sin(a),cos(a)),G=9.81
export const wing={lift:.0264,base:.35,slope:5,most:1.38,cruise:.5,off:17.2,top:470}
export const bankLimit=38*PI/180
const floats={Iz:5}
export function trimmed(v){
 return {kind:'plane',x:v.x,y:v.y||0,z:v.z,yaw:v.yaw,u:v.v||0,w:0,r:0,vy:v.vy||0,pitch:v.pitch||0,roll:v.bank||0,vp:0,vr:0,steer:0,power:v.throttle||0,air:!!v.air,onIce:!!v.onIce,slow:0,skid:0,bump:0,knock:0,harm:0,splash:0,wreck:0,wheels:[],fuel:v.fuel,hp:v.hp}
}
// What is in the way at a point, at a height. Gives how solid it is: 0 for
// nothing, 1 for branches, 2 for ground, stone or timber.
export function inTheWay(chart,land,x,z,y,r=1.2,probe){
 if(probe)probe.surface='wall'
 const b=chart.bounds;if(x<b.minX||x>b.maxX||z<b.minZ||z>b.maxZ)return 2
 const ground=chart.height(x,z),icy=y<.4&&bearingIce(chart,x,z)
 if(ground>=(icy?iceHeight-.05:max(0,y)-.26)){if(probe)probe.surface=icy?'ice':'rock';return 2}
 if(ground>-.5&&ground>y-28)for(const o of nearbyGrove(chart.source||chart,x,z,4))if(!land.felled?.[o.id]){
  const top=o.y+o.height;if(top>y+.15&&hypot(o.x-x,o.z-z)<r+o.radius){if(probe)probe.surface=o.type==='rock'?'rock':'tree';return y>top-4?1:2}
 }
 if(y<max(ground+14,8)){
  const port=chart.nearest(x,z)
  if(hypot(x-port.landX,z-port.landZ)<220){const d=district(chart,port),q=d.local(x,z);if(y<1.6&&d.paved(q.x,q.z)||y<ground+10&&d.blocked(x,z))return 2}
  for(const b of land.builds)if(b.done&&(b.jetty?y<b.y+1.5&&onWharf(b,x,z,r+.15):abs(x-b.x)<5&&abs(z-b.z)<5&&b.y+7>y))return 2
 }
 return 0
}
// c: turn, climb and go from -1 to 1. wave: how high the water stands, for a picture of it.
export function flyStep(chart,land,s,c,dt,wave){
 const n=max(1,ceil(min(dt,.1)*120)),h=min(dt,.1)/n
 s.knock=s.harm=s.splash=0;s.material='water'
 for(let i=0;i<n;i++)fly(chart,land,s,c,h,wave)
 s.yaw=wrap(s.yaw);return s
}
function fly(chart,land,s,c,h,wave){
 const turn=clamp(c.turn||0,-1,1),climb=clamp(c.climb||0,-1,1),go=clamp(c.go||0,-1,1)
 const steam=s.fuel>0&&s.hp>0
 // The lever stays where the crew like it. The trigger asks for more.
 const lever=!steam||s.wreck?0:go>.05?wing.cruise+(1-wing.cruise)*go:go<-.05?0:s.air?wing.cruise:0
 // With the fire out what steam there is runs down, and the airscrew with it.
 s.power+=clamp(lever-s.power,(steam?-1.3:-.28)*h,.95*h)
 const speed=max(0,s.u),V=max(speed,.1),press=wing.lift*V*V,thrust=s.power*(6.3-.062*V)
 const under=clamp((s.y-.2)/5,0,1),share=max(.45,cos(s.roll))
 // How far the nose has to be up to hold what is asked for.
 const hold=clamp((G/share/max(press,2)-wing.base)/wing.slope,-.07,.24)
 const way=atan2(s.vy,V)
 let aim
 if(s.air){
  const spare=(thrust-press*(.05+.055*.35))/G
  // Not steeper than there is steam or speed for.
  const best=(max(-.05,spare)+max(0,V-24)*.022)*clamp((wing.top-s.y)/50,0,1)
  aim=climb>0?min(climb*.42,max(.02,best)):climb*.38
  if(!steam||s.power<.12)aim=min(aim,steam?-.1:-.135)
  s.slow=V<wing.off+.6?min(1,s.slow+h*1.8):max(0,s.slow-h*.9)
  aim-=.17*s.slow*(.25+.75*under)
  // Low over the water a hand off the stick is a landing, and a gentle one.
  if(s.y<7&&(climb<=0||!steam))aim=max(aim,-.035-.05*s.y*(climb<-.6?1.5:1))
 }else aim=0
 const nose=s.air?clamp(aim+hold,-.62,.52):clamp((V>9?.035+max(0,climb)*.17:.02*min(1,s.power*3))*(V>5?1:.4)-(climb<0&&V>9?.05:0),-.1,.22)
 const stiff=s.air?7.5:9
 s.vp+=((nose-s.pitch)*stiff-s.vp*2*Math.sqrt(stiff)*.86)*h;s.pitch=clamp(s.pitch+s.vp*h,-.8,.7)
 const lean=s.air?turn*bankLimit*(.15+.85*under):turn*-.05*min(1,V/8)
 s.vr+=((lean-s.roll)*8-s.vr*4.6)*h;s.roll+=s.vr*h
 const coef=min(wing.most,wing.base+wing.slope*(s.pitch-(s.air?way:0)))*(s.air||V>4?1:0)
 const lift=max(-6,press*coef)*(1+.16*(1-under))
 const drag=press*(.05+.055*coef*coef)
 const ws=s.onIce?iceHeight:wave?wave(s.x,s.z):0
 let push=thrust-drag-G*sin(s.air?way:0)
 if(s.air){
  s.vy+=(lift*cos(s.roll)*cos(way)-G+thrust*sin(s.pitch))*h
  // The air holds a big light thing back from falling as well.
  s.vy-=s.vy*abs(s.vy)*.012*h
  s.r=G*tan(s.roll)/max(V,15)*1.3;s.w*=exp(-h*3)
 }else{
  // On the step she runs light. Below it the floats plough.
  const way=abs(s.u),run=s.onIce?.55+(c.brake||go<-.05?1.3:0):.55*tanh(way)+1.7*exp(-(((way-7)/4.5)**2))+.028*way+(go<-.05&&way>1||c.brake?2.6:0)
  // Water and ice hold her back whichever way she slides, and never push.
  push-=run*tanh(s.u/.25)
  if(go<-.05&&s.u<.6&&steam)push=-1.4*(s.u>-2.4?1:0)
  const rudder=turn*(s.u<-.1?-1:1)*.95*min(1,abs(s.u)/2.6+s.power*.3)/(1+V/16);s.r+=(rudder-s.r)*(1-exp(-h*(s.onIce?1.6:2.6)))
  s.w+=(-s.u*s.r*.35)*h;s.w*=exp(-h*(s.onIce?.8:2.4))
  // Weight on the floats, less what the wings already carry. She rides up as she goes.
  const ride=ws+(s.onIce?0:min(.16,V*.009)),load=clamp(1-lift/G,0,1)
  s.vy+=((ride-s.y)*(s.onIce?90:17)*max(.35,load)-s.vy*(s.onIce?14:3.4))*h
  if(lift*cos(s.roll)>G*1.01&&V>wing.off-1&&!s.wreck){s.air=true;s.onIce=false;s.vy=max(s.vy,.35)}
 }
 s.u+=push*h;if(s.air)s.u=max(8,s.u);else if(abs(s.u)<.03&&!go)s.u=0
 if(!s.air&&!go&&!s.power&&abs(s.u)<.25)s.u*=exp(-h*3)
 const cs=cos(s.yaw),sn=sin(s.yaw)
 s.yaw+=s.r*h;s.x+=(sn*s.u+cs*s.w)*h;s.z+=(-cs*s.u+sn*s.w)*h;s.y=min(wing.top,s.y+s.vy*h)
 s.steer+=(turn*.5-s.steer)*(1-exp(-h*8))
 // --- down on the water
 if(s.air&&s.y<=ws&&s.vy<0){
  const icy=bearingIce(chart,s.x,s.z),sink=-s.vy,tilt=abs(s.roll),dug=max(0,-s.pitch-.2)
  s.material=icy?'ice':'water';s.onIce=icy;s.splash=max(s.splash,min(1,.12+sink*.13+tilt*.4))
  if(sink>8.5||tilt>.75||dug>.3){
   // She goes in. The water takes most of it, over a second and not at once.
   s.harm=max(s.harm,min(85,ceil(24+sink*3.5+tilt*18+V*.4)));s.knock=max(s.knock,sink);s.air=false;s.wreck=1;s.u*=.72;s.vy*=.3;s.vp-=1.4;s.y=ws-.25
  }else if(sink>4.6||tilt>.5){
   s.harm=max(s.harm,ceil((max(0,sink-4.6))*6+max(0,tilt-.5)*30+3));s.knock=max(s.knock,sink*.7);s.u*=.88;s.vy=sink*.3;s.vp+=(sink-3)*.12;s.y=ws
  }else if(sink>1.3){s.knock=max(s.knock,sink*.3);s.u*=.975;s.vy=sink*.26;s.vp+=.1*sink;s.y=ws}
  else{s.air=false;s.vy*=.4}
 }else if(s.air&&s.y<ws+.35&&V<wing.off-1.5)s.air=false
 if(!s.air){
  s.onIce=bearingIce(chart,s.x,s.z)
  if(s.wreck){s.wreck=max(0,s.wreck-h*.7);s.u*=exp(-h*1.5*s.wreck)}
 }
 // --- and what is in the way
 const probes=s.air?[[2.6,0],[0,-4.2],[0,4.2],[-3,0]]:[[3,0],[1.5,-1.5],[1.5,1.5],[-2.4,-1.3],[-2.4,1.3]]
 for(const [l,f] of probes){
  const px=s.x+sn*l+cs*f,pz=s.z-cs*l+sn*f,py=s.y+(s.air?l*sin(s.pitch)-f*-sin(s.roll)*-1:0),hit=inTheWay(chart,land,px,pz,py,s.air?.8:.5,s)
  if(!hit)continue
  if(hit===1){
   // Through the tops of the trees.
   if(s.knock<4)s.material='tree'
   s.knock=max(s.knock,4);if(!(s.brush>0)){s.harm=max(s.harm,9);s.brush=1}
   s.u*=exp(-h*2.2);s.vy=max(s.vy,2.2);s.vr+=-sign(f||turn||1)*.5*h;continue
  }
  let nx=0,nz=0;for(let i=0;i<12;i++){const a=i*PI/6;if(!inTheWay(chart,land,px+sin(a)*1.6,pz-cos(a)*1.6,py,.5)){nx+=sin(a);nz-=cos(a)}}
  let d=hypot(nx,nz);if(d<.5){nx=s.x-px;nz=s.z-pz;d=hypot(nx,nz)||1;}nx/=d;nz/=d
  const hard=strike(s,floats,px,pz,nx,nz,.2)
  if(hard>s.knock)s.material=s.surface
  s.knock=max(s.knock,hard);s.x+=nx*.05;s.z+=nz*.05
  if(hard>4)s.harm=max(s.harm,min(80,ceil(hard*(s.air?2.6:1.6))))
  if(s.air&&hard>3){s.lost=true;s.vp-=.5}
 }
 s.brush=max(0,(s.brush||0)-h)
 s.skid=s.onIce&&!s.air?clamp(abs(s.w)/3,0,1):0;s.bump=max(s.bump*exp(-h*6),s.knock/9)
}
