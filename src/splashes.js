import * as T from 'three'

// Whatever breaks the water: rings that spread and fade, and the drops that
// jump out of the middle. A fixed pool, so a hundred splashes cost two draws.
const {random,max,PI,sin,cos,sqrt}=Math
export function makeSplashes(scene,wave=()=>0,quality='balanced'){
 const clock={value:0},rings=28,drops=quality==='low'?96:220
 const pool=(n,corner,w,h)=>{
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(corner,3));g.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0,0,1,0],3));g.setIndex([0,2,1,1,2,3])
  const a=new T.InstancedBufferAttribute(new Float32Array(n*4),4),b=new T.InstancedBufferAttribute(new Float32Array(n*4).fill(-99),4)
  for(const q of [a,b])q.setUsage(T.DynamicDrawUsage)
  g.setAttribute('from',a);g.setAttribute('go',b);g.instanceCount=n;return {g,a,b,n,i:0,until:0}
 }
 const R=pool(rings,[-1,0,-1,1,0,-1,-1,0,1,1,0,1]),D=pool(drops,[-1,-1,0,1,-1,0,-1,1,0,1,1,0])
 const material=(name,vertex,project,fragment)=>{
  const m=new T.MeshStandardMaterial({name,color:0xffffff,roughness:.35,transparent:true,depthWrite:false})
  m.onBeforeCompile=s=>{
   s.uniforms.splashTime=clock
   s.vertexShader='uniform float splashTime;attribute vec4 from,go;varying vec3 vSplash;\n'+s.vertexShader.replace('#include <begin_vertex>',vertex)
   if(project)s.vertexShader=s.vertexShader.replace('#include <project_vertex>',project)
   s.fragmentShader='varying vec3 vSplash;\n'+s.fragmentShader.replace('#include <map_fragment>',fragment)
  }
  m.customProgramCacheKey=()=>name;return m
 }
 const ring=new T.Mesh(R.g,material('Rings',`
  float age=(splashTime-go.x)/go.y;vec3 transformed=vec3(position.x,0.,position.z)*from.w*(.22+.9*sqrt(clamp(age,0.,1.)))*step(0.,age)*step(age,1.)+from.xyz;
  vSplash=vec3(position.xz,age);`,null,`
  float r=length(vSplash.xy),t=vSplash.z,w=.05+.05*t,a=0.;
  a+=exp(-pow((r-.93)/w,2.));a+=.7*exp(-pow((r-.66)/w,2.))*step(.12,t);a+=.5*exp(-pow((r-.4)/w,2.))*step(.25,t);
  a+=.8*smoothstep(.5,.0,r)*pow(1.-min(1.,t*2.6),2.);
  diffuseColor.a=clamp(a*.62*pow(1.-t,1.4),0.,1.);if(diffuseColor.a<.004)discard;`))
 const drop=new T.Mesh(D.g,material('Drops',`
  float age=splashTime-go.w;vec3 transformed=from.xyz+vec3(go.x,go.y-4.9*age,go.z)*age;
  float live=step(0.,age)*step(age,1.6)*step(from.y-.05,transformed.y);vSplash=vec3(position.xy,live);`,`
  vec4 mvPosition=modelViewMatrix*vec4(transformed,1.);mvPosition.xy+=position.xy*vec2(.8,1.25)*from.w*live;gl_Position=projectionMatrix*mvPosition;`,`
  float q=dot(vSplash.xy,vSplash.xy);if(q>1.||vSplash.z<.5)discard;diffuseColor.a=.8*(1.-q*q);`))
 for(const m of [ring,drop]){m.frustumCulled=false;m.renderOrder=5;m.visible=false;m.name=m.material.name;scene.add(m)}
 const put=(P,a,b)=>{P.a.setXYZW(P.i,...a);P.b.setXYZW(P.i,...b);P.i=(P.i+1)%P.n;P.a.needsUpdate=P.b.needsUpdate=true}
 return {
  // size is about how far the rings run, in metres. wet: how many drops.
  at(x,z,size=1,{wet=1,y=wave(x,z)}={}){
   const t=clock.value,life=1.3+.5*size
   put(R,[x,y+.045,z,size*1.25],[t,life,0,0]);R.until=max(R.until,t+life)
   const n=Math.round((quality==='low'?6:13)*wet*sqrt(size))
   for(let i=0;i<n;i++){const a=random()*2*PI,v=(.4+random())*sqrt(size);put(D,[x+.1*size*sin(a),y+.03,z+.1*size*cos(a),(.012+.02*random())*(.6+.5*size)],[v*sin(a),1.4+2.4*random()*sqrt(size),v*cos(a),t])}
   D.until=t+1.6
  },
  update(dt){clock.value+=dt;ring.visible=clock.value<R.until;drop.visible=clock.value<D.until}
 }
}
