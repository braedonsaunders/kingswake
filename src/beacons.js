import * as T from 'three'
import {sites,toWorld} from '../shared/sites.js'

// Lights that carry. A lit tower is seen from the far shore long before any of
// its stone is, so these are drawn on their own at any distance.
// Two long fans of light through whatever haze is on the lake.
export function beacon({length=2600,colour=[.55,1,.92],spread=.028}={}){
 const g=new T.BufferGeometry(),v=[],s=[]
 // Cut fine enough that the soft edge survives being drawn in perspective.
 const long=18,wide=6,at=(f,i,j)=>{const t=(i/long)**1.6;v.push(f*(3+length*t),0,0);s.push(t,j/wide*2-1)}
 for(const f of [-1,1])for(let i=0;i<long;i++)for(let j=0;j<wide;j++)for(const [p,q] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]])at(f,i+p,j+q)
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('along',new T.Float32BufferAttribute(s,2))
 const m=new T.ShaderMaterial({name:'Beacon',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{power:{value:0},tint:{value:new T.Color(...colour)}},
  vertexShader:`attribute vec2 along;varying vec2 q;varying float fade;void main(){q=along;
   vec3 a=(modelMatrix*vec4(position,1.)).xyz,o=(modelMatrix*vec4(0.,0.,0.,1.)).xyz,d=normalize(a-o),e=normalize(cross(d,normalize(a-cameraPosition)));
   float w=(.9+${spread.toFixed(4)}*${length.toFixed(1)}*along.x)*along.y;fade=pow(max(0.,dot(normalize(cameraPosition-o),d)),24.);
   gl_Position=projectionMatrix*viewMatrix*vec4(a+e*w,1.);}`,
  fragmentShader:`uniform float power;uniform vec3 tint;varying vec2 q;varying float fade;void main(){float e=1.-q.y*q.y;float a=e*e*(pow(1.-q.x,2.2)*.5+.02*(1.-q.x))*(1.+5.*fade)*power;gl_FragColor=vec4(tint*a,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`})
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=6;o.name='Beacon'
 return o
}
// A light that stays the size of a star however far off it is.
export function glowball(hex,size=15){
 const m=new T.ShaderMaterial({name:'Far light',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{power:{value:0},tint:{value:new T.Color(hex)}},
  vertexShader:`varying vec2 q;void main(){q=position.xy;vec4 v=modelViewMatrix*vec4(0.,0.,0.,1.);float w=max(${size.toFixed(1)},-v.z*.011);v.xy+=position.xy*w;v.xyz*=.985;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`uniform float power;uniform vec3 tint;varying vec2 q;void main(){float d=dot(q,q)*4.;if(d>1.)discard;float a=max(0.,.045/(d+.03)-.0437)*power;gl_FragColor=vec4(tint*a*1.6+vec3(a*a*.8),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`})
 const o=new T.Mesh(new T.PlaneGeometry(1,1),m);o.frustumCulled=false;o.renderOrder=6;o.name='Far light'
 return o
}

export function makeBeacons(scene,g){
 const list=sites.flatMap(s=>[s.beacon||[]].flat().map(o=>[s,o])).map(([s,o])=>{
  const p=toWorld(s,o.x||0,o.z||0),halo=glowball(o.colour,o.size||15),beam=o.sweep?beacon({length:o.reach||2600,colour:new T.Color(o.colour).toArray()}):null
  for(const m of [halo,beam])if(m){m.position.set(p.x,s.y+o.y,p.z);scene.add(m)}
  return {s,o,halo,beam,lit:0}
 })
 return (dt,eye)=>{
  const night=1-(g.day??1),open=g.w?.province?.sites?.open||{}
  for(const q of list){
   q.lit=T.MathUtils.damp(q.lit,!q.o.gate||open[q.s.id+'.'+q.o.gate]?1:0,.7,dt)
   const on=q.lit>.01,flicker=q.o.flame?1+.13*Math.sin(g.clock*9.1+q.s.index)+.08*Math.sin(g.clock*17.3):1
   // A flame seen from beside it is only as big as it is.
   const near=q.o.flame&&eye?.14+.86*T.MathUtils.smoothstep(q.halo.position.distanceTo(eye),14,95):1
   q.halo.visible=on;q.halo.material.uniforms.power.value=q.lit*(q.o.night?night:.1+.9*night)*flicker*near
   if(q.beam){q.beam.visible=on;q.beam.rotation.y=g.clock*q.o.sweep;q.beam.material.uniforms.power.value=q.lit*(.04+.96*night)}
  }
 }
}
