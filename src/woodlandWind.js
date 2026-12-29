import {needles} from './needles.js'
import {exposure} from './seasonView.js'
import * as T from 'three'
import {pruning} from './canopy.js'
import {skin,scale} from './surfaces.js'
import {leafy} from './foliage.js'

// Cut a soft viewing corridor from the survey camera to the plan. The
// marker can move through standing timber without touching the world state.
// The same corridor applies on either side of the portrait transition.
export const shelter=/* glsl */`
 uniform vec3 survey;
 uniform vec3 eye;
 uniform vec2 heading;
 uniform float breeze;
 float surveyCut(vec2 point){
  if(survey.z<=0.)return 0.;
  vec2 q=eye.xz-survey.xy;
  vec2 p=point-survey.xy;
  float t=clamp(dot(q,p)/max(.0001,dot(q,q)),0.,1.);
  float d=length(p-q*t);
  return 1.-smoothstep(survey.z*.77,survey.z+1.,d);
 }
 float sway(vec2 p,float height){
  float roll=.38+.46*sin(dot(p,vec2(.172,-.133))-breeze*1.27);
  roll+=.19*sin(dot(p,vec2(.28,.073))-breeze*2.03);
  return roll*height*height*.00076;
 }
`
export function movingAir(clock){
 return {survey:clock.survey,eye:clock.contact,heading:clock.heading,breeze:clock.time,walk:clock.walk??{value:new T.Vector2(0,-1)}}
}

// A shuffled 2 x 2 threshold pattern. Every quartet keeps the desired
// coverage without a long diagonal screen appearing against bright sky.
// Every plant comes and goes at a distance of its own, spread over a wide belt.
// Were they all to do it at the same one, a ring of half-grown grass would run
// ahead of whoever is walking like a wave.
export const whim=/* glsl */`
 float whim(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
 float gone(float own,float lo,float hi,float soft,float range){float a=mix(lo,hi-soft,own);return smoothstep(a,a+soft,range);}
`
export const stipple=/* glsl */`
 float stipple(vec2 pixel,float phase){
  vec2 p=floor(pixel);
  vec3 h=fract(floor(.5*p).xyx*vec3(.1031,.103,.0973));
  h+=dot(h,h.yzx+33.33);
  float quad=dot(mod(p,2.),vec2(.5,.25));
  return fract(phase+quad+(h.x+h.y)*h.z);
 }
 // Use the same small gaps for overlapping leaves and twigs on one tree.
 bool atEye(float d2,float seed){
  if(d2>=2.56)return false;
  return d2<.55;
 }
`

// Whoever pushes through a thicket parts it. What stands in the way leans off to
// the side it is on already, and comes back up behind.
export const parting=/* glsl */`
 uniform vec2 walk;
 vec2 parted(vec2 point,float height){
  vec2 off=point-eye.xz,cross_=vec2(-walk.y,walk.x);
  float side=dot(off,cross_),close=1.-smoothstep(.25,1.45,length(off));
  return cross_*(side<0.?-1.:1.)*smoothstep(0.,.12,abs(side))*max(0.,1.02-abs(side))*close*smoothstep(.05,1.5,height);
 }
`

// Displace the silhouette before both projection and shadow projection.
// Wind bends the crown as one piece. Higher-frequency motion runs from
// the woody midrib out to the free end of each spray.
const motion=/* glsl */`
 vec3 root=instanceMatrix[3].xyz;
 seed=fract(dot(root.xz,vec2(.5271,.3263)));
 float range=distance(root.xz,eye.xz);
 // On its way out to where the plainer model stands, this one becomes it.
 float tight=smoothstep(tuckAt.x,tuckAt.y,range);
 transformed+=tuck.xyz*tight;
 #ifdef USE_COLOR
  vColor.rgb*=mix(1.,tuck.w*dim,tight);
 #endif
 vec3 samplePoint=(instanceMatrix*vec4(transformed,1.)).xyz;
 float height=max(0.,samplePoint.y-root.y);
 vec2 dir=instanceMatrix[0].xz/max(.001,length(instanceMatrix[0].xz));
 thinning=smoothstep(goneAt.x,goneAt.y,range-6.*dir.x*dir.y*goneAt.z);
 thinning=max(thinning,smoothstep(castAt.x,castAt.y,range));
 float masked=surveyCut(root.xz);
 #ifdef SPRAYS
  // Large spreading pines can lean over a plan from a full lot away.
  masked=max(masked,surveyCut(samplePoint.xz));
 #endif
 float shelter=masked*smoothstep(.17,1.56,height);
 thinning=max(thinning,shelter);
 vec2 drift=heading*sway(root.xz,height);
 #ifdef SPRAYS
  vec2 phase=samplePoint.xz;
  float tip=fract(uv.y*4.);
  float flicker=sin(dot(phase,vec2(.84,1.93))+samplePoint.y*1.81-breeze*3.61);
  float gust=.4+.6*sin(dot(phase,vec2(.63,-.293))-breeze*1.57);
  drift+=tip*tip*.092*(gust*heading+vec2(heading.y,-heading.x)*flicker*.53);
 #endif
 vec3 bend=vec3(drift.x,-dot(drift,drift)*.14,drift.y);
 if(limber>0.){vec2 part=parted(root.xz,height);bend.xz+=part;bend.y-=dot(part,part)*.34;}
 bend.xz+=prune(samplePoint.xz+drift-root.xz);
`
// Scanned bark for boles and limbs, whose uv runs once around and .25 a metre
// up. Crowns are handed their sheet of boughs instead of a name.
const barks={pine:{tone:[.2,.16,.125],own:.6,bump:1.3},birch:{tone:[.46,.42,.36],own:.7,bump:1.1}}
// tuck: between how far and how far it folds into the plainer model, dim: how dark
// its leaves are by then, cast: where its shade gives out, gone: where it does.
export function trunkMaterial(map,clock,reach,leaves=false,{tuck=[1e4,2e4],dim=1,cast=[1e4,2e4],gone=[reach-5.5,reach-1.25,1],limber=0}={}){
 const base=leaves?new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.42}):
  skin(new T.MeshStandardMaterial({vertexColors:true}),map,{unit:[scale(map)[0]*(map==='pine'?2:1),4],...barks[map]})
 const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
 const weather=leaves&&exposure(base)
 base.userData.windDepth=depth
 base.userData.prune=true
 base.addEventListener('dispose',()=>depth.dispose())
 for(const m of [base,depth]){
  if(leaves)leafy(m).defines.SPRAYS=1
  m.customProgramCacheKey=()=>leaves?'Nipissing sprays':'Nipissing wood'
  m.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,movingAir(clock),{goneAt:{value:new T.Vector3(...gone)},tuckAt:{value:new T.Vector2(...tuck)},castAt:{value:new T.Vector2(...(m===depth?cast:[1e4,2e4]))},dim:{value:leaves?dim:1},limber:{value:limber}})
   const varying='varying float thinning;\nvarying float seed;\n'
   shader.vertexShader=varying+pruning+shelter+parting+'attribute vec4 tuck;\nuniform vec3 goneAt;\nuniform vec2 tuckAt,castAt;\nuniform float dim,limber;\n'+shader.vertexShader
    .replace('#include <project_vertex>',motion+T.ShaderChunk.project_vertex
     .replace('mvPosition = instanceMatrix * mvPosition;', '$&\nmvPosition.xyz+=bend;'))
    .replace('#include <worldpos_vertex>',T.ShaderChunk.worldpos_vertex
     .replace('worldPosition = instanceMatrix * worldPosition;', '$&\nworldPosition.xyz+=bend;'))
   // Sun gets through a wood in flecks. A gap has to line up through every
   // layer of leaves, so it is cut along the sun's own ray. It is told by where
   // that ray comes down at the foot of the tree: ground that keeps its place
   // while the sun goes round, however far from the middle of the map it lies.
   if(m===depth&&leaves)shader.vertexShader='varying vec2 ray;\n'+shader.vertexShader.replace('mvPosition.xyz+=bend;','mvPosition.xyz+=bend;\nvec3 toSun=vec3(viewMatrix[0].z,viewMatrix[1].z,viewMatrix[2].z);\nray=mvPosition.xz-bend.xz-toSun.xz/max(toSun.y,.2)*(mvPosition.y-bend.y-root.y);')
   shader.fragmentShader=varying+stipple+shader.fragmentShader.replace('#include <alphatest_fragment>',`
    #include <alphatest_fragment>
    if(thinning>0.&&stipple(gl_FragCoord.xy,seed)<thinning)discard;`)
   if(m===depth&&leaves)shader.fragmentShader=`varying vec2 ray;
    float gapHash(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float gapNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
     return mix(mix(gapHash(i),gapHash(i+vec2(1.,0.)),f.x),mix(gapHash(i+vec2(0.,1.)),gapHash(i+1.),f.x),f.y);}
    `+shader.fragmentShader.replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
     if(gapNoise(ray*.55)*.5+gapNoise(ray*1.7+7.)*.32+gapNoise(ray*4.1)*.18>.58)discard;`)
   if(m===base&&!leaves){
    shader.vertexShader='attribute float bough;\nvarying float vBough;\n'+shader.vertexShader
     .replace('#include <begin_vertex>','#include <begin_vertex>\nvBough=bough;')
    shader.fragmentShader='varying float vBough;\n'+shader.fragmentShader
     .replace('#include <alphatest_fragment>','#include <alphatest_fragment>\nif(vBough>.5&&atEye(dot(vViewPosition,vViewPosition),seed))discard;')
   }
   // The bough atlas includes a crimson maple and a golden birch.
   // Preserve the scan's light and shade but replace its pigment in May.
   if(m===base&&leaves&&m.defines.KW_FROST){
    shader.uniforms.frost=weather
    shader.fragmentShader='uniform vec4 frost;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
     float treeLight=dot(diffuseColor.rgb,vec3(.39,.52,.09));
     diffuseColor.rgb=mix(diffuseColor.rgb,treeLight*vec3(.82,1.45,.36),min(1.,2.7*frost.w));
     diffuseColor.rgb=mix(diffuseColor.rgb,treeLight*vec3(.55,1.08,.8)+.54*smoothstep(.06,.26,treeLight),frost.z);`)
   }
   if(m===base&&leaves){
    shader.uniforms.needleTile={value:needles()}
    shader.fragmentShader='uniform sampler2D needleTile;\n'+shader.fragmentShader
   }
   if(m===base&&leaves)shader.fragmentShader=shader.fragmentShader
    .replace('#include <map_fragment>',`#include <map_fragment>
     // Scanned sprays include leaves that had begun to turn. Preserve
     // luminance and let the instance, not the texture, set the season.
     float turning=max(0.,diffuseColor.r-.69*diffuseColor.g);
     diffuseColor.rg+=vec2(-.88,.63)*turning;
     float d2=dot(vViewPosition,vViewPosition);
     // Only what is right in the eye gives way. The tree stays where it is.
     if(d2<100.&&vMapUv.x<.25&&vMapUv.y<.5){
      vec2 pineUV=fract(vMapUv*4.);
      vec4 fan=texture2D(needleTile,pineUV);
      diffuseColor=mix(fan,diffuseColor,smoothstep(9.,100.,d2));
     }
     // Thin actual edges in texture space. No grey screen-door over the sky.
     if(d2<2.56)diffuseColor.a*=smoothstep(.16,2.56,d2);
     // Close by, a bough seen along its edge is a loose green dash in the sky.
     if(d2<784.){
      vec3 flat_=cross(dFdx(vViewPosition),dFdy(vViewPosition));
      float edge=abs(dot(flat_,vViewPosition))/max(1e-9,length(flat_)*sqrt(d2)),slim=(1.-smoothstep(.06,.2,edge))*(1.-smoothstep(256.,784.,d2));
      diffuseColor.a*=1.-slim;
     }`)
    .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
  }
 }
 return base
}
