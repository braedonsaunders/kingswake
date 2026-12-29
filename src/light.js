// One light model for everything three.js shades. Patching its shared chunks
// before the first program compiles gives every existing material the same
// sun, sky, shelter and rain, with no per-material code.
//
// All scalars travel in a single array. three clones uniform values when it
// makes a material but passes typed arrays by reference, so writing here once
// a frame reaches every material that will ever exist.
import * as T from 'three'

export const rooms=6,movers=4,lampSize=384
const moving=13+rooms*3,deck=moving+movers,beams=deck+2,count=beams+movers,deckRows=192,lampRows=lampSize*2+deckRows
const data=new Float32Array(count*4)
data[0]=1e-6
const set=(i,x,y,z,w)=>{data[i*4]=x;data[i*4+1]=y;data[i*4+2]=z;if(w!==undefined)data[i*4+3]=w}
const share=t=>{t.clone=()=>t;return t}

// Broad stains in red, cloudy mottling in green, puddle beds in blue and
// fine grain in alpha. Tiles seamlessly at any whole multiple.
function grain(){
 const n=256,bytes=new Uint8Array(n*n*4)
 let seed=7
 const rng=()=>((seed=Math.imul(seed^seed>>>15,2246822507)+1831565813|0)>>>0)/4294967296
 const lattice=Float32Array.from({length:n*n},rng)
 const ease=t=>t*t*(3-2*t)
 function octave(x,y,f,o){
  x*=f/n;y*=f/n
  const i=Math.floor(x),j=Math.floor(y),u=ease(x-i),v=ease(y-j)
  const at=(a,b)=>lattice[(a%f)+((b%f)*n)+o*977&(n*n-1)]
  return (at(i,j)*(1-u)+at(i+1,j)*u)*(1-v)+(at(i,j+1)*(1-u)+at(i+1,j+1)*u)*v
 }
 const fbm=(x,y,f,o)=>octave(x,y,f,o)*.5+octave(x,y,f*2,o+1)*.27+octave(x,y,f*4,o+2)*.15+octave(x,y,f*8,o+3)*.08
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const k=4*(x+y*n)
  bytes[k]=255*fbm(x,y,4,0)
  bytes[k+1]=255*fbm(x,y,16,5)
  bytes[k+2]=255*fbm(x,y,8,9)
  bytes[k+3]=255*lattice[x+y*n]
 }
 const t=new T.DataTexture(bytes,n,n)
 t.wrapS=t.wrapT=T.RepeatWrapping
 t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter
 t.generateMipmaps=t.needsUpdate=true
 return share(t)
}

// Hardware depth comparison filters four texels per tap.
function shadowTarget(size,raw=false){
 const depth=share(new T.DepthTexture(size,size,T.UnsignedIntType))
 depth.compareFunction=T.LessEqualCompare
 depth.magFilter=depth.minFilter=T.LinearFilter
 const rt=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter,...(raw?{format:T.RedFormat,type:T.FloatType}:{}),depthTexture:depth})
 if(raw){rt.texture.isRenderTargetTexture=false;share(rt.texture)}
 return rt
}
const near=shadowTarget(2048,true),far=shadowTarget(2048)
// Lamplight about the eye, drawn by lampfield.js: fine below, coarse above.
export const lampMap=share(new T.DataTexture(new Uint16Array(lampSize*lampRows*4),lampSize,lampRows,T.RGBAFormat,T.HalfFloatType))
lampMap.minFilter=lampMap.magFilter=T.LinearFilter;lampMap.needsUpdate=true
export function setLamps(x=1e6,z=1e6,k=0,n=0){set(6,x,z,k,n)}
setLamps()
// Below both of them, the decks of one steamer in her own frame, side by side.
export const deckMap={across:96,along:deckRows,wide:32,long:64,row:lampSize*2,width:lampSize,data:lampMap.image.data,changed(){lampMap.needsUpdate=true}}
export function setDeck(x=0,z=0,yaw=0,k=0){set(deck,x,z,Math.cos(yaw),Math.sin(yaw));set(deck+1,k,0,0,0)}
export function setMover(i,x,y,z,w,beam){
 set(moving+i,x,y,z,w)
 if(beam)set(beams+i,beam.x,beam.slope,beam.z,beam.length)
 else set(beams+i,0,0,0,0)
}
const shared={kw:{value:data},kwGrain:{value:grain()},kwLamps:{value:lampMap},sunRaw:{value:near.texture},sunDepth:{value:near.depthTexture},farDepth:{value:far.depthTexture}}
export const lightUniforms=()=>({...shared})
// Last frame's picture and depth, for water to trace its reflections in.
export const echoUniforms=()=>({
 echo:{value:null},echoDepth:{value:null},echoFrom:{value:new T.Matrix4()},echoClip:{value:new T.Vector2()},echoReady:{value:0}
})
// Follows a reflected ray through last frame's depth. Positions are relative to
// the eye. Returns what it hit and how far to trust it; the caller supplies the
// sky for everything else.
export const echoGLSL=`
uniform sampler2D echo,echoDepth;
uniform mat4 echoFrom;
uniform vec2 echoClip;
uniform float echoReady;
float echoAt(vec2 uv){
 float z=texture2D(echoDepth,uv).r;
 return z<.02?1e5:echoClip.x*echoClip.y/(echoClip.y-z*(echoClip.y-echoClip.x));
}
#ifdef ECHO_STEPS
vec4 echoTrace(vec3 from,vec3 way,float jitter){
 if(echoReady<.5)return vec4(0.);
 vec4 a=echoFrom*vec4(from,1.),b=echoFrom*vec4(way,0.);
 float reach=b.w<0.?min(160.,(a.w-.3)/-b.w):160.;
 vec4 c=a+b*reach;
 vec3 p=vec3(a.xy/a.w,1./a.w),q=vec3(c.xy/c.w,1./c.w),d=q-p;
 // Stop at the edge of the picture.
 vec2 room=(sign(d.xy)-p.xy)/(d.xy+sign(d.xy)*1e-6);
 float end=min(1.,min(room.x,room.y));
 if(end<=0.)return vec4(0.);
 float near=0.,far=-1.,s=0.;
 for(int i=0;i<ECHO_STEPS;i++){
  float f=(float(i)+jitter)/float(ECHO_STEPS);
  s=end*f*mix(f,1.,.45);
  vec3 r=p+d*s;
  float gap=1./r.z-echoAt(r.xy*.5+.5);
  if(gap>0.){if(gap<.6+.22/r.z){far=s;break;}}
  else near=s;
 }
 if(far<0.)return vec4(0.);
 for(int i=0;i<4;i++){
  s=.5*(near+far);
  vec3 r=p+d*s;
  if(1./r.z>echoAt(r.xy*.5+.5))far=s;else near=s;
 }
 vec2 uv=(p+d*far).xy*.5+.5,rim=min(uv,1.-uv);
 float trust=smoothstep(0.,.06,rim.x)*smoothstep(0.,.05,rim.y)*(1.-smoothstep(.8,1.,far));
 // A low ray over far water meets the waves it started from. Only what stands
 // clear of them is a reflection.
 float up=way.y*reach*far*q.z/(p.z+d.z*far),clear=.02+dot(from,from)*6e-5;
 trust*=smoothstep(clear*.4,clear,up);
 return vec4(min(texture2D(echo,uv).rgb,vec3(24.)),trust);
}
#endif
`
Object.assign(T.UniformsLib.lights,shared)
for(const shader of Object.values(T.ShaderLib))if(shader.uniforms.directionalLights)Object.assign(shader.uniforms,shared)

const {ShaderChunk:chunk}=T
function edit(name,...pairs){
 for(let i=0;i<pairs.length;i+=2){
  if(!chunk[name].includes(pairs[i]))throw Error('three.js changed '+name+': '+pairs[i].slice(0,50))
  chunk[name]=chunk[name].replace(pairs[i],()=>pairs[i+1])
 }
}

chunk.lights_pars_begin=`
#define KW_LIT
uniform vec4 kw[${count}];
uniform sampler2D kwGrain;
uniform highp sampler2D kwLamps;
uniform highp sampler2D sunRaw;
uniform highp sampler2DShadow sunDepth;
uniform highp sampler2DShadow farDepth;
#define kwSunDir kw[0].xyz
#define kwDay kw[0].w
#define kwRadiance kw[1].rgb
#define kwGold kw[1].w
#define kwZenith kw[2].rgb
#define kwWet kw[2].w
#define kwHorizon kw[3].rgb
#define kwTime kw[3].w
#define kwBounce kw[4].rgb
#define kwFrame kw[4].w
#define kwAir kw[5].rgb
#define kwRooms kw[5].w
float kwLit=1.;
float kwSky=1.,kwPool=0.,kwPane=0.;
vec3 kwFill=vec3(0.);
// A picture that is taken once has nothing to average the grain away: there it stands still.
float kwDither(vec2 p){return kwFrame<0.?.37:fract(52.9829189*fract(dot(p+5.588238*kwFrame,vec2(.06711056,.00583715))));}

// Sky seen along a ray by a surface of this roughness. The tree line and the
// hills take the bottom of the dome, so a glossy wall is never bright below.
vec3 kwDome(vec3 d,float rough){
 float up=max(0.,d.y),soft=.035+.6*rough*rough;
 vec3 sky=mix(kwZenith,kwHorizon,exp(-up*mix(6.5,1.7,rough)));
 float face=max(0.,dot(d,kwSunDir));
 sky+=kwRadiance*(.05+.17*kwGold)*pow(face,mix(24.,3.,rough))*mix(1.,.35,rough);
 vec3 land=kwBounce*.42+kwAir*.045;
 return mix(land,sky,smoothstep(.02-soft,.1+soft,d.y));
}
// Lamplight at a point: how much, and in w how far it leans on one direction.
vec4 kwLampAt(vec2 p){
 // Near and far are told apart by how far off the eye is, not by where the map
 // happens to have been drawn, so that nothing changes when it is drawn again.
 vec2 u=(p-kw[6].xy)/${(lampSize*.5).toFixed(1)}+.5,rim=abs(u-.5);
 float away=distance(p,cameraPosition.xz),edge=max(smoothstep(48.,66.,away),smoothstep(.47,.495,max(rim.x,rim.y)));
 vec4 a=vec4(0.);
 if(edge<1.)a=textureLod(kwLamps,vec2(u.x,clamp(u.y,.002,.998)*${(lampSize/lampRows).toFixed(6)}),0.)*(1.-edge);
 if(edge>0.){
  vec2 v=(p-kw[6].xy)/${(lampSize*2).toFixed(1)}+.5;rim=abs(v-.5);
  a+=textureLod(kwLamps,vec2(v.x,(clamp(v.y,.002,.998)+1.)*${(lampSize/lampRows).toFixed(6)}),0.)*edge*(1.-max(smoothstep(225.,335.,away),smoothstep(.47,.495,max(rim.x,rim.y))));
 }
 return a;
}
// The same from the lamps a steamer carries. The way to them was written down in
// her frame, and is turned back into the world's.
vec4 kwDeckAt(vec3 p){
 vec4 s=kw[${deck}];vec2 o=p.xz-s.xy,l=vec2(o.x*s.z+o.y*s.w,o.y*s.z-o.x*s.w);
 if(abs(l.x)>15.6||abs(l.y)>31.6||p.y>13.)return vec4(0.);
 float f=p.y<4.6?0.:p.y<7.4?1.:2.;
 vec4 a=textureLod(kwLamps,vec2(((l.x/32.+.5)+f)*${(96/lampSize).toFixed(6)},${(lampSize*2/lampRows).toFixed(6)}+(l.y/64.+.5)*${(deckRows/lampRows).toFixed(6)}),0.)*kw[${deck+1}].x;
 return vec4(a.r,a.g*s.z-a.b*s.w,a.g*s.w+a.b*s.z,a.a);
}
// How much open sky reaches a point. Rooms are boxes turned about y, some with
// a gable on top. What comes in at big windows is told apart in kwPane.
float kwShelter(vec3 p){
 float open=1.;kwPane=0.;
 for(int i=0;i<${rooms};i++){
  if(float(i)>=kwRooms)break;
  vec4 a=kw[13+i*3],b=kw[14+i*3],e=kw[15+i*3];
  vec2 d=p.xz-a.xy;
  vec2 q=abs(vec2(d.x*a.z-d.y*a.w,d.x*a.w+d.y*a.z))-b.xy;
  float out1=max(max(q.x,q.y),max(b.z-p.y,p.y-b.w-e.x*clamp(-q.x/b.x,0.,1.)));
  out1=smoothstep(-.7,.25,out1);
  open=min(open,out1);kwPane=max(kwPane,e.y*(1.-out1));
 }
 return open;
}
`+chunk.lights_pars_begin
// r188 getHemisphereLightRadiance uses dFdx/dFdy, breaking vertex shaders that include lights_pars_begin.
edit('lights_pars_begin','float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );','float pixelHalfWidth = 0.0;')

// A rotated spiral over the near map, wider the further the blocker is from
// the surface, then a coarse map of the surrounding quarter kilometre.
edit('shadowmap_pars_fragment','float getShadow( sampler2DShadow shadowMap',`
 float kwSpiral(highp sampler2DShadow depths,vec3 p,float radius,float turn){
  float sum=0.;
  for(int i=0;i<8;i++){
   float f=(float(i)+.5)/8.,a=turn+float(i)*2.39996;
   sum+=texture(depths,vec3(p.xy+radius*sqrt(f)*vec2(cos(a),sin(a)),p.z));
  }
  return sum*.125;
 }
 float getShadow(sampler2DShadow shadowMap,vec2 shadowMapSize,float shadowIntensity,float shadowBias,float shadowRadius,vec4 shadowCoord){
  vec3 p=shadowCoord.xyz/shadowCoord.w;
  vec2 rim=abs(p.xy-.5);
  float edge=max(rim.x,rim.y),lit=1.;
  float turn=6.2831853*kwDither(gl_FragCoord.xy);
  if(edge<.497&&p.z<1.){
   float z=p.z+shadowBias,sum=0.,n=0.;
   for(int i=0;i<4;i++){
    float a=turn+float(i)*1.5708;
    float r=texture2D(sunRaw,p.xy+kw[12].z*(.35+.2*float(i))*vec2(cos(a),sin(a))).r;
    float d=r>.9999?1.:1.-r;
    if(d<z){sum+=d;n+=1.;}
   }
   if(n>0.){
    float gap=max(0.,z-sum/n)*kw[12].x;
    lit=kwSpiral(shadowMap,vec3(p.xy,z),clamp(gap*kw[12].y,.75/shadowMapSize.x,kw[12].z),turn);
   }
  }
  if(edge>.44){
   vec4 q=mat4(kw[8],kw[9],kw[10],kw[11])*vec4(p,1.);
   float wide=1.;
   if(all(lessThan(abs(q.xy-.5),vec2(.495)))&&q.z<1.)wide=kwSpiral(farDepth,vec3(q.xy,q.z-.0011),1.6/2048.,turn);
   wide=mix(wide,1.,smoothstep(.42,.495,max(abs(q.x-.5),abs(q.y-.5))));
   lit=mix(lit,wide,smoothstep(.44,.495,edge));
  }
  return mix(1.,lit,shadowIntensity);
 }
 float kwStockShadow( sampler2DShadow shadowMap`)

edit('lights_fragment_begin',
 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]',
 'kwLit = ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]',
 'vDirectionalShadowCoord[ i ] ) : 1.0;',
 `vDirectionalShadowCoord[ i ] ) : 1.0;
		directLight.color *= kwLit;`,
 // r188 adds unsheltered HemisphereLight specular; kwDome already supplies sheltered sky specular.
 'vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );',
 'vec3 radiance = vec3( 0.0 );')

// Everything the sun and sky do besides hitting the surface head on.
chunk.lights_fragment_maps=chunk.lights_fragment_maps+`
#if defined( RE_IndirectDiffuse )
 {
  // Lanterns and fires. By day only under a roof.
  float kwDusk=max(kw[6].z,.62*(1.-kwSky)*step(.5,kwRooms));
  if(kwDusk>.003){
   kwDusk*=mix(2.7,1.,kwSky);
   vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix),Nw=geometryNormal*mat3(viewMatrix);
   vec4 q=kwLampAt(at.xz);
   if(kw[${deck+1}].x>.004)q+=kwDeckAt(at);
   vec3 glow=vec3(0.);
   // In a room the walls hand it on.
   float fill=.1+.3*(1.-kwSky);
   #ifdef KW_FIGURE
    fill+=.16;
   #endif
   #if defined( RE_IndirectSpecular ) && defined( STANDARD )
    vec3 Rw=reflect(-geometryViewDir,geometryNormal)*mat3(viewMatrix);
    float keen=mix(160.,5.,sqrt(material.roughness)),bright=mix(5.,.28,sqrt(material.roughness));
    #ifdef KW_FIGURE
     keen*=.45;
    #endif
    vec3 shine=vec3(0.);
   #endif
   if(q.r>1e-4){
    vec3 d=vec3(q.g,q.a-at.y*q.r,q.b)/q.r;
    float h=dot(d.xz,d.xz)+1.3,E=q.r*h/(h+d.y*d.y)*kwDusk;
    // Where the light comes from every side the way to it means little.
    vec3 L=d/sqrt(dot(d,d)+.09);
    glow+=E*(fill+(1.-fill)*saturate(dot(Nw,L)*.86+.14));
    #if defined( RE_IndirectSpecular ) && defined( STANDARD )
     shine+=E*bright*pow(saturate(dot(Rw,L)),keen);
    #endif
   }
   for(int i=0;i<${movers};i++){
    if(float(i)>=kw[6].w)break;
    vec4 m=kw[${moving}+i],beam=kw[${beams}+i];vec3 d=m.xyz-at;
    // The nearest point on a strip of light, falling away towards the end.
    // Keep the verge dim even if a wet leaf catches the beam at eye height.
    float spec=1.;
    if(beam.w>0.){
     float along=clamp(-dot(d.xz,beam.xz),0.,beam.w);
     d+=beam.xyz*along;
     m.w*=(1.-.66*smoothstep(.12,1.,along/beam.w))*smoothstep(.25,1.85,d.y);
     spec=.08;
    }
    float r=dot(d,d);
    if(r>196.)continue;
    float E=m.w/(r+.25)*(1.-r/196.)*(1.-r/196.);vec3 L=d/sqrt(r+.01);
    glow+=E*(fill*.6+(1.-fill*.6)*saturate(dot(Nw,L)*.86+.14));
    #if defined( RE_IndirectSpecular ) && defined( STANDARD )
     shine+=E*bright*spec*pow(saturate(dot(Rw,L)),keen);
    #endif
   }
   // The eye gets used to lamplight once it is in a room, and faces are the first to
   // come right again. Out in the street at night a lamp stays as yellow as it is.
   vec3 tallow=mix(vec3(.87,.625,.4),vec3(1.,.56,.24),kwSky);
   #ifdef KW_FIGURE
    tallow=mix(tallow,vec3(.8,.645,.49),.55);
    // Under a whole hall of lamps a face still has its own light and shade.
    glow/=1.+.16*max(0.,glow.r-1.2);
    #if defined( RE_IndirectSpecular ) && defined( STANDARD )
     // All the lamps of a hall in one bright spot would burn a hole in a forehead.
     shine*=.42/(1.+.9*shine.r);
    #endif
   #endif
   irradiance+=glow*tallow;
   #if defined( RE_IndirectSpecular ) && defined( STANDARD )
    radiance+=shine*(tallow+vec3(0.,.04,.04));
   #endif
  }
  irradiance+=kwFill;
  vec3 N=geometryNormal*mat3(viewMatrix);
  float down=.5-.5*N.y;
  irradiance+=kwBounce*(.16+.84*down*down)*(.32+.68*kwLit);
  irradiance+=kwHorizon*.3*max(0.,1.-abs(N.y))*(.6+.4*dot(N.xz,kwSunDir.xz));
  irradiance*=mix(.2+kwPane*vec3(1.12,1.,.82),vec3(1.),kwSky);
  #ifdef KW_FIGURE
   // People are lit a little from where they are looked at, as on a film set,
   // so that a face against the sun can still be read.
   irradiance*=1.22;
   irradiance+=(kwHorizon*.42+kwBounce*.5)*mix(.35+kwPane,1.,kwSky)*pow(saturate(dot(geometryNormal,geometryViewDir)),1.4);
   // Out of doors at night the sky draws a thin line round them, black coat or not.
   reflectedLight.indirectSpecular+=(kwHorizon*1.1+vec3(.012,.017,.026))*pow(1.-saturate(dot(geometryNormal,geometryViewDir)),2.6)*(1.-smoothstep(.05,.45,kwDay))*kwSky*(.35+.65*saturate(N.y*.6+.6));
  #endif
  #if defined( RE_IndirectSpecular ) && defined( STANDARD )
   vec3 R=reflect(-geometryViewDir,geometryNormal)*mat3(viewMatrix);
   float hush=saturate(1.+1.3*dot(R,N));
   // What a puddle in a street shows is mostly the houses across the way.
   radiance+=kwDome(R,material.roughness)*mix(.1+kwPane*.35,1.,kwSky*kwSky)*hush*(1.-kwPool*(.6-.45*smoothstep(.12,.5,R.y)));
  #endif
 }
#endif
`

// Rain darkens porous surfaces, polishes them and fills the low spots of
// level ground. Under a roof nothing changes.
chunk.lights_physical_fragment=`
#ifdef KW_LIT
 vec3 kwAt=cameraPosition-vViewPosition*mat3(viewMatrix);
 // The two sides of a thin wall are not in the same room.
 kwSky=kwShelter(kwAt+nonPerturbedNormal*mat3(viewMatrix)*.4);
 if(kwWet>.004){
  vec3 kwN=normal*mat3(viewMatrix);
  float soak=kwWet*kwSky*smoothstep(-.35,.5,kwN.y);
  #ifdef KW_DRAINED
   float pool=0.;
  #else
  float pool=texture2D(kwGrain,fract(kwAt.xz/19.)).b;
  // Water lies between the stones first, and only then over them.
  pool=smoothstep(.56,.68,pool+.1*kwWet-.42*(dot(diffuseColor.rgb,vec3(.3,.6,.1))-.2))*smoothstep(.965,.99,(nonPerturbedNormal*mat3(viewMatrix)).y)*soak;
  #ifdef KW_BANK
   pool*=smoothstep(0.,.18,bank.y)*(1.-smoothstep(0.,.04,sunk));
  #endif
  #endif
  diffuseColor.rgb*=mix(1.,.5,soak*(1.-metalnessFactor));
  roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.36),soak*.8);
  roughnessFactor=mix(roughnessFactor,.05,pool);
  normal=normalize(mix(normal,nonPerturbedNormal,pool*.94));
  diffuseColor.rgb*=1.-.5*pool;kwPool=pool;
 }
#endif
`+chunk.lights_physical_fragment
for(const name of ['lights_lambert_fragment','lights_phong_fragment'])
 chunk[name]='kwSky=kwShelter(cameraPosition-vViewPosition*mat3(viewMatrix));\n'+chunk[name]

// Packed surfaces: roughness rides in the colour's alpha, the normal's x in
// grey and its y in alpha. A slow stain across the world breaks up the tile.
edit('map_fragment','diffuseColor *= sampledDiffuseColor;',`
 #ifdef KW_LEAF
  // Averaging a twig with the air around it thins it out. Give that back.
  vec2 kwTexel=vMapUv*vec2(textureSize(map,0)),kwDx=dFdx(kwTexel),kwDy=dFdy(kwTexel);
  float kwA=dot(kwDx,kwDx),kwB=dot(kwDy,kwDy);
  #ifdef SPRAYS
   // A picture softened too soon turns a spray of leaves into a mitten. Read
   // it finer than the screen strictly needs, and see between the leaves.
   sampledDiffuseColor=texture2D(map,vMapUv,-1.1);
   sampledDiffuseColor.a*=1.+.1*log2(max(1.,max(min(kwA,kwB),max(kwA,kwB)/64.)*.22));
  #else
   sampledDiffuseColor.a*=1.+.12*log2(max(1.,max(min(kwA,kwB),max(kwA,kwB)/64.)));
  #endif
 #endif
 #ifdef KW_PACKED
  float kwRough=sampledDiffuseColor.a;
  sampledDiffuseColor.a=1.;
  #if defined( KW_LIT ) && defined( KW_COAT )
   // An animal takes its own markings along. Those of the ground stay behind.
   sampledDiffuseColor.rgb*=.76+.3*texture2D(kwGrain,vMapUv*1.7).r+.2*texture2D(kwGrain,vMapUv*vec2(19.,31.)).g;
  #elif defined( KW_LIT ) && !defined( KW_FIGURE )
   {
    vec3 at=cameraPosition-vViewPosition*mat3(viewMatrix);
    vec2 uv=fract((at.xz+at.y*vec2(.63,-.41))/23.);
    vec4 stain=textureLod(kwGrain,uv,0.);
    float fine=textureLod(kwGrain,fract(uv*7.),1.).g;
    sampledDiffuseColor.rgb*=.74+.34*stain.r+.18*fine;
   }
  #endif
 #endif
 diffuseColor *= sampledDiffuseColor;`)
edit('roughnessmap_fragment','float roughnessFactor = roughness;',`float roughnessFactor = roughness;
#if defined( KW_PACKED ) && defined( USE_MAP )
 roughnessFactor=clamp(roughness*kwRough*1.18,.06,1.);
#endif`)
edit('normal_fragment_maps','vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;',`
 #ifdef KW_PACKED
  vec2 kwXY=texture2D(normalMap,vNormalMapUv).ra*2.-1.;
  vec3 mapN=vec3(kwXY,sqrt(max(.04,1.-dot(kwXY,kwXY))));
 #else
  vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
 #endif`)

// A leaf is thin. Light wraps its rounded crown, and comes through yellower
// when the sun is behind it.
edit('lights_lambert_pars_fragment','float dotNL = saturate( dot( geometryNormal, directLight.direction ) );',`
 float dotNL=dot(geometryNormal,directLight.direction);
 #ifdef KW_LEAF
  float kwBehind=saturate(-dot(geometryViewDir,directLight.direction));
  vec3 kwThrough=directLight.color*saturate(.62-.5*dotNL)*(.22+.85*kwBehind*kwBehind);
  #if defined( SPRAYS ) && defined( USE_MAP )
   // Needles are thick and keep the light to themselves.
   float kwTile=floor(vMapUv.x*4.);
   kwThrough*=kwTile<.5||kwTile>2.5?.34:1.;
  #endif
  #ifdef KW_CLOTH
   reflectedLight.directDiffuse+=kwThrough*BRDF_Lambert(material.diffuseColor*vec3(1.05,.92,.7));
  #else
   reflectedLight.directDiffuse+=kwThrough*BRDF_Lambert(material.diffuseColor*vec3(1.3,1.22,.42));
  #endif
  dotNL=dotNL*.8+.2;
 #endif
 dotNL=saturate(dotNL);`)

// A lamp has a size. Close to one it stops growing brighter, or whatever stands
// at the elbow of somebody with a lantern would burn out to white. Only the
// lamps that light a street are that big; the ones on a bench are not.
edit('lights_pars_begin','max( pow( lightDistance, decayExponent ), 0.01 )','max( pow( lightDistance, decayExponent ) + min( 4.5, cutoffDistance * cutoffDistance * .0044 ), 0.01 )')

// What a lamp lights lights the rest a little: no black between the bumps of a wall.
edit('lights_pars_begin','light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );','light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );\n\t\tkwFill += light.color * .13;')

// Haze between the eye and the sun carries the sun's colour.
edit('fog_fragment','gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );',`
 vec3 kwHaze=fogColor;
 #if defined( KW_LIT ) && !defined( KW_NO_VIEW )
  float kwFace=max(0.,dot(normalize(-vViewPosition*mat3(viewMatrix)),kwSunDir));
  kwHaze+=kwRadiance*(.012+.07*kwGold)*pow(kwFace,5.);
 #endif
 gl_FragColor.rgb = mix( gl_FragColor.rgb, kwHaze, fogFactor );`)

// Two orthographic sun cameras. The key light owns the near map. The far one
// is drawn inside the same shadow pass, but only when the sun or the eye has
// moved enough to notice.
const m4=new T.Matrix4(),inverse=new T.Matrix4()
let owner
export function sunShadow(renderer,key,{span=30,reach=150,depth=222}={}){
 const s=key.shadow,shadows=renderer.shadowMap
 s.mapSize.set(2048,2048)
 s.map=near
 if(!renderer.extensions.has('EXT_color_buffer_float')){near.texture.format=T.RGBAFormat;near.texture.type=T.UnsignedByteType}
 renderer.initRenderTarget(near);renderer.initRenderTarget(far)
 const wide=new T.DirectionalLight()
 wide.shadow.mapSize.set(2048,2048)
 wide.shadow.map=far
 const extra=new Set()
 Object.assign(wide.shadow.camera,{left:-reach,right:reach,top:reach,bottom:-reach,near:1,far:640})
 wide.shadow.camera.updateProjectionMatrix()
 if(!shadows.kwBase){
  shadows.kwBase=shadows.render
  shadows.render=(lights,scene,camera)=>{
   const nearRan=shadows.needsUpdate
   shadows.kwBase(lights,scene,camera)
   if(lights.includes(owner?.key))owner.finish(scene,camera,nearRan)
  }
 }
 // Runs with three's shadow pass, whether or not the near map was due. The
 // matrices are the ones the two maps were really drawn with.
 function finish(scene,camera,nearRan){
  // Defer far-cascade redraws by one frame when the near shadow map already ran
  // this frame so the two 2048^2 passes never stack into a double spike.
  if(due&&(!nearRan||forceWide)){
   due=forceWide=false
   const on=[]
   for(const m of extra)if(m.parent&&!m.castShadow){m.castShadow=true;on.push(m)}
   shadows.needsUpdate=true
   shadows.kwBase([wide],scene,camera)
   for(const m of on)m.castShadow=false
  }
  m4.multiplyMatrices(wide.shadow.matrix,inverse.copy(s.matrix).invert())
  data.set(m4.elements,32)
 }
 // Snap in light space so texels stay put on the ground as the eye moves.
 const xAxis=new T.Vector3(),yAxis=new T.Vector3(),up=new T.Vector3(0,1,0),centre=new T.Vector3(),stone=new T.Vector3()
 const at=new T.Vector3(1e6,0,0),dir=new T.Vector3()
 let due=true,forceWide=true
 function place(light,focus,sun,half,back){
  const cell=half*2/2048
  // Counted from a stone close by. Counted from the middle of the map, a
  // hair's turn of the sun would shift the whole grid at every redrawing.
  stone.set(Math.round(focus.x/96)*96,0,Math.round(focus.z/96)*96)
  centre.copy(focus)
  for(const axis of [xAxis,yAxis]){
   const d=axis.dot(centre)-axis.dot(stone)
   centre.addScaledVector(axis,Math.round(d/cell)*cell-d)
  }
  light.target.position.copy(centre)
  light.position.copy(centre).addScaledVector(sun,back)
  light.updateMatrixWorld();light.target.updateMatrixWorld()
 }
 const self={key,wide,finish,extra,
  far(mesh){extra.add(mesh);return mesh},
  refresh(){due=true},
  follow(focus,sun,half=span){
   if(half!==s.camera.right){
    Object.assign(s.camera,{left:-half,right:half,top:half,bottom:-half,near:1,far:depth})
    s.camera.updateProjectionMatrix()
   }
   if(owner!==self){owner=self;due=forceWide=shadows.needsUpdate=true}
   xAxis.crossVectors(up,sun).normalize()
   yAxis.crossVectors(sun,xAxis)
   place(key,focus,sun,half,depth/2)
   if(at.distanceToSquared(focus)>900||dir.dot(sun)<.99996){
    at.copy(focus);dir.copy(sun)
    place(wide,focus,sun,reach,320)
    due=true
   }
   data[48]=depth;data[49]=.026/(half*2);data[50]=.62/(half*2);data[51]=half
  }}
 return self
}

let wet=0,frame=0
const ground=new T.Color()
// Called once a frame by the world that is about to be drawn.
export function daylight(u,dt,time,{albedo=0x6d6a4c,indoor,sun=1,sky=1,tint}={}){
 frame=(frame+1)%64
 const {x,y,z}=u.lightDir.value,day=u.day.value,r=u.radiance.value,under=u.submerged.value
 const rain=u.rain?.value||0
 wet=under?0:rain>wet?Math.min(rain,wet+dt*.09):Math.max(rain,wet-dt*.011)
 set(0,x,y,z,day)
 const tr=tint?tint[0]:1,tg=tint?tint[1]:1,tb=tint?tint[2]:1
 set(1,r.r*sun*tr,r.g*sun*tg,r.b*sun*tb,u.gold.value)
 const {zenith,horizon,air}=u
 set(2,zenith.value.r*sky*tr,zenith.value.g*sky*tg,zenith.value.b*sky*tb,wet)
 set(3,horizon.value.r*sky*tr,horizon.value.g*sky*tg,horizon.value.b*sky*tb,time%1024)
 ground.setHex(albedo)
 const lift=(under?0:1.75)*Math.max(.15,y)
 set(4,r.r*ground.r*lift,r.g*ground.g*lift,r.b*ground.b*lift,frame)
 set(5,air.value.r,air.value.g,air.value.b,0)
 const list=indoor||[]
 let n=0
 for(const q of list){
  if(n>=rooms)break
  const i=13+n*3
  set(i,q.x,q.z,Math.cos(q.a),Math.sin(q.a))
  set(i+1,q.w,q.d,q.y0,q.y1);set(i+2,q.gable||0,q.pane||0,0,0)
  n++
 }
 data[23]=n
 return {wet,frame}
}
export const lightData=data
export const sunMaps={near,far}
