import * as T from 'three'
import {lightUniforms} from './light.js'
// What wheels and hooves throw up: dust off a dry road, snow, or spray from a
// puddle. One batch of soft puffs for everything that drives, each of them left
// in the air where it was thrown.
const {min,max,random}=Math,room=160
export function rideDust(scene){
 const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes={...q.attributes}
 const site=new T.InstancedBufferAttribute(new Float32Array(room*4),4).setUsage(T.DynamicDrawUsage),hue=new T.InstancedBufferAttribute(new Float32Array(room*4),4).setUsage(T.DynamicDrawUsage)
 g.setAttribute('site',site);g.setAttribute('hue',hue);g.instanceCount=0
 const day={value:1},m=new T.ShaderMaterial({name:'Ride dust',transparent:true,depthWrite:false,uniforms:{...lightUniforms(),day},
  vertexShader:`attribute vec4 site,hue;varying vec2 p;varying vec4 k;varying float far;
   void main(){k=hue;float a=hue.a*41.;p=mat2(cos(a),sin(a),-sin(a),cos(a))*(uv*2.-1.);vec4 e=viewMatrix*vec4(site.xyz,1.);far=length(e.xyz);e.xy+=position.xy*site.w*2.;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform float day;varying vec2 p;varying vec4 k;varying float far;
   float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){float r=dot(p,p);if(r>1.)discard;float s=fract(k.a*17.),b=n(p*1.9+s*37.)*.6+n(p*4.3+s*11.)*.4;
    float a=(1.-smoothstep(0.,1.,r+.9*(b-.5)))*(1.-smoothstep(.5,1.,r))*fract(k.a)*smoothstep(.7,2.6,far);if(a<.004)discard;
    gl_FragColor=vec4(k.rgb*(.78+.4*b)*mix(.035,1.,day),a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=6;mesh.name='Ride dust';scene.add(mesh)
 const puffs=[]
 return {
  // tone: linear colour. a: how thick, 0 to 1. r: how big it gets.
  puff(x,y,z,vx,vz,tone,a,r=.8,rise=.5,spray=false){if(puffs.length>=room)puffs.shift();puffs.push({x,y,z,vx,vz,vy:rise*(.6+.8*random()),tone,a,r:r*(.7+.6*random()),s:Math.floor(random()*97),t:0,spray,life:spray?.36+.27*random():.9+.9*random()})},
  update(dt,light){
   day.value=min(1,max(0,light));let n=0
   for(const o of puffs){
    o.t+=dt/o.life;if(o.t>=1)continue
    const slow=Math.exp(-dt*2.4);o.vx*=slow;o.vz*=slow;o.vy=o.spray?o.vy-9.8*dt:o.vy*slow;o.x+=o.vx*dt;o.z+=o.vz*dt;o.y+=o.vy*dt
    puffs[n]=o;site.setXYZW(n,o.x,o.y+.1,o.z,.12+o.r*Math.sqrt(o.t));hue.setXYZW(n,...o.tone,o.s+min(.98,o.a*min(1,o.t*9)*(1-o.t)**1.4));n++
   }
   puffs.length=n;g.instanceCount=n;mesh.visible=n>0;site.needsUpdate=hue.needsUpdate=n>0
  }}
}
