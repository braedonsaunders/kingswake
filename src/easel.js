import * as T from 'three'
import {lightData} from './light.js'

// Pictures of single things for the menus, drawn by the game's own renderer
// so that they share its textures and programs, then copied to a plain
// canvas. The light is a studio's: the same at midnight as at noon.
let house
export const lend=renderer=>{house=renderer}
const studio=new Float32Array(lightData.length)
const put=(i,...v)=>studio.set(v,i*4)
{const l=Math.hypot(-.5,.72,.62);put(0,-.5/l,.72/l,.62/l,1)}
put(1,2.6,2.3,1.9,.25);put(2,.34,.42,.56,0);put(3,.92,.86,.76,0);put(4,.36,.29,.21,-1);put(5,.3,.3,.3,0)
const flat=new T.OrthographicCamera(-1,1,1,-1,0,1),geometry=new T.PlaneGeometry(2,2)
const develop=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{picture:{value:null},exposure:{value:1},upright:{value:0},dim:{value:0}},
 vertexShader:'varying vec2 at;uniform float upright;void main(){at=vec2(uv.x,mix(1.-uv.y,uv.y,upright));gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 at;uniform sampler2D picture;uniform float exposure,dim;
  vec3 curve(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){
   vec4 p=texture2D(picture,at);
   float a=clamp(p.a,0.,1.);
   vec3 c=curve(p.rgb/max(a,.001)*exposure*(1.-dim*smoothstep(.25,.95,length((at-vec2(.36,.52))*vec2(1.15,1.)))));
   c=mix(c*12.92,1.055*pow(c,vec3(1./2.4))-.055,vec3(greaterThan(c,vec3(.0031308))));
   gl_FragColor=vec4(c,a);
  }`})
const quad=new T.Mesh(geometry,develop);quad.frustumCulled=false

// Light a room as a studio is lit, for as long as it takes to draw it.
export function studioLight(draw){
 const kept=lightData.slice();lightData.set(studio);try{draw()}finally{lightData.set(kept)}
}
// A finished picture straight on to the screen, with its corners a little darker.
export function hang(r,texture,{exposure=.78,dim=0}={}){
 const u=develop.uniforms;u.picture.value=texture;u.exposure.value=exposure;u.upright.value=1;u.dim.value=dim
 r.setRenderTarget(null);r.clear();r.render(quad,flat);u.upright.value=u.dim.value=0
}

export function easel({exposure=.78}={}){
 const canvas=document.createElement('canvas'),page=canvas.getContext('2d')
 const scene=new T.Scene(),key=new T.DirectionalLight(0xfff0dc,3.1),rim=new T.DirectionalLight(0xb9d4ff,2.1)
 key.position.set(-5,7.2,6.2);rim.position.set(4,3,-5)
 scene.add(key,rim,new T.HemisphereLight(0xdfe8f6,0xb08a62,1.15))
 let rough,fine,bytes
 function size(w,h){
  if(canvas.width===w&&canvas.height===h&&rough)return
  rough?.dispose();fine?.dispose()
  canvas.width=w;canvas.height=h
  rough=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,samples:4});fine=new T.WebGLRenderTarget(w,h,{depthBuffer:false})
  bytes=new Uint8Array(w*h*4)
 }
 // Draw the scene through a camera at w by h, and hand back the canvas.
 function paint(camera,w,h){
  if(!house){house=new T.WebGLRenderer({antialias:false});house.autoClear=false}
  size(w,h)
  const r=house,kept=lightData.slice(),target=r.getRenderTarget(),clear=r.getClearColor(new T.Color()),alpha=r.getClearAlpha(),clip=r.localClippingEnabled
  lightData.set(studio);develop.uniforms.exposure.value=exposure
  r.setClearColor(0,0);r.setRenderTarget(rough);r.clear();r.render(scene,camera)
  develop.uniforms.picture.value=rough.texture
  r.setRenderTarget(fine);r.clear();r.render(quad,flat)
  r.readRenderTargetPixels(fine,0,0,w,h,bytes)
  r.setRenderTarget(target);r.setClearColor(clear,alpha);r.localClippingEnabled=clip;lightData.set(kept)
  page.putImageData(new ImageData(new Uint8ClampedArray(bytes.buffer),w,h),0,0)
  return canvas
 }
 return {canvas,scene,paint}
}
