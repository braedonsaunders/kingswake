import book from './materials.js'
import {layers} from './surfaces.js'

// The ground, blended from photo-scanned layers. Every layer
// repeats a whole number of times in 48 m, so tiles far from the origin can
// hand the shader small, exact coordinates instead of forty-kilometre ones.
const soils=[['grass',2],['forest',2],['leaves',2.4],['mud',1.5],['trail',2],['sand',4],['pebbles',2],['gravel',2],['cliff',3],['moss',3]]
export const period=48
let maps
export function earthUniforms(){
 if(!maps){
  const [c,n]=layers(soils.map(s=>s[0]))
  maps={earthC:{value:c},earthN:{value:n}}
 }
 return maps
}
const light=name=>{const [r,g,b]=book[name].mean;return (.2126*r+.7152*g+.0722*b).toFixed(4)}
export const earthGLSL=`
 uniform mediump sampler2DArray earthC;
 uniform mediump sampler2DArray earthN;
 ${soils.map(([n],i)=>`#define L_${n.toUpperCase()} ${i}.`).join('\n')}
 const float soilSize[${soils.length}]=float[${soils.length}](${soils.map(s=>s[1].toFixed(2)).join()});
 const float soilLight[${soils.length}]=float[${soils.length}](${soils.map(s=>light(s[0])).join()});
 vec3 soilC,soilN;
 float soilR,soilW,soilFar;
 vec2 soilDx,soilDy;
 void soilStart(vec2 g,float range){
  soilC=soilN=vec3(0.);soilR=soilW=0.;
  soilDx=dFdx(g);soilDy=dFdy(g);
  // The derivative jumps where a tile's coordinates wrap.
  if(dot(soilDx,soilDx)+dot(soilDy,soilDy)>400.)soilDx=soilDy=vec2(0.);
  soilFar=smoothstep(9.,46.,range);
 }
 // Lay one soil down. Its bright, high grains come through the layer above
 // first, so borders follow stones and leaves instead of a soft gradient.
 void soil(float layer,vec2 g,float w,vec3 tint){
  if(w<.015)return;
  int i=int(layer);
  float s=1./soilSize[i];
  vec4 c=textureGrad(earthC,vec3(g*s,layer),soilDx*s,soilDy*s);
  vec2 n=textureGrad(earthN,vec3(g*s,layer),soilDx*s,soilDy*s).ra*2.-1.;
  if(soilFar>.01){
   // Break the repeat with a second, larger and turned copy further out.
   float t=.25*s;
   vec2 o=vec2(g.y,-g.x);
   vec4 far=textureGrad(earthC,vec3(o*t,layer),vec2(soilDx.y,-soilDx.x)*t,vec2(soilDy.y,-soilDy.x)*t);
   c=mix(c,far,.55*soilFar);
   n*=1.-.55*soilFar;
  }
  float high=dot(c.rgb,vec3(.2126,.7152,.0722))/soilLight[i];
  w*=mix(.12+high*high,1.,w*w);
  // Damp moss stays muted under the brighter fronds.
  if(layer==L_MOSS)tint*=vec3(.96,.91,1.24);
  soilC+=c.rgb*tint*w;
  soilN+=vec3(n.x,0.,n.y)*w;
  soilR+=c.a*w;
  soilW+=w;
 }
 // Steep faces take the same scan from the two sides.
 void face(float layer,vec3 q,vec3 way,float w,vec3 tint){
  if(w<.015)return;
  int i=int(layer);
  float s=1./soilSize[i];
  vec3 dx=dFdx(q),dy=dFdy(q);
  if(dot(dx,dx)+dot(dy,dy)>400.)dx=dy=vec3(0.);
  vec2 f=pow(abs(way.xz),vec2(3.));f/=f.x+f.y+.0001;
  vec4 c=vec4(0.);vec3 n=vec3(0.);
  if(f.x>.02){
   c+=f.x*textureGrad(earthC,vec3(q.zy*s,layer),dx.zy*s,dy.zy*s);
   vec2 a=textureGrad(earthN,vec3(q.zy*s,layer),dx.zy*s,dy.zy*s).ra*2.-1.;
   n+=f.x*vec3(0.,a.y,a.x);
  }
  if(f.y>.02){
   c+=f.y*textureGrad(earthC,vec3(q.xy*s,layer),dx.xy*s,dy.xy*s);
   vec2 a=textureGrad(earthN,vec3(q.xy*s,layer),dx.xy*s,dy.xy*s).ra*2.-1.;
   n+=f.y*vec3(a.x,a.y,0.);
  }
  float high=dot(c.rgb,vec3(.2126,.7152,.0722))/soilLight[i];
  w*=mix(.12+high*high,1.,w*w);
  soilC+=c.rgb*tint*w;soilN+=n*w*1.3;soilR+=c.a*w;soilW+=w;
 }
 void soilEnd(){
  float k=1./max(soilW,.001);
  soilC*=k;soilN*=k;soilR*=k;
 }
`
