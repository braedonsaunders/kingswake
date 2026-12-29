import * as T from 'three'
import {bearingIce} from '../shared/ice.js'
import {kettles,sectionAt,ledges,shelves,bowls} from '../shared/chaudiere.js'
import {streetRandom} from '../shared/streets.js'
import {rockMaterial,weathered} from './wildRocks.js'
import {foamGLSL} from './foliage.js'

const {sin,cos,abs,min,max,exp,SQRT1_2:k}=Math
const smooth=(lo,hi,x)=>T.MathUtils.smoothstep(x,lo,hi)
const offset=(u,v,h)=>[(v-u)*k,h,(u+v)*k]
// One tongue of fast water, with short steep drops at the shoulders, a
// standing wave below each, and a long run of bubbles on the downstream side.
function surge(u,v,mid){
 let height=0,white=0
 for(const [at,f,h] of ledges){
  const n=u-at+.39*sin(v*1.46+at)+.18*sin(v*3.3)+.34*(v-mid)*f
  if(n< -12||n>17)continue
  const side=smooth(-1.4+sin(at),4.1+sin(at*.14),(v-mid)*f)
  const head=h*(.13+.87*side)*(.88+.13*cos(at+.75*v))
  height+=head*(exp(-.082*n*n)*(1-smooth(-.54,1.21,n))+.32*exp(-.83*(n-2.12)**2)+.15*exp(-.57*(n-4.75)**2))
  white=max(white,(.38+.41*side)*smooth(-1.68,.49,n)*(1-smooth(1,12+3*sin(at),n)))
 }
 return [height,white]
}

const waterVertex=`
 uniform float time;
 attribute vec3 rush;
 varying vec2 place;
 varying vec3 rapids;
 varying vec3 eye;
 void main(){
  place=uv;rapids=rush;
  vec3 p=position;
  float phase=uv.x*3.91+sin(uv.y*2.37)-time*9.817477;
  p.y+=rush.z*(.041+.116*rush.y)*(.57*sin(phase)+.35*sin(phase*1.5+uv.y*5.)+.22*sin(uv.x*13.3+uv.y-time*24.543693));
  vec4 mv=modelViewMatrix*vec4(p,1.);
  eye=-mv.xyz;
  gl_Position=projectionMatrix*mv;
 }
`
const waterFragment=foamGLSL+`
 uniform float time,day,storm;
 uniform vec3 air,lightDir;
 uniform sampler2D turbulence;
 varying vec2 place;
 varying vec3 rapids;
 varying vec3 eye;
 void main(){
  vec2 uv=place*vec2(.57,1.03);
  vec2 warp=texture2D(turbulence,uv*.128-vec2(time*.1640625,0.)).rg-.5;
  vec2 eddy=texture2D(turbulence,uv*.35+warp*.26-vec2(time*.46875,0.)).rg-.5;
  float ribbons=texture2D(turbulence,uv*vec2(.084,.61)+warp*.28-vec2(time*.109375,0.)).b;
  float amount=rapids.y*(.66+.53*ribbons)+warp.x*.92+eddy.y*.76;
  float bubbles=suds(uv+warp*.67+eddy*.25,vec2(-time*.375,0.),amount);
  float froth=clamp(.65*bubbles+.54*smoothstep(.37,1.28,amount),0.,1.);
  vec3 normal=normalize(cross(dFdx(-eye),dFdy(-eye)));
  if(dot(eye,normal)<0.)normal=-normal;
  normal=normalize(normal+vec3(warp.x+eddy.x,eddy.y,warp.y)*.56);
  vec3 light=mat3(viewMatrix)*lightDir;
  float shine=pow(clamp(dot(reflect(-normalize(eye),normal),light),0.,1.),42.);
  float fresnel=pow(1.-max(0.,dot(normalize(eye),normal)),3.);
  vec3 water=mix(vec3(.016,.069,.06),vec3(.095,.262,.237),clamp(.85*amount+warp.y,0.,1.));
  water+=vec3(.39,.55,.7)*fresnel+vec3(.7)*shine;
  vec3 foam=vec3(.77,.89,.91)*(.88+.2*dot(normal,light)+eddy.x*.39);
  vec3 col=mix(water,foam,froth)*mix(vec3(.066,.107,.173),vec3(1.),day)*(1.-.36*storm);
  col=mix(col,air,smoothstep(140.,690.,length(eye)));
  float alpha=rapids.z*clamp(.36+froth*.72+rapids.x*1.65,.0,1.);
  if(alpha<.025)discard;
  gl_FragColor=vec4(col,alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
 }
`

function flow(group,uniforms,low){
 const n=low?180:360,m=low?30:64,xyz=[],attr=[],uv=[],index=[]
 for(let i=0;i<=n;i++){
  const u=i/n*120-60,{lo,hi,mid}=sectionAt(u)
  for(let j=0;j<=m;j++){
   const v=lo+(hi-lo)*j/m
   const [h,w]=surge(u,v,mid)
   const edge=smooth(0,1.12,min(hi-v,v-lo))*smooth(0,12,60-abs(u))
   xyz.push(...offset(u,v,.047+edge*h))
   attr.push(h,w,edge);uv.push(u,v-mid*.84)
   if(i&&j){
    const a=i*(m+1)+j,b=a-m-1
    index.push(b-1,a-1,b,a-1,a,b)
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,array,size] of [['position',xyz,3],['rush',attr,3],['uv',uv,2]])g.setAttribute(name,new T.Float32BufferAttribute(array,size))
 g.setIndex(index)
 const water=new T.Mesh(g,new T.ShaderMaterial({uniforms,transparent:true,side:T.DoubleSide,forceSinglePass:true,depthWrite:false,vertexShader:waterVertex,fragmentShader:waterFragment}))
 water.renderOrder=-9;water.name='Chaudière • standing waves';group.add(water)
}
// Droplets leave the foot of a ledge in the direction of the fall, slow,
// and land in the boil. Their size and brightness die away with distance.
function spray(group,uniforms,rnd){
 const xyz=[],launch=[]
 for(const [u,f,h] of ledges){
  const {lo,mid,hi}=sectionAt(u)
  for(let i=0;i<95;i++){
   const v=mid+f*(1.65+rnd()*(abs((f<0?lo:hi)-mid)-2.1))
   xyz.push(...offset(u+1.3-.34*(v-mid)*f+rnd()*1.2,v,.165))
   launch.push(rnd(),h*(.35+.9*rnd()),rnd())
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 g.setAttribute('launch',new T.Float32BufferAttribute(launch,3))
 const drops=new T.Points(g,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   uniform float time;
   attribute vec3 launch;
   varying float fade;
   void main(){
    float t=fract(time*(1.25+floor(launch.x*48.)/64.)+launch.z);
    vec3 p=position+vec3(-1.5+launch.x,0.,.55+launch.x)*t;
    p.y+=launch.y*2.78*t*(1.-t);
    vec4 mv=modelViewMatrix*vec4(p,1.);
    fade=sin(t*3.14159)*(1.-smoothstep(35.,115.,-mv.z));
    gl_PointSize=clamp((18.+130.*launch.z*launch.z)*fade/max(.75,-mv.z),1.,35.);
    gl_Position=projectionMatrix*mv;
   }`,
  fragmentShader:`
   varying float fade;
   uniform float day;
   void main(){
    float a=1.-smoothstep(.02,.5,length(gl_PointCoord-.5));
    gl_FragColor=vec4(vec3(.83,.92,.97)*(.06+.94*day),a*fade*.48);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 }))
 drops.renderOrder=-8;group.add(drops)
}

function potholes(group,sea){
 const sheen=new T.ShaderMaterial({
  uniforms:{time:sea.time,day:sea.day,turbulence:sea.turbulence,sky:sea.horizon},
  vertexShader:`varying vec2 p;
   void main(){p=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`
   varying vec2 p;
   uniform sampler2D turbulence;
   uniform vec3 sky;
   uniform float day,time;
   void main(){
    float r=length(p);
    float waves=texture2D(turbulence,p*.5+time*vec2(.01953125,-.0234375)).r-.5;
    vec2 n=texture2D(turbulence,p*1.8+waves*.07-time*vec2(.0625,.0234375)).gb-.5;
    float glint=smoothstep(.24,.57,n.y-.41*n.x+waves*.5);
    float edge=1.-smoothstep(.37,.52,r);
    vec3 pool=vec3(.018,.052,.044)*(.6+waves)*(.17+day);
    gl_FragColor=vec4((pool+sky*(.053+.022*n.x+.14*glint+.074*waves))*(.27+.73*edge),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 // A polished hollow in a broken slab, with a dark pool just below the lip.
 const xyz=[],col=[],indices=[],n=36
 for(const {u,v,r,h} of bowls){
  const profile=[[.001,-.62],[.32,-.57],[.37,-.21],[.39,-.062],[.43,-.017],[.57,0],[.75,-.08],[.96,-.43],[1.05,-1.9]]
  for(const [j,[radius,d]] of profile.entries())for(let i=0;i<n;i++){
   const a=i*Math.PI*2/n,t=smooth(.35,.92,radius)
   const size=radius*r*(1+t*(.09*sin(3*a)+.07*cos(5*a)+.06*sin(8*a)))
   const index=xyz.length/3,dx=sin(a)*size,dz=cos(a)*size
   xyz.push(...offset(u+dx,v+dz,h+d+t*(.115*sin(4*a)+.13*dz)))
   const tone=.34+smooth(.2,.49,radius)*.56
   col.push(tone,tone,tone)
   if(j){
    const next=i===n-1?index+1-n:index+1
    indices.push(index-n,next,index,index-n,next-n,next)
   }
  }
  const pool=new T.Mesh(new T.CircleGeometry(r*.378,n),sheen)
  pool.position.set(...offset(u,v,h-.143));pool.rotation.set(-Math.PI/2,0,u);group.add(pool)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3))
 g.setIndex(indices);g.computeVertexNormals()
 const rock=new T.InstancedMesh(g,rockMaterial(),1)
 rock.receiveShadow=true
 group.add(rock)
}

function rocks(group,rnd,sea){
 potholes(group,sea)
 const g=weathered(973,false,6)
 const ledge=new T.InstancedMesh(g,rockMaterial(),shelves.length)
 const o=new T.Object3D(),tone=new T.Color()
 for(const [i,{u,v,r,h}] of shelves.entries()){
  o.position.set(...offset(u,v,-.25))
  o.rotation.set(.15*rnd()-.08,Math.PI*.25+.16*rnd(),.17*rnd()-.09)
  o.scale.set(r*1.35,h+.25,r);o.updateMatrix()
  ledge.setMatrixAt(i,o.matrix);ledge.setColorAt(i,tone.setScalar(.48+.34*rnd()))
 }
 ledge.receiveShadow=true;group.add(ledge)
}

export function cascade(scene,chart,quality,sea){
 const {x,z}=kettles
 let group,water
 return camera=>{
  const dx=camera.position.x-x,dz=camera.position.z-z
  if(dx*dx+dz*dz>700*700){if(group)group.visible=false;return}
  if(!group){
   const rnd=streetRandom(8723)
   group=new T.Group();group.position.set(x,0,z);group.name='Chaudière Rapids'
   rocks(group,rnd,sea)
   water=new T.Group();group.add(water)
   const {time,day,storm,air,lightDir,turbulence,foamMap}=sea
   const uniforms={time,day,storm,air,lightDir,turbulence,foamMap}
   flow(water,uniforms,quality==='low')
   if(quality!=='low')spray(water,uniforms,rnd)
   scene.add(group)
  }
  group.visible=true
  water.visible=!bearingIce(chart,x,z)
 }
}
