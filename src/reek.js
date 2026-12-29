import * as T from 'three'
// Smoke belongs to the air it was let go in. Every puff is where the funnel was
// when it came out, and has been with the wind since.
export function reek(u,n){
 const g=new T.InstancedBufferGeometry(),q=new T.PlaneGeometry(1,1);g.index=q.index;g.attributes={...q.attributes}
 const site=new T.InstancedBufferAttribute(new Float32Array(n*4),4).setUsage(T.DynamicDrawUsage),habit=new T.InstancedBufferAttribute(new Float32Array(n*3),3).setUsage(T.DynamicDrawUsage)
 g.setAttribute('site',site);g.setAttribute('habit',habit);g.instanceCount=0
 const m=new T.ShaderMaterial({name:'Steamer smoke',transparent:true,depthWrite:false,uniforms:{day:u.day,density:{value:0},nearFade:{value:14}},
  vertexShader:`attribute vec4 site;attribute vec3 habit;varying vec2 q;varying vec3 k;varying float far;
   void main(){k=habit;float a=habit.y*6.283+habit.x*1.3;q=mat2(cos(a),sin(a),-sin(a),cos(a))*(uv*2.-1.);vec4 e=viewMatrix*vec4(site.xyz,1.);far=length(e.xyz);e.xy+=position.xy*site.w*2.;gl_Position=projectionMatrix*e;}`,
  fragmentShader:`uniform float day,density,nearFade;varying vec2 q;varying vec3 k;varying float far;
   float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
   float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
   void main(){float r=dot(q,q);if(r>1.)discard;vec2 p=q*2.1+k.y*37.;float b=n(p)*.55+n(p*2.3+k.x)*.3+n(p*5.1)*.15;
    float a=(1.-smoothstep(.0,1.,r+.72*(b-.5)))*(1.-smoothstep(.56,1.,r))*k.z*smoothstep(2.,nearFade,far);
    float shade=max(.06,mix(.18,.57,k.x)+.24*(b-.5)+.07*q.y);
    // A dozen overlapping puffs can make a solid streak. Reduce the optical
    // depth per puff after sunset, especially when seen against the water.
    float night=1.-smoothstep(.02,.52,day);
    float fire=(1.-smoothstep(.002,.04,k.x))*(1.-r);
    vec3 dusk=vec3(.042,.052,.065)*(.61+.7*shade)+vec3(.34,.115,.029)*fire;
    vec3 c=mix(shade*vec3(.67,.65,.62)*max(day,.36),dusk,night);
    a*=mix(1.,.14+.1*fire,night);
    a*=exp(-pow(density*far*.55,2.));if(a<.004)discard;gl_FragColor=vec4(c,a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`})
 const mesh=new T.Mesh(g,m);mesh.frustumCulled=false;mesh.renderOrder=7;mesh.name='Steamer smoke';return {mesh,site,habit,m}
}
