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
 const pairs=sites.flatMap(s=>[s.beacon||[]].flat().map(o=>[s,o])),n=pairs.length
 // All site halos share one instanced draw so distant lights cost a single call.
 const at=new Float32Array(n*3),tint=new Float32Array(n*3),size=new Float32Array(n),pow=new Float32Array(n),col=new T.Color()
 const list=pairs.map(([s,o],i)=>{
  const p=toWorld(s,o.x||0,o.z||0),y=s.y+o.y,beam=o.sweep?beacon({length:o.reach||2600,colour:col.set(o.colour).toArray()}):null
  at[i*3]=p.x;at[i*3+1]=y;at[i*3+2]=p.z
  col.set(o.colour);tint[i*3]=col.r;tint[i*3+1]=col.g;tint[i*3+2]=col.b
  size[i]=o.size||15
  if(beam){beam.position.set(p.x,y,p.z);scene.add(beam)}
  return {s,o,x:p.x,y,z:p.z,beam,lit:0}
 })
 const base=new T.PlaneGeometry(1,1),geo=new T.InstancedBufferGeometry()
 geo.index=base.index;geo.setAttribute('position',base.attributes.position);geo.instanceCount=n;base.dispose()
 geo.setAttribute('at',new T.InstancedBufferAttribute(at,3))
 geo.setAttribute('tint',new T.InstancedBufferAttribute(tint,3))
 geo.setAttribute('size',new T.InstancedBufferAttribute(size,1))
 const powAttr=new T.InstancedBufferAttribute(pow,1);powAttr.setUsage(T.DynamicDrawUsage)
 geo.setAttribute('power',powAttr)
 const mat=new T.ShaderMaterial({name:'Far light',transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec3 at,tint;attribute float size,power;varying vec2 q;varying vec3 vTint;varying float vPower;void main(){
   if(power<=.0005){gl_Position=vec4(2.,2.,2.,1.);return;}
   q=position.xy;vTint=tint;vPower=power;vec4 v=modelViewMatrix*vec4(at,1.);float w=max(size,-v.z*.011);v.xy+=position.xy*w;v.xyz*=.985;gl_Position=projectionMatrix*v;}`,
  fragmentShader:`varying vec2 q;varying vec3 vTint;varying float vPower;void main(){float d=dot(q,q)*4.;if(d>1.)discard;float a=max(0.,.045/(d+.03)-.0437)*vPower;gl_FragColor=vec4(vTint*a*1.6+vec3(a*a*.8),1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   }`})
 const halos=new T.Mesh(geo,mat);halos.frustumCulled=false;halos.renderOrder=6;halos.name='Far lights';halos.matrixAutoUpdate=false
 if(n)scene.add(halos)
 return (dt,eye)=>{
  const night=1-(g.day??1),open=g.w?.province?.sites?.open||{}
  let any=false,dirty=false
  for(let i=0;i<n;i++){
   const q=list[i]
   q.lit=T.MathUtils.damp(q.lit,!q.o.gate||open[q.s.id+'.'+q.o.gate]?1:0,.7,dt)
   const on=q.lit>.01,flicker=q.o.flame?1+.13*Math.sin(g.clock*9.1+q.s.index)+.08*Math.sin(g.clock*17.3):1
   // A flame seen from beside it is only as big as it is.
   const dist=eye?Math.hypot(q.x-eye.x,q.y-eye.y,q.z-eye.z):999
   const near=q.o.far?T.MathUtils.smoothstep(dist,120,260):q.o.flame?.14+.86*T.MathUtils.smoothstep(dist,14,95):1
   const val=on?q.lit*(q.o.night?night:.1+.9*night)*flicker*near:0
   if(val>.0005)any=true
   if(Math.abs(val-pow[i])>1e-4||(!val&&pow[i])){pow[i]=val;dirty=true}
   if(q.beam){
    const bp=on?q.lit*(.04+.96*night):0
    q.beam.visible=bp>.0005
    if(q.beam.visible){q.beam.rotation.y=g.clock*q.o.sweep;q.beam.material.uniforms.power.value=bp}
   }
  }
  halos.visible=any
  if(any&&dirty)powAttr.needsUpdate=true
 }
}
