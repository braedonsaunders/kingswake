import * as T from 'three'
import {Water} from 'three/addons/objects/Water.js'
import {foamGLSL,plate} from './foliage.js'
import {seeded} from '../shared/rules.js'
import {SIZE,CELL,LIMIT} from '../shared/terrain.js'
import {atmosphere,airShader} from './atmosphere.js'
import {lightInWater} from './atmosphereDepth.js'
import {marsh} from './atmosphereMarsh.js'
import {shoals} from './atmosphereFish.js'
import {lakeBottom} from './submerged.js'
import {wakeField,bowSpray,moorings} from './atmosphereWake.js'
import {distantShore,lakeMist} from './atmosphereHills.js'

// Slopes of two independent, seamless wave fields. Most of the energy
// runs across the reach, with shorter, crossing waves in the lee. All
// harmonics close on the tile so the mip chain stays continuous.
function windWaves(){
 const n=256,bytes=new Uint8ClampedArray(n*n*4),rand=seeded(3107)
 const harmonic=Array.from({length:48},(_,i)=>{
  const a=(rand()-.5)*(i<24?.94:2.7)
  const frequency=4+rand()*(i<24?12:28)
  return [Math.round(Math.sin(a)*frequency),Math.round(Math.cos(a)*frequency),rand()*6.28,10/frequency]
 })
 for(let j=0;j<harmonic.length;j++){
  const [kx,kz,phase,gain]=harmonic[j]
  const line=new Float32Array(n)
  for(let i=0;i<n;i++)line[i]=Math.cos(i*Math.PI*2/n+phase)*gain
  harmonic[j]=[kx,kz,line]
 }
 for(let i=0;i<n*n;i++){
  const x=i%n,z=Math.floor(i/n)
  for(let field=0;field<2;field++){
   let dx=0,dz=0
   for(let j=field*24;j<(field+1)*24;j++){
    const [kx,kz,line]=harmonic[j]
    const wave=line[(kx*x+kz*z)&(n-1)]
    dx+=kx*wave;dz+=kz*wave
   }
   bytes[4*i+2*field]=128+dx*1.3
   bytes[4*i+2*field+1]=128+dz*1.13
  }
 }
 const texture=new T.DataTexture(new Uint8Array(bytes.buffer),n,n)
 texture.wrapS=texture.wrapT=T.RepeatWrapping
 texture.generateMipmaps=true
 texture.minFilter=T.LinearMipmapLinearFilter
 texture.magFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}

// Texel centres coincide with the simulation lattice. Store water depth,
// connectivity at sea level, distance to the bank, and access to skylight.
// Refreshing the whole bit plane matters: one breach can flood an old cut
// on the other side of the ridge. Only excavated columns need a floor solve.
function shoreline(terrain){
 const bytes=new Uint8ClampedArray(SIZE*SIZE*4)
 const map=new T.DataTexture(new Uint8Array(bytes.buffer),SIZE,SIZE)
 map.minFilter=map.magFilter=T.LinearFilter
 function refresh(breach){
  for(let i=0;i<SIZE*SIZE;i++){
   const k=4*i
   if(!(terrain.flood[i]&1)){
    bytes[k]=bytes[k+1]=bytes[k+2]=bytes[k+3]=0
    continue
   }
   let floor=terrain.base[i],exposed=true
   if(terrain.cuts[i]){
    const x=i%SIZE*CELL-LIMIT,z=Math.floor(i/SIZE)*CELL-LIMIT
    floor=terrain.ground(x,z,0)
    exposed=terrain.height(x,z)<.01
   }
   if(breach&&!bytes[k+1])breach(i%SIZE*CELL-LIMIT,Math.floor(i/SIZE)*CELL-LIMIT)
   bytes[k]=-floor*255/6
   bytes[k+1]=255
   bytes[k+2]=terrain.sample(i,0)*255
   bytes[k+3]=exposed?255:0
  }
  map.needsUpdate=true
 }
 refresh()
 return {map,refresh}
}

// Spend the vertices in the first few metres around the camera. Outside
// this grid the plane stretches under the distant islands. The mirror
// stays on the mean surface, so crests never tilt the reflected skyline.
function lakeGrid(quality){
 const n=quality==='low'?64:quality==='high'?194:132
 const grid=new T.PlaneGeometry(2,2,n,n)
 const pos=grid.attributes.position
 const stretch=a=>a*(9.4+17*a*a+460*a**14)
 for(let i=0;i<pos.count;i++)pos.setXY(i,stretch(pos.getX(i)),stretch(pos.getY(i)))
 return grid
}

const waterUniforms=`
 uniform sampler2D lakeMask,wakeMap;
 uniform float time,speed;
 uniform vec4 skiff;
 uniform vec3 wakeWindow;
 varying vec4 mirrorCoord,worldPosition;
 varying vec3 swell;
 float bow(vec2 p){
  vec2 rel=p-skiff.xy;
  float aft=1.84-dot(rel,skiff.zw);
  float across=abs(dot(rel,vec2(skiff.w,-skiff.z)));
  float crest=across-.18-1.025*sqrt(max(0.,aft));
  return speed*(1.-smoothstep(.8,3.2,aft))*smoothstep(-.11,.18,aft)*
         ((1.-smoothstep(.0,.34,abs(crest)))+.34*(1.-smoothstep(.0,.12,abs(crest-.27))));
 }
 vec4 basinAt(vec2 p){
  return texture2D(lakeMask,p/${(SIZE*CELL).toFixed(4)}+.5);
 }
 vec4 wakeAt(vec2 p){
  vec2 w=(p-wakeWindow.xy)*wakeWindow.z;
  vec4 value=texture2D(wakeMap,w)-vec4(.502,.502,0.,.502);
  vec2 margin=min(w,1.-w);
  return value*smoothstep(.01,.13,min(margin.x,margin.y));
 }
`

const crests=waterUniforms+`
 #include <common>
 #include <fog_pars_vertex>
 #include <shadowmap_pars_vertex>
 uniform mat4 textureMatrix;
 void main(){
  worldPosition=modelMatrix*vec4(position,1.);
  mirrorCoord=textureMatrix*worldPosition;
  vec2 p=worldPosition.xz;
  vec4 basin=basinAt(p);
  vec3 phase=vec3(dot(p,vec2(1.12,2.38)),dot(p,vec2(-2.33,1.21)),dot(p,vec2(.29,4.13)))
             -time*vec3(4.27,4.93,6.18);
  vec3 scale=vec3(.017,.012,.007);
  float range=distance(p,cameraPosition.xz);
  float fade=(1.-smoothstep(9.,23.,range))*smoothstep(.1,.81,basin.b)*smoothstep(.05,.24,abs(cameraPosition.y));
  vec3 deriv=cos(phase)*scale;
  float displacement=dot(sin(phase),scale)+wakeAt(p).a*.093+.123*bow(p);
  swell=vec3(-dot(deriv,vec3(1.12,-2.33,.29)),-dot(deriv,vec3(2.38,1.21,4.13)),displacement)*fade;
  worldPosition.y+=swell.z;
  if(range<.35&&abs(cameraPosition.y)<.076){
   float gap=(cameraPosition.y<.0?1.:-1.)*.076;
   worldPosition.y=mix(cameraPosition.y+gap,worldPosition.y,smoothstep(.12,.35,range));
  }
  vec4 mvPosition=viewMatrix*worldPosition;
  gl_Position=projectionMatrix*mvPosition;
  #include <beginnormal_vertex>
  #include <defaultnormal_vertex>
  #include <fog_vertex>
  #include <shadowmap_vertex>
 }
`

const surface='#define KW_NO_VIEW\n'+airShader+waterUniforms+foamGLSL+`
 #include <common>
 #include <packing>
 #include <bsdfs>
 #include <fog_pars_fragment>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 uniform sampler2D normalSampler,mirrorSampler,fittings;

 // Keep the floorboards dry as the open skiff rolls. The hull tapers
 // quickly at the bow, more gently toward the transom.
 float hullDistance(vec2 p){
  vec2 rel=p-skiff.xy;
  float along=dot(rel,skiff.zw);
  float across=abs(dot(rel,vec2(skiff.w,-skiff.z)));
  float a=clamp(along/1.67,-1.,1.);
  float width=mix(.47,.45,step(0.,a))*(1.-mix(.51,.96,step(0.,a))*pow(abs(a),2.9));
  return max(across-width,abs(along)-1.61);
 }

 vec2 waveSlope(vec2 p,float fetch){
  vec4 a=texture2D(normalSampler,p*vec2(.086,.101)-time*vec2(.012,.083));
  vec4 b=texture2D(normalSampler,p*vec2(.129,.18)+time*vec2(-.034,.107));
  vec4 c=texture2D(normalSampler,p*vec2(.39,.48)-time*vec2(.104,.16));
  vec2 slope=(a.rg-.502)*.204+(b.ba-.502)*.147+(c.ba-.502)*.094;
  slope+=(texture2D(normalSampler,p*vec2(1.23,1.52)+time*vec2(.13,-.23)).rg-.502)*.065;
  return slope*fetch;
 }

 vec3 underside(vec3 ray,vec3 n,float skylight){
  // Snell's window. At glancing angles the lake bed is reflected in the
  // underside. Steeper rays see scattered daylight and the refracted disc.
  float cosAngle=clamp(dot(ray,n),0.,1.);
  float window=smoothstep(.628,.69,cosAngle);
  vec3 bent=refract(ray,-n,1.332);
  float light=pow(max(0.,dot(bent,lightDir)),22.);
  float fleck=texture2D(turbulence,worldPosition.xz*.17+n.xz*1.6).r;
  vec3 bottom=vec3(.004,.066,.078)*(.36+.64*day)*(.42+fleck);
  vec3 sky=mix(vec3(.033,.097,.158),vec3(.105,.42,.49),day);
  vec4 motes=texture2D(turbulence,bent.xz*.61+time*.024);
  sky*=.64+.39*motes.r+.39*motes.g;
  sky+=sky*max(0.,bent.y)*.41;
  return mix(bottom,sky+radiance*vec3(.43,.69,.72)*light,window*skylight);
 }

 void main(){
  vec2 p=worldPosition.xz;
  vec4 basin=basinAt(p);
  if(basin.g<.012)discard;
  float depth=basin.r*6.;
  float shore=basin.b;
  float clear=basin.a/max(.01,basin.g);
  float hull=hullDistance(p);
  if(hull<0.&&submerged<.5)discard;
  vec3 line=cameraPosition-worldPosition.xyz;
  float range=length(line);
  vec3 eye=line/max(range,.001);
  vec4 gust=texture2D(turbulence,p*.012-vec2(.002,.004)*time);
  float wind=(.58+.79*gust.b)*(.72+.55*smoothstep(.0,.9,shore));
  vec4 wake=wakeAt(p);
  vec2 slope=waveSlope(p,wind)+swell.xy*.73+wake.rg*.39;
  vec4 cells=texture2D(turbulence,p*.304-.07*slope-time*vec2(.008,.011));
  float wash=sin(shore*28.+time*2.6+cells.r*4.);
  vec4 frothNoise=texture2D(turbulence,p*1.66+slope*.18+time*vec2(.024,-.015));
  float bubblesFine=frothNoise.g-.51;
  float lap=1.-smoothstep(.02,.41,shore);
  slope+=lap*wash*.026*(cells.gb-.5);
  float obstacle=1.4-texture2D(fittings,p/${(2*LIMIT).toFixed(1)}+.5).r*(255./160.);
  float lineDist=min(hull,obstacle);
  float contact=1.-smoothstep(-.05,.86,lineDist);
  float ring=sin(26.*lineDist-time*3.8+cells.g);
  slope+=contact*vec2(.047,.071)*ring;
  vec3 normal=normalize(vec3(slope.x,1.,slope.y));
  float facing=clamp(dot(normal,eye),0.,1.);
  vec3 color;
  float opacity=1.;
  if(submerged>.5){
   color=underside(-eye,normal,clear);
  }else{
   float sunlit=getShadowMask()*clear;
   vec2 uv=mirrorCoord.xy/max(.0001,mirrorCoord.w);
   // Fold distortions back at the edge of the reflection buffer. Keep
   // the large forms readable, even in the first metre off the bow.
   vec2 offset=slope*vec2(.23,.53)*(1.-.58*smoothstep(10.,100.,range));
   vec2 border=min(uv,1.-uv);
   uv+=offset*smoothstep(vec2(.0),vec2(.046),border);
   vec3 mirror=texture2D(mirrorSampler,uv).rgb;
   float fresnel=.022+.94*pow(1.-facing,4.8);
   float deep=smoothstep(.15,3.55,depth+.69*(gust.r-.5));
   vec3 shallows=vec3(.05,.098,.062);
   vec3 body=mix(shallows,vec3(.0045,.026,.033),deep);
   body*=.79+gust.g*.49;
   body*=mix(vec3(.134,.25,.354),vec3(.95,1.,1.),day);
   body*=(.46+.54*sunlit)*(.43+.57*clear)*(.79+.41*smoothstep(-.04,.041,slope.y));
   vec2 lightVein=abs(vec2(cells.r+frothNoise.r*.16,cells.b-.04)-.53);
   float caustic=exp(-min(lightVein.x,lightVein.y)*91.);
   body+=shallows*(1.-deep)*sunlit*day*(.38*caustic+.13*cells.g);
   body+=vec3(.005,.024,.022)*smoothstep(-.02,.04,swell.z)*(.27+day*.73);
   color=mix(body,mirror*vec3(.93,.98,1.),fresnel);
   // A broad sheen, broken by very small facets. The wider lobe takes
   // over from the sharp glints as the wind ripples become subpixel.
   vec3 halfRay=normalize(eye+lightDir);
   float sparkle=max(0.,dot(halfRay,normal));
   float glint=pow(sparkle,1550.)*2.55+pow(sparkle,149.)*.103;
   color+=radiance*glint*sunlit;
   color*=1.-.47*contact*contact;

   float tide=shore+.045*wash+.089*(cells.r-.5)+.076*bubblesFine;
   // The last hand's breadth is a clear film sliding over the stones.
   float film=smoothstep(.004,.075,shore);
   float froth=.7*(1.-smoothstep(.02,.135,tide));
   froth+=.55*(1.-smoothstep(.0,.025,abs(tide-.151)))*lap;
   float lace=1.-smoothstep(.01,.21,abs(lineDist-.043+.058*wash+.037*ring));
   froth=max(froth,.4*lace+.13*contact*(.5+.5*ring));
   froth+=bow(p)*(.76+1.88*bubblesFine);
   froth+=wake.b*1.51+.71*smoothstep(.13,.32,abs(wake.a));
   froth*=.39+.98*cells.b;
   float foam=suds(p*1.15+slope*.4,time*vec2(.003,-.006),froth*.86)*(.19+.81*clear)*(.45+.55*smoothstep(.12,.8,froth))*(.1+.9*film);
   vec3 bubbles=vec3(.47,.55,.56)*(.14+.86*day)+radiance*sunlit*.17;
   color=mix(color,bubbles,foam);
   // The opaque depth pass already contains the actual lake bed, trees
   // and submerged timbers. Transmit those only in clear, shallow water.
   opacity=mix(.26,1.,smoothstep(0.,2.,depth/max(.15,facing)));
   opacity=mix(opacity,1.,saturate(foam+fresnel+glint*sunlit))*(.35+.65*film);
   color=mix(color,air,.32*smoothstep(39.,158.,range));
  }
  gl_FragColor=vec4(color,opacity);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  if(submerged>.5){
   #include <fog_fragment>
  }
 }
`

// The mirror is projected from world coordinates. Keep its original matrix
// with its texture between refreshes. Waves, fresnel, shadows and glints
// still animate at the main frame rate. A turn, teleport or cut invalidates
// it immediately, even on low.
function reflections(water,quality,weather){
 const draw=water.onBeforeRender
 const previous=new T.Quaternion(),position=new T.Vector3()
 const low=quality==='low',high=quality==='high'
 const stillRate=low?8:high?4:6,moveRate=low?4:high?2:3
 let frames=0,lastFov=0,lastAspect=0,lastTime=0,dirty=true
 let query,waiting=false,measuring=false,visible=true,context
 function reset(){
  if(query)context.deleteQuery(query)
  query=null
  waiting=measuring=false
  visible=dirty=true
 }
 water.material.addEventListener('dispose',reset)
 water.onBeforeRender=function(renderer,scene,camera,...rest){
  if(camera.position.y<=0){dirty=true;return}
  // Observe the real depth test, including holes cut through the ridge.
  // No synchronous readback. A cabin with no view of the water stops
  // rendering a second copy of the whole world.
  const gl=renderer.getContext()
  if(!context){
   context=gl
   renderer.domElement.addEventListener('webglcontextrestored',reset)
   water.material.addEventListener('dispose',()=>renderer.domElement.removeEventListener('webglcontextrestored',reset))
  }
  const angle=previous.angleTo(camera.quaternion)
  const distance=position.distanceToSquared(camera.position)
  const still=distance<.0036&&angle<.014
  const changed=distance>.22||angle>.062||lastFov!==camera.fov||lastAspect!==camera.aspect
  frames++
  const due=frames>=(still?stillRate:moveRate)||Math.abs(weather.drift.value-lastTime)>1
  if(!(dirty||changed||due))return
  if(waiting&&gl.getQueryParameter(query,gl.QUERY_RESULT_AVAILABLE)){
   visible=gl.getQueryParameter(query,gl.QUERY_RESULT)
   waiting=false
  }
  if(dirty||changed||visible){
   dirty=false
   frames=0
   previous.copy(camera.quaternion)
   position.copy(camera.position)
   lastTime=weather.drift.value
   lastFov=camera.fov;lastAspect=camera.aspect
   // Leave a small guard band for turning and for ripples at the edges
   // of the screen between refreshes. Water copies this projection to a
   // private mirror camera before it computes the oblique clipping plane.
   const projection=camera.projectionMatrix.elements
   const x=projection[0],y=projection[5]
   projection[0]*=.9;projection[5]*=.9
   try{draw.call(this,renderer,scene,camera,...rest)}
   finally{projection[0]=x;projection[5]=y}
  }
  if(!waiting){
   query??=gl.createQuery()
   gl.beginQuery(gl.ANY_SAMPLES_PASSED,query)
   measuring=true
  }
 }
 water.onAfterRender=function(renderer){
  if(!measuring)return
  const gl=renderer.getContext()
  gl.endQuery(gl.ANY_SAMPLES_PASSED)
  measuring=false
  waiting=true
 }
 return ()=>{dirty=true}
}

export function lake(scene,terrain,quality,renderer){
 const sky=atmosphere(scene,terrain,quality,renderer)
 distantShore(scene,sky.uniforms,quality)
 const mist=lakeMist(scene,sky.uniforms,quality)
 const shore=shoreline(terrain)
 const reeds=marsh(scene,terrain,quality)
 const wake=wakeField(terrain,quality)
 const fish=shoals(scene,terrain,quality,wake)
 const docks=moorings(scene,quality)
 const width=quality==='low'?416:quality==='high'?1152:768
 const water=new Water(lakeGrid(quality),{
  textureWidth:width,textureHeight:Math.round(width*.67),waterNormals:windWaves(),
  fog:true,side:T.DoubleSide
 })
 water.rotation.x=-Math.PI/2
 water.receiveShadow=true
 water.renderOrder=5
 water.name='West Reach'
 const mat=water.material,skiff=new T.Vector4()
 mat.name='Lake surface'
 mat.transparent=true
 mat.forceSinglePass=true
 Object.assign(mat.uniforms,sky.uniforms,wake.uniforms,{
  lakeMask:{value:shore.map},foamMap:{value:plate('foam')},fittings:{value:docks.map},skiff:{value:skiff},speed:{value:0}
 })
 const depths=lightInWater(scene,mat.uniforms,quality)
 const bed=lakeBottom(scene,terrain,mat.uniforms.time,true)
 let revised=false
 const spray=bowSpray(scene,mat.uniforms,quality)
 mat.vertexShader=crests
 mat.fragmentShader=surface
 scene.add(water)
 const invalidate=reflections(water,quality,sky.uniforms)
 return {
  uniforms:sky.uniforms,cast:sky.cast,
  refresh(){
   revised=true
   shore.refresh(wake.breach)
   wake.refresh()
   reeds.refresh()
   invalidate()
  },
  update(time,cam,worldTime=time,game){
   sky.update(time,cam,worldTime,game?.mode==='survey'?game.survey:null)
   water.position.set(cam.position.x,0,cam.position.z)
   // The grid surrounds the eye, so sphere culling alone never saves a
   // mirror pass. Allow a margin for both the skiff's roll and wave crests.
   water.visible=cam.position.y<.3||cam.rotation.x<cam.fov*Math.PI/360+.063
   depths.visible=sky.uniforms.submerged.value>.5
   bed(cam.position,depths.visible,revised)
   if(depths.visible)revised=false
   mist.visible=!sky.uniforms.submerged.value&&game?.mode!=='survey'
   wake.update(time,game)
   fish(time,cam.position,game,sky.uniforms.day.value)
   docks.update(game?.w?.builds)
   const p=game?.p
   reeds.update(time,p,cam.position)
   spray(time,game)
   if(p?.boat)skiff.set(p.x,p.z,Math.sin(p.yaw),-Math.cos(p.yaw))
   else skiff.set(.85,11.8,-Math.sin(.08),-Math.cos(.08))
   mat.uniforms.time.value=time
  }
 }
}
