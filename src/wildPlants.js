import {meadow} from './seasonView.js'
import * as T from 'three'
import {pruning} from './canopy.js'
import {leafy} from './foliage.js'
import {whim} from './woodlandWind.js'

export const tau=Math.PI*2

export function paint(w,h,draw){
  const canvas=document.createElement('canvas')
  canvas.width=w;canvas.height=h
  draw(canvas.getContext('2d'))
  const map=new T.CanvasTexture(canvas)
  map.colorSpace=T.SRGBColorSpace
  return map
}

export function stroke(ctx,color,width,x,y,u,v){
  ctx.strokeStyle=color;ctx.lineWidth=width
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
}

// All passes use the same world-space wind, including depth and reflection.
// Deflect the free end only. Tree crowns carry a slower whole-trunk sway
// in addition to the local flutter at the ends of branches.
const breeze = /* glsl */`
  vec3 root=instanceMatrix[3].xyz;
  vec3 samplePoint=(instanceMatrix*vec4(transformed,1.)).xyz;
  vec2 phase=samplePoint.xz;
  float gust=.5+.5*sin(dot(phase,vec2(.72,-.24))-windTime*1.67+sin(phase.y*.62+windTime*.7));
  float ripple=sin(dot(phase,vec2(2.4,.92))-windTime*3.57+samplePoint.y*1.91);
  float wave=(.27+.73*gust)*(.73+.33*ripple);
  vec3 drift=vec3(.95,-.086*wave,-.29+.23*ripple);
  #if defined(FIELD) || defined(BLADE)
    float tip=max(0.,position.y);
    float height=length(instanceMatrix[1].xyz);
    drift*=wave*tip*tip*.171*height;
    vec3 offset=root-contact;
    float near=dot(offset,offset);
    if(near<.75) {
      float crush=(1.-smoothstep(.015,.75,near))*tip*min(1.,height);
      drift.xz+=offset.xz*crush*1.82;
      drift.y-=crush*.67;
    }
    #ifdef BLADE
      // Blades hand over to the pictures of tufts further out.
      // Each does it where its own picture comes up, and a little after.
      float distanceFade=gone(whim(root.xz),grassRange.z*.38,grassRange.z*.94,grassRange.z*.18,length(offset.xz));
      drift.y-=tip*height*distanceFade;
    #else
      // Ease the outer band under the ground before a batch is recycled.
      float reach=uv.y>.375?grassRange.y:grassRange.x;
      float edge=distance(root.xz,contact.xz);
      drift.y-=tip*height*smoothstep(reach-7.,reach-2.75,edge);
      if(uv.y<.125)drift.y-=tip*height*(1.-smoothstep(grassRange.z-5.,grassRange.z-1.5,edge));
    #endif
  #else
    float rise=max(0.,samplePoint.y-root.y);
    float flex=rise*rise*.00105*(sin(dot(root.xz,vec2(.34,-.13))-windTime*1.23)*.53+.48);
    #ifdef BOWS
      float lengthAlong=fract(uv.y*4.);
      flex+=.073*lengthAlong*lengthAlong*wave*min(1.,rise*.41);
    #endif
    drift*=flex;
    drift.xz+=prune(samplePoint.xz+drift.xz-root.xz);
    concealed=0.;
    if(survey.z>0.){
      vec2 toEye=eye.xz-survey.xy;
      vec2 way=root.xz-survey.xy;
      float along=clamp(dot(toEye,way)/max(.001,dot(toEye,toEye)),0.,1.);
      float gap=length(way-along*toEye);
      concealed=(1.-smoothstep(.77*survey.z,survey.z+1.,gap))*smoothstep(.16,1.4,rise);
    }
  #endif
`

function animate(material,clock,kind){
  material.defines={...material.defines,[kind]:1}
  material.customProgramCacheKey=()=>kind
  material.onBeforeCompile=shader=>{
    shader.uniforms.windTime=clock.time
    shader.uniforms.contact=clock.contact
    shader.uniforms.grassRange=clock.grassRange
    shader.vertexShader='uniform float windTime; uniform vec3 contact; uniform vec3 grassRange;\n'+whim+shader.vertexShader
      .replace('#include <project_vertex>',breeze+T.ShaderChunk.project_vertex
        .replace('mvPosition = instanceMatrix * mvPosition;', '$&\nmvPosition.xyz += drift;'))
      .replace('#include <worldpos_vertex>',T.ShaderChunk.worldpos_vertex
        .replace('worldPosition = instanceMatrix * worldPosition;', '$&\nworldPosition.xyz += drift;'))
    if(kind==='BLADE'&&material.isMeshLambertMaterial){
      shader.uniforms.dryGrass=meadow
      shader.vertexShader='uniform float dryGrass;\n'+shader.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb*=mix(vec3(.56,1.09,.8),vec3(1.24,.9,.7),dryGrass);')
    }
    if(kind==='WOOD'||kind==='BOWS'){
      shader.uniforms.survey=clock.survey
      shader.uniforms.eye=clock.eye
      shader.vertexShader=pruning+'uniform vec3 survey,eye; varying float concealed;\n'+shader.vertexShader
      shader.fragmentShader='varying float concealed;\n'+shader.fragmentShader
        .replace('#include <alphatest_fragment>',`#include <alphatest_fragment>
          if(concealed>0.&&concealed>fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))))discard;`)
    }
    if(material.isMeshLambertMaterial&&kind!=='WOOD'){
      // Both sides of a spray share rounded normals. Simulate transmitted
      // sky light so a backlit canopy still reads as foliage.
      shader.fragmentShader=shader.fragmentShader
        .replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal *= faceDirection;')
    }
  }
}

export function windy(material,clock,kind) {
  const depth=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
  animate(material,clock,kind)
  animate(depth,clock,kind)
  material.userData.windDepth=depth
  material.addEventListener('dispose',()=>depth.dispose())
  return material
}

export function foliage(map,alphaTest,clock,kind='BOWS'){
  const material=leafy(new T.MeshLambertMaterial({map,alphaTest,side:T.DoubleSide,vertexColors:true}))
  return leafy(windy(material,clock,kind).userData.windDepth)&&material
}
