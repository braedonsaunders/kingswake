// The same air, light and wind feed the sky, water, mist and distant shore.
// All radiances are scene linear. The game applies ACES after lighting.
import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {echoUniforms,sunShadow} from './light.js'

const {sin,cos,PI}=Math
const {smoothstep,lerp}=T.MathUtils
const tau=PI*2
const dayLength=2400

// Bake periodic turbulence once. Red is the height field, green is its
// broken-up border, blue the soft gusts and alpha fine grain. Sampling this
// at different scales keeps the cloud shadows inexpensive on the GPU.
function turbulence(){
 const n=512,bytes=new Uint8Array(n*n*4),rng=seeded(310),table=new Float32Array(n*n)
 for(let i=0;i<table.length;i++)table[i]=rng()
 function octave(x,y,f){
  x*=f;y*=f
  const i=Math.floor(x),j=Math.floor(y),a=i&(f-1),b=(i+1)&(f-1)
  const c=(j&(f-1))*n,d=((j+1)&(f-1))*n
  const u=smoothstep(x-i,0,1),v=smoothstep(y-j,0,1)
  return lerp(lerp(table[a+c],table[b+c],u),lerp(table[a+d],table[b+d],u),v)
 }
 for(let i=0;i<n*n;i++){
  const x=i%n/n,y=Math.floor(i/n)/n
  const gust=octave(x,y,8)
  const u=x+.054*gust+.006*octave(y,x,32),v=y+.05*octave(y,x,8)+.008*octave(x,y,32)
  const a=octave(u,v,8),b=octave(u,v,16),c=octave(u,v,32),d=octave(u,v,64)
  const e=octave(u,v,128),f=octave(u,v,256)
  bytes[i*4]=255*(a*.42+b*.24+c*.15+d*.096+e*.058+f*.036)
  bytes[i*4+1]=255*(c*.45+d*.27+e*.18+f*.1)
  bytes[i*4+2]=255*(gust*.66+octave(x,y,16)*.34)
  bytes[i*4+3]=255*table[i]
 }
 const texture=new T.DataTexture(bytes,n,n)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}

// Sample the same low cloud bank that crosses the disc in the sky. A
// narrow penumbra filters the fine grain so the key light eases in and
// out of shade while shafts and reflections follow its strength.
function cloudShadow(texture,sun,drift,weather){
 if(sun.y<.04)return 0
 const {data,width:n}=texture.image
 const x=n*(sun.x*.17/(sun.y+.13)+.244-drift*.001)-.5
 const z=n*(sun.z*.23/(sun.y+.13)+.164+drift*.00031)-.5
 const i=Math.floor(x),j=Math.floor(z)
 const sample=(a,b)=>data[4*((a&(n-1))+(b&(n-1))*n)]
 let sum=0
 for(let b=j-3;b<=j+3;b+=2)for(let a=i-3;a<=i+3;a+=2){
  sum+=lerp(lerp(sample(a,b),sample(a+1,b),x-i),lerp(sample(a,b+1),sample(a+1,b+1),x-i),z-j)
 }
 const threshold=.615-.165*weather
 return smoothstep(sum/(16*255),threshold-.05,threshold+.16)*smoothstep(sun.y,.04,.34)
}

export const airShader=`
 uniform sampler2D turbulence;
 uniform float drift, day, gold, cloudiness, submerged, dusk;
 uniform vec3 lightDir, sunDir, moonDir, radiance, horizon, zenith, air;
`

const skyShader=airShader+`
 varying vec3 direction;

 vec3 stars(vec3 d){
  // Stereographic projection has no seam in the northern sky.
  vec2 p=d.xz/(1.+d.y);
  vec3 grain=texture2D(turbulence,p*.86).rgb;
  float band=1.-smoothstep(.0,.27,abs(dot(d,vec3(.47,.12,-.87))+.18*(grain.g-.5)));
  vec3 sky=vec3(.006,.011,.022)*band*band*grain.r;
  vec2 grid=p*158.,cell=floor(grid);
  float h=texture2D(turbulence,(cell+.5)/512.,-5.).a;
  vec2 offset=.22+.56*fract(vec2(113.5,47.6)*h);
  vec2 uv=fract(grid)-offset;
  float power=smoothstep(.93,1.,h);
  float core=exp(-dot(uv,uv)*mix(170.,60.,power));
  sky+=mix(vec3(.47,.68,1.),vec3(1.,.8,.6),grain.g)*core*power*power*.85;
  // Faint curtains drift across the northern horizon on clear nights.
  // Sample across the arc at different heights, so each streak follows
  // the same folded curtain as it rises into violet.
  float north=smoothstep(.1,.68,-d.z)*(1.-smoothstep(.35,.77,cloudiness));
  vec2 across=vec2(d.x/(.72+d.y),drift*.00053);
  vec4 warp=texture2D(turbulence,across*vec2(.52,1.));
  float altitude=d.y-.23-.21*warp.r-.061*warp.g;
  vec2 folded=across+vec2(.037*altitude+.04*warp.b,.057*altitude);
  float strands=texture2D(turbulence,folded*vec2(2.9,1.)).g;
  float sheet=smoothstep(-.012,.078,altitude)*(1.-smoothstep(.095,.42,altitude));
  sky+=north*sheet*sheet*(.27+.93*strands*strands)*warp.b*
       mix(vec3(.005,.146,.085),vec3(.059,.015,.134),smoothstep(.05,.32,altitude));
  return sky*smoothstep(.0,.38,d.y);
 }

 vec3 skyColor(vec3 d){
  float up=max(0.,d.y);
  float solar=distance(d,sunDir),lunar=distance(d,moonDir);
  float halo=exp(-solar*5.2);
  float raking=pow(max(0.,dot(d,lightDir)),8.);
  float heat=gold*(.22+.78*halo);
  vec3 sky=mix(zenith,horizon,exp(-up*(7.5-heat*1.2)));
  vec3 flame=mix(vec3(1.,.84,.56),vec3(1.,.387,.125),gold);
  float sunUp=smoothstep(-.18,.13,sunDir.y);
  sky+=flame*sunUp*(halo*(.15+gold*.41)+.79*exp(-solar*11.));
  sky+=vec3(.15,.09,.05)*day*exp(-up*up*12.);
  sky+=vec3(.055,.113,.23)*(1.-day)*exp(-lunar*4.);
  if(day<.98 && up>.0)sky+=stars(d)*(1.-day);

  // Sheared, high cirrus behind a bank of much lower cumulus. March a
  // shallow slab of the lower layer, sampling toward the light for the
  // self-shadow and the bright broken edge facing it.
  vec2 look=d.xz/(up+.13);
  vec2 wind=vec2(-1.,.31)*drift*.001;
  vec2 high=look*vec2(.073,.23)+wind*.51;
  vec4 veil=texture2D(turbulence,high+.034*texture2D(turbulence,high*.59).gb);
  float streak=smoothstep(.48,.8,veil.r+.09*veil.g);
  vec3 pearl=mix(vec3(.085,.13,.23),vec3(.83,.9,1.13),day);
  pearl=mix(pearl,vec3(1.48,.74,.42),heat);
  sky+=streak*pearl*(.05+.19*cloudiness)*smoothstep(.02,.4,up);

  vec2 p=look*vec2(.17,.23)+wind+vec2(.24,.16);
  vec4 billow=texture2D(turbulence,p*2.03+wind*.5);
  p+=.008*billow.gb;
  vec4 wisps=texture2D(turbulence,p*8.87+.014*billow.bg-wind*.4);
  vec2 stepUV=look*vec2(.0014,.0016);
  vec2 lightUV=lightDir.xz*.019;
  vec3 shade=mix(vec3(.014,.023,.052),vec3(.155,.203,.313),day);
  shade+=vec3(.041,.0,.0)*gold;
  vec3 edge=mix(vec3(.093,.16,.28),vec3(1.12,1.,.89),day);
  edge=mix(edge,vec3(1.66,.64,.185),gold*.9);
  edge=mix(edge,vec3(1.46,.356,.144),dusk*.81);
  shade=mix(shade,vec3(.192,.072,.166),dusk*.69);
  float opacity=0.;
  vec3 cloud=vec3(0.);
  float threshold=.615-.165*cloudiness-.123*(wisps.r-.5)-.051*(wisps.g-.5);
  for(int i=0;i<CLOUD_STEPS;i++){
   float f=(float(i)+.5)/float(CLOUD_STEPS);
   vec2 uv=p+(f-.5)*5.*stepUV;
   vec4 v=texture2D(turbulence,uv);
   vec4 broken=texture2D(turbulence,uv*3.21-wind*.58);
   float border=broken.r-.5+.44*(broken.g-.5);
   float density=v.r+.22*(v.g-.5)+.26*border-threshold-.39*pow(abs(f-.39),2.);
   float absorb=smoothstep(-.009,.184,density)*3.95/float(CLOUD_STEPS);
   float cover=texture2D(turbulence,uv+lightUV).r;
   float lit=clamp(.51+2.75*(v.r-cover)-2.89*density+.46*f+.48*border,0.,1.);
   float rim=1.-smoothstep(-.03,.18,density);
   vec3 color=mix(shade,edge,lit*lit)*(.76+.43*broken.b);
   color+=edge*(.07+.37*raking)*rim*(.66+.72*wisps.b);
   color+=radiance*pow(raking,3.)*(.055+.23*rim);
   cloud+=(1.-opacity)*absorb*color;
   opacity+=(1.-opacity)*absorb;
  }
  float show=smoothstep(.012,.24,up);
  sky+=(cloud-sky*opacity)*show;
  float through=1.-opacity*show;
  sky+=radiance*(.06+.94*through)*(.95*exp(-solar*21.)+1.7*exp(-solar*52.))*sunUp;
  sky+=vec3(11.,7.,3.7)*(1.-smoothstep(.022,.025,solar))*sunUp*(.06+.94*through);
  if(lunar<.22){
   vec3 east=normalize(cross(moonDir,vec3(0.,1.,0.)));
   vec2 uv=vec2(dot(d,east),dot(d,cross(east,moonDir)))*35.;
   vec4 sea=texture2D(turbulence,uv*.21);
   float maria=smoothstep(.47,.61,sea.r+.19*(sea.g-.5));
   float phase=clamp(.69+.54*uv.x+.22*uv.y,0.,1.);
   vec3 disc=vec3(.93,1.31,1.84)*phase*(.64+.39*sea.g-.49*maria);
   sky+=(disc*(1.-smoothstep(.027,.029,lunar))+vec3(.23,.45,.82)*exp(-lunar*23.))*through;
  }
  return sky;
 }

 void main(){
  vec3 d=normalize(direction);
  vec3 color=skyColor(d);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  if(submerged>.5)gl_FragColor.rgb=air;
  #include <colorspace_fragment>
 }
`

function skyDome(scene,uniforms,quality){
 const dome=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({
  name:'West Reach sky',uniforms,defines:{CLOUD_STEPS:quality==='low'?4:quality==='high'?8:6},
  vertexShader:`
   varying vec3 direction;
   void main(){
    direction=position;
    vec4 clip=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
    gl_Position=clip.xyww;
   }`,
  fragmentShader:skyShader,side:T.BackSide,depthWrite:false
 }))
 // Fill unoccupied pixels last. Infinite projection works unchanged for
 // survey and the oblique, reflected camera below the water.
 dome.frustumCulled=false
 dome.renderOrder=90
 scene.add(dome)
}

export function atmosphere(scene,terrain,quality,renderer){
 const uniforms={
  turbulence:{value:turbulence()},drift:{value:0},day:{value:1},gold:{value:0},
  cloudiness:{value:0},submerged:{value:0},dusk:{value:0},
  sunDir:{value:new T.Vector3()},moonDir:{value:new T.Vector3()},lightDir:{value:new T.Vector3()},
  radiance:{value:new T.Color()},air:{value:new T.Color()},horizon:{value:new T.Color()},zenith:{value:new T.Color()},...echoUniforms()
 }
 skyDome(scene,uniforms,quality)
 const key=new T.DirectionalLight(),dome=new T.HemisphereLight()
 key.castShadow=quality!=='low'
 key.shadow.normalBias=.026
 key.shadow.bias=-.00016
 const cast=sunShadow(renderer,key,{span:28,reach:128})
 Object.assign(uniforms,{sunView:key.shadow,keyLight:key,fillLight:dome})
 scene.add(key,key.target,dome)
 scene.fog=new T.FogExp2()
 const tint=new T.Color(),center=new T.Vector3()
 const sun=uniforms.sunDir.value,moon=uniforms.moonDir.value,light=uniforms.lightDir.value
 let lastTime=0,solarTime=-1
 function update(time,cam,sharedTime,survey){
  // World state arrives in ticks. Smooth small steps, but honour a
  // reconnect, an explicit time jump or the start of a different day.
  const dt=Math.max(0,time-lastTime)
  lastTime=time
  if(Math.abs(sharedTime-solarTime)>.6)solarTime=sharedTime
  else solarTime=lerp(solarTime,sharedTime,1-Math.exp(-dt*7))
  const worldTime=solarTime
  // 40 minutes per day, with a longer summer afternoon. Opening light
  // crests the granite saddle about a minute and a half after sunrise.
  const seconds=(worldTime+110)%dayLength
  const arc=seconds/1580*PI
  const sunHeight=seconds<1580?Math.pow(Math.max(0,sin(arc)),.71)*1.16:-.74*sin((seconds-1580)/820*PI)
  const azimuth=.151+tau*(seconds-110)/dayLength
  sun.set(sin(azimuth)*cos(sunHeight),sin(sunHeight),-cos(azimuth)*cos(sunHeight))
  const moonHeight=seconds<1580?-.75*sin(arc):.85*sin((seconds-1580)*PI/820)
  const ma=-.44+tau*(seconds-1840)/dayLength
  moon.set(sin(ma)*cos(moonHeight),sin(moonHeight),-cos(ma)*cos(moonHeight))
  const twilight=smoothstep(sun.y,-.22,.22)
  const day=uniforms.day.value=smoothstep(sun.y,-.2,.31)
  const gold=uniforms.gold.value=smoothstep(sun.y,-.17,.11)*(1.-smoothstep(sun.y,.35,.78))
  const dusk=uniforms.dusk.value=smoothstep(seconds,1050,1450)*(1-smoothstep(seconds,1580,1680))*gold
  const weather=uniforms.cloudiness.value=.48-.19*cos(worldTime*.0063)+.09*sin(worldTime*.016)
  const underwater=cam.position.y<0&&terrain.wet(cam.position.x,cam.position.y,cam.position.z)
  uniforms.submerged.value=underwater?1:0
  uniforms.drift.value=worldTime
  light.copy(moon).lerp(sun,twilight)
  light.y=Math.max(.2,light.y)
  light.normalize()
  const shadow=cloudShadow(uniforms.turbulence.value,sun,worldTime,weather)
  const strength=(1-.22*weather)*(1-.32*shadow)
  key.color.setHex(0xabcfff).lerp(tint.setHex(0xfff4d4),twilight).lerp(tint.setHex(0xffb15a),gold)
  key.color.lerp(tint.setHex(0xff8649),dusk*.53)
  key.intensity=(.93*(1.-twilight)+smoothstep(sun.y,-.04,.36)*(3.77+1.32*gold))*strength
  uniforms.radiance.value.copy(key.color).multiplyScalar(key.intensity*.55)
  dome.color.setHex(0xa4c6fb).lerp(tint.setHex(0xbcd9ff),day)
  dome.groundColor.setHex(0x778fbe).lerp(tint.setHex(0xb19482),day)
  dome.intensity=.93+day*.42-.19*gold+.08*shadow
  if(underwater){
   key.color.setHex(0x97e0e8)
   key.intensity*=.27
   dome.color.setHex(0x72d7db)
   dome.groundColor.setHex(0x26848b)
  }
  const horizon=uniforms.horizon.value.setRGB(.042,.089,.16)
  horizon.lerp(tint.setRGB(.68,.87,1.),day).lerp(tint.setRGB(1.32,.55,.215),gold*.87).lerp(tint.setRGB(1.14,.38,.18),dusk)
  const zenith=uniforms.zenith.value.setRGB(.002,.006,.023)
  zenith.lerp(tint.setRGB(.018,.133,.314),day).lerp(tint.setRGB(.012,.084,.214),gold).lerp(tint.setRGB(.026,.058,.16),dusk)
  const air=uniforms.air.value.setHex(0x203c62)
  air.lerp(tint.setHex(0xa1c1ce),day).lerp(tint.setHex(0xcfb294),gold*.48).lerp(tint.setHex(0xae8c80),dusk*.65)
  if(underwater)air.setRGB(.005,.077,.09).multiplyScalar(.31+.69*day)
  scene.fog.color.copy(air)
  scene.fog.density=underwater?.135:(.00565+weather*.0011)*lerp(1,.39,smoothstep(cam.position.y,14,74))

  center.set(survey?.x??cam.position.x,4,survey?.z??cam.position.z)
  cast.follow(center,light,survey?Math.max(46,cam.position.y*1.29):28)
 }
 return {uniforms,update,cast}
}
