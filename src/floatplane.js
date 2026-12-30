import * as T from 'three'
import {exhaust} from './carriages.js'
import {dressed} from './dress.js'
import {paintPlane} from './dealers.js'
import {fits,ride,sit,take} from './rides.js'
// The floatplane: what moves on her while she flies, and whoever has the stick.
const {abs,max,min,exp,PI}=Math
export function floatplane(look){
 const root=new T.Group(),base=ride('plane',look?.paint?o=>paintPlane(o,look.paint):null),{hip,stick,lever,thigh,calf,vent}=fits.plane,steam=exhaust(root,...vent)
 // A turning propeller is a disc of light and not two blades standing still.
 const disc=new T.Mesh(new T.CircleGeometry(1.45,40),blur());disc.position.set(0,1.795,-1.42);disc.renderOrder=4;disc.visible=false
 root.add(base.root,disc)
 let person,spun=0,rate=0,climb=0,roll=0,yaw=0
 function update(p,t,dt,v,d,day,first){
  const power=v.throttle||0,k=1-exp(-dt*9),want=power*62+min(20,abs(v.v)*.5)
  base.near(d,day<.42&&d<(v.flight?900:90))
  rate+=(want-rate)*(1-exp(-dt*1.8));spun=(spun+rate*dt)%(2*PI)
  const fast=min(1,max(0,(rate-16)/22))
  base.turn('prop',o=>{o.rotation.z=spun;o.visible=fast<.98});disc.visible=fast>.02;disc.material.uniforms.k.value=fast;disc.material.uniforms.day.value=max(.05,day??1);disc.material.uniforms.spin.value=spun
  // The surfaces show what the hand asks for: nose up, the elevator goes up.
  climb+=(max(-1,min(1,(v.pull??((v.pitch||0)*2.2))))-climb)*k;roll+=(max(-1,min(1,(v.steer||0)*2))-roll)*k;yaw+=(max(-1,min(1,(v.steer||0)*2))-yaw)*k
  base.turn('elevator',o=>{o.rotation.x=-climb*.4});base.turn('rudder',o=>{o.rotation.y=yaw*.36})
  base.turn('aileron_l',o=>{o.rotation.x=roll*.34});base.turn('aileron_r',o=>{o.rotation.x=-roll*.34})
  steam.update(t,power>.01?max(2,v.v):0,day)
  if(!p){person?.group.removeFromParent();person=null;return}
  if(!person){person=dressed(p,false);root.add(person.group)}
  person.update(t,0,0,false,{...p,tool:'hands',travel:null})
  sit(person,hip,{first,thigh,calf,roll:-roll*.05})
  take(person,1,[stick[0]+roll*.05,stick[1],stick[2]+climb*.06],[-.3,-.5,-1]);take(person,-1,[lever[0],lever[1],lever[2]-.07*power],[.1,-.4,-1])
 }
 return {root,update,dispose(){steam.dispose();disc.geometry.dispose();disc.material.dispose();base.dispose();root.removeFromParent()}}
}
const blur=()=>new T.ShaderMaterial({name:'Propeller',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{k:{value:0},day:{value:1},spin:{value:0}},
 vertexShader:'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform float k,day,spin;varying vec2 q;
  void main(){float r=length(q),a=atan(q.y,q.x);float blade=.5+.5*cos(2.*(a-spin*.12));
   float tip=smoothstep(.93,.95,r)*(1.-smoothstep(.985,1.,r));
   float o=k*(1.-smoothstep(.96,1.,r))*smoothstep(.06,.2,r)*(.10+.10*blade*blade+.16*tip);
   gl_FragColor=vec4(mix(vec3(.21,.12,.06),vec3(.75,.55,.26),tip)*day,o);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
