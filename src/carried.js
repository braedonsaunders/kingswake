// The light somebody carries through a street at night: a shine round the glass
// and a round of the paving brought up out of the dark. The ground is not
// painted over but multiplied, so cobbles stay cobbles.
import * as T from 'three'
const {cos,sin}=Math,cap=40
export function makeCarried(root,glow){
 const base=new T.PlaneGeometry(1,1),set=()=>new T.InstancedBufferAttribute(new Float32Array(cap*4),4).setUsage(T.DynamicDrawUsage)
 const layer=(name,site,more)=>{
  const g=new T.InstancedBufferGeometry();g.index=base.index;Object.assign(g.attributes,base.attributes);g.setAttribute('site',site);g.instanceCount=0
  const m=new T.Mesh(g,new T.ShaderMaterial({name,transparent:true,depthWrite:false,...more}));m.name=name;m.frustumCulled=false;m.visible=false;root.add(m);return m
 }
 const site=set()
 const pool=layer('Lantern light',site,{blending:T.CustomBlending,blendSrc:T.DstColorFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-6,
  vertexShader:'attribute vec4 site;varying vec2 q;varying float k;void main(){q=uv*2.-1.;k=site.w;vec4 e=viewMatrix*vec4(site.x+position.x*6.4,site.y+.035,site.z-position.y*6.4,1.);gl_Position=projectionMatrix*e;}',
  fragmentShader:'varying vec2 q;varying float k;void main(){float d=dot(q,q)*10.2,a=(1./(1.+d*d*.3+d)-.0072)*k;if(a<.002)discard;gl_FragColor=vec4(vec3(4.,2.,.65)*a,1.);}'})
 const shine=layer('Lantern shine',site,{blending:T.AdditiveBlending,
  vertexShader:'attribute vec4 site;varying vec2 q;varying float k;void main(){q=uv*2.-1.;k=site.w;vec4 e=viewMatrix*vec4(site.x,site.y+.6,site.z,1.);float D=length(e.xyz);e.xy+=position.xy*(1.05+D*.012);e.z+=.22;gl_Position=projectionMatrix*e;}',
  fragmentShader:`varying vec2 q;varying float k;void main(){float r=dot(q,q),a=max(0.,.04/(r+.04)-.0385)*k;if(a<.003)discard;gl_FragColor=vec4(vec3(1.,.57,.21)*a*2.1,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 pool.renderOrder=2;shine.renderOrder=6;let n=0
 return {
  start(){n=0},
  // Held low in the right hand, and never quite steady.
  add(q,t){if(n>=cap)return;const c=cos(q.a),s=sin(q.a),i=q.offset*7,x=q.x+c*.46*q.size-s*.06,z=q.z-s*.46*q.size-c*.06,k=(.92+.08*sin(t*7.3+i)*sin(t*3.1+i*2))*Math.min(1,(q.since||0)+.4);site.setXYZW(n++,x,q.y,z,k);glow?.(x,q.y+.62,z,k*8)},
  done(){for(const m of [pool,shine]){m.visible=n>0;m.geometry.instanceCount=n}if(n)site.needsUpdate=true},
  dispose(){for(const m of [pool,shine]){m.removeFromParent();m.geometry.dispose();m.material.dispose()}},
 }
}
