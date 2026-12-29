import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {waveCount} from './highseasFields.js'
import {overheadGLSL} from './overhead.js'

// One point draw for the bow and one instanced draw for a shower. Each
// particle has a stable trajectory on the GPU. No per-droplet CPU traffic.
const common=`
 #include <common>
 #include <logdepthbuf_pars_vertex>
 uniform vec2 wind;
 uniform float energy,time,drive,rain;
 varying float opacity;
`

function bowSpray(scene,u,quality){
 const count=quality==='low'?196:quality==='high'?1140:684,rand=seeded(5064)
 u.pointScale={value:1}
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(Float32Array.from({length:count*3},rand),3))
 geo.setAttribute('jet',new T.BufferAttribute(Float32Array.from({length:count*2},rand),2))
 const mat=new T.ShaderMaterial({
  name:'Windblown spray',uniforms:u,transparent:true,depthWrite:false,
  vertexShader:common+`
   uniform vec4 ship;
   uniform vec2 size;
   uniform vec3 impact;
   uniform float pointScale;
   attribute vec2 jet;
   varying float shine;
   void main(){
    float side=step(.5,position.x)*2.-1.;
    float mist=step(.827,jet.x);
    float power=(.76+.24*impact.z)*drive;
    // Keep the frequency fixed for each droplet. Changing its frequency
    // with every impact would also change its age by time * deltaRate.
    float v=1.04+2.75*position.z+mist*.41;
    float rate=ceil(256.*4.905/v)/256.;
    float t=fract(position.y+time*rate);
    float age=t/rate;
    float h=(v*age-4.905*age*age)*(.36+.75*power);
    float aft=.057+.34*jet.y;
    vec2 normal=vec2(-ship.w,ship.z)*side;
    float width=size.y*(.074+1.1*sqrt(aft)+.43*aft);
    vec2 xz=ship.xy+ship.zw*(size.x*(1.-aft)-age*(1.5+4.4*power));
    xz+=normal*(width+age*(.72+jet.x*3.72)*power);
    xz+=wind*age*age*energy*(.43+1.54*mist);
    float y=mix(impact.x,impact.y,step(0.,side))+.11*power+h;
    vec3 eye=mat3(viewMatrix)*vec3(xz.x,y-cameraPosition.y,xz.y);
    gl_Position=projectionMatrix*vec4(eye,1.);
    gl_PointSize=clamp(pointScale*(7.+15.*position.z+mist*(73.+163.*t))/max(1.,-eye.z),
                       1.,pointScale*mix(8.,46.,mist));
    opacity=sin(3.14159*t)*power*mix(.32+.5*jet.x,.056,mist);
    shine=(1.-mist)*position.z*position.z;
    #include <logdepthbuf_vertex>
   }`,
  fragmentShader:`
   #include <logdepthbuf_pars_fragment>
   uniform vec3 radiance;
   uniform float day,storm;
   varying float opacity,shine;
   void main(){
    #include <logdepthbuf_fragment>
    vec2 uv=(gl_PointCoord-.5)*vec2(1.,.88);
    float fade=1.-smoothstep(.0,.236,dot(uv,uv));
    vec3 c=vec3(.55,.81,.83)*(.12+.88*day)*(1.-.44*storm)+radiance*(.32+shine*.54);
    gl_FragColor=vec4(c,opacity*fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 const spray=new T.Points(geo,mat)
 const viewport=new T.Vector4()
 spray.onBeforeRender=(renderer,scene,camera)=>{
  renderer.getCurrentViewport(viewport)
  u.pointScale.value=T.MathUtils.clamp(viewport.w*camera.projectionMatrix.elements[5]/904,.58,3)
 }
 spray.frustumCulled=false
 spray.name='Bow spray'
 spray.renderOrder=-7
 scene.add(spray)
 return spray
}

function squall(scene,u,quality){
 const count=quality==='low'?1000:quality==='high'?5100:2900,rand=seeded(6801)
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
 geo.setIndex([0,1,2,2,1,3])
 geo.setAttribute('seed',new T.InstancedBufferAttribute(Float32Array.from({length:count*4},rand),4))
 geo.instanceCount=count
 const drops=new T.Mesh(geo,new T.ShaderMaterial({
  name:'Driving rain',uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:common+`
   attribute vec4 seed;
   uniform vec3 rainOffset,canalUV;
   uniform sampler2D canal,quay;
   uniform vec4 pierBasis;
   uniform float harbourFade;
   varying vec2 st;
   ${overheadGLSL}
   void main(){
    // Retain positions across turns. The soft edge of the moving volume
    // hides re-entry on the opposite face, including during fast travel.
    vec3 p=(fract(seed.xyz+rainOffset)-.5)*vec3(34.,24.,34.);
    float edge=smoothstep(.0,2.,17.-length(p.xz))*smoothstep(.0,2.,12.-abs(p.y));
    // Keep rainfall above tunnel roofs and solid buildings. Test each
    // drop individually so rain still falls outside an open entrance.
    float roof=.0;
    if(canalUV.z>.0)roof=texture2D(canal,(p.xz+canalUV.xy)*canalUV.z+.5).b*48.;
    if(harbourFade>.0){
     vec2 q=p.xz+pierBasis.xy;
     vec2 uv=vec2(dot(q,pierBasis.zw),dot(q,vec2(-pierBasis.w,pierBasis.z)));
     roof=max(roof,texture2D(quay,uv/120.+.5).b*(255./9.));
    }
    roof=max(roof,overheadOf(p.xz));
    edge*=smoothstep(-.09,.17,p.y+cameraPosition.y-roof);
    float dist=length(p);
    vec3 velocity=vec3(wind.x*energy*.34,-1.,wind.y*energy*.34);
    vec3 view=mat3(viewMatrix)*p;
    vec3 line=mat3(viewMatrix)*velocity;
    vec2 perpendicular=normalize(vec2(-line.y,line.x)+vec2(.00001));
    view+=line*(position.y-.5)*(.15+.45*seed.w);
    view.xy+=position.x*perpendicular*(.004+.001*dist);
    gl_Position=projectionMatrix*vec4(view,1.);
    opacity=smoothstep(.7,5.,dist)*edge*rain*(.16+.3*seed.w);
    st=position.xy;
    #include <logdepthbuf_vertex>
   }`,
  fragmentShader:`
   #include <logdepthbuf_pars_fragment>
   uniform float day,flash;
   varying vec2 st;
   varying float opacity;
   void main(){
    #include <logdepthbuf_fragment>
    float fade=max(.0,1.-abs(st.x))*sin(3.14159*clamp(st.y,.0,1.));
    vec3 c=vec3(.49,.626,.764)*(.2+.8*day+flash);
    gl_FragColor=vec4(c,opacity*fade);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 drops.name='Rain'
 drops.frustumCulled=false
 drops.renderOrder=14
 scene.add(drops)
 return drops
}

// Wind shears mist off the leading edge of the steepest waves in a
// squall. Evaluate each wave back at the particle's launch time so the
// mist leaves the advancing crest, then travels independently of it.
function spindrift(scene,u,quality){
 if(quality==='low')return null
 const count=quality==='high'?8600:4600,rand=seeded(5192)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(Float32Array.from({length:3*count},rand),3))
 geometry.setAttribute('life',new T.BufferAttribute(Float32Array.from({length:count},rand),1))
 const mist=new T.Points(geometry,new T.ShaderMaterial({
  name:'Spindrift',uniforms:u,transparent:true,depthWrite:false,
  vertexShader:common+`
   uniform vec4 train[${waveCount}],detailWindow;
   uniform sampler2D coast;
   uniform vec2 pattern;
   uniform float pointScale;
   attribute float life;
   varying vec2 across,patchUV;
   void main(){
    vec2 p=(fract(position.xy-pattern/64.)-.5)*64.;
    float dist=length(p);
    float rate=floor(256.+145.*life)/256.;
    float age=fract(position.z+time*rate);
    float t=age/rate;
    float h=.0,tip=.0;
    for(int i=0;i<${waveCount};i++){
     vec4 q=train[i];
     float k=length(q.xy);
     float s=sin(dot(p,q.xy)+q.z+t*sqrt(9.81*k));
     h+=q.w*(s+.09*(2.*s*s-1.));
     tip+=q.w*k*s;
    }
    float depth=(texture2D(coast,p*detailWindow.z+detailWindow.xy).r*255.-84.)*detailWindow.w;
    float radius=smoothstep(3.,8.,dist)*(1.-smoothstep(24.,31.,dist));
    float exposed=smoothstep(.136,.309,tip)*smoothstep(1.2,4.,depth);
    float blow=smoothstep(1.19,1.83,energy)*exposed*radius;
    p+=wind*energy*t*(1.02+2.9*life);
    h+=.11+age*(1.-age)*(1.08+1.53*life);
    vec3 view=mat3(viewMatrix)*vec3(p.x,h-cameraPosition.y,p.y);
    vec3 drift=mat3(viewMatrix)*vec3(wind.x,.39,wind.y);
    across=normalize(vec2(drift.x,-drift.y)+vec2(.0001));
    patchUV=position.xy+vec2(-.09*age,.0);
    opacity=sin(3.14159*age)*blow*(.27-.1*age);
    gl_Position=projectionMatrix*vec4(view,1.);
    gl_PointSize=opacity>.001?clamp(pointScale*(168.+667.*age)/max(1.,-view.z),2.,145.):1.;
    #include <logdepthbuf_vertex>
   }`,
  fragmentShader:`
   #include <logdepthbuf_pars_fragment>
   uniform sampler2D turbulence;
   uniform float day,flash;
   varying vec2 across,patchUV;
   varying float opacity;
   void main(){
    #include <logdepthbuf_fragment>
    vec2 p=gl_PointCoord-.5;
    vec2 st=vec2(dot(across,p),dot(vec2(-across.y,across.x),p)*1.91);
    vec4 wisp=texture2D(turbulence,patchUV+st*vec2(.17,.11));
    float edge=max(.0,1.-4.*dot(st,st));
    float alpha=opacity*edge*edge*smoothstep(.21,.76,wisp.r+.32*(wisp.g-.5));
    gl_FragColor=vec4(vec3(.52,.72,.82)*(.14+.86*day+flash),alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 mist.renderOrder=-6
 mist.frustumCulled=false
 mist.name='Mist off the crests'
 scene.add(mist)
 return mist
}

export function spray(scene,u,quality,wave){
 const offset=new T.Vector3(),impact=new T.Vector3()
 u.rainOffset={value:offset};u.impact={value:impact}
 const bow=bowSpray(scene,u,quality),rain=squall(scene,u,quality)
 const mist=spindrift(scene,u,quality)
 if(mist)mist.onBeforeRender=bow.onBeforeRender
 let fall=0,east=0,south=0
 return function update(dt,camera,helm){
  bow.visible=!helm.ashore&&u.drive.value>.043
  if(mist)mist.visible=!u.submerged.value&&u.energy.value>1.21
  if(bow.visible){
   const {z:dx,w:dz}=u.ship.value
   const {x:length,y:beam}=u.size.value
   const x=helm.x+dx*length*.86,z=helm.z+dz*length*.86
   const a=wave(x+dz*beam*.58,z-dx*beam*.58)
   const b=wave(x-dz*beam*.58,z+dx*beam*.58)
   const hit=wave(x+dx,z+dz)-wave(x-dx,z-dz)
   impact.set(a,b,T.MathUtils.clamp(.5+hit*2,0,1))
  }
  rain.visible=!u.submerged.value&&u.rain.value>.002
  if(rain.visible){
   const speed=dt*14.8,wind=u.wind.value
   east+=wind.x*speed*u.energy.value*.34
   south+=wind.y*speed*u.energy.value*.34
   fall-=speed
   const {x,y,z}=camera.position
   offset.set(((east-x)/34)%1,((fall-y)/24)%1,((south-z)/34)%1)
  }
 }
}

// World-anchored veils of steam at the waterline. Two repeat distances
// avoid a visible moving wall at the edge of the box. Both layers advect
// with the same wind history as the clouds, even on a long passage.
export function lakeSteam(scene,u,quality){
 const rand=seeded(730),count=quality==='low'?50:112
 const seed=new Float32Array(count*4)
 for(let i=0;i<count;i++){
  seed[4*i]=rand()
  seed[4*i+1]=rand()
  seed[4*i+2]=rand()
  seed[4*i+3]=rand()
 }
 const geo=new T.InstancedBufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3))
 geo.setIndex([0,1,2,2,1,3])
 geo.setAttribute('seed',new T.InstancedBufferAttribute(seed,4))
 geo.instanceCount=count
 const pass=`
  varying vec2 st;
  varying float opacity,scatter;
  uniform float day,gold,haze,storm;
 `
 const clouds=new T.Mesh(geo,new T.ShaderMaterial({
  name:'Lake steam',uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:pass+`
   #include <common>
   #include <logdepthbuf_pars_vertex>
   uniform vec2 vapourOffset;
   uniform vec3 lightDir;
   attribute vec4 seed;
   void main(){
    float nearLayer=step(.59,seed.w);
    float span=mix(1280.,320.,nearLayer);
    vec2 centre=(fract(seed.xy+vapourOffset/span)-.5)*span;
    float dist=length(centre);
    vec2 direction=centre/max(.01,dist);
    float width=span*(.074+.093*seed.z);
    float h=span*(.004+.015*seed.z);
    vec2 p=centre+vec2(-direction.y,direction.x)*position.x*width;
    vec3 point=vec3(p.x,(position.y-.159)*h-cameraPosition.y,p.y);
    st=position.xy;
    st.y+=seed.x*.03;
    opacity=smoothstep(width*.71,width*1.65,dist)*(1.-smoothstep(.32,.5,dist/span));
    opacity*=.065+.15*gold+.44*haze+.12*storm;
    opacity*=1.-nearLayer*.49;
    scatter=pow(max(.0,dot(lightDir.xz,direction)),7.);
    gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*point,1.);
    #include <logdepthbuf_vertex>
   }`,
  fragmentShader:pass+`
   #include <logdepthbuf_pars_fragment>
   uniform sampler2D turbulence;
   uniform vec2 clouds,shear;
   uniform vec3 air,radiance;
   void main(){
    #include <logdepthbuf_fragment>
    vec2 uv=st*vec2(.53,.16);
    vec4 smoke=texture2D(turbulence,uv+clouds);
    vec4 lace=texture2D(turbulence,2.*uv+shear+.033*smoke.bg);
    float y=st.y+(smoke.b-.5)*.36;
    float mask=max(.0,1.-st.x*st.x-2.4*(y-.28)*(y-.28));
    float density=smoothstep(.28,.78,.71*smoke.r+.29*lace.g);
    float alpha=opacity*mask*mask*density*(1.-smoothstep(.76,1.,st.y));
    vec3 colour=air*(.91+.27*smoke.g)+radiance*(.025+scatter*.22);
    gl_FragColor=vec4(colour,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 clouds.name='Windblown lake mist'
 clouds.renderOrder=-5
 clouds.frustumCulled=false
 scene.add(clouds)
 return clouds
}
