import * as T from 'three'
import {plate} from './foliage.js'
import {lightUniforms} from './light.js'
import {kindled,lampGLSL} from './lamplit.js'

// Every fire in the game. Flames, wicks, sparks, woodsmoke and the glow in the
// air around them share one material and are drawn as one batch per place. The
// colour is premultiplied, so a flame can add light while smoke hides what is
// behind it. The shader animates everything from the shared clock.
const kinds={cresset:-1,flame:0,wick:1,spark:2,smoke:3,halo:4}
let material
// Whether a lamp can be seen from here at all, asked of the last picture's
// depth. Its glow hangs in the air as a flat sheet: a floor or a wall in front
// of the lamp hides all of it, and one beside it never cuts it across.
const sight={echoDepth:{value:null},echoFrom:{value:new T.Matrix4()},echoClip:{value:new T.Vector2(.1,1)},echoReady:{value:0},eyeNow:{value:new T.Vector3(1e9,0,0)}}
export function lampSight(u,eye){
 for(const k of ['echoDepth','echoFrom','echoClip','echoReady'])sight[k]=u[k]
 sight.eyeNow.value=eye;if(material)Object.assign(material.uniforms,sight)
}
function substance(){
 if(material)return material
 const kw=lightUniforms()
 material=new T.ShaderMaterial({
  name:'Fire and smoke',
  uniforms:{kw:kw.kw,kwGrain:kw.kwGrain,sheet:{value:plate('flame')},lampStreet:kindled.street,lampReach:kindled.reach,...sight},
  transparent:true,depthWrite:false,side:T.DoubleSide,
  blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
  vertexShader:`
   attribute vec4 site;
   attribute vec4 habit;
   uniform vec4 kw[6];
   uniform highp sampler2D echoDepth;uniform mat4 echoFrom;uniform vec2 echoClip;uniform float echoReady;uniform vec3 eyeNow;
   varying vec2 st;
   varying vec4 look;
   varying vec3 dye;
   ${lampGLSL}
   float seenFrom(vec3 p){
    if(echoReady<.5||distance(cameraPosition,eyeNow)>.02)return 1.;
    vec4 a=echoFrom*vec4(p-cameraPosition,1.);if(a.w<.3)return 1.;
    vec2 at=a.xy/a.w*.5+.5;float n=0.,r=.085/a.w;
    for(int i=0;i<8;i++){
     float k=float(i)*2.4,s=sqrt((float(i)+.5)/8.)*r;vec2 uv=at+vec2(cos(k)*.6,sin(k))*s;
     if(uv.x<.002||uv.y<.002||uv.x>.998||uv.y>.998){n+=1.;continue;}
     float z=textureLod(echoDepth,uv,0.).r,d=z<.02?1e5:echoClip.x*echoClip.y/(echoClip.y-z*(echoClip.y-echoClip.x));
     n+=step(a.w-.42-.004*a.w,d);
    }
    return smoothstep(0.,.8,n/8.);
   }
   void main(){
    float kind=habit.x,seed=habit.y,u=habit.z,t=kw[3].w+seed*17.3;
    vec3 p=site.xyz;
    float w=site.w,h=habit.w,fade=1.,a=0.;
    dye=vec3(1.);
    if(kind>1.5&&kind<2.5){
     // Sparks climb, wander and go out.
     a=fract(t*(.42+.3*seed)+u);
     float turn=(u*7.+seed)*6.283+a*3.;
     p+=vec3(cos(turn)*w*(.35+a*.9),a*h*(.6+.7*fract(u*5.3+seed)),sin(turn)*w*(.35+a*.9));
     p.x+=.09*sin(t*5.+u*19.)*a;
     fade=(1.-a)*(1.-a);
    }else if(kind>2.5&&kind<3.5){
     a=fract(u+t*.105);
     float k=t*.6+a*7.;
     p+=vec3(a*a*6.7+.4*a*sin(k),a*(6.+w*1.74),.4*a*cos(k));
     w*=.85+a*5.2;
     fade=smoothstep(0.,.1,a)*(1.-smoothstep(.12,1.,a));
     // Smoke is lit through by a low sun and grey with sky on a dull day.
     vec3 ahead=normalize((modelMatrix*vec4(p,1.)).xyz-cameraPosition);
     float through=max(0.,dot(ahead,kw[0].xyz));
     dye=.24*kw[2].rgb+.3*kw[3].rgb+kw[1].rgb*(.055+.17*pow(through,4.));
     dye+=vec3(1.4,.42,.08)*habit.w*exp(-a*11.);
    }
    // Out of doors nobody feeds a street fire in the middle of the day.
    if(kind<-.5){float low=kw[0].w*kw[0].w*(1.-.7*kw[2].w);h*=1.-.62*low;w*=1.-.2*low;}
    vec4 mv=modelViewMatrix*vec4(p,1.);
    float away=-mv.z;
    vec2 q=position.xy;
    if(kind<1.5){
     // Upright, but leaning back a little for an eye that looks down on it.
     vec3 up=(viewMatrix*vec4(0.,1.,0.,0.)).xyz,see=normalize(-mv.xyz);
     vec3 side=normalize(cross(up,see));
     up=normalize(mix(up,cross(see,side),.35));
     float beat=kind<.5?1.+.09*sin(t*7.1)+.06*sin(t*11.7):1.+.05*sin(t*5.3);
     mv.xyz+=side*q.x*w+up*(q.y+.5)*h*beat;
     fade*=1.-smoothstep(150.,300.,away);
    }else{
     if(kind<2.5){w=max(.011+.013*fract(u*11.),away*.0011);fade*=1.-smoothstep(30.,60.,away);}
     else if(kind<3.5){
      float r=seed*6.28+u*17.+a*(u>.5?.9:-.9);
      q=mat2(cos(r),sin(r),-sin(r),cos(r))*q;
     }else w*=.97+.035*sin(t*8.3)+.03*sin(t*13.1);
     mv.xy+=q*w;
     if(kind>3.5){fade*=seenFrom((modelMatrix*vec4(p,1.)).xyz);
      // Nobody sees the glow they are standing in: it is round a lamp further off.
      fade*=smoothstep(.35*w,1.5*w+.8,away);
      mv.xyz*=1.-min(.45*w,away*.4)/max(away,.01);
     }
     fade*=1.-smoothstep(116.,395.,away);
    }
    // The glow of a street lantern, but not that of a fire.
    if(kind>.5&&kind<1.5||kind>3.5&&site.w<3.2)fade*=lampBurns((modelMatrix*vec4(site.xyz,1.)).xyz);
    gl_Position=projectionMatrix*mv;
    st=vec2(position.x*2.,position.y+.5);
    look=vec4(kind,seed,fade,t);
   }`,
  fragmentShader:`
   uniform sampler2D sheet,kwGrain;
   uniform vec4 kw[6];
   varying vec2 st;
   varying vec4 look;
   varying vec3 dye;
   vec3 tongue(float i,vec2 q){
    return texture2D(sheet,vec2((i+.5+clamp(q.x,-1.,1.)*.47)/4.,clamp(q.y,.004,.99))).rgb;
   }
   void main(){
    float kind=look.x,seed=look.y,fade=look.z,t=look.w;
    vec4 c=vec4(0.);
    if(kind<.5){
     // Tear the pictures apart as they rise, and never show one for long.
     float a=texture2D(kwGrain,vec2(st.x*.05+seed,st.y*.09-t*.155)).g-.5;
     float b=texture2D(kwGrain,vec2(st.x*.09-seed,st.y*.16-t*.27)).g-.5;
     vec2 q=st;
     q.x+=(a*1.5+b*.7)*smoothstep(0.,.8,st.y);
     q.y+=(a*.5+b*.55)*st.y;
     if(fract(seed*7.)>.5)q.x=-q.x;
     vec3 k=.5+.5*cos(t*vec3(2.3,2.9,3.4)+vec3(0.,2.1,4.2));
     k*=k;k/=k.x+k.y+k.z+.02;
     vec3 f=tongue(0.,q)*k.x+tongue(1.,q)*k.y+tongue(2.,q)*k.z;
     f*=smoothstep(1.,.82,abs(st.x))*smoothstep(1.,.86,st.y);
     float heat=max(f.r,f.g);
     c=vec4(f*(.8+2.9*heat*heat),heat*.6);
    }else if(kind<1.5){
     vec2 q=vec2(st.x+.32*st.y*st.y*sin(t*2.7+sin(t*4.1)),st.y);
     float body=.62*sqrt(max(0.,q.y))*pow(max(0.,1.-q.y),.72)*1.5;
     float d=abs(q.x)/max(body,.001);
     float f=smoothstep(1.,.35,d)*step(0.,q.y);
     vec3 hue=mix(vec3(.18,.3,1.),vec3(1.,.63,.21),smoothstep(.04,.28,q.y));
     hue=mix(hue,vec3(1.,.36,.06),smoothstep(.55,1.,q.y));
     c=vec4(hue*f*(3.+5.*smoothstep(.8,.1,d)*smoothstep(.12,.4,q.y)),f*.5);
    }else if(kind<2.5){
     vec2 q=vec2(st.x,st.y*2.-1.);
     float f=max(0.,1.-dot(q,q));
     c=vec4(vec3(1.,.4,.07)*f*9.,0.);
    }else if(kind<3.5){
     float body=texture2D(sheet,vec2((3.5+st.x*.47)/4.,st.y)).g;
     vec2 q=vec2(st.x,st.y*2.-1.);
     body=smoothstep(.02,.8,body)*.75+.25*max(0.,1.-dot(q,q));
     float f=body*smoothstep(1.,.45,length(q))*.5;
     c=vec4(dye*f,f);
    }else{
     vec2 q=vec2(st.x,st.y*2.-1.);
     float d=dot(q,q);
     c=vec4(vec3(1.,.32,.034)*max(0.,.055/(d+.055)-.052)*(.69-.56*kw[0].w),0.);
    }
    gl_FragColor=c*fade;
    if(max(gl_FragColor.r,gl_FragColor.a)<.002)discard;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`
 })
 material.toneMapped=true
 return material
}

const quad=new T.PlaneGeometry(1,1)
// Each entry is [kind,x,y,z,width,height]. For sparks those are the spread and
// the climb, for smoke the size of the flue and how much fire lights it.
export function burning(list){
 const site=[],habit=[],box=new T.Box3(),p=new T.Vector3()
 const add=(kind,x,y,z,w,h,u,seed)=>{site.push(x,y,z,w);habit.push(kinds[kind],seed,u,h)}
 for(const [kind,x,y,z,w,h=0] of list){
  const seed=Math.abs(Math.sin(x*12.9+y*3.7+z*78.2)*437.5)%1
  const n=kind==='spark'?9:kind==='smoke'&&w<=12?9:1
  for(let i=0;i<n;i++)add(kind,x,y,z,w,h,i/n,n>1?(seed+i*.137)%1:seed)
  const r=kind==='smoke'?9+5*w:kind==='halo'?w*.5:Math.max(w,h)
  box.expandByPoint(p.set(x-r,y-(kind==='halo'?r:.1),z-r)).expandByPoint(p.set(x+r,y+(kind==='smoke'?9+4*w:r*1.4),z+r))
 }
 const g=new T.InstancedBufferGeometry()
 g.index=quad.index;g.attributes={...quad.attributes}
 g.setAttribute('site',new T.InstancedBufferAttribute(new Float32Array(site),4))
 g.setAttribute('habit',new T.InstancedBufferAttribute(new Float32Array(habit),4))
 g.instanceCount=site.length/4
 g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const m=new T.Mesh(g,substance())
 m.name='Fire';m.renderOrder=5;m.userData.burning=true
 if(list.some(q=>q[0]==='halo'))lit.push(new WeakRef(m))
 return m
}
// Merge static burning() meshes into one cell-local batch with per-bay spans.
export function mergeFires(list,ox=0,oz=0){
 let total=0
 for(const {m} of list)total+=m.geometry.instanceCount
 if(!total)return null
 const site=new Float32Array(total*4),habit=new Float32Array(total*4)
 const box=new T.Box3(),p=new T.Vector3(),spans=new Map()
 let n=0,hasHalo=false
 for(const {m,id} of list){
  const s=m.geometry.attributes.site.array,h=m.geometry.attributes.habit.array
  const count=m.geometry.instanceCount,e=m.matrixWorld.elements,start=n
  for(let i=0;i<count;i++,n++){
   const k=i*4,o=n*4,x=s[k],y=s[k+1],z=s[k+2],w=s[k+3]
   const wx=e[0]*x+e[4]*y+e[8]*z+e[12]-ox,wy=e[1]*x+e[5]*y+e[9]*z+e[13],wz=e[2]*x+e[6]*y+e[10]*z+e[14]-oz
   site[o]=wx;site[o+1]=wy;site[o+2]=wz;site[o+3]=w
   habit[o]=h[k];habit[o+1]=h[k+1];habit[o+2]=h[k+2];habit[o+3]=h[k+3]
   const kind=h[k],hh=h[k+3]
   if(kind===4)hasHalo=true
   const r=kind===3?9+5*w:kind===4?w*.5:Math.max(w,hh)
   box.expandByPoint(p.set(wx-r,wy-(kind===4?r:.1),wz-r)).expandByPoint(p.set(wx+r,wy+(kind===3?9+4*w:r*1.4),wz+r))
  }
  const prev=spans.get(id)
  if(prev)prev.push([start,count]);else spans.set(id,[[start,count]])
 }
 const g=new T.InstancedBufferGeometry()
 g.index=quad.index;g.attributes={...quad.attributes}
 g.setAttribute('site',new T.InstancedBufferAttribute(site,4))
 g.setAttribute('habit',new T.InstancedBufferAttribute(habit,4))
 g.instanceCount=total
 g.boundingBox=box;g.boundingSphere=box.getBoundingSphere(new T.Sphere())
 const m=new T.Mesh(g,substance())
 m.name='Fire';m.renderOrder=5;m.userData.burning=true
 if(hasHalo)lit.push(new WeakRef(m))
 return {mesh:m,site:site.slice(),habit:habit.slice(),spans}
}
// Whatever is alight anywhere, for the light it throws.
const lit=[]
export function* fires(){for(let i=lit.length-1;i>=0;i--){const m=lit[i].deref();if(m&&m.geometry.attributes.site)yield m;else lit.splice(i,1)}}

// A wood fire: tongues rooted in a round bed of width w, reaching height h.
export function blaze(x,y,z,w,h,{n=5,depth=1,sparks=true,smoke=0,halo=0,street=false}={}) {
 const list=[]
 for(let i=0;i<n;i++){
  const a=i*2.4,r=i?w*.36*Math.sqrt(i/n):0,tall=h*(i?.55+.35*Math.abs(Math.sin(i*5.1)):1)
  list.push([street?'cresset':'flame',x+r*Math.cos(a),y,z+r*Math.sin(a)*depth,Math.max(w*.42,tall*.55),tall])
 }
 if(sparks)list.push(['spark',x,y+h*.35,z,w*.4,h*2.1])
 if(smoke)list.push(['smoke',x,y+h*.8,z,smoke,1])
 if(halo)list.push(['halo',x,y+h*.4,z,halo])
 return list
}

// The same fire, for something big enough to be seen from the far shore. It
// can be turned down, and it has its own copy of the shader for that.
const great={}
export function inferno(list,key='fire'){
 if(!great[key]){
  const from=substance()
  great[key]=new T.ShaderMaterial({name:'Great fire',uniforms:{...from.uniforms,power:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,
   blending:T.CustomBlending,blendEquation:T.AddEquation,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
   vertexShader:from.vertexShader.replace('smoothstep(150.,300.,away)','smoothstep(5000.,9000.,away)').replace('smoothstep(30.,60.,away)','smoothstep(500.,900.,away)').replace('smoothstep(116.,395.,away)','smoothstep(3000.,7000.,away)').replaceAll('away*.0011','away*.0007'),
   fragmentShader:'uniform float power;\n'+from.fragmentShader.replace('gl_FragColor=c*fade;','gl_FragColor=c*fade*power;')})
 }
 const m=burning(list)
 m.material=great[key];m.name='Great fire';m.userData.burning=false
 return m
}
