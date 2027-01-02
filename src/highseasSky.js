import {daylightSpan,sinceDawn} from '../shared/season.js'
import {weathering} from './seasonView.js'
import * as T from 'three/webgpu'
import {windAt} from '../shared/navy.js'
import {skyMaterial} from './webgpu/waterSky.js'
import {vapour} from './highseasFields.js'
import {echoUniforms,sunShadow,moonOrbit,nightSky,lightBearing} from './light.js'
import {castClouds,cloudUniforms} from './cloudShade.js'
import {frontAt,auroraPower,meteorPower,bowPower} from '../shared/skies.js'

const {sin,cos,PI,exp}=Math
const {smoothstep,lerp}=T.MathUtils
const tau=PI*2


// Follow the ray to the disc through the same layers as upperSky.
// The broad density alone misses gaps carved by the finer erosion maps.
function shadeAt(u,{x:px,y:pz},clear,steps){
 const {data,width:n}=u.turbulence.value.image
 const sun=u.sunDir.value,advect=u.clouds.value,shear=u.shear.value
 const x=px+advect.x,z=pz+advect.y
 const sample=(a,b,c)=>data[4*((a&(n-1))+(b&(n-1))*n)+c]
 function field(a,b,c=0){
  a=a*n-.5;b=b*n-.5
  const i=Math.floor(a),j=Math.floor(b)
  return lerp(lerp(sample(i,j,c),sample(i+1,j,c),a-i),lerp(sample(i,j+1,c),sample(i+1,j+1,c),a-i),b-j)/255
 }
 const front=smoothstep(u.front.value+px*u.frontAxis.value.x+pz*u.frontAxis.value.y,.04,.87)
 const threshold=.613-.149*u.cloudiness.value-.154*front
 cloudUniforms.cloudBand.value.x=lerp(.54,threshold-.054,u.clearDay.value)
 if(sun.y<=.03)return 0
 let cover=0
 if(clear<1){
  let sum=0
  for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)sum+=field(x+a/n,z+b/n)
  cover=smoothstep(sum/25,threshold-.054,threshold+.118)
 }
 if(clear>0){
  const a=x*2+shear.x,b=z*2+shear.y,shape=field(a,b,1)
  const fx=x*9+.034*shape-shear.x,fz=z*9+.034*field(a,b,2)-shear.y
  const cut=threshold-.27*(field(a,b)-.5)-.117*(field(fx,fz)-.5)-.052*(field(fx,fz,1)-.5)
  let through=1
  for(let i=0;i<steps;i++){
   const h=(i+.5)/steps,s=x+(.162*px+.003)*(h-.39),t=z+(.162*pz+.005)*(h-.39)
   const mass=field(s,t)+.182*(field(s,t,1)-.5)+.086*(shape-.5)-cut-.485*(h-.29)**2
   through*=1-smoothstep(mass,-.018,.139)*3.94/steps
  }
  cover=lerp(cover,1-through,clear)
 }
 return cover*smoothstep(sun.y,.03,.3)
}

// The main eye can see millions of sky pixels. Shade the soft layers
// once per few pixels and leave the small, bright features to the dome.
// The lake's much smaller reflected view keeps the single-pass material.
function cloudLayer(u,dome,quality){
 const direct=dome.material
 const scene=new T.Scene()
 let layered,target,detail,cloud
 direct.addEventListener('dispose',()=>{
  target?.dispose()
  cloud?.dispose()
  detail?.dispose()
 })
 return (renderer,eye,w,h)=>{
  // Keep the sky pipeline prepared at landing. Crossing 1920 on
  // a busy frame must not build the other graph in the middle of it.
  layered??=w>1920
  if(!layered||!dome.visible)return
  // The storm bank covers the whole background at full strength.
  // Keep its texture bound but skip painting until it can show again.
  if(target&&(u.submerged.value||u.ceiling.value===1))return
  if(!target){
   target=new T.RenderTarget(1,1,{type:T.HalfFloatType,depthBuffer:false})
   target.texture.name='Light through the clouds'
   detail=skyMaterial(u,quality,{behind:target.texture})
   cloud=skyMaterial(u,quality,{diffuse:true})
   const sky=new T.Mesh(dome.geometry,cloud)
   sky.frustumCulled=false
   scene.add(sky)
  }
  target.setSize(Math.ceil(w/3),Math.ceil(h/3))
  const previous=renderer.getRenderTarget(),buffers=renderer.getMRT()
  try{
   renderer.setMRT(null)
   renderer.setRenderTarget(target)
   renderer.render(scene,eye)
   dome.material=detail
  }finally{
   renderer.setRenderTarget(previous)
   renderer.setMRT(buffers)
  }
 }
}

export function weather(scene,quality,renderer){
 const u={
  turbulence:{value:vapour()},drift:{value:0},day:{value:1},sheltered:{value:false},gold:{value:0},
  cloudiness:{value:0},submerged:{value:0},dusk:{value:0},haze:{value:0},clearDay:{value:0},
  sunDir:{value:new T.Vector3()},moonDir:{value:new T.Vector3()},lightDir:{value:new T.Vector3()},
  radiance:{value:new T.Color()},air:{value:new T.Color()},horizon:{value:new T.Color()},zenith:{value:new T.Color()},
  vapourOffset:{value:new T.Vector2()},bankDrift:{value:new T.Vector2()},clouds:{value:new T.Vector2()},shear:{value:new T.Vector2()},frontAxis:{value:new T.Vector2()},
  aurora:{value:0},meteors:{value:0},bow:{value:0},aloft:{value:0},storm:{value:0},ceiling:{value:0},rain:{value:0},flash:{value:0},strike:{value:new T.Vector3()},
  visibility:{value:0},wall:{value:new T.Vector4(0,0,88,0)},wander:{value:1},inside:{value:0},front:{value:0},lightLeak:{value:1},...echoUniforms()
 }
 const dome=new T.Mesh(new T.SphereGeometry(1,32,16),skyMaterial(u,quality))
 dome.name='Open sky';dome.userData.noShade='it is the sky'
 dome.frustumCulled=false
 dome.renderOrder=90
 if(quality==='high')u.drawClouds=cloudLayer(u,dome,quality)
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
 function update(dt,camera,world,helm,sheltered,preview){
  const {x,z}=camera.position
  u.drift.value=world
  // Hold solar noon fixed. Winter takes daylight equally from both ends.
  const cold=weathering.cold,daylight=daylightSpan(cold),night=2400-daylight
  // Set the sun relative to this month's daylight. Keep clouds, waves and
  // the shared lake clock running while somebody tests a particular light.
  const seconds=(preview?.time&&{dawn:12,morning:daylight*.25,noon:daylight*.5,dusk:daylight-12,night:daylight+night*.5}[preview.time])??lerp(sinceDawn(world,daylight),daylight+(helm.nightfall?42:-5),helm.evening||0),arc=seconds/daylight*PI
  // Only the new arrival sees dawn, and nobody does at night: the weather
  // clears for them and the dark stays. The shared clock and the lake
  // simulation keep running. Turn into the live sky by the shorter arc.
  const clear=helm.morning||0,dawn=helm.dark?0:clear
  const angle=seconds<daylight?Math.pow(Math.max(0,sin(arc)),.71)*(1.16-.77*cold):-.74*sin((seconds-daylight)/night*PI)
  // The highest point of the arc is due south in every season.
  // Keep the first arrival lit from the same side of the pier.
  const altitude=lerp(angle,.082,dawn),bearingToSun=PI+tau*(seconds-daylight*.5)/2400
  const turn=bearingToSun-.151
  const azimuth=bearingToSun-dawn*Math.atan2(sin(turn),cos(turn))
  sun.set(sin(azimuth)*cos(altitude),sin(altitude),-cos(azimuth)*cos(altitude))
  moonOrbit(moon,sun,world)
  u.sheltered.value=!!sheltered
  const twilight=smoothstep(sun.y,-.22,.12)
  const day=u.day.value=smoothstep(sun.y,-.2,.13)
  // The path through the air depends on elevation in every season.
  // The sky over the lake stays blue until the sun is about ten degrees
  // up, and is cream, not mauve, along the rim after that.
  const gold=u.gold.value=smoothstep(sun.y,-.17,.11)*(1-smoothstep(sun.y,sin(1*PI/180),sin(10*PI/180)))
  const dusk=u.dusk.value=smoothstep(seconds,daylight*.665,daylight-130)*(1-smoothstep(seconds,daylight,daylight+100))*(1-smoothstep(sun.y,-.02,.1))*gold
  lightBearing(light,sun,moon,twilight)

  // A travelling front with trailing showers. Phase is a function of server
  // time and surveyed position, so two ships meet the same bank of weather.
  const {cycle,front:weather}=frontAt(world,x,z),front=lerp(preview?.front??weather,0,clear)
  u.front.value=front;u.aurora.value=auroraPower(world);u.meteors.value=meteorPower(world)
  const storm=u.storm.value=smoothstep(front,.04,.87)
  // A front at the horizon can raise a sea long before the sun goes
  // behind it. A first sprinkle still leaves large gaps overhead.
  const ceiling=u.ceiling.value=smoothstep(storm,.42,.85)
  const rain=u.rain.value=smoothstep(front,.41,1.1)
  u.bow.value=bowPower(world,x,z,sun.y,rain)*(1-clear)
  const cloud=u.cloudiness.value=.48-.168*cos(cycle)+.11*sin(world*.016)
  const veil=Math.max(.52*rain,.95*storm*weathering.snow)+.67*exp(-((sun.y-.045)**2)*52)*(1-storm)*(.5+.5*sin(cycle*2.12))
  const fog=u.haze.value=lerp(veil,.58,dawn)
  // Keep the eye open under a roof, underground and in heavy air.
  const clearAir=sheltered||u.submerged.value?0:
   day*(1-gold)*(1-smoothstep(Math.max(storm,fog,u.inside.value,u.wall.value.w),0,.25))
  u.clearDay.value=quality==='low'?0:clearAir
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
  const clearSun=clearAir*smoothstep(sun.y,.31,.66)
  const shadow=shadeAt(u,sunPoint,clearSun,quality==='high'?8:quality==='low'?4:6),local=1-(.62+.21*clearSun)*shadow*(1-.9*u.aloft.value)
  const band=cloudUniforms.cloudBand.value
  band.y=u.clearDay.value;band.z=1/lerp(1,local,band.y);band.w=u.aloft.value
  // On a clear day the far air is bright but there is very little
  // between the eye and a nearby stand of trees.
  const direct=u.lightLeak.value=local*(1-.88*ceiling)*(1-.48*rain)*(1-.45*fog)*(1-.8*u.inside.value)
  key.color.setHex(0xabcfff).lerp(tint.setHex(0xfff6df).lerp(winterNoon,cold),twilight).lerp(tint.setHex(0xffc873),.8*(1-smoothstep(sun.y,.1,.42))*twilight).lerp(tint.setHex(0xffb85f),gold)
  key.color.lerp(tint.setHex(0xff8649),dusk*.52)
  key.intensity=(.91*(1.-twilight)+smoothstep(sun.y,-.04,.25)*(3.68+2.32*clearSun+1.35*gold+1.7*(1-smoothstep(sun.y,.1,.42))))*direct
  u.radiance.value.copy(key.color).multiplyScalar(key.intensity*.55)
  fill.color.setHex(0xa4c6fb).lerp(tint.setHex(0xbedcff),day)
  fill.groundColor.setHex(0x6985ae).lerp(tint.setHex(0x9f9b8f),day)
  fill.color.lerp(tint.setHex(0xd0d2ca),ceiling*day)
  fill.intensity=(1.18+.39*day-.16*gold+.23*shadow-.39*clearSun)*(1-.31*ceiling)+flash*1.7
  // Keep hull colours readable in the yard after dark.
  if(helm.yard)fill.intensity+=.2+1.1*(1-day)
  const rim=u.horizon.value.setRGB(.037,.074,.148)
  rim.lerp(tint.setRGB(.59,.824,1.04),day).lerp(tint.setRGB(1.3,.77,.42),gold*.42).lerp(tint.setRGB(1.02,.4,.21),dusk)
  rim.lerp(tint.setRGB(.46,.411,.296).multiplyScalar(.16+.84*day),ceiling)
  rim.lerp(tint.setRGB(.97,1.11,1.25),clearSun)
  const top=u.zenith.value.setRGB(.0016,.004,.014)
  top.lerp(tint.setRGB(.021,.142,.354),day).lerp(tint.setRGB(.012,.079,.207),gold).lerp(tint.setRGB(.024,.056,.15),dusk)
  top.lerp(tint.setRGB(.054,.065,.078).multiplyScalar(.16+.84*day),ceiling)
  nightSky(u)
  const air=u.air.value.setRGB(.034,.068,.12)
  air.lerp(tint.setRGB(.531,.716,.89),day).lerp(tint.setRGB(1.,.69,.45),gold*.5).lerp(tint.setRGB(.58,.36,.29),dusk*.75)
  air.lerp(tint.setRGB(.258,.25,.218).multiplyScalar(.115+.885*day),ceiling).addScalar(flash*.17)
  air.lerp(tint.setRGB(.828,.94,1.08),clearSun)
  // Average an exponential layer of mist along the ray down to the
  // lake. Rain still cuts the view short, but mostly near the ground.
  const height=camera.position.y,high=smoothstep(height,60,300)
  // The clear-day veil in the final pass only reaches pixels with scene
  // depth. Ease it out before it can trace a line across the survey.
  u.clearDay.value*=1-high
  const depth=Math.max(height,1)/275,layer=-Math.expm1(-depth)/depth
  const surface=.000236+.000099*cloud-.000119*clearSun+.00048*storm+.0021*fog*fog
  const sky=.000024+layer*(.000157+.000027*cloud+.00016*storm+.00016*fog)
  air.lerp(tint.setRGB(.36-.218*ceiling,.562-.363*ceiling,.826-.528*ceiling).multiplyScalar(.095+.905*day).addScalar(flash*.17),high)
  scene.fog.color.copy(air)
  scene.fog.density=u.visibility.value=lerp(surface,sky,high)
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
 return {uniforms:u,update,cast,dome}
}
