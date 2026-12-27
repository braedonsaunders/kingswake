import * as T from 'three'
import {CELL,SIZE} from '../shared/terrain.js'
import {seeded} from '../shared/rules.js'

// Underwater only. A short run of depth-tested slices integrates shafts
// from the refracted sun. Project each sample back to the surface before
// looking up the wave field, so the shafts turn and drift as a volume.
export function lightInWater(scene,uniforms,quality){
 const count=quality==='low'?6:quality==='high'?15:10
 const planes=[],indices=[]
 for(let i=0;i<count;i++){
  const z=.35+i*9/count
  planes.push(-1,-1,z,1,-1,z,-1,1,z,1,1,z)
  const k=i*4
  indices.push(k,k+1,k+2,k+2,k+1,k+3)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(planes,3))
 geometry.setIndex(indices)
 const group=new T.Group()
 group.name='Light through the surface'
 scene.add(group)
 const beams=new T.Mesh(geometry,new T.ShaderMaterial({
  name:'Shafts in water',uniforms,transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`
   uniform vec3 lightDir;
   varying vec3 pos;
   varying vec2 surface;
   void main(){
    vec2 scale=vec2(projectionMatrix[0][0],projectionMatrix[1][1]);
    vec3 view=vec3(position.xy/scale,-1.)*position.z;
    gl_Position=projectionMatrix*vec4(view,1.);
    pos=cameraPosition+view*mat3(viewMatrix);
    vec3 bent=refract(-lightDir,vec3(0.,1.,0.),.751);
    surface=pos.xz-pos.y*bent.xz/bent.y;
   }`,
  fragmentShader:`
   uniform sampler2D lakeMask,turbulence;
   uniform float day,time;
   uniform vec3 lightDir;
   varying vec3 pos;
   varying vec2 surface;
   void main(){
    vec3 toPoint=pos-cameraPosition;
    float distance=length(toPoint);
    float facing=pow(max(.0,dot(lightDir,toPoint/distance)),3.);
    float through=texture2D(lakeMask,surface/${(SIZE*CELL).toFixed(4)}+.5).a;
    vec4 field=texture2D(turbulence,surface*.062+time*vec2(.003,.007));
    vec4 fine=texture2D(turbulence,surface*.16+time*vec2(.006,-.008));
    float focus=smoothstep(.46,.76,field.r+.41*(fine.g-.49));
    float fade=smoothstep(.0,.72,-pos.y)*smoothstep(.0,.82,distance);
    float strength=fade*focus*(.24+fine.b)*(.49+facing)*exp(.31*pos.y-.19*distance);
    vec3 glow=vec3(.067,.38,.32)*(.16+.84*day);
    gl_FragColor=vec4(glow,strength*through*${(.96/count).toFixed(5)});
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 beams.frustumCulled=false
 beams.renderOrder=-3
 group.add(beams)
 group.add(suspendedSilt(uniforms,quality))
 group.visible=false
 return group
}

export function suspendedSilt(uniforms,quality){
 // Silt wraps around the eye at the edges of the visibility range.
 const rand=seeded(103),vertices=new Float32Array(3*(quality==='low'?180:470))
 for(let i=0;i<vertices.length;i++)vertices[i]=rand()*11
 const cloud=new T.BufferGeometry()
 cloud.setAttribute('position',new T.BufferAttribute(vertices,3))
 const silt=new T.Points(cloud,new T.ShaderMaterial({
  name:'Silt',uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float time;
   varying float intensity;
   void main(){
    vec3 drift=vec3(.18*time,.072*time+.07*sin(position.x+time),.06*time);
    vec3 rel=mod(position+drift-cameraPosition,11.)-5.5;
    float dist=length(rel);
    gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+rel,1.);
    gl_PointSize=clamp((2.+position.z*.73)/max(.5,dist),1.,6.);
    intensity=(1.-smoothstep(2.,5.,dist))*smoothstep(.23,.85,dist);
   }`,
  fragmentShader:`
   uniform float day;
   varying float intensity;
   void main(){
    float weight=1.-smoothstep(.0,.48,length(gl_PointCoord-.5));
    gl_FragColor=vec4(.29,.71,.57,weight*intensity*(.12+.41*day));
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 silt.frustumCulled=false
 return silt
}
