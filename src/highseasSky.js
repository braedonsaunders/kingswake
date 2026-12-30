import {weathering} from './seasonView.js'
import * as T from 'three'
import {windAt} from '../shared/navy.js'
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

const sky=weatherGLSL+`
 varying vec3 ray;
 varying vec3 sunOffset;
 vec3 borealis(vec3 d){
  vec2 st=d.xz/(1.+d.y);
  vec4 dust=texture2D(turbulence,st*.92);
  float belt=abs(dot(d,vec3(.36,.21,-.91))+.12*(dust.r-.5));
  float stars=1.-smoothstep(0.,.26,belt);
  vec3 sky=vec3(.012,.021,.037)*stars*stars*dust.g;
  vec2 grid=st*164.,cell=floor(grid);
  float h=texture2D(turbulence,(cell+.5)/256.,-6.).a;
  vec2 offset=.16+.68*fract(vec2(97.17,52.66)*h);
  vec2 uv=fract(grid)-offset;
  float bright=smoothstep(.9-.09*stars,1.,h);
  float core=exp(-dot(uv,uv)*mix(156.,51.,bright));
  sky+=mix(vec3(.94,.72,.49),vec3(.53,.76,1.),dust.g)*bright*bright*core;
  vec2 axis=vec2(d.x/(.82+d.y),fract(drift/2400.)+.21*d.y);
  vec4 fold=texture2D(turbulence,axis*vec2(.58,1.));
  float y=d.y-.16-.28*fold.r-.051*fold.g;
  float reeds=texture2D(turbulence,axis*vec2(3.2,1.)+vec2(.06*y+.04*fold.b,.10*y)).g;
  float curtain=smoothstep(-.025,.048,y)*(1.-smoothstep(.057,.38,y));
  vec3 colour=mix(vec3(.008,.196,.114),vec3(.071,.022,.21),smoothstep(.05,.22,y));
  sky+=colour*smoothstep(.17,.8,-d.z)*fold.b*curtain*curtain*(.24+1.43*reeds*reeds);
  return sky*smoothstep(.02,.33,d.y);
 }

 // Every few seconds, for less than one of them. The clock picks the place, so
 // two people on one dock point at the same star.
 vec3 falling(vec3 d){
  vec3 sum=vec3(0.);
  for(int i=0;i<2;i++){
   float slot=drift/(i==0?5.3:8.9)+float(i)*.37,k=floor(slot),t=fract(slot)*(i==0?5.3:8.9);
   vec3 h=fract(sin(vec3(k*12.9,k*78.2+float(i)*3.1,k*37.7))*vec3(437.58,231.31,519.77));
   float life=.55+.7*h.z;
   if(t>life+.35||h.x+h.y*.3>.82+.2*meteors)continue;
   float a=h.x*37.7,up=.35+.6*h.y;
   vec3 from=normalize(vec3(sin(a),up,-cos(a))),way=normalize(cross(from,normalize(vec3(.3,.9,-.6))+.7*(h-.5)));
   way=way.y>0.?-way:way;
   float reach=.32+.4*h.z,head=min(1.,t/life)*reach,tail=max(0.,t-.28)/life*reach;
   vec3 q=d-from;
   float s=clamp(dot(q,way),tail,head),off=length(q-way*s);
   float u=(s-tail)/max(.001,head-tail),glow=exp(-off*off*(i==0?1.6e5:6e4));
   sum+=glow*u*u*(1.-smoothstep(life,life+.35,t))*mix(vec3(.7,.95,1.),vec3(1.,.9,.7),h.y)*(i==0?2.2:4.8);
  }
  return sum*meteors;
 }
 vec3 rainbow(vec3 d){
  float at=degrees(acos(clamp(dot(d,-sunDir),-1.,1.)));
  vec3 one=exp(-pow((at-vec3(42.3,41.35,40.45))/vec3(.62,.6,.66),vec3(2.)));
  vec3 two=exp(-pow((at-vec3(50.4,51.6,52.9))/vec3(1.1),vec3(2.)));
  float inner=smoothstep(42.6,39.,at)*(1.-smoothstep(39.,20.,at)*.75);
  return (one*vec3(1.,.82,.95)+two*.2+inner*.085)*smoothstep(-.02,.06,d.y);
 }

 // Stack two broken banks at different distances below the high deck.
 // Cylindrical coordinates give the distant columns an actual side view.
 // Every horizontal frequency closes around the seam behind the camera.
 vec3 cloudBank(vec3 base,vec3 d,float up,float glare,float weather,float farBank,inout float veil){
  float turn=atan(d.z,d.x)/6.2831853;
  vec2 uv=vec2(turn*mix(5.,11.,farBank),up*mix(.99,2.07,farBank))+bankDrift;
  uv+=farBank*vec2(.498,.265);
  // Fixed LOD avoids the azimuth derivative spike at +/- pi.
  vec4 broad=textureLod(turbulence,vec2(turn*2.+bankDrift.x,.534+.256*up+.26*farBank),0.);
  vec4 cells=textureLod(turbulence,uv,0.);
  vec4 fold=textureLod(turbulence,uv*3.+.024*cells.bg+shear,.63);
  vec4 rag=textureLod(turbulence,uv*9.+.017*fold.gb,1.67);
  float height=mix(.162,.073,farBank);
  float floorY=height*(.51-.34*weather+.12*(cells.g-.5)+.23*(broad.g-.5));
  float y=(up-floorY)/height;
  float profile=.07+.64*weather+2.42*(broad.r-.5)+.47*cloudiness;
  float puff=(cells.r-.5)*1.63+(fold.r-.5)*.68+(fold.g-.5)*.13+(rag.r-.5)*.28;
  float density=profile+puff-.81*max(.0,y)-2.68*max(.0,-y);
  float alpha=smoothstep(-.063,.187,density)*smoothstep(-.114,.093,y+.19*puff);
  // Backlit silver shoulders and blue undersides receding into haze.
  float sunFace=dot(lightDir.xz,vec2(-d.z,d.x));
  float block=textureLod(turbulence,uv+vec2(.014*sunFace,.018),0.).r;
  float light=clamp(.34+.72*y+2.4*(cells.r-block)+.57*(fold.g-.5)-.57*density,0.,1.);
  float rim=1.-smoothstep(-.035,.31,density);
  vec3 tint=mix(cloudShade(),cloudLight(gold*(.52+.48*glare)),light*light);
  tint+=rim*(.21+.53*glare)*cloudLight(gold);
  tint*=1.-weather*.61;
  tint+=flash*vec3(.39,.54,.86)*(.42+fold.b);
  tint=mix(tint,air,mix(.26,.51,farBank)+.15*haze);
  float weight=alpha*mix(.94,.7,farBank)*smoothstep(.008,.037,up);
  veil*=1.-weight;
  return mix(base,tint,weight);
 }

 // A stationary channel is illuminated twice by the same discharge.
 // Evaluate just inside that narrow sector and only during a flash.
 vec3 lightning(vec3 d,float cloud){
  vec3 spill=stormLight(d)*(.53+cloud*.69);
  if(dot(d.xz,strike.xy)<.89||d.y>.32)return spill;
  float t=clamp(1.-d.y*3.55,.0,1.);
  float x=dot(d.xz,vec2(-strike.y,strike.x));
  vec2 st=vec2(.32*t,strike.z);
  vec4 path=textureLod(turbulence,st,.0);
  vec4 detail=textureLod(turbulence,st*2.47,.0);
  x+=(path.b-.5)*.062+(path.g-.5)*.026+(detail.g-.5)*.014;
  x+=(strike.z-.5)*.114*(t-.57);
  float upper=max(.0,t-.189),lower=max(.0,t-.523);
  float fork1=x-upper*(.11+.097*detail.r);
  float fork2=x+lower*(.16+.12*path.r);
  float blur=.0013;
  vec3 r=abs(vec3(x,fork1,fork2));
  vec3 glow=exp(-r*113.)*.46+2.39*exp(-r*r/(blur*blur));
  float leader=glow.x+glow.y*.35*(1.-smoothstep(.0,.45,upper))+glow.z*.29*(1.-smoothstep(.0,.33,lower));
  float veil=smoothstep(.0,.39,t)*(1.-smoothstep(.84,1.,t));
  return spill+vec3(.92,1.42,2.34)*leader*veil*flash*(1.26+.92*path.b);
 }

 vec3 skyColour(vec3 d){
  float up=max(.0,d.y);
  float solar=distance(d,sunDir),lunar=distance(d,moonDir);
  float glare=pow(max(.0,dot(d,lightDir)),9.);
  float heat=gold*(.44+.56*glare);
  vec3 base=vault(d);
  if(day<.99&&d.y>.0){base+=borealis(d)*(1.-day)*(1.-day);if(meteors>.01)base+=falling(d);}
  base+=boreal(d,fract(52.9829189*fract(dot(gl_FragCoord.xy+97.*fract(drift*13.71),vec2(.06711056,.00583715)))))*(1.-day);
  vec2 uv=cloudPoint(d),p=uv+clouds;
  float weather=max(storm*.77,weatherAt(uv));
  vec4 shapes=texture2D(turbulence,p*2.+shear);
  vec4 flakes=texture2D(turbulence,p*9.+.034*shapes.gb-shear);
  vec3 edge=cloudLight(heat),shade=cloudShade();
  // High, wind-combed ice streaks. The lower bank has a flat, dark lifting
  // condensation level and rounded, rising columns above it.
  vec2 veil=uv*vec2(.63,1.47)+shear;
  vec4 cirrus=texture2D(turbulence,veil+.047*texture2D(turbulence,veil*.45).gb);
  float ice=smoothstep(.50,.82,cirrus.r+.085*cirrus.g);
  base+=ice*edge*.146*smoothstep(.01,.39,up);
  float transmission=1.;
  if(up<.52){
   float distant=weatherAt(d.xz*1.07);
   #if STEPS > 4
    base=cloudBank(base,d,up,glare,distant,1.,transmission);
   #endif
   base=cloudBank(base,d,up,glare,distant,0.,transmission);
  }
  vec2 parallax=uv*.162+vec2(.003,.005);
  vec2 toward=lightDir.xz*.023;
  float cut=densityFloor(weather)-.27*(shapes.r-.5)-.117*(flakes.r-.5)-.052*(flakes.g-.5);
  vec3 colour=vec3(0.);
  float through=1.;
  for(int i=0;i<STEPS;i++){
   float h=(float(i)+.5)/float(STEPS);
   vec2 q=p+parallax*(h-.39);
   vec4 field=texture2D(turbulence,q);
   float form=field.r+.182*(field.g-.5)+.086*(shapes.g-.5);
   float mass=form-cut-.485*(h-.29)*(h-.29);
   float opacity=smoothstep(-.018,.139,mass)*3.94/float(STEPS);
   float above=texture2D(turbulence,q+toward+parallax*.075).r;
   float light=clamp(.39+3.59*(field.r-above)+.91*h-2.85*mass+.23*(flakes.g-.5),.0,1.);
   float fringe=1.-smoothstep(-.02,.124,mass);
   vec3 tint=mix(shade,edge,light*light)*(.74+.47*shapes.b);
   tint+=edge*fringe*(.054+.52*glare)*(.64+.67*flakes.g);
   tint+=radiance*glare*glare*(.053+.28*fringe);
   tint*=1.-weather*(.38+.32*(1.-h));
   tint+=vec3(.39,.54,.86)*flash*(.5+field.r);
   colour+=tint*opacity*through;
   through*=1.-opacity;
  }
  float low=smoothstep(.074,.314,up);
  vec3 result=mix(base,colour+base*through,low);
  float clear=mix(1.,through,low)*transmission;
  float sunup=smoothstep(-.069,.061,sunDir.y);
  // An angular disc projects to an ellipse near the edge of a wide
  // lens. Use distance on the image plane for the disc and inner glow.
  if(sunOffset.z>.001&&solar<.55){
   float radius=length(sunOffset.xy)/sunOffset.z;
   solar=mix(radius,solar,smoothstep(.13,.55,solar));
  }
  float pin=1.-smoothstep(.019,.022,solar);
  result+=radiance*(.064+.94*clear)*sunup*(.85*exp(-solar*18.)+1.99*exp(-solar*47.));
  result+=vec3(16.,10.,5.)*pin*sunup*(.025+.975*clear)*(1.-rain);
  if(lunar<.22){
   vec3 east=normalize(cross(moonDir,vec3(0.,1.,0.)));
   vec2 st=vec2(dot(d,east),dot(d,cross(east,moonDir)))*35.;
   vec4 rock=texture2D(turbulence,st*.23);
   float maria=smoothstep(.41,.64,rock.r+.16*rock.g);
   float phase=clamp(.69+.58*st.x+.28*st.y,.0,1.);
   vec3 moon=vec3(1.03,1.48,2.05)*phase*(.73+.43*rock.g-.54*maria);
   result+=(moon*(1.-smoothstep(.027,.029,lunar))+vec3(.21,.43,.86)*exp(-lunar*23.))*clear;
  }
  // Rain shafts hang below the base and drift across the far shore.
  // Sample along the azimuth, retaining parallax as a squall overtakes us.
  vec2 az=d.xz/max(length(d.xz),.001);
  vec2 fall=az*1.39+clouds+vec2(.24,-.16)*up;
  vec4 sheet=texture2D(turbulence,fall);
  float shaft=smoothstep(.37,.67,sheet.r+.134*(sheet.g-.5));
  float curtain=weatherAt(az*1.02)*shaft*(1.-smoothstep(.043,.34,up));
  result=mix(result,air*.54,curtain*.84);
  float mist=exp(-up*(39.-21.*haze))*(.85-.63*glare);
  result=mix(result,air,clamp(mist+haze*.43,0.,1.));
  // Cool the sky through the veil of precipitation between us and the
  // leading edge. Keep it brightest along the slit above the horizon.
  // The dark shelf on the leading edge sits below the brighter columns.
  // Break the underside into wind-torn rags above the shafts of rain.
  float shelf=up-.049+.096*(sheet.r-.5)+.04*(flakes.g-.5);
  float roof=smoothstep(.0,.188,shelf)*storm;
  result*=1.-roof*(.25+.41*sheet.b);
  result=mix(result,air*(.25+.33*sheet.b),rain*smoothstep(.013,.28,up)*.48);
  if(bow>.004)result+=rainbow(d)*(radiance*.2+air*.16)*bow*(.5+.7*sheet.r);
  if(flash>.0004)result+=lightning(d,sheet.g)*smoothstep(.0,.035,up);
  return result;
 }
 void main(){
  vec3 d=normalize(ray);
  // From high up the rim of the lake country lies well below the eye. Bring the
  // foot of the sky down to it, and leave the top of the sky where it is.
  float dip=min(.3,max(0.,cameraPosition.y-30.)/34000.);
  if(d.y<.6)d=normalize(vec3(d.x,(d.y+dip)*.6/(.6+dip),d.z));
  // The entire lower half is covered by the lake or opaque geometry.
  if(submerged>.5){
   gl_FragColor=linearToOutputTexel(vec4(air,1.));
   return;
  }
  vec3 colour=d.y<-.007?air:skyColour(d);
  gl_FragColor=vec4(colour,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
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
 const dome=new T.Mesh(new T.SphereGeometry(1,32,16),new T.ShaderMaterial({
  name:'Nipissing • lake effect sky',uniforms:u,defines:{AURORA:quality==='low'?7:quality==='high'?22:15,STEPS:quality==='low'?4:quality==='high'?8:6},
  side:T.BackSide,depthWrite:false,
  vertexShader:`
   varying vec3 ray;
   varying vec3 sunOffset;
   uniform vec3 sunDir;
   void main(){
    ray=position;
    vec3 eye=mat3(viewMatrix)*position;
    // Undo the depression of the horizon before projecting the centre.
    float dip=min(.3,max(0.,cameraPosition.y-30.)/34000.);
    vec3 sun=sunDir;
    if(sun.y<.6){
     float y=sun.y*(.6+dip)/.6;
     float A=1.-sun.y*sun.y+y*y;
     float k=(dip*y+sqrt(max(0.,dip*dip*y*y+A*(1.-dip*dip))))/A;
     sun=vec3(k*sun.x,k*y-dip,k*sun.z);
    }
    vec3 centre=mat3(viewMatrix)*sun;
    sunOffset=vec3(eye.xy*centre.z-centre.xy*eye.z,eye.z*centre.z);
    vec4 clip=projectionMatrix*vec4(eye,1.);
    gl_Position=clip.xyww;
   }`,
  fragmentShader:sky
 }))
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
