import * as T from 'three'
import {echoUniforms,lightUniforms} from './light.js'
import {lampSight} from './flames.js'
import {sway,swayed} from '../shared/fog.js'

// Depth values below this belong to the player's own hands. They are drawn
// into the same image through a sliver of the depth range, so they take the
// same light, exposure and antialiasing as the world without ever touching it.
const HAND=.02

// Things that carry their own pixels along. The resolve follows each box from
// where it stood last frame, so a ship under way or a passer-by keeps the
// detail that builds up over time, just like the ground does.
const carried=new Set(),most=9
// How far night drops have opened the eye, from 0 to 1.
export const owl={value:0}
export function carry(object,x,y,z,low=0){
 carried.add({object,half:new T.Vector3(x,(y-low)/2,z),mid:(y+low)/2,was:new T.Matrix4(),seen:-1})
 return object
}
// A crowd is too many for boxes. Whoever walks says where they are and how far
// they came since the last frame; it is painted small, as a map of what moved.
const PACE=8,crowdRoom=128,paces=new Float32Array(crowdRoom*PACE);let pacing=0
const strides=Array.from({length:crowdRoom},()=>({x:0,y:0,z:0,dx:0,dy:0,dz:0,tall:0,wide:0,far:0}))
export function pace(x,y,z,dx,dy,dz,tall=1.9,wide=.55){
 if(pacing>=crowdRoom||dx*dx+dy*dy+dz*dz>1)return
 const s=strides[pacing++];s.x=x;s.y=y;s.z=z;s.dx=dx;s.dy=dy;s.dz=dz;s.tall=tall;s.wide=wide
}
// Three walks every hidden branch during scene.updateMatrixWorld; skip them.
const baseUpdateWorld=T.Object3D.prototype.updateMatrixWorld
function updateVisibleWorld(obj,force){
 if(!obj.visible)return
 if(obj.updateMatrixWorld!==baseUpdateWorld){obj.updateMatrixWorld(force);return}
 if(obj.matrixAutoUpdate)obj.updateMatrix()
 if(obj.matrixWorldNeedsUpdate||force){
  if(obj.parent===null)obj.matrixWorld.copy(obj.matrix)
  else obj.matrixWorld.multiplyMatrices(obj.parent.matrixWorld,obj.matrix)
  obj.matrixWorldNeedsUpdate=false;force=true
 }
 const ch=obj.children
 for(let i=0,l=ch.length;i<l;i++){
  const c=ch[i]
  if(c.matrixWorldAutoUpdate===true||force===true)updateVisibleWorld(c,force)
 }
}
function matrixMoved(a,b){
 for(let i=0;i<16;i++)if(Math.abs(a[i]-b[i])>1e-5)return true
 return false
}

// Scene-linear colour through the last pass:
//  world + hands -> depth pyramid -> contact shade, lit air -> combine
//  -> temporal resolve at screen size -> bloom, exposure -> grade
// The world draws at a fraction of the screen and the resolve accumulates it
// back to full detail over a few frames.
export function optics(renderer,camera,weather,quality){
 const gl=renderer.getContext()
 function drawHold(hold){
  if(!hold)return
  if(hold.prepare){
   renderer.compileAsync(hold.prepare,hold.camera,hold.scene).catch(e=>console.warn('Swim shader',e))
   hold.prepare=null
  }
  const due=renderer.shadowMap.needsUpdate
  renderer.shadowMap.needsUpdate=false
  gl.depthRange(0,HAND)
  try{renderer.render(hold.scene,hold.camera)}
  finally{gl.depthRange(0,1);renderer.shadowMap.needsUpdate=due}
 }
 if(!renderer.extensions.has('EXT_color_buffer_float')||!weather){
  return (scene,scale,dt,hold)=>{renderer.clear();renderer.render(scene,camera);drawHold(hold)}
 }
 const low=quality==='low',high=quality==='high'
 const buffer=(o={})=>new T.WebGLRenderTarget(1,1,{depthBuffer:false,type:T.HalfFloatType,...o})
 const packed={type:T.UnsignedInt101111Type,format:T.RGBFormat}
 const single={type:T.FloatType,format:T.RedFormat,minFilter:T.NearestFilter,magFilter:T.NearestFilter}
 const world=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)}))
 const drifts=buffer({minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const lin=buffer(single),shade=[0,1].map(()=>buffer({type:T.UnsignedByteType,format:T.RedFormat}))
 const air=[0,1].map(()=>buffer()),mixed=buffer(),past=[0,1].map(()=>buffer())
 const levels=low?3:6,glow=Array.from({length:levels},()=>buffer(packed)),haze=Array.from({length:levels-1},()=>buffer(packed))
 const meter=[0,1].map(()=>new T.WebGLRenderTarget(1,1,{...single,depthBuffer:false}))
 const quad=new T.Mesh(new T.PlaneGeometry(2,2))
 quad.frustumCulled=false
 const flat=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const size=new T.Vector2(),vec=new T.Vector3()
 const v2=()=>({value:new T.Vector2()}),m4=()=>({value:new T.Matrix4()}),tex=()=>({value:null})
 const u={
  ...lightUniforms(),
  clearDay:weather.clearDay||{value:0},visibility:weather.visibility||{value:0},
  submerged:weather.submerged,turbulence:weather.turbulence,drift:weather.drift,lightDir:weather.lightDir,
  day:weather.day,gold:weather.gold,radiance:weather.radiance,wall:weather.wall||{value:new T.Vector4()},wander:weather.wander||{value:0},dusk:weather.dusk||{value:0},wallTint:{value:new T.Color()},
  waterFrame:{value:new T.Matrix3()},waterEye:{value:new T.Vector3()},eyeAt:{value:new T.Vector3()},
  image:tex(),zbuffer:tex(),lin:tex(),source:tex(),shade:tex(),air:tex(),history:tex(),bloom:tex(),meter:tex(),
  clip:v2(),inverse:v2(),handInverse:v2(),handClip:v2(),texel:v2(),screen:v2(),jitter:v2(),
  carriers:{value:0},toBox:{value:Array.from({length:most},()=>new T.Matrix4())},boxWas:{value:Array.from({length:most},()=>new T.Matrix4())},unproject:m4(),
  walked:tex(),walking:{value:0},zwas:tex(),clipNow:m4(),clipWas:m4(),
  disk:{value:new T.Vector3()},reproject:m4(),handFrom:m4(),sunFrom:m4(),viewTo:{value:new T.Matrix3()},
  fresh:{value:1},owl:{value:0},dt:{value:.016},px:v2(),spread:{value:1},hdr:{value:1},shadows:{value:low?0:1}
 }
 const pass=(fragment,defines={})=>new T.ShaderMaterial({
  depthWrite:false,depthTest:false,toneMapped:false,uniforms:u,defines,
  vertexShader:'varying vec2 st;void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
   varying vec2 st;
   uniform vec2 clip,inverse,handInverse,handClip,texel,screen,jitter,px;
   uniform float day,gold,dt,clearDay;
   uniform vec3 radiance;
   uniform highp sampler2D zbuffer,lin;
   ${T.ShaderChunk.lights_pars_begin.slice(0,T.ShaderChunk.lights_pars_begin.indexOf('uniform bool receiveShadow'))}
   #define HAND ${HAND}
   float kwLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
   // Positive metres for the world, negative units for the hands.
   float viewZ(float z){
    return z<HAND?-handClip.x*handClip.y/(handClip.y-z/HAND*(handClip.y-handClip.x)):clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
   }
   vec3 eye(vec2 uv,float z){return vec3((uv*2.-1.)*(z<0.?handInverse:inverse),-1.)*abs(z);}
  `+fragment
 })

 const depth=pass(`void main(){gl_FragColor=vec4(viewZ(texture2D(zbuffer,st).r));}`)

 // Horizon search along slices of the hemisphere. Reading the half-size
 // linear depth keeps the footprint coherent. Noise turns with the frame and
 // the temporal resolve averages it away.
 const contact=pass(`
  uniform mat3 viewTo;
  vec3 at(vec2 uv,float hand){
   float z=texture2D(lin,uv).r;
   if(z*hand<0.)z=hand*1e4;
   return eye(uv,z);
  }
  void main(){
   float z=texture2D(lin,st).r;
   if(z>110.){gl_FragColor=vec4(1.);return;}
   float hand=z<0.?-1.:1.;
   vec3 p=eye(st,z);
   vec2 e=vec2(px.x,0.),f=vec2(0.,px.y);
   vec3 r=at(st+e,hand)-p,l=p-at(st-e,hand),t=at(st+f,hand)-p,b=p-at(st-f,hand);
   vec3 n=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(t.z)<abs(b.z)?t:b));
   vec3 v=normalize(-p);
   // At our feet the first few centimetres matter most. Keep the narrower
   // search on the ground so a passing figure doesn't get a dark rim.
   float ground=z>0.?clearDay*smoothstep(.32,.84,(viewTo*n).y)*(1.-smoothstep(5.,17.,z)):0.;
   p+=n*mix(.004,.0026,ground)*abs(z);
   float radius=hand<0.?.11:mix(.55,2.4,smoothstep(2.,40.,z));
   radius=mix(radius,.38,ground);
   vec2 reach=radius/(abs(z)*2.*(hand<0.?handInverse:inverse));
   reach*=min(1.,.24/max(reach.x,reach.y));
   float turn=kwDither(gl_FragCoord.xy),push=fract(turn*7.77+.37);
   float open=0.;
   for(int s=0;s<SLICES;s++){
    float a=(float(s)+turn)*3.14159265/float(SLICES);
    vec2 d=vec2(cos(a),sin(a));
    vec3 dir=vec3(d,0.),ortho=dir-dot(dir,v)*v,axis=normalize(cross(ortho,v));
    vec3 proj=n-axis*dot(n,axis);
    float len=length(proj),side=sign(dot(ortho,proj));
    float cosN=clamp(dot(proj,v)/max(len,1e-4),-1.,1.),tilt=side*acos(cosN);
    float h0=cos(tilt-1.5708),h1=cos(tilt+1.5708);
    for(int j=0;j<STEPS;j++){
     float q=(float(j)+push)/float(STEPS);
     vec2 o=d*reach*(q*q)+d*px*1.2;
     vec3 a1=at(st+o,hand)-p,b1=at(st-o,hand)-p;
     float la=length(a1),lb=length(b1);
     h1=max(h1,mix(cos(tilt+1.5708),dot(a1,v)/max(la,1e-4),1.-smoothstep(.35,1.,la/radius)));
     h0=max(h0,mix(cos(tilt-1.5708),dot(b1,v)/max(lb,1e-4),1.-smoothstep(.35,1.,lb/radius)));
    }
    float g0=-acos(clamp(h0,-1.,1.)),g1=acos(clamp(h1,-1.,1.));
    g0=tilt+max(g0-tilt,-1.5708);g1=tilt+min(g1-tilt,1.5708);
    float s1=sin(tilt);
    open+=len*.25*((cosN+2.*g0*s1-cos(2.*g0-tilt))+(cosN+2.*g1*s1-cos(2.*g1-tilt)));
   }
   open=clamp(open/float(SLICES),0.,1.);
   // Give partial cover more weight without crushing a deep crease.
   open=pow(open,1.35);
   open-=ground*.92*open*open*(1.-open);
   gl_FragColor=vec4(mix(open,1.,smoothstep(60.,110.,z)));
  }`,{SLICES:high?3:2,STEPS:high?5:4})

 // One wide, depth-aware blur hides the slice pattern.
 const soften=pass(`
  uniform sampler2D source;
  void main(){
   float z=texture2D(lin,st).r,sum=texture2D(source,st).r,n=1.;
   for(int j=0;j<8;j++){
    float a=float(j)*.785398+.39;
    vec2 uv=st+vec2(cos(a),sin(a))*px*(j%2==0?1.4:2.6);
    float w=max(0.,1.-abs(texture2D(lin,uv).r-z)/(.02+.045*abs(z)));
    sum+=texture2D(source,uv).r*w;n+=w;
   }
   gl_FragColor=vec4(sum/n);
  }`)

 // Back-project to the moving surface along the refracted sun. Keeping
 // the origin on a short repeat avoids swimming precision errors at 40km.
 const lakeLight=`
  uniform float submerged,drift;
  uniform mat3 waterFrame;
  uniform vec3 waterEye,lightDir;
  uniform sampler2D turbulence;
  vec3 towardsSun(){
   return -refract(-lightDir,vec3(0.,1.,0.),.75);
  }
  vec2 overhead(vec3 q,vec3 sun){
   return q.xz-q.y*(sun.xz/sun.y);
  }
  vec3 sunbeam(){
   return mix(vec3(.59,1.,.87),vec3(1.,.81,.43),gold)*day*min(1.,radiance.r*.72);
  }
 `
 // Light the air itself. Each ray steps through the sun's shadow map, so a
 // beam falls through every real gap in the canopy, shutters and rigging.
 const beams=pass(lakeLight+`
  uniform mat4 sunFrom;
  uniform mat3 viewTo;
  uniform vec3 disk,eyeAt;
  uniform float shadows;
  void main(){
   float z=texture2D(lin,st).r;
   vec3 p=eye(st,z<0.?200.:min(z,200.));
   float jitter=kwDither(gl_FragCoord.xy);
   float len=length(p);
   vec3 sum=vec3(0.);
   if(submerged>.5){
    // Stop each shaft at the floor, a fish or the underside of the water,
    // whichever is first.
    vec3 path=waterFrame*p;
    float distance=min(len,15.);
    vec3 ray=normalize(path),sun=towardsSun();
    vec2 origin=overhead(waterEye,sun)+vec2(.137,-.081)*drift;
    vec2 axis=overhead(ray,sun);
    float shafts=0.;
    const int steps=${high?20:12};
    for(int i=0;i<steps;i++){
     float t=(float(i)+jitter)*distance/float(steps);
     vec2 uv=origin+axis*t;
     vec4 field=textureLod(turbulence,uv/16.,.3);
     float focus=smoothstep(.58,.87,field.b+.49*(field.g-.5));
     float y=waterEye.y+ray.y*t;
     shafts+=focus*exp(.155*min(.0,y)-.159*t);
    }
    float facing=max(.0,dot(ray,sun));
    shafts*=distance/float(steps)*(.17+.53*facing*facing);
    gl_FragColor=vec4(0.,0.,0.,shafts);
    return;
   }
   vec3 ray=p/len,out1=viewTo*ray;
   float reach=min(len,MARCH);
   float face=dot(out1,kwSunDir);
   float phase=.055+.5*pow(max(0.,face),7.)+.3*pow(max(0.,face),2.);
   if(shadows>.5){
    vec4 a=sunFrom*vec4(0.,0.,0.,1.),d=sunFrom*vec4(ray,0.);
    mat4 wide=mat4(kw[8],kw[9],kw[10],kw[11]);
    float last=0.;
    for(int i=0;i<TAPS;i++){
     float f=(float(i)+jitter)/float(TAPS),t=reach*f*f;
     float dt1=reach*(2.*f+.02)/float(TAPS);
     vec3 q=(a+d*t).xyz;
     vec2 rim=abs(q.xy-.5);
     // Keep both shadow cascades in step with the surfaces in light.js.
     // Feather the last few metres as the beam leaves each map.
     float edge=max(rim.x,rim.y),lit=1.;
     if(edge<.495)lit=texture(sunDepth,vec3(q.xy,q.z-.0004));
     if(edge>.44){
      vec4 w=wide*vec4(q,1.);
      float farEdge=max(abs(w.x-.5),abs(w.y-.5));
      float distant=farEdge<.495?texture(farDepth,vec3(w.xy,w.z-.001)):1.;
      lit=mix(lit,mix(distant,1.,smoothstep(.42,.495,farEdge)),smoothstep(.44,.495,edge));
     }
     vec3 at=eyeAt+out1*t;
     float dust=exp(-max(0.,at.y-2.)*.05)*(.7+.6*texture2D(kwGrain,fract(at.xz/37.+kwTime*.004)).r);
     if(kwRooms>0.)dust*=mix(5.,1.,kwShelter(at));
     sum+=lit*dust*dt1*exp(-t*.012);
    }
    sum*=.0014*(1.+3.2*kwGold+1.6*(1.-smoothstep(.1,.5,kwSunDir.y)));
   }
   vec3 light=radiance*sum*phase*4.;
   // A low sun also streams around distant crowns and hills.
   if(disk.z>.001){
    vec2 way=disk.xy-st;
    float far=length(way*inverse),streak=0.;
    for(int j=0;j<12;j++){
     float f=(float(j)+jitter)/12.;
     streak+=smoothstep(24.,108.,texture2D(lin,st+way*f*.86).r)*(1.-f*.72);
    }
    light+=radiance*mix(.05,.11,gold)*streak*disk.z*.13*exp(-far*4.1)*smoothstep(.4,6.,abs(z));
   }
   // There is next to no air between an eye and its own hands.
   if(z<0.)light*=.035;
   gl_FragColor=vec4(light,0.);
  }`,{TAPS:high?16:10,MARCH:'85.'})
 const calm=pass(`
  uniform sampler2D source;
  void main(){
   float z=texture2D(lin,st).r,n=1.;
   vec4 sum=texture2D(source,st);
   for(int j=0;j<8;j++){
    float a=float(j)*.785398;
    vec2 uv=st+vec2(cos(a),sin(a))*px*(j%2==0?1.5:2.7);
    float w=max(.02,1.-abs(texture2D(lin,uv).r-z)/(.2+.2*abs(z)));
    sum+=texture2D(source,uv)*w;n+=w;
   }
   gl_FragColor=sum/n;
  }`)

 const combine=pass(lakeLight+`
  uniform sampler2D image,shade,air;
  uniform vec4 wall;
  uniform vec3 wallTint,eyeAt;
  uniform float wander,visibility;
  uniform mat3 viewTo;
  // A bank of fog with two faces, standing on the lake. Its edges are given
  // from the eye, so that it keeps its shape at any distance from the origin.
  // How far inside the bank a place is, in metres. Its faces heave in heads the
  // size of houses with smaller ones growing out of them, and so does its top.
  float heap;
  float heads(vec2 p,float lod){
   vec2 a=textureLod(turbulence,p*.0013,lod).rg;
   float mid=textureLod(turbulence,p.yx*.0047+a.g*.06+.37,lod).r;
   return (1.-abs(2.*a.r-1.))*42.+(1.-abs(2.*mid-1.))*24.-41.;
  }
  float lean(float z){return wander*(${sway.map(([a,b,c])=>`${a.toFixed(1)}*sin(z*${b}+${c})`).join('+')});}
  float inWall(vec3 q,float lod){
   float front=wall.y+lean(q.z),back=wall.x+lean(q.z+3100.),along=q.x-front,face=min(q.x-back,front-q.x),roof=wall.z*.82-q.y;
   // Higher up the broken top of the bank comes into view. Erode
   // long sections of both margins and open windows to the water.
   float high=smoothstep(64.,180.,eyeAt.y)*wander;
   if(high>0.){
    vec2 uv=vec2(q.z,q.x-wall.y-drift*.45)*.00019;
    vec2 curl=textureLod(turbulence,uv,lod).rg-.5;
    float cell=textureLod(turbulence,uv*2.3+curl*.045,lod).g-.5;
    float gaps=smoothstep(.03,.38,curl.x+.57*cell);
    face-=high*(66.+420.*gaps+120.*cell);
    roof-=high*(8.+87.*gaps+31.*cell);
   }
   float deep=min(face,roof);heap=0.;
   if(face<roof+60.){heap=heads(vec2(q.z,q.y*1.3-drift*1.4),lod);face+=heap;}
   if(roof<deep+60.){float k=heads(vec2(q.z,along-drift*.6)*.8,lod);heap=face<roof+k?heap:k;roof+=k*.8+58.*(textureLod(turbulence,vec2(q.z,along*.3)*.00031,0.).r-.52)+34.*(textureLod(turbulence,vec2(q.z,along*.4)*.00097+.3,0.).g-.5);}
   float h=clamp(.5+.5*(roof-face)/16.,0.,1.);
   return mix(roof,face,h)-16.*h*(1.-h);
  }
  vec3 throughWall(vec3 c,vec3 p){
   float len=length(p);vec3 d=viewTo*(p/len);
   len=min(len,16000.);
   float X=abs(d.x)<1e-5?1e-5:d.x,Y=abs(d.y)<1e-5?1e-5:d.y;
   float room=34.+wander*${swayed.toFixed(1)},a=(wall.x-room)/X,b=(wall.y+room)/X,lo=max(0.,min(a,b)),hi=min(len,max(a,b));
   a=(-3.-eyeAt.y)/Y;b=(wall.z*1.5-eyeAt.y)/Y;lo=max(lo,min(a,b));hi=min(hi,max(a,b));
   if(hi<=lo)return c;
   vec3 up=normalize(kwSunDir*vec3(1.1,.5,1.1)+vec3(0.,.5,0.));
   float t=lo,veil=1.,jitter=kwDither(gl_FragCoord.xy),lod=clamp(log2(lo*.0011),0.,3.);
   vec3 glow=vec3(0.);
   float halo=pow(max(0.,dot(d,kwSunDir)),5.);
   for(int i=0;i<FOG;i++){
    vec3 q=vec3(d.x*t,eyeAt.y+d.y*t,eyeAt.z+d.z*t);
    float s=inWall(q,lod),far=smoothstep(90.,520.,t),step=max(6.,abs(s)*.62)+t*.008;
    if(i==0)step*=.35+.65*jitter;
    step=min(step,hi-t);
    float k=smoothstep(-3.,mix(28.,12.,far),s)*mix(.036,.13,far)*wall.w;
    float above=smoothstep(76.,170.,eyeAt.y)*wander;
    if(above>0.){
     float veilDepth=smoothstep(0.,330.,min(q.x-wall.x,wall.y-q.x)+lean(q.z)*.48);
     float topFade=1.-smoothstep(0.,wall.z*.95,q.y);
     k*=mix(1.,(.028+.095*veilDepth)*topFade,above);
    }
    if(k>.0002){
     float fold=smoothstep(-26.,24.,heap),away=s-inWall(q+up*20.,lod),lit=smoothstep(-8.,30.,away),tall=clamp(q.y/wall.z,0.,1.);
     vec3 fog=wallTint*(.44+.24*tall+.5*lit*(.35+.65*tall))*(.66+.4*fold);
     fog+=radiance*(.035*lit+.1*halo*(1.-.7*smoothstep(10.,60.,s)));
     float pass=exp(-k*step);
     glow+=veil*(1.-pass)*fog;veil*=pass;
     if(veil<.015)break;
    }
    t+=step;
    if(t>=hi)break;
   }
   // Whatever is left of the way goes through the same stuff.
   return glow/max(1e-3,1.-veil)*(1.-veil)+c*veil;
  }
  // The air is a quarter of the picture's size. Each pixel takes it from the
  // nearest samples that stopped at its own depth, so edges stay sharp.
  vec4 lightInAir(float z){
   if(z<0.)return vec4(0.);
   vec2 cell=px*2.,grid=st/cell-.5,f=fract(grid),base=(floor(grid)+.5)*cell;
   vec4 sum=vec4(0.);
   float n=0.,far=min(z,90.);
   for(int j=0;j<4;j++){
    vec2 o=vec2(j&1,j>>1),uv=base+o*cell,b=mix(1.-f,f,o);
    float d=texture2D(lin,uv).r;
    float w=(b.x*b.y+.002)/(.02+(d<0.?40.:abs(min(d,90.)-far)/(.5+.12*far)));
    sum+=texture2D(air,uv)*w;n+=w;
   }
   return sum/n;
  }
  void main(){
   float raw=texture2D(zbuffer,st).r,z=viewZ(raw);
   vec4 seen=texture2D(image,st);vec3 p=eye(st,z),c=seen.rgb;
   #ifdef CONTACT
    if(raw<1.&&z<110.){
     // Take the four nearest shade samples from this pixel's own surface.
     vec2 grid=st/px-.5,f=fract(grid),base=(floor(grid)+.5)*px;
     float sum=0.,n=0.;
     for(int j=0;j<4;j++){
      vec2 o=vec2(j&1,j>>1),uv=base+o*px;
      vec2 b=mix(1.-f,f,o);
      float w=(b.x*b.y+.02)/(.01+abs(texture2D(lin,uv).r-z)/(.05+.06*abs(z)));
      sum+=texture2D(shade,uv).r*w;n+=w;
     }
     float ao=sum/n;
     // Bounced light keeps pale creases warm. Direct sun hides most of it.
     float l=kwLuma(c);
     vec3 tint=c/max(l,1e-4);
     vec3 many=max(vec3(ao),ao*(1.+.34*(1.-ao)*tint));
     c*=mix(many,vec3(1.),.55*smoothstep(.5,2.6,l));
    }
   #endif
   vec4 beam=lightInAir(z);
   if(submerged>.5){
    vec3 path=waterFrame*p,sun=towardsSun();
    vec3 ray=normalize(path);
    float d=length(path);
    vec3 point=waterEye+path;
    // Interference between two drifting wave fields produces arcs of
    // focused light on actual terrain, vegetation and submerged timbers.
    vec2 uv=overhead(point,sun)/4.;
    vec4 a1=texture2D(turbulence,uv+vec2(.014,-.009)*drift);
    vec4 b1=texture2D(turbulence,uv.yx*.75+.038*a1.rb+vec2(-.007,.013)*drift);
    vec2 veins=abs(vec2(a1.b+.17*b1.r,b1.b+.19*a1.r)-.59);
    float caustic=exp(-min(veins.x,veins.y)*36.);
    float bed=smoothstep(.08,.49,-point.y)*(1.-smoothstep(4.,13.,d));
    float glow=exp(-.135*max(.0,-point.y));
    c*=1.+sunbeam()*vec3(1.8,1.,.59)*bed*glow*(.51*a1.r+2.7*caustic);
    float deep=max(.0,-waterEye.y);
    float face=max(.0,dot(ray,sun));
    float up=smoothstep(-.55,.73,ray.y);
    vec3 scatter=mix(vec3(.002,.021,.035),vec3(.023,.204,.201),up);
    scatter+=sunbeam()*.13*pow(face,5.);
    scatter*=exp(-.081*deep)*(.29+.71*day);
    if(z>0.){
     vec3 transmission=exp(-vec3(.167,.105,.083)*max(.0,d-.71));
     c*=exp(-vec3(.108,.052,.031)*min(deep,max(.0,-point.y)));
     c=mix(scatter,c,transmission);
     c+=sunbeam()*.2*beam.a*smoothstep(.13,1.8,d);
    }
   }else{
    c+=beam.rgb;
    #ifdef CONTACT
     // Blue air builds up sooner than the thick haze on the horizon.
     // Hand back to the ordinary fog before a distant sail can be lost.
     if(clearDay>0.&&raw<1.&&z>35.){
      vec3 ray=viewTo*p;
      float d=length(ray),face=max(0.,dot(ray,lightDir)/d);
      float path=clamp((min(visibility,.00032)*d-.018)*1.45,0.,1.);
      c=mix(c,kwAir*vec3(.79,.97,1.09),clearDay*path*(1.-.5*path)*(.5+.4*face));
     }
    #endif
    if(wall.w>.004&&z>0.)c=throughWall(c,p);
   }
   gl_FragColor=vec4(max(c,vec3(0.)),seen.a);
  }`,low?{FOG:8}:{CONTACT:1,FOG:high?20:14})

 // Reproject, clip to what this frame can see, then blend. Each low-res
 // texel votes by its distance from the output pixel, which is what turns
 // sub-pixel jitter into real detail.
 const resolve=pass(`
  uniform sampler2D image,history,walked;uniform highp sampler2D zwas;uniform float walking;
  uniform mat4 reproject,handFrom,unproject,toBox[${most}],boxWas[${most}];
  uniform int carriers;
  uniform float fresh;uniform vec4 lens;
  vec3 pack(vec3 c){c/=1.+max(c.r,max(c.g,c.b));return vec3(.25*c.r+.5*c.g+.25*c.b,.5*c.r-.5*c.b,-.25*c.r+.5*c.g-.25*c.b);}
  vec3 unpack(vec3 y){vec3 c=vec3(y.x+y.y-y.z,y.x+y.z,y.x-y.y-y.z);c=clamp(c,0.,.998);return c/(1.-max(c.r,max(c.g,c.b)));}
  vec3 before(vec2 uv){
   // Five-tap Catmull-Rom keeps the history from softening as it moves.
   vec2 p=uv*screen,c=floor(p-.5)+.5,f=p-c;
   vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f);
   vec2 w=w1+w2,mid=(c+w2/w)/screen,a=(c-1.)/screen,b=(c+2.)/screen;
   vec4 s=vec4(texture2D(history,vec2(mid.x,a.y)).rgb,1.)*w.x*w0.y
    +vec4(texture2D(history,vec2(a.x,mid.y)).rgb,1.)*w0.x*w.y
    +vec4(texture2D(history,mid).rgb,1.)*w.x*w.y
    +vec4(texture2D(history,vec2(b.x,mid.y)).rgb,1.)*w3.x*w.y
    +vec4(texture2D(history,vec2(mid.x,b.y)).rgb,1.)*w.x*w3.y;
   return max(s.rgb/s.a,vec3(0.));
  }
  void main(){
   vec2 at=st/texel+jitter,base=floor(at);
   vec3 mean=vec3(0.),square=vec3(0.),low1=vec3(9.),high1=vec3(-9.),sum=vec3(0.),wash=vec3(0.);
   float votes=0.,wide=0.,lake=0.,best=0.,near=1.,melted=0.,crisp=1.,loose=0.;
   vec2 pick=st;
   for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){
    vec2 q=base+vec2(x,y)+.5,uv=q*texel;
    vec4 raw=texture2D(image,uv);vec3 c=pack(raw.rgb);lake+=step(raw.a,.3);
    float z=texture2D(zbuffer,uv).r;
    if(z<near){near=z;pick=uv;}
    vec2 d=q-at;
    float w=exp(-2.4*dot(d,d));
    sum+=c*w;votes+=w;best=max(best,w);
    float s=exp(-.95*dot(d,d));wash+=c*s;wide+=s;
    // How far out of focus, kept beside the colour so that its edges are as fine.
    if(lens.w>0.){float o=z<HAND?0.:smoothstep(lens.x,lens.y,viewZ(z));melted+=o*w;crisp=min(crisp,o);loose=max(loose,o);}
    mean+=c;square+=c*c;low1=min(low1,c);high1=max(high1,c);
   }
   vec3 now=sum/votes;
   mean/=9.;
   vec3 dev=sqrt(max(vec3(0.),square/9.-mean*mean));
   vec2 uv=st;
   float was=0.,should=1.;bool strider=false,trodden=false;
   if(near<HAND){
    vec4 q=handFrom*vec4(st*2.-1.,near/HAND*2.-1.,1.);
    uv=q.xy/q.w*.5+.5;
   }else{
    vec4 q=reproject*vec4(st*2.-1.,near*2.-1.,1.);
    uv=q.xy/q.w*.5+.5;
    // The water inside a hull’s box does not travel with the hull.
    if(carriers>0&&lake<4.5){
     vec4 at=unproject*vec4(st*2.-1.,near*2.-1.,1.);
     at/=at.w;
     for(int i=0;i<carriers;i++){
      if(any(greaterThan(abs((toBox[i]*at).xyz),vec3(1.))))continue;
      q=boxWas[i]*at;uv=q.xy/q.w*.5+.5;strider=true;
      break;
     }
    }
    if(walking>.5){
     vec4 d=texture2D(walked,pick);
     if(d.a!=0.){
      float far=viewZ(near);trodden=true;
      if(!strider&&d.a>0.&&abs(far-d.a)<.75){q.xyw-=d.xyz/far;uv=q.xy/q.w*.5+.5;strider=true;}
     }
    }
    should=viewZ(clamp(q.z/q.w*.5+.5,HAND,.99999));
    was=viewZ(texture2D(zwas,uv).r);
   }
   vec2 move=(uv-st)*screen;
   float speed=length(move);
   bool lost=fresh>.5||any(lessThan(uv,vec2(0.)))||any(greaterThan(uv,vec2(1.)));
   if(lost){gl_FragColor=vec4(unpack(now),melted/votes);return;}
   vec3 old=pack(before(uv));
   // What a passer-by or a hand has only just uncovered was never seen.
   if(near>=HAND&&(was<0.||trodden&&was<should-.4))old=mean;
   float room=mix(1.5,.95,smoothstep(.2,8.,speed));
   if(near<HAND)room=.9;else if(trodden&&!strider)room=.8;
   vec3 lo=max(low1,mean-dev*room),hi=min(high1,mean+dev*room);
   vec3 mid=.5*(lo+hi),half1=.5*(hi-lo)+1e-4,off=old-mid,k=abs(off/half1);
   float over=max(k.x,max(k.y,k.z));
   if(over>1.)old=mid+off/over;
   float blend=mix(.055,.13,smoothstep(0.,14.,speed))*mix(.45,1.3,best);
   if(trodden)blend=max(blend,strider?.12:.16);
   blend=clamp(blend+.12*smoothstep(1.,4.,over),.03,1.);
   // A lake never holds still for a second picture. Where the frame is drawn
   // small, laying the last one over it shows the coarse grid of the box it
   // had to fit: take the new one, and round it off instead.
   float small=smoothstep(1.04,1.45,texel.x*screen.x),wash1=near<HAND?0.:small*smoothstep(.5,.9,lake/9.);
   now=mix(now,wash/wide,.85*wash1);blend=mix(blend,max(blend,.55),wash1);
   float a=blend/(1.+now.x),b=(1.-blend)/(1.+old.x);
   vec3 out1=(now*a+old*b)/(a+b);
   // Where the past is no help, a moving edge would show the bare grid of the
   // small picture: the rim of a sail’s shadow, a line of foam. Round it off.
   // People walking about are nearly always such an edge.
   if(near>=HAND)out1=mix(out1,wash/wide,.85*small*max(smoothstep(1.15,2.6,over),trodden?.8:0.));
   gl_FragColor=vec4(unpack(out1),lens.w>0.?mix(clamp(texture2D(history,uv).a,crisp,loose),melted/votes,blend):0.);
  }`)

 const shrink=pass(`
  uniform sampler2D source;
  uniform float hdr;
  vec3 tap(vec2 o){
   vec3 c=min(texture2D(source,st+o*px).rgb,vec3(60.));
   return hdr>.5?c/(1.+.25*kwLuma(c)):c;
  }
  void main(){
   vec3 c=tap(vec2(0.))*.125;
   c+=(tap(vec2(-1.,-1.))+tap(vec2(1.,-1.))+tap(vec2(-1.,1.))+tap(vec2(1.,1.)))*.125;
   c+=(tap(vec2(-2.,0.))+tap(vec2(2.,0.))+tap(vec2(0.,-2.))+tap(vec2(0.,2.)))*.0625;
   c+=(tap(vec2(-2.,-2.))+tap(vec2(2.,-2.))+tap(vec2(-2.,2.))+tap(vec2(2.,2.)))*.03125;
   gl_FragColor=vec4(c,1.);
  }`)
 const grow=pass(`
  uniform sampler2D source,bloom;
  uniform float spread;
  void main(){
   vec3 c=texture2D(source,st).rgb*4.;
   for(int j=0;j<4;j++){
    vec2 o=vec2(j<2?-1.:1.,j%2==0?-1.:1.);
    c+=texture2D(source,st+o*px).rgb;
    c+=texture2D(source,st+(j<2?vec2(o.y,0.):vec2(0.,o.y))*px).rgb*2.;
   }
   gl_FragColor=vec4(texture2D(bloom,st).rgb+c/16.*spread,1.);
  }`)
 // The eye adapts within about a stop, faster toward light than dark.
 const expose=pass(`
  uniform sampler2D source,meter;
  uniform float fresh,dusk,owl;
  void main(){
   float sum=0.,n=0.;
   for(int y=0;y<6;y++)for(int x=0;x<8;x++){
    vec2 uv=(vec2(x,y)+.5)/vec2(8.,6.);
    float w=1.4-length(uv-vec2(.5,.45));
    sum+=log(.004+kwLuma(texture2D(source,uv).rgb))*w;n+=w;
   }
   float light=exp(sum/n);
   float want=clamp(pow(.215/light,.52),.74,2.3);
   // A dark stand of trees still looks darker than the clearing beside it.
   want-=clearDay*.12*max(0.,want-1.16);
   // By night it hardly moves: a lit wall must not go darker for walking up to it.
   want=mix(clamp(want,.92,1.2),want,kwDay);
   // When the day is put out on purpose the eye does not go looking for it.
   want=mix(want,mix(1.2,.86,kwDay),dusk);
   // Night drops open it a stop and a half further.
   want*=1.+1.9*owl*(1.-kwDay);
   float was=texture2D(meter,vec2(.5)).r;
   gl_FragColor=vec4(fresh>.5||was<=0.?want:mix(was,want,1.-exp(-dt*(want<was?2.6:1.1))));
  }`)
 // A long lens for faces: what is well behind them melts into soft discs. A
 // sharp thing never bleeds into the blur beside it.
 const soft=low?null:buffer()
 u.soft=tex();u.lens={value:new T.Vector4()}
 const melt=low?null:pass(`
  uniform sampler2D source;uniform vec4 lens;
  void main(){
   vec3 sum=min(texture2D(source,st).rgb,vec3(9.));float n=1.,turn=kwDither(gl_FragCoord.xy)*6.2832,own=texture2D(source,st).a;
   if(own>0.)for(int i=0;i<30;i++){
    float f=sqrt((float(i)+.5)/30.),a=turn+float(i)*2.39996;vec2 at=st+vec2(cos(a),sin(a))*f*lens.z*px;
    float c=smoothstep(lens.x,lens.y,texture2D(lin,at).r);vec3 q=min(texture2D(source,at).rgb,vec3(9.));
    float w=smoothstep(f-.25,f+.05,c)*(1.+min(kwLuma(q),5.)*.7);sum+=q*w;n+=w;
   }
   gl_FragColor=vec4(sum/n,own);
  }`)
 const final=pass(`
  uniform sampler2D image,bloom,meter,soft;uniform vec4 lens;
  uniform float submerged;
  // Filmic curve on each channel, pulled part of the way back to the source
  // hue so fire stays orange and sky stays blue as they brighten.
  vec3 curve(vec3 x){
   const mat3 into=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);
   const mat3 back=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
   vec3 v=into*x;
   v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);
   return clamp(back*v,0.,1.);
  }
  void main(){
   vec2 e=vec2(1.)/vec2(textureSize(image,0));
   vec3 c=texture2D(image,st).rgb;
   vec3 n=texture2D(image,st+vec2(0.,e.y)).rgb,s=texture2D(image,st-vec2(0.,e.y)).rgb;
   vec3 r=texture2D(image,st+vec2(e.x,0.)).rgb,l=texture2D(image,st-vec2(e.x,0.)).rgb;
   #ifdef EDGE_FILTER
    vec2 dir=vec2(kwLuma(n-s),kwLuma(l-r));
    float gradient=length(dir);
    if(gradient>.035+.28*kwLuma(c)){
     vec2 d=dir*(.66/max(gradient,.01))*e;
     c=mix(c,(texture2D(image,st+d).rgb+texture2D(image,st-d).rgb)*.5,.61);
    }
   #else
    // Contrast-adaptive sharpening, on tone-compressed values.
    vec3 c1=c/(1.+c),n1=n/(1.+n),s1=s/(1.+s),r1=r/(1.+r),l1=l/(1.+l);
    vec3 lo=min(c1,min(min(n1,s1),min(r1,l1))),hi=max(c1,max(max(n1,s1),max(r1,l1)));
    vec3 amp=sqrt(clamp(min(lo,1.-hi)/max(hi,vec3(1e-4)),0.,1.));
    vec3 w=-amp*.155;
    c1=clamp((c1+(n1+s1+r1+l1)*w)/(1.+4.*w),0.,.997);
    c=c1/(1.-c1);
    if(lens.w>0.)c=mix(c,texture2D(soft,st).rgb,smoothstep(.0,.85,texture2D(image,st).a)*lens.w);
   #endif
   vec3 halo=texture2D(bloom,st).rgb/float(LEVELS);
   c=mix(c,halo,submerged>.5?.11:.065)+halo*.03;
   c*=texture2D(meter,vec2(.5)).r*1.06;
   float lum=kwLuma(c);
   // Cool shadows, warm lit stone. Night leans further into blue.
   vec3 tint=mix(vec3(.93,.99,1.10),vec3(1.03,1.,.965),smoothstep(.012,.42,lum));
   c*=mix(vec3(.93,.99,1.09),tint,day);
   c=max(vec3(0.),mix(vec3(lum),c,1.09));
   // Keep the lift in the deepest folds. Between there and sunlight,
   // let the blue of the sky show through in the shade.
   vec3 lift=vec3(.55*day);
   #ifndef EDGE_FILTER
    lift-=vec3(.43,.35,.22)*clearDay*smoothstep(.012,.063,lum);
   #endif
   c*=1.+lift*exp(-lum*9.);
   vec2 v=st-.5;
   c*=1.05-.42*dot(v,v);
   vec3 each=curve(c);
   float peak=max(c.r,max(c.g,c.b));
   vec3 kept=c/max(peak,1e-4)*curve(vec3(peak)).r;
   c=mix(each,mix(kept,vec3(curve(vec3(peak)).r),smoothstep(1.,14.,peak)),.38);
   c=mix(c*12.92,1.055*pow(max(c,vec3(0.)),vec3(1./2.4))-.055,vec3(greaterThan(c,vec3(.0031308))));
   float grain=kwDither(gl_FragCoord.xy*1.+17.*kwFrame)-.5;
   c+=grain*(.004+.0055*(1.-kwDay)*(1.-smoothstep(.0,.35,lum)));
   gl_FragColor=vec4(c,1.);
  }`,low?{EDGE_FILTER:1,LEVELS:3}:{LEVELS:6})

 // One card for each of them, facing the eye, the nearest painted last.
 const cards=low?null:(()=>{
  const g=new T.InstancedBufferGeometry(),b=new T.InstancedInterleavedBuffer(paces,PACE).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position',new T.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));g.setIndex([0,1,2,0,2,3])
  g.setAttribute('stand',new T.InterleavedBufferAttribute(b,4,0));g.setAttribute('came',new T.InterleavedBufferAttribute(b,4,4))
  const m=new T.Mesh(g,new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,uniforms:u,
   vertexShader:`uniform mat4 clipNow,clipWas;uniform mat3 waterFrame;attribute vec4 stand,came;varying vec4 step1;
    void main(){
     vec3 side=waterFrame[0],up=waterFrame[1],mid=stand.xyz+vec3(0.,came.w*.5,0.);
     float x=stand.w+came.w*.5*abs(side.y)+abs(dot(came.xyz,side)),y=stand.w*(1.-abs(up.y))+.12+came.w*.5*abs(up.y)+abs(dot(came.xyz,up));
     vec4 a=clipNow*vec4(mid,1.),e=clipWas*vec4(came.xyz,0.);
     step1=vec4(e.xyw,a.w);
     gl_Position=clipNow*vec4(mid+side*x*position.x+up*y*position.y,1.);gl_Position.z=0.;
    }`,
   fragmentShader:'varying vec4 step1;void main(){gl_FragColor=step1;}'}))
  // And one laid on the ground for the shadow they drag along.
  const s=new T.Mesh(g,new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,side:T.DoubleSide,uniforms:u,
   vertexShader:`uniform mat4 clipNow;uniform vec3 lightDir;attribute vec4 stand,came;
    void main(){
     vec2 fall=-lightDir.xz/max(.2,lightDir.y)*came.w;fall*=min(1.,5./max(length(fall),.01));
     vec2 on=normalize(fall+vec2(.001,0.)),off=vec2(-on.y,on.x)*(stand.w+.25)*position.x;
     vec3 at=stand.xyz+vec3(0.,.02,0.);at.xz+=off+(position.y<0.?-on*.6:fall+on*.4)+came.xz*position.y;
     gl_Position=dot(stand.xyz,stand.xyz)>1800.?vec4(2.,2.,0.,1.):clipNow*vec4(at,1.);
     if(gl_Position.w>0.)gl_Position.z=0.;
    }`,
   fragmentShader:'void main(){gl_FragColor=vec4(0.,0.,0.,-1.);}'}))
  m.frustumCulled=s.frustumCulled=false;return {m,s,g,b}
 })()
 const nothing=new Float32Array(4)
 const strideOrder=[]
 function march(x,y,z){
  let n=0,m=0
  for(let i=0;i<pacing;i++){
   const s=strides[i];s.x-=x;s.y-=y;s.z-=z;const far=s.x*s.x+s.y*s.y+s.z*s.z
   if(far>90*90)continue
   s.far=far;strideOrder[m++]=s
  }
  pacing=0;strideOrder.length=m
  for(let i=1;i<m;i++){const v=strideOrder[i];let j=i-1;while(j>=0&&strideOrder[j].far<v.far){strideOrder[j+1]=strideOrder[j];j--}strideOrder[j+1]=v}
  for(let i=0;i<m;i++){
   const s=strideOrder[i],o=n++*PACE
   paces[o]=s.x;paces[o+1]=s.y;paces[o+2]=s.z;paces[o+3]=s.wide;paces[o+4]=s.dx;paces[o+5]=s.dy;paces[o+6]=s.dz;paces[o+7]=s.tall
  }
  u.walking.value=n?1:0;if(!n||!cards)return
  cards.b.needsUpdate=true;cards.g.instanceCount=n
  u.clipNow.value.copy(clipNow);u.clipWas.value.copy(clipWas)
  renderer.setRenderTarget(drifts);gl.clearBufferfv(gl.COLOR,0,nothing);renderer.render(cards.s,flat);renderer.render(cards.m,flat)
  u.walked.value=drifts.texture
 }
 function draw(material,target){
  quad.material=material
  renderer.setRenderTarget(target)
  renderer.render(quad,flat)
 }
 const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b)}return r}
 const view=new T.Matrix4(),clipNow=new T.Matrix4(),clipWas=new T.Matrix4(),scratch=new T.Matrix4()
 const eyeWas=new T.Vector3(1e9,0,0),gone=new T.Vector3(),went=new T.Vector3();let wentIn=.016
 const vecTint=new T.Color()
 let turn=0,odd=0,W=0,H=0,w=0,h=0,stale=true,calls=0
 const near=[],first=[],shift=new T.Matrix4(),box=new T.Matrix4()
 let round=0
 function follow(x,y,z){
  round++
  near.length=0
  for(const c of carried){
   const {object}=c
   if(!object.parent){if(c.seen>=0&&round-c.seen>600)carried.delete(c);continue}
   let shown=object.visible
   for(let p=object.parent;shown&&p;p=p.parent){shown=p.visible;if(!p.parent)shown&&=p.isScene}
   if(!shown)continue
   object.updateWorldMatrix(true,false)
   const m=object.matrixWorld.elements
   c.distance=(m[12]-x)**2+(m[14]-z)**2
   const fresh=c.seen!==round-1
   c.seen=round
   if(fresh)c.was.copy(object.matrixWorld)
   c.moved=!fresh&&matrixMoved(m,c.was.elements)
   if(c.moved&&c.half.x<1&&c.distance<90**2){const w=c.was.elements;pace(m[12],m[13],m[14],m[12]-w[12],m[13]-w[13],m[14]-w[14],c.half.y*2,c.half.x)}
   if(c.moved&&c.distance<240**2)near.push(c)
   else c.was.copy(object.matrixWorld)
  }
  near.sort((a,b)=>a.distance-b.distance)
  const n=Math.min(most,near.length)
  // A hull holds its crew, so ask the small boxes first.
  first.length=n;for(let i=0;i<n;i++)first[i]=near[i];first.sort((a,b)=>a.half.x-b.half.x)
  for(let i=0;i<n;i++){
   const {object,half,mid,was}=first[i]
   shift.makeTranslation(x,y,z)
   box.copy(object.matrixWorld).invert().multiply(shift)
   u.boxWas.value[i].multiplyMatrices(clipWas,scratch.makeTranslation(-eyeWas.x,-eyeWas.y,-eyeWas.z)).multiply(was).multiply(box)
   u.toBox.value[i].makeScale(1/half.x,1/half.y,1/half.z).multiply(scratch.makeTranslation(0,-mid,0)).multiply(box)
  }
  for(const c of near)c.was.copy(c.object.matrixWorld)
  u.carriers.value=n
 }
 // Water traces last frame's picture for its reflections.
 for(const [name,value]of Object.entries(echoUniforms()))weather[name]??=value
 lampSight(weather,camera.position)

 const develop=(scene,scale=1,dt=.016,hold=null)=>{
  renderer.getDrawingBufferSize(size)
  if(size.x!==W||size.y!==H){
   W=size.x;H=size.y;stale=true
   for(const t of past)t.setSize(W,H)
   soft?.setSize(W>>1,H>>1)
   let a=W,b=H
   for(let i=0;i<levels;i++){
    a=Math.max(1,a>>1);b=Math.max(1,b>>1)
    glow[i].setSize(a,b);haze[i]?.setSize(a,b)
   }
  }
  const w1=Math.max(1,Math.round(W*scale)),h1=Math.max(1,Math.round(H*scale))
  if(w1!==w||h1!==h){
   w=w1;h=h1
   mixed.setSize(w,h)
   const a=Math.ceil(w/2),b=Math.ceil(h/2)
   lin.setSize(a,b)
   for(const t of shade)t.setSize(a,b)
   for(const t of air)t.setSize(Math.ceil(w/4),Math.ceil(h/4))
   drifts.setSize(Math.ceil(w/4),Math.ceil(h/4))
  }
  // Each of the two takes the new size when its turn comes. The other is still
  // the last picture, and is read as such: thrown away, every reflection and
  // every glow behind a wall would blink whenever the size is changed.
  const front=world[odd],{x,y,z}=camera.position
  if(front.width!==w||front.height!==h){front.setSize(w,h);renderer.initRenderTarget(front)}
  camera.updateMatrixWorld(true)
  // A teleport, a cut to another view or a swim through the surface shares
  // nothing with the last frame.
  const under=weather.submerged.value
  // Somebody flying fast goes just as far in a frame, but as far as the one
  // before, and what they saw then is still good.
  gone.copy(camera.position).sub(eyeWas);const jump=gone.distanceTo(went.multiplyScalar(dt/Math.max(.001,wentIn)))
  if(jump>5+.6*went.length()||calls!==under)stale=true
  if(stale)went.set(0,0,0);else went.copy(gone);wentIn=dt
  calls=under
  turn=(turn+1)%(scale<.75?24:12)
  const jx=low?0:halton(turn+1,2)-.5,jy=low?0:halton(turn+1,3)-.5
  // The distant coast is completely opaque to a diver, so end the view there.
  const far=camera.far
  if(under){camera.far=32;camera.updateProjectionMatrix()}
  const m=camera.projectionMatrix.elements,m8=m[8],m9=m[9]

  // Work relative to the eye. At 40 km from the origin a float only holds
  // world positions to a few millimetres.
  view.extractRotation(camera.matrixWorldInverse)
  clipNow.multiplyMatrices(camera.projectionMatrix,view)
  scratch.makeTranslation(x-eyeWas.x,y-eyeWas.y,z-eyeWas.z)
  weather.echoFrom.value.multiplyMatrices(clipWas,scratch)
  u.reproject.value.multiplyMatrices(weather.echoFrom.value,scratch.copy(clipNow).invert())
  u.unproject.value.copy(clipNow).invert()
  follow(x,y,z)
  if(stale)weather.echoReady.value=0
  weather.echo.value=world[1-odd].texture
  weather.echoDepth.value=world[1-odd].depthTexture

  m[8]=m8+2*jx/w;m[9]=m9+2*jy/h
  renderer.setRenderTarget(front)
  renderer.clear()
  const hm=hold?.camera.projectionMatrix.elements
  const autoUp=scene.matrixWorldAutoUpdate
  if(autoUp){updateVisibleWorld(scene,false);scene.matrixWorldAutoUpdate=false}
  try{
   renderer.render(scene,camera)
   if(hold){
    const a=hm[8],b=hm[9]
    hm[8]=a+2*jx/w;hm[9]=b+2*jy/h
    try{drawHold(hold)}finally{hm[8]=a;hm[9]=b}
   }
  }finally{scene.matrixWorldAutoUpdate=autoUp;m[8]=m8;m[9]=m9}

  u.waterFrame.value.setFromMatrix4(camera.matrixWorld)
  u.viewTo.value.copy(u.waterFrame.value)
  u.waterEye.value.set(x%128,y,z%128)
  u.eyeAt.value.set(x,y,z)
  u.image.value=front.texture
  u.zbuffer.value=front.depthTexture
  u.texel.value.set(1/w,1/h)
  u.screen.value.set(W,H)
  u.jitter.value.set(-jx,-jy)
  u.inverse.value.set(1/m[0],1/m[5])
  u.clip.value.set(camera.near,camera.far)
  if(hold){
   u.handInverse.value.set(1/hm[0],1/hm[5])
   u.handClip.value.set(hold.camera.near,hold.camera.far)
   if(hold.swayed)u.handFrom.value.copy(hold.swayed)
   else u.handFrom.value.identity()
  }else u.handClip.value.set(.03,30)
  u.dt.value=Math.min(.1,dt)
  u.fresh.value=stale?1:0;u.owl.value=owl.value
  vec.copy(weather.sunDir.value).transformDirection(camera.matrixWorldInverse)
  const facing=T.MathUtils.smoothstep(-vec.z,.7,.94)
  const depthAlong=Math.max(.1,-vec.z)
  u.disk.value.set(.5+.5*vec.x*m[0]/depthAlong,.5+.5*vec.y*m[5]/depthAlong,facing*weather.day.value)

  // White by day, and at night the grey of something with no light of its own.
  u.wallTint.value.copy(weather.air.value).lerp(vecTint.setRGB(.86,.9,.93),.55*weather.day.value*(1-.75*weather.gold.value)).multiplyScalar((.55+.42*weather.day.value)*(1-.8*u.dusk.value))
  u.lin.value=lin.texture
  draw(depth,lin)
  if(!low){
   u.px.value.set(1/lin.width,1/lin.height)
   draw(contact,shade[0])
   u.source.value=shade[0].texture
   draw(soften,shade[1])
   u.shade.value=shade[1].texture
  }
  const sun=weather.sunView
  if(sun)u.sunFrom.value.multiplyMatrices(sun.matrix,camera.matrixWorld)
  draw(beams,air[0])
  u.px.value.set(1/air[0].width,1/air[0].height)
  u.source.value=air[0].texture
  draw(calm,air[1])
  u.air.value=air[1].texture
  u.px.value.set(1/lin.width,1/lin.height)
  draw(combine,mixed)

  const focus=develop.lens
  if(soft&&focus?.k>0)u.lens.value.set(focus.from,focus.to,H*.0135*focus.k,focus.k)
  else u.lens.value.w=0

  let picture=mixed
  if(!low){
   u.image.value=mixed.texture
   u.history.value=past[1-odd].texture;u.zwas.value=world[1-odd].depthTexture
   march(x,y,z)
   draw(resolve,past[odd])
   picture=past[odd]
  }else pacing=0
  u.source.value=picture.texture
  u.hdr.value=1
  for(let i=0;i<levels;i++){
   const from=i?glow[i-1]:picture
   u.source.value=from.texture
   u.px.value.set(1/from.width,1/from.height)
   draw(shrink,glow[i])
   u.hdr.value=0
  }
  u.source.value=glow[Math.min(4,levels-1)].texture
  u.meter.value=meter[1-odd].texture
  draw(expose,meter[odd])
  u.meter.value=meter[odd].texture
  let wide=glow[levels-1]
  for(let i=levels-2;i>=0;i--){
   u.source.value=wide.texture
   u.bloom.value=glow[i].texture
   u.px.value.set(1/wide.width,1/wide.height)
   draw(grow,haze[i])
   wide=haze[i]
  }
  if(u.lens.value.w>0){
   u.source.value=picture.texture;u.px.value.set(1/W,1/H)
   draw(melt,soft);u.soft.value=soft.texture
  }
  u.bloom.value=wide.texture
  u.image.value=picture.texture
  draw(final,null)

  clipWas.copy(clipNow)
  eyeWas.copy(camera.position)
  weather.echoClip.value.set(camera.near,camera.far)
  if(under){camera.far=far;camera.updateProjectionMatrix()}
  weather.echoReady.value=1
  stale=false
  odd=1-odd
 }
 return develop
}
