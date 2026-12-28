import * as T from 'three'

// Project half-metre rulings onto the actual piece. The shader uses local
// distances from the site so the fine lines stay still far from the origin.
export function buildGhost(){
 const ink=new T.Color(),origin=new T.Vector3()
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:true,polygonOffset:true,polygonOffsetFactor:-1,
  uniforms:{ink:{value:ink},origin:{value:origin}},
  vertexShader:`
   uniform vec3 origin;
   varying vec3 p,n,eye;
   void main(){
    vec4 local=vec4(position,1.);
    #ifdef USE_INSTANCING
     local=instanceMatrix*local;
    #endif
    p=(modelMatrix*local).xyz-origin;
    n=normalize(normalMatrix*normal);
    vec4 view=modelViewMatrix*local;
    eye=-view.xyz;
    gl_Position=projectionMatrix*view;
   }`,
  fragmentShader:`
   uniform vec3 ink;
   varying vec3 p,n,eye;
   void main(){
    vec3 a=p*2.,w=fwidth(a);
    vec3 line=(1.-smoothstep(vec3(0.),w+.0001,abs(fract(a+.5)-.5)))*step(vec3(.0001),w);
    float grid=max(line.x,max(line.y,line.z));
    vec3 face=normalize(n);
    float rim=pow(1.-abs(dot(face,normalize(eye))),2.);
    float light=.44+.34*dot(face,vec3(-.32,.75,.57));
    gl_FragColor=vec4(ink*(light+.6*rim+.28*grid)+.17*rim,.53+.25*rim+.17*grid);
    #include <colorspace_fragment>
   }`
 })
 function apply(group){
  group.traverse(m=>{
   if(!m.isMesh)return
   if(m.userData.localMaterial){m.material.dispose();m.userData.localMaterial=false}
   m.material=material;m.castShadow=m.receiveShadow=false
   m.renderOrder=84
  })
 }
 function set(b,error,strip){
  origin.set(b.x,b.y,b.z)
  ink.setHex(error?0xff7057:strip?0xffb452:0x58ffda)
 }
 return {apply,set}
}
