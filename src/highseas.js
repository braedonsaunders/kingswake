import {iceSheet,iceUniforms,iceGLSL} from './ice.js'
import {iceRafts} from './iceRafts.js'
import {makeIceHulls} from './iceHulls.js'
import {windAt} from '../shared/navy.js'
// Native-scale water for the open chart. The waterline remains at y=0.
// This scene never recursively renders terrain, ships or the local bay.
import * as T from 'three'
import {waveCount,waveTrain,excavations} from './highseasFields.js'
import {weather,weatherGLSL} from './highseasSky.js'
import {floodMask} from './flood.js'
import {strikes,strikesGLSL} from './highseasFleet.js'
import {makeTrails,trailsGLSL} from './trails.js'
import {harbour,harbourGLSL} from './highseasHarbour.js'
import {spray,lakeSteam} from './highseasSpray.js'
import {openShoals} from './submerged.js'
import {sternWake,rigGLSL} from './highseasWake.js'
import {echoGLSL,lightUniforms} from './light.js'
import {overhead} from './overhead.js'
import {foamGLSL,plate} from './foliage.js'
import {chuteGLSL,chuteUniforms} from './whitewater.js'

// The grid stretches smoothly away from the eye. The first ~15 m have
// enough vertices for an actual curling bow wave. At long range the rough
// surface becomes a filtered distribution of normals on a single plane.
function surfaceGrid(quality){
 const half=quality==='low'?68:quality==='high'?144:108
 const n=half*2+1,mesh=new T.BufferGeometry()
 const Index=n*n>65535?Uint32Array:Uint16Array
 const p=new Float32Array(n*n*3),index=new Index((n-1)*(n-1)*6)
 // Separable spacing. Evaluate the stretch only once per row and
 // upload positions alone, since all normals and UVs are procedural.
 const line=Float32Array.from({length:n},(_,i)=>{
  const a=(i-half)/half
  return a*(24+21*a*a+253*a**10+18700*a**38)
 })
 for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++){
  const v=j*n+i
  p[3*v]=line[i]
  p[3*v+2]=line[j]
  if(i===n-1||j===n-1)continue
  index[k++]=v;index[k++]=v+n;index[k++]=v+1
  index[k++]=v+1;index[k++]=v+n;index[k++]=v+n+1
 }
 mesh.setIndex(new T.BufferAttribute(index,1))
 mesh.setAttribute('position',new T.BufferAttribute(p,3))
 return mesh
}

const shared=strikesGLSL+trailsGLSL+`
 #include <common>
 uniform float time,drive,energy;
 uniform vec2 wind,size,pattern,driftUV,gustDrift;
 uniform vec4 surveyWindow,detailWindow,ship;
 uniform float hollow;
 uniform sampler2D coast,bed,wake;
 uniform vec3 wakeWindow;
 varying vec3 relative,swell;
 varying float crest,chill;
 vec2 depthAt(vec2 p,float r){
  vec2 wide=(texture2D(bed,p*surveyWindow.z+surveyWindow.xy).rg*255.-84.)*surveyWindow.w;
  vec2 fine=(texture2D(coast,p*detailWindow.z+detailWindow.xy).rg*255.-84.)*detailWindow.w;
  return mix(mix(fine,wide,smoothstep(24.,38.,r)),vec2(14.),smoothstep(1100.,1530.,r));
 }
 vec2 washAt(vec2 p){
  vec2 uv=p*wakeWindow.z+wakeWindow.xy;
  vec2 d=abs(uv-.5);
  return texture2D(wake,uv).rg*(1.-smoothstep(.38,.5,max(d.x,d.y)));
 }
 vec2 localHull(vec2 p){
  vec2 s=p-ship.xy;
  return vec2(dot(s,vec2(-ship.w,ship.z)),dot(s,ship.zw));
 }
 // A bow crest continues out into the outer pair of stern waves.
 vec2 bowAt(vec2 local){
  float aft=1.-local.y/size.x;
  float spread=(.085+1.12*sqrt(max(.0,aft))+.525*aft)*size.y;
  float front=abs(local.x)-spread;
  float ridge=1.-smoothstep(.0,.45+.48*max(0.,aft),abs(front));
  float breaker=smoothstep(-.06,.124,aft)*(1.-smoothstep(.38,2.1,aft));
  return vec2(ridge,front)*drive*breaker;
 }
`

const vertex=shared+iceGLSL+`
 #include <logdepthbuf_pars_vertex>
 #include <shadowmap_pars_vertex>
 uniform vec4 train[${waveCount}];
 uniform float swimming;
 void main(){
  chill=0.;
  vec2 p=position.xz;
  float r=length(p);
  vec2 soundings=depthAt(p,r);
  float depth=soundings.x,shore=soundings.y;
  float gain=.1+.9*smoothstep(-.03,4.2,depth);
  vec2 slope=vec2(0.);
  float h=0.,tip=0.;
  for(int i=0;i<${waveCount};i++){
   vec4 q=train[i];
   float k=length(q.xy);
   float phase=dot(q.xy,p)+q.z;
   float s=sin(phase);
   float band=1.-smoothstep(36.,111.,r*k);
   float a=q.w*gain;
   h+=a*band*(s+.09*(2.*s*s-1.));
   slope-=a*cos(phase)*(1.+.36*s)*q.xy*band;
   tip+=s*band*k*q.w;
  }
  // Shoaling wavelets turn parallel to the real beach. Their vertical
  // travel makes the waterline advance across the sloping ground.
  if(r<38.&&abs(shore)<1.43){
   float phase=7.*shore+time*PI2*(102./256.);
   float a=.054*energy*(1.-smoothstep(.14,1.43,abs(shore)))*(1.-smoothstep(24.,38.,r));
   h-=a*sin(phase);
   vec2 uv=p*detailWindow.z+detailWindow.xy;
   vec2 pixel=vec2(1./float(textureSize(coast,0).x),.0);
   vec2 sides=vec2(texture2D(coast,uv+pixel.xy).g-texture2D(coast,uv-pixel.xy).g,
                   texture2D(coast,uv+pixel.yx).g-texture2D(coast,uv-pixel.yx).g);
   vec2 gradient=clamp(sides*255.*detailWindow.w*detailWindow.z/(2.*pixel.x),-.45,.45);
   slope+=7.*a*cos(phase)*gradient;
  }
  vec2 trail=washAt(p);
  vec2 bow=bowAt(localHull(p));
  float raised=.27*min(1.,size.y*.64)*bow.x+.124*trail.g+cannonWash(p).g;
  crest=tip;
  swell=vec3(slope,h);
  relative=vec3(p.x,h+raised-cameraPosition.y,p.y);
  // No swell runs far under a frozen lake, and there it stands a hand lower.
  if(iceLevel>.05){
   ivec2 under;vec2 into;icePlace(p,under,into);
   float still=r<8000.?iceStill(iceAt(under,into)):.94;
   swell*=1.-still;crest*=1.-still;
   relative.y=mix(relative.y+cameraPosition.y,-.13-.0002*r,still)-cameraPosition.y;
   chill=still;
  }
  // Keep the first few facets on the correct side of the near clip
  // plane as a swimmer crosses the surface, without flattening the lake.
  if(swimming>.5&&r<2.){
   float y=cameraPosition.y;
   float gap=(y<.0?1.:-1.)*max(.075,abs(y));
   relative.y=mix(gap,relative.y,max(smoothstep(.3,2.,r),smoothstep(.08,.61,abs(y))));
  }
  vec4 worldPosition=vec4(relative+cameraPosition,1.);
  vec3 transformedNormal=mat3(viewMatrix)*vec3(0.,1.,0.);
  gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*relative,1.);
  #include <logdepthbuf_vertex>
  #include <shadowmap_vertex>
 }
`

const fragment=shared+weatherGLSL+harbourGLSL+rigGLSL+echoGLSL+foamGLSL+chuteGLSL+`
 #include <logdepthbuf_pars_fragment>
 #include <packing>
 #include <bsdfs>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 uniform sampler2D banks,ripples;
 uniform float calm;
 uniform sampler2D bankMask;
 uniform vec3 bankUV,canalUV;
 uniform sampler2D canal;

 // On balanced quality, interpolate the four closest depth comparisons
 // on the moving lake. The key is the province's only shadow caster.
 float lakeShadow(){
  #if defined(LAKE_PCF) && defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS == 1
   vec4 coord=vDirectionalShadowCoord[0];
   vec3 p=coord.xyz/coord.w;
   if(!receiveShadow||any(lessThan(p,vec3(0.)))||any(greaterThan(p,vec3(1.))))return 1.;
   DirectionalLightShadow key=directionalLightShadows[0];
   vec2 pixel=1./key.shadowMapSize;
   vec2 f=fract(p.xy*key.shadowMapSize-.5);
   vec2 uv=p.xy-f*pixel;
   float z=p.z+key.shadowBias;
   float a=texture2DCompare(directionalShadowMap[0],uv,z);
   float b=texture2DCompare(directionalShadowMap[0],uv+vec2(pixel.x,0.),z);
   float c=texture2DCompare(directionalShadowMap[0],uv+vec2(0.,pixel.y),z);
   float d=texture2DCompare(directionalShadowMap[0],uv+pixel,z);
   vec2 rim=abs(p.xy-.5);
   return mix(1.,mix(mix(a,b,f.x),mix(c,d,f.x),f.y),key.shadowIntensity*(1.-smoothstep(.42,.495,max(rim.x,rim.y))));
  #else
   return getShadowMask();
  #endif
 }

 vec2 capillary(vec2 p,float rough){
  vec2 crosswind=vec2(-wind.y,wind.x);
  vec2 uv=vec2(dot(p,crosswind),dot(p,wind))+driftUV;
  vec2 a=texture2D(ripples,uv/32.-vec2(.00390625,.07421875)*time).rg;
  vec2 b=texture2D(ripples,uv/16.+vec2(.02734375,-.08984375)*time).ba;
  vec2 c=texture2D(ripples,uv/8.-vec2(.01953125,.12890625)*time).rg;
  vec2 s=(a-.502)*.313+(b-.502)*.216+(c-.502)*.143;
  #ifndef ECONOMY
   vec2 d=texture2D(ripples,uv/2.-vec2(.03125,.22265625)*time).ba;
   s+=(d-.502)*.102;
  #endif
  return (s.x*crosswind+s.y*wind)*rough;
 }
 // Depressions at impact, followed by two fading capillary rings.
 vec2 rainRipple(vec2 uv){
  vec2 grid=uv*2.;
  vec4 seed=textureLod(turbulence,(floor(grid)+.5)/256.,0.);
  vec2 d=fract(grid)-(.27+.46*seed.gb);
  float r=length(d);
  float t=fract(time*1.75+seed.a);
  float wave=r-.36*t;
  float ring=sin(93.*wave)*exp(-676.*wave*wave);
  return d/max(r,.001)*ring*(1.-t)*smoothstep(.0,.154,t);
 }
 // How much of a shore this ray meets, for the near bank and the one behind it.
 float woodsAt(ivec2 at,float rise,float range,float fleck){
  vec2 profile=texelFetch(banks,at,0).rg;
  float dist=profile.g*profile.g*5000.;
  float height=profile.r*profile.r*dist;
  float hit=height*(.94+.23*(fleck-.5))-rise*max(.0,dist-range);
  float blur=min(2.7+dist*.042,1.5+height*.7);
  float fog=dist*visibility;
  return smoothstep(-blur,blur,hit)*smoothstep(.2,2.,height)*exp(-fog*fog)*(1.-smoothstep(dist,dist+25.,range));
 }
 vec3 reflection(vec3 d,vec3 eye,float range,float fleck){
  d.y=sqrt(.00091+d.y*d.y);
  vec3 colour=vault(d)+boreal(d,.5)*(1.-day);
  vec2 uv=cloudPoint(d);
  vec2 p=uv+clouds;
  float weather=weatherAt(uv);
  vec2 footprint=fwidth(p);
  float mip=clamp(log2(1.+118.*max(footprint.x,footprint.y)),1.3,5.);
  vec4 field=textureLod(turbulence,p,mip);
  vec4 broken=textureLod(turbulence,p*2.+shear,mip+.75);
  float mass=field.r+.19*(field.g-.5)+.27*(broken.r-.5)-densityFloor(weather);
  float cover=smoothstep(-.13,.24,mass);
  float rim=1.-smoothstep(-.161,.271,mass);
  vec3 tint=mix(cloudShade(),cloudLight(gold*.79),rim*rim)*(.91-.63*weather);
  colour=mix(colour,tint,cover*.71*smoothstep(.04,.238,d.y));
  colour=mix(colour,air,haze*.54);
  colour*=1.-storm*.37*smoothstep(.017,.28,d.y);
  if(flash>.0004)colour+=stormLight(d);
  // Trace the bank in the reflected bearing. A slope disturbance moves
  // the point of reflection, but only distance beyond the water counts.
  vec2 bearing=d.xz*max(1.,range*.24)-eye.xz*range;
  float az=atan(bearing.y,bearing.x)/6.2831853;
  // Halfway between an island and the mainland there is no third shore, so
  // it is the two pictures that are mixed and not the distances.
  int columns=textureSize(banks,0).x;
  float column=fract(az)*float(columns)-.5,between=smoothstep(0.,1.,fract(column));
  int one=(int(floor(column))+columns)%columns,two=(one+1)%columns;
  float treeline=max(
   mix(woodsAt(ivec2(one,0),d.y,range,fleck),woodsAt(ivec2(two,0),d.y,range,fleck),between),
   mix(woodsAt(ivec2(one,1),d.y,range,fleck),woodsAt(ivec2(two,1),d.y,range,fleck),between))*(1.-smoothstep(25.,90.,range*eye.y));
  vec3 woods=vec3(.031,.059,.047)*(.21+.79*day)*(.75+.56*fleck);
  colour=mix(colour,woods,treeline*.86);
  if(harbourFade>.0)colour=buildings(colour,az,range,d.y,fleck);
  return colour;
 }
 float hullDistance(vec2 local){
  float t=clamp(abs(local.y)/size.x,0.,1.);
  float width=size.y*.8*(local.y>0.?pow(1.-pow(t,2.6),.79):1.-.39*t*t);
  return max(abs(local.x)-width,abs(local.y)-size.x);
 }
 void main(){
  #include <logdepthbuf_fragment>
  vec2 p=relative.xz;
  // An open boat is dry inside.
  if(hollow>.5){vec2 q=localHull(p);if(abs(q.y)<size.x*.74&&hullDistance(q)<-.21)discard;}
  if(bankUV.z>0.){
   vec2 maskUv=(p+bankUV.xy)*bankUV.z+.5;
   if(max(abs(maskUv.x-.5),abs(maskUv.y-.5))<.5&&texture2D(bankMask,maskUv).r<.5)discard;
  }
  float range=length(relative);
  vec3 eye=-relative/max(range,.001);
  float r=length(p);
  vec2 bedDepth=depthAt(p,r);
  // Under a hill, or under the floor of a pond, there is no lake.
  if(bedDepth.y<-4.6)discard;
  float exposed=1.;
  if(canalUV.z>.0){
   vec4 edit=texture2D(canal,(p+canalUV.xy)*canalUV.z+.5);
   float blend=edit.r*(1.-smoothstep(12.,18.,r));
   bedDepth=mix(bedDepth,(edit.ga*255./max(.001,edit.r)-84.)/16.,blend);
   exposed-=smoothstep(.1,.59,edit.b*48.)*blend;
  }
  float depth=bedDepth.x,shore=bedDepth.y;
  vec2 local=localHull(p);
  float hull=hullDistance(local);
  vec2 bow=bowAt(local);
  vec2 uv=p+pattern;
  vec4 gust=texture2D(turbulence,uv/512.-gustDrift);
  vec4 cells=texture2D(turbulence,uv/8.-time*vec2(.01171875,-.0078125));
  vec4 eddy=texture2D(turbulence,uv/32.+time*vec2(-.00390625,.0078125));
  vec2 twist=(eddy.gb-.5)*1.87+(cells.rg-.5)*.82;
  vec2 trail=washAt(p+twist);
  vec4 fleet=trailsAt(p+twist*.3);
  vec2 blast=cannonWash(p+.19*twist);
  trail.r=max(trail.r,fleet.r);
  float fetch=smoothstep(.0,3.8,depth);
  float rough=(.69+.69*gust.b)*(.57+.43*fetch)*(.47+.53*energy);
  rough*=1.-.62*chill;
  vec2 shortWaves=capillary(p,rough);
  // Move the unresolved short swells into a filtered slope field, before
  // the underlying triangles become too large to carry them.
  vec2 transverse=vec2(-wind.y,wind.x);
  vec2 stretched=vec2(dot(p,transverse),dot(p,wind))+driftUV;
  vec2 farSlope=texture2D(ripples,stretched/128.-time*vec2(.00390625,.0390625),-1.1).rg-.502;
  vec2 beyond=texture2D(ripples,stretched/256.-time*vec2(-.0078125,.02734375),-1.4).ba-.502;
  farSlope=farSlope*.39+beyond*.29;
  float sea=smoothstep(18.,91.,r)*(1.-smoothstep(400.,2300.,r));
  vec2 slope=swell.xy+shortWaves+sea*(farSlope.x*transverse+farSlope.y*wind)*rough;
  if(rain>.001&&r<31.)slope+=rainRipple(uv)*rain*.204*exposed*(1.-smoothstep(6.,31.,r));
  vec4 fine=texture2D(turbulence,uv/2.+slope*.126+time*vec2(.01953125,-.015625));
  float blow=trail.r+trail.g*.49+bow.x+blast.x;
  vec2 landing=portDirection(p+pierBasis.xy);
  vec4 quayMask=vec4(0.);
  if(harbourFade>.0)quayMask=quayAt(landing)*harbourFade;
  float obstacle=min(hull,(.757-quayMask.r)*1.154);
  float contact=1.-smoothstep(-.04,.76,obstacle);
  float flicker=sin(17.*obstacle-PI2*(163./256.)*time+cells.g*2.);
  slope-=fleet.yz/(1.+6.*length(fleet.yz))*(1.-smoothstep(500.,1200.,r));
  slope+=(.44*blow+.13*contact)*(cells.gb-.5);
  slope+=vec2(-ship.w,ship.z)*sign(local.x)*(.45*bow.y*bow.x+.067*contact*flicker);
  // At grazing incidence a back-facing facet reflects the adjacent
  // water, never a copy of the sky below the horizon.
  vec3 normal=normalize(vec3(slope.x,1.,slope.y));
  if(submerged>.5){
   // The critical angle of fresh water bounds the sky. Wave slopes
   // break up the rim and spread the refracted sun into gold glints.
   vec3 bent=refract(-eye,-normal,1.333);
   float window=smoothstep(.643,.693,dot(-eye,normal));
   float light=max(.0,dot(bent,lightDir));
   vec3 sky=vault(bent)*vec3(.43,.81,.77);
   sky=mix(sky,vec3(.19,.57,.58)*(.16+.84*day),.47);
   sky*=.78+.43*cells.g;
   sky+=radiance*(.49*pow(light,17.)+3.9*pow(light,455.));
   vec3 mirror=vec3(.009,.111,.112)*(.2+.8*day)*(.49+.76*eddy.r+.29*cells.g);
   mirror*=.46+.59*smoothstep(-.14,.08,dot(slope,lightDir.xz));
   float through=exposed*lakeShadow()*(1.-.69*storm);
   vec3 c=mix(mirror,sky,window*through);
   c+=vec3(.29,.53,.47)*day*saturate(blow)*fine.g;
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
   // Standard materials apply exponential fog in the output space.
   gl_FragColor=mix(linearToOutputTexel(vec4(air,1.)),gl_FragColor,exp(-range*range*visibility*visibility));
   return;
  }
  float facing=saturate(dot(eye,normal));
  vec3 reflected=reflect(-eye,normal);
  vec3 mirror=reflection(reflected,eye,range,cells.g);
  if(harbourFade>.0)mirror=waterfront(mirror,landing,reflected,cells.g);
  float sunlit=1.;
  if(r<86.)sunlit=mix(lakeShadow(),1.,smoothstep(66.,86.,r));
  sunlit*=exposed;
  float cloud=texture2D(turbulence,clouds+p*vec2(.000164,.000215)+cloudPoint(sunDir)).r;
  sunlit*=1.-.62*smoothstep(50.,390.,range)*smoothstep(.54,.69,cloud);
  // The hull cuts a broad, broken patch out of the reflected sky.
  vec2 reflectedDir=vec2(dot(reflected.xz,vec2(-ship.w,ship.z)),dot(reflected.xz,ship.zw));
  float occlusion=reflectBoat(mirror,local,reflectedDir,reflected.y,cells.g);
  #ifdef ECHO_STEPS
   // Real ships, piles and people, traced in the last picture. The sky and
   // the far shore above still answer wherever the picture has nothing.
   // From the air the last picture has only the tops of things in it.
   if(range<420.&&relative.y>-60.){
    vec3 calm=normalize(vec3(slope.x*.7,1.,slope.y*.7)),way=reflect(-eye,calm);
    way.y=abs(way.y)+.004;
    vec4 seen=echoTrace(relative,way,kwDither(gl_FragCoord.xy));
    mirror=mix(mirror,seen.rgb,seen.a*(1.-smoothstep(260.,420.,range))*smoothstep(-60.,-25.,relative.y));
   }
  #endif
  // Schlick, eased off where unresolved waves turn facets towards the eye.
  float fresnel=.02+.98*pow(1.-facing,5.)/(1.+.55*smoothstep(8.,240.,range)*rough);
  // From above, the far side of every wavelet still carries some sky.
  fresnel+=aloft*(.012+.05*gust.g*fetch)*smoothstep(30.,120.,range);
  float deep=smoothstep(.12,6.9,depth+.87*(gust.r-.5));
  // A northern lake: bottle green over sand, close to black slate beyond it.
  vec3 shallow=vec3(.062,.098,.052);
  vec3 body=mix(shallow,vec3(.0045,.0215,.0275),deep);
  if(aloft>0.){
   // Looking down, tea-coloured water over sand, stones and beds of weed,
   // each lost at its own depth.
   vec4 a=texture2D(turbulence,uv/256.+.37),b=texture2D(turbulence,uv/64.+.11),c=texture2D(turbulence,uv/16.);
   // The old soundings missed the rivers. Trust the shape of the bed there.
   float under=max(max(0.,depth),min(shore*.42,2.8)*(1.-smoothstep(1.,1.7,depth)))+.9*(b.r-.5)*smoothstep(.2,1.5,depth);
   under=max(0.,under);
   float weed=smoothstep(.5,.6,a.g*.5+b.g*.36+c.r*.14)*smoothstep(.35,1.4,depth);
   float stones=smoothstep(.53,.62,a.b*.42+b.b*.3+c.b*.28);
   vec3 ground=mix(vec3(.31,.228,.112)*(.72+.56*c.g),vec3(.105,.088,.06)*(.45+1.1*c.b),stones*.85);
   ground=mix(ground,vec3(.026,.034,.009)*(.6+.8*c.a),weed*.88);
   vec3 through=exp(-under*vec3(1.4,1.25,2.3));
   vec3 clear=ground*through+vec3(.0042,.0165,.0235)*(1.-through)+vec3(.013,.03,.012)*exp(-under*.3)*(1.-through);
   body=mix(body,clear*(1.+2.2*dot(slope,lightDir.xz)),aloft);
  }
  // Under a frozen lake it is dark: what little is seen of it is black slate.
  body=mix(body,vec3(.006,.0145,.0175)+body*.035,chill);
  body*=mix(vec3(.084,.183,.291),vec3(1.),day);
  body*=(.41+.59*sunlit)*(.83+.34*gust.g)*(1.-.56*storm);
  body*=.83+.37*smoothstep(-.09,.11,dot(slope,lightDir.xz));
  vec2 vein=abs(vec2(cells.r+fine.r*.16,cells.b-.04)-.53);
  float caustic=exp(-min(vein.x,vein.y)*66.);
  body+=(1.-chill)*shallow*(1.-deep)*sunlit*day*(.25*caustic+.12*cells.g);
  // Thin, backlit crests scatter more green than deep troughs.
  float scatter=smoothstep(-.06,.32,swell.z)*pow(max(.0,dot(-eye,lightDir)),2.);
  body+=vec3(.012,.071,.058)*(scatter+.05)*sunlit*(.08+.92*day)*(1.-.71*storm);
  vec3 colour=mix(body,mirror*vec3(.93,.97,1.),fresnel);

  vec3 halfRay=normalize(eye+lightDir);
  float gloss=saturate(dot(normal,halfRay));
  float blur=smoothstep(12.,160.,range);
  float glitter=pow(gloss,mix(1970.,253.,blur))*mix(4.8,.64,blur)+pow(gloss,108.)*.162;
  glitter*=sunlit*(1.-occlusion);
  colour+=radiance*glitter;
  colour*=1.-.54*contact;
  colour*=1.-.56*quayMask.g;
  colour*=1.-.78*min(1.,fleet.a);
  float lamp=lampLight(vec3(reflectedDir.x,reflected.y,reflectedDir.y),-local-vec2(.0,size.x),size.y*1.24);
  colour+=vec3(.92,.37,.067)*lamp*(1.-day)*(.61+.61*cells.g);

  // White water survives in the trough after a crest passes. Open water
  // breakers form preferentially in the gusts and shorten in the lee.
  // The leeward face spills first. A thin bright edge trails off into
  // patchy foam rather than filling every windward slope with white.
  float lee=dot(swell.xy,wind);
  float breaking=crest+.19*(eddy.r-.5)+.16*(cells.g-.5);
  float breaker=smoothstep(.148,.32,breaking+.27*lee);
  breaker*=.41+.77*(1.-smoothstep(.025,.156,abs(lee-.074+.11*(fine.r-.5))));
  float lap=sin(7.*shore+time*PI2*(102./256.)+cells.r*1.3);
  float tide=shore+clamp(swell.z,-.17,.17)-.036*lap+.19*(cells.r-.5)+.14*(fine.g-.5);
  // The far soundings are coarse. Where they put land under open water beside
  // a steep shore there is no beach to break on.
  float froth=(1.-smoothstep(.0,.159,tide))*smoothstep(-.5,-.12,tide);
  froth+=.65*(1.-smoothstep(.0,.068,abs(tide-.215)));
  // A lap against the stones is not seen from across the bay.
  froth*=(1.-.86*smoothstep(70.,330.,range))*(1.-calm);
  // Nor does it lie in one white sheet, where only the coarse soundings know the beach.
  froth*=1.-smoothstep(26.,54.,r)*clamp(.85-.5*energy,.2,.85);
  froth+=contact*(.13+.08*flicker+.44*drive+.13*quayMask.r);
  // Rapids stand still while the water runs through them.
  float torn=whitewater(relative.xz);
  if(torn>.01)froth+=torn*.95*smoothstep(.36,.68,cells.r*.5+eddy.g*.5+.1*sin(time*PI2*(166./256.)+cells.b*9.));
  froth+=blast.x+breaker*.2+trail.r*.98+trail.g*.73+bow.x*1.18;
  float foam=suds(uv+slope*.5,time*vec2(.00390625,-.0078125),froth*(.52+.3*eddy.b+.26*cells.r))*(.44+.56*smoothstep(.15,.85,froth))*(1.-.86*chill);
  // A breaker is dense where it spills and has worn to lace by the time the
  // crest has gone on. What it stirred up stays green under the froth.
  float worn=smoothstep(-.03,.24,breaking-.2*lee)*smoothstep(.2,.55,energy+.35*crest)*(1.-breaker);
  float spill=breaker*(.3+.42*cells.r+.5*(fine.r-.5)+.14*eddy.b),veil=worn*(.27+.3*eddy.b+.16*fine.g);
  float cap=suds(uv*1.63+slope*.7,time*vec2(-.0039,.0059),max(spill,veil));
  cap*=mix(.34,.96,smoothstep(.12,.42,spill))*(.8+.36*fine.b);
  foam=max(foam,cap);
  colour=mix(colour,vec3(.04,.118,.118)*(.16+.84*day)*(1.-.74*storm)+colour*.45,.58*smoothstep(.05,.75,breaker+.22*worn)*(1.-smoothstep(90.,420.,range)));
  // Broken bubbles keep the water behind a hull milky for a while.
  foam=max(foam,.2*trail.r*(.56+.8*fine.r)*(1.-.9*chill));
  vec3 bubbles=vec3(.47,.55,.56)*(.135+.865*day)*(1.-.42*storm)+radiance*sunlit*.196;
  colour=mix(colour,vec3(.06,.15,.14)*(.21+.79*day)*(1.-.6*storm),trail.r*.45*(1.-.9*chill));
  // A heap of froth is never a sheet: it opens in holes and stands in little ridges.
  float heap=smoothstep(.52,.95,foam)*(1.-smoothstep(120.,420.,range)),lace=fine.r*.6+cells.r*.4;
  foam*=1.-heap*.62*smoothstep(.62,.3,lace);
  bubbles*=1.-heap*(.3-.52*(fine.g*.65+cells.g*.35));
  // Thin froth lets the water through and is greyer than a heap of it.
  bubbles*=.62+.46*smoothstep(.12,.82,foam)*(.72+.42*fine.g);
  colour=mix(colour,bubbles,saturate(foam));
  colour=mix(vec3(.004,.026,.031)+colour*.077,colour,exposed);
  #if NUM_POINT_LIGHTS > 0
   // A carried lantern can still light the water under a stone roof.
   // Use the existing game lights for this and for cannon flashes.
   if(r<110.){
    vec3 surface=mat3(viewMatrix)*relative;
    vec3 ray=mat3(viewMatrix)*reflected;
    vec3 up=mat3(viewMatrix)*normal;
    for(int i=0;i<NUM_POINT_LIGHTS;i++){
     PointLight source=pointLights[i];
     if(source.color.r<.004)continue;
     vec3 l=source.position-surface;
     float d2=dot(l,l);
     if(source.distance>.0&&d2>source.distance*source.distance)continue;
     float distance=sqrt(max(.001,d2));
     vec3 dir=l/distance;
     float lit=max(.0,dot(dir,up));
     float glint=pow(max(.0,dot(ray,dir)),96.);
     float flux=getDistanceAttenuation(max(1.1,distance),source.distance,source.decay);
     colour+=source.color*flux*(lit*(.018+.124*foam+.021*(1.-deep))+.56*glint);
    }
   }
  #endif
  float fog=range*visibility;
  colour=mix(colour,air,1.-exp(-fog*fog));
  // Blend against the actual bottom only where the light path is short.
  // No floor is drawn under four metres, so by then nothing may show through,
  // whatever the old soundings said about the depth there.
  float seen=max(depth,shore*smoothstep(2.3,3.7,shore));
  float alpha=.17+.83*smoothstep(.0,2.68,max(.0,seen)/max(.16,facing));
  // Creeks and river mouths are not in the soundings at all. Their bed is
  // drawn, so look through at that from the air instead of guessing.
  float unsounded=1.-smoothstep(.2,2.3,seen);
  alpha=mix(alpha,1.,saturate(fresnel*(1.+2.*unsounded)+foam+glitter+contact+smoothstep(mix(38.,240.,unsounded),mix(106.,620.,unsounded),range)));
  gl_FragColor=vec4(colour,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`

// How much of the ground about here is reed bed, looked up every few metres.
function quiet(land,chart){
 let px=Infinity,pz=Infinity,goal=0,now=null
 return ({x,z})=>{
  if((x-px)**2+(z-pz)**2>36){
   px=x;pz=z;let sum=0
   for(let i=0;i<17;i++){
    const a=i*2.4,r=i*4.2,m=land.mix(x+r*Math.sin(a),z+r*Math.cos(a))
    sum+=m[1]+m[3]+m[4]+m[2]
   }
   // A river has no fetch: look how far the water runs each way.
   let run=0
   for(let i=0;i<12;i++){
    const a=i*.5236,dx=Math.sin(a),dz=Math.cos(a)
    let r=12;while(r<620&&chart.fast(x+r*dx,z+r*dz)<.2)r=r*1.3+8
    run+=Math.min(r,620)
   }
   goal=Math.max(Math.min(.94,sum/17*1.9),.82*(1-T.MathUtils.smoothstep(run/12,110,360)))
   now??=goal
  }
  return now+=(goal-now)*.04
 }
}

export function highSeas(scene,chart,quality='balanced',renderer){
 const sky=weather(scene,quality,renderer)
 const u=sky.uniforms
 u.time={value:0}
 u.swimming={value:0}
 // Among reeds and up the rivers nothing breaks on the shore.
 u.calm={value:0}
 u.chutes=chuteUniforms.chutes
 const land=(chart.source||chart).country
 const still_=land?quiet(land,chart):()=>0
 u.foamMap={value:plate('foam')}
 const field=waveTrain(chart,quality,u)
 const banks=floodMask(chart,u)
 const cuts=excavations(chart,u)
 const landing=harbour(scene,chart,u,quality)
 const hits=strikes(u),trails=makeTrails(renderer,quality,u)
 const trail=sternWake(quality,u)
 const roofs=overhead(renderer,scene,u),drops=spray(scene,u,quality,field.wave)
 const mist=lakeSteam(scene,u,quality)
 const shoals=openShoals(scene,chart,u,quality)
 Object.assign(u,iceUniforms())
 const material=new T.ShaderMaterial({
  name:'Nipissing • open water',lights:true,
  uniforms:{...T.UniformsUtils.clone(T.UniformsLib.lights),...u},
  // The softer filter costs two more textures than a card has room for here.
  defines:{LAKE_PCF:1,...quality==='low'?{ECONOMY:1}:{ECHO_STEPS:quality==='high'?22:14}},
  vertexShader:vertex,fragmentShader:fragment,transparent:true,
  // Water leaves the alpha of the picture empty, so that whoever puts the
  // frames together knows which part of it never holds still.
  blending:T.CustomBlending,blendSrc:T.SrcAlphaFactor,blendDst:T.OneMinusSrcAlphaFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.ZeroFactor,
  side:T.DoubleSide,forceSinglePass:true
 })
 const ice=iceSheet(scene,chart,renderer,{iceTiles:u.iceTiles,icePlate:u.icePlate,iceInto:u.iceInto,iceLevel:u.iceLevel,iceThaw:u.iceThaw},lightUniforms().kwGrain.value)
 const surface=new T.Mesh(surfaceGrid(quality),material)
 surface.name='Lake Nipissing'
 surface.frustumCulled=false
 surface.receiveShadow=true
 surface.renderOrder=-10
 scene.add(surface)
 const rafts=iceRafts(scene,chart,quality,lightUniforms().kwGrain.value);let hulls,who
 const lie=(hull,size,x,z)=>hulls(who,hull,size,x,z)
 function update(dt,camera,g,helm){
  who=helm;hulls??=makeIceHulls(g)
  rafts(camera,ice.update(dt,g.w,camera,windAt(g.w?.time??0),lie))
  const t=g.clock
  u.time.value=t%256
  const {x,y,z}=camera.position
  const wet=helm.ashore&&y<0&&(g.swimmer?.submerged||chart.water(x,z))
  u.submerged.value=wet?1:0
  u.swimming.value=helm.ashore&&(wet||g.swim)?1:0
  mist.visible=!wet
  if(wet)camera.layers.enable(1)
  else camera.layers.disable(1)
  const energy=sky.update(dt,camera,g.w?.time??t,helm)
  shoals(camera.position,t)
  field.update(dt,camera,t,helm,energy)
  banks(camera)
  u.calm.value=still_(camera.position)
  cuts(camera)
  landing(camera)
  hits(t,camera,g,helm)
  if(!helm.ashore&&!helm.yard)for(const q of (helm.ships||[]).slice(1))trails.pass('s'+q.id,q.x,q.z,q.yaw,q.speed,q.length,q.beam)
  trails.update(t,camera.position)
  // The shipyard supplies the live draft. Ashore only the saved,
  // moored ship is present.
  trail(t,camera,helm,helm.ashore?g.p?.ship:helm.vessel??g.p?.ship)
  drops(dt,camera,helm)
  roofs(dt,camera,!u.submerged.value&&u.rain.value>.002)
 }
 return {uniforms:u,update,trails,wave:field.wave,cast:sky.cast,ice}
}
