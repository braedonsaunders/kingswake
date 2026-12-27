// Beyond the navigable water: a chain of skerries, two forested ridges,
// and the pale, broken skyline of the high country. Kept in world space
// for real parallax around the headlands and in the mirror.
import * as T from 'three'
import {seeded} from '../shared/rules.js'
import {airShader} from './atmosphere.js'

const {sin,cos,PI,abs,max,min,floor}=Math
const tau=PI*2
const {lerp,smoothstep}=T.MathUtils

// One material family keeps the tree line and the rock below it in the
// same air. Warm backscatter looking into the sun, blue in the lee, with
// bands of low cloud collecting between, rather than uniformly grey fog.
const varying=`
 varying vec3 point;
 varying vec3 face;
 varying vec2 st;
`
const hillsVertex=varying+`
 void main(){
  point=position;
  face=normal;
  st=uv;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(point,1.);
 }
`
const hillsFragment=varying+airShader+`
 uniform sampler2D pine;
 void main(){
  vec3 ray=point-cameraPosition;
  float distanceXZ=length(ray.xz);
  vec3 view=normalize(ray);
  float forward=pow(max(0.,dot(lightDir,view)),6.);
  float altitude=point.y;
  vec3 light=mix(vec3(.13,.26,.49),vec3(.81,1.,1.18),day);
  vec3 color;
  #ifdef FOREST
   vec4 crown=texture2D(pine,st);
   if(crown.a<.32)discard;
   vec3 albedo=vec3(.012,.044,.032)*(.31+1.5*crown.g)*face.y;
   float rim=pow(crown.r,2.)*(.32+.68*max(0.,dot(face.xz,lightDir.xz)));
   color=albedo*light*.65+vec3(.049,.081,.028)*radiance*rim;
  #else
   vec3 n=normalize(face);
   vec3 w=n*n;
   vec3 p=point*.042;
   p.y+=.21*p.x-.23*p.z;
   vec4 stone=texture2D(turbulence,p.zy)*w.x+
              texture2D(turbulence,p.xz)*w.y+texture2D(turbulence,p.xy)*w.z;
   float grain=texture2D(turbulence,st*3.2).g;
   float vein=stone.g+.18*grain-.6;
   // Broken, glaciated steps. Pale tilted seams on exposed faces.
   float granite=smoothstep(.16,.75,1.-n.y+vein*.91+stone.b*.18);
   float grove=1.-smoothstep(24.,59.,altitude+vein*20.);
   float moss=grove*(1.-granite)*smoothstep(-.25,.96,altitude+vein);
   vec3 stoneColor=mix(vec3(.054,.071,.093),vec3(.29,.274,.26),stone.r+.5*vein);
   stoneColor*=.81+.19*smoothstep(.13,.18,abs(vein))+.15*grain;
   vec3 green=mix(vec3(.022,.055,.043),vec3(.074,.106,.05),stone.b);
   vec3 rock=mix(stoneColor,green,moss);
   float pale=smoothstep(61.,94.,altitude+stone.b*12.+vein*25.)*
              smoothstep(.28,.76,n.y+vein*.54);
   rock=mix(rock,vec3(.52,.61,.69),pale);
   float sun=clamp(dot(lightDir,n)+vein*.65,0.,1.);
   color=rock*(light*(.26+.21*n.y)+radiance*sun*.72)*(.65+.7*stone.g);
   color*=mix(.31,1.,smoothstep(-.15,1.32,altitude+vein*.4));
  #endif
  // Depth cue at distance, but keep enough contrast to read the lit
  // ridgelines. The mist is denser in ravines than on the bare summits.
  float bank=texture2D(turbulence,point.xz*.006-vec2(.001,.00015)*drift).r;
  float thickness=(1.-smoothstep(2.,34.,altitude+bank*11.))*smoothstep(.32,.7,bank);
  vec3 haze=mix(vec3(.022,.056,.117),vec3(.219,.365,.523),day);
  haze=mix(haze,horizon,.05+.26*smoothstep(128.,392.,distanceXZ));
  haze+=radiance*forward*vec3(.31,.293,.285);
  haze=mix(haze,air,thickness*.33);
  float range=max(0.,distanceXZ-12.-altitude*.74);
  float extinction=range*(.00195+cloudiness*.0016+.000006*range+.006*thickness);
  color=mix(color,haze,1.-exp(-extinction));
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  if(submerged>.5)gl_FragColor.rgb=air;
  #include <colorspace_fragment>
 }
`

// Paint several different spires on a single small texture. A twig's
// brightness stores its exposure, allowing the edge colour to change as
// the sun moves. The atlas is only used beyond the playable shoreline.
function pineAtlas(){
 const canvas=document.createElement('canvas')
 canvas.width=512;canvas.height=256
 const ink=canvas.getContext('2d'),rng=seeded(5057)
 ink.lineCap='round'
 function stroke(x,y,a,b,width,intensity){
  ink.strokeStyle='rgb('+intensity+','+intensity+',0)'
  ink.lineWidth=width
  ink.beginPath();ink.moveTo(x,y);ink.lineTo(a,b);ink.stroke()
 }
 for(let tree=0;tree<4;tree++){
  ink.setTransform(1,0,0,1,64+128*tree,0)
  const lean=18*rng()-9,base=229-tree*14
  const spine=y=>lean*(1-y/256)+1.5*sin(y*.057)
  for(let h=7;h<256;h+=4)stroke(spine(h),h,spine(h+4),h+4,1+h*.015,38)
  for(let i=0;i<113;i++){
   const t=i/113,y=base*(1-t)+8,side=i%2?1:-1
   const len=(.4+rng()*.6)*46*(1-.88*t*t)
   const rise=len*(rng()*.74-.36-.48*t)
   const x=spine(y)
   stroke(x,y,x+len*side,y+rise,1+2*(1-t),61)
   for(let j=0;j<22;j++){
    const f=j/22,w=(.42+rng()*.57)*(1-f*.7)*(1-.79*t)
    const px=x+f*len*side,py=y+rise*f
    const shade=45+t*69+f*78+rng()*61
    stroke(px,py,px+side*w*15,py+w*(rng()*34-21),1+w*4,shade)
   }
  }
 }
 const map=new T.CanvasTexture(canvas)
 map.magFilter=T.LinearFilter
 return map
}

// Keep each complete ring to one draw. A sky-facing or survey camera often
// sees no part of it. The double index wraps a visible arc across north
// without a second draw or a buffer upload. Test the mirrored camera too.
function sectorCulling(mesh,sectors){
 const geo=mesh.geometry,positions=geo.attributes.position
 const n=sectors.length,point=new T.Vector3()
 const bounds=[],offsets=[0],faces=[]
 for(const indices of sectors){
  const box=new T.Box3()
  for(const i of indices){
   box.expandByPoint(point.fromBufferAttribute(positions,i))
   faces.push(i)
  }
  bounds.push(box)
  offsets.push(faces.length)
 }
 const circumference=faces.length
 geo.setIndex(faces.concat(faces))
 const frustum=new T.Frustum(),matrix=new T.Matrix4(),seen=new Uint8Array(n)
 mesh.onBeforeRender=(_renderer,_scene,camera)=>{
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  let start=0,end=0,gap=0,longest=0
  for(let i=0;i<n;i++)seen[i]=frustum.intersectsBox(bounds[i])
  for(let i=0;i<n*2;i++){
   gap=seen[i%n]?0:gap+1
   if(gap>longest){
    longest=gap
    start=offsets[(i+1)%n]
    end=offsets[(i+1-gap)%n]
   }
  }
  geo.setDrawRange(start,longest>=n?0:end-start+(end<=start?circumference:0))
 }
}

export function distantShore(scene,uniforms,quality){
 const rng=seeded(169),table=Array.from({length:4096},()=>rng()*2-1)
 const sectors=()=>Array.from({length:32},()=>[])
 const forest=[],tones=[],uv=[],crowns=sectors()
 function plant(x,y,z,angle,h,index){
  const w=h*(.145+.14*rng()),twist=angle+rng()*.64-.32
  const dx=cos(twist)*w,dz=sin(twist)*w
  const k=forest.length/3,base=floor(rng()*4)*.25
  const shade=.54+.78*rng()
  for(let i=0;i<4;i++){
   const side=i%2?1:-1,top=i>>1
   forest.push(x+side*dx,y+h*(top-.18),z+side*dz)
   uv.push(base+(i%2)*.25,top)
   tones.push(.8*side*cos(twist)-.5*sin(angle),shade*(.45+.55*top),.8*side*sin(twist)+.5*cos(angle))
  }
  index.push(k,k+1,k+2,k+1,k+3,k+2)
 }
 const rock=[],coords=[],faces=sectors()
 // Each loop closes exactly. Erode the ridge with harmonics at several
 // scales, carrying the shape of each buttress down to its foot.
 function ridge(layer,radius,width,mean,relief){
  // Preserve the angular resolution of the high ridgeline. Its rear
  // slopes are veiled in haze, so they need very few depth samples.
  const count=quality==='low'?384:quality==='high'?768:640
  const rows=quality==='low'?6:quality==='high'?11:layer<2?9:7
  const start=rock.length/3
  function noise(u,period,salt){
   const n=u*period,i=floor(n),a=(i%period+period)%period
   return lerp(table[salt+a],table[salt+(a+1)%period],smoothstep(n-i,0,1))
  }
  const offset=layer*.158
  for(let j=0;j<=rows;j++){
   const t=j/rows
   for(let i=0;i<count;i++){
    const u=i/count,a=u*tau,phi=u+offset
    const crag=phi+.014*t+.004*noise(phi+t*.037,21,78)
    const mass=noise(phi,8,224)+.67*noise(phi,15,16)+.33*noise(crag,33,121)
    const teeth=.217*noise(crag,79,377)+.108*noise(crag,188,720)+.058*noise(crag,380,1243)
    const spurs=.25*noise(crag+.062*t,15,110)+.28*teeth+.035*noise(crag-.043*t,73,240)
    const peak=mean+relief*(mass+teeth)
    // A gap behind North Landing keeps the gables readable from spawn.
    const pass=1-(.78-.08*layer)*(1-smoothstep(abs(sin(a)),.09,.31))*max(0,cos(a))
    const slope=layer===0?sin(t*PI):1-(1-t)**1.45
    const dist=radius+width*(t+spurs)
    const x=sin(a)*dist,z=-cos(a)*dist
    const flicker=noise(phi+.025*t,52,171)+.48*noise(phi-.11*t,116,1627)
    const ridgeRock=flicker*relief*.18+.06*relief*noise(crag+.1*t,347,2048)
    const y=-3+(max(layer===0?-1:4,peak)*slope+ridgeRock*smoothstep(t,0,.31))*pass
    rock.push(x,y,z)
    coords.push((x+.5*z)*.037,(y-.36*x+.72*z)*.037)
    const k=start+j*count+i,l=start+j*count+(i+1)%count
    const sector=floor(u*faces.length)
    if(j<rows)faces[sector].push(k,l,k+count,l,l+count,k+count)
    if(layer>1||y<.35||j===rows&&layer===0)continue
    const visible=layer===0?1.3:1.1
    const chances=quality==='low'?.82:1
    if(rng()>visible*chances*(.74+.35*flicker))continue
    const h=(layer===0?4.4:5.9)*(.55+rng()*.75)*min(1,.56+y*.21)
    plant(x,y,z,a,h,crowns[sector])
   }
  }
 }
 ridge(0,110,24,5,8)
 ridge(1,151,43,18,14)
 ridge(2,214,58,40,26)
 ridge(3,296,75,88,59)
 const stone=new T.BufferGeometry()
 stone.setAttribute('position',new T.Float32BufferAttribute(rock,3))
 stone.setAttribute('uv',new T.Float32BufferAttribute(coords,2))
 stone.setIndex(faces.flat())
 stone.computeVertexNormals()
 const needles=new T.BufferGeometry()
 needles.setAttribute('position',new T.Float32BufferAttribute(forest,3))
 needles.setAttribute('normal',new T.Float32BufferAttribute(tones,3))
 needles.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 for(const geo of [stone,needles]){
  const trees=geo===needles
  const material=new T.ShaderMaterial({
   name:trees?'Treeline':'Uplands',side:T.DoubleSide,
   uniforms:trees?{...uniforms,pine:{value:pineAtlas()}}:uniforms,
   defines:trees?{FOREST:1}:{},vertexShader:hillsVertex,fragmentShader:hillsFragment
  })
  const mesh=new T.Mesh(geo,material)
  mesh.renderOrder=trees?3:2
  sectorCulling(mesh,trees?crowns:faces)
  scene.add(mesh)
 }
}

// Long, low streamers of lake fog. Their roots are fixed to the world,
// with a small crosswind and turbulence at two scales. Outlying banks are
// wider than the streaks in the narrows. Fade when inside one or overhead.
export function lakeMist(scene,uniforms,quality){
 const rng=seeded(450),positions=[],uv=[],shape=[],indices=[]
 function wisp(x,y,z,width,height,density){
  const i=positions.length/3,seed=rng()
  for(let j=0;j<4;j++){
   positions.push(x,y,z)
   uv.push(j%2,j>>1)
   shape.push(width,height,density,seed)
  }
  indices.push(i,i+1,i+2,i+1,i+3,i+2)
 }
 for(let i=0;i<52;i++){
  const a=i*2.4,r=84+rng()*83
  wisp(sin(a)*r,2+rng()*8,cos(a)*r,38+rng()*60,7+rng()*11,.39+rng()*.29)
 }
 for(let i=0;i<57;i++){
  const a=i*2.4,r=52+rng()*26
  wisp(sin(a)*r,.52+rng()*1.77,cos(a)*r,15+rng()*32,2+rng()*5,.28+rng()*.26)
 }
 for(let i=0;i<(quality==='low'?16:30);i++){
  const x=(rng()-.5)*76,z=i%2?8.2+rng()*2.8:-11-rng()*10
  wisp(x,.42+rng()*.96,z,9+rng()*17,1.2+rng()*2.79,.26+rng()*.23)
 }
 wisp(-2,.45,7,19,1.95,.21)
 wisp(-12,1.24,6.9,24,3.1,.32)
 wisp(16,.99,8,24,2.86,.28)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.setAttribute('shape',new T.Float32BufferAttribute(shape,4))
 geo.setIndex(indices)
 const pass=`
  varying vec2 st;
  varying vec3 ray;
  varying vec4 fogShape;
 `
 const mist=new T.Mesh(geo,new T.ShaderMaterial({
  name:'Drifting mist',uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
  forceSinglePass:true,
  vertexShader:airShader+pass+`
   attribute vec4 shape;
   void main(){
    st=uv;
    fogShape=shape;
    vec3 world=position;
    world.x+=sin(6.28*shape.w+drift*.075)*shape.x*.17;
    world.y+=cos(11.*shape.w+drift*.099)*shape.y*.073;
    vec2 toEye=cameraPosition.xz-world.xz;
    float near=length(toEye);
    vec2 side=vec2(toEye.y,-toEye.x)/max(.01,near);
    world.xz+=side*(uv.x-.5)*shape.x;
    world.y+=(uv.y-.5)*shape.y;
    ray=world-cameraPosition;
    fogShape.z*=smoothstep(.23,.63,near/shape.x);
    fogShape.z*=mix(.123,.43,smoothstep(35.,109.,length(position.xz)));
    gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
   }
  `,
  fragmentShader:airShader+pass+`
   void main(){
    vec3 d=normalize(ray);
    vec2 uv=st*vec2(.52,.19)+fogShape.ww;
    vec4 bank=texture2D(turbulence,uv-vec2(.004,0.)*drift);
    float shreds=texture2D(turbulence,uv*1.9+vec2(.0043,.001)*drift).g;
    float height=st.y+(bank.b-.5)*.43;
    vec2 q=2.*vec2(st.x,height)-1.;
    float veil=max(0.,1.-dot(q,q));
    float density=smoothstep(.27,.78,.82*bank.r+.18*shreds);
    float glancing=pow(max(0.,dot(d,lightDir)),5.);
    vec3 color=mix(vec3(.045,.1,.176),vec3(.58,.672,.793),day);
    color+=radiance*(.035+.37*glancing);
    float alpha=veil*veil*density*fogShape.z;
    alpha*=(.46+.63*gold+.29*(1.-day))*(1.-smoothstep(.22,.73,abs(d.y)));
    alpha*=smoothstep(.0,.16,st.y)*(1.-smoothstep(.84,1.,st.y));
    gl_FragColor=vec4(color,alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }
  `
 }))
 mist.name='Lake mist'
 mist.frustumCulled=false
 mist.renderOrder=-4
 scene.add(mist)
 return mist
}
