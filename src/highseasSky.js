import {weathering} from './seasonView.js'
import * as T from 'three/webgpu'
import {windAt} from '../shared/navy.js'
import {skyMaterial} from './webgpu/waterSky.js'
import {airShader} from './atmosphere.js'
import {vapour} from './highseasFields.js'
import {echoUniforms,sunShadow} from './light.js'
import {castClouds,cloudProjection,cloudUniforms} from './cloudShade.js'
import {frontAt,auroraPower,meteorPower,bowPower} from '../shared/skies.js'

const {sin,cos,PI,exp}=Math
const {smoothstep,lerp}=T.MathUtils
const tau=PI*2

export const vaultGLSL=`
 vec3 vault(vec3 d){
  float up=max(.0,d.y),solar=distance(d,sunDir),lunar=distance(d,moonDir);
  float face=dot(d,sunDir);
  float glow=exp(-solar*3.9)*smoothstep(-.23,.14,sunDir.y);
  float warm=gold*(.26+.74*max(.0,face));
  vec3 rim=mix(horizon,vec3(1.7,.61,.16),warm*.72);
  vec3 sky=mix(zenith,rim,exp(-up*(7.65-warm*1.72)));
  vec3 flame=mix(vec3(1.,.87,.67),vec3(1.,.35,.09),gold);
  sky+=glow*flame*(.22+gold*.81+.84*exp(-solar*6.))*(1.-.91*storm);
  sky+=vec3(.08,.155,.31)*(1.-day)*exp(-lunar*4.);
  return sky;
 }
`

// The sky and its broken reflection share projection, horizon radiance,
// prevailing wind and the leading edge of the rain. No cubemap refresh.
export const weatherGLSL=airShader+`
 uniform float storm,rain,flash,haze,visibility,front,lightLeak,aloft,aurora,meteors,bow;
 uniform vec2 clouds,shear,frontAxis,bankDrift;
 uniform vec3 strike;

 ${cloudProjection}
 float weatherAt(vec2 uv){
  return smoothstep(.04,.87,front+dot(uv,frontAxis));
 }
 float densityFloor(float weather){
  return .613-.149*cloudiness-.154*weather;
 }
 // The lights. Folded curtains stood on end, looked at from underneath: each
 // step up the ray is the same folds a little higher and a little redder.
 #ifndef AURORA
  #define AURORA 5
 #endif
 vec3 boreal(vec3 d,float jitter){
  if(aurora<.01||d.y<.01)return vec3(0.);
  vec3 sum=vec3(0.);
  float mean=0.,slow=drift*.0021,beat=.72+.28*sin(drift*.21+d.x*3.);
  for(int i=0;i<AURORA;i++){
   float f=(float(i)+jitter)/float(AURORA),h=(.82+.62*f)/(d.y*1.7+.23);
   vec2 p=vec2(d.x,d.z*1.25)*h;
   vec4 bend=textureLod(turbulence,p*.045+vec2(slow,-slow*.6),0.);
   vec2 q=p*.083+.17*(bend.rb-.5)+vec2(-slow*.8,slow*.5);
   float n=textureLod(turbulence,q,0.).r;
   float fold=pow(max(0.,1.-abs(2.*n-1.)*1.25),7.);
   float reeds=textureLod(turbulence,q*7.3+vec2(drift*.0062,0.),0.).g;
   float now=fold*(.3+1.5*reeds*reeds)*smoothstep(.45,.7,bend.g+.12);
   mean=mix(mean,now,.62);
   vec3 c=mix(vec3(.07,.95,.42),vec3(.05,.55,.62),smoothstep(.12,.45,f));
   c=mix(c,vec3(.52,.13,.86),smoothstep(.4,.95,f));
   c+=vec3(.8,.12,.3)*(1.-smoothstep(0.,.09,f));
   sum+=c*mean*exp(-f*2.1)*smoothstep(-.02,.05,f);
  }
  float north=.3+.7*smoothstep(.55,-.5,d.z);
  return sum*(7.4/float(AURORA))*beat*north*aurora*smoothstep(.01,.2,d.y);
 }
 ${vaultGLSL}
 vec3 cloudLight(float heat){
  vec3 edge=mix(vec3(.09,.155,.265),vec3(1.32,1.29,1.22),day);
  edge=mix(edge,vec3(1.87,.82,.29),heat);
  return mix(edge,vec3(1.36,.29,.162),dusk*.76);
 }
 vec3 cloudShade(){
  vec3 shade=mix(vec3(.008,.018,.046),vec3(.17,.224,.32),day);
  return mix(shade,vec3(.19,.061,.116),dusk*.79);
 }
 // A broad cool reflection beneath the same patch of luminous cloud.
 vec3 stormLight(vec3 d){
  vec3 ray=vec3(strike.x,.156,strike.y);
  vec3 miss=d-ray;
  float r=dot(miss,miss);
  return vec3(.47,.675,1.)*flash*(exp(-3.7*r)+1.43*exp(-43.*r));
 }
`

// Fraction of the key obscured by the same cloud that's crossing its disc.
// Bilinear penumbra sampling also smooths lighting on steps of the world clock.
function shadeAt(u,{x:px,y:pz}){
 const {data,width:n}=u.turbulence.value.image
 const sun=u.sunDir.value,advect=u.clouds.value
 const x=(px+advect.x)*n-.5,z=(pz+advect.y)*n-.5
 const i=Math.floor(x),j=Math.floor(z)
 const sample=(a,b)=>data[4*((a&(n-1))+(b&(n-1))*n)]
 let sum=0
 for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++){
  sum+=lerp(lerp(sample(a,b),sample(a+1,b),x-i),lerp(sample(a,b+1),sample(a+1,b+1),x-i),z-j)
 }
 const front=smoothstep(u.front.value+px*u.frontAxis.value.x+pz*u.frontAxis.value.y,.04,.87)
 const threshold=.613-.149*u.cloudiness.value-.154*front
 cloudUniforms.cloudBand.value.x=lerp(.54,threshold-.054,u.clearDay.value)
 return smoothstep(sum/(25*255),threshold-.054,threshold+.118)*smoothstep(sun.y,.03,.3)
}

export function weather(scene,quality,renderer){
 const u={
  turbulence:{value:vapour()},drift:{value:0},day:{value:1},gold:{value:0},
  cloudiness:{value:0},submerged:{value:0},dusk:{value:0},haze:{value:0},clearDay:{value:0},
  sunDir:{value:new T.Vector3()},moonDir:{value:new T.Vector3()},lightDir:{value:new T.Vector3()},
  radiance:{value:new T.Color()},air:{value:new T.Color()},horizon:{value:new T.Color()},zenith:{value:new T.Color()},
  vapourOffset:{value:new T.Vector2()},bankDrift:{value:new T.Vector2()},clouds:{value:new T.Vector2()},shear:{value:new T.Vector2()},frontAxis:{value:new T.Vector2()},
  aurora:{value:0},meteors:{value:0},bow:{value:0},aloft:{value:0},storm:{value:0},rain:{value:0},flash:{value:0},strike:{value:new T.Vector3()},
  visibility:{value:0},wall:{value:new T.Vector4(0,0,88,0)},wander:{value:1},inside:{value:0},front:{value:0},lightLeak:{value:1},...echoUniforms()
 }
 const dome=new T.Mesh(new T.SphereGeometry(1,32,16),skyMaterial(u,quality))
 dome.name='Open sky'
 dome.frustumCulled=false
 dome.renderOrder=90
 const key=new T.DirectionalLight(),fill=new T.HemisphereLight()
 key.castShadow=quality!=='low'
 key.shadow.bias=-.00019
 key.shadow.normalBias=.028
 const cast=sunShadow(renderer,key,{span:32,reach:170})
 Object.assign(u,{sunView:key.shadow,keyLight:key,fillLight:fill})
 scene.add(dome,key,key.target,fill)
 scene.fog=new T.FogExp2()
 const winterNoon=new T.Color(0xeaf5ff),tint=new T.Color(),center=new T.Vector3()
 const sun=u.sunDir.value,moon=u.moonDir.value,light=u.lightDir.value
 let world=-10
 function update(dt,camera,shared,helm,sheltered){
  const {x,z}=camera.position
  const jump=Math.abs(world-shared)>.75
  const elapsed=jump?0:(shared-world)*(1-exp(-8*dt))
  world=jump?shared:world+elapsed
  u.drift.value=world
  // Hold solar noon fixed. Winter takes daylight equally from both ends.
  const cold=weathering.cold,daylight=1580-720*cold,night=2400-daylight
  const seconds=(world+2510-360*cold)%2400,arc=seconds/daylight*PI
  // Only the new arrival sees dawn, and nobody does at night: the weather
  // clears for them and the dark stays. The shared clock and the lake
  // simulation keep running. Turn into the live sky by the shorter arc.
  const clear=helm.arrival||0,dawn=helm.dark?0:clear
  const angle=seconds<daylight?Math.pow(Math.max(0,sin(arc)),.71)*(1.16-.77*cold):-.74*sin((seconds-daylight)/night*PI)
  const altitude=lerp(angle,.32,dawn),bearingToSun=tau*world/2400
  const azimuth=.151+bearingToSun-dawn*Math.atan2(sin(bearingToSun),cos(bearingToSun))
  sun.set(sin(azimuth)*cos(altitude),sin(altitude),-cos(azimuth)*cos(altitude))
  const ma=-.44+tau*(seconds+360*cold-1840)/2400
  const mh=seconds<daylight?-.75*sin(arc):.85*sin((seconds-daylight)*PI/night)
  moon.set(sin(ma)*cos(mh),sin(mh),-cos(ma)*cos(mh))
  const twilight=smoothstep(sun.y,-.22,.22)
  const day=u.day.value=smoothstep(sun.y,-.2,.31)
  const gold=u.gold.value=smoothstep(sun.y,-.17,.11)*(1-smoothstep(sun.y,.35-.29*cold,.78-.6*cold))
  const dusk=u.dusk.value=smoothstep(seconds,daylight*.665,daylight-130)*(1-smoothstep(seconds,daylight,daylight+100))*gold
  light.copy(moon).lerp(sun,twilight)
  light.y=Math.max(.2,light.y)
  light.normalize()

  // A travelling front with trailing showers. Phase is a function of server
  // time and surveyed position, so two ships meet the same bank of weather.
  const {cycle,front:weather}=frontAt(world,x,z),front=lerp(weather,0,clear)
  u.front.value=front;u.aurora.value=auroraPower(world);u.meteors.value=meteorPower(world);u.bow.value=bowPower(world,x,z,sun.y)
  const storm=u.storm.value=smoothstep(front,.04,.87)
  const rain=u.rain.value=smoothstep(front,.41,1.1)
  const cloud=u.cloudiness.value=.48-.168*cos(cycle)+.11*sin(world*.016)
  const fog=u.haze.value=.52*rain+.67*exp(-((sun.y-.045)**2)*52)*(1-storm)*(.5+.5*sin(cycle*2.12))
  // Keep the eye open under a roof, underground and in heavy air.
  u.clearDay.value=sheltered||u.submerged.value||quality==='low'?0:
   day*(1-gold)*(1-smoothstep(Math.max(storm,fog,u.inside.value,u.wall.value.w),0,.25))
  const cellNumber=Math.floor(world/29)
  const flashTime=world%29-13-8*sin(cellNumber*51.3)
  const flash=u.flash.value=rain*(.48*exp(-((flashTime-.3)**2)*31)+.17*exp(-((flashTime-.61)**2)*119))
  const bearing=cellNumber*2.39996
  u.strike.value.set(sin(bearing),-cos(bearing),.5+.49*sin(cellNumber*321.45))
  // Integrate a tapered history of the fleet's wind on top of the
  // prevailing air mass. A reconnect has the same cloud shadows as a
  // continuous session. Never rotate a 50 km coordinate by a gust.
  const wind=windAt(world)
  let windX=4.8*world,windZ=-2.69*world
  for(let i=0;i<24;i++){
   const age=(i+.5)*8
   const gust=windAt(world-age)
   const weight=8*(1-age/192)
   windX+=weight*(sin(gust.yaw)*gust.speed*.68-4.8)
   windZ+=weight*(-cos(gust.yaw)*gust.speed*.68+2.69)
  }
  u.vapourOffset.value.set((windX*.36-x)%1280,(windZ*.36-z)%1280)
  const ux=(x-windX)*.000164,uz=(z-windZ)*.000215
  u.clouds.value.set((ux+.24)%1,(uz+.16)%1)
  u.bankDrift.value.set((ux*.43+uz*.19)%1,0)
  u.shear.value.set((ux*.277+.0002*world)%1,(uz*.32-.000225*world)%1)
  u.frontAxis.value.set(-.72*sin(cycle),-.24*sin(cycle))
  const sunPoint=castClouds(u)
  // From the air the shadow of each cloud can be seen for what it is.
  u.aloft.value=smoothstep(camera.position.y,13,42)
  const shadow=shadeAt(u,sunPoint),local=1-.62*shadow*(1-.9*u.aloft.value)
  const band=cloudUniforms.cloudBand.value
  band.y=u.clearDay.value;band.z=1/lerp(1,local,band.y);band.w=u.aloft.value
  const direct=u.lightLeak.value=local*(1-.83*storm)*(1-.45*fog)*(1-.8*u.inside.value)
  key.color.setHex(0xabcfff).lerp(tint.setHex(0xfff6df).lerp(winterNoon,cold),twilight).lerp(tint.setHex(0xffb85f),gold)
  key.color.lerp(tint.setHex(0xff8649),dusk*.52)
  key.intensity=(.91*(1.-twilight)+smoothstep(sun.y,-.04,.36)*(3.68+1.35*gold))*direct
  u.radiance.value.copy(key.color).multiplyScalar(key.intensity*.55)
  fill.color.setHex(0xa4c6fb).lerp(tint.setHex(0xbedcff),day)
  fill.groundColor.setHex(0x6985ae).lerp(tint.setHex(0x8c9e9c),day)
  fill.intensity=(1.18+.39*day-.16*gold+.23*shadow)*(1-.19*storm)+flash*1.7
  // Keep hull colours readable in the yard after dark.
  if(helm.yard)fill.intensity+=.2+1.1*(1-day)
  const rim=u.horizon.value.setRGB(.037,.074,.148)
  rim.lerp(tint.setRGB(.59,.824,1.04),day).lerp(tint.setRGB(1.21,.686,.352),gold*.395).lerp(tint.setRGB(1.02,.4,.21),dusk)
  rim.multiplyScalar(1-.61*storm)
  const top=u.zenith.value.setRGB(.0016,.004,.014)
  top.lerp(tint.setRGB(.021,.142,.354),day).lerp(tint.setRGB(.012,.079,.207),gold).lerp(tint.setRGB(.024,.056,.15),dusk)
  top.multiplyScalar(1-.48*storm)
  const air=u.air.value.setRGB(.034,.068,.12)
  air.lerp(tint.setRGB(.531,.716,.89),day).lerp(tint.setRGB(.943,.595,.336),gold*.55).lerp(tint.setRGB(.58,.36,.29),dusk*.75)
  air.lerp(tint.setRGB(.174,.224,.275).multiplyScalar(.265+.735*day),storm).addScalar(flash*.17)
  scene.fog.color.copy(air)
  // The haze lies on the water. From high up there is less of it to look through.
  scene.fog.density=u.visibility.value=(.000236+.000099*cloud+.00048*storm+.0021*fog*fog)*(1-.62*smoothstep(camera.position.y,70,1300)*(1-.6*smoothstep(camera.position.y,1700,3200)))
  if(u.submerged.value){
   const strength=(.19+.81*day)*(1-.55*storm)*Math.exp(.077*camera.position.y)
   air.setRGB(.006,.093,.108).multiplyScalar(strength)
   scene.fog.color.copy(air)
   scene.fog.density=u.visibility.value=quality==='low'?.108:.056
   key.color.lerp(tint.setHex(0xadf3ef),.66)
   key.intensity*=.7
   fill.color.setHex(0x80d9d8)
   fill.groundColor.setHex(0x2a6f7c)
  }
  // The ship keeps its own contact shadow while crossing the UTM origin or
  // circling the helm with a chase camera.
  center.set(helm.x,4,helm.z)
  cast.follow(center,light)
  return .79+.34*cloud+.11*sin(world*.043+x*.0026)+.86*storm+.049*(wind.speed-10)
 }
 return {uniforms:u,update,cast}
}
